<template>
	<view class="inventory-out" v-show="showValueIn" @click="close" @touchmove.prevent>
		<view class="inventory-container" :style="{ top: inventoryTop + 'px' }" @click.stop @touchmove.stop>
			<view class="tabs-container">
				<view class="tabs-item tabs-item-current">
					{{ step === 1 ? (isCreateFromWait ? '创建' : '新增') : '质检明细' }}
					<view class="swiperIcon"></view>
				</view>
			</view>

			<view class="list-container" :style="{ top: listTop + 'px', bottom: footerHeight + 'px' }" @touchmove.stop>
				<view v-if="step === 1" class="fa-step1">
					<uni-forms :modelValue="addForm" ref="step1Form" label-width="100px" label-align="right">
						<uni-forms-item label="检验单号" name="InspOrderNo">
							<uni-easyinput v-model="addForm.InspOrderNo" disabled />
						</uni-forms-item>
						<uni-forms-item label="检验日期" name="InspOrderDate">
							<uni-datetime-picker type="date" v-model="addForm.InspOrderDate" :disabled="isCreateFromWait" />
						</uni-forms-item>
						<uni-forms-item label="选择工单">
							<uni-easyinput class="input-readonly input-readonly-suffix" suffixIcon="search"
								@iconClick="openWorkOrderPop" v-model="addForm.WorkOrderNo" placeholder="请选择工单" disabled />
						</uni-forms-item>
						<uni-forms-item label="ERP工单号">
							<uni-easyinput v-model="addForm.ErpMfgOrderNo" disabled />
						</uni-forms-item>
						<uni-forms-item label="机台号">
							<uni-easyinput v-model="addForm.MachineNo" placeholder="机台号" />
						</uni-forms-item>
						<uni-forms-item label="技术员">
							<uni-data-select v-model="addForm.Technician" :localdata="TechnicianList"
								placeholder="请选择技术员" />
						</uni-forms-item>
						<uni-forms-item label="产品编码">
							<uni-easyinput v-model="addForm.InventoryCode" disabled />
						</uni-forms-item>
						<uni-forms-item label="产品名称">
							<uni-easyinput v-model="addForm.InventoryName" disabled />
						</uni-forms-item>
						<uni-forms-item label="检验类型">
							<uni-easyinput :modelValue="inspTypeDisplayText" disabled />
						</uni-forms-item>
						<uni-forms-item label="质检规程">
							<uni-easyinput class="input-readonly input-readonly-suffix" suffixIcon="search"
								@iconClick="openSipPop" :modelValue="sipDisplayName" placeholder="请选择质检规程" disabled />
						</uni-forms-item>
						<uni-forms-item label="工单数量">
							<uni-easyinput type="number" :modelValue="addForm.WorkOrderQty" disabled />
						</uni-forms-item>
						<uni-forms-item label="样本数量">
							<uni-easyinput type="number" v-model="addForm.Qty" placeholder="样本数量" />
						</uni-forms-item>
						<uni-forms-item label="批次">
							<uni-easyinput v-model="addForm.BatchNo" placeholder="批次 YYYYMMDD" />
						</uni-forms-item>
						<uni-forms-item label="送样员">
							<uni-easyinput class="input-readonly input-readonly-suffix" suffixIcon="search"
								@iconClick="openUserPop" v-model="addForm.GeneratedByName" placeholder="请选择送样员" disabled />
						</uni-forms-item>
						<uni-forms-item label="送样时间">
							<uni-datetime-picker type="datetime" v-model="addForm.GeneratedAt" />
						</uni-forms-item>
						<uni-forms-item label="备注">
							<uni-easyinput type="textarea" v-model="addForm.Memo" placeholder="备注" />
						</uni-forms-item>
					</uni-forms>
				</view>
				<view v-else class="fa-step2">
					<view class="fa-section-title">选择项目</view>
					<view v-if="remainingSipItems.length" class="fa-item-panel">
						<view class="fa-item-toolbar">
							<label class="fa-select-all" @tap.stop="toggleSelectAll">
								<checkbox :checked="isAllSelected" />
								<text>全选</text>
							</label>
							<text class="fa-select-count">已选 {{ selectedItemIds.length }}/{{ remainingSipItems.length }}</text>
						</view>
						<view class="fa-item-table-head">
							<text class="col-check"></text>
							<text class="col-head-main">项目信息</text>
						</view>
						<checkbox-group @change="onItemCheckChange">
							<label class="fa-item-row" v-for="item in remainingSipItems" :key="item.SipInspItemId">
								<view class="col-check">
									<checkbox :value="String(item.SipInspItemId)"
										:checked="selectedItemIds.indexOf(item.SipInspItemId) > -1" />
								</view>
								<view class="fa-item-main">
									<view class="fa-item-line1">
										<text class="col-name text-ellipsis">{{ item.InspItemName }}</text>
										<text v-if="!isRiskItem(item)" class="optional-insp-tag">（非必检）</text>
										<text class="col-type">{{ getValueTypeText(item.ValueType) }}</text>
									</view>
									<view v-if="isNumericType(item.ValueType)" class="fa-item-line2">
										<text class="limit-tag">标准 {{ formatItemLimit(item, 'NominalValue') || '--' }}</text>
										<text class="limit-tag">LSL {{ formatItemLimit(item, 'LslValue') || '--' }}</text>
										<text class="limit-tag">USL {{ formatItemLimit(item, 'UslValue') || '--' }}</text>
									</view>
								</view>
							</label>
						</checkbox-group>
					</view>
					<view v-else class="fa-empty">{{ allItemsStaged ? '已选择全部项目' : '暂无数据' }}</view>
					<view class="fa-section-title" style="margin-top:12px;">检测数量</view>
					<uni-easyinput type="number" v-model="batchQty" placeholder="检测数量" />
				</view>
			</view>

			<view class="button-out" :style="{ paddingBottom: (safeBottom + 16) + 'px' }" @click.stop @tap.stop>
				<template v-if="step === 1">
					<button class="mybutton fa-btn-primary" @click.stop="goStep2">下一步</button>
					<button v-if="showJudgeUnqualified" class="mybutton fa-btn-warn"
						@click.stop="judgeUnqualifiedFromWait">判定不合格</button>
					<button v-if="isCreateFromWait" class="mybutton fa-btn-danger"
						@click.stop="deleteFromWait">删除</button>
				</template>
				<template v-else>
					<button v-if="showContinueBtn" class="mybutton fa-btn-secondary" :loading="saving"
						@click.stop="stageCurrentBatch">继续</button>
					<button v-if="showSaveBtn" class="mybutton fa-btn-primary" :loading="saving"
						@click.stop="finishAndSave">保存</button>
				</template>
				<button class="mybutton fa-btn-cancel" @click.stop="step === 1 ? close() : (step = 1)">{{ step === 1 ? '取消' : '上一步' }}</button>
			</view>
		</view>

		<uni-popup ref="msgPopup" type="message">
			<uni-popup-message :type="msgType" :message="msgText"></uni-popup-message>
		</uni-popup>
		<work-order-pop :showValue2.sync="showWorkOrderPop" :AreaId="areaId" :IsSingle="true"
			:choosedDataList="choosedWorkOrderList" @chooseData="onWorkOrderChoose"></work-order-pop>
		<sip-pop :showValue2.sync="showSipPop" @chooseData="onSipChoose" :choosedDataList="choosedSipList"
			:InventoryId="addForm.InventoryId" :InspType="inspType" :SipType="STAGE_IPQC"></sip-pop>
		<user-pop :showValue2.sync="showUserPop" @chooseUser="onUserChoose" :choosedUserList="choosedUserList"
			:IsSingle="true" :zIndex="300"></user-pop>
	</view>
