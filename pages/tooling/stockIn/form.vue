<template>
	<view class="container scan-stock-page" :style="{ height: pageHeight + 'px' }">
		<view class="scan-body">
			<view class="scan-field" @click="openToolPop">
				<text class="scan-input" :class="{ placeholder: !toolDisplay }">{{ toolDisplay || '模具' }}</text>
				<view class="scan-icon" @click.stop="scanTool">
					<i class="scutum-saoma scutumfont"></i>
				</view>
			</view>
			<view v-if="lastInboundTip" class="last-inbound-tip">上次入库：{{ lastInboundTip }}</view>
			<view class="scan-field" @click="openCellPop">
				<text class="scan-input" :class="{ placeholder: !cellDisplay }">{{ cellDisplay || '库位' }}</text>
				<view class="scan-icon" @click.stop="scanCell">
					<i class="scutum-saoma scutumfont"></i>
				</view>
			</view>
			<button class="scan-confirm-btn" :loading="saving" @click="save">确认入库</button>
		</view>
		<tooling-pop ref="toolPop" has-storage-only @choose="onToolChoose" />
		<storage-cell-pop ref="cellPop" @choose="onCellChoose" />
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import moment from '@/common/js/moment.js'
import ToolingPop from '@/components/ToolingPop.vue'
import StorageCellPop from '@/components/StorageCellPop.vue'

