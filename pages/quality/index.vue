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
			<i v-if="canAddQuality" class="scutum-jiahao scutumfont icon2" @click="addData()"></i>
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

		<view v-if="isStatusTabMode" class="list-summary-bar">
			<text>合格笔数：{{ listSummary.qualifiedCount }}</text>
			<text>不合格笔数：{{ listSummary.unqualifiedCount }}</text>
			<text>合格率：{{ listSummary.passRateText }}</text>
		</view>

		<screenPopup ref="screenPopupSearch" :height="380" :labelWidth="100"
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
        InventoryCode: '',
        InventoryId: '',
        MfgOrderNo: '',
        BatchNo: '',
        StartDateTime: '',
        EndDateTime: '',
        InspOrderNo: '',
        InspResult: ''
      },
      screenPopupDataList: [],
      InspOrderStatusList: [],
      statusCountMap: {},
      pageSummary: null,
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
    qualityAddPermKey() {
      if (this.isFqcMode) return 'QCM.FQCOrder.Add';
      if (this.isPatrolMode) return 'QCM.IPQCPatrolOrder.Add';
      return 'QCM.IPQCOrder.Add';
    },
    canAddQuality() {
      return !this.DisabledBtn(this.qualityAddPermKey);
    },
    currentAreaId() {
      const area = this.AreaList[this.tabIndex];
      return area && area.AreaId ? area.AreaId : '';
    },
    listInspType() {
      if (this.isFqcMode) return 1300;
      const n = Number(this.qualityType);
      return Number.isNaN(n) ? null : n;
    },
    listSummary() {
      const s = this.pageSummary || {};
      const qualified = (Number(s.JudgedQualifiedCount) || 0) + (Number(s.ReviewedQualifiedCount) || 0);
      const unqualified = (Number(s.JudgedUnqualifiedCount) || 0) + (Number(s.ReviewedUnqualifiedCount) || 0);
      const total = qualified + unqualified;
      return {
        qualifiedCount: qualified,
        unqualifiedCount: unqualified,
        passRateText: total > 0 ? ((qualified / total) * 100).toFixed(2) + '%' : '-'
      };
    },
    inspResultSelectArray() {
      const list = (this.InspOrderResultList || []).filter((x) => Number(x.RawValue != null ? x.RawValue : x.EnumValue) !== 0);
      const filtered = this.isIpqcWorkOrderMode
        ? list.filter((x) => {
          const v = Number(x.RawValue != null ? x.RawValue : x.EnumValue);
          return v === 1 || v === -1;
        })
        : list;
      return filtered.map((x) => ({
        value: x.RawValue != null ? x.RawValue : x.EnumValue,
        text: x.DisplayName
      }));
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
          key: 'InspResult',
          value: this.searchData0.InspResult,
          name: '检测结果',
          type: 'select',
          array: this.inspResultSelectArray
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
  onShow() {
    this._pageVisible = true;
    // 从详情返回时，详情页弹键盘可能改过 windowHeight；回到前台按完整高度重算，避免底栏被顶起
    if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard();
    this.$nextTick(() => {
      this.initScrollHeight();
    });
  },
  onHide() {
    this._pageVisible = false;
  },
  onResize() {
    this.$store.commit('resetSystemInfo');
    this.showCardList = false;
    this.$nextTick(() => { this.showCardList = true; });
  },
  async mounted() {
    this._pageVisible = true;
    if (!this.searchData0.StartDateTime || !this.searchData0.EndDateTime) {
      this.applyDefaultDateRange();
    }
    await this.getArea();
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData));
    if (this.isStatusTabMode) {
      await this.loadInspOrderStatusList();
      await this.loadInspOrderResultList();
    }
    this.loadData();
    this.getInspTypeList();
    this.initScrollHeight();
    uni.$on('refreshQualityList', () => {
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    });
    this._onWindowResize = () => {
      // 详情页弹键盘时本页仍在栈内，忽略非前台的 resize，避免 scrollHeight 被算矮
      if (!this._pageVisible) return;
      this.initScrollHeight();
    };
    uni.onWindowResize(this._onWindowResize);
  },
  beforeDestroy() {
    uni.$off('refreshQualityList');
    if (this._onWindowResize && typeof uni.offWindowResize === 'function') {
      uni.offWindowResize(this._onWindowResize);
    }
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
            // 优先用 screenHeight，避免键盘未收时 windowHeight 偏小把底栏顶上去
            const fullH = Math.max(
              Number(sys.windowHeight) || 0,
              Number(sys.screenHeight) || 0,
              Number(sys.safeArea && sys.safeArea.height) || 0
            );
            const query = uni.createSelectorQuery().in(this);
            query.select('.handle-container').boundingClientRect();
            query.exec((rets) => {
              const handleRect = rets && rets[0];
              const tabBarH = 0;
              const margin = 10;
              const summaryH = this.isStatusTabMode ? 44 : 0;
              const winH = Number(sys.windowHeight) || fullH;
              // 若 window 明显小于屏幕（多半键盘还开着），用屏幕高度扣状态栏估算
              const useH = (fullH > 0 && winH > 0 && winH < fullH * 0.85)
                ? (fullH - (Number(sys.statusBarHeight) || 0))
                : winH;
              if (handleRect && handleRect.bottom) {
                this.scrollHeight = Math.max(200, Math.floor(useH - handleRect.bottom - tabBarH - margin - summaryH));
              } else {
                let offset = 56 + 52 + margin + tabBarH + summaryH;
                if (this.isStatusTabMode && this.AreaList.length) offset += 50;
                this.scrollHeight = Math.max(200, Math.floor(useH - (sys.statusBarHeight || 0) - offset));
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
      this.searchData0.InventoryCode = '';
      this.searchData0.InventoryId = '';
      this.searchData0.InspResult = '';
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
      if (!this.canAddQuality) return;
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
      this.loadDataNext();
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
      if (this.isIpqcWorkOrderMode || this.isFqcMode) {
        this.loadInspOrderPageData();
        return;
      }
      this.loadLegacyData();
    },
    getStatusTabCount(status) {
      const key = String(status);
      if (key === STATUS_FILTER_ALL) {
        return Object.keys(this.statusCountMap || {}).reduce((sum, k) => sum + (Number(this.statusCountMap[k]) || 0), 0);
      }
      return Number(this.statusCountMap[key]) || 0;
    },
    applyPageSummary(summary) {
      const s = summary || {};
      this.pageSummary = s;
      this.statusCountMap = {
        '0': Number(s.WaitCount) || 0,
        '100': Number(s.InspectingCount) || 0,
        '110': Number(s.JudgedCount) || 0,
        '200': Number(s.ReviewedCount) || 0
      };
    },
    buildInspOrderPageQuery() {
      const inspType = this.listInspType;
      if (inspType == null) return null;
      const query = {
        InspType: inspType,
        PageIndex: this.PageIndex || 1,
        PageSize: this.PageSize || 20
      };
      if (this.currentItem !== STATUS_FILTER_ALL && this.currentItem !== '' && this.currentItem != null) {
        // 后台 OrderStatus 为逗号分隔字符串，例如 "110" 或 "110,200"
        query.OrderStatus = String(Number(this.currentItem));
      }
      if (this.searchData0.StartDateTime) query.StartDate = this.searchData0.StartDateTime;
      if (this.searchData0.EndDateTime) query.EndDate = this.searchData0.EndDateTime;
      if (this.currentAreaId) query.AreaId = Number(this.currentAreaId);
      if (this.searchData0.InspOrderNo) query.InspOrderNo = this.searchData0.InspOrderNo;
      if (this.searchData0.MfgOrderNo) query.MfgOrderNo = this.searchData0.MfgOrderNo;
      if (this.searchData0.InventoryId) query.InventoryId = this.searchData0.InventoryId;
      if (this.searchData0.InventoryCode) query.InventoryCode = this.searchData0.InventoryCode;
      if (this.searchData0.BatchNo) query.BatchNo = this.searchData0.BatchNo;
      if (this.searchData0.InspResult !== '' && this.searchData0.InspResult != null) {
        query.InspResult = Number(this.searchData0.InspResult);
      }
      return query;
    },
    loadInspOrderPageData() {
      const query = this.buildInspOrderPageQuery();
      if (!query) {
        this.cardList = [];
        this.TotalCount0 = 0;
        this.pageSummary = null;
        this.statusCountMap = {};
        return;
      }
      this.loadingData = true;
      uni.showLoading({ mask: true });
      this.$http.post('/api/QualityMgmt/GetInspOrderPage', JSON.stringify(query)).then((res) => {
        this.loadingData = false;
        uni.hideLoading();
        if (!this.$isApiSuccess(res)) {
          if (this.PageIndex === 1) {
            this.cardList = [];
            this.TotalCount0 = 0;
            this.pageSummary = null;
            this.statusCountMap = {};
          }
          this.type = 'error';
          this.message = '加载失败';
          if (this.$refs.popup) this.$refs.popup.open();
          return;
        }
        const data = this.$getApiData(res) || {};
        const collection = data.Collection || [];
        this.TotalCount0 = data.TotalCount || 0;
        this.applyPageSummary(data.Summary);
        this.cardList = this.PageIndex === 1 ? collection : this.cardList.concat(collection);
      }).catch(() => {
        this.loadingData = false;
        uni.hideLoading();
        if (this.PageIndex === 1) {
          this.cardList = [];
          this.TotalCount0 = 0;
          this.pageSummary = null;
          this.statusCountMap = {};
        }
        this.type = 'error';
        this.message = '加载失败';
        if (this.$refs.popup) this.$refs.popup.open();
      });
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

.list-summary-bar {
	display: flex;
	align-items: center;
	justify-content: space-around;
	gap: 8px;
	padding: 8px 10px;
	background: #fff;
	border-top: 1px solid #ebeef5;
	font-size: 12px;
	color: #606266;
	box-sizing: border-box;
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
