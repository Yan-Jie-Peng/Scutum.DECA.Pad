<template>
	<view class="fqc-create-root">
	<view class="inventory-out" v-show="showValueIn" @click="close" @touchmove.prevent>
		<view class="inventory-container" :style="{ top: inventoryTop + 'px' }" @click.stop @touchmove.stop>
			<view class="tabs-container">
				<view class="tabs-item tabs-item-current">
					新增
					<view class="swiperIcon"></view>
				</view>
			</view>

			<view class="list-container" :style="{ top: listTop + 'px', bottom: footerHeight + 'px' }" @touchmove.stop>
				<uni-forms :modelValue="addForm" ref="step1Form" label-width="100px" label-align="right">
					<uni-forms-item label="单据号">
						<uni-easyinput v-model="addForm.InspOrderNo" disabled />
					</uni-forms-item>
					<uni-forms-item label="单据日期">
						<uni-datetime-picker type="date" v-model="addForm.InspOrderDate" />
					</uni-forms-item>
					<uni-forms-item label="选择订单">
						<uni-easyinput class="input-readonly input-readonly-suffix" suffixIcon="search"
							@iconClick="openMfgOrderPop" v-model="addForm.ErpMfgOrderNo" placeholder="请选择订单" disabled />
					</uni-forms-item>
					<uni-forms-item label="产品编码">
						<uni-easyinput v-model="addForm.InventoryCode" disabled />
					</uni-forms-item>
					<uni-forms-item label="产品名称">
						<uni-easyinput v-model="addForm.InventoryName" disabled />
					</uni-forms-item>
					<uni-forms-item label="ERP剩余量">
						<uni-easyinput :modelValue="erpRemainDisplay" disabled
							:class="{ 'erp-qty-error': erpQtyFailed }" />
					</uni-forms-item>
					<uni-forms-item label="批次">
						<uni-easyinput v-model="addForm.BatchNo" placeholder="批次" />
					</uni-forms-item>
					<uni-forms-item label="合格数量">
						<uni-easyinput type="number" v-model="addForm.FqcQualifiedQty" placeholder="合格数量" />
					</uni-forms-item>
					<uni-forms-item label="不合格数量">
						<uni-easyinput type="number" v-model="addForm.FqcUnqualifiedQty" placeholder="不合格数量" />
					</uni-forms-item>
					<uni-forms-item label="备注">
						<uni-easyinput type="textarea" v-model="addForm.Memo" placeholder="备注" />
					</uni-forms-item>
				</uni-forms>

				<view v-if="fqcAddUnqualifiedQty > 0" class="fqc-defect-block">
					<view class="fa-section-title">不良原因及数量</view>
					<view class="fqc-defect-toolbar">
						<button class="mini-btn" @click.stop="addDefectRow">添加</button>
					</view>
					<view v-for="(row, index) in fqcDefectRows" :key="'d-' + index" class="fqc-defect-row">
						<view class="fqc-defect-main" @click.stop="openDefectPick(index)">
							<text class="fqc-defect-label">{{ getDefectLabel(row.DefectId) || '请选择不良原因' }}</text>
						</view>
						<uni-easyinput class="fqc-defect-qty" type="number" v-model="row.Quantity" placeholder="数量" />
						<text class="fqc-defect-del" @click.stop="removeDefectRow(index)">删除</text>
					</view>
				</view>
			</view>

			<view class="button-out" :style="{ paddingBottom: (safeBottom + 16) + 'px' }">
				<button class="mybutton fa-btn-primary" :loading="saving" @click.stop="saveFqcOrder">确定</button>
				<button class="mybutton fa-btn-cancel" @click.stop="close">取消</button>
			</view>
		</view>

		<uni-popup ref="msgPopup" type="message">
			<uni-popup-message :type="msgType" :message="msgText"></uni-popup-message>
		</uni-popup>
		<mfg-order-pop :showValue2.sync="showMfgOrderPop" :AreaId="areaId" :IsSingle="true"
			:choosedDataList="choosedMfgOrderList" :filterList="mfgOrderFilterList"
			@chooseData="onMfgOrderChoose"></mfg-order-pop>
	</view>
		<view v-if="showDefectPicker" class="defect-picker-mask" @click.stop="closeDefectPicker" @touchmove.prevent>
			<view class="defect-picker-panel" @click.stop>
				<view class="defect-picker-title">选择不良原因</view>
				<view class="handle-container" style="margin-top:0">
					<view class="input-container" style="width:calc(100% - 30px)">
						<input type="text" class="input1" style="left: 10px;" placeholder="请输入不良原因"
							v-model="defectSearchKeyword" confirm-type="search" />
					</view>
					<i class="scutum-chaxuntiaojiankuang scutumfont icon2"></i>
				</view>
				<scroll-view scroll-y class="defect-picker-list">
					<view v-for="d in filteredDefectList" :key="d.DefectId"
						:class="['defect-picker-item', isDefectPicked(d) ? 'is-active' : '']"
						@click="pickDefect(d)">
						{{ formatDefectOption(d) }}
					</view>
					<view v-if="!filteredDefectList.length" class="defect-picker-empty">暂无数据</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
