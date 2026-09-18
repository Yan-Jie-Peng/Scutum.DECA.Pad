<template>
	<view class="container page-list-container eq-align-page">
		<view class="my-tab-out" style="padding-top: 6px;" v-if="AreaList.length">
			<scroll-view class="my-tab-container workOrder-tab-container" scroll-x="true" :show-scrollbar="false">
				<view class="my-tab-in" :style="{ width: tabWidth + 'px' }">
					<view
						:class="tabIndex == index ? 'my-tab-item-area my-tab-item my-current-tab-item' : 'my-tab-item-area my-tab-item'"
						v-for="(item, index) in AreaList" :key="item.AreaId" @click="clickTab(item, index)">
						<view class="my-tab-name">{{ item.AreaName }}</view>
						<view class="my-tab-line"></view>
					</view>
				</view>
			</scroll-view>
		</view>
		<view class="handle-container">
			<view class="input-container" style="width: calc(100% - 30px);">
				<input type="text" class="input1" style="left: 10px;" placeholder="工具名称"
					v-model="keyword" confirm-type="search" @confirm="reload">
			</view>
			<i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="openSearch"></i>
			<!-- <i class="scutum-jiahao scutumfont icon2" @click="goAdd"></i> -->
		</view>
		<scroll-view class="content-container" refresher-enabled :refresher-threshold="60"
			:refresher-triggered="trigger" @refresherrefresh="onRefresh" scroll-y
			:style="{ height: scrollHeight + 'px', marginTop: '10px' }" @scrolltolower="loadMore">
			<view class="main-list0 data-container" style="padding: 0 10px;">
				<view v-if="cardList.length" class="card-grid">
					<view v-for="item in cardList" :key="item.ToolingOpRecordId"
						:class="item.EndAt ? 'quality-card-border swipe-action-item-grey' : 'quality-card-border swipe-action-item-purple'"
						class="quality-card">
						<view class="text-row" style="justify-content: space-between;align-items:center;">
							<view class="text-title text-title-head" style="flex:1;overflow:hidden;text-overflow:ellipsis;">
								{{ item.ToolingName || item.ToolingCode || '--' }}
							</view>
							<view class="state-item" :class="item.EndAt ? 'state-item-grey' : 'state-item-purple'">
								{{ item.EndAt ? '已结束' : '进行中' }}
							</view>
						</view>
						<view class="card-field-rows">
							<view class="text-row">
								<view class="text-title card-label">装卸类型</view>
								<view class="text-normal text-ellipsis card-value">{{ setupTypeName(item.ToolingSetupType) }}</view>
							</view>
							<view class="text-row">
								<view class="text-title card-label">生产中心</view>
								<view class="text-normal text-ellipsis card-value">{{ item.WorkCenterName || '--' }}</view>
							</view>
							<view class="text-row">
								<view class="text-title card-label">开始时间</view>
								<view class="text-normal text-ellipsis card-value">{{ formatDt(item.BeginAt) }}</view>
							</view>
							<view class="text-row">
								<view class="text-title card-label">开始操作员</view>
								<view class="text-normal text-ellipsis card-value">{{ item.BeginByName || '--' }}</view>
							</view>
							<template v-if="item.EndAt">
								<view class="text-row">
									<view class="text-title card-label">结束时间</view>
									<view class="text-normal text-ellipsis card-value">{{ formatDt(item.EndAt) }}</view>
								</view>
								<view class="text-row">
									<view class="text-title card-label">结束操作员</view>
									<view class="text-normal text-ellipsis card-value">{{ item.EndByName || '--' }}</view>
								</view>
							</template>
						</view>
						<view v-if="!item.EndAt" class="card-actions">
							<button class="mini-btn" @click.stop="endSetup(item)">结束</button>
						</view>
					</view>
				</view>
				<view v-else-if="!loading" class="noList"><no-data></no-data></view>
			</view>
		</scroll-view>
		<screenPopup ref="screenPopupSearch" :height="280" :screenPopupDataList.sync="screenPopupDataList"
			@reset="resetSearch" @confirm="confirmSearch"></screenPopup>
	
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import screenPopup from '@/components/screenPopup.vue'
import moment from '@/common/js/moment.js'

