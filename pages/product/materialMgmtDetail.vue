<template>
	<view class="out"
		:style="{ paddingBottom: showOperationFooter ? 'calc(64px + env(safe-area-inset-bottom))' : (showActionBar ? 'calc(100px + env(safe-area-inset-bottom))' : 'calc(env(safe-area-inset-bottom))') }">
		<view class="page-wrap">
			<!-- 订单信息 -->
			<view class="content-out">
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">ERP工单号</view>
					<view class="content-item2">{{ orderDetail.MfgOrderNo || mfgOrderNo || '' }}</view>
				</view>
				<!-- <view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">ERP状态</view>
					<view class="content-item2">
						<view v-if="getErpStatusText(orderDetail.ErpStatus)" class="state-item erp-state-item"
							:state="orderDetail.ErpStatus">
							{{ getErpStatusText(orderDetail.ErpStatus) }}
						</view>
					</view>
				</view> -->
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">订单日期</view>
					<view class="content-item2">{{ formatDate(orderDetail.MfgOrderDate) }}</view>
				</view>
				<!-- <view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">订单状态</view>
					<view class="content-item2">
						<view v-if="getMfgOrderStatusText(orderDetail.MfgOrderStatus)" class="state-item"
							:state="orderDetail.MfgOrderStatus">
							{{ getMfgOrderStatusText(orderDetail.MfgOrderStatus) }}
						</view>
					</view>
				</view> -->
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">产品编码</view>
					<view class="content-item2">{{ orderDetail.ProductCode || '' }}</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">产品名称</view>
					<view class="content-item2">{{ orderDetail.ProductName || '' }}</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">数量</view>
					<view class="content-item2">{{ orderDetail.Qty != null ? orderDetail.Qty : '' }}</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">单位</view>
					<view class="content-item2">{{ orderDetail.ProductUnitName || '' }}</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">计划开始</view>
					<view class="content-item2">{{ formatDate(orderDetail.PlanStartAt) }}</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">计划结束</view>
					<view class="content-item2">{{ formatDate(orderDetail.PlanEndAt) }}</view>
				</view>
			</view>

			<view style="margin-top: 10px;">
				<view class="detail-tab-bar">
					<view class="detail-tab-item" :class="{ 'detail-tab-active': detailTab === 'call' }"
						@click="switchDetailTab('call')">备料</view>
					<view class="detail-tab-item" :class="{ 'detail-tab-active': detailTab === 'receive' }"
						@click="switchDetailTab('receive')">收料</view>
					<view class="detail-tab-item" :class="{ 'detail-tab-active': detailTab === 'consume' }"
						@click="switchDetailTab('consume')">耗料</view>
					<view class="detail-tab-item" :class="{ 'detail-tab-active': detailTab === 'return' }"
						@click="switchDetailTab('return')">退料</view>
				</view>

				<!-- 备料明细 -->
				<view class="data-out" v-show="detailTab === 'call'">
					<scroll-view scroll-x="true" class="table-scroll" v-show="callDisplayList.length > 0">
						<view class="table-out table-out-call">
							<view class="table-head">
							<view class="table-col table-col-check" :class="{ 'table-col-check-hidden': !showCallCheckbox }"
								@click.stop="toggleCallSelectAll">
								<view v-if="showCallCheckbox" class="table-check-box"
									:class="{
										'table-check-box-checked': isAllCallSelected,
										'table-check-box-indeterminate': isCallPartialSelected
									}">
									<text v-if="isAllCallSelected" class="table-check-mark">✓</text>
									<text v-else-if="isCallPartialSelected" class="table-check-mark">-</text>
								</view>
							</view>
							<view class="table-col table-col-type">类型</view>
							<view class="table-col table-col-code">物料编码</view>
							<view class="table-col table-col-name">物料名称</view>
							<view class="table-col table-col-batch">批次号</view>
							<view class="table-col table-col-qty">数量</view>
							<view class="table-col table-col-unit">单位</view>
							<view class="table-col table-col-received">是否收料</view>
						</view>
						<view class="table-body-wrap">
							<view class="table-row" v-for="item in callDisplayList" :key="'call-' + item.Id"
								:class="{ 'table-row-disabled': isCallReceived(item) }"
								@click="toggleCallSelect(item)">
								<view class="table-col table-col-check" :class="{ 'table-col-check-hidden': !showCallCheckbox }"
									@click.stop="toggleCallSelect(item)">
									<view v-if="showCallCheckbox" class="table-check-box"
										:class="{
											'table-check-box-checked': isCallSelected(item),
											'table-check-box-disabled': isCallReceived(item)
										}">
										<text v-if="isCallSelected(item)" class="table-check-mark">✓</text>
									</view>
								</view>
								<view class="table-col table-col-type">{{ formatRequestBiz(item.RequestBiz) }}</view>
								<view class="table-col table-col-code">{{ item.InventoryCode || '' }}</view>
								<view class="table-col table-col-name">{{ item.InventoryName || '' }}</view>
								<view class="table-col table-col-batch">{{ item.BatchNo || '' }}</view>
								<view class="table-col table-col-qty">{{ item.RequestQty != null ? item.RequestQty : '' }}</view>
								<view class="table-col table-col-unit">{{ getInventoryUnitName(item) }}</view>
								<view class="table-col table-col-received">
									<view class="state-item"
										:class="isCallReceived(item) ? 'state-item-green' : 'state-item-orange'"
										style="width: 44px; margin: 0 auto;">
										{{ isCallReceived(item) ? '是' : '否' }}
									</view>
								</view>
							</view>
						</view>
						</view>
					</scroll-view>
					<view v-show="callDisplayList.length === 0 && !loadingCall" class="no-data-out">
						<no-data></no-data>
					</view>
				</view>

				<!-- 收料明细 -->
				<view class="data-out" v-show="detailTab === 'receive'">
					<scroll-view scroll-x="true" class="table-scroll" v-show="receiveDisplayList.length > 0">
						<view class="table-out table-out-receive">
							<view class="table-head">
								<view class="table-col table-col-check" :class="{ 'table-col-check-hidden': !showReceiveCheckbox }"
									@click.stop="toggleReceiveSelectAll">
									<view v-if="showReceiveCheckbox" class="table-check-box"
										:class="{
											'table-check-box-checked': isAllReceiveSelected,
											'table-check-box-indeterminate': isReceivePartialSelected
										}">
										<text v-if="isAllReceiveSelected" class="table-check-mark">✓</text>
										<text v-else-if="isReceivePartialSelected" class="table-check-mark">-</text>
									</view>
								</view>
								<view class="table-col table-col-code">物料编码</view>
								<view class="table-col table-col-name">物料名称</view>
								<view class="table-col table-col-batch">批次号</view>
								<view class="table-col table-col-qty">数量</view>
								<view class="table-col table-col-unit">单位</view>
								<view class="table-col table-col-user">收料员</view>
								<view class="table-col table-col-time">收料时间</view>
							</view>
							<view class="table-body-wrap">
								<view class="table-row" v-for="item in receiveDisplayList" :key="'recv-' + item._key"
									@click="toggleReceiveSelect(item)">
									<view class="table-col table-col-check" :class="{ 'table-col-check-hidden': !showReceiveCheckbox }"
										@click.stop="toggleReceiveSelect(item)">
										<view v-if="showReceiveCheckbox" class="table-check-box"
											:class="{ 'table-check-box-checked': isReceiveSelected(item) }">
											<text v-if="isReceiveSelected(item)" class="table-check-mark">✓</text>
										</view>
									</view>
									<view class="table-col table-col-code">{{ item.InventoryCode || '' }}</view>
									<view class="table-col table-col-name">{{ item.InventoryName || '' }}</view>
									<view class="table-col table-col-batch">{{ item.BatchNo || '' }}</view>
									<view class="table-col table-col-qty">{{ item.ReceivedQty != null ? item.ReceivedQty : '' }}</view>
									<view class="table-col table-col-unit">{{ getInventoryUnitName(item) }}</view>
									<view class="table-col table-col-user">{{ item.ReceivedByUserName || '' }}</view>
									<view class="table-col table-col-time">{{ formatDateTime(item.ReceivedAt) }}</view>
								</view>
							</view>
						</view>
					</scroll-view>
					<view v-show="receiveDisplayList.length === 0 && !loadingReceive" class="no-data-out">
						<no-data></no-data>
					</view>
				</view>

				<!-- 耗料明细 -->
				<view class="data-out" v-show="detailTab === 'consume'">
					<view class="table-out" v-show="consumeList.length > 0">
						<view class="table-head">
							<view class="table-col" style="width:22%">物料编码</view>
							<view class="table-col" style="width:28%">物料名称</view>
							<view class="table-col" style="width:18%">批次号</view>
							<view class="table-col" style="width:12%">数量</view>
							<view class="table-col" style="width:20%">耗料方式</view>
						</view>
						<view class="table-body-wrap">
							<view class="table-row" v-for="item in consumeList" :key="'consume-' + item.Id">
								<view class="table-col" style="width:22%">{{ item.InventoryCode || '' }}</view>
								<view class="table-col" style="width:28%">{{ item.InventoryName || '' }}</view>
								<view class="table-col" style="width:18%">{{ item.BatchNo || '' }}</view>
								<view class="table-col" style="width:12%">{{ item.ConsumedQty != null ? item.ConsumedQty : '' }}</view>
								<view class="table-col" style="width:20%">{{ getConsumptionModeText(item.ConsumptionMode) }}</view>
							</view>
						</view>
					</view>
					<view v-show="consumeList.length === 0 && !loadingConsume" class="no-data-out">
						<no-data></no-data>
					</view>
				</view>

				<!-- 退料明细 -->
				<view class="data-out" v-show="detailTab === 'return'">
					<view class="table-out" v-show="returnList.length > 0">
						<view class="table-head">
							<view class="table-col" style="width:22%">物料编码</view>
							<view class="table-col" style="width:24%">物料名称</view>
							<view class="table-col" style="width:16%">批次号</view>
							<view class="table-col" style="width:10%">数量</view>
							<view class="table-col" style="width:28%">退料原因</view>
						</view>
						<view class="table-body-wrap">
							<view class="table-row" v-for="item in returnList" :key="'return-' + item.Id">
								<view class="table-col" style="width:22%">{{ item.InventoryCode || '' }}</view>
								<view class="table-col" style="width:24%">{{ item.InventoryName || '' }}</view>
								<view class="table-col" style="width:16%">{{ item.BatchNo || '' }}</view>
								<view class="table-col" style="width:10%">{{ item.ReturnQty != null ? item.ReturnQty : '' }}</view>
								<view class="table-col" style="width:28%">{{ item.ReturnReason || '' }}</view>
							</view>
						</view>
					</view>
					<view v-show="returnList.length === 0 && !loadingReturn" class="no-data-out">
						<no-data></no-data>
					</view>
				</view>
			</view>
		</view>

		<!-- 底部操作（对齐工单详情，按当前 Tab 显示） -->
		<view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)" v-show="showActionBar && canEditMaterial">
			<template v-if="detailTab === 'call'">
				<!-- <view class="do-action-btn" style="background-color: var(--color-status-purple);"
					@click="startCallMode">
					<view class="do-action-btn-label"><text>叫料</text></view>
				</view> -->
				<view class="do-action-btn do-action-btn-manual" @click="startReceiveManual">
					<view class="do-action-btn-label"><text>手工</text><text>收料</text></view>
				</view>
				<view class="do-action-btn do-action-btn-scan" @click="startReceiveScan">
					<view class="do-action-btn-label"><text>扫码</text><text>收料</text></view>
				</view>
			</template>
			<template v-else-if="detailTab === 'receive'">
				<view class="do-action-btn do-action-btn-manual" @click="startReturnManual">
					<view class="do-action-btn-label"><text>手工</text><text>退料</text></view>
				</view>
				<view class="do-action-btn do-action-btn-scan" @click="startReturnScan">
					<view class="do-action-btn-label"><text>扫码</text><text>退料</text></view>
				</view>
			</template>
		</view>

		<!-- 操作底栏 -->
		<view class="operation-footer" v-if="showOperationFooter" style="padding-bottom: env(safe-area-inset-bottom)">
			<view class="operation-footer-inner">
				<button class="mybutton operation-btn-cancel" @click="cancelOperation">取消</button>
				<button class="mybutton operation-btn-confirm" @click="confirmOperation">确认</button>
			</view>
		</view>

		<!-- 批量填写弹框 -->
		<uni-popup ref="actionPopup" type="center" class="shift-popup-layer" @change="onActionPopupChange">
			<view class="shift-dialog action-batch-dialog">
				<view class="start-dialog-title">{{ actionPopupTitle }}</view>
				<scroll-view scroll-y="true" class="action-batch-scroll">
					<view class="action-batch-item" v-for="(row, idx) in actionFormList" :key="'form-' + idx">
						<view class="shift-form-row">
							<view class="shift-form-label">物料编码</view>
							<view class="shift-form-control">
								<uni-easyinput class="input-readonly" type="text" :value="row.InventoryCode || ''" disabled />
							</view>
						</view>
						<view class="shift-form-row">
							<view class="shift-form-label">物料名称</view>
							<view class="shift-form-control">
								<uni-easyinput class="input-readonly" type="text" :value="row.InventoryName || ''" disabled />
							</view>
						</view>
						<view class="shift-form-row">
							<view class="shift-form-label"><text class="is-required">*</text>批次号</view>
							<view class="shift-form-control">
								<uni-easyinput type="text" v-model="row.BatchNo" placeholder="请输入批次号" />
							</view>
						</view>
						<view class="shift-form-row">
							<view class="shift-form-label"><text class="is-required">*</text>数量</view>
							<view class="shift-form-control">
								<uni-easyinput type="digit" v-model="row.Qty" placeholder="请输入数量" />
							</view>
						</view>
						<view class="shift-form-row shift-form-row-top" v-if="actionSaveType === 'return'">
							<view class="shift-form-label">退料原因</view>
							<view class="shift-form-control">
								<uni-easyinput type="textarea" v-model="row.ReturnReason" placeholder="请输入退料原因" />
							</view>
						</view>
					</view>
				</scroll-view>
				<view class="shift-dialog-actions">
					<view class="shift-dialog-btn shift-dialog-btn-cancel" @click="closeActionPopup">取消</view>
					<view class="shift-dialog-btn shift-dialog-btn-confirm" :class="{ 'is-saving': saving }" @click="saveActionBatch">保存</view>
				</view>
			</view>
		</uni-popup>

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import moment from '@/common/js/moment.js';

