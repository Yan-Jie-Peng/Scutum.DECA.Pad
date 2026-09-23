<template>
	<view class="container page-list-container">
		<view class="top-tit-container" v-if="isStatusTabMode && InspOrderStatusList.length">
			<view class="top-tit-row">
				<view class="view-switch">
					<view
						:class="['view-switch__item', { 'is-active': currentItem === statusFilterAll }]"
						@click="clickState(statusFilterAll)">
						全部
						<text v-if="getStatusTabCount(statusFilterAll) > 0" class="insp-status-tab-badge">{{ getStatusTabCount(statusFilterAll) }}</text>
					</view>
					<view v-for="item in InspOrderStatusList" :key="item.RawValue"
						:class="['view-switch__item', { 'is-active': currentItem == String(item.RawValue) }]"
						@click="clickState(String(item.RawValue))">
						{{ item.DisplayName }}
						<text v-if="getStatusTabCount(item.RawValue) > 0" class="insp-status-tab-badge">{{ getStatusTabCount(item.RawValue) }}</text>
					</view>
				</view>
			</view>
		</view>

		<view class="my-tab-out" style="padding-top: 6px;" v-if="isStatusTabMode && AreaList.length">
			<scroll-view class="my-tab-container workOrder-tab-container" scroll-x="true">
				<view class="my-tab-in" :style="{width:tabWidth+'px'}">
					<view
						:class="tabIndex==index?'my-tab-item-area my-tab-item my-current-tab-item':'my-tab-item-area my-tab-item'"
						v-for="(item,index) in AreaList" :key="item.AreaId" @click="clickTab(item,index)">
						<view class="my-tab-name">{{item.AreaName}}</view>
						<view class="my-tab-line"></view>
					</view>
				</view>
			</scroll-view>
		</view>

		<view class="handle-container">
			<view class="input-container" style="width: calc(100% - 30px);">
				<input type="text" class="input1" style="left: 10px;" placeholder="请输入质检单号"
					v-model="searchData0.InspOrderNo" confirm-type="search" @confirm="actionSend"
					@keyup.enter="actionSend">
			</view>
			<i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="getSearch"></i>
			<i class="scutum-jiahao scutumfont icon2" @click="addData()"></i>
		</view>

		<scroll-view class="content-container" refresher-enabled :refresher-threshold="60"
			:refresher-triggered="trigger" @refresherrefresh="refresherrefresh" scroll-y="true"
			:scroll-top="scrollToTop1" :style="{ height: scrollHeight + 'px', marginTop: '10px' }"
			@scrolltolower="handleScrollToLower">
			<view class="main-list-out" ref="mainListOut" :style="{ paddingTop: 0 + 'px',overflow:'auto' }">
				<view class="main-list0 data-container" style="padding: 0 10px;">
					<view v-if="cardList.length > 0" class="card-grid">
						<view v-for="(item, index) in cardList" :key="index + '-' + item.InspOrderId"
							:class="getInspOrderStatusBorder(item)"
							class="quality-card" @click="clickList(item)">
							<view class="text-row" style="justify-content: space-between;align-items:center;">
								<view class="text-title text-title-head" style="flex:1;overflow:hidden;text-overflow:ellipsis;">
									{{ item.InspOrderNo }}
								</view>
								<view :class="getStatusBadgeClass(item.InspOrderStatus)" class="state-item">
									{{ getInspOrderStatusText(item.InspOrderStatus) }}
								</view>
							</view>
							<template v-if="isIpqcWorkOrderMode">
								<view class="card-field-rows">
									<view class="text-row">
										<view class="text-title card-label">ERP工单号</view>
										<view class="text-normal text-ellipsis card-value">{{ item.MfgOrderNo || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">机台号</view>
										<view class="text-normal text-ellipsis card-value">{{ item.MachineNo || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">产品编码</view>
										<view class="text-normal text-ellipsis card-value">{{ item.InventoryCode || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">产品名称</view>
										<view class="text-normal text-ellipsis card-value">{{ item.InventoryName || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">样本数量</view>
										<view class="text-normal text-ellipsis card-value">{{ item.Qty != null ? item.Qty : '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">批次</view>
										<view class="text-normal text-ellipsis card-value">{{ item.BatchNo || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">送样员</view>
										<view class="text-normal text-ellipsis card-value">{{ item.GeneratedByName || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">送样时间</view>
										<view class="text-normal text-ellipsis card-value">{{ formatDateTime(item.GeneratedAt) }}</view>
									</view>
								</view>
							</template>
							<template v-else-if="isFqcMode">
								<view class="card-field-rows">
									<view class="text-row">
										<view class="text-title card-label">订单号</view>
										<view class="text-normal text-ellipsis card-value">{{ item.MfgOrderNo || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">产品编码</view>
										<view class="text-normal text-ellipsis card-value">{{ item.InventoryCode || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">产品名称</view>
										<view class="text-normal text-ellipsis card-value">{{ item.InventoryName || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">数量</view>
										<view class="text-normal text-ellipsis card-value">{{ item.Qty != null ? item.Qty : '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">合格数量</view>
										<view class="text-normal text-ellipsis card-value">{{ item.QualifiedQty != null ? item.QualifiedQty : '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">批次</view>
										<view class="text-normal text-ellipsis card-value">{{ item.BatchNo || '--' }}</view>
									</view>
									<view class="text-row">
										<view class="text-title card-label">检测结果</view>
										<view class="text-normal text-ellipsis card-value" :class="fqcResultClass(item)">{{ fqcResultText(item) }}</view>
									</view>
								</view>
							</template>
							<template v-else>
								<view class="text-row">
									<view class="text-title" style="width:90px;">ERP工单号</view>
									<view class="text-normal text-right text-ellipsis">{{ item.SourceNo || '--' }}</view>
								</view>
								<view class="text-row">
									<view class="text-title" style="width:90px;">产品名称</view>
									<view class="text-normal text-right text-ellipsis">{{ item.InventoryName || '--' }}</view>
								</view>
								<view class="text-row">
									<view class="text-title" style="width:90px;">质检规程</view>
									<view class="text-normal text-right text-ellipsis">{{ item.SipName || '--' }}</view>
								</view>
								<view class="text-row">
									<view class="text-title" style="width:90px;">抽样数量</view>
									<view class="text-normal text-right text-ellipsis">{{ item.Qty != null ? item.Qty : '--' }}</view>
								</view>
							</template>
							<view v-if="getResultStampText(item)" class="insp-result-stamp"
								:class="getResultStampClass(item)">
								<view class="insp-stamp-ring">
									<view class="insp-stamp-stars insp-stamp-stars-top">
										<text class="insp-stamp-star">★</text>
										<text class="insp-stamp-star">★</text>
										<text class="insp-stamp-star">★</text>
									</view>
									<view class="insp-stamp-label">
										<text class="insp-stamp-text">{{ getResultStampText(item) }}</text>
									</view>
									<view class="insp-stamp-stars insp-stamp-stars-bottom">
										<text class="insp-stamp-star">★</text>
										<text class="insp-stamp-star">★</text>
										<text class="insp-stamp-star">★</text>
									</view>
								</view>
							</view>
						</view>
					</view>
					<no-data v-else-if="!loadingData"></no-data>
				</view>
			</view>
		</scroll-view>

		<screenPopup ref="screenPopupSearch" :height="320" :labelWidth="100"
			:screenPopupDataList.sync="screenPopupDataList" @reset="reset" @confirm="confirm"></screenPopup>
		<first-article-create-popup ref="createPopup" :areaId="currentAreaId" :inspType="qualityType || 1000"
			@success="refresh"></first-article-create-popup>
		<fqc-create-popup ref="fqcCreatePopup" :areaId="currentAreaId" @success="refresh"></fqc-create-popup>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import screenPopup from '../../components/screenPopup.vue';
import FirstArticleCreatePopup from '../../components/FirstArticleCreatePopup.vue';
import FqcCreatePopup from '../../components/FqcCreatePopup.vue';
import moment from '@/common/js/moment.js';
import { getQualityListTitle, isFqcMenuType, isIpqcWorkOrderType, isPatrolType, STAGE_FQC, getInspOrderResultStampText, getInspOrderResultStampClass, buildResultTextMap, getFqcResultText, getFqcResultStampText, getFqcResultStampClass, isQualifiedResult } from '@/common/js/qualityLabels.js';

const STATUS_FILTER_ALL = 'all';
const STATUS_BORDER = {
  0: 'swipe-action-item-orange',
  100: 'swipe-action-item-green',
  110: 'swipe-action-item-purple',
  200: 'swipe-action-item-blue'
};
const STATUS_BADGE = {
  0: 'state-item-orange',
  100: 'state-item-green',
  110: 'state-item-purple',
  200: 'state-item-blue'
};

export default {
  components: {
    screenPopup,
    FirstArticleCreatePopup,
    FqcCreatePopup
  },
  data() {
    return {
      qualityType: '',
      trigger: false,
      loadingData: true,
      scrollToTop1: 0,
      scrollHeight: 0,
      currentItem: STATUS_FILTER_ALL,
      statusFilterAll: STATUS_FILTER_ALL,
      showCardList: false,
      PageIndex: 1,
      PageSize: 20,
      TotalCount0: 0,
      message: '',
      type: '',
      cardList: [],
      searchData0: {
        ProductName: '',
        InventoryCode: '',
        InventoryName: '',
        InventoryId: '',
        MfgOrderNo: '',
        BatchNo: '',
        StartDateTime: '',
        EndDateTime: '',
        InspOrderNo: ''
      },
      screenPopupDataList: [],
      InspOrderStatusList: [],
      statusCountMap: {},
      InspTypeList: [],
      InspOrderResultList: [],
      resultTextMap: {},
      tabWidth: 0,
      tabIndex: 0,
      AreaList: []
    };
  },
  computed: {
    /** 首件检 / 巡检共用工单检验流程 */
    isIpqcWorkOrderMode() {
      return isIpqcWorkOrderType(this.qualityType);
    },
    isPatrolMode() {
      return isPatrolType(this.qualityType);
    },
    isFqcMode() {
      return isFqcMenuType(this.qualityType);
    },
    isStatusTabMode() {
      return this.isIpqcWorkOrderMode || this.isFqcMode;
    },
    listTitle() {
      return getQualityListTitle(this.qualityType);
    },
    currentAreaId() {
      const area = this.AreaList[this.tabIndex];
      return area && area.AreaId ? area.AreaId : '';
    },
    screenPopupData() {
      const base = [{
        key: 'StartDateTime',
        value: this.searchData0.StartDateTime,
        name: '开始日期',
        type: 'date'
      }, {
        key: 'EndDateTime',
        value: this.searchData0.EndDateTime,
        name: '结束日期',
        type: 'date'
      }];
      if (this.isIpqcWorkOrderMode || this.isFqcMode) {
        base.unshift({
          key: 'MfgOrderNo',
          value: this.searchData0.MfgOrderNo,
          name: this.isFqcMode ? '订单号' : 'ERP工单号',
          type: 'input'
        }, {
          key: 'BatchNo',
          value: this.searchData0.BatchNo,
          name: '批次',
          type: 'input'
        }, {
          key: 'InventoryCode',
          value: this.searchData0.InventoryCode,
          name: '产品编码',
          type: 'input'
        }, {
          key: 'InventoryName',
          value: this.searchData0.InventoryName,
          name: '产品名称',
          type: 'input'
        });
      } else {
        base.unshift({
          key: 'ProductName',
          value: this.searchData0.ProductName,
          name: '产品名称',
          type: 'input'
        });
      }
      return base;
    }
  },
  onLoad(option) {
    this.qualityType = String((option && (option.qualityType || option.InspType)) || '');
    this.applyDefaultDateRange();
  },
  onReady() {
    uni.setNavigationBarTitle({ title: this.listTitle || '质检单' });
    uni.hideLoading();
  },
  onResize() {
    this.$store.commit('resetSystemInfo');
    this.showCardList = false;
    this.$nextTick(() => { this.showCardList = true; });
  },
  async mounted() {
    if (!this.searchData0.StartDateTime || !this.searchData0.EndDateTime) {
      this.applyDefaultDateRange();
    }
    await this.getArea();
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData));
    if (this.isStatusTabMode) {
      await this.loadInspOrderStatusList();
      if (this.isFqcMode) {
        await this.loadInspOrderResultList();
      }
    }
    this.loadData();
    this.getInspTypeList();
    this.initScrollHeight();
    uni.$on('refreshQualityList', () => {
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    });
    uni.onWindowResize(() => { this.initScrollHeight(); });
  },
  beforeDestroy() {
    uni.$off('refreshQualityList');
  },
  methods: {
    formatDateTime(val) {
      if (!val) return '--';
      const m = moment(val);
      return m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : val;
    },
    getInspOrderStatusText(status) {
      const item = (this.InspOrderStatusList || []).find((a) => String(a.RawValue) === String(status));
      if (item) return item.DisplayName;
      const legacy = { 100: '检验中', 200: '已审核', 0: '待检', 110: '已判定' };
      return legacy[status] || legacy[String(status)] || '--';
    },
    getInspOrderStatusBorder(item) {
      const key = String(item.InspOrderStatus);
      return 'quality-card-border ' + (STATUS_BORDER[key] || 'swipe-action-item');
    },
    getStatusBadgeClass(status) {
      return STATUS_BADGE[String(status)] || 'state-item-grey';
    },
    getResultStampText(item) {
      if (this.isFqcMode) return getFqcResultStampText(item, this.resultTextMap);
      return getInspOrderResultStampText(item);
    },
    getResultStampClass(item) {
      if (this.isFqcMode) return getFqcResultStampClass(item, this.resultTextMap);
      return getInspOrderResultStampClass(item);
    },
    fqcResultText(item) {
      return getFqcResultText(item, this.resultTextMap);
    },
    fqcResultClass(item) {
      const text = this.fqcResultText(item);
      if (!text || text === '-') return '';
      return isQualifiedResult(item, this.resultTextMap) ? 'fqc-result-ok' : 'fqc-result-ng';
    },
    loadInspOrderStatusList() {
      return this.$http.post('/api/QualityMgmt/GetInspOrderStatusList', JSON.stringify({})).then((res) => {
        if (this.$isApiSuccess(res)) {
          this.InspOrderStatusList = this.$getApiData(res) || [];
          if (!this.currentItem) {
            this.currentItem = STATUS_FILTER_ALL;
          }
        }
      });
    },
    loadInspOrderResultList() {
      return this.$http.post('/api/QualityMgmt/GetInspOrderResultList', JSON.stringify({})).then((res) => {
        if (this.$isApiSuccess(res)) {
          this.InspOrderResultList = this.$getApiData(res) || [];
          this.resultTextMap = buildResultTextMap(this.InspOrderResultList);
        }
      });
    },
    clickTab(item, index) {
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1;
      this.tabIndex = index;
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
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
    getInspTypeList() {
      this.$http.post('/api/QualityMgmt/GetInspTypeList').then((res) => {
        if (this.$isApiSuccess(res)) {
          this.InspTypeList = (this.$getApiData(res) || []).map((a) => ({
            value: a.EnumValue,
            text: a.DisplayName
          }));
        }
      });
    },
    clickState(state) {
      if (this.currentItem === state) return;
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1;
      this.currentItem = state;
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
              // 独立页面：不再扣除底部 tabBar
              const tabBarH = 0;
              const margin = 10;
              if (handleRect && handleRect.bottom) {
                this.scrollHeight = Math.max(200, Math.floor(sys.windowHeight - handleRect.bottom - tabBarH - margin));
              } else {
                let offset = 56 + 52 + margin + tabBarH;
                if (this.isStatusTabMode && this.AreaList.length) offset += 50;
                this.scrollHeight = Math.max(200, Math.floor(sys.windowHeight - (sys.statusBarHeight || 0) - offset));
              }
            });
          }
        });
      });
    },
    reset() {
      this.applyDefaultDateRange();
      this.searchData0.MfgOrderNo = '';
      this.searchData0.BatchNo = '';
      this.searchData0.ProductName = '';
      this.searchData0.InventoryCode = '';
      this.searchData0.InventoryName = '';
      this.searchData0.InventoryId = '';
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData));
    },
    /** 首件检/巡检：近 7 天（含当天）；FQC：当天 */
    applyDefaultDateRange() {
      const end = moment();
      const start = this.isIpqcWorkOrderMode ? moment().add(-6, 'days') : moment();
      this.searchData0.StartDateTime = start.format('YYYY-MM-DD');
      this.searchData0.EndDateTime = end.format('YYYY-MM-DD');
    },
    confirm() {
      this.screenPopupDataList.forEach((item) => {
        this.$set(this.searchData0, item.key, item.value);
      });
      this.refresh();
    },
    getSearch() {
      if (this.$refs.screenPopupSearch && typeof this.$refs.screenPopupSearch.show === 'function') {
        this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData));
        this.$refs.screenPopupSearch.show();
      }
    },
    search0() {
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    },
    actionSend() { this.search0(); },
    addData() {
      if (this.isIpqcWorkOrderMode) {
        if (this.$refs.createPopup) this.$refs.createPopup.openManual();
        return;
      }
      if (this.isFqcMode) {
        if (this.$refs.fqcCreatePopup) this.$refs.fqcCreatePopup.openManual();
        return;
      }
      let url = '/pages/quality/add?controlPlanStage=2000';
      if (this.AreaList[this.tabIndex] && this.AreaList[this.tabIndex].AreaId) {
        url += '&AreaId=' + this.AreaList[this.tabIndex].AreaId;
      }
      if (this.qualityType) url += '&InspType=' + this.qualityType;
      uni.navigateTo({ url });
    },
    refresherrefresh() {
      this.trigger = true;
      this.refresh();
      setTimeout(() => { this.trigger = false; }, 500);
    },
    refresh() {
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    },
    handleScrollToLower() {
      if (!this.isStatusTabMode) this.loadDataNext();
    },
    loadDataNext() {
      const totalPage = Math.ceil(this.TotalCount0 / this.PageSize);
      if (this.PageIndex >= totalPage) return;
      this.PageIndex += 1;
      this.loadData();
    },
    clickList(item) {
      if (!item || !item.InspOrderId) return;
      const id = item.InspOrderId;
      const status = String(item.InspOrderStatus);
      if (this.isIpqcWorkOrderMode) {
        const inspType = this.qualityType || '1000';
        if (status === '0') {
          if (this.$refs.createPopup) this.$refs.createPopup.openFromWait(item);
          return;
        }
        if (status === '100') {
          uni.navigateTo({ url: '/pages/quality/add?id=' + id + '&mode=inspect&firstArticle=1&controlPlanStage=2000&InspType=' + inspType });
          return;
        }
        if (status === '110') {
          uni.navigateTo({ url: '/pages/quality/add?id=' + id + '&mode=view-judged&firstArticle=1&controlPlanStage=2000&InspType=' + inspType });
          return;
        }
        if (status === '200') {
          uni.navigateTo({ url: '/pages/quality/add?id=' + id + '&mode=view-reviewed&firstArticle=1&controlPlanStage=2000&InspType=' + inspType });
          return;
        }
      }
      if (this.isFqcMode) {
        const base = '/pages/quality/add?id=' + id + '&fqc=1&controlPlanStage=' + STAGE_FQC + '&InspType=1200';
        if (status === '100') {
          uni.navigateTo({ url: base + '&mode=inspect' });
          return;
        }
        if (status === '110') {
          uni.navigateTo({ url: base + '&mode=view-judged' });
          return;
        }
        if (status === '200') {
          uni.navigateTo({ url: base + '&mode=view-reviewed' });
          return;
        }
        uni.navigateTo({ url: base + '&mode=view-judged' });
        return;
      }
      uni.navigateTo({ url: '/pages/quality/add?id=' + id + '&type=查看&controlPlanStage=2000' });
    },
    loadData() {
      if (this.isIpqcWorkOrderMode) {
        this.loadIpqcWorkOrderData();
        return;
      }
      if (this.isFqcMode) {
        this.loadFinalInspData();
        return;
      }
      this.loadLegacyData();
    },
    loadStatusGroupedList(fetchFn) {
      if (!this.searchData0.StartDateTime || !this.searchData0.EndDateTime) {
        this.type = 'error';
        this.message = '请选择日期范围';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      this.loadingData = true;
      uni.showLoading({ mask: true });
      const statuses = (this.InspOrderStatusList || []).map((item) => Number(item.RawValue));
      if (!statuses.length) {
        this.loadingData = false;
        uni.hideLoading();
        this.cardList = [];
        this.TotalCount0 = 0;
        this.statusCountMap = {};
        return;
      }
      Promise.all(statuses.map((status) => fetchFn(status)))
        .then((groups) => {
          this.updateStatusCountMap(groups, statuses);
          const merged = [];
          const seen = new Set();
          const isAll = this.currentItem === STATUS_FILTER_ALL;
          const sourceGroups = isAll
            ? groups
            : [groups[statuses.findIndex((s) => String(s) === String(this.currentItem))] || []];
          sourceGroups.flat().forEach((row) => {
            const id = row.InspOrderId;
            if (id != null && seen.has(id)) return;
            if (id != null) seen.add(id);
            merged.push(row);
          });
          this.cardList = this.normalizeFirstArticleList(merged);
          this.TotalCount0 = this.cardList.length;
        })
        .catch(() => {
          this.statusCountMap = {};
          this.type = 'error';
          this.message = '加载失败';
          if (this.$refs.popup) this.$refs.popup.open();
        })
        .finally(() => {
          this.loadingData = false;
          uni.hideLoading();
        });
    },
    getStatusTabCount(status) {
      const key = String(status);
      if (key === STATUS_FILTER_ALL) {
        return Object.keys(this.statusCountMap || {}).reduce((sum, k) => sum + (Number(this.statusCountMap[k]) || 0), 0);
      }
      return Number(this.statusCountMap[key]) || 0;
    },
    updateStatusCountMap(groups, statuses) {
      const map = {};
      (statuses || []).forEach((status, idx) => {
        map[String(status)] = this.normalizeFirstArticleList(groups[idx] || []).length;
      });
      this.statusCountMap = map;
    },
    loadIpqcWorkOrderData() {
      this.loadStatusGroupedList((status) => this.fetchIpqcWorkOrderList(status));
    },
    loadFinalInspData() {
      this.loadStatusGroupedList((status) => this.fetchFinalInspList(status));
    },
    buildListQueryParams(orderStatus) {
      const params = {
        startDate: this.searchData0.StartDateTime,
        endDate: this.searchData0.EndDateTime,
        orderStatus: Number(orderStatus),
        inspOrderNo: this.searchData0.InspOrderNo || undefined,
        mfgOrderNo: this.searchData0.MfgOrderNo || undefined,
        batchNo: this.searchData0.BatchNo || undefined,
        inventoryId: this.searchData0.InventoryId || undefined
      };
      if (this.currentAreaId) params.areaId = Number(this.currentAreaId);
      return params;
    },
    buildListQueryString(params) {
      return Object.keys(params)
        .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
        .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
        .join('&');
    },
    getIpqcWorkOrderListUrl() {
      return this.isPatrolMode
        ? '/api/QualityMgmt/GetPatrolInspOrderList'
        : '/api/QualityMgmt/GetFirstArticleInspOrderList';
    },
    fetchIpqcWorkOrderList(orderStatus) {
      const qs = this.buildListQueryString(this.buildListQueryParams(orderStatus));
      return this.$http.post(this.getIpqcWorkOrderListUrl() + '?' + qs, '{}').then((res) => {
        if (!this.$isApiSuccess(res)) {
          return Promise.reject(res);
        }
        let list = this.$getApiData(res) || [];
        if (!Array.isArray(list)) list = list.Collection || [];
        return list;
      });
    },
    fetchFinalInspList(orderStatus) {
      const qs = this.buildListQueryString(this.buildListQueryParams(orderStatus));
      return this.$http.post('/api/QualityMgmt/GetFinalInspOrderList?' + qs, '{}').then((res) => {
        if (!this.$isApiSuccess(res)) {
          return Promise.reject(res);
        }
        let list = this.$getApiData(res) || [];
        if (!Array.isArray(list)) list = list.Collection || [];
        return list;
      });
    },
    normalizeFirstArticleList(list) {
      let normalized = (list || []).slice().sort((a, b) => {
        // const sa = Number(a.InspOrderStatus) || 0;
        // const sb = Number(b.InspOrderStatus) || 0;
        // if (sa !== sb) return sa - sb; 
        const ta = a.GeneratedAt ? new Date(a.GeneratedAt).getTime() : 0;
        const tb = b.GeneratedAt ? new Date(b.GeneratedAt).getTime() : 0;
        if (ta !== tb) return tb - ta;
        return (a.InspOrderId || 0) - (b.InspOrderId || 0);
      });
      if (this.searchData0.MfgOrderNo) {
        const kw = String(this.searchData0.MfgOrderNo).toLowerCase();
        normalized = normalized.filter((r) => String(r.MfgOrderNo || '').toLowerCase().includes(kw));
      }
      if (this.searchData0.InventoryCode) {
        const kw = String(this.searchData0.InventoryCode).toLowerCase();
        normalized = normalized.filter((r) => String(r.InventoryCode || '').toLowerCase().includes(kw));
      }
      if (this.searchData0.InventoryName) {
        const kw = String(this.searchData0.InventoryName).toLowerCase();
        normalized = normalized.filter((r) => String(r.InventoryName || '').toLowerCase().includes(kw));
      }
      return normalized;
    },
    loadLegacyData() {
      this.loadingData = true;
      uni.showLoading({ mask: true });
      const sortFilter = {
        PageCondition: { PageSize: this.PageSize, PageIndex: this.PageIndex },
        SortConditions: [{ FieldName: 'InspOrderDate', Operator: 'DESC' }],
        FilterConditions: [{
          FieldName: 'ControlPlanStage',
          FieldValues: ['2000'],
          Operator: 'Equals'
        }]
      };
      if (this.searchData0.InspOrderNo) {
        sortFilter.FilterConditions.push({
          FieldName: 'InspOrderNo',
          FieldValues: [this.searchData0.InspOrderNo],
          Operator: 'Contains'
        });
      }
      if (this.qualityType) {
        sortFilter.FilterConditions.push({
          FieldName: 'InspType',
          FieldValues: [this.qualityType],
          Operator: 'Equals'
        });
      }
      this.$http.post('/api/QualityMgmt/GetInspOrderList', JSON.stringify(sortFilter)).then((res) => {
        this.loadingData = false;
        uni.hideLoading();
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res) || {};
          this.TotalCount0 = data.TotalCount || 0;
          this.PageIndex = data.PageNumber || this.PageIndex;
          const collection = data.Collection || [];
          this.cardList = this.PageIndex === 1 ? collection : this.cardList.concat(collection);
        }
      }).catch(() => {
        this.loadingData = false;
        uni.hideLoading();
      });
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
	line-height: normal;
	padding: 6px 10px;
	display: flex;
	align-items: center;
	box-sizing: border-box;
	background: #fff;
}

.my-tab-out,
.handle-container {
	background: #fff;
}

.top-tit-row {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	justify-content: flex-start;
	width: 100%;
}

.top-tit-item {
	position: relative;
	flex-shrink: 0;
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

.view-switch {
	display: inline-flex;
	align-items: center;
	padding: 4px;
	border-radius: 999px;
	background: #f0f2f5;
	font-size: 13px;
	gap: 2px;
	flex-shrink: 0;
	margin-left: 12px;
}

.view-switch__item {
	color: #333;
	text-align: center;
	padding: 4px 10px;
	border-radius: 999px;
	box-sizing: border-box;
	white-space: nowrap;
	display: inline-flex;
	align-items: center;
	gap: 4px;
}

.view-switch__item.is-active {
	background-color: #fff;
	color: var(--color-theme1);
	font-weight: 600;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.insp-status-tab-badge {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-width: 16px;
	height: 16px;
	padding: 0 4px;
	border-radius: 8px;
	background: #f56c6c;
	color: #fff;
	font-size: 11px;
	line-height: 1;
	font-weight: 600;
}

.card-grid {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
}

.quality-card {
	position: relative;
	z-index: 0;
	background: #fff;
	border-radius: 12px;
	padding: 12px 10px;
	margin-bottom: 10px;
	box-sizing: border-box;
	width: calc(50% - 5px);
	border: 1px solid #e8e8e8;
	border-left: 4px solid var(--color-status-orange);
	overflow: hidden;
}

.insp-result-stamp {
	position: absolute;
	left: 50%;
	bottom: 8px;
	z-index: 2;
	width: 88px;
	height: 88px;
	margin-left: -44px;
	transform: rotate(-28deg);
	opacity: 0.92;
	pointer-events: none;
	color: #666;
}

.insp-stamp-ring {
	position: relative;
	width: 100%;
	height: 100%;
	border-radius: 50%;
	border: 2px solid currentColor;
	box-sizing: border-box;
	box-shadow: inset 0 0 0 1px currentColor;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 8px 5px;
}

.insp-stamp-stars {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	line-height: 1;
}

.insp-stamp-stars-top {
	margin-bottom: 3px;
}

.insp-stamp-stars-bottom {
	margin-top: 3px;
}

.insp-stamp-star {
	font-size: 9px;
	line-height: 1;
	margin: 0 3px;
	color: currentColor;
}

.insp-stamp-label {
	min-width: 68px;
	max-width: 78px;
	padding: 5px 6px;
	border: 2px solid currentColor;
	border-radius: 4px;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	background: rgba(255, 255, 255, 0.78);
}

.insp-stamp-text {
	font-size: 15px;
	font-weight: 700;
	letter-spacing: 1px;
	line-height: 1.15;
	white-space: nowrap;
	color: currentColor;
}

.insp-result-stamp-ok {
	color: var(--color-status-green, #32ce7b);
}

.insp-result-stamp-ng {
	color: var(--color-status-red, #f7514a);
}

.card-field-rows {
	margin-top: 4px;
}

.card-field-rows .text-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 2px 0;
}

.card-label {
	width: 72px;
	flex-shrink: 0;
	font-size: 12px;
	padding: 0;
}

.card-value {
	flex: 1;
	min-width: 0;
	font-size: 13px;
	color: #333;
	text-align: right;
}

.card-value.fqc-result-ok {
	color: var(--color-status-green, #32ce7b);
}

.card-value.fqc-result-ng {
	color: var(--color-status-red, #f7514a);
}

.card-fields-grid {
	display: flex;
	flex-wrap: wrap;
	margin-top: 6px;
}

.card-field {
	width: 50%;
	box-sizing: border-box;
	padding: 3px 4px;
}

.card-field .text-title {
	font-size: 12px;
	line-height: 18px;
}

.card-field .text-normal {
	font-size: 13px;
	color: #333;
	line-height: 18px;
	text-align: left;
}

.quality-card-border.swipe-action-item-green {
	border-left-color: var(--color-status-green);
}

.quality-card-border.swipe-action-item-orange{
	border-left-color: var(--color-status-orange);
}

.quality-card-border.swipe-action-item-grey {
	border-left-color: var(--color-status-gray);
}

.quality-card-border.swipe-action-item-purple {
	border-left-color: var(--color-status-purple);
}

.quality-card-border.swipe-action-item-blue {
	border-left-color: var(--color-status-blue);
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
}

.text-normal {
	font-size: 14px;
	padding: 2px 0;
}

.text-right { text-align: right; color: #333333; }
.text-ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }

.text-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.my-tab-in { display: flex; justify-content: flex-start; }
.my-tab-name { white-space: nowrap; }

.state-item {
	border-radius: var(--border-radius1);
	color: #fff;
	padding: 2px 8px;
	font-size: 13px;
	flex-shrink: 0;
	margin-left: 8px;
}

.state-item-orange { background-color: var(--color-status-orange); }
.state-item-purple { background-color: var(--color-status-purple); }
.state-item-blue { background-color: var(--color-status-blue); }
.state-item-grey { background-color: var(--color-status-gray); }
.state-item-green { background-color: var(--color-status-green); }
</style>
