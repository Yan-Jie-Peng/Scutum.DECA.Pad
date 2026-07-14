<template>
	<view class="container form-container form-container-has-btn"
		:style="{ paddingBottom: pageDisabled&&canAuditAction?'calc(100px + env(safe-area-inset-bottom))':pageDisabled&&!canAuditAction?'calc(env(safe-area-inset-bottom))':'calc(80px + env(safe-area-inset-bottom))' }">
		<uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="100px" label-align="right">
			<view style="display: flex;flex-wrap: wrap;">
				<uni-forms-item required label="质检单号" name="InspOrderNo">
					<uni-easyinput type="text" v-model="formData.InspOrderNo" placeholder="单据号" disabled />
				</uni-forms-item>
				<uni-forms-item required label="质检日期" name="InspOrderDate">
					<uni-datetime-picker type="date" v-model="formData.InspOrderDate" placeholder="请选择日期"
						:disabled="pageDisabled" />
				</uni-forms-item>
				<uni-forms-item required label="生产订单" name="SourceNo">
					<uni-easyinput :class="pageDisabled || from=='workOrderDetail' ? '' : 'input-readonly input-readonly-suffix'" type="text"
						suffixIcon="search" @iconClick="openMfgOrderPop" v-model="formData.SourceNo"
						placeholder="请选择生产订单" disabled />
				</uni-forms-item>
				<uni-forms-item label="工单号" name="WorkOrderNo" v-if="formData.WorkOrderNo">
					<uni-easyinput type="text" v-model="formData.WorkOrderNo" placeholder="工单号" disabled />
				</uni-forms-item>
				<uni-forms-item required label="产品编码" name="InventoryCode">
					<uni-easyinput type="text" v-model="formData.InventoryCode" placeholder="产品编码" disabled />
				</uni-forms-item>
				<uni-forms-item required label="产品名称" name="InventoryName">
					<uni-easyinput type="text" v-model="formData.InventoryName" placeholder="产品名称" disabled />
				</uni-forms-item>
				<uni-forms-item label="产品规格" name="InventoryModelNo">
					<uni-easyinput type="text" v-model="formData.InventoryModelNo" placeholder="产品规格" disabled />
				</uni-forms-item>
				<uni-forms-item required label="产品批次" name="BatchNo">
					<uni-easyinput type="text" v-model="formData.BatchNo" placeholder="请输入产品批次"
						:disabled="pageDisabled" />
				</uni-forms-item>
				<uni-forms-item required label="质检类型" name="InspType" v-if="from=='workOrderDetail'">
					<uni-data-select placeholder="请选择质检类型" v-model="formData.InspType" :localdata="InspTypeList"
						:disabled="pageDisabled" @change="changeInspType" />
				</uni-forms-item>
				<uni-forms-item required label="质检规程" name="SipId">
					<uni-easyinput :class="pageDisabled ? '' : 'input-readonly input-readonly-suffix'" type="text"
						suffixIcon="search" @iconClick="openSipPop" v-model="formData.SipName" placeholder="请选择质检规程"
						disabled />
				</uni-forms-item>
				<uni-forms-item required label="检测数量" name="Qty">
					<uni-easyinput type="number" v-model="formData.Qty" placeholder="检测数量" :disabled="pageDisabled" />
				</uni-forms-item>
				<uni-forms-item required label="合格数量" name="QualifiedQty">
					<uni-easyinput type="number" v-model="formData.QualifiedQty" placeholder="合格数量"
						:disabled="pageDisabled" />
				</uni-forms-item>
				<uni-forms-item label="备注" name="Memo" style="width: 100%;">
					<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注"
						:disabled="pageDisabled" />
				</uni-forms-item>
			</view>
		</uni-forms>
		<view style="padding: 10px 20px 0 20px;">
			<!--  <view class="data-out">
        <view class="content-title">操作记录
          <i class="scutumfont scutum-a-2-shujushousuo icon-add" v-if="expandOR" @click="expandOR = false"></i>
          <i class="scutumfont scutum-a-2-shujudankai icon-add" v-else @click="expandOR = true"></i>
        </view>
        <view class="table-out" style="background:inherit;" v-show="expandOR">
          <view class="item-container" v-for="item,index in OperationRecordList" :key="index">
            <view style="display:flex;padding:0 10px;justify-content: space-between;align-items: center;line-height: 24px;">
              <view>{{moment1(item.OpDateTime)}}</view>
              <view>{{ item.InspOrderStatus==100 ? '创建' : item.InspOrderStatus==200 ? '启动' : item.InspOrderStatus==300 ? '提交' : item.InspOrderStatus==400 ? '评审' : item.InspOrderStatus==500 ? '关闭' : '-' }}质检单</view>
              <view>{{item.OpUserName}}</view>
            </view>
          </view>
          <view v-show="OperationRecordList.length==0" class="no-data-out">
            <no-data></no-data>
          </view>

        </view>
      </view> -->
			<!-- 检测项目 -->
			<view class="insp-section" v-if="formData.SipName">
				<view class="section-title">检测项目</view>
				<view class="section-content" v-if="inspectionItems.length > 0">
					<view v-for="(item, idx) in inspectionItems" :key="'item-' + idx" class="insp-card">
						<view class="insp-card-header">
							<view class="header-top" style="min-width: 90px;margin-right: 10px;">
								<text class="insp-card-title">{{ item._InspItemName || item.InspItemName }}</text>
							</view>
							<view class="target-row" style="min-width: calc(100% - 350px);margin-right: 10px;">
								<view class="target-cell">
									<text class="target-key">目标:</text>
									<text
										class="target-val">{{ item._ValueType==1000&& item._NominalValue==1?'合格':(item._NominalValue != null ? item._NominalValue : (item.NominalValue != null ? item.NominalValue : '--')) }}</text>
								</view>
								<view class="target-cell">
									<text class="target-key">下限LSL:</text>
									<text class="target-val">{{ item._LslValue != null ? item._LslValue : (item.LslValue != null ? item.LslValue : '--') }}</text>
								</view>
								<view class="target-cell">
									<text class="target-key">上限USL:</text>
									<text class="target-val">{{ item._UslValue != null ? item._UslValue : (item.UslValue != null ? item.UslValue : '--') }}</text>
								</view>
							</view>
							<view class="value-result-row" style="min-width: 230px;">
								<view style="display: flex;align-items: center;flex: 1;position:relative;width: 142px;">
									<view class="value-label">检测值</view>
									<view style="width:calc(100% - 50px);position: relative;">
										<switch style="padding-top: 0;" :disabled="pageDisabled"
											:checked="item.InspItemValue==1 || item.InspItemValue=='1'"
											@change="(e)=>{item.InspItemValue=e.target.value?'1':'0'; changeInspItemValue(item)}"
											v-if="item._ValueType==1000 || item._ValueType=='1000' || item.ValueType==1000" />
										<uni-easyinput class="value-input" type="number" v-model="item.InspItemValue"
											placeholder="请输入检测值" :disabled="pageDisabled" v-else-if="item._ValueType==2000 || item._ValueType=='2000' || item.ValueType==2000"
											@change="changeInspItemValue(item)" />
										<uni-easyinput class="value-input" type="text" v-model="item.InspItemValue"
											placeholder="请输入检测值" :disabled="pageDisabled" v-else />
									</view>	
									
								</view>
								<radio-group class="result-radio-row"
									:key="'insp-result-' + idx + '-' + item.InspResult" :value="String(item.InspResult)"
									@change="() => {}">
									<label class="result-radio-label unqualified"
										:class="item.InspResult == -1 ? 'active' : ''"
										@tap="toggleResult(item, idx, -1)">
										<radio value="-1" :checked="item.InspResult == -1" :disabled="pageDisabled" />
										NG
									</label>
									<label class="result-radio-label qualified"
										:class="item.InspResult == 1 ? 'active' : ''" @tap="toggleResult(item, idx, 1)">
										<radio value="1" :checked="item.InspResult == 1" :disabled="pageDisabled" />
										OK
									</label>
								</radio-group>
							</view>
						</view>
					</view>
				</view>

				<view v-show="inspectionItems.length==0" class="no-data-out">
					<no-data></no-data>
				</view>
			</view>
		</view>

		<view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)" v-show="canAuditAction">
			<view class="do-action-btn" style="background-color: var(--color-status-green);"
				:disabled="(formData.InspOrderStatus!=100&&formData.InspOrderStatus!='100')||DisabledBtn('QCM.InspOrder.Audit')?1:''"
				@click="doAction('check')">审核</view>
			<view class="do-action-btn" style="background-color: var(--color-status-orange);"
				:disabled="(formData.InspOrderStatus!=200&&formData.InspOrderStatus!='200')||DisabledBtn('QCM.InspOrder.Audit')?1:''"
				@click="doAction('uncheck')">撤审</view>
		</view>
		<view class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button @click="saveEdit" class="mybutton"
				v-show="!pageDisabled">{{ $t('Message.Operator_Submit') }}</button>
		</view>

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>

		<mfg-order-pop :showValue2.sync="showMfgOrderPop" @chooseData="onMfgOrderChoose"
			:choosedDataList="choosedMfgOrderList" :IsSingle="true"></mfg-order-pop>
		<sip-pop :showValue2.sync="showSipPop" @chooseData="onSipChoose" :choosedDataList="choosedSipList"
			:InventoryId="formData.InventoryId" :InspType="formData.InspType"></sip-pop>
	</view>