export default {
  components: { ToolingPop, StorageCellPop },
  data() {
    return {
      type: '',
      message: '',
      pageHeight: 0,
      formData: {
        StorageZoneId: '',
        StorageZoneName: '',
        StorageUnitId: '',
        StorageUnitName: '',
        StorageCellId: '',
        StorageCellName: '',
        ToolingId: '',
        ToolingCode: '',
        ToolingName: '',
      },
      zoneIdSet: null,
      zoneNameMap: {},
      unitCache: null,
      lastInboundTip: '',
      saving: false,
      resolvingTool: false,
      resolvingCell: false,
    }
  },
  computed: {
    toolDisplay() {
      return this.formData.ToolingName || ''
    },
    cellDisplay() {
      const parts = [
        this.formData.StorageCellName,
        this.formData.StorageUnitName,
        this.formData.StorageZoneName,
      ].filter(Boolean)
      return parts.length ? parts.join(' / ') : ''
    },
  },
  onLoad() {
    uni.setNavigationBarTitle({ title: '工具入库' })
    try {
      const sys = uni.getSystemInfoSync()
      this.pageHeight = sys.windowHeight || 0
    } catch (e) {
      this.pageHeight = 0
    }
    this.preloadZones()
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    clearResolvedTool() {
      this.formData.ToolingId = ''
      this.formData.ToolingCode = ''
      this.formData.ToolingName = ''
      this.lastInboundTip = ''
    },
    clearResolvedCell() {
      this.formData.StorageZoneId = ''
      this.formData.StorageZoneName = ''
      this.formData.StorageUnitId = ''
      this.formData.StorageUnitName = ''
      this.formData.StorageCellId = ''
      this.formData.StorageCellName = ''
    },
    resetForm() {
      this.clearResolvedTool()
      this.clearResolvedCell()
    },
    openToolPop() {
      if (this.$refs.toolPop) this.$refs.toolPop.open()
    },
    openCellPop() {
      if (this.$refs.cellPop) this.$refs.cellPop.open()
    },
    onToolChoose(row) {
      if (!row || !row.ToolingId) return
      this.formData.ToolingId = row.ToolingId
      this.formData.ToolingCode = row.ToolingCode || ''
      this.formData.ToolingName = row.ToolingName || ''
      this.clearResolvedCell()
      this.loadLastInbound(row.ToolingId)
    },
    loadLastInbound(toolingId) {
      this.lastInboundTip = ''
      if (!toolingId) return
      this.$http.post('/api/ToolingMgmt/GetToolingStockRecordList', JSON.stringify({
        filterConditions: [
          { FieldName: 'ToolingId', FieldValues: [toolingId], Operator: 'Equals' },
          { FieldName: 'ToolingStockBizType', FieldValues: [1], Operator: 'Equals' },
        ],
        sortConditions: [{ FieldName: 'ToolingStockRecordId', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 1 },
      })).then((res) => {
        if (!this.$isApiSuccess(res)) return
        if (Number(this.formData.ToolingId) !== Number(toolingId)) return
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        const row = list[0]
        if (!row || !row.StorageCellId) return
        const parts = [row.StorageCellName, row.StorageUnitName, row.StorageZoneName].filter(Boolean)
        this.lastInboundTip = parts.length ? parts.join(' / ') : ''
        this.onCellChoose({
          StorageZoneId: row.StorageZoneId,
          StorageZoneName: row.StorageZoneName || '',
          StorageUnitId: row.StorageUnitId,
          StorageUnitName: row.StorageUnitName || '',
          StorageCellId: row.StorageCellId,
          StorageCellName: row.StorageCellName || '',
        })
      }).catch(() => { })
    },
    onCellChoose(row) {
      if (!row || !row.StorageCellId) return
      this.formData.StorageZoneId = row.StorageZoneId
      this.formData.StorageZoneName = row.StorageZoneName || ''
      this.formData.StorageUnitId = row.StorageUnitId
      this.formData.StorageUnitName = row.StorageUnitName || ''
      this.formData.StorageCellId = row.StorageCellId
      this.formData.StorageCellName = row.StorageCellName || ''
    },
    scanTool() {
      // #ifdef APP-PLUS
      uni.scanCode({
        success: (res) => {
          const code = String((res && res.result) || '').trim()
          if (!code) return this.showMsg('error', '扫码结果无效')
          this.resolveTool(code)
        },
      })
      // #endif
      // #ifndef APP-PLUS
      this.showMsg('error', '请在App中扫码')
      // #endif
    },
    scanCell() {
      // #ifdef APP-PLUS
      uni.scanCode({
        success: (res) => {
          const code = String((res && res.result) || '').trim()
          if (!code) return this.showMsg('error', '扫码结果无效')
          this.resolveCell(code)
        },
      })
      // #endif
      // #ifndef APP-PLUS
      this.showMsg('error', '请在App中扫码')
      // #endif
    },
    resolveTool(code) {
      if (!code) {
        this.clearResolvedTool()
        this.showMsg('error', '请选择或扫描模具')
        return Promise.resolve(false)
      }
      if (this.resolvingTool) return Promise.resolve(false)
      this.resolvingTool = true
      uni.showLoading({ mask: true, title: '匹配中' })
      return this.$http.get('/api/ToolingMgmt/GetToolingByCode?code=' + encodeURIComponent(code)).then((res) => {
        this.resolvingTool = false
        uni.hideLoading()
        if (!this.$isApiSuccess(res)) {
          this.clearResolvedTool()
          this.showMsg('error', this.resMessage(res) || '未找到模具')
          return false
        }
        const row = this.$getApiData(res) || {}
        if (!row.ToolingId) {
          this.clearResolvedTool()
          this.showMsg('error', '未找到模具')
          return false
        }
        this.onToolChoose(row)
        return true
      }).catch(() => {
        this.resolvingTool = false
        uni.hideLoading()
        this.clearResolvedTool()
        this.showMsg('error', '查询模具失败')
        return false
      })
    },
    preloadZones() {
      return this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({
        sortConditions: [{ FieldName: 'StorageZoneCode', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'StorageType', FieldValues: [2], Operator: 'Equals' },
        ],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        const zones = (list || []).filter((z) => z.HasStorageUnit && Number(z.StorageType) === 2)
        this.zoneIdSet = new Set(zones.map((z) => Number(z.StorageZoneId)))
        const map = {}
        zones.forEach((z) => { map[z.StorageZoneId] = z.StorageZoneName || z.StorageZoneCode || '' })
        this.zoneNameMap = map
      }).catch(() => { })
    },
    ensureZones() {
      if (this.zoneIdSet) return Promise.resolve()
      return this.preloadZones()
    },
    loadUnits() {
      if (this.unitCache) return Promise.resolve(this.unitCache)
      return this.$http.post('/api/FactoryModel/GetStorageUnitList', JSON.stringify({
        sortConditions: [{ FieldName: 'StorageUnitName', Operator: 'ASC' }],
        filterConditions: [],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res) || '加载库位失败')
          return []
        }
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        this.unitCache = list || []
        return this.unitCache
      })
    },
    resolveCell(name) {
      if (!name) {
        this.clearResolvedCell()
        this.showMsg('error', '请选择或扫描库位')
        return Promise.resolve(false)
      }
      if (this.resolvingCell) return Promise.resolve(false)
      this.resolvingCell = true
      uni.showLoading({ mask: true, title: '匹配中' })
      return this.ensureZones().then(() => this.loadUnits()).then((units) => {
        this.resolvingCell = false
        uni.hideLoading()
        const zoneSet = this.zoneIdSet || new Set()
        const matches = []
          ; (units || []).forEach((u) => {
            if (zoneSet.size && !zoneSet.has(Number(u.StorageZoneId))) return
              ; (u.StorageCell || []).forEach((c) => {
                if (String(c.StorageCellName || '') === name) {
                  matches.push({
                    StorageZoneId: u.StorageZoneId,
                    StorageZoneName: this.zoneNameMap[u.StorageZoneId] || '',
                    StorageUnitId: u.StorageUnitId,
                    StorageUnitName: u.StorageUnitName || '',
                    StorageCellId: c.StorageCellId,
                    StorageCellName: c.StorageCellName,
                  })
                }
              })
          })
        if (!matches.length) {
          this.clearResolvedCell()
          this.showMsg('error', '未找到库位')
          return false
        }
        if (matches.length > 1) {
          this.clearResolvedCell()
          this.showMsg('error', '库位名称重复，请检查主数据')
          return false
        }
        this.onCellChoose(matches[0])
        return true
      }).catch(() => {
        this.resolvingCell = false
        uni.hideLoading()
        this.clearResolvedCell()
        this.showMsg('error', '查询库位失败')
        return false
      })
    },
    save() {
      if (this.saving) return
      if (!this.formData.ToolingId) return this.showMsg('error', '请选择或扫描模具')
      if (!this.formData.StorageCellId) return this.showMsg('error', '请选择或扫描库位')
      const payload = {
        ToolingStockBizType: 1,
        StorageZoneId: this.formData.StorageZoneId,
        StorageUnitId: this.formData.StorageUnitId,
        StorageCellId: this.formData.StorageCellId,
        ToolingId: this.formData.ToolingId,
        Memo: '',
        OperatedBy: uni.getStorageSync('UserId'),
        OperatedAt: moment().format('YYYY-MM-DD HH:mm:ss'),
      }
      this.saving = true
      this.$http.post('/api/ToolingMgmt/InboundTooling', JSON.stringify(payload)).then((res) => {
        this.saving = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '入库成功')
          this.resetForm()
        } else {
          this.showMsg('error', this.resMessage(res) || '入库失败')
        }
      }).catch(() => { this.saving = false })
    },
  },
}
</script>

<style scoped>
.scan-stock-page {
	overflow: hidden;
	background: #fff;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
}

.scan-body {
	width: 100%;
	max-width: 480px;
	padding: 28px 24px 24px;
	box-sizing: border-box;
}

.scan-field {
	display: flex;
	align-items: center;
	border: 1px solid #777;
	border-radius: 8px;
	height: 52px;
	padding: 0 12px 0 16px;
	margin-bottom: 18px;
	box-sizing: border-box;
	background: #fff;
}

.last-inbound-tip {
	margin: -10px 4px 14px;
	font-size: 12px;
	line-height: 1.4;
	color: #909399;
}

.scan-input {
	flex: 1;
	min-width: 0;
	font-size: 18px;
	color: #333;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.scan-input.placeholder {
	color: #999;
}

.scan-icon {
	width: 40px;
	height: 40px;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.scan-icon .scutumfont {
	font-size: 26px;
	color: #333;
	line-height: 1;
}

.scan-confirm-btn {
	margin-top: 8px;
	height: 52px;
	line-height: 52px;
	background: #e53935;
	color: #fff;
	font-size: 20px;
	font-weight: 600;
	border-radius: 8px;
	border: none;
}

.scan-confirm-btn::after {
	border: none;
}
</style>
