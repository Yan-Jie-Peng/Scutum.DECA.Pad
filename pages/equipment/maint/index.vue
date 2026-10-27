<template>
	<view class="container page-list-container eq-align-page">
		<view class="top-tit-container">
			<view class="top-tit-row">
				<view class="view-switch">
					<view :class="['view-switch__item', { 'is-active': !currentStatus }]" @click="clickState('')">
						全部
						<text v-if="getStatusTabCount('') > 0" class="insp-status-tab-badge">{{ getStatusTabCount('') }}</text>
					</view>
					<view v-for="item in statusList" :key="item.value"
						:class="['view-switch__item', { 'is-active': currentStatus === item.value }]"
						@click="clickState(item.value)">
						{{ item.label }}
						<text v-if="getStatusTabCount(item.value) > 0" class="insp-status-tab-badge">{{ getStatusTabCount(item.value) }}</text>
					</view>
				</view>
			</view>
		</view>
		<view class="handle-container">
			<view class="input-container" style="width: calc(100% - 60px);">
				<input type="text" class="input1" style="left: 10px;" placeholder="请输入单据号"
					v-model="keyword" confirm-type="search" @confirm="reload">
			</view>
			<i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="openSearch"></i>
			<i v-if="!DisabledBtn('EQP.EqMaintOrder.Add')" class="scutum-jiahao scutumfont icon2" @click="goAdd"></i>
		</view>
		<scroll-view class="content-container" refresher-enabled :refresher-threshold="60"
			:refresher-triggered="trigger" @refresherrefresh="onRefresh" scroll-y
			:style="{ height: scrollHeight + 'px', marginTop: '10px' }" @scrolltolower="loadMore">
			<view class="main-list0 data-container" style="padding: 0 10px;">
				<view v-if="cardList.length" class="card-grid">
					<view v-for="item in cardList" :key="item.EqMaintOrderId"
						:class="statusBorderClass(item.EqMaintOrderStatus)" class="quality-card" @click="goDetail(item)">
						<view class="text-row" style="justify-content: space-between;align-items:center;">
							<view class="text-title text-title-head" style="flex:1;overflow:hidden;text-overflow:ellipsis;">
								{{ item.OrderNO || '--' }}
							</view>
							<view :class="statusBadgeClass(item.EqMaintOrderStatus)" class="state-item">
								{{ statusLabel(item.EqMaintOrderStatus) }}
							</view>
						</view>
						<view class="card-field-rows">
							<view class="text-row">
								<view class="text-title card-label">设备</view>
								<view class="text-normal text-ellipsis card-value">{{ item.EqName || item.EqCode || '--' }}</view>
							</view>
							<view class="text-row">
								<view class="text-title card-label">计划日期</view>
								<view class="text-normal text-ellipsis card-value">{{ formatDate(item.PlanDate) }}</view>
							</view>
							<view class="text-row">
								<view class="text-title card-label">规程</view>
								<view class="text-normal text-ellipsis card-value">{{ item.EqMaintSpecName || '--' }}</view>
							</view>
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

const STATUS_LIST = [
  { value: '100', label: '新建' },
  { value: '200', label: '执行' },
  { value: '300', label: '已完成' },
  { value: '400', label: '已关闭' },
]

function statusLabel(status) {
  const hit = STATUS_LIST.find((s) => s.value === String(status))
  return hit ? hit.label : '--'
}
function statusBadgeClass(status) {
  const s = String(status)
  if (s === '100') return 'state-item-orange'
  if (s === '200') return 'state-item-purple'
  if (s === '300') return 'state-item-blue'
  if (s === '400') return 'state-item-grey'
  return 'state-item-grey'
}
function statusBorderClass(status) {
  const s = String(status)
  if (s === '100') return 'quality-card-border swipe-action-item-orange'
  if (s === '200') return 'quality-card-border swipe-action-item-purple'
  if (s === '300') return 'quality-card-border swipe-action-item-blue'
  if (s === '400') return 'quality-card-border swipe-action-item-grey'
  return 'quality-card-border swipe-action-item-grey'
}