export default {
  components: { screenPopup },
  data() {
    return {
      type: '',
      message: '',
      AreaList: [],
      tabIndex: 0,
      activeAreaId: '',
      tabWidth: 600,
      keyword: '',
      cardList: [],
      pageIndex: 1,
      pageSize: 20,
      totalCount: 0,
      loading: false,
      trigger: false,
      scrollHeight: 500,
      setupTypeList: [],
      searchExtra: { ToolingSetupType: '', BeginAtStart: '', BeginAtEnd: '' },
      screenPopupDataList: [],
      screenPopupData: [
        { key: 'ToolingSetupType', value: '', name: '装卸类型', type: 'select', array: [], index: 0 },
        { key: 'BeginAtStart', value: '', name: '开始日期', type: 'date' },
        { key: 'BeginAtEnd', value: '', name: '结束日期', type: 'date' },
      ],
    }
  },
  onLoad() {
    uni.setNavigationBarTitle({ title: '工具上下机' })
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
    this.loadSetupTypes()
    this.loadAreas()
  },
  onShow() {
    if (this._inited && (this.activeAreaId || !this.AreaList.length)) this.reload()
    this._inited = true
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    formatDt(v) {
      if (!v) return '--'
      return moment(v).format('YYYY-MM-DD HH:mm')
    },
    setupTypeName(v) {
      const hit = (this.setupTypeList || []).find((x) => String(x.EnumValue) === String(v))
      return hit ? hit.DisplayName : (v != null && v !== '' ? String(v) : '--')
    },
    initScrollHeight() {
      this.$nextTick(() => {
        uni.getSystemInfo({
          success: (sys) => {
            const query = uni.createSelectorQuery().in(this)
            query.select('.handle-container').boundingClientRect()
            query.exec((rets) => {
              const handleRect = rets && rets[0]
              const margin = 10
              if (handleRect && handleRect.bottom) {
                this.scrollHeight = Math.max(200, Math.floor(sys.windowHeight - handleRect.bottom - margin))
              } else {
                this.scrollHeight = Math.max(200, Math.floor(sys.windowHeight - (sys.statusBarHeight || 0) - 140))
              }
            })
          },
        })
      })
    },
    loadSetupTypes() {
      this.$http.post('/api/ToolingMgmt/GetToolingSetupTypeList').then((res) => {
        let list = []
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res)
          list = Array.isArray(data) ? data : ((data && data.Collection) || [])
        }
        this.setupTypeList = list || []
        const hit = this.screenPopupData.find((d) => d.key === 'ToolingSetupType')
        if (hit) hit.array = this.setupTypeList.map((x) => x.DisplayName)
      })
    },
    loadAreas() {
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({
        filterConditions: [],
        pageCondition: { PageIndex: 1, PageSize: 200 },
      })).then((res) => {
        let list = []
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res) || {}
          list = Array.isArray(data) ? data : (data.Collection || [])
        }
        this.AreaList = list
        this.tabWidth = Math.max(600, this.AreaList.length * 100)
        if (this.AreaList.length) {
          this.clickTab(this.AreaList[0], 0)
        } else {
          this.activeAreaId = ''
          this.initScrollHeight()
          this.reload()
        }
      })
    },
    clickTab(item, index) {
      this.tabIndex = index
      this.activeAreaId = item.AreaId
      this.initScrollHeight()
      this.reload()
    },
    openSearch() {
      const typeItem = this.screenPopupData.find((d) => d.key === 'ToolingSetupType')
      if (typeItem) typeItem.array = this.setupTypeList.map((x) => x.DisplayName)
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
      this.screenPopupDataList.forEach((item) => {
        if (this.searchExtra[item.key] != null) item.value = this.searchExtra[item.key]
      })
      this.$refs.screenPopupSearch && this.$refs.screenPopupSearch.show()
    },
    resetSearch() {
      this.screenPopupData.forEach((item) => { item.value = '' })
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
      this.searchExtra = { ToolingSetupType: '', BeginAtStart: '', BeginAtEnd: '' }
      this.reload()
    },
    confirmSearch() {
      this.screenPopupDataList.forEach((item) => {
        let val = item.value
        if (item.key === 'ToolingSetupType' && item.value !== '' && item.value != null) {
          const byName = this.setupTypeList.find((x) => x.DisplayName === item.value)
          const byVal = this.setupTypeList.find((x) => String(x.EnumValue) === String(item.value))
          val = byName ? byName.EnumValue : (byVal ? byVal.EnumValue : item.value)
        }
        this.$set(this.searchExtra, item.key, val)
        const hit = this.screenPopupData.find((d) => d.key === item.key)
        if (hit) hit.value = item.value
      })
      this.reload()
    },
    reload() {
      this.pageIndex = 1
      this.cardList = []
      this.load()
    },
    onRefresh() {
      this.trigger = true
      this.reload()
      setTimeout(() => { this.trigger = false }, 500)
    },
    loadMore() {
      if (this.loading || this.cardList.length >= this.totalCount) return
      this.pageIndex += 1
      this.load(true)
    },
    load(append) {
      const filters = []
      if (this.activeAreaId) {
        filters.push({ FieldName: 'AreaId', FieldValues: [Number(this.activeAreaId)], Operator: 'Equals' })
      }
      if (this.keyword) {
        filters.push({ FieldName: 'ToolingName', FieldValues: [this.keyword], Operator: 'Contains' })
      }
      if (this.searchExtra.ToolingSetupType !== '' && this.searchExtra.ToolingSetupType != null) {
        filters.push({
          FieldName: 'ToolingSetupType',
          FieldValues: [this.searchExtra.ToolingSetupType],
          Operator: 'Equals',
        })
      }
      if (this.searchExtra.BeginAtStart) {
        filters.push({
          FieldName: 'BeginAt',
          FieldValues: [moment(this.searchExtra.BeginAtStart).format('YYYY-MM-DD')],
          Operator: 'IsGreaterThanOrEqaulTo',
        })
      }
      if (this.searchExtra.BeginAtEnd) {
        filters.push({
          FieldName: 'BeginAt',
          FieldValues: [moment(this.searchExtra.BeginAtEnd).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan',
        })
      }
      const body = {
        sortConditions: [{ FieldName: 'BeginAt', Operator: 'DESC' }],
        pageCondition: { PageIndex: this.pageIndex, PageSize: this.pageSize },
        filterConditions: filters,
      }
      this.loading = true
      this.$http.post('/api/ToolingMgmt/GetToolingSetupRecordList', JSON.stringify(body)).then((res) => {
        this.loading = false
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return
        }
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        this.totalCount = Array.isArray(data) ? list.length : (data.TotalCount != null ? data.TotalCount : list.length)
        this.cardList = append ? this.cardList.concat(list) : list
      }).catch(() => { this.loading = false })
    },
    goAdd() {
      const q = this.activeAreaId ? `?areaId=${this.activeAreaId}` : ''
      uni.navigateTo({ url: `/pages/tooling/setup/form${q}` })
    },
    endSetup(item) {
      uni.showModal({
        title: '提示',
        content: '确定结束该记录？',
        success: (r) => {
          if (!r.confirm) return
          const userId = this.$store.state.UserId
          this.$http.post(`/api/ToolingMgmt/EndToolingSetup?id=${item.ToolingOpRecordId}&userId=${userId}`).then((res) => {
            if (this.$isApiSuccess(res) || res.status == 200) {
              this.showMsg('success', '已结束')
              this.reload()
            } else {
              this.showMsg('error', this.resMessage(res))
            }
          })
        },
      })
    },
  },
}
</script>

<style>
@import '@/common/css/eqListPage.css';
</style>
