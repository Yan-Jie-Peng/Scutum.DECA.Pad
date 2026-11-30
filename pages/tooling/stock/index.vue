<template>
	<view class="container page-list-container eq-align-page stock-board-page" :style="pageStyle">
		<!-- 车间 Tab（与其它列表页一致：Tab 在上） -->
		<view class="my-tab-out" style="padding-top: 6px;" v-if="AreaList.length">
			<scroll-view class="my-tab-container workOrder-tab-container" scroll-x="true" :show-scrollbar="false">
				<view class="my-tab-in" :style="{ width: tabWidth + 'px' }">
					<view
						v-for="(item, index) in AreaList"
						:key="item.AreaId"
						:class="tabIndex == index ? 'my-tab-item-area my-tab-item my-current-tab-item' : 'my-tab-item-area my-tab-item'"
						@click="clickTab(item, index)"
					>
						<view class="my-tab-name">{{ item.AreaName }}</view>
						<view class="my-tab-line"></view>
					</view>
				</view>
			</scroll-view>
		</view>

		<!-- 搜索（样式对齐其它页，放在 Tab 下方；编码模糊） -->
		<view class="handle-container">
			<view class="input-container" style="width: calc(100% - 30px);">
				<input type="text" class="input1" style="left: 10px;" placeholder="请输入工具编码"
					v-model="searchCode" confirm-type="search" @confirm="searchTool">
			</view>
			<i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="searchTool"></i>
		</view>

		<view v-if="!AreaList.length && !loadingArea" class="empty-tip">暂无数据</view>

		<template v-else>
			<!-- 存储单元：顶部横向 -->
			<scroll-view class="unit-panel" scroll-x :show-scrollbar="false">
				<view class="unit-panel-in">
					<view v-if="!unitList.length && !loadingUnits" class="empty-tip sm unit-empty">暂无数据</view>
					<view
						v-for="item in unitList"
						:key="item.StorageUnitId"
						class="unit-item"
						:class="{ active: item.StorageUnitId === activeUnitId }"
						@click="selectUnit(item.StorageUnitId)"
					>
						<view class="unit-zone">{{ item.StorageZoneName }}</view>
						<view class="unit-name">{{ item.StorageUnitName }}</view>
					</view>
				</view>
			</scroll-view>

			<!-- 货位：高度由窗口剩余空间算死，格子再均分；不够最小尺寸时可滚动 -->
			<view class="board-body" :style="{ height: boardBodyHeight + 'px' }">
				<scroll-view
					class="grid-panel"
					scroll-y
					:scroll-top="gridScrollTop"
					:scroll-with-animation="true"
					:style="{ height: boardInnerHeight + 'px' }"
				>
					<scroll-view
						class="grid-panel-x"
						scroll-x
						:scroll-left="gridScrollLeft"
						:scroll-with-animation="true"
						:style="{ width: '100%', height: gridContentHeight + 'px' }"
					>
						<view v-if="loadingGrid" class="empty-tip sm">加载中...</view>
						<view
							v-else-if="activeUnit && rowCount && colCount"
							class="rack-grid"
							:style="gridStyle"
						>
							<view
								v-for="cell in displayCells"
								:id="cell.StorageCellId ? ('cell-' + cell.StorageCellId) : ('empty-' + cell.key)"
								:key="cell.key"
								class="rack-cell"
								:class="{
									'is-occupied': cellHasTools(cell),
									'is-hit': cell.StorageCellId && hitCellIds.indexOf(cell.StorageCellId) > -1,
								}"
								:style="cellStyle(cell)"
							>
								<view class="cell-name" v-if="cell.StorageCellName">{{ cell.StorageCellName }}</view>
								<scroll-view
									v-if="cellNeedToolScroll(cell)"
									class="cell-tools"
									scroll-y
									:show-scrollbar="true"
									:style="{ height: cellToolsHeightFor(cell) + 'px' }"
									@touchstart.stop
									@touchmove.stop
								>
									<view
										v-for="(tool, idx) in cell.tools"
										:key="tool.ToolingCurrentStockId || (tool.ToolingCode + '-' + idx)"
										class="tool-code"
										:style="{ height: TOOL_MIN_H + 'px' }"
										:class="{
											'tool-outbound': !(tool.Qty > 0),
											'tool-hit': hitToolCode && tool.ToolingCode === hitToolCode,
										}"
									>{{ tool.ToolingCode }}</view>
								</scroll-view>
								<view
									v-else
									class="cell-tools cell-tools-static"
									:style="{ height: cellToolsHeightFor(cell) + 'px' }"
								>
									<view
										v-for="(tool, idx) in cell.tools"
										:key="tool.ToolingCurrentStockId || (tool.ToolingCode + '-' + idx)"
										class="tool-code"
										:class="{
											'tool-outbound': !(tool.Qty > 0),
											'tool-hit': hitToolCode && tool.ToolingCode === hitToolCode,
										}"
									>{{ tool.ToolingCode }}</view>
								</view>
							</view>
						</view>
						<view v-else class="empty-tip sm">暂无数据</view>
					</scroll-view>
				</scroll-view>
			</view>
		</template>

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>

		<!-- 模糊命中多个工具时选择（布局仿工具弹框） -->
		<uni-popup ref="searchPop" type="center">
			<view class="search-pick-panel">
				<view class="search-pick-title">选择工具</view>
				<scroll-view class="search-pick-list" scroll-y>
					<view class="search-pick-wrap">
						<view
							v-for="item in searchCandidates"
							:key="item.key"
							class="search-pick-chip"
							@click="onSearchCandidateChoose(item)"
						>
							<text class="search-pick-code">{{ item.stock.ToolingCode }}</text>
							<text v-if="searchCandidateLoc(item.stock)" class="search-pick-loc">{{ searchCandidateLoc(item.stock) }}</text>
						</view>
					</view>
				</scroll-view>
				<view class="search-pick-cancel" @click="closeSearchPop">取消</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