export default {
  components: { screenPopup },
  data() {
    return {
      type: '',
      message: '',
      statusList: STATUS_LIST,
      currentStatus: '',
      keyword: '',
      cardList: [],
      pageIndex: 1,
      pageSize: 20,
      totalCount: 0,
      loading: false,
      trigger: false,
      scrollHeight: 500,
      searchExtra: { EqName: '', PlanDateStart: '', PlanDateEnd: '' },
      statusCountMap: {},
      screenPopupDataList: [],
      screenPopupData: [
        { key: 'EqName', value: '', name: '设备名称', type: 'input' },
        { key: 'PlanDateStart', value: '', name: '计划开始', type: 'date' },
        { key: 'PlanDateEnd', value: '', name: '计划结束', type: 'date' },
      ],
    }
  },
  onLoad() {
    uni.setNavigationBarTitle({ title: '设备保养' })
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
    this.initScrollHeight()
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
    statusLabel,
    statusBadgeClass,
    statusBorderClass,
    getStatusTabCount(status) {
      if (!status) return Number(this.statusCountMap.__all__) || 0
      return Number(this.statusCountMap[String(status)]) || 0
    },
    loadStatusCounts() {
      const values = this.statusList.map((s) => s.value)
      const reqs = values.map((st) => {
        const body = {
          sortConditions: [],
          pageCondition: { PageIndex: 1, PageSize: 1 },
          filterConditions: [
            { FieldName: 'EqMaintOrderStatus', FieldValues: [st], Operator: 'Equals' },
          ],
        }
        return this.$http.post('/api/MaintMgmt/GetEqMaintOrderList', JSON.stringify(body)).then((res) => {
          if (!this.$isApiSuccess(res)) return { status: String(st), total: 0 }
          const data = this.$getApiData(res) || {}
          const total = Array.isArray(data) ? data.length : (data.TotalCount != null ? data.TotalCount : 0)
          return { status: String(st), total: Number(total) || 0 }
        }).catch(() => ({ status: String(st), total: 0 }))
      })
      Promise.all(reqs).then((rows) => {
        const map = {}
        let all = 0
        rows.forEach((r) => {
          map[r.status] = r.total
          all += r.total
        })
        map.__all__ = all
        this.statusCountMap = map
      })
    },
    formatDate(v) {
      if (!v) return '--'
      return moment(v).format('YYYY-MM-DD')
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
                this.scrollHeight = Math.max(200, Math.floor(sys.windowHeight - (sys.statusBarHeight || 0) - 120))
              }
            })
          },
        })
      })
    },
    clickState(v) {
      this.currentStatus = v
      this.reload()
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
      this.searchExtra = { EqName: '', PlanDateStart: '', PlanDateEnd: '' }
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
      this.loadStatusCounts()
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
        filters.push({ FieldName: 'OrderNO', FieldValues: [this.keyword], Operator: 'Contains' })
      }
      if (this.currentStatus) {
        filters.push({ FieldName: 'EqMaintOrderStatus', FieldValues: [this.currentStatus], Operator: 'Equals' })
      }
      if (this.searchExtra.EqName) {
        filters.push({ FieldName: 'EqName', FieldValues: [this.searchExtra.EqName], Operator: 'Contains' })
      }
      if (this.searchExtra.PlanDateStart) {
        filters.push({
          FieldName: 'PlanDate',
          FieldValues: [moment(this.searchExtra.PlanDateStart).format('YYYY-MM-DD')],
          Operator: 'IsGreaterThanOrEqaulTo',
        })
      }
      if (this.searchExtra.PlanDateEnd) {
        filters.push({
          FieldName: 'PlanDate',
          FieldValues: [moment(this.searchExtra.PlanDateEnd).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan',
        })
      }
      const body = {
        sortConditions: [{ FieldName: 'EqMaintOrderId', Operator: 'DESC' }],
        pageCondition: { PageIndex: this.pageIndex, PageSize: this.pageSize },
        filterConditions: filters,
      }
      this.loading = true
      this.$http.post('/api/MaintMgmt/GetEqMaintOrderList', JSON.stringify(body)).then((res) => {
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
      if (this.DisabledBtn('EQP.EqMaintOrder.Add')) return
      uni.navigateTo({ url: '/pages/equipment/maint/detail?mode=add' })
    },
    goDetail(item) {
      uni.navigateTo({ url: `/pages/equipment/maint/detail?id=${item.EqMaintOrderId}` })
    },
  },
}
</script>

<style>
@import '@/common/css/eqListPage.css';
</style>
