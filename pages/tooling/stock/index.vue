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
					<view v-for="(item, index) in cardList" :key="index"
						class="quality-card quality-card-border swipe-action-item-blue">
						<view class="text-row" style="justify-content: space-between;align-items:center;">
							<view class="text-title text-title-head" style="flex:1;overflow:hidden;text-overflow:ellipsis;">
								{{ item.ToolingName || item.ToolingCode || '--' }}
							</view>
							<view class="qty-badge">{{ displayQty(item) }}</view>
						</view>
						<view class="card-field-rows">
							<view class="text-row">
								<view class="text-title card-label">区域</view>
								<view class="text-normal text-ellipsis card-value">{{ item.AreaName || '--' }}</view>
							</view>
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
						</view>
					</view>
				</view>
				<view v-else-if="!loading" class="noList"><no-data></no-data></view>
			</view>
		</scroll-view>
		<screenPopup ref="screenPopupSearch" :height="260" :screenPopupDataList.sync="screenPopupDataList"
			@reset="resetSearch" @confirm="confirmSearch"></screenPopup>
	
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import screenPopup from '@/components/screenPopup.vue'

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
      searchExtra: { AreaName: '', StorageZoneName: '' },
      screenPopupDataList: [],
      screenPopupData: [
        { key: 'AreaName', value: '', name: '区域', type: 'input' },
        { key: 'StorageZoneName', value: '', name: '存储区', type: 'input' },
      ],
    }
  },
  onLoad() {
    uni.setNavigationBarTitle({ title: '工具现存量' })
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
    this.initScrollHeight()
    this.reload()
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    displayQty(item) {
      if (item.Qty != null && item.Qty !== '') return item.Qty
      if (item.CurrentQty != null && item.CurrentQty !== '') return item.CurrentQty
      return '--'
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
      this.searchExtra = { AreaName: '', StorageZoneName: '' }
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
      if (this.searchExtra.AreaName) {
        filters.push({ FieldName: 'AreaName', FieldValues: [this.searchExtra.AreaName], Operator: 'Contains' })
      }
      if (this.searchExtra.StorageZoneName) {
        filters.push({ FieldName: 'StorageZoneName', FieldValues: [this.searchExtra.StorageZoneName], Operator: 'Contains' })
      }
      const body = {
        pageCondition: { PageIndex: this.pageIndex, PageSize: this.pageSize },
        filterConditions: filters,
        sortConditions: [],
      }
      this.loading = true
      this.$http.post('/api/ToolingMgmt/GetToolingCurrentStock', JSON.stringify(body)).then((res) => {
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