const LIST_APIS = {
  call: '/api/RawMaterialMgmt/GetMaterialRequirementList',
  receive: '/api/RawMaterialMgmt/GetMaterialReciveList',
  consume: '/api/RawMaterialMgmt/GetMaterialConsumptionList',
  return: '/api/RawMaterialMgmt/GetMaterialReturnList'
};

export default {
  data() {
    return {
      mfgOrderId: '',
      mfgOrderNo: '',
      orderDetail: {},
      ErpOrderStatusList: [],
      ConsumptionModeList: [],
      callList: [],
      receiveList: [],
      consumeList: [],
      returnList: [],
      loadingCall: true,
      loadingReceive: true,
      loadingConsume: true,
      loadingReturn: true,
      detailTab: 'call',
      operationMode: null,
      selectedCallIds: [],
      selectedReceiveKeys: [],
      actionFormList: [],
      actionSaveType: '',
      actionPopupTitle: '',
      saving: false,
      type: '',
      message: ''
    };
  },
  computed: {
    isReceiveMode() {
      return this.operationMode === 'receiveManual';
    },
    isReturnMode() {
      return this.operationMode === 'returnManual';
    },
    showOperationFooter() {
      return this.operationMode === 'call'
        || this.operationMode === 'receiveManual'
        || this.operationMode === 'returnManual';
    },
    canEditMaterial() {
      return !this.DisabledBtn('WOM.MaterialMgmt.Edit');
    },
    showActionBar() {
      if (this.showOperationFooter) return false;
      return this.detailTab === 'call' || this.detailTab === 'receive';
    },
    showCallCheckbox() {
      return this.operationMode === 'call' || this.operationMode === 'receiveManual';
    },
    showReceiveCheckbox() {
      return this.operationMode === 'returnManual';
    },
    callDisplayList() {
      const list = (this.callList || []).slice();
      // 未收料沉底：已收料(true)在前，未收料(false)在后
      list.sort((a, b) => {
        const ar = this.isCallReceived(a) ? 0 : 1;
        const br = this.isCallReceived(b) ? 0 : 1;
        if (ar !== br) return ar - br;
        return (a.Id || 0) - (b.Id || 0);
      });
      return list;
    },
    selectableCallList() {
      return this.callDisplayList.filter((item) => !this.isCallReceived(item));
    },
    aggregatedReceiveList() {
      const map = {};
      (this.receiveList || []).forEach((item) => {
        const key = String(item.InventoryId || item.InventoryCode || item.Id);
        if (!map[key]) {
          map[key] = {
            _key: key,
            InventoryId: item.InventoryId,
            InventoryCode: item.InventoryCode,
            InventoryName: item.InventoryName,
            BatchNo: item.BatchNo || '',
            ReceivedQty: 0,
            _sourceRows: []
          };
        }
        map[key]._sourceRows.push(item);
        const qty = Number(item.ReceivedQty);
        map[key].ReceivedQty += Number.isNaN(qty) ? 0 : qty;
      });
      return Object.values(map).map((group) => {
        const batchList = group._sourceRows
          .map((row) => String(row.BatchNo || '').trim())
          .filter(Boolean);
        const batchSet = [...new Set(batchList)];
        let batchNo = '';
        if (batchSet.length === 1) {
          batchNo = batchSet[0];
        } else if (batchSet.length > 1) {
          batchNo = batchSet.join(',');
        } else if (group._sourceRows.length === 1) {
          batchNo = group._sourceRows[0].BatchNo || '';
        }
        const rows = group._sourceRows || [];
        const primary = rows.length <= 1
          ? rows[0]
          : rows.reduce((latest, row) => {
            const lt = latest && latest.ReceivedAt ? new Date(latest.ReceivedAt).getTime() : 0;
            const rt = row && row.ReceivedAt ? new Date(row.ReceivedAt).getTime() : 0;
            return rt >= lt ? row : latest;
          }, rows[0]);
        return {
          ...group,
          BatchNo: batchNo,
          InventoryUnitName: (primary && primary.InventoryUnitName) || '',
          ReceivedByUserName: (primary && primary.ReceivedByUserName) || '',
          ReceivedAt: (primary && primary.ReceivedAt) || ''
        };
      });
    },
    receiveDisplayList() {
      if (this.isReturnMode) {
        return this.aggregatedReceiveList;
      }
      return (this.receiveList || []).map((item) => ({
        ...item,
        _key: String(item.Id)
      }));
    },
    isAllCallSelected() {
      if (!this.showCallCheckbox || !this.selectableCallList.length) return false;
      return this.selectableCallList.every((item) => this.isCallSelected(item));
    },
    isCallPartialSelected() {
      if (!this.showCallCheckbox || !this.selectableCallList.length) return false;
      const count = this.selectableCallList.filter((item) => this.isCallSelected(item)).length;
      return count > 0 && count < this.selectableCallList.length;
    },
    isAllReceiveSelected() {
      if (!this.showReceiveCheckbox || !this.receiveDisplayList.length) return false;
      return this.receiveDisplayList.every((item) => this.isReceiveSelected(item));
    },
    isReceivePartialSelected() {
      if (!this.showReceiveCheckbox || !this.receiveDisplayList.length) return false;
      const count = this.selectedReceiveKeys.length;
      return count > 0 && count < this.receiveDisplayList.length;
    }
  },
  onLoad(option) {
    this.mfgOrderId = option.mfgOrderId || '';
    this.mfgOrderNo = option.mfgOrderNo ? decodeURIComponent(option.mfgOrderNo) : '';
    const productUnitName = option.productUnitName ? decodeURIComponent(option.productUnitName) : '';
    uni.setNavigationBarTitle({ title: '订单详情' });
    this.initOrderDetailFromCache();
    if (productUnitName && !this.orderDetail.ProductUnitName) {
      this.orderDetail = { ...this.orderDetail, ProductUnitName: productUnitName };
    }
    this.loadErpOrderStatusList();
    this.loadConsumptionModeList();
    this.loadOrderDetail();
    this.loadAllLists();
  },
  onPullDownRefresh() {
    Promise.all([this.loadOrderDetail(), this.loadAllLists()]).finally(() => {
      uni.stopPullDownRefresh();
    });
  },
  onUnload() {
    try {
      uni.removeStorageSync('materialMgmtOrderDetail');
    } catch (e) { }
  },
  methods: {
    formatDate(val) {
      if (!val) return '';
      const m = moment(val);
      return m.isValid() ? m.format('YYYY-MM-DD') : '';
    },
    formatDateTime(val) {
      if (!val) return '';
      if (typeof val === 'string' && val.indexOf('0001-01-01') === 0) return '';
      const m = moment(val);
      return m.isValid() ? m.format('YYYY-MM-DD HH:mm') : '';
    },
    formatRequestBiz(biz) {
      const key = String(biz || '').trim().toUpperCase();
      if (!key) return '';
      const map = {
        HW3B: '欠补发料',
        HW3A: '成套发料',
        HW3C: '超领料'
      };
      return map[key] || '其他';
    },
    getCurrentUserId() {
      return Number(uni.getStorageSync('UserId')) || 0;
    },
    getInventoryUnitName(item) {
      if (!item) return '';
      const direct = item.InventoryUnitName || item.UnitName || item.MainUnitName || item.StockUnitName || '';
      if (direct) return direct;
      const call = (this.callList || []).find(
        (row) => String(row.InventoryId) === String(item.InventoryId)
      );
      if (!call) return '';
      return call.InventoryUnitName || call.UnitName || call.MainUnitName || call.StockUnitName || '';
    },
    isCallReceived(item) {
      if (!item) return false;
      const val = item.IsRecived != null ? item.IsRecived : item.IsReceived;
      return val === true || val === 'true' || val === 1 || val === '1';
    },
    getMfgOrderStatusText(status) {
      const map = { 100: '创建', 200: '下达', 210: '进行', 300: '完工', 310: '入库', 400: '关闭' };
      return map[status] || map[String(status)] || '';
    },
    getErpStatusText(status) {
      const item = (this.ErpOrderStatusList || []).find((a) => String(a.RawValue ?? a.EnumValue) === String(status));
      return item ? item.DisplayName : '';
    },
    getConsumptionModeText(mode) {
      const item = (this.ConsumptionModeList || []).find((a) => String(a.EnumValue) === String(mode));
      return item ? item.DisplayName : '';
    },
    loadErpOrderStatusList() {
      this.$http.post('/api/OrderMgmt/GetErpOrderStatusList', JSON.stringify({})).then((res) => {
        if (this.$isApiSuccess(res)) {
          this.ErpOrderStatusList = this.$getApiData(res) || [];
        }
      });
    },
    loadConsumptionModeList() {
      this.$http.post('/api/RawMaterialMgmt/GetConsumptionModeList', JSON.stringify({})).then((res) => {
        if (this.$isApiSuccess(res)) {
          this.ConsumptionModeList = this.$getApiData(res) || [];
        }
      });
    },
    initOrderDetailFromCache() {
      try {
        const cached = uni.getStorageSync('materialMgmtOrderDetail');
        if (cached && String(cached.MfgOrderId) === String(this.mfgOrderId)) {
          this.orderDetail = { ...cached };
        }
      } catch (e) { }
      if (!this.orderDetail.MfgOrderNo && this.mfgOrderNo) {
        this.orderDetail = Object.assign({}, this.orderDetail, { MfgOrderNo: this.mfgOrderNo });
      }
    },
    loadOrderDetail() {
      if (!this.mfgOrderId) return Promise.resolve();
      const listProductUnitName = this.orderDetail.ProductUnitName;
      return this.$http.get('/api/OrderMgmt/GetMfgOrderById?id=' + this.mfgOrderId).then((res) => {
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res);
          if (data && typeof data === 'object') {
            this.orderDetail = { ...this.orderDetail, ...data };
            if (!this.orderDetail.ProductUnitName && listProductUnitName) {
              this.orderDetail.ProductUnitName = listProductUnitName;
            }
          }
        }
      });
    },
    buildListFilter() {
      return {
        sortConditions: [{ FieldName: 'Id', Operator: 'ASC' }],
        filterConditions: [{
          FieldName: 'MfgOrderId',
          FieldValues: [this.mfgOrderId],
          Operator: 'Equals'
        }],
        pageCondition: { PageIndex: 1, PageSize: 500 }
      };
    },
    loadList(type) {
      if (!this.mfgOrderId) return Promise.resolve();
      const loadingKey = {
        call: 'loadingCall',
        receive: 'loadingReceive',
        consume: 'loadingConsume',
        return: 'loadingReturn'
      }[type];
      const listKey = {
        call: 'callList',
        receive: 'receiveList',
        consume: 'consumeList',
        return: 'returnList'
      }[type];
      this[loadingKey] = true;
      return this.$http.post(LIST_APIS[type], JSON.stringify(this.buildListFilter())).then((res) => {
        this[loadingKey] = false;
        if (this.$isApiSuccess(res)) {
          const result = this.$getApiData(res) || {};
          this[listKey] = result.Collection || [];
        }
      }).catch(() => {
        this[loadingKey] = false;
      });
    },
    loadAllLists(showMask) {
      const useMask = showMask !== false;
      if (useMask) {
        uni.showLoading({ mask: true, title: '加载中' });
      }
      return Promise.all([
        this.loadList('call'),
        this.loadList('receive'),
        this.loadList('consume'),
        this.loadList('return')
      ]).finally(() => {
        if (useMask) {
          uni.hideLoading();
        }
      });
    },
    switchDetailTab(tab) {
      if (this.operationMode) {
        if ((this.operationMode === 'call' || this.operationMode === 'receiveManual') && tab !== 'call') return;
        if (this.operationMode === 'returnManual' && tab !== 'receive') return;
      }
      this.detailTab = tab;
    },
    isSectionLocked(section) {
      if (!this.operationMode) return false;
      if (this.operationMode === 'call' || this.operationMode === 'receiveManual') {
        return section !== 'call';
      }
      if (this.isReturnMode) {
        return section !== 'receive';
      }
      return true;
    },
    isBtnDisabled(btn) {
      if (!this.operationMode) return false;
      if (btn === 'call') return this.operationMode !== 'call';
      if (btn === 'receive') return !this.isReceiveMode;
      if (btn === 'return') return !this.isReturnMode;
      return true;
    },
    resetOperation() {
      this.operationMode = null;
      this.selectedCallIds = [];
      this.selectedReceiveKeys = [];
    },
    cancelOperation() {
      this.resetOperation();
    },
    showToast(type, message) {
      this.type = type;
      this.message = message;
      if (this.$refs.popup) this.$refs.popup.open();
    },
    startCallMode() {
      if (!this.canEditMaterial) return;
      if (this.isBtnDisabled('call') && this.operationMode) return;
      if (this.operationMode === 'call') return;
      this.resetOperation();
      this.detailTab = 'call';
      this.operationMode = 'call';
    },
    startReceiveManual() {
      if (!this.canEditMaterial) return;
      if (this.operationMode) return;
      this.resetOperation();
      this.detailTab = 'call';
      this.operationMode = 'receiveManual';
    },
    startReceiveScan() {
      if (!this.canEditMaterial) return;
      if (this.operationMode) return;
      this.doScan('receive');
    },
    startReturnManual() {
      if (!this.canEditMaterial) return;
      if (this.operationMode) return;
      this.resetOperation();
      this.detailTab = 'receive';
      this.operationMode = 'returnManual';
    },
    startReturnScan() {
      if (!this.canEditMaterial) return;
      if (this.operationMode) return;
      this.doScan('return');
    },
    isCallSelected(item) {
      const id = String(item.Id);
      return this.selectedCallIds.indexOf(id) >= 0;
    },
    isReceiveSelected(item) {
      const key = String(item._key);
      return this.selectedReceiveKeys.indexOf(key) >= 0;
    },
    toggleCallSelect(item) {
      if (!this.showCallCheckbox) return;
      if (this.isCallReceived(item)) return;
      const id = String(item.Id);
      const idx = this.selectedCallIds.indexOf(id);
      if (idx >= 0) {
        this.selectedCallIds.splice(idx, 1);
      } else {
        this.selectedCallIds.push(id);
      }
    },
    toggleCallSelectAll() {
      if (!this.showCallCheckbox) return;
      if (this.isAllCallSelected) {
        this.selectedCallIds = [];
      } else {
        this.selectedCallIds = this.selectableCallList.map((item) => String(item.Id));
      }
    },
    toggleReceiveSelect(item) {
      if (!this.showReceiveCheckbox) return;
      const key = String(item._key);
      const idx = this.selectedReceiveKeys.indexOf(key);
      if (idx >= 0) {
        this.selectedReceiveKeys.splice(idx, 1);
      } else {
        this.selectedReceiveKeys.push(key);
      }
    },
    toggleReceiveSelectAll() {
      if (!this.showReceiveCheckbox) return;
      if (this.isAllReceiveSelected) {
        this.selectedReceiveKeys = [];
      } else {
        this.selectedReceiveKeys = (this.receiveDisplayList || []).map((item) => String(item._key));
      }
    },
    getSelectedCallRows() {
      return (this.callList || []).filter((item) => this.selectedCallIds.indexOf(String(item.Id)) >= 0);
    },
    getSelectedReceiveRows() {
      return this.aggregatedReceiveList.filter((item) => this.selectedReceiveKeys.indexOf(String(item._key)) >= 0);
    },
    confirmOperation() {
      if (this.operationMode === 'call') {
        if (!this.selectedCallIds.length) {
          this.showToast('error', '请至少选择一条备料明细');
          return;
        }
        this.showToast('success', '叫料成功');
        this.resetOperation();
        return;
      }
      if (this.operationMode === 'receiveManual') {
        const rows = this.getSelectedCallRows();
        if (!rows.length) {
          this.showToast('error', '请至少选择一条备料明细');
          return;
        }
        this.confirmMaterialReceive(rows);
        return;
      }
      if (this.operationMode === 'returnManual') {
        const rows = this.getSelectedReceiveRows();
        if (!rows.length) {
          this.showToast('error', '请至少选择一条收料明细');
          return;
        }
        this.openActionPopup(rows, 'return', '退料确认');
        return;
      }
    },
    confirmMaterialReceive(rows) {
      if (this.saving) return;
      const list = (rows || []).filter((item) => !this.isCallReceived(item));
      if (!list.length) {
        this.showToast('error', '请至少选择一条未收料明细');
        return;
      }
      const userId = this.getCurrentUserId();
      if (!userId) {
        this.showToast('error', '未获取到当前用户，请重新登录');
        return;
      }
      this.saving = true;
      uni.showLoading({ mask: true, title: '提交中' });
      this.$http.post(
        '/api/RawMaterialMgmt/ConfirmMaterialRecive?userId=' + userId,
        JSON.stringify(list)
      ).then((res) => {
        this.saving = false;
        uni.hideLoading();
        if (this.$isApiSuccess(res)) {
          this.showToast('success', '收料确认成功');
          this.resetOperation();
          this.loadAllLists();
        } else {
          this.showToast('error', (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '收料确认失败');
        }
      }).catch(() => {
        this.saving = false;
        uni.hideLoading();
        this.showToast('error', '收料确认失败');
      });
    },
    openActionPopup(rows, saveType, title) {
      this.actionSaveType = saveType;
      this.actionPopupTitle = title;
      this.actionFormList = rows.map((row) => ({
        sourceRow: row,
        InventoryId: row.InventoryId,
        InventoryCode: row.InventoryCode,
        InventoryName: row.InventoryName,
        BatchNo: row.BatchNo || '',
        ReturnReason: row.ReturnReason || '',
        Qty: saveType === 'receive'
          ? (row.RequestQty != null ? String(row.RequestQty) : '')
          : '0'
      }));
      if (this.$refs.actionPopup) this.$refs.actionPopup.open();
    },
    closeActionPopup() {
      if (this.$refs.actionPopup) this.$refs.actionPopup.close();
    },
    onActionPopupChange(e) {
      if (!e.show) {
        this.actionFormList = [];
        this.actionSaveType = '';
      }
    },
    validateActionForm() {
      for (let i = 0; i < this.actionFormList.length; i++) {
        const row = this.actionFormList[i];
        if (!String(row.BatchNo || '').trim()) {
          this.showToast('error', '请填写批次号');
          return false;
        }
        const qty = Number(row.Qty);
        if (row.Qty === '' || row.Qty == null || Number.isNaN(qty) || qty <= 0) {
          this.showToast('error', '请填写有效数量');
          return false;
        }
      }
      return true;
    },
    buildReceivePayload(row) {
      return {
        MfgOrderId: this.mfgOrderId,
        MfgOrderNo: this.mfgOrderNo || this.orderDetail.MfgOrderNo || '',
        InventoryId: row.InventoryId,
        InventoryName: row.InventoryName,
        BatchNo: String(row.BatchNo || '').trim(),
        ReceivedQty: Number(row.Qty),
        ReceivedByUserID: uni.getStorageSync('UserId'),
        ReceivedAt: (this.$moment && this.$moment().format('YYYY-MM-DD HH:mm:ss')) || moment().format('YYYY-MM-DD HH:mm:ss'),
        Memo: ''
      };
    },
    buildReturnPayload(row) {
      return {
        MfgOrderId: this.mfgOrderId,
        MfgOrderNo: this.mfgOrderNo || this.orderDetail.MfgOrderNo || '',
        InventoryId: row.InventoryId,
        InventoryName: row.InventoryName,
        BatchNo: String(row.BatchNo || '').trim(),
        ReturnQty: Number(row.Qty),
        ReturnReason: String(row.ReturnReason || '').trim(),
        ReturnByUserID: uni.getStorageSync('UserId'),
        ReturnAt: (this.$moment && this.$moment().format('YYYY-MM-DD HH:mm:ss')) || moment().format('YYYY-MM-DD HH:mm:ss')
      };
    },
    saveActionBatch() {
      if (this.saving) return;
      if (!this.validateActionForm()) return;
      this.saving = true;
      const list = [...this.actionFormList];
      const saveOne = (index) => {
        if (index >= list.length) {
          this.saving = false;
          this.closeActionPopup();
          this.showToast('success', '保存成功');
          this.resetOperation();
          this.loadAllLists();
          return;
        }
        const row = list[index];
        const payload = this.actionSaveType === 'receive'
          ? this.buildReceivePayload(row)
          : this.buildReturnPayload(row);
        const url = this.actionSaveType === 'receive'
          ? '/api/RawMaterialMgmt/CreateMaterialRecive'
          : '/api/RawMaterialMgmt/CreateMaterialReturn';
        this.$http.post(url, JSON.stringify(payload)).then((res) => {
          if (this.$isApiSuccess(res)) {
            saveOne(index + 1);
          } else {
            this.saving = false;
            this.showToast('error', (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '保存失败');
          }
        }).catch(() => {
          this.saving = false;
          this.showToast('error', '保存失败');
        });
      };
      saveOne(0);
    },
    doScan(type) {
      // #ifdef APP-PLUS
      uni.scanCode({
        success: (res) => {
          const code = String((res && res.result) || '').trim();
          this.handleScanResult(code, type);
        }
      });
      // #endif
      // #ifndef APP-PLUS
      this.showToast('error', '请在App中扫码');
      // #endif
    },
    handleScanResult(code, type) {
      if (!code) {
        this.showToast('error', '扫码结果无效');
        return;
      }
      if (type === 'receive') {
        const row = (this.callList || []).find((item) => String(item.InventoryCode || '') === code);
        if (!row) {
          this.showToast('error', '该物料不在备料明细中');
          return;
        }
        if (this.isCallReceived(row)) {
          this.showToast('error', '该物料已收料');
          return;
        }
        this.confirmMaterialReceive([row]);
        return;
      }
      const row = this.aggregatedReceiveList.find((item) => String(item.InventoryCode || '') === code);
      if (!row) {
        this.showToast('error', '该物料不在收料明细中');
        return;
      }
      this.openActionPopup([row], 'return', '退料确认');
    }
  }
};
</script>