import MfgOrderPop from '@/components/MfgOrderPop.vue';
import {
  STAGE_FQC,
  INSP_TYPE_FULL,
  ORDER_TYPE_FQC_INSP,
  ORDER_TYPE_PROD_CPLT,
  formatDefectOption,
  buildFqcDefectPayload,
  validateFqcQtyAndDefects
} from '@/common/js/qualityLabels.js';

const SIP_STATUS_DESIGN = 100;
const SIP_STATUS_RELEASE = 300;
const INSP_LEVEL_GENERAL2 = 2000;

export default {
  components: { MfgOrderPop },
  props: {
    areaId: { type: [String, Number], default: '' }
  },
  data() {
    return {
      showValueIn: false,
      inventoryTop: 600,
      listTop: 50,
      footerHeight: 80,
      safeBottom: 0,
      addForm: {},
      fqcMfgOrderRow: null,
      fqcDefectRows: [],
      defectList: [],
      saving: false,
      erpQtyLoading: false,
      erpQtyFailed: false,
      showMfgOrderPop: false,
      choosedMfgOrderList: [],
      mfgOrderFilterList: [{ FieldName: 'MfgOrderStatus', FieldValues: [400], Operator: 'DoesNotEqual' }],
      showDefectPicker: false,
      defectPickIndex: -1,
      defectSearchKeyword: '',
      msgType: '',
      msgText: ''
    };
  },
  computed: {
    fqcAddUnqualifiedQty() {
      return Number(this.addForm.FqcUnqualifiedQty) || 0;
    },
    erpRemainDisplay() {
      if (this.erpQtyLoading) return '加载中';
      if (this.erpQtyFailed) return '数据获取失败';
      if (this.addForm.ErpQty === '' || this.addForm.ErpQty == null) return '';
      return this.addForm.ErpQty;
    },
    hasValidErpRemainQty() {
      const remain = this.addForm.ErpQty;
      return remain !== '' && remain != null && !Number.isNaN(Number(remain));
    },
    filteredDefectList() {
      const kw = String(this.defectSearchKeyword || '').trim().toLowerCase();
      const list = this.defectList || [];
      if (!kw) return list;
      return list.filter((d) => {
        const text = formatDefectOption(d).toLowerCase();
        const name = String(d.DefectName || '').toLowerCase();
        const cls = String(d.DefectClass || '').toLowerCase();
        return text.indexOf(kw) > -1 || name.indexOf(kw) > -1 || cls.indexOf(kw) > -1;
      });
    }
  },
  mounted() {
    uni.getSystemInfo({
      success: (res) => {
        this.safeBottom = (res.safeAreaInsets && res.safeAreaInsets.bottom) || 0;
        this.footerHeight = 12 + 40 + 16 + this.safeBottom + 8;
      }
    });
  },
  methods: {
    formatDefectOption,
    toast(type, text) {
      this.msgType = type;
      this.msgText = text;
      if (this.$refs.msgPopup) this.$refs.msgPopup.open();
    },
    getDefectLabel(defectId) {
      const item = (this.defectList || []).find((d) => d.DefectId == defectId);
      return item ? formatDefectOption(item) : '';
    },
    resetState() {
      this.fqcMfgOrderRow = null;
      this.fqcDefectRows = [];
      this.choosedMfgOrderList = [];
      this.showDefectPicker = false;
      this.defectPickIndex = -1;
      this.defectSearchKeyword = '';
      this.saving = false;
      this.erpQtyLoading = false;
      this.erpQtyFailed = false;
      this.addForm = {};
    },
    showPanel() {
      this.inventoryTop = 600;
      this.showValueIn = true;
      setTimeout(() => {
        this.inventoryTop = 80;
      }, 50);
    },
    openManual() {
      if (this.DisabledBtn('QCM.FQCOrder.Add')) {
        uni.showToast({ title: '无新增权限', icon: 'none' });
        return;
      }
      this.resetState();
      const userId = uni.getStorageSync('UserId');
      const userName = uni.getStorageSync('UserName') || '';
      this.addForm = {
        InspOrderNo: '',
        InspOrderDate: this.$moment().format('YYYY-MM-DD'),
        SourceId: '',
        ErpMfgOrderNo: '',
        InventoryId: '',
        InventoryCode: '',
        InventoryName: '',
        BatchNo: '',
        ErpQty: null,
        FqcQualifiedQty: '',
        FqcUnqualifiedQty: '',
        Memo: '',
        GeneratedBy: userId,
        GeneratedByName: userName,
        GeneratedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss')
      };
      this.loadDefectList();
      this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=' + ORDER_TYPE_FQC_INSP).then((res) => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.addForm, 'InspOrderNo', this.$getApiData(res));
        }
      });
      this.autoSelectMfgOrder();
      this.showPanel();
    },
    /** 当前产线下仅一条生产订单时，打开新建即回填，无需再点开选择弹框 */
    autoSelectMfgOrder() {
      const sortFilter = {
        SortConditions: [{ FieldName: 'MfgOrderId', Operator: 'ASC' }],
        FilterConditions: [],
        PageCondition: { PageSize: 2, PageIndex: 1 }
      };
      if (this.areaId) {
        sortFilter.FilterConditions.push({
          FieldName: 'AreaId',
          FieldValues: [this.areaId],
          Operator: 'Equals'
        });
      }
      this.$http.post('/api/OrderMgmt/getMfgOrderList', JSON.stringify(sortFilter)).then((res) => {
        if (!this.$isApiSuccess(res) || !this.showValueIn) return;
        const list = (this.$getApiData(res) || {}).Collection || [];
        if (list.length === 1) {
          this.onMfgOrderChoose(list);
        }
      }).catch(() => {});
    },
    close() {
      this.inventoryTop = 600;
      const self = this;
      setTimeout(() => {
        self.showValueIn = false;
        self.resetState();
      }, 200);
    },
    loadDefectList() {
      this.$http.post('/api/QualityMgmt/GetDefectList', JSON.stringify({})).then((res) => {
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res) || {};
          this.defectList = data.Collection || (Array.isArray(data) ? data : []);
        } else {
          this.defectList = [];
        }
      }).catch(() => {
        this.defectList = [];
      });
    },
    openMfgOrderPop() {
      this.choosedMfgOrderList = this.fqcMfgOrderRow && this.fqcMfgOrderRow.MfgOrderId
        ? [this.fqcMfgOrderRow]
        : [];
      this.showMfgOrderPop = true;
    },
    onMfgOrderChoose(list) {
      if (!list || !list.length) return;
      const row = list[0];
      this.fqcMfgOrderRow = row;
      this.$set(this.addForm, 'SourceId', row.MfgOrderId);
      this.$set(this.addForm, 'ErpMfgOrderNo', row.MfgOrderNo || '');
      this.$set(this.addForm, 'BatchNo', row.MfgOrderNo || '');
      this.$set(this.addForm, 'InventoryId', row.ProductId || row.InventoryId || '');
      this.$set(this.addForm, 'InventoryCode', row.ProductCode || row.InventoryCode || '');
      this.$set(this.addForm, 'InventoryName', row.ProductName || row.InventoryName || '');
      this.choosedMfgOrderList = list;
      this.loadErpRemainQty(row.MfgOrderNo || '');
    },
    addDefectRow() {
      this.fqcDefectRows.push({ DefectClass: null, DefectId: null, Quantity: null });
    },
    removeDefectRow(index) {
      this.fqcDefectRows.splice(index, 1);
    },
    applyDefectToRow(index, d) {
      if (index < 0 || !this.fqcDefectRows[index] || !d) return;
      this.$set(this.fqcDefectRows[index], 'DefectId', d.DefectId);
      this.$set(this.fqcDefectRows[index], 'DefectClass', d.DefectClass || null);
    },
    isDefectPicked(d) {
      const row = this.fqcDefectRows[this.defectPickIndex];
      return !!(row && d && row.DefectId == d.DefectId);
    },
    closeDefectPicker() {
      this.showDefectPicker = false;
      this.defectPickIndex = -1;
      this.defectSearchKeyword = '';
    },
    openDefectPick(index) {
      this.defectPickIndex = index;
      this.defectSearchKeyword = '';
      this.showDefectPicker = true;
    },
    pickDefect(d) {
      this.applyDefectToRow(this.defectPickIndex, d);
      this.closeDefectPicker();
    },
    getFirstPublishedSamplingPlanNo() {
      const sortFilter = {
        FilterConditions: [
          { FieldName: 'SamplingPlanStatus', FieldValues: ['200'], Operator: 'Equals' }
        ],
        PageCondition: { PageIndex: 1, PageSize: 1 }
      };
      return this.$http.post('/api/QualityMgmt/GetSamplingPlanList', JSON.stringify(sortFilter)).then((res) => {
        if (!this.$isApiSuccess(res)) return Promise.reject(new Error('暂无抽样方案'));
        const list = (this.$getApiData(res) || {}).Collection || [];
        if (!list.length) return Promise.reject(new Error('暂无抽样方案'));
        return list[0].SamplingPlanNo;
      });
    },
    resolveFqcSip(inventoryId, inventoryCode) {
      const sortFilter = {
        FilterConditions: [
          { FieldName: 'InventoryId', FieldValues: [inventoryId], Operator: 'Equals' },
          { FieldName: 'SipType', FieldValues: [STAGE_FQC], Operator: 'Equals' },
          { FieldName: 'InspType', FieldValues: [INSP_TYPE_FULL], Operator: 'Equals' }
        ],
        SortConditions: [{ FieldName: 'SipId', Operator: 'DESC' }],
        PageCondition: { PageIndex: 1, PageSize: 50 }
      };
      return this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter)).then((res) => {
        if (!this.$isApiSuccess(res)) {
          return Promise.reject(new Error((this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '获取SIP失败'));
        }
        const list = (this.$getApiData(res) || {}).Collection || [];
        let sip = list.find((s) => Number(s.SipStatus) === SIP_STATUS_RELEASE);
        if (sip) return sip.SipId;
        sip = list.find((s) => Number(s.SipStatus) === SIP_STATUS_DESIGN);
        if (sip) {
          return this.$http.get('/api/QualityMgmt/ReleaseSip?id=' + sip.SipId + '&userId=' + uni.getStorageSync('UserId')).then((releaseRes) => {
            if (!this.$isApiSuccess(releaseRes)) {
              return Promise.reject(new Error((this.$errorMsg && this.$errorMsg(this.$getApiBody(releaseRes))) || '发布SIP失败'));
            }
            return sip.SipId;
          });
        }
        return this.getFirstPublishedSamplingPlanNo().then((planNo) => {
          const createPayload = {
            SipType: STAGE_FQC,
            InspType: INSP_TYPE_FULL,
            InventoryId: inventoryId,
            SipName: (inventoryCode || '产品') + '-FQC',
            SipVersion: '1.0',
            SamplingPlanNo: planNo,
            InspLevel: INSP_LEVEL_GENERAL2,
            DesignedBy: uni.getStorageSync('UserId'),
            SampleSize: 0,
            SipInspItem: []
          };
          return this.$http.post('/api/QualityMgmt/CreateSip', JSON.stringify(createPayload)).then((createRes) => {
            if (!this.$isApiSuccess(createRes)) {
              return Promise.reject(new Error((this.$errorMsg && this.$errorMsg(this.$getApiBody(createRes))) || '创建SIP失败'));
            }
            const sipId = this.$getApiData(createRes);
            return this.$http.get('/api/QualityMgmt/ReleaseSip?id=' + sipId + '&userId=' + uni.getStorageSync('UserId')).then((releaseRes) => {
              if (!this.$isApiSuccess(releaseRes)) {
                return Promise.reject(new Error((this.$errorMsg && this.$errorMsg(this.$getApiBody(releaseRes))) || '发布SIP失败'));
              }
              return sipId;
            });
          });
        });
      });
    },
    /** 按 ERP 工单号拉取剩余量 */
    loadErpRemainQty(erpMfgOrderNo) {
      const orderNo = (erpMfgOrderNo || '').trim();
      this.addForm.ErpQty = null;
      this.erpQtyFailed = false;
      if (!orderNo) return;
      this.erpQtyLoading = true;
      this.$http.post('/api/QualityMgmt/GetErpAvailableQty?mfgOrderNo=' + orderNo).then((res) => {
        if (this.$isApiSuccess(res)) {
          const qty = this.parseErpRemainQty(this.$getApiData(res));
          if (qty == null) {
            this.addForm.ErpQty = null;
            this.erpQtyFailed = true;
          } else {
            this.addForm.ErpQty = qty;
            this.erpQtyFailed = false;
          }
        } else {
          this.addForm.ErpQty = null;
          this.erpQtyFailed = true;
        }
      }).catch(() => {
        this.addForm.ErpQty = null;
        this.erpQtyFailed = true;
      }).finally(() => {
        this.erpQtyLoading = false;
      });
    },
    parseErpRemainQty(data) {
      if (data == null || data === '') return null;
      if (typeof data === 'number' && !Number.isNaN(data)) return data;
      if (typeof data === 'string' && data !== '' && !Number.isNaN(Number(data))) return Number(data);
      if (typeof data === 'object') {
        const v = data.RemainQty ?? data.ErpRemainQty ?? data.ErpQty ?? data.RemainingQty ?? data.Qty ?? data.AvailableQty;
        if (v != null && v !== '' && !Number.isNaN(Number(v))) return Number(v);
      }
      return null;
    },
    /** 合格数量不可超过 ERP 剩余量；获取失败时跳过校验 */
    validateQualifiedAgainstErpRemain(qualified) {
      if (this.erpQtyFailed || !this.hasValidErpRemainQty) return true;
      if (Number(qualified) > Number(this.addForm.ErpQty)) {
        this.toast('error', '合格数量不能大于ERP剩余量');
        return false;
      }
      return true;
    },
    saveFqcOrder() {
      if (this.saving) return;
      const qualified = Number(this.addForm.FqcQualifiedQty) || 0;
      const unqualified = Number(this.addForm.FqcUnqualifiedQty) || 0;
      const err = validateFqcQtyAndDefects(qualified, unqualified, this.fqcDefectRows);
      if (err) {
        this.toast('error', err);
        return;
      }
      if (this.erpQtyLoading) {
        this.toast('error', '加载中');
        return;
      }
      if (!this.validateQualifiedAgainstErpRemain(qualified)) return;
      if (!this.fqcMfgOrderRow || !this.fqcMfgOrderRow.MfgOrderId) {
        this.toast('error', '请选择订单');
        return;
      }
      if (!this.addForm.InventoryId) {
        this.toast('error', '请选择产品');
        return;
      }
      const areaId = this.fqcMfgOrderRow.AreaId || (this.areaId ? Number(this.areaId) : 0);
      if (!areaId) {
        this.toast('error', '请选择区域');
        return;
      }
      this.saving = true;
      Promise.all([
        this.resolveFqcSip(this.addForm.InventoryId, this.addForm.InventoryCode),
        this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=' + ORDER_TYPE_PROD_CPLT).then((res) => {
          if (!this.$isApiSuccess(res)) {
            return Promise.reject(new Error((this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '获取完工单号失败'));
          }
          return this.$getApiData(res);
        })
      ]).then(([sipId, orderNo]) => {
        const prodCpltPayload = {
          MfgOrderId: this.fqcMfgOrderRow.MfgOrderId,
          ProductId: this.addForm.InventoryId,
          AreaId: areaId,
          StorageZoneId: null,
          OrderNo: orderNo,
          OrderDate: this.addForm.InspOrderDate || this.$moment().format('YYYY-MM-DD'),
          Qty: qualified,
          BatchNo: this.addForm.BatchNo || '',
          Memo: '',
          CreatedBy: uni.getStorageSync('UserId'),
          CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss')
        };
        return this.$http.post('/api/OrderMgmt/CreateProdCpltOrder', JSON.stringify(prodCpltPayload)).then((cpltRes) => {
          if (!this.$isApiSuccess(cpltRes)) {
            return Promise.reject(new Error((this.$errorMsg && this.$errorMsg(this.$getApiBody(cpltRes))) || '创建完工单失败'));
          }
          const prodCpltOrderId = this.$getApiData(cpltRes);
          if (!prodCpltOrderId) return Promise.reject(new Error('保存失败'));
          const inspPayload = {
            InspOrderDate: this.addForm.InspOrderDate,
            InspOrderNo: this.addForm.InspOrderNo,
            SourceType: 'ProdCpltOrder',
            SourceId: prodCpltOrderId,
            ControlPlanStage: STAGE_FQC,
            InspType: INSP_TYPE_FULL,
            InventoryId: this.addForm.InventoryId,
            BatchNo: this.addForm.BatchNo || '',
            SipId: sipId,
            Qty: qualified + unqualified,
            QualifiedQty: qualified,
            Memo: this.addForm.Memo || '',
            CreatedBy: uni.getStorageSync('UserId'),
            CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
            GeneratedBy: this.addForm.GeneratedBy || uni.getStorageSync('UserId'),
            GeneratedAt: this.addForm.GeneratedAt || this.$moment().format('YYYY-MM-DD HH:mm:ss'),
            InspOrderDetail: [],
            InspOrderDefectDetail: buildFqcDefectPayload(this.fqcDefectRows)
          };
          return this.$http.post('/api/QualityMgmt/CreateInspOrder', JSON.stringify(inspPayload));
        });
      }).then((inspRes) => {
        this.saving = false;
        if (this.$isApiSuccess(inspRes)) {
          this.toast('success', '保存成功');
          this.$emit('success');
          this.close();
        } else {
          this.toast('error', (this.$errorMsg && this.$errorMsg(this.$getApiBody(inspRes))) || '保存失败');
        }
      }).catch((e) => {
        this.saving = false;
        this.toast('error', (e && e.message) || '保存失败');
      });
    }
  }
};
</script>