const CELL_MIN_W = 85
const CELL_MIN_H = 90
const CELL_GAP = 10
const BOARD_PAD = 12
const TOOL_MIN_H = 18
const TOOL_GAP = 4
const CELL_HEAD_H = 30
const CELL_TOOLS_PAD = 6

export default {
  data() {
    return {
      type: '',
      message: '',
      searchCode: '',
      AreaList: [],
      StorageZoneList: [],
      tabIndex: 0,
      tabWidth: 0,
      activeAreaId: '',
      unitList: [],
      activeUnitId: null,
      activeUnit: null,
      displayCells: [],
      hitCellIds: [],
      hitToolCode: '',
      searchCandidates: [],
      pendingScrollCellId: null,
      gridScrollLeft: 0,
      gridScrollTop: 0,
      loadingArea: false,
      loadingUnits: false,
      loadingGrid: false,
      pageHeight: 0,
      boardBodyHeight: 400,
      boardInnerHeight: 376,
      boardWidth: 300,
      cellW: CELL_MIN_W,
      cellH: CELL_MIN_H,
    }
  },
  computed: {
    pageStyle() {
      return this.pageHeight ? { height: this.pageHeight + 'px' } : {}
    },
    rowCount() {
      return this.activeUnit ? Number(this.activeUnit.StorageRowCount || 0) : 0
    },
    colCount() {
      return this.activeUnit ? Number(this.activeUnit.StorageColCount || 0) : 0
    },
    minGridWidth() {
      const n = this.colCount
      if (!n) return 0
      return n * CELL_MIN_W + (n - 1) * CELL_GAP
    },
    minGridHeight() {
      const n = this.rowCount
      if (!n) return 0
      return n * CELL_MIN_H + (n - 1) * CELL_GAP
    },
    gridContentWidth() {
      if (!this.colCount) return this.boardWidth || 0
      // 有空余铺满可视区，不够则按最小尺寸（可横滑）
      return Math.max(this.minGridWidth, this.boardWidth || 0)
    },
    gridContentHeight() {
      if (!this.rowCount) return this.boardInnerHeight || 0
      return Math.max(this.minGridHeight, this.boardInnerHeight || 0)
    },
    cellToolsHeight() {
      return Math.max(TOOL_MIN_H, this.cellH - CELL_HEAD_H - CELL_TOOLS_PAD * 2)
    },
    TOOL_MIN_H() {
      return TOOL_MIN_H
    },
    gridStyle() {
      const cw = Math.floor(this.cellW * 100) / 100
      const ch = Math.floor(this.cellH * 100) / 100
      return {
        gridTemplateColumns: `repeat(${this.colCount}, ${cw}px)`,
        gridTemplateRows: `repeat(${this.rowCount}, ${ch}px)`,
        width: this.gridContentWidth + 'px',
        height: this.gridContentHeight + 'px',
      }
    },
  },
  watch: {
    rowCount() { this.updateCellSize() },
    colCount() { this.updateCellSize() },
    boardInnerHeight() { this.updateCellSize() },
    boardWidth() { this.updateCellSize() },
  },
  onLoad() {
    uni.setNavigationBarTitle({ title: '工具现存量' })
    this.initBoardSize()
    this.initPage()
    this._onWindowResize = () => {
      clearTimeout(this._resizeTimer)
      // 横竖屏切换后等布局稳定再量
      this._resizeTimer = setTimeout(() => {
        this.setTabWidth()
        this.initBoardSize()
      }, 120)
    }
    if (typeof uni.onWindowResize === 'function') {
      uni.onWindowResize(this._onWindowResize)
    }
  },
  onShow() {
    this.initBoardSize()
  },
  onUnload() {
    clearTimeout(this._resizeTimer)
    if (this._onWindowResize && typeof uni.offWindowResize === 'function') {
      uni.offWindowResize(this._onWindowResize)
    }
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    getWindowMetrics() {
      try {
        if (typeof uni.getWindowInfo === 'function') {
          return uni.getWindowInfo()
        }
      } catch (e) { /* ignore */ }
      try {
        return uni.getSystemInfoSync() || {}
      } catch (e2) {
        return {}
      }
    },
    updateCellSize() {
      const cols = this.colCount
      const rows = this.rowCount
      if (!cols || !rows) {
        this.cellW = CELL_MIN_W
        this.cellH = CELL_MIN_H
        return
      }
      const gapsW = (cols - 1) * CELL_GAP
      const gapsH = (rows - 1) * CELL_GAP
      const gridW = this.gridContentWidth
      const gridH = this.gridContentHeight
      this.cellW = Math.max(CELL_MIN_W, (gridW - gapsW) / cols)
      this.cellH = Math.max(CELL_MIN_H, (gridH - gapsH) / rows)
    },
    initBoardSize() {
      const sys = this.getWindowMetrics()
      const winH = sys.windowHeight || sys.screenHeight || 0
      const winW = sys.windowWidth || sys.screenWidth || 0
      const safeBottom = (sys.safeAreaInsets && sys.safeAreaInsets.bottom) || 0
      if (winH > 0) this.pageHeight = winH

      this.$nextTick(() => {
        // 再延一帧，等 Tab/搜索/存储单元条布局完，用「窗口底 - 单元条底」算剩余高度
        setTimeout(() => {
          const query = uni.createSelectorQuery().in(this)
          query.select('.unit-panel').boundingClientRect()
          query.select('.handle-container').boundingClientRect()
          query.exec((rets) => {
            const unitRect = rets && rets[0]
            const handleRect = rets && rets[1]
            const topRect = (unitRect && unitRect.bottom) ? unitRect : handleRect
            const bottomPad = Math.max(safeBottom, 0) + 4
            const metrics = this.getWindowMetrics()
            const h = metrics.windowHeight || metrics.screenHeight || winH || 0
            const w = metrics.windowWidth || metrics.screenWidth || winW || 0
            if (h > 0) this.pageHeight = h

            let bodyH
            if (topRect && topRect.bottom && h > 0) {
              bodyH = Math.floor(h - topRect.bottom - bottomPad)
            } else {
              bodyH = Math.floor(h - (metrics.statusBarHeight || 0) - 200 - bottomPad)
            }
            this.boardBodyHeight = Math.max(200, bodyH)
            this.boardInnerHeight = Math.max(100, this.boardBodyHeight - BOARD_PAD * 2)
            this.boardWidth = Math.max(100, Math.floor(w - BOARD_PAD * 2))
            this.updateCellSize()
          })
        }, 50)
      })
    },
    setTabWidth() {
      const estimate = Math.max(800, (this.AreaList.length || 1) * 160)
      this.tabWidth = Math.max(this.tabWidth || 0, estimate)
      this.$nextTick(() => {
        const query = uni.createSelectorQuery().in(this)
        query.selectAll('.my-tab-item-area').boundingClientRect((rects) => {
          let w = 0
            ; (rects || []).forEach((a) => { w += (a.width || 0) })
          if (w > 0) this.tabWidth = w + 40
        }).exec()
      })
    },
    cellStyle(cell) {
      return {
        gridRow: `${cell.top + 1} / ${cell.bottom + 2}`,
        gridColumn: `${cell.left + 1} / ${cell.right + 2}`,
      }
    },
    cellHasTools(cell) {
      return !!(cell && cell.tools && cell.tools.length)
    },
    cellToolsHeightFor(cell) {
      if (!cell) return this.cellToolsHeight
      const spanRow = (cell.bottom - cell.top) + 1
      const h = spanRow * this.cellH + (spanRow - 1) * CELL_GAP
      return Math.max(TOOL_MIN_H, h - CELL_HEAD_H - CELL_TOOLS_PAD * 2)
    },
    cellNeedToolScroll(cell) {
      const n = (cell && cell.tools && cell.tools.length) || 0
      if (!n) return false
      const contentH = n * TOOL_MIN_H + Math.max(0, n - 1) * TOOL_GAP
      return contentH > this.cellToolsHeightFor(cell)
    },
    initPage(keepArea) {
      this.loadingArea = true
      const siteId = uni.getStorageSync('defaultSiteId')
      Promise.all([
        this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({
          sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
          filterConditions: [
            { FieldName: 'SiteId', FieldValues: [siteId], Operator: 'Equals' },
          ],
        })),
        // 货架 StorageType=2（与 Web / 出入库一致）
        this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({
          sortConditions: [{ FieldName: 'StorageZoneCode', Operator: 'ASC' }],
          filterConditions: [
            { FieldName: 'StorageType', FieldValues: [2], Operator: 'Equals' },
          ],
        })),
      ]).then(([areaRes, zoneRes]) => {
        this.loadingArea = false
        if (!this.$isApiSuccess(areaRes)) {
          this.showMsg('error', this.resMessage(areaRes))
          return
        }
        if (!this.$isApiSuccess(zoneRes)) {
          this.showMsg('error', this.resMessage(zoneRes))
          return
        }
        const areaData = this.$getApiData(areaRes) || {}
        const zoneData = this.$getApiData(zoneRes) || {}
        const allAreas = Array.isArray(areaData) ? areaData : (areaData.Collection || [])
        const zoneList = Array.isArray(zoneData) ? zoneData : (zoneData.Collection || [])
        // 仅货架且已启用货位管理的库区
        const shelfZones = (zoneList || []).filter(
          z => z.HasStorageUnit && Number(z.StorageType) === 2
        )
        this.StorageZoneList = shelfZones
        const areaIdsWithShelf = {}
        shelfZones.forEach(z => { areaIdsWithShelf[z.AreaId] = true })
        // 顶部 Tab：只显示有货架数据的区域
        this.AreaList = (allAreas || []).filter(a => areaIdsWithShelf[a.AreaId])
        // Tab 渲染后再测高度，避免顶栏高度不准导致下方撑出页面滚动
        this.$nextTick(() => {
          this.setTabWidth()
          this.initBoardSize()
        })
        if (!this.AreaList.length) {
          this.activeAreaId = ''
          this.unitList = []
          this.clearGrid()
          return
        }
        const exists = this.AreaList.some(a => String(a.AreaId) === this.activeAreaId)
        if (!keepArea || !this.activeAreaId || !exists) {
          this.tabIndex = 0
          this.activeAreaId = String(this.AreaList[0].AreaId)
        } else {
          this.tabIndex = this.AreaList.findIndex(a => String(a.AreaId) === this.activeAreaId)
          if (this.tabIndex < 0) this.tabIndex = 0
        }
        this.loadUnitsForArea()
      }).catch(() => { this.loadingArea = false })
    },
    clickTab(item, index) {
      this.tabIndex = index
      this.activeAreaId = String(item.AreaId)
      this.clearSearchHit()
      this.loadUnitsForArea()
    },
    zonesForActiveArea() {
      const areaId = this.activeAreaId ? parseInt(this.activeAreaId, 10) : 0
      return (this.StorageZoneList || []).filter(
        z => z.HasStorageUnit && Number(z.StorageType) === 2 && z.AreaId == areaId
      )
    },
    getStorageUnitList(StorageZoneId) {
      return this.$http.post('/api/FactoryModel/GetStorageUnitList', JSON.stringify({
        sortConditions: [{ FieldName: 'StorageUnitName', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'StorageZoneId', FieldValues: [StorageZoneId], Operator: 'Equals' },
        ],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return []
        }
        const data = this.$getApiData(res) || {}
        return Array.isArray(data) ? data : (data.Collection || [])
      }).catch(() => [])
    },
    loadUnitsForArea() {
      const zones = this.zonesForActiveArea()
      this.unitList = []
      this.clearGrid()
      if (!zones.length) {
        this.activeUnitId = null
        return
      }
      this.loadingUnits = true
      Promise.all(zones.map(z =>
        this.getStorageUnitList(z.StorageZoneId).then(units =>
          (units || []).map(u => ({
            StorageUnitId: u.StorageUnitId,
            StorageUnitName: u.StorageUnitName,
            StorageZoneId: z.StorageZoneId,
            StorageZoneName: z.StorageZoneName,
            StorageZoneCode: z.StorageZoneCode,
          }))
        )
      )).then((groups) => {
        this.loadingUnits = false
        this.unitList = groups.flat()
        this.$nextTick(() => this.initBoardSize())
        if (!this.unitList.length) {
          this.activeUnitId = null
          return
        }
        const keep = this.unitList.some(u => u.StorageUnitId === this.activeUnitId)
        const nextId = keep ? this.activeUnitId : this.unitList[0].StorageUnitId
        this.selectUnit(nextId)
      }).catch(() => { this.loadingUnits = false })
    },
    clearGrid() {
      this.activeUnit = null
      this.displayCells = []
    },
    clearSearchHit() {
      this.hitCellIds = []
      this.hitToolCode = ''
      this.pendingScrollCellId = null
    },
    applyScrollValue(key, value) {
      const next = Math.max(0, Number(value) || 0)
      // 同值不触发更新时先微调
      if (next === this[key]) {
        this[key] = next + 0.01
        this.$nextTick(() => { this[key] = next })
      } else {
        this[key] = next
      }
    },
    selectUnit(unitId) {
      if (!unitId) {
        this.activeUnitId = null
        this.clearGrid()
        return
      }
      this.activeUnitId = unitId
      this.loadUnitGrid(unitId)
    },
    getStockByUnit(StorageUnitId) {
      return this.$http.post('/api/ToolingMgmt/GetToolingCurrentStock', JSON.stringify({
        filterConditions: [
          { FieldName: 'StorageUnitId', FieldValues: [StorageUnitId], Operator: 'Equals' },
        ],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return []
        }
        const data = this.$getApiData(res) || {}
        return Array.isArray(data) ? data : (data.Collection || [])
      }).catch(() => [])
    },
    getStockByArea(AreaId) {
      return this.$http.post('/api/ToolingMgmt/GetToolingCurrentStock', JSON.stringify({
        filterConditions: [
          { FieldName: 'AreaId', FieldValues: [AreaId], Operator: 'Equals' },
        ],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return []
        }
        const data = this.$getApiData(res) || {}
        return Array.isArray(data) ? data : (data.Collection || [])
      }).catch(() => [])
    },
    mapStockByCell(stocks) {
      const map = {}
        ; (stocks || []).forEach((s) => {
          // Qty=0 为已出库，仍展示并标红
          if (!s.StorageCellId) return
          if (!map[s.StorageCellId]) map[s.StorageCellId] = []
          map[s.StorageCellId].push(s)
        })
      return map
    },
    buildDisplayCells(unit, stockByCellId) {
      const rowCount = unit.StorageRowCount || 0
      const colCount = unit.StorageColCount || 0
      const cells = unit.StorageCell || []
      const occupied = new Set()
      const display = []

      cells.forEach((c) => {
        for (let r = c.StorageTopIndex; r <= c.StorageBottomIndex; r++) {
          for (let col = c.StorageLeftIndex; col <= c.StorageRightIndex; col++) {
            occupied.add(r + '-' + col)
          }
        }
        display.push({
          key: 'c-' + c.StorageCellId,
          StorageCellId: c.StorageCellId,
          StorageCellName: c.StorageCellName,
          top: c.StorageTopIndex,
          left: c.StorageLeftIndex,
          bottom: c.StorageBottomIndex,
          right: c.StorageRightIndex,
          tools: stockByCellId[c.StorageCellId] || [],
          empty: false,
        })
      })

      for (let r = 0; r < rowCount; r++) {
        for (let c = 0; c < colCount; c++) {
          if (!occupied.has(r + '-' + c)) {
            display.push({
              key: 'e-' + r + '-' + c,
              StorageCellId: null,
              StorageCellName: '',
              top: r,
              left: c,
              bottom: r,
              right: c,
              tools: [],
              empty: true,
            })
          }
        }
      }
      return display
    },
    loadUnitGrid(unitId) {
      this.loadingGrid = true
      Promise.all([
        this.$http.get('/api/FactoryModel/GetStorageUnitById?id=' + unitId),
        this.getStockByUnit(unitId),
      ]).then(([unitRes, stocks]) => {
        this.loadingGrid = false
        if (!this.$isApiSuccess(unitRes)) {
          this.showMsg('error', this.resMessage(unitRes))
          this.clearGrid()
          return
        }
        this.activeUnit = this.$getApiData(unitRes) || {}
        const stockByCellId = this.mapStockByCell(stocks)
        this.displayCells = this.buildDisplayCells(this.activeUnit, stockByCellId)
        this.gridScrollLeft = 0
        this.gridScrollTop = 0
        this.updateCellSize()
        this.$nextTick(() => {
          this.initBoardSize()
          setTimeout(() => {
            if (this.pendingScrollCellId) {
              const cellId = this.pendingScrollCellId
              this.pendingScrollCellId = null
              this.scrollToCell(cellId)
            }
          }, 150)
        })
      }).catch(() => { this.loadingGrid = false })
    },
    findDisplayCell(cellId) {
      if (cellId == null || cellId === '') return null
      return (this.displayCells || []).find(c => String(c.StorageCellId) === String(cellId)) || null
    },
    scrollToCell(cellId) {
      const target = this.findDisplayCell(cellId)
      if (!target) return

      const cw = this.cellW || CELL_MIN_W
      const ch = this.cellH || CELL_MIN_H
      const spanCol = (target.right - target.left) + 1
      const spanRow = (target.bottom - target.top) + 1
      const cellLeft = target.left * (cw + CELL_GAP)
      const cellTop = target.top * (ch + CELL_GAP)
      const cellW = spanCol * cw + (spanCol - 1) * CELL_GAP
      const cellH = spanRow * ch + (spanRow - 1) * CELL_GAP

      const apply = (panelW, panelH) => {
        const nextLeft = Math.max(0, cellLeft - panelW / 2 + cellW / 2)
        const nextTop = Math.max(0, cellTop - panelH / 2 + cellH / 2)
        // 分属两个 scroll-view，可同时设
        this.applyScrollValue('gridScrollTop', nextTop)
        this.applyScrollValue('gridScrollLeft', nextLeft)
      }

      this.$nextTick(() => {
        const query = uni.createSelectorQuery().in(this)
        query.select('.grid-panel').boundingClientRect()
        query.select('.grid-panel-x').boundingClientRect()
        query.exec((res) => {
          const yPanel = res && res[0]
          const xPanel = res && res[1]
          const panelW = (xPanel && xPanel.width) || (yPanel && yPanel.width) || 300
          const panelH = (yPanel && yPanel.height) || this.boardInnerHeight || 300
          apply(panelW, panelH)
        })
      })
    },
    searchCandidateLoc(stock) {
      if (!stock) return ''
      return [stock.StorageCellName, stock.StorageUnitName, stock.StorageZoneName].filter(Boolean).join(' / ')
    },
    closeSearchPop() {
      if (this.$refs.searchPop) this.$refs.searchPop.close()
      this.searchCandidates = []
    },
    onSearchCandidateChoose(item) {
      if (!item || !item.hits || !item.hits.length) return
      this.closeSearchPop()
      this.locateToolHits(item.hits)
    },
    locateToolHits(hits) {
      if (!hits || !hits.length) {
        this.clearSearchHit()
        this.showMsg('error', '未找到该工具')
        return
      }
      const cellIds = []
      hits.forEach((h) => {
        if (h.StorageCellId && cellIds.indexOf(h.StorageCellId) === -1) {
          cellIds.push(h.StorageCellId)
        }
      })
      const first = hits[0]
      const code = String((first && first.ToolingCode) || '').trim()
      this.hitCellIds = cellIds
      this.hitToolCode = code

      const targetUnitId = first.StorageUnitId
      const targetCellId = first.StorageCellId
      if (targetUnitId === this.activeUnitId) {
        this.$nextTick(() => {
          setTimeout(() => this.scrollToCell(targetCellId), 80)
        })
        return
      }
      const exists = this.unitList.some(u => u.StorageUnitId === targetUnitId)
      if (!exists) {
        this.showMsg('error', '未找到该工具')
        return
      }
      this.pendingScrollCellId = targetCellId
      this.selectUnit(targetUnitId)
    },
    searchTool() {
      const keyword = (this.searchCode || '').trim()
      if (!keyword) {
        this.showMsg('error', '请输入工具编码')
        return
      }
      if (!this.activeAreaId) {
        this.showMsg('error', '暂无数据')
        return
      }
      const areaId = parseInt(this.activeAreaId, 10)
      const kw = keyword.toLowerCase()
      this.loadingGrid = true
      this.getStockByArea(areaId).then((stocks) => {
        this.loadingGrid = false
        const matched = (stocks || []).filter(s =>
          s.StorageCellId && String(s.ToolingCode || '').toLowerCase().indexOf(kw) > -1
        )
        if (!matched.length) {
          this.clearSearchHit()
          this.closeSearchPop()
          this.showMsg('error', '未找到该工具')
          return
        }
        // 按工具去重：同一工具多库位合并为一项
        const groupMap = {}
        const groups = []
        matched.forEach((s) => {
          const key = s.ToolingId != null && s.ToolingId !== ''
            ? ('id:' + s.ToolingId)
            : ('code:' + String(s.ToolingCode || '').trim())
          if (!groupMap[key]) {
            groupMap[key] = { key, stock: s, hits: [] }
            groups.push(groupMap[key])
          }
          groupMap[key].hits.push(s)
        })
        if (groups.length === 1) {
          this.locateToolHits(groups[0].hits)
          return
        }
        this.searchCandidates = groups
        if (this.$refs.searchPop) this.$refs.searchPop.open()
      }).catch(() => { this.loadingGrid = false })
    },
  },
}
</script>