<style>
.out {
	position: relative;
	width: 100%;
	height: 100%;
	box-sizing: border-box;
	overflow: auto;
	-webkit-overflow-scrolling: touch;
	background: #fff;
	padding-top: 10px;
}

.page-wrap {
	margin: 0 20px 20px 20px;
	box-sizing: border-box;
}

.content-out {
	position: relative;
	width: 100%;
	display: flex;
	flex-wrap: wrap;
	background-color: #fff;
	box-sizing: border-box;
}

.content-item {
	display: flex;
	justify-content: space-between;
	line-height: 32px;
	align-items: center;
	width: calc(50% - 10px);
}

.content-item:nth-child(2n-1) {
	margin-right: 20px;
}

.content-item1 {
	min-width: 60px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	color: #333;
	font-size: 14px;
	font-weight: bold;
}

.content-item2 {
	color: #333;
	font-size: 14px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.state-item {
	position: relative;
	background-color: var(--color-status-gray);
	border-radius: var(--border-radius1, 4px);
	margin: auto;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	width: auto;
	margin-left: 10px;
	padding: 0 8px;
	font-size: 13px;
	line-height: 24px;
	height: 24px;
}

.state-item[state|="100"] {
	background-color: var(--color-status-orange);
}

.state-item[state|="200"] {
	background-color: var(--color-status-yellow);
}

.state-item[state|="210"] {
	background-color: var(--color-status-green);
}

.state-item[state|="300"],
.state-item[state|="310"] {
	background-color: var(--color-status-blue);
}

.state-item[state|="400"] {
	background-color: var(--color-status-gray);
}

.state-item-green {
	background-color: var(--color-status-green);
}

.state-item-orange {
	background-color: var(--color-status-orange);
}

.state-item-gray {
	background-color: var(--color-status-gray);
}

.erp-state-item[state|="1"] {
	background-color: var(--color-status-orange);
}

.erp-state-item[state|="2"] {
	background-color: var(--color-status-yellow);
}

.erp-state-item[state|="3"] {
	background-color: var(--color-status-purple);
}

.erp-state-item[state|="4"] {
	background-color: var(--color-blue2);
}

.erp-state-item[state|="5"] {
	background-color: var(--color-status-green);
}

.erp-state-item[state|="6"] {
	background-color: var(--color-status-blue);
}

.erp-state-item[state|="7"] {
	background-color: #2db7c9;
}

.erp-state-item[state|="8"] {
	background-color: var(--color-status-gray);
}

.detail-tab-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	background: #eceff3;
	border-radius: 999px;
	padding: 4px;
	margin-bottom: 8px;
	box-sizing: border-box;
}