</template>

<script>
import WorkOrderPop from '@/components/WorkOrderPop.vue';
import SipPop from '@/components/SipPop.vue';
import UserPop from '@/components/userPop.vue';
import {
  defaultBatchNo,
  formatSipDisplayName,
  isPatrolType,
  isFirstArticleType
} from '@/common/js/qualityLabels.js';
import { getTechnicianOptions } from '@/common/js/dictionary.js';

const STAGE_IPQC = 2000;

export default {
  components: { WorkOrderPop, SipPop, UserPop },
  props: {
    areaId: { type: [String, Number], default: '' },
    inspType: { type: [String, Number], default: 1000 }
  },
  data() {
    return {
      STAGE_IPQC,
      step: 1,
      showValueIn: false,
      inventoryTop: 600,
      listTop: 50,
      footerHeight: 80,
      barHeight: 0,
      safeBottom: 0,
      isCreateFromWait: false,
      createOrderId: null,
      addForm: {},
      sipDetail: null,
      inspTypeList: [],
      stagedBatches: [],
      selectedItemIds: [],
      batchQty: 1,
      saving: false,
      showWorkOrderPop: false,
      showSipPop: false,
      showUserPop: false,
      choosedWorkOrderList: [],
      choosedSipList: [],
      choosedUserList: [],
      msgType: '',
      msgText: '',
      /** 技术员下拉：本区域 *_Technician 字典分类下的人名（value=DictionaryCode） */
      TechnicianList: []
    };
  },
  computed: {
    inspTypeDisplayText() {
      const t = this.inspType;
      const hit = (this.inspTypeList || []).find((a) => a.value == t);
      return (hit && hit.text) || '';
    },
    sipDisplayName() {
      if (!this.addForm.SipId && !this.addForm.SipName) return '';
      const sip = this.sipDetail || { SipName: this.addForm.SipName };
      return formatSipDisplayName(this.inspTypeDisplayText, sip) || this.addForm.SipName || '';
    },
    stagedItemIdSet() {
      const set = new Set();
      this.stagedBatches.forEach((b) => (b.itemIds || []).forEach((id) => set.add(id)));
      return set;
    },
    remainingSipItems() {
      return ((this.sipDetail && this.sipDetail.SipInspItem) || [])
        .slice()
        .sort((a, b) => (a.InspItemSn || 0) - (b.InspItemSn || 0))
        .filter((item) => !this.stagedItemIdSet.has(item.SipInspItemId));
    },
    allItemsStaged() {
      const total = ((this.sipDetail && this.sipDetail.SipInspItem) || []).length;
      return total > 0 && this.remainingSipItems.length === 0;
    },
    isSelectingAllRemaining() {
      return this.remainingSipItems.length > 0 && this.selectedItemIds.length === this.remainingSipItems.length;
    },
    isAllSelected() {
      return this.isSelectingAllRemaining;
    },
    showContinueBtn() {
      return this.remainingSipItems.length > 0 && !this.isSelectingAllRemaining;
    },
    showSaveBtn() {
      return this.allItemsStaged || this.isSelectingAllRemaining;
    },
    /** 仅首件检待检：与 Web 一致 */
    showJudgeUnqualified() {
      return this.isCreateFromWait && isFirstArticleType(this.inspType);
    }
  },
  watch: {
    // 父页面区域是异步加载的：区域确定后按该区域重新取技术员字典
    areaId() {
      this.loadTechnicianOptions();
    }
  },
  mounted() {
    this.loadInspTypeList();
    this.loadTechnicianOptions();
    uni.getSystemInfo({
      success: (res) => {
        this.safeBottom = (res.safeAreaInsets && res.safeAreaInsets.bottom) || 0;
        this.refreshFooterHeight();
      }
    });
  },
  methods: {
    refreshFooterHeight() {
      // 待检多按钮会换行，预留两行高度
      const rows = this.isCreateFromWait ? 2 : 1;
      this.footerHeight = 12 + 40 * rows + 8 * (rows - 1) + 16 + this.safeBottom + 8;
    },
    loadInspTypeList() {
      this.$http.post('/api/QualityMgmt/GetInspTypeList').then((res) => {
        if (this.$isApiSuccess(res)) {
          const result = this.$getApiData(res) || [];
          this.inspTypeList = result.map((a) => ({
            value: a.EnumValue,
            text: a.DisplayName
          }));
        }
      }).catch(() => {});
    },
    /** 技术员下拉：按本区域对应的 DictionaryIndexCode 去 Dictionary 表取人名，value 存 DictionaryCode */
    loadTechnicianOptions(area) {
      const info = area && (area.areaCode || area.areaName) ? area : { areaId: this.areaId };
      return getTechnicianOptions(info)
        .then((options) => { this.TechnicianList = options || []; })
        .catch(() => { this.TechnicianList = []; });
    },
    formatLimit(val) {
      return val === '' || val == null ? '--' : val;
    },
    isNumericType(val) {
      return val == 2000 || val == '2000';
    },
    isBooleanType(val) {
      return val == 1000 || val == '1000';
    },
    hasNumericLimit(val) {
      if (val === '' || val == null) return false;
      const n = typeof val === 'number' ? val : parseFloat(val);
      return !Number.isNaN(n);
    },
    toNumericLimit(val) {
      return typeof val === 'number' ? val : parseFloat(val);
    },
    /** 建单骨架：按 SIP 项 ValueDefault 预填检验值/结果（对齐 Web） */
    resolveDefaultInspValue(sipItem) {
      const def = sipItem.ValueDefault;
      const empty = def === '' || def == null;
      if (this.isBooleanType(sipItem.ValueType)) {
        if (empty) return { InspItemValue: '', InspResult: 0 };
        const ok = def === '1' || def === 1 || def === true || def === 'OK';
        const ng = def === '0' || def === 0 || def === false || def === 'NG';
        if (ok) return { InspItemValue: 'OK', InspResult: 1 };
        if (ng) return { InspItemValue: 'NG', InspResult: -1 };
        return { InspItemValue: '', InspResult: 0 };
      }
      if (this.isNumericType(sipItem.ValueType)) {
        if (empty) return { InspItemValue: '', InspResult: 0 };
        const val = typeof def === 'number' ? def : parseFloat(def);
        if (Number.isNaN(val)) return { InspItemValue: '', InspResult: 0 };
        let pass = true;
        if (this.hasNumericLimit(sipItem.LslValue) && val < this.toNumericLimit(sipItem.LslValue)) pass = false;
        if (this.hasNumericLimit(sipItem.UslValue) && val > this.toNumericLimit(sipItem.UslValue)) pass = false;
        return { InspItemValue: String(val), InspResult: pass ? 1 : -1 };
      }
      // 字符型：只预填值，结果仍需手选
      if (empty) return { InspItemValue: '', InspResult: 0 };
      return { InspItemValue: String(def), InspResult: 0 };
    },
    getValueTypeText(val) {
      if (val == 1000 || val == '1000') return '布尔';
      if (this.isNumericType(val)) return '数值';
      return '字符';
    },
    formatItemLimit(item, field) {
      if (!this.isNumericType(item.ValueType)) return '';
      const v = item[field];
      return v === '' || v == null ? '' : v;
    },
    toggleSelectAll() {
      if (this.isAllSelected) {
        this.selectedItemIds = [];
      } else {
        this.selectedItemIds = this.remainingSipItems.map((item) => item.SipInspItemId);
      }
    },
    toast(type, text) {
      this.msgType = type;
      this.msgText = text;
      if (this.$refs.msgPopup) this.$refs.msgPopup.open();
    },
    resetState() {
      this.step = 1;
      this.isCreateFromWait = false;
      this.createOrderId = null;
      this.sipDetail = null;
      this.stagedBatches = [];
      this.selectedItemIds = [];
      this.batchQty = 1;
      this.addForm = {};
    },
    showPanel() {
      this.showValueIn = true;
      const self = this;
      setTimeout(() => {
        self.inventoryTop = 120;
      }, 50);
    },
    openManual() {
      const addKey = isPatrolType(this.inspType) ? 'QCM.IPQCPatrolOrder.Add' : 'QCM.IPQCOrder.Add';
      if (this.DisabledBtn(addKey)) {
        uni.showToast({ title: '无新增权限', icon: 'none' });
        return;
      }
      this.resetState();
      this.isCreateFromWait = false;
      this.createOrderId = null;
      this.refreshFooterHeight();
      this.loadTechnicianOptions();
      const userId = uni.getStorageSync('UserId');
      const userName = uni.getStorageSync('UserName') || '';
      this.addForm = {
        InspOrderNo: '',
        InspOrderDate: this.$moment().format('YYYY-MM-DD'),
        SourceId: '',
        WorkOrderNo: '',
        WorkOrderQty: '',
        MachineNo: '',
        Technician: '',
        ErpMfgOrderNo: '',
        InventoryId: '',
        InventoryCode: '',
        InventoryName: '',
        SipId: null,
        SipName: '',
        Qty: 1,
        BatchNo: defaultBatchNo(this.$moment),
        Memo: '',
        GeneratedBy: userId,
        GeneratedByName: userName,
        GeneratedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss')
      };
      this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=1040').then((res) => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.addForm, 'InspOrderNo', this.$getApiData(res));
        }
      });
      this.autoSelectWorkOrder();
      this.showPanel();
    },
    /** 当前产线下仅一条工单时，打开新建即回填，无需再点开选择弹框 */
    autoSelectWorkOrder() {
      if (this.isCreateFromWait) return;
      const sortFilter = {
        SortConditions: [{ FieldName: 'WorkOrderId', Operator: 'ASC' }],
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
      this.$http.post('/api/OrderMgmt/GetWorkOrderList', JSON.stringify(sortFilter)).then((res) => {
        if (!this.$isApiSuccess(res) || !this.showValueIn) return;
        const list = (this.$getApiData(res) || {}).Collection || [];
        if (list.length === 1) {
          this.onWorkOrderChoose(list);
        }
      }).catch(() => {});
    },
    openFromWait(row) {
      this.resetState();
      this.isCreateFromWait = true;
      this.refreshFooterHeight();
      this.loadTechnicianOptions();
      this.createOrderId = row.InspOrderId;
      uni.showLoading({ mask: true, title: '加载中' });
      const detailUrl = isPatrolType(this.inspType)
        ? '/api/QualityMgmt/GetPatrolInspOrderById?id='
        : '/api/QualityMgmt/GetFirstArticleInspOrderById?id=';
      this.$http.get(detailUrl + row.InspOrderId).then((res) => {
        uni.hideLoading();
        if (!this.$isApiSuccess(res)) {
          this.toast('error', (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '加载失败');
          return;
        }
        const data = this.$getApiData(res) || {};
        // 待检单上带了区域：用单据区域刷新技术员下拉（区域不同技术员字典不同）
        if (data.AreaCode || data.AreaName) {
          this.loadTechnicianOptions({ areaCode: data.AreaCode || '', areaName: data.AreaName || '' });
        }
        this.addForm = {
          InspOrderId: data.InspOrderId,
          InspOrderNo: data.InspOrderNo,
          InspOrderDate: data.InspOrderDate ? this.$moment(data.InspOrderDate).format('YYYY-MM-DD') : this.$moment().format('YYYY-MM-DD'),
          SourceId: data.SourceId || '',
          WorkOrderNo: data.SourceOrderNo || '',
          WorkOrderQty: data.WorkOrderQty || '',
          MachineNo: data.MachineNo || '',
          Technician: data.Technician || '',
          ErpMfgOrderNo: data.MfgOrderNo || '',
          InventoryId: data.InventoryId || '',
          InventoryCode: data.InventoryCode || '',
          InventoryName: data.InventoryName || '',
          SipId: data.SipId || null,
          SipName: data.SipName || '',
          Qty: data.Qty || 1,
          BatchNo: data.BatchNo || defaultBatchNo(this.$moment),
          Memo: data.Memo || '',
          GeneratedBy: data.GeneratedBy || uni.getStorageSync('UserId'),
          GeneratedByName: data.GeneratedByName || uni.getStorageSync('UserName') || '',
          GeneratedAt: data.GeneratedAt ? this.$moment(data.GeneratedAt).format('YYYY-MM-DD HH:mm:ss') : this.$moment().format('YYYY-MM-DD HH:mm:ss')
        };
        if (this.addForm.SipId) {
          this.loadSipDetail(this.addForm.SipId);
        } else if (this.addForm.InventoryId) {
          // 待检单常未带 SIP：与新建一样，仅一条时自动选中
          this.autoSelectSip();
        }
        if (this.addForm.SourceId && !this.addForm.MachineNo) {
          this.$http.get('/api/OrderMgmt/getWorkOrderById?id=' + this.addForm.SourceId).then((woRes) => {
            if (this.$isApiSuccess(woRes)) {
              const wo = this.$getApiData(woRes) || {};
              if (wo.WorkCenterCode) {
                this.$set(this.addForm, 'MachineNo', wo.WorkCenterCode);
              }
            }
          }).catch(() => {});
        }
        this.showPanel();
      }).catch(() => uni.hideLoading());
    },
    deleteFromWait() {
      if (!this.createOrderId) return;
      if (this.DisabledBtn('QCM.IPQCOrder.Delete')) {
        this.toast('error', '无删除权限');
        return;
      }
      const doc = this;
      uni.showModal({
        title: '提示',
        content: '确定删除该质检单吗？',
        success(res) {
          if (!res.confirm) return;
          doc.saving = true;
          doc.$http.get('/api/QualityMgmt/DeleteInspOrderById?id=' + doc.createOrderId).then((res2) => {
            doc.saving = false;
            if (doc.$isApiSuccess(res2)) {
              doc.toast('success', '删除成功');
              doc.$emit('success');
              doc.close();
            } else {
              doc.toast('error', (doc.$errorMsg && doc.$errorMsg(doc.$getApiBody(res2))) || '删除失败');
            }
          }).catch(() => { doc.saving = false; });
        }
      });
    },
    judgeUnqualifiedFromWait() {
      const orderId = this.createOrderId;
      if (!orderId) {
        this.toast('error', '质检单无效');
        return;
      }
      if (this.DisabledBtn('QCM.IPQCOrder.Judge')) {
        this.toast('error', '无判定权限');
        return;
      }
      const doc = this;
      const memo = (this.addForm && this.addForm.Memo) || '';
      uni.showModal({
        title: '判定不合格',
        content: '确定判定不合格吗？',
        success(res) {
          if (!res.confirm) return;
          doc.saving = true;
          uni.showLoading({ mask: true, title: '处理中' });
          const qs = 'id=' + orderId
            + '&userId=' + uni.getStorageSync('UserId')
            + '&memo=' + encodeURIComponent(memo);
          doc.$http.get('/api/QualityMgmt/JudgeUnQualified?' + qs).then((res2) => {
            doc.saving = false;
            uni.hideLoading();
            if (doc.$isApiSuccess(res2)) {
              doc.toast('success', '判定成功');
              doc.$emit('success');
              doc.close();
            } else {
              doc.toast('error', (doc.$errorMsg && doc.$errorMsg(doc.$getApiBody(res2))) || '判定失败');
            }
          }).catch(() => {
            doc.saving = false;
            uni.hideLoading();
            doc.toast('error', '判定失败');
          });
        }
      });
    },
    close() {
      this.inventoryTop = 600;
      const self = this;
      setTimeout(() => {
        self.showValueIn = false;
        self.resetState();
        self.refreshFooterHeight();
      }, 200);
    },
    openWorkOrderPop() {
      if (this.isCreateFromWait) return;
      this.choosedWorkOrderList = this.addForm.SourceId ? [{
        WorkOrderId: this.addForm.SourceId,
        WorkOrderNo: this.addForm.WorkOrderNo
      }] : [];
      this.showWorkOrderPop = true;
    },
    onWorkOrderChoose(list) {
      if (!list || !list.length) return;
      const row = list[0];
      this.$set(this.addForm, 'SourceId', row.WorkOrderId);
      this.$set(this.addForm, 'WorkOrderNo', row.WorkOrderNo || '');
      this.$set(this.addForm, 'WorkOrderQty', row.Qty);
      this.$set(this.addForm, 'MachineNo', row.WorkCenterCode || row.MachineNo || '');
      this.$set(this.addForm, 'ErpMfgOrderNo', row.MfgOrderNo || '');
      this.$set(this.addForm, 'InventoryId', row.ProductId);
      this.$set(this.addForm, 'InventoryCode', row.ProductCode || '');
      this.$set(this.addForm, 'InventoryName', row.ProductName || '');
      this.$set(this.addForm, 'SipId', null);
      this.$set(this.addForm, 'SipName', '');
      this.sipDetail = null;
      this.autoSelectSip();
    },
    openSipPop() {
      if (!this.addForm.InventoryId) {
        this.toast('error', '请先选择工单');
        return;
      }
      this.choosedSipList = this.addForm.SipId ? [{ SipId: this.addForm.SipId, SipName: this.addForm.SipName }] : [];
      this.showSipPop = true;
    },
    openUserPop() {
      this.choosedUserList = this.addForm.GeneratedBy ? [{
        UserId: this.addForm.GeneratedBy,
        UserName: this.addForm.GeneratedByName
      }] : [];
      this.showUserPop = true;
    },
    onUserChoose(list) {
      if (!list || !list.length) return;
      this.$set(this.addForm, 'GeneratedBy', list[0].UserId);
      this.$set(this.addForm, 'GeneratedByName', list[0].UserName || '');
      this.choosedUserList = list;
    },
    isRiskItem(item) {
      if (!item) return true;
      const v = item.IsKey != null ? item.IsKey : item._IsKey;
      return v === true || v === 1 || v === '1';
    },
    onSipChoose(list) {
      if (!list || !list.length) return;
      const row = list[0];
      this.$set(this.addForm, 'SipId', row.SipId);
      this.$set(this.addForm, 'SipName', row.SipName || row.Name);
      this.loadSipDetail(row.SipId);
    },
    loadSipDetail(sipId) {
      this.$http.get('/api/QualityMgmt/GetSipById?id=' + sipId).then((res) => {
        if (this.$isApiSuccess(res)) {
          this.sipDetail = this.$getApiData(res);
          if (this.sipDetail && (this.sipDetail.SampleSize != null || this.sipDetail.SamplingSize != null)) {
            this.$set(this.addForm, 'Qty', this.sipDetail.SampleSize != null ? this.sipDetail.SampleSize : this.sipDetail.SamplingSize);
          }
        }
      });
    },
    autoSelectSip() {
      if (!this.addForm.InventoryId) return;
      const sortFilter = {
        FilterConditions: [
          { FieldName: 'SipStatus', FieldValues: ['300'], Operator: 'Equals' },
          { FieldName: 'InventoryId', FieldValues: [this.addForm.InventoryId], Operator: 'Equals' },
          { FieldName: 'SipType', FieldValues: [STAGE_IPQC], Operator: 'Equals' },
          { FieldName: 'InspType', FieldValues: [this.inspType], Operator: 'Equals' }
        ],
        PageCondition: { PageSize: 20, PageIndex: 1 }
      };
      this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter)).then((res) => {
        if (this.$isApiSuccess(res)) {
          const data = (this.$getApiData(res) || {}).Collection || [];
          if (data.length === 1 && !this.addForm.SipId) {
            this.onSipChoose([data[0]]);
          }
        }
      });
    },
    validateStep1() {
      if (!this.addForm.InspOrderNo) {
        this.toast('error', '检验单号不能为空');
        return false;
      }
      if (!this.addForm.InspOrderDate) {
        this.toast('error', '请选择检验日期');
        return false;
      }
      if (!this.isCreateFromWait && !this.addForm.SourceId) {
        this.toast('error', '请选择工单');
        return false;
      }
      if (!this.addForm.InventoryId) {
        this.toast('error', '请选择产品');
        return false;
      }
      if (!this.addForm.SipId) {
        this.toast('error', '请选择质检规程');
        return false;
      }
      if (!this.addForm.Qty || Number(this.addForm.Qty) <= 0) {
        this.toast('error', '样本数量必须大于0');
        return false;
      }
      if (!this.sipDetail || !(this.sipDetail.SipInspItem || []).length) {
        this.toast('error', '质检规程无检测项目');
        return false;
      }
      return true;
    },
    goStep2() {
      if (!this.validateStep1()) return;
      this.stagedBatches = [];
      this.selectedItemIds = [];
      this.resetDefaultBatchQty();
      this.step = 2;
    },
    onItemCheckChange(e) {
      this.selectedItemIds = (e.detail.value || []).map((v) => parseInt(v, 10));
    },
    getDefaultBatchQty() {
      return Number(this.addForm.Qty) > 0 ? Number(this.addForm.Qty) : 1;
    },
    resetDefaultBatchQty() {
      this.batchQty = this.getDefaultBatchQty();
    },
    stageCurrentBatch() {
      if (!this.selectedItemIds.length) {
        this.toast('error', '请选择项目');
        return false;
      }
      const qty = Number(this.batchQty);
      if (!qty || qty < 1) {
        this.toast('error', '请填写检测数量');
        return false;
      }
      this.stagedBatches.push({
        itemIds: this.selectedItemIds.slice(),
        qty
      });
      this.selectedItemIds = [];
      this.resetDefaultBatchQty();
      return true;
    },
    buildDetailSkeleton() {
      const itemMap = {};
      ((this.sipDetail && this.sipDetail.SipInspItem) || []).forEach((item) => {
        itemMap[item.SipInspItemId] = item;
      });
      const details = [];
      this.stagedBatches.forEach((batch) => {
        (batch.itemIds || []).forEach((itemId) => {
          const sipItem = itemMap[itemId];
          if (!sipItem) return;
          const { InspItemValue, InspResult } = this.resolveDefaultInspValue(sipItem);
          for (let sn = 1; sn <= batch.qty; sn++) {
            details.push({
              InspSn: sn,
              InventorySn: String(sn),
              SipInspItemId: itemId,
              InspItemValue,
              InspResult,
              // 与 SIP/Web 一致：未配时默认必检
              IsKey: sipItem.IsKey == null
                ? true
                : (sipItem.IsKey === true || sipItem.IsKey === 1 || sipItem.IsKey === '1')
            });
          }
        });
      });
      return details;
    },
    /** 与 Web Order.vue 一致：按样品计合格数，非必检未检不拖累 */
    toInt(val) {
      const n = parseInt(val, 10);
      return Number.isNaN(n) ? 0 : n;
    },
    /**
     * 按样品 InspSn 统计合格件数：
     * - 任一项 NG(-1) → 该件不合格（含非必检已判 NG）
     * - 必检(IsKey)：必须全为 1
     * - 非必检未检(0)：忽略；已检须为 1
     * - 若该件全是非必检：至少有一项已检且已检全合格，才计 1 件
     */
    calcQualifiedQty(details) {
      const bySn = {};
      (details || []).forEach((d) => {
        const sn = d.InspSn;
        if (!bySn[sn]) bySn[sn] = [];
        bySn[sn].push(d);
      });
      return Object.values(bySn).filter((rows) => {
        if (!rows.length) return false;
        if (rows.some((d) => this.toInt(d.InspResult) === -1)) return false;
        const required = rows.filter((d) => this.isRiskItem(d));
        if (required.length) {
          return required.every((d) => this.toInt(d.InspResult) === 1);
        }
        const judged = rows.filter((d) => this.toInt(d.InspResult) !== 0);
        return judged.length > 0 && judged.every((d) => this.toInt(d.InspResult) === 1);
      }).length;
    },
    finishAndSave() {
      if (!this.allItemsStaged) {
        if (!this.stageCurrentBatch()) return;
      }
      const details = this.buildDetailSkeleton();
      if (!details.length) {
        this.toast('error', '请完成项目选择');
        return;
      }
      const maxQty = Math.max(...this.stagedBatches.map((b) => b.qty), 0) || this.getDefaultBatchQty();
      const payload = {
        InspOrderDate: this.addForm.InspOrderDate,
        InspOrderNo: this.addForm.InspOrderNo,
        SourceType: 'WorkOrder',
        SourceId: this.addForm.SourceId || 0,
        ControlPlanStage: STAGE_IPQC,
        InspType: Number(this.inspType) || 1000,
        InventoryId: this.addForm.InventoryId,
        BatchNo: this.addForm.BatchNo || '',
        SipId: this.addForm.SipId,
        Qty: maxQty,
        QualifiedQty: this.calcQualifiedQty(details),
        MachineNo: this.addForm.MachineNo || '',
        Technician: this.addForm.Technician || '',
        Memo: this.addForm.Memo || '',
        CreatedBy: uni.getStorageSync('UserId'),
        GeneratedBy: this.addForm.GeneratedBy || uni.getStorageSync('UserId'),
        CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
        GeneratedAt: this.addForm.GeneratedAt || this.$moment().format('YYYY-MM-DD HH:mm:ss'),
        InspOrderDetail: details
      };
      if (this.isCreateFromWait && this.createOrderId) {
        payload.InspOrderId = this.createOrderId;
      }
      const url = (this.isCreateFromWait && this.createOrderId)
        ? '/api/QualityMgmt/UpdateInspOrder'
        : '/api/QualityMgmt/CreateInspOrder';
      this.saving = true;
      this.$http.post(url, JSON.stringify(payload)).then((res) => {
        this.saving = false;
        if (this.$isApiSuccess(res)) {
          this.toast('success', '保存成功');
          this.$emit('success');
          this.close();
        } else {
          this.toast('error', (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '保存失败');
        }
      }).catch(() => {
        this.saving = false;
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

/* 嵌套的工单/SIP 弹层需盖过本弹框 */
.inventory-out ::v-deep .inventory-out,
.inventory-out /deep/ .inventory-out {
	z-index: 200 !important;
	top: 0 !important;
}

.fa-btn-primary {
	background-color: var(--color-theme1) !important;
	color: #fff !important;
}

.fa-btn-secondary {
	background-color: var(--color-status-orange) !important;
	color: #fff !important;
}

.fa-btn-cancel {
	background-color: #eceff3 !important;
	color: #333 !important;
}

.fa-btn-danger {
	background-color: var(--color-status-red, #f7514a) !important;
	color: #fff !important;
}

.fa-btn-warn {
	background-color: var(--color-status-orange, #e6a23c) !important;
	color: #fff !important;
}

.fa-section-title {
	font-size: 14px;
	font-weight: bold;
	color: #333;
	margin-bottom: 8px;
}

.fa-item-panel {
	border: 1px solid #e8ebef;
	border-radius: 8px;
	overflow: hidden;
}

.fa-item-toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 8px 10px;
	background: #f7f8fa;
	border-bottom: 1px solid #e8ebef;
}

.fa-select-all {
	display: flex;
	align-items: center;
	font-size: 14px;
	color: #333;
}

.fa-select-all checkbox {
	margin-right: 6px;
}

.fa-select-count {
	font-size: 12px;
	color: #999;
}

.fa-item-table-head,
.fa-item-row {
	display: flex;
	align-items: flex-start;
	padding: 8px 10px;
	box-sizing: border-box;
}

.fa-item-table-head {
	align-items: center;
	background: #fafafa;
	border-bottom: 1px solid #e8ebef;
	font-size: 12px;
	color: #666;
	font-weight: bold;
}

.fa-item-row {
	border-bottom: 1px solid #f0f0f0;
	font-size: 13px;
	color: #333;
}

.fa-item-row:last-child {
	border-bottom: none;
}

.col-check {
	width: 32px;
	flex-shrink: 0;
	display: flex;
	align-items: flex-start;
	justify-content: center;
	padding-top: 2px;
}

.col-head-main {
	flex: 1;
	min-width: 0;
}

.fa-item-main {
	flex: 1;
	min-width: 0;
}

.fa-item-line1 {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
}

.col-name {
	flex: 1;
	min-width: 0;
	font-size: 14px;
	font-weight: 500;
	color: #333;
}

.optional-insp-tag {
	flex-shrink: 0;
	font-size: 11px;
	color: #909399;
}

.col-type {
	flex-shrink: 0;
	font-size: 12px;
	color: #666;
	padding: 2px 8px;
	border-radius: 10px;
	background: #f0f2f5;
}

.fa-item-line2 {
	display: flex;
	flex-wrap: wrap;
	gap: 6px 10px;
	margin-top: 6px;
}

.limit-tag {
	font-size: 12px;
	color: #888;
	line-height: 18px;
}

.text-ellipsis {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.fa-empty {
	color: #999;
	font-size: 13px;
	padding: 12px 0;
}

.fa-step1,
.fa-step2 {
	padding-bottom: 10px;
}

/* 嵌套 WorkOrderPop / SipPop 需盖过本弹框 */
.inventory-out ::v-deep .inventory-out {
	z-index: 200 !important;
	top: 0 !important;
}
</style>
