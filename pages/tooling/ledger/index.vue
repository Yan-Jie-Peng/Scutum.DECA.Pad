<template>
	<view class="container page-list-container eq-align-page">
		<view class="handle-container">
			<view class="input-container" style="width: calc(100% - 30px);">
				<input type="text" class="input1" style="left: 10px;" placeholder="工具名称"
					v-model="keyword" confirm-type="search" @confirm="reload">
			</view>
			<i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="openSearch"></i>
		</view>
		<scroll-view class="content-container" refresher-enabled :refresher-threshold="60"
			:refresher-triggered="trigger" @refresherrefresh="onRefresh" scroll-y
			:style="{ height: scrollHeight + 'px', marginTop: '10px' }" @scrolltolower="loadMore">
			<view class="main-list0 data-container" style="padding: 0 10px;">
				<view v-if="cardList.length" class="card-grid">
					<view v-for="item in cardList" :key="item.ToolingStockRecordId"
						:class="bizBorderClass(item.ToolingStockBizType)" class="quality-card">
						<view class="text-row" style="justify-content: space-between;align-items:center;">
							<view class="text-title text-title-head" style="flex:1;overflow:hidden;text-overflow:ellipsis;">
								{{ item.ToolingName || item.ToolingCode || '--' }}
							</view>
							<view :class="bizBadgeClass(item.ToolingStockBizType)" class="state-item">
								{{ bizTypeName(item.ToolingStockBizType) }}
							</view>
						</view>
						<view class="card-field-rows">
							<view class="text-row">
								<view class="text-title card-label">存储区</view>
								<view class="text-normal text-ellipsis card-value">{{ item.StorageZoneName || '--' }}</view>
							</view>
							<view class="text-row">
								<view class="text-title card-label">存储单元</view>
								<view class="text-normal text-ellipsis card-value">{{ item.StorageUnitName || '--' }}</view>
							</view>
							<view class="text-row">
								<view class="text-title card-label">库位</view>
								<view class="text-normal text-ellipsis card-value">{{ item.StorageCellName || '--' }}</view>
							</view>
							<view class="text-row">
								<view class="text-title card-label">操作人</view>
								<view class="text-normal text-ellipsis card-value">{{ item.OperatedByName || '--' }}</view>
							</view>
							<view class="text-row">
								<view class="text-title card-label">操作时间</view>
								<view class="text-normal text-ellipsis card-value">{{ formatDt(item.OperatedAt) }}</view>
							</view>
						</view>
					</view>
				</view>
				<view v-else-if="!loading" class="noList"><no-data></no-data></view>
			</view>
		</scroll-view>
		<screenPopup ref="screenPopupSearch" :height="300" :screenPopupDataList.sync="screenPopupDataList"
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
      keyword: '',
      cardList: [],
      pageIndex: 1,
      pageSize: 20,
      totalCount: 0,
      loading: false,
      trigger: false,
      scrollHeight: 500,
      bizTypeList: [],
      searchExtra: { StorageZoneName: '', ToolingStockBizTypeName: '', OperatedAtStart: '', OperatedAtEnd: '' },
      screenPopupDataList: [],
      screenPopupData: [
        { key: 'StorageZoneName', value: '', name: '存储区', type: 'input' },
        { key: 'ToolingStockBizTypeName', value: '', name: '业务类型', type: 'select', array: [] },
        { key: 'OperatedAtStart', value: '', name: '开始日期', type: 'date' },
        { key: 'OperatedAtEnd', value: '', name: '结束日期', type: 'date' },
      ],
    }
  },
  onLoad() {
    uni.setNavigationBarTitle({ title: '工具台账' })
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
    this.initScrollHeight()
    this.loadBizTypes()
    this.reload()
  },
  onShow() {
    if (this._inited) this.reload()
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
    bizTypeName(v) {
      const hit = (this.bizTypeList || []).find((x) => String(x.EnumValue) === String(v))
      if (hit) return hit.DisplayName
      if (String(v) === '1') return '入库'
      if (String(v) === '2') return '出库'
      return v != null && v !== '' ? String(v) : '--'
    },
    bizBadgeClass(v) {
      if (String(v) === '1') return 'state-item-orange'
      if (String(v) === '2') return 'state-item-purple'
      return 'state-item-grey'
    },
    bizBorderClass(v) {
      if (String(v) === '1') return 'quality-card-border swipe-action-item-orange'
      if (String(v) === '2') return 'quality-card-border swipe-action-item-purple'
      return 'quality-card-border swipe-action-item-grey'
    },
    loadBizTypes() {
      this.$http.post('/api/ToolingMgmt/GetToolingStockBizTypeList').then((res) => {
        let list = []
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res)
          list = Array.isArray(data) ? data : ((data && data.Collection) || [])
        }
        this.bizTypeList = list || []
        const hit = this.screenPopupData.find((d) => d.key === 'ToolingStockBizTypeName')
        if (hit) hit.array = this.bizTypeList.map((x) => x.DisplayName)
      })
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
                this.scrollHeight = Math.max(200, Math.floor(sys.windowHeight - (sys.statusBarHeight || 0) - 100))
              }
            })
          },
        })
      })
    },
    openSearch() {
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
      this.screenPopupDataList.forEach((item) => {
        if (this.searchExtra[item.key] != null) item.value = this.searchExtra[item.key]
      })
      this.$refs.screenPopupSearch && this.$refs.screenPopupSearch.show()
    },
    resetSearch() {
      this.screenPopupData.forEach((item) => { item.value = '' })
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
      this.searchExtra = { StorageZoneName: '', ToolingStockBizTypeName: '', OperatedAtStart: '', OperatedAtEnd: '' }
      this.reload()
    },
    confirmSearch() {
      this.screenPopupDataList.forEach((item) => {
        this.$set(this.searchExtra, item.key, item.value)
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
      if (this.keyword) {
        filters.push({ FieldName: 'ToolingName', FieldValues: [this.keyword], Operator: 'Contains' })
      }
      if (this.searchExtra.StorageZoneName) {
        filters.push({ FieldName: 'StorageZoneName', FieldValues: [this.searchExtra.StorageZoneName], Operator: 'Contains' })
      }
      if (this.searchExtra.ToolingStockBizTypeName) {
        const hit = (this.bizTypeList || []).find((x) => x.DisplayName === this.searchExtra.ToolingStockBizTypeName)
        if (hit) {
          filters.push({ FieldName: 'ToolingStockBizType', FieldValues: [hit.EnumValue], Operator: 'Equals' })
        }
      }
      if (this.searchExtra.OperatedAtStart) {
        filters.push({
          FieldName: 'OperatedAt',
          FieldValues: [moment(this.searchExtra.OperatedAtStart).format('YYYY-MM-DD')],
          Operator: 'IsGreaterThanOrEqaulTo',
        })
      }
      if (this.searchExtra.OperatedAtEnd) {
        filters.push({
          FieldName: 'OperatedAt',
          FieldValues: [moment(this.searchExtra.OperatedAtEnd).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan',
        })
      }
      const body = {
        sortConditions: [{ FieldName: 'ToolingStockRecordId', Operator: 'DESC' }],
        pageCondition: { PageIndex: this.pageIndex, PageSize: this.pageSize },
        filterConditions: filters,
      }
      this.loading = true
      this.$http.post('/api/ToolingMgmt/GetToolingStockRecordList', JSON.stringify(body)).then((res) => {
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
  },
}
</script>

<style>
@import '@/common/css/eqListPage.css';
</style>