<style>
@import '@/common/css/eqListPage.css';

.eq-align-page.stock-board-page.container {
	position: relative;
	display: flex;
	flex-direction: column;
	width: 100%;
	overflow: hidden;
	box-sizing: border-box;
	background: #fff;
}

.stock-board-page .my-tab-out,
.stock-board-page .handle-container,
.stock-board-page .unit-panel {
	flex-shrink: 0;
}

.board-body {
	flex-shrink: 0;
	overflow: hidden;
	box-sizing: border-box;
	padding: 12px;
}

.unit-panel {
	width: 100%;
	white-space: nowrap;
	box-sizing: border-box;
	background: #fff;
	border-bottom: 1px solid #f0f0f0;
	margin-top: 6px;
}

.unit-panel-in {
	display: inline-flex;
	flex-direction: row;
	align-items: stretch;
	padding: 0 8px;
	box-sizing: border-box;
}

.unit-item {
	display: inline-flex;
	flex-direction: column;
	justify-content: center;
	min-width: 110px;
	max-width: 160px;
	padding: 10px 14px;
	margin: 0 4px;
	border-bottom: 3px solid transparent;
	box-sizing: border-box;
	text-align: center;
}

.unit-item.active {
	background: rgba(167, 33, 38, 0.1);
	border-bottom-color: var(--color-theme1, #a72126);
	color: #303133;
}

.unit-item.active .unit-zone {
	color: var(--color-theme1, #a72126);
}

.unit-item.active .unit-name {
	color: #909399;
}

.unit-zone {
	font-size: 14px;
	font-weight: 600;
	line-height: 1.3;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.unit-name {
	font-size: 14px;
	color: #909399;
	margin-top: 2px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.unit-empty {
	padding: 12px 16px;
	display: inline-block;
}

.grid-panel {
	width: 100%;
	box-sizing: border-box;
}

.grid-panel-x {
	box-sizing: border-box;
}

.rack-grid {
	display: grid;
	gap: 10px;
	box-sizing: border-box;
}

.rack-cell {
	box-sizing: border-box;
	border: 1px solid #d0d4dc;
	border-radius: 3px;
	background: #fff;
	padding: 0;
	display: flex;
	flex-direction: column;
	min-height: 0;
	overflow: hidden;
}

.rack-cell.is-hit {
	background: #002165;
}

.rack-cell.is-hit .cell-name {
	color: #fff;
} 

.cell-name {
	height: 30px;
	line-height: 30px;
	padding: 0 6px;
	font-size: 14px;
	color: #303133;
	background: transparent;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	flex-shrink: 0;
	text-align: center;
	font-weight: 600;
	box-sizing: border-box;
}

.cell-tools {
	flex: 1;
	min-height: 0;
	padding: 0 6px 6px;
	box-sizing: border-box;
}

.cell-tools-static {
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

.cell-tools-static .tool-code {
	flex: 1;
	min-height: 18px;
	height: auto;
	margin-bottom: 4px;
}

.cell-tools-static .tool-code:last-child {
	margin-bottom: 0;
}

.tool-code {
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 14px;
	line-height: 18px;
	color: #303133;
	text-align: center;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	border-radius: 2px;
	box-sizing: border-box;
}

.rack-cell.is-occupied .tool-code {
	color: #fff;
	background: #23A46C;
	margin-bottom: 4px;
}

.rack-cell.is-occupied .tool-code:last-child {
	margin-bottom: 0;
}

.rack-cell.is-occupied .tool-code.tool-outbound {
	background: #de1c31;
}

.tool-code.tool-hit {
	font-weight: 700;
	background: #3a7350;
}

.tool-code.tool-outbound.tool-hit {
	background: #b01528;
}

.empty-tip {
	font-size: 14px;
	color: #909399;
	text-align: center;
	padding: 40px 12px;
}

.empty-tip.sm {
	padding: 24px 12px;
	font-size: 13px;
}

.search-pick-panel {
	width: 86vw;
	max-width: 720px;
	background: #fff;
	border-radius: 8px;
	overflow: hidden;
	box-sizing: border-box;
}

.search-pick-title {
	padding: 14px 16px 10px;
	font-size: 16px;
	font-weight: 600;
	color: #303133;
	text-align: center;
	border-bottom: 1px solid #f0f0f0;
}

.search-pick-list {
	max-height: 50vh;
	box-sizing: border-box;
}

.search-pick-wrap {
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	align-items: flex-start;
	padding: 10px 12px;
	box-sizing: border-box;
}

.search-pick-chip {
	display: inline-flex;
	flex-direction: row;
	align-items: center;
	max-width: 100%;
	margin: 4px;
	padding: 8px 12px;
	border: 1px solid rgba(0, 0, 0, 0.5);
	border-radius: 3px;
	box-sizing: border-box;
	line-height: 1.3;
	white-space: nowrap;
	overflow: hidden;
}

.search-pick-chip:active {
	background: rgba(167, 33, 38, 0.1);
	border-color: rgba(167, 33, 38, 0.6);
}

.search-pick-code {
	flex-shrink: 0;
	font-size: 14px;
	font-weight: 600;
	color: #303133;
}

.search-pick-loc {
	flex-shrink: 1;
	min-width: 0;
	margin-left: 8px;
	font-size: 13px;
	color: #909399;
	overflow: hidden;
	text-overflow: ellipsis;
}

.search-pick-cancel {
	padding: 12px 16px;
	text-align: center;
	font-size: 15px;
	color: #909399;
	border-top: 1px solid #f0f0f0;
}
</style>