<style scoped>
.inventory-out {
	position: fixed;
	top: 0;
	bottom: 0;
	left: 0;
	right: 0;
	background-color: rgba(0, 0, 0, 0.4);
	z-index: 100;
}

.inventory-container {
	position: absolute;
	width: 100%;
	bottom: 0;
	left: 0;
	background-color: #ffffff;
	border-top-left-radius: 10px;
	border-top-right-radius: 10px;
	transition: all ease-out 0.3s;
	z-index: 101;
}

.tabs-container {
	position: relative;
	width: 85%;
	height: 40px;
	margin: auto;
	display: flex;
	background-color: #ffffff;
	margin-bottom: 10px;
}

.tabs-item {
	width: 100%;
	height: 100%;
	text-align: center;
	line-height: 40px;
	color: #333333;
	font-size: 14px;
}

.tabs-item-current {
	color: #000000;
	font-weight: bold;
	font-size: 16px;
}

.swiperIcon {
	height: 4px;
	width: 16px;
	z-index: 1;
	margin: auto;
	background-color: #dc3040;
	border-radius: 2px;
}

.list-container {
	position: absolute;
	left: 0;
	width: 100%;
	overflow: auto;
	padding: 0 12px;
	box-sizing: border-box;
	-webkit-overflow-scrolling: touch;
}