.detail-tab-item {
	flex: 1;
	text-align: center;
	font-size: 13px;
	color: #1f2937;
	line-height: 32px;
	border-radius: 999px;
	font-weight: 600;
	padding: 0 6px;
}

.detail-tab-active {
	background: #fff;
	color: #1f2937;
	font-weight: 600;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.data-out {
	width: 100%;
	position: relative;
	overflow: auto;
}

.no-data-out {
	padding: 10px 0;
}

.do-action-container {
	position: fixed;
	bottom: 0;
	height: 100px;
	width: 100%;
	z-index: 9;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: var(--back-gray);
	box-sizing: border-box;
}

.do-action-btn {
	width: 60px;
	height: 60px;
	text-align: center;
	color: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 13px;
	letter-spacing: 2px;
	border-radius: 50%;
	margin: 0 10px;
}

.do-action-btn-manual {
	background-color: var(--color-status-blue);
}

.do-action-btn-scan {
	background-color: var(--color-status-green);
}

.do-action-btn-label {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	line-height: 16px;
	font-size: 12px;
	letter-spacing: 0;
}

.detail-section {
	background: #fff;
	padding: 0;
	margin-top: 10px;
	position: relative;
}

.section-disabled {
	pointer-events: none;
}

.section-disabled .section-title,
.section-disabled .table-col,
.section-disabled .no-data1 {
	color: #bbb;
}

.section-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 8px;
}

