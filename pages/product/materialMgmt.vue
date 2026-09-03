<template>
	<view class="container page-list-container">
		<view class="top-tit-container">
			<view class="top-tit-item">
				<view class="top-tit-item-name">原料管理</view>
			</view>
		</view>

		<view class="my-tab-out" style="padding-top: 6px;" v-if="AreaList.length">
			<scroll-view class="my-tab-container workOrder-tab-container" scroll-x="true">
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
			<view class="input-container" style="width: calc(100% - 60px);">
				<input type="text" class="input1" style="left: 10px;" placeholder="请输入ERP工单号"
					v-model="searchData0.MfgOrderNo" confirm-type="search" @confirm="search0" @keyup.enter="search0">
			</view>
			<i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="getSearch"></i>
			<i class="scutum-saoma scutumfont icon1" @click="toScanMfgOrder"></i>
		</view>

		<scroll-view class="content-container" refresher-enabled :refresher-threshold="60"
			:refresher-triggered="trigger" @refresherrefresh="refresherrefresh" scroll-y="true"
			:scroll-top="scrollToTop1" :style="{ height: scrollHeight + 'px', marginTop: '10px' }"
			@scrolltolower="handleScrollToLower">
			<view class="main-list-out" style="padding-top: 0;">
				<view class="main-list0 data-container" style="padding: 0 10px;">
					<uni-swipe-action v-if="cardList.length > 0">
						<uni-list :border="false">
							<uni-swipe-action-item
								:class="getMaterialReciveStatusBorder(item)"
								class="swipe-action-item"
								style="margin-bottom: 10px; border-radius: 12px;"
								v-for="(item, index) in cardList" :key="item.MfgOrderId + '-' + index" :threshold="0">
								<uni-list-item :border="false">
									<template v-slot:body>
										<view style="width: 100%;" class="list-item" @click="openDetail(item)">
											<view class="text-row card-header-row">
												<view class="text-title text-title-head">{{ item.MfgOrderNo || '' }}</view>
												<view v-if="getMaterialReciveStatusText(item.MaterialReciveStatus)"
													:class="getMaterialReciveStatusBadgeClass(item.MaterialReciveStatus)"
													class="state-item">
													{{ getMaterialReciveStatusText(item.MaterialReciveStatus) }}
												</view>
											</view>
											<!-- <view class="text-row erp-status-row">
												<view class="text-title" style="width: 90px;">ERP状态</view>
												<view v-if="getErpStatusText(item.ErpStatus)" class="state-item erp-state-item"
													:state="item.ErpStatus">
													{{ getErpStatusText(item.ErpStatus) }}
												</view>
											</view> -->
											<view class="text-row">
												<view class="text-title" style="width: 90px;">订单日期</view>
												<view class="text-normal text-right">{{ formatDate(item.MfgOrderDate) }}</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width: 90px;">产品编码</view>
												<view class="text-normal text-right text-ellipsis">{{ item.ProductCode || '' }}</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width: 90px;">产品名称</view>
												<view class="text-normal text-right text-ellipsis">{{ item.ProductName || '' }}</view>
											</view>
											<!-- <view class="text-row">
												<view class="text-title" style="width: 90px;">规格型号</view>
												<view class="text-normal text-right text-ellipsis">{{ item.ProductModelNo || '' }}</view>
											</view> -->
											<view class="text-row">
												<view class="text-title" style="width: 90px;">数量</view>
												<view class="text-normal text-right">{{ item.Qty != null ? item.Qty : '' }}{{ item.ProductUnitName ? ' ' + item.ProductUnitName : '' }}</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width: 90px;">计划开始</view>
												<view class="text-normal text-right">{{ formatDate(item.PlanStartAt) }}</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width: 90px;">计划结束</view>
												<view class="text-normal text-right">{{ formatDate(item.PlanEndAt) }}</view>
											</view>
										</view>
									</template>
								</uni-list-item>
							</uni-swipe-action-item>
						</uni-list>
					</uni-swipe-action>
					<no-data v-else-if="!loadingData"></no-data>
				</view>
			</view>
		</scroll-view>

		<screenPopup ref="screenPopupSearch" :height="350" :labelWidth="90"
			:screenPopupDataList.sync="screenPopupDataList" @reset="reset" @confirm="confirm"></screenPopup>
	</view>
</template>

<script>
import screenPopup from '../../components/screenPopup.vue';
import moment from '@/common/js/moment.js';

const RECEIVE_STATUS_BORDER = {
  0: 'swipe-action-item-receive-0',
  1: 'swipe-action-item-receive-1',
  2: 'swipe-action-item-receive-2'
};
const RECEIVE_STATUS_BADGE = {
  0: 'state-item-orange',
  1: 'state-item-purple',
  2: 'state-item-green'
};
const DEFAULT_RECEIVE_STATUS = '0,1';