.button-out {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	width: 100%;
	background-color: #ffffff;
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	padding: 12px 16px 16px;
	box-sizing: border-box;
	border-top: 1px solid #e9e8e8;
	z-index: 2;
}

.button-out .mybutton {
	flex: 1;
	min-width: 40%;
	margin: 0;
	font-size: 14px;
	border-radius: 20px;
	height: 40px;
	line-height: 40px;
}

.button-out .mybutton:after {
	border: none;
}

.inventory-out ::v-deep .inventory-out,
.inventory-out /deep/ .inventory-out {
	z-index: 200 !important;
	top: 0 !important;
}

.fa-btn-primary {
	background-color: var(--color-theme1) !important;
	color: #fff !important;
}

.fa-btn-cancel {
	background-color: #f5f5f5 !important;
	color: #666 !important;
}

.erp-qty-error /deep/ .uni-easyinput__content-input {
	color: #f56c6c;
	-webkit-text-fill-color: #f56c6c;
}

.fa-section-title {
	font-size: 14px;
	font-weight: 600;
	color: #333;
	margin: 8px 0;
}

.fqc-defect-block {
	padding: 0 4px 12px;
}

.fqc-defect-toolbar {
	display: flex;
	justify-content: flex-end;
	margin-bottom: 8px;
}