.section-title {
	font-size: 15px;
	font-weight: bold;
	color: #333;
}

.section-actions {
	display: flex;
	align-items: center;
	gap: 8px;
	position: relative;
	z-index: 2;
}

.section-btn-wrap {
	position: relative;
	z-index: 2;
}

.section-btn {
	min-width: 56px;
	height: 28px;
	line-height: 28px;
	padding: 0 10px;
	text-align: center;
	font-size: 13px;
	color: #409eff;
	border: 1px solid #a0cfff;
	border-radius: 4px;
	background: #fff;
	box-sizing: border-box;
}

.section-btn-active {
	background: #eef6ff;
	color: #409eff;
	border-color: #a0cfff;
}

.section-btn-disabled {
	opacity: 0.45;
	pointer-events: none;
}

.action-menu {
	position: absolute;
	right: 0;
	top: calc(100% + 4px);
	min-width: 108px;
	background: #fff;
	border: 1px solid #dcdfe6;
	border-radius: 6px;
	z-index: 30;
	overflow: hidden;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.action-menu-item {
	padding: 10px 14px;
	font-size: 13px;
	color: #409eff;
	text-align: center;
	border-bottom: 1px solid #f0f0f0;
	background: #fff;
}

.action-menu-item:active {
	background: #f5f9ff;
}

.action-menu-item:last-child {
	border-bottom: none;
}

.table-out {
	background-color: #fff;
	border-radius: 2px;
	width: 100%;
	position: relative;
	overflow: hidden;
	box-sizing: border-box;
}

.table-scroll {
	width: 100%;
}

.table-out-call,
.table-out-receive {
	width: 100%;
	overflow: visible;
	box-sizing: border-box;
}

.table-out-call {
	min-width: 680px;
}

.table-out-receive {
	min-width: 760px;
}

.table-out-call .table-col-type {
	min-width: 72px;
	flex-shrink: 0;
}

.table-out-call .table-col-code,
.table-out-receive .table-col-code {
	min-width: 120px;
	flex-shrink: 0;
}

.table-out-call .table-col-name,
.table-out-receive .table-col-name {
	flex: 1;
	min-width: 140px;
}

.table-out-call .table-col-batch,
.table-out-receive .table-col-batch {
	min-width: 100px;
	flex-shrink: 0;
	white-space: normal;
	word-break: break-all;
	line-height: 1.4;
}

.table-out-call .table-col-qty,
.table-out-receive .table-col-qty {
	min-width: 70px;
	flex-shrink: 0;
}

.table-out-call .table-col-unit,
.table-out-receive .table-col-unit {
	min-width: 60px;
	flex-shrink: 0;
}

.table-out-call .table-col-received {
	min-width: 80px;
	flex-shrink: 0;
}

.table-out-receive .table-col-user {
	min-width: 80px;
	flex-shrink: 0;
}

.table-out-receive .table-col-time {
	min-width: 140px;
	flex-shrink: 0;
}

.table-head {
	position: relative;
	color: #666;
	font-size: 13px;
	display: flex;
	align-items: center;
	background: #f7f8fa;
	min-height: 36px;
}

.table-body-wrap {
	width: 100%;
}

.table-row {
	position: relative;
	display: flex;
	flex-wrap: nowrap;
	font-size: 12px;
	align-items: center;
	min-height: 36px;
}

.table-row:after,
.table-head:after {
	position: absolute;
	left: 0;
	right: 0;
	height: 1px;
	content: "";
	background-color: #f3f3f3;
	bottom: 0;
}

.table-col {
	padding: 6px 4px;
	color: #333;
	font-size: 13px;
	text-align: center;
	box-sizing: border-box;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	line-height: 20px;
}

.table-col-check {
	width: 32px;
	flex-shrink: 0;
	padding: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.table-col-check-hidden {
	width: 0;
	min-width: 0;
	overflow: hidden;
}

.table-row-disabled {
	opacity: 0.55;
}

.table-check-box-disabled {
	background: #f5f5f5 !important;
	border-color: #dcdfe6 !important;
}

.table-check-box {
	width: 16px;
	height: 16px;
	border: 1px solid #dcdfe6;
	border-radius: 2px;
	display: flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	background: #fff;
}

.table-check-box-checked {
	background: #409eff;
	border-color: #409eff;
}

.table-check-box-indeterminate {
	background: #409eff;
	border-color: #409eff;
}

.table-check-mark {
	color: #fff;
	font-size: 12px;
	line-height: 1;
}

.no-data1 {
	width: 100%;
	height: 48px;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #999;
	font-size: 13px;
}

.operation-footer {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 10;
	background: #fff;
	border-top: 1px solid #e4e7ed;
	box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
	box-sizing: border-box;
}

.operation-footer-inner {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 12px 16px;
	box-sizing: border-box;
}

.operation-footer-inner .mybutton {
	flex: 1;
	margin: 0 !important;
	height: 40px;
	line-height: 40px;
	font-size: 15px;
	border-radius: 8px !important;
}

.operation-footer-inner .mybutton:after {
	border: none;
}

.operation-btn-cancel {
	background: #f5f5f5 !important;
	color: #666 !important;
}

.operation-btn-confirm {
	background: var(--color-theme1, #007aff) !important;
	color: #fff !important;
}

.shift-popup-layer.uni-popup {
	z-index: 100 !important;
}

.action-batch-dialog {
	width: 72vw;
	max-width: 560px;
	max-height: 80vh;
	background: #fff;
	border-radius: 12px;
	padding: 16px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
}

.start-dialog-title {
	text-align: center;
	font-size: 16px;
	font-weight: bold;
	color: #333;
	margin-bottom: 10px;
}

.action-batch-scroll {
	max-height: 52vh;
	width: 100%;
}

.action-batch-item {
	padding-bottom: 10px;
	margin-bottom: 10px;
	border-bottom: 1px solid #f0f0f0;
}

.action-batch-item:last-child {
	margin-bottom: 0;
	border-bottom: none;
	padding-bottom: 0;
}

.shift-form-row {
	display: flex;
	align-items: center;
	margin-bottom: 8px;
}

.shift-form-row-top {
	align-items: flex-start;
}

.shift-form-row-top .shift-form-label {
	padding-top: 8px;
}

.shift-form-label {
	width: 72px;
	flex-shrink: 0;
	font-size: 13px;
	color: #333;
	text-align: right;
	padding-right: 8px;
	box-sizing: border-box;
}

.shift-form-label .is-required {
	color: #dd524d;
	margin-right: 2px;
}

.shift-form-control {
	flex: 1;
	min-width: 0;
	font-size: 13px;
}

.shift-dialog-actions {
	display: flex;
	justify-content: space-between;
	margin-top: 10px;
	gap: 12px;
}

.shift-dialog-btn {
	flex: 1;
	height: 40px;
	line-height: 40px;
	text-align: center;
	border-radius: 8px;
	font-size: 15px;
}

.shift-dialog-btn-cancel {
	background: #f5f5f5;
	color: #666;
}

.shift-dialog-btn-confirm {
	background: #007aff;
	color: #fff;
}

.shift-dialog-btn-confirm.is-saving {
	opacity: 0.6;
}
</style>