export default {
  components: { screenPopup },
  data() {
    return {
      trigger: false,
      loadingData: true,
      scrollToTop1: 0,
      scrollHeight: 0,
      PageIndex: 1,
      PageSize: 20,
      TotalCount: 0,
      cardList: [],
      tabIndex: 0,
      tabWidth: 0,
      AreaList: [],
      currentAreaId: '',
      MaterialReciveStatusList: [],
      searchData0: {
        MfgOrderNo: '',
        ProductCode: '',
        ProductName: '',
        StartDateTime: '',
        EndDateTime: '',
        MaterialReciveStatus: DEFAULT_RECEIVE_STATUS
      },
      screenPopupData: [],
      screenPopupDataList: []
    };
  },
  mounted() {
    this.loadMaterialReciveStatusList().then(() => {
      this.buildScreenPopupData();
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData));
      this.getArea().then(() => {
        this.loadData();
        this.initScrollHeight();
      });
    });
    uni.onWindowResize(() => { this.initScrollHeight(); });
  },
  methods: {
    formatDate(val) {
      if (!val) return '';
      const m = moment(val);
      return m.isValid() ? m.format('YYYY-MM-DD') : '';
    },
    formatStatusLabel(name) {
      return String(name || '').replace(/领料/g, '收料');
    },
    getMaterialReciveStatusText(status) {
      const item = (this.MaterialReciveStatusList || []).find(
        (a) => String(a.RawValue ?? a.EnumValue) === String(status)
      );
      if (item) return this.formatStatusLabel(item.DisplayName);
      const legacy = { 0: '未收料', 1: '部分收料', 2: '收料完成' };
      return legacy[status] || legacy[String(status)] || '';
    },
    getMaterialReciveStatusBorder(item) {
      const key = String(item.MaterialReciveStatus);
      return RECEIVE_STATUS_BORDER[key] || 'swipe-action-item-receive-0';
    },
    getMaterialReciveStatusBadgeClass(status) {
      return RECEIVE_STATUS_BADGE[String(status)] || 'state-item-orange';
    },
    getMaterialReciveStatusCheckboxOptions() {
      if ((this.MaterialReciveStatusList || []).length) {
        return this.MaterialReciveStatusList.map((item) => ({
          value: item.RawValue ?? item.EnumValue,
          text: this.formatStatusLabel(item.DisplayName)
        }));
      }
      return [
        { value: 0, text: '未收料' },
        { value: 1, text: '部分收料' },
        { value: 2, text: '收料完成' }
      ];
    },
    buildScreenPopupData() {
      this.screenPopupData = [{
        key: 'MaterialReciveStatus',
        value: DEFAULT_RECEIVE_STATUS,
        name: '收料状态',
        type: 'checkbox',
        array: this.getMaterialReciveStatusCheckboxOptions()
      }, {
        key: 'ProductCode',
        value: '',
        name: '产品编码',
        type: 'input'
      }, {
        key: 'ProductName',
        value: '',
        name: '产品名称',
        type: 'input'
      }, {
        key: 'StartDateTime',
        value: '',
        name: '开始日期',
        type: 'date'
      }, {
        key: 'EndDateTime',
        value: '',
        name: '结束日期',
        type: 'date'
      }];
    },
    loadMaterialReciveStatusList() {
      return this.$http.post('/api/RawMaterialMgmt/GetMaterialReciveStatusList', JSON.stringify({})).then((res) => {
        if (this.$isApiSuccess(res)) {
          this.MaterialReciveStatusList = this.$getApiData(res) || [];
        }
      }).catch(() => { });
    },
    getArea() {
      return new Promise((resolve) => {
        const sortFilter = {
          FilterConditions: [{
            FieldName: 'SiteId',
            FieldValues: [uni.getStorageSync('defaultSiteId')],
            Operator: 'equals'
          }, {
            FieldName: 'HasWorkCenter',
            FieldValues: [true],
            Operator: 'Equals'
          }],
          SortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }]
        };
        this.$http.post('/Api/FactoryModel/GetAreaList', JSON.stringify(sortFilter)).then((res) => {
          if (this.$isApiSuccess(res)) {
            this.AreaList = (this.$getApiData(res) || {}).Collection || [];
            if (this.AreaList.length) {
              this.currentAreaId = this.AreaList[0].AreaId;
            }
            this.setTabWidth();
          }
          resolve();
        }).catch(() => resolve());
      });
    },
    setTabWidth() {
      this.$nextTick(() => {
        const query = uni.createSelectorQuery().in(this);
        query.selectAll('.my-tab-item-area').boundingClientRect((rects) => {
          let w = 0;
          (rects || []).forEach((a) => { w += a.width; });
          this.tabWidth = w;
        }).exec();
      });
    },
    clickTab(item, index) {
      this.tabIndex = index;
      this.currentAreaId = item.AreaId;
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    },
    initScrollHeight() {
      this.$nextTick(() => {
        uni.getSystemInfo({
          success: (sys) => {
            const query = uni.createSelectorQuery().in(this);
            query.select('.handle-container').boundingClientRect();
            query.exec((rets) => {
              const handleRect = rets && rets[0];
              const tabBarH = 66;
              const margin = 10;
              if (handleRect && handleRect.bottom) {
                this.scrollHeight = Math.max(200, Math.floor(sys.windowHeight - handleRect.bottom - tabBarH - margin));
              } else {
                let offset = 56 + 52 + margin + tabBarH;
                if (this.AreaList.length) offset += 44;
                this.scrollHeight = Math.max(200, Math.floor(sys.windowHeight - (sys.statusBarHeight || 0) - offset));
              }
            });
          }
        });
      });
    },
    buildFilters() {
      const filters = [
        { FieldName: 'SiteId', FieldValues: [uni.getStorageSync('defaultSiteId')], Operator: 'Equals' },
        { FieldName: 'AreaId', FieldValues: [this.currentAreaId], Operator: 'Equals' }
      ];
      if (this.searchData0.MfgOrderNo) {
        filters.push({
          FieldName: 'MfgOrderNo',
          FieldValues: [this.searchData0.MfgOrderNo],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.ProductCode) {
        filters.push({
          FieldName: 'ProductCode',
          FieldValues: [this.searchData0.ProductCode],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.ProductName) {
        filters.push({
          FieldName: 'ProductName',
          FieldValues: [this.searchData0.ProductName],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.StartDateTime) {
        filters.push({
          FieldName: 'MfgOrderDate',
          FieldValues: [this.searchData0.StartDateTime],
          Operator: 'IsGreaterThanOrEqaulTo'
        });
      }
      if (this.searchData0.EndDateTime) {
        filters.push({
          FieldName: 'MfgOrderDate',
          FieldValues: [moment(this.searchData0.EndDateTime).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan'
        });
      }
      if (this.searchData0.MaterialReciveStatus && this.searchData0.MaterialReciveStatus !== '') {
        filters.push({
          FieldName: 'MaterialReciveStatus',
          FieldValues: this.searchData0.MaterialReciveStatus.split(','),
          Operator: 'or'
        });
      }
      return filters;
    },
    loadData() {
      if (!this.currentAreaId) {
        this.loadingData = false;
        return;
      }
      this.loadingData = true;
      if (this.PageIndex === 1) {
        uni.showLoading({ mask: true, title: '加载中' });
      }
      const sortFilter = {
        sortConditions: [{ FieldName: 'MfgOrderDate', Operator: 'DESC' }],
        filterConditions: this.buildFilters(),
        pageCondition: { PageIndex: this.PageIndex, PageSize: this.PageSize }
      };
      this.$http.post('/api/RawMaterialMgmt/GetMaterialReciveMfgOrderList', JSON.stringify(sortFilter)).then((res) => {
        this.loadingData = false;
        this.trigger = false;
        if (this.PageIndex === 1) {
          uni.hideLoading();
        }
        if (this.$isApiSuccess(res)) {
          const result = this.$getApiData(res) || {};
          this.TotalCount = result.TotalCount || 0;
          const collection = result.Collection || [];
          this.cardList = this.PageIndex === 1 ? collection : this.cardList.concat(collection);
        }
      }).catch(() => {
        this.loadingData = false;
        this.trigger = false;
        if (this.PageIndex === 1) {
          uni.hideLoading();
        }
      });
    },
    refresherrefresh() {
      this.trigger = true;
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    },
    handleScrollToLower() {
      if (this.cardList.length >= this.TotalCount) return;
      this.PageIndex += 1;
      this.loadData();
    },
    search0() {
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    },
    getSearch() {
      if (this.$refs.screenPopupSearch) {
        this.$refs.screenPopupSearch.show();
      }
    },
    toScanMfgOrder() {
      // #ifdef APP-PLUS
      uni.scanCode({
        success: (res) => {
          const code = String((res && res.result) || '').trim();
          this.handleScanMfgOrder(code);
        }
      });
      // #endif
      // #ifndef APP-PLUS
      uni.showToast({ title: '请在App中扫码', icon: 'none' });
      // #endif
    },
    handleScanMfgOrder(code) {
      if (!code) {
        uni.showToast({ title: '扫码结果无效', icon: 'none' });
        return;
      }
      if (!this.currentAreaId) {
        uni.showToast({ title: '请先选择区域', icon: 'none' });
        return;
      }
      uni.showLoading({ mask: true, title: '匹配中' });
      const sortFilter = {
        sortConditions: [{ FieldName: 'MfgOrderDate', Operator: 'DESC' }],
        filterConditions: [
          { FieldName: 'SiteId', FieldValues: [uni.getStorageSync('defaultSiteId')], Operator: 'Equals' },
          { FieldName: 'AreaId', FieldValues: [this.currentAreaId], Operator: 'Equals' },
          { FieldName: 'MfgOrderNo', FieldValues: [code], Operator: 'Contains' }
        ],
        pageCondition: { PageIndex: 1, PageSize: 20 }
      };
      this.$http.post('/api/RawMaterialMgmt/GetMaterialReciveMfgOrderList', JSON.stringify(sortFilter)).then((res) => {
        uni.hideLoading();
        if (!this.$isApiSuccess(res)) {
          uni.showToast({
            title: (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '查询失败',
            icon: 'none'
          });
          return;
        }
        const list = ((this.$getApiData(res) || {}).Collection) || [];
        const codeLower = code.toLowerCase();
        const exact = list.find((item) => String(item.MfgOrderNo || '').toLowerCase() === codeLower);
        const matched = exact || (list.length === 1 ? list[0] : null);
        if (!matched) {
          uni.showToast({ title: list.length ? '匹配到多条，请手动选择' : '未找到对应ERP工单', icon: 'none' });
          return;
        }
        this.openDetail(matched);
      }).catch(() => {
        uni.hideLoading();
        uni.showToast({ title: '查询失败', icon: 'none' });
      });
    },
    reset() {
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData));
      this.screenPopupDataList.forEach((item) => {
        this.$set(this.searchData0, item.key, item.value);
      });
    },
    confirm() {
      this.screenPopupDataList.forEach((item) => {
        this.$set(this.searchData0, item.key, item.value);
      });
      this.search0();
    },
    openDetail(item) {
      try {
        uni.setStorageSync('materialMgmtOrderDetail', item);
      } catch (e) { }
      let url = '/pages/product/materialMgmtDetail?mfgOrderId=' + item.MfgOrderId + '&mfgOrderNo=' + encodeURIComponent(item.MfgOrderNo || '');
      if (item.ProductUnitName) {
        url += '&productUnitName=' + encodeURIComponent(item.ProductUnitName);
      }
      uni.navigateTo({ url });
    }
  }
};
</script>

<style>
.container {
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
	background: #f5f6f8;
}

.top-tit-container {
	height: auto;
	min-height: 44px;
	padding: 6px 10px;
	box-sizing: border-box;
	background: #fff;
}

.my-tab-out,
.handle-container {
	background: #fff;
}

.top-tit-item {
	position: relative;
	display: flex;
	align-items: center;
	height: 32px;
}

.top-tit-item-name {
	line-height: 32px;
	padding-left: 12px;
}

.top-tit-item-name::before {
	top: 50%;
	transform: translateY(-50%);
}

.my-tab-in {
	display: flex;
	justify-content: center;
}

.my-tab-name {
	white-space: nowrap;
}

.text-title {
	font-size: 14px;
	padding: 2px 0;
	color: #999999;
}

.text-title-head {
	font-size: 15px;
	color: #333;
	font-weight: bold;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
	flex: 1;
	min-width: 0;
	padding-right: 8px;
}

.text-normal {
	font-size: 14px;
	padding: 2px 0;
	flex: 1;
	min-width: 0;
}

.text-right {
	text-align: right;
	color: #333333;
	white-space: nowrap;
}

.text-ellipsis {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.text-row {
	position: relative;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.card-header-row {
	gap: 8px;
}

.erp-status-row {
	justify-content: space-between;
}

.erp-status-row .state-item {
	margin-left: 10px;
}

.list-item {
	position: relative;
}

.swipe-action-item {
	width: calc(50% - 5px);
	box-sizing: border-box;
	background: #fff;
	overflow: hidden;
	border: 1px solid #e8e8e8;
	border-left: 4px solid var(--color-status-orange);
}

.swipe-action-item:nth-child(2n-1) {
	margin-right: 10px;
}

.state-item {
	position: relative;
	background-color: var(--color-status-gray);
	border-radius: var(--border-radius1);
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	width: auto;
	margin-left: 10px;
	padding: 0 8px;
	font-size: 13px;
	flex-shrink: 0;
	line-height: 24px;
}

.state-item-orange {
	background-color: var(--color-status-orange);
}

.state-item-yellow {
	background-color: var(--color-status-yellow);
}

.state-item-purple {
	background-color: var(--color-status-purple);
}

.state-item-green {
	background-color: var(--color-status-green);
}

.swipe-action-item-receive-0 {
	border-left-color: var(--color-status-orange);
}

.swipe-action-item-receive-1 {
	border-left-color: var(--color-status-purple);
}

.swipe-action-item-receive-2 {
	border-left-color: var(--color-status-green);
}

</style>