.mini-btn {
	font-size: 13px;
	padding: 0 12px;
	height: 28px;
	line-height: 28px;
	margin: 0;
	background: #fff;
	border: 1px solid #dc3040;
	color: #dc3040;
	border-radius: 14px;
}

.mini-btn:after {
	border: none;
}

.fqc-defect-row {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 8px;
}

.fqc-defect-main {
	flex: 1;
	min-width: 0;
	padding: 8px 10px;
	border: 1px solid #e5e5e5;
	border-radius: 4px;
	background: #fafafa;
}

.fqc-defect-label {
	font-size: 13px;
	color: #333;
}

.fqc-defect-qty {
	width: 90px;
	flex-shrink: 0;
}

.fqc-defect-del {
	color: #dc3040;
	font-size: 13px;
	padding: 0 4px;
}

.defect-picker-mask {
	position: fixed;
	left: 0;
	right: 0;
	top: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.45);
	z-index: 99999;
	display: flex;
	align-items: flex-end;
}

.defect-picker-panel {
	width: 100%;
	max-height: 70%;
	background: #fff;
	border-top-left-radius: 10px;
	border-top-right-radius: 10px;
	padding: 12px 0 calc(12px + env(safe-area-inset-bottom));
	box-sizing: border-box;
}

.defect-picker-title {
	text-align: center;
	font-weight: 600;
	font-size: 15px;
	padding-bottom: 8px;
}

.handle-container {
	position: relative;
	width: 100%;
	height: 30px;
	padding: 0 10px;
	box-sizing: border-box;
	margin-bottom: 8px;
}

.input-container {
	position: relative;
	width: calc(100% - 60px);
	height: 100%;
	border-radius: 5px;
	box-sizing: border-box;
	background-color: #ededed;
}

.icon2 {
	font-size: 19px;
	position: absolute;
	top: 0;
	right: 10px;
	color: #333;
	height: 30px;
	line-height: 30px;
}

.input1 {
	position: absolute;
	left: 44px;
	right: 10px;
	height: 100%;
	padding: 0 5px 2px 0;
	box-sizing: border-box;
	top: 0;
	font-size: 13px;
	line-height: 26px;
}

.defect-picker-list {
	max-height: 42vh;
}

.defect-picker-item {
	padding: 12px 16px;
	border-bottom: 1px solid #f0f0f0;
	font-size: 14px;
}

.defect-picker-item.is-active {
	color: #dc3040;
	background: rgba(220, 48, 64, 0.06);
}

.defect-picker-empty {
	text-align: center;
	color: #999;
	padding: 24px;
}
</style>