</template>

<script>
import moment from '@/common/js/moment.js'
import MfgOrderPop from '@/components/MfgOrderPop.vue';
import SipPop from '@/components/SipPop.vue';

const STAGE_IPQC = 2000;

export default {
  components: {
    MfgOrderPop,
    SipPop
  },
  data() {
    return {
      loadingSubmit: false,
      pageDisabled: false,
      type: '',
      message: '',
      showMfgOrderPop: false,
      showSipPop: false,
      choosedMfgOrderList: [],
      choosedSipList: [],
      controlPlanStage: STAGE_IPQC,
      formData: {
        InspOrderNo: '',
        InspOrderDate: '',
        SourceId: '',
        SourceNo: '',
        SourceType: 'MfgOrder',
        WorkOrderNo: '',
        WorkOrderId: null,
        InventoryCode: '',
        InventoryName: '',
        InventoryModelNo: '',
        InventoryId: null,
        InspType: '',
        BatchNo: '',
        SipId: null,
        SipName: '',
        Qty: '',
        QualifiedQty: '',
        Memo: '',
        ControlPlanStage: STAGE_IPQC,
        InspOrderDetail: []
      },
      rules: {
        InspOrderNo: {
          rules: [{
            required: true,
            errorMessage: '请输入单据号'
          }]
        },
        InspOrderDate: {
          rules: [{
            required: true,
            errorMessage: '请选择质检日期'
          }]
        },
        SourceNo: {
          rules: [{
            required: true,
            errorMessage: '请选择生产订单'
          }]
        },
        InventoryName: {
          rules: [{
            required: true,
            errorMessage: '请选择产品名称'
          }]
        },
        BatchNo: {
          rules: [{
            required: true,
            errorMessage: '请输入产品批次'
          }]
        },
        Qty: {
          rules: [{
            required: true,
            errorMessage: '请输入检测数量'
          }]
        },
        QualifiedQty: {
          rules: [{
            required: true,
            errorMessage: '请输入合格数量'
          }]
        },
        SipId: {
          rules: [{
            required: true,
            errorMessage: '请选择质检规程'
          }]
        }
      },
      InspTypeList: [],
      InspOrderId: null,
      operation: '添加',
      from: '',
      AreaId: ''
    };
  },
  computed: {
    inspectionItems() {
      return this.formData.InspOrderDetail || [];
    },
    showSourceField() {
      return Number(this.controlPlanStage) === STAGE_IPQC || Number(this.controlPlanStage) === 3000;
    },
    canAuditAction() {
      return this.pageDisabled && this.formData.InspOrderStatus &&
        (this.formData.InspOrderStatus == 100 || this.formData.InspOrderStatus == '100' ||
          this.formData.InspOrderStatus == 200 || this.formData.InspOrderStatus == '200');
    }
  },
  onReady() {
    uni.hideLoading();
  },
  onLoad(option) {
    this.AreaId = option.AreaId || '';
    if (option.controlPlanStage) {
      this.controlPlanStage = parseInt(option.controlPlanStage, 10) || STAGE_IPQC;
      this.formData.ControlPlanStage = this.controlPlanStage;
    }
    if (option.type === '编辑' && option.id) {
      this.operation = '编辑';
      this.InspOrderId = option.id;
      this.pageDisabled = false;
      uni.setNavigationBarTitle({
        title: '编辑'
      });
      this.getDetail(option.id);
    } else if (option.type === '查看' && option.id) {
      this.operation = '查看';
      this.InspOrderId = option.id;
      this.pageDisabled = true;
      uni.setNavigationBarTitle({
        title: '查看'
      });
      this.getDetail(option.id);
    } else {
      this.operation = '添加';
      this.pageDisabled = false;
      uni.setNavigationBarTitle({
        title: '添加'
      });
      this.getOrderNO();
      this.formData.InspOrderDate = (this.$moment && this.$moment().format('YYYY-MM-DD')) || '';
    }
    if (option.from) {
      this.from = option.from;
    }
    if (option.MfgOrderId) {
      this.formData.SourceId = option.MfgOrderId;
      this.formData.SourceNo = option.MfgOrderNo || '';
      this.formData.SourceType = 'MfgOrder';
    }
    if (option.ProductId) {
      this.formData.InventoryId = option.ProductId;
    }
    if (option.WorkOrderId) {
      this.formData.WorkOrderId = option.WorkOrderId;
      this.formData.WorkOrderNo = option.WorkOrderNo || '';
      this.loadWorkOrderInfo(option.WorkOrderId);
    }
    if (option.InspType) {
      this.formData.InspType = parseInt(option.InspType, 10) || option.InspType;
    }
    this.getInspTypeList();
  },
  methods: {
    toInt(val) {
      if (val === null || val === undefined) return val;
      const n = typeof val === 'string' ? parseInt(val, 10) : val;
      return Number.isNaN(n) ? val : n;
    },
    changeInspItemValue(item) {
      const valueType = item._ValueType != null ? item._ValueType : item.ValueType;
      if (valueType != 2000 && valueType != '2000') return;
      let pass = true;
      const val = parseFloat(item.InspItemValue);
      const lsl = item._LslValue != null ? item._LslValue : item.LslValue;
      const usl = item._UslValue != null ? item._UslValue : item.UslValue;
      const nominal = item._NominalValue != null ? item._NominalValue : item.NominalValue;
      if (lsl && !Number.isNaN(val) && val < parseFloat(lsl)) pass = false;
      if (usl && !Number.isNaN(val) && val > parseFloat(usl)) pass = false;
      if (!lsl && !usl && nominal && !Number.isNaN(val) && parseFloat(nominal) !== val) pass = false;
      this.$set(item, 'InspResult', pass ? 1 : -1);
    },
    buildDetailFromSip(sip) {
      const items = (sip.SipInspItem || []).slice().sort((a, b) => a.InspItemSn - b.InspItemSn);
      return items.map((item) => ({
        InspSn: item.InspItemSn,
        SipInspItemId: item.SipInspItemId,
        InspItemValue: item.ValueType == 1000 || item.ValueType == '1000' ? '' : (item.ValueType == 2000 || item.ValueType == '2000' ? null : ''),
        InspResult: 0,
        _InspItemName: item.InspItemName,
        _InspItemType: item.InspItemType,
        _ValueType: item.ValueType,
        _ValuePrecision: item.ValuePrecision,
        _NominalValue: item.NominalValue,
        _LslValue: item.LslValue,
        _UslValue: item.UslValue,
        _Specification: item.Specification,
        _IsSpcItem: item.IsSpcItem
      }));
    },
    enrichDetailFromSip(sip, details) {
      const map = {};
      (sip.SipInspItem || []).forEach((item) => {
        map[item.SipInspItemId] = item;
      });
      return (details || []).map((row) => {
        const item = map[row.SipInspItemId] || {};
        return {
          ...row,
          InspResult: this.toInt(row.InspResult),
          InspItemValue: row.InspItemValue == null ? ((item.ValueType == 2000 || item.ValueType == '2000') ? null : '') : row.InspItemValue,
          _InspItemName: item.InspItemName || row._InspItemName,
          _InspItemType: item.InspItemType,
          _ValueType: item.ValueType != null ? item.ValueType : row._ValueType,
          _ValuePrecision: item.ValuePrecision != null ? item.ValuePrecision : row._ValuePrecision,
          _NominalValue: item.NominalValue != null ? item.NominalValue : row._NominalValue,
          _LslValue: item.LslValue != null ? item.LslValue : row._LslValue,
          _UslValue: item.UslValue != null ? item.UslValue : row._UslValue,
          _Specification: item.Specification || row._Specification,
          _IsSpcItem: item.IsSpcItem != null ? item.IsSpcItem : row._IsSpcItem
        };
      }).sort((a, b) => a.InspSn - b.InspSn);
    },
    prepareFormDataForSave() {
      const data = JSON.parse(JSON.stringify(this.formData));
      data.ControlPlanStage = Number(this.controlPlanStage);
      if (this.showSourceField) {
        data.SourceType = 'MfgOrder';
      } else {
        data.SourceType = '';
        data.SourceId = 0;
      }
      delete data.SourceNo;
      delete data.WorkOrderNo;
      delete data.WorkOrderId;
      (data.InspOrderDetail || []).forEach((item) => {
        Object.keys(item).forEach((key) => {
          if (key.startsWith('_')) delete item[key];
        });
        if (item.InspItemValue == null) item.InspItemValue = '';
        item.InspResult = this.toInt(item.InspResult) || 0;
      });
      return data;
    },
    selectSip() {
      if (!this.formData.InventoryId) return;
      const filterConditions = [{
        FieldName: 'SipStatus',
        FieldValues: ['300'],
        Operator: 'Equals'
      }, {
        FieldName: 'InventoryId',
        FieldValues: [this.formData.InventoryId],
        Operator: 'Equals'
      }];
      if (this.formData.InspType != null && this.formData.InspType !== '') {
        filterConditions.push({
          FieldName: 'InspType',
          FieldValues: [this.formData.InspType],
          Operator: 'equals'
        });
      }
      const sortFilter = {
        FilterConditions: filterConditions,
        PageCondition: {
          PageSize: 20,
          PageIndex: 1
        }
      };
      this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          const data = (this.$getApiData(res) || {}).Collection || [];
          if (data.length === 1) {
            this.onSipChoose([data[0]]);
          }
        }
      });
    },
    openMfgOrderPop() {
      if (this.pageDisabled || this.from === 'workOrderDetail') return;
      this.choosedMfgOrderList = this.formData.SourceId ? [{
        MfgOrderId: this.formData.SourceId,
        MfgOrderNo: this.formData.SourceNo
      }] : [];
      this.showMfgOrderPop = true;
    },
    onMfgOrderChoose(list) {
      if (!list || list.length === 0) return;
      const row = list[0];
      this.$set(this.formData, 'SourceId', row.MfgOrderId);
      this.$set(this.formData, 'SourceNo', row.MfgOrderNo);
      this.$set(this.formData, 'SourceType', 'MfgOrder');
      this.$set(this.formData, 'InventoryId', row.ProductId);
      this.$set(this.formData, 'InventoryName', row.ProductName);
      this.$set(this.formData, 'InventoryCode', row.ProductCode || '');
      this.$set(this.formData, 'InventoryModelNo', row.ProductModelNo || '');
      this.$set(this.formData, 'SipId', null);
      this.$set(this.formData, 'SipName', '');
      this.$set(this.formData, 'InspOrderDetail', []);
      this.choosedMfgOrderList = list;
      this.selectSip();
    },
    openSipPop() {
      if (this.pageDisabled) return;
      if (!this.formData.InventoryId) {
        this.type = 'error';
        this.message = '请先选择产品';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      if (this.from === 'workOrderDetail' && !this.formData.InspType) {
        this.type = 'error';
        this.message = '请先选择质检类型';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      this.choosedSipList = this.formData.SipId ? [{
        SipId: this.formData.SipId,
        SipName: this.formData.SipName
      }] : [];
      this.showSipPop = true;
    },
    onSipChoose(list) {
      if (!list || list.length === 0) return;
      const row = list[0];
      this.$set(this.formData, 'SipId', row.SipId);
      this.$set(this.formData, 'SipName', row.SipName || row.Name);
      this.choosedSipList = list;
      this.getSipById(row.SipId).then((sipRes) => {
        if (!sipRes) return;
        if (sipRes.SampleSize != null || sipRes.SamplingSize != null) {
          this.$set(this.formData, 'Qty', sipRes.SampleSize != null ? sipRes.SampleSize : sipRes.SamplingSize);
        }
        this.$set(this.formData, 'InspOrderDetail', this.buildDetailFromSip(sipRes));
      });
    },
    getSipById(sipId) {
      if (!sipId) return Promise.resolve(null);
      return new Promise((resolve) => {
        this.$http.get('/api/QualityMgmt/GetSipById?id=' + sipId).then(res => {
          if (this.$isApiSuccess(res)) {
            resolve(this.$getApiData(res));
          } else {
            resolve(null);
          }
        }).catch(() => resolve(null));
      });
    },
    getOrderNO() {
      this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=1040').then(res => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.formData, 'InspOrderNo', this.$getApiData(res));
        }
      }).catch(() => { });
    },
    changeInspType() {
      this.$set(this.formData, 'SipId', null);
      this.$set(this.formData, 'SipName', '');
      this.$set(this.formData, 'InspOrderDetail', []);
      this.choosedSipList = [];
      this.selectSip();
    },
    getInspTypeList() {
      this.$http.post('/api/QualityMgmt/GetInspTypeList').then(res => {
        if (this.$isApiSuccess(res)) {
          const result = this.$getApiData(res) || [];
          this.InspTypeList = result.map(a => ({
            value: a.EnumValue,
            text: a.DisplayName
          }));
          if (this.InspTypeList.length === 1 && this.operation === '添加' && !this.formData.InspType) {
            this.$set(this.formData, 'InspType', this.InspTypeList[0].value);
          }
        }
      }).catch(() => { });
    },
    loadWorkOrderInfo(workOrderId) {
      if (!workOrderId) return;
      this.$http.get('/api/OrderMgmt/getWorkOrderById?id=' + workOrderId).then(res => {
        if (this.$isApiSuccess(res)) {
          const row = this.$getApiData(res) || {};
          this.$set(this.formData, 'InventoryId', row.ProductId);
          this.$set(this.formData, 'InventoryName', row.ProductName);
          this.$set(this.formData, 'InventoryCode', row.ProductCode);
          this.$set(this.formData, 'InventoryModelNo', row.ProductModelNo);
          if (row.MfgOrderId) {
            this.$set(this.formData, 'SourceId', row.MfgOrderId);
            this.$set(this.formData, 'SourceNo', row.MfgOrderNo || this.formData.SourceNo);
            this.$set(this.formData, 'SourceType', 'MfgOrder');
          }
          this.selectSip();
        }
      }).catch(() => { });
    },
    getDetail(id) {
      uni.showLoading({
        title: '加载中'
      });
      this.$http.get('/api/QualityMgmt/GetInspOrderById?id=' + id).then((res) => {
        uni.hideLoading();
        if (!this.$isApiSuccess(res)) {
          this.type = 'error';
          this.message = (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || this.$getApiBody(res).Message || '加载失败';
          if (this.$refs.popup) this.$refs.popup.open();
          return;
        }
        const result = this.$getApiData(res) || {};
        if (!result.InspOrderDetail) result.InspOrderDetail = [];
        this.formData = Object.assign({}, this.formData, result);
        if (this.formData.SourceId) {
          this.formData.SourceNo = result.SourceNo || result.MfgOrderNo || this.formData.SourceNo || '';
        }
        if (result.ControlPlanStage) {
          this.controlPlanStage = Number(result.ControlPlanStage);
        }
        if (this.formData.SipId) {
          this.getSipById(this.formData.SipId).then((sipRes) => {
            if (sipRes) {
              this.$set(this.formData, 'InspOrderDetail', this.enrichDetailFromSip(sipRes, result.InspOrderDetail));
            }
          });
        }
      }).catch(() => {
        uni.hideLoading();
      });
    },
    toggleResult(item, idx, val) {
      if (this.pageDisabled) return;
      const current = item && item.InspResult != null ? this.toInt(item.InspResult) : 0;
      const next = current == val ? 0 : val;
      this.$set(item, 'InspResult', next);
      this.$nextTick(() => {
        if (this.$forceUpdate) this.$forceUpdate();
      });
    },
    saveEdit() {
      const doc = this;
      if (!this.$refs.form || typeof this.$refs.form.validate !== 'function') {
        this.type = 'error';
        this.message = '表单未就绪';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      this.$refs.form.validate().then(() => {
        if (doc.from === 'workOrderDetail' && !doc.formData.InspType) {
          doc.type = 'error';
          doc.message = '请选择质检类型';
          if (doc.$refs.popup) doc.$refs.popup.open();
          return;
        }
        if (!doc.formData.InspOrderDetail || doc.formData.InspOrderDetail.length === 0) {
          doc.type = 'error';
          doc.message = '请选择质检规程';
          if (doc.$refs.popup) doc.$refs.popup.open();
          return;
        }
        if (!doc.formData.Qty || Number(doc.formData.Qty) <= 0) {
          doc.type = 'error';
          doc.message = '检测数量不能为零';
          if (doc.$refs.popup) doc.$refs.popup.open();
          return;
        }
        if (doc.loadingSubmit) return;
        doc.loadingSubmit = true;
        const payload = doc.prepareFormDataForSave();
        payload.CreatedBy = uni.getStorageSync('UserId');
        payload.CreatedAt = doc.$moment().format('YYYY-MM-DD HH:mm:ss');
        const url = doc.operation === '编辑' ? '/api/QualityMgmt/UpdateInspOrder' : '/api/QualityMgmt/CreateInspOrder';
        doc.$http.post(url, JSON.stringify(payload)).then(res => {
          doc.loadingSubmit = false;
          if (doc.$isApiSuccess(res)) {
            doc.type = 'success';
            doc.message = '保存成功';
            if (doc.$refs.popup) doc.$refs.popup.open();
            uni.$emit('refreshQualityList');
            setTimeout(() => {
              uni.navigateBack();
            }, 800);
          } else {
            doc.type = 'error';
            doc.message = (doc.$errorMsg && doc.$errorMsg(doc.$getApiBody(res))) || doc.$getApiBody(res).Message || '保存失败';
            if (doc.$refs.popup) doc.$refs.popup.open();
          }
        }).catch(() => {
          doc.loadingSubmit = false;
        });
      }).catch(() => { });
    },
    doAction(type) {
      if (!type) return;
      if (type === 'check' && (this.formData.InspOrderStatus != 100 && this.formData.InspOrderStatus != '100')) return;
      if (type === 'uncheck' && (this.formData.InspOrderStatus != 200 && this.formData.InspOrderStatus != '200')) return;
      if (this.DisabledBtn('QCM.InspOrder.Audit')) return;
      let url;
      let text;
      if (type === 'check') {
        url = '/api/QualityMgmt/ReviewInspOrder?id=' + this.formData.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
        text = '审核';
      } else if (type === 'uncheck') {
        url = '/api/QualityMgmt/UnReviewInspOrder?id=' + this.formData.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
        text = '撤审';
      } else {
        return;
      }
      const doc = this;
      uni.showModal({
        title: doc.$t('Notice.Modal_Title'),
        content: '确定' + text + '吗？',
        success(res) {
          if (!res.confirm) return;
          doc.$http.get(url).then(res2 => {
            if (doc.$isApiSuccess(res2)) {
              doc.type = 'success';
              doc.message = text + doc.$t('Notice.Success');
              if (doc.$refs.popup) doc.$refs.popup.open();
              doc.getDetail(doc.formData.InspOrderId);
              uni.$emit('refreshQualityList', doc.formData.InspOrderId);
            } else {
              doc.type = 'error';
              doc.message = doc.$errorMsg(doc.$getApiBody(res2));
              if (doc.$refs.popup) doc.$refs.popup.open();
            }
          });
        }
      });
    }
  },
};
</script>

<style scoped>
	.container {
		min-height: 100%;
	}

	.insp-section {
		padding: 10px 0;
		font-size: 15px;
	}

	.section-title {
		position: relative;
		font-size: 15px;
		padding-left: 12px;
		height: 20px;
		line-height: 20px;
		box-sizing: border-box;
		font-weight: bold;
	}

	.section-title:before {
		content: "";
		position: absolute;
		left: 0;
		top: 2px;
		width: 4px;
		height: 16px;
		border-radius: 2px;
		background-color: var(--color-theme1);
	}

	.section-content {
		margin-top: 10px;
		background: var(--back-gray);
		padding: 10px;
		/* background: #fff; */
		/* border-radius: 8px; */
		/* padding: 10px 12px; */
		/* box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06); */
	}

	.property-item {
		display: flex;
		align-items: center;
		margin-bottom: 8px;
	}

	.property-item:last-child {
		margin-bottom: 0;
	}

	.property-name {
		width: 110px;
		flex-shrink: 0;
		font-size: 13px;
		color: #606266;
	}

	.property-key-star {
		width: 14px;
		flex-shrink: 0;
		font-size: 16px;
		color: #dc3040;
		line-height: 18px;
		margin-right: 4px;
	}

	.insp-card {
		background: #fff;
		border-radius: 2px;
		overflow: hidden;
		padding: 10px;
		/* box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06); */
	}

	.insp-card+.insp-card {
		margin-top: 10px;
	}

	.insp-card-header {
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: center;
		/* padding: 10px 12px; */
		/* background: var(--back-gray); */
		/* border-bottom: 1px solid #eee; */
	}

	.insp-card-defectnum {
		position: absolute;
		width: 20px;
		height: 20px;
		background: var(--color-theme1);
		color: #fff;
		border-radius: 50%;
		text-align: center;
		line-height: 20px;
	}

	.insp-card-title {
		padding-left: 22px;
		flex: 1;
		font-size: 14px;
		color: #333;
		font-weight: bold;
	}

	.insp-card-flag {
		width: 14px;
		flex-shrink: 0;
		font-size: 16px;
		color: #dc3040;
		line-height: 18px;
		margin-right: 4px;
	}

	.insp-card-body {}

	.target-row {
		display: flex;
		align-items: center;
		/* margin: 10px 0;  */
	}

	.target-cell {
		flex: 1;
		font-size: 13px;
		color: #666;
		display: flex;
		align-items: center;
		justify-content: space-between;
		box-sizing: border-box;
	}

	.target-key {
		color: #666;
		flex-shrink: 0;
		font-weight: bold;
	}

	.target-val {
		color: #333;
		flex: 1;
		/* text-align: right; */
		margin-left: 8px;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.target-sep {
		width: 30px;
		text-align: center;
		color: #666;
		font-size: 16px;
		flex-shrink: 0;
	}

	.header-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		position: relative;
	}

	.value-result-row {
		font-size: 14px;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.value-label {
		font-size: 14px;
		color: #606266;
		width: 50px;
		flex-shrink: 0;
	}

	.result-toggle {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.result-radio-row {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.result-radio-label {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		color: #606266;
		background: #fff;
	}

	.result-radio-label.unqualified.active,
	.result-radio-label.qualified.active {
		font-weight: 500;
	}

	.result-radio-label.unqualified {
		border-color: var(--color-theme1);
		color: var(--color-theme1);
		/* background: rgba(204, 0, 0, 0.08); */
	}

	.result-radio-label.qualified {
		border-color: var(--color-green);
		color: var(--color-green);
		/* background: rgba(103, 194, 58, 0.08); */
	}

	.result-radio-row>>>.uni-radio-input {
		margin: 0 !important;
	}

	.toggle-item {
		border: 1px solid #dcdfe6;
		border-radius: 16px;
		padding: 6px 12px;
		font-size: 13px;
		color: #606266;
		background: #fff;
	}

	.toggle-item.unqualified.active {
		border-color: var(--color-theme1);
		color: var(--color-theme1);
		background: rgba(204, 0, 0, 0.08);
	}

	.toggle-item.qualified.active {
		border-color: var(--color-green);
		color: var(--color-green);
		background: rgba(103, 194, 58, 0.08);
	}

	>>>.unqualified .uni-radio-input-checked {
		border-color: var(--color-theme1) !important;
		background-color: var(--color-theme1) !important;
	}

	>>>.qualified .uni-radio-input-checked {
		border-color: var(--color-green) !important;
		background-color: var(--color-green) !important;
	}

	.toggle-item.unqualified.active,
	.toggle-item.qualified.active {
		font-weight: 500;
	}

	.value-input {
		flex: 1;
	}

	.defect-block {
		overflow: hidden;
		margin-top: 12px;
	}

	.defect-header {
		position: relative;
		display: flex;
		align-items: center;
		padding: 8px 10px;
		background: var(--back-gray);
		font-size: 16px;
		color: #333;
	}

	.defect-arrow {
		margin-right: 6px;
		display: inline-flex;
		align-items: center;
	}

	.defect-title {
		flex: 1;
		font-weight: bold;
	}

	.defect-count {
		color: #999;
		margin-right: 8px;
	}

	.defect-add {
		height: 24px;
		line-height: 24px;
		margin-left: 0px;
	}

	.defect-add i {
		font-size: 22px;
		color: #333;
		/* font-weight: bold; */
	}

	.defect-list {
		padding: 0 8px 8px 8px;
		background: var(--back-gray);
	}

	.defect-item {
		display: flex;
		align-items: center;
		position: relative;
		padding-left: 0;
	}

	.defect-item+.defect-item {
		margin-top: 8px;
	}

	.delete-item {
		position: static;
		transform: none;
		font-size: 18px;
		color: var(--color-theme1);
		width: 22px;
		height: 22px;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 6px;
	}

	.defect-name-underline {
		flex: 1;
		font-size: 14px;
		color: #333;
		text-decoration: underline;
		text-underline-offset: 6px;
		text-decoration-thickness: 1px;
		margin-right: 8px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		line-height: 30px;
	}

	.defect-qty {
		width: 80px;
		flex-shrink: 0;
	}

	.defect-empty {
		text-align: center;
		color: #999;
		font-size: 14px;
		margin-top: 10px;
		padding: 10px;
	}

	.state-item {
		position: relative;
		background-color: #fff;
		border-radius: var(--border-radius1);
		margin: auto;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff;
		width: auto;
		margin-left: 10px;
		padding: 0 8px;
	}

	/* //新建 */
	.state-item[state|="100"],
	.state-item-orange {
		background-color: var(--color-status-orange);
	}

	/* //等待 */
	.state-item[state|="200"] {
		background-color: var(--color-status-purple);
	}

	/* //执行 */
	.state-item[state|="210"],
	.state-item-green {
		background-color: var(--color-status-green);
	}

	/* //暂停 */
	.state-item[state|="220"] {
		background-color: var(--color-status-yellow);
	}

	/* //完成 */
	.state-item[state|="300"] {
		background-color: var(--color-status-blue);
	}

	/* //已关闭 */
	.top-state[state|="400"],
	.state-item-gray {
		background-color: var(--color-status-gray);
	}

	.state-item-red {
		background-color: var(--color-status-red);
	}

	.do-action-container {
		position: fixed;
		bottom: 0;
		height: 100px;
		width: 100%;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: var(--back-gray);
		/* 苹果手机距离底部的安全距离 */
		padding-bottom: env(safe-area-inset-bottom);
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
		border-radius: 2px;
		letter-spacing: 2px;
		margin: 0 10px;
		border-radius: 50%;
	}

	.do-action-btn[disabled|="1"] {
		/* opacity: 0.4; */
		background-color: #e4e4e4 !important;
		cursor: not-allowed;
	}

	.uni-forms-item {
		width: 50%;
		box-sizing: border-box;
	}

	.no-data-out {
		/* background-color: var(--back-gray); */
		padding: 10px 0;
	}

	.data-out {
		/* background-color: var(--back-gray); */
		width: 100%;
		position: relative;
		overflow: auto;
		clear: both;
		box-sizing: border-box;
		padding: 10px 0;
		/* margin-bottom: 10px; */
	}

	.content-title {
		position: relative;
		font-size: 15px;
		padding-left: 12px;
		height: 20px;
		line-height: 20px;
		box-sizing: border-box;
		font-weight: bold;
		/* border-bottom: 1px solid #eaeaea; */
		/* margin-bottom: 6px; */
	}

	.content-title:before {
		content: "";
		position: absolute;
		left: 0;
		top: 2px;
		width: 4px;
		height: 16px;
		border-radius: 2px;
		background-color: var(--color-theme1);
	}

	.icon-add {
		position: relative;
		right: 0px;
		top: 4px;
		font-size: 24px;
		font-weight: normal;
	}

	.swipe-action-container {
		/* background: var(--back-gray); */
		padding: 10px;
	}

	.item-container {
		position: relative;
		width: 100%;
		margin-bottom: 10px;
		font-size: 15px;
		background: #fff;
		/* padding: 0 0 10px 0; */
	}

	.table-out {
		background-color: #fff;
		border-radius: 2px;
		width: 100%;
		position: relative;
		overflow: auto;
		clear: both;
		box-sizing: border-box;
		height: calc(100% - 10px);
		margin-top: 10px;
	}

	.table-out .item-container:last-child {
		margin-bottom: 0px;
	}
</style>