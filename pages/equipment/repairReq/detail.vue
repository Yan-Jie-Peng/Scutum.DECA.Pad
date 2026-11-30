<template>
	<view :class="['container', 'form-container', 'form-container-has-btn', 'eq-form-page', { 'eq-form-page--create': isCreateMode }]">
		<uni-forms :modelValue="formData" label-width="100px" label-align="right">
			<view style="display:flex;flex-wrap:wrap;">
				<view class="form-field-col">
					<uni-forms-item required label="登记单号">
						<uni-easyinput v-model="formData.EqRepairReqNO" placeholder="请输入登记单号" :disabled="!canEdit" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="设备分类">
						<eq-class-picker v-model="formData.EqClassId" :classList="classList"
							:disabled="!canEdit" @change="onClassChange" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="设备">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openEqPop" :modelValue="eqDisplay" placeholder="请选择设备" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="故障缺陷">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openFailPop" :modelValue="formData.EqFailureName" placeholder="请选择" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col form-field-col--full">
					<uni-forms-item label="故障描述">
						<uni-easyinput type="textarea" v-model="formData.EqFailureDesc" placeholder="请输入故障描述" :disabled="!canEdit" />
					</uni-forms-item>
				</view>
				<view class="form-field-col form-field-col--full">
					<uni-forms-item label="备注">
						<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注" :disabled="!canEdit" />
					</uni-forms-item>
				</view>
			</view>
		</uni-forms>

		<view class="section-block" v-if="canEditImage || (formData.Attachment && formData.Attachment.length)">
			<view class="content-title">图样资料</view>
			<eq-attachment-list
				v-model="formData.Attachment"
				:disabled="!canEditImage"
				source-type="EqRepairReq"
				:source-id="formData.EqRepairReqId || 0"
			/>
		</view>

		<view v-if="canSave && isCreateMode" class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button class="mybutton" :loading="saving" @click="save">提交</button>
		</view>
		<view class="do-action-container" v-else-if="showActions">
			<view v-if="canSave && !isCreateMode" class="do-action-btn is-green" @click="save">保存</view>
			<view v-if="canApprove" class="do-action-btn is-blue" @click="doAudit('approve')">审核</view>
			<view v-if="canUnApprove" class="do-action-btn is-orange" @click="doAudit('unapprove')">撤审</view>
			<view v-if="canDelete" class="do-action-btn is-red" @click="deleteOrder">删除</view>
			<view v-if="canStartRepair" class="do-action-btn is-blue do-action-btn--multiline" @click="openStartRepair">
				<text>发起</text>
				<text>维修</text>
			</view>
			<view v-if="canConfirm" class="do-action-btn is-orange do-action-btn--multiline" @click="openConfirm">
				<text>确认</text>
				<text>维修结果</text>
			</view>
			<view v-if="canViewOrder" class="do-action-btn is-gray do-action-btn--multiline" @click="viewRepairOrder">
				<text>查看</text>
				<text>维修单</text>
			</view>
		</view>

		<!-- 发起维修 -->
		<uni-popup ref="startRepairPopup" type="center" class="shift-popup-layer">
			<view class="shift-dialog">
				<view class="start-dialog-title">发起维修</view>
				<view class="shift-dialog-subtitle">{{ formData.EqName || formData.EqCode || '' }}</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>维修单号</view>
					<view class="shift-form-control">
						<uni-easyinput v-model="startRepairForm.EqRepairOrderNO" placeholder="请输入维修单号" />
					</view>
				</view>
				<view class="shift-form-row shift-form-row-top">
					<view class="shift-form-label"><text class="is-required">*</text>故障改善对策</view>
					<view class="shift-form-control">
						<uni-easyinput type="textarea" v-model="startRepairForm.Solution" placeholder="请输入故障改善对策" />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label">备注</view>
					<view class="shift-form-control">
						<uni-easyinput v-model="startRepairForm.Memo" placeholder="请输入备注" />
					</view>
				</view>
				<view class="shift-dialog-actions">
					<view class="shift-dialog-btn shift-dialog-btn-cancel" @click="closeStartRepair">取消</view>
					<view class="shift-dialog-btn shift-dialog-btn-confirm" @click="submitStartRepair">确定</view>
				</view>
			</view>
		</uni-popup>

		<!-- 确认维修结果 -->
		<uni-popup ref="confirmPopup" type="center" class="shift-popup-layer">
			<view class="shift-dialog">
				<view class="start-dialog-title">确认维修结果</view>
				<view v-if="confirmLoading" class="shift-dialog-loading">加载中...</view>
				<template v-else-if="orderForm.EqRepairOrderId">
					<view class="shift-form-row">
						<view class="shift-form-label">维修单号</view>
						<view class="shift-form-control">
							<uni-easyinput :modelValue="orderForm.EqRepairOrderNO" disabled />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label">设备</view>
						<view class="shift-form-control">
							<uni-easyinput :modelValue="orderForm.EqName || formData.EqName || ''" disabled />
						</view>
					</view>
					<view class="shift-form-row shift-form-row-top">
						<view class="shift-form-label">故障改善对策</view>
						<view class="shift-form-control">
							<uni-easyinput type="textarea" :modelValue="orderForm.Solution" disabled />
						</view>
					</view>
					<view class="shift-form-row shift-form-row-top">
						<view class="shift-form-label">维修描述</view>
						<view class="shift-form-control">
							<uni-easyinput type="textarea" :modelValue="orderForm.RootCause" disabled />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label"><text class="is-required">*</text>维修结果</view>
						<view class="shift-form-control">
							<radio-group class="shift-radio-row" @change="onRepairResultChange">
								<label class="shift-radio-label">
									<radio value="1" :checked="confirmRepairResult === true" color="#007aff" />
									<text>维修成功</text>
								</label>
								<label class="shift-radio-label">
									<radio value="0" :checked="confirmRepairResult === false" color="#007aff" />
									<text>维修失败</text>
								</label>
							</radio-group>
						</view>
					</view>
					<view class="shift-dialog-actions">
						<view class="shift-dialog-btn shift-dialog-btn-cancel" @click="closeConfirm">取消</view>
						<view class="shift-dialog-btn shift-dialog-btn-confirm" @click="submitConfirm">确定</view>
					</view>
				</template>
				<view v-else class="shift-dialog-loading">未找到关联维修单</view>
			</view>
		</uni-popup>

		<!-- 查看维修单（只读） -->
		<uni-popup ref="viewOrderPopup" type="center" class="shift-popup-layer">
			<view class="shift-dialog shift-dialog--scroll">
				<view class="start-dialog-title">维修单</view>
				<view v-if="viewOrderLoading" class="shift-dialog-loading">加载中...</view>
				<scroll-view v-else-if="viewOrderForm.EqRepairOrderId" scroll-y class="shift-dialog-scroll">
					<view class="shift-form-row">
						<view class="shift-form-label">维修单据号</view>
						<view class="shift-form-control">
							<uni-easyinput :modelValue="viewOrderForm.EqRepairOrderNO" disabled />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label">状态</view>
						<view class="shift-form-control">
							<uni-easyinput :modelValue="viewOrderStatusText" disabled />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label">设备</view>
						<view class="shift-form-control">
							<uni-easyinput :modelValue="viewOrderForm.EqName || formData.EqName || ''" disabled />
						</view>
					</view>
					<view v-if="viewOrderForm.AssignToName || viewOrderForm.AssignTo" class="shift-form-row">
						<view class="shift-form-label">维修人</view>
						<view class="shift-form-control">
							<uni-easyinput :modelValue="viewOrderForm.AssignToName" disabled />
						</view>
					</view>
					<view class="shift-form-row shift-form-row-top">
						<view class="shift-form-label">故障改善对策</view>
						<view class="shift-form-control">
							<uni-easyinput type="textarea" :modelValue="viewOrderForm.Solution" disabled />
						</view>
					</view>
					<view class="shift-form-row shift-form-row-top">
						<view class="shift-form-label">维修描述</view>
						<view class="shift-form-control">
							<uni-easyinput type="textarea" :modelValue="viewOrderForm.RootCause" disabled />
						</view>
					</view>
					<view v-if="viewOrderForm.RepairResult === true || viewOrderForm.RepairResult === false" class="shift-form-row">
						<view class="shift-form-label">维修结果</view>
						<view class="shift-form-control">
							<radio-group class="shift-radio-row">
								<label class="shift-radio-label">
									<radio value="true" :checked="viewOrderForm.RepairResult === true" disabled color="#007aff" />
									<text>维修成功</text>
								</label>
								<label class="shift-radio-label">
									<radio value="false" :checked="viewOrderForm.RepairResult === false" disabled color="#007aff" />
									<text>维修失败</text>
								</label>
							</radio-group>
						</view>
					</view>
					<view v-if="viewOrderForm.Memo" class="shift-form-row">
						<view class="shift-form-label">备注</view>
						<view class="shift-form-control">
							<uni-easyinput :modelValue="viewOrderForm.Memo" disabled />
						</view>
					</view>
				</scroll-view>
				<view v-else class="shift-dialog-loading">未找到关联维修单</view>
				<view class="shift-dialog-actions">
					<view class="shift-dialog-btn shift-dialog-btn-confirm" @click="closeViewOrder">关闭</view>
				</view>
			</view>
		</uni-popup>

		<equipment-pop :IsSingle="true" :showValue2.sync="showEqPop" :EqClassId="formData.EqClassId"
			:DeptId="filterDeptId" :choosedEquipmentList="choosedEquipmentList" @chooseEquipment="onEqChoose" />
		<eq-failure-pop ref="failPop" :eqClassId="formData.EqClassId" @choose="onFailChoose" />

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import EquipmentPop from '@/components/EquipmentPop.vue'
import EqFailurePop from '@/components/EqFailurePop.vue'
import EqClassPicker from '@/components/EqClassPicker.vue'
import EqAttachmentList from '@/components/EqAttachmentList.vue'
import moment from '@/common/js/moment.js'
import { REPAIR_ORDER_STATUS_LIST, statusLabelOf } from '@/common/js/eqListHelper.js'
import { prepareEqAttachments } from '@/common/js/eqAttachment.js'

export default {
  components: { EquipmentPop, EqFailurePop, EqClassPicker, EqAttachmentList },
  data() {
    return {
      type: '',
      message: '',
      formData: {},
      saving: false,
      actionLoading: false,
      classList: [],
      showEqPop: false,
      filterDeptId: '',
      choosedEquipmentList: [],
      startRepairForm: {
        EqRepairOrderNO: '',
        Solution: '',
        Memo: '',
      },
      orderForm: {},
      confirmLoading: false,
      confirmRepairResult: null,
      viewOrderForm: {},
      viewOrderLoading: false,
    }
  },
  computed: {
    viewOrderStatusText() {
      return statusLabelOf(REPAIR_ORDER_STATUS_LIST, this.viewOrderForm.EqRepairOrderStatus)
    },
    isCreateMode() {
      return !this.formData.EqRepairReqId
    },
    /** 与列表投影一致：详情接口返回原始状态，需按关联维修单推 210/220/300 */
    reqStatus() {
      return this.projectReqStatus(
        this.formData.EqRepairReqStatus,
        this.formData.EqRepairOrder,
      )
    },
    canEdit() {
      return this.isCreateMode || this.reqStatus === '100'
    },
    canEditImage() {
      return this.canEdit
    },
    canSave() {
      if (!this.canEdit) return false
      if (this.isCreateMode) return !this.DisabledBtn('EQP.EqRepairReq.Add')
      return !this.DisabledBtn('EQP.EqRepairReq.Edit')
    },
    canApprove() {
      return !!this.formData.EqRepairReqId && this.reqStatus === '100'
        && !this.DisabledBtn('EQP.EqRepairReq.Audit')
    },
    canUnApprove() {
      return !!this.formData.EqRepairReqId && this.reqStatus === '200'
        && !this.DisabledBtn('EQP.EqRepairReq.UnAudit')
    },
    canDelete() {
      return !!this.formData.EqRepairReqId && this.reqStatus === '100'
        && !this.DisabledBtn('EQP.EqRepairReq.Delete')
    },
    canStartRepair() {
      return !!this.formData.EqRepairReqId && this.reqStatus === '200'
        && !this.DisabledBtn('EQP.EqRepairOrder.Add')
    },
    canConfirm() {
      return !!this.formData.EqRepairReqId && this.reqStatus === '220'
        && !this.DisabledBtn('EQP.EqRepairReq.Confirm')
    },
    canViewOrder() {
      const s = this.reqStatus
      return !!this.formData.EqRepairReqId && (s === '210' || s === '220' || s === '300')
    },
    showActions() {
      return !this.isCreateMode && (
        this.canSave || this.canApprove || this.canUnApprove || this.canDelete
        || this.canStartRepair || this.canConfirm || this.canViewOrder
      )
    },
    eqDisplay() {
      return `${this.formData.EqName || this.formData.EqCode || ''}`.trim()
    },
  },
  onLoad(option) {
    this.filterDeptId = option.deptId || ''
    this.loadClassList()
    if (option.mode === 'add' || !option.id) {
      uni.setNavigationBarTitle({ title: '故障登记' })
      this.initNew()
    } else {
      uni.setNavigationBarTitle({ title: '故障登记' })
      this.loadById(option.id)
    }
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    /**
     * 对齐 GetEqRepairReqList 投影：
     * 原始 200/300 + 有维修单 → 按维修单状态映射 210处理中 / 220待确认 / 300已结案
     */
    projectReqStatus(rawStatus, orders) {
      const s = String(rawStatus || '100')
      const list = Array.isArray(orders) ? orders : []
      if ((s === '200' || s === '300') && list.length) {
        const latest = [...list].sort((a, b) => (b.EqRepairOrderId || 0) - (a.EqRepairOrderId || 0))[0]
        const os = String(latest && latest.EqRepairOrderStatus)
        if (os === '100' || os === '150' || os === '200') return '210'
        if (os === '300') return '220'
        if (os === '400') return '300'
      }
      return s
    },
    loadRelatedOrders(reqId) {
      if (!reqId) return Promise.resolve([])
      const body = {
        sortConditions: [{ FieldName: 'EqRepairOrderId', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 20 },
        filterConditions: [
          { FieldName: 'EqRepairReqId', FieldValues: [reqId], Operator: 'Equals' },
        ],
      }
      return this.$http.post('/api/MaintMgmt/GetEqRepairOrderList', JSON.stringify(body)).then((res) => {
        if (!this.$isApiSuccess(res)) return []
        const data = this.$getApiData(res) || {}
        return Array.isArray(data) ? data : (data.Collection || [])
      }).catch(() => [])
    },
    loadClassList() {
      this.$http.post('/api/MaintMgmt/GetEqClassList', JSON.stringify({
        filterConditions: [],
        sortConditions: [],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const data = this.$getApiData(res) || {}
        this.classList = Array.isArray(data) ? data : (data.Collection || [])
      })
    },
    initNew() {
      this.formData = {
        EqRepairReqNO: '',
        EqClassId: '',
        EqClassName: '',
        EqId: '',
        EqCode: '',
        EqName: '',
        EqFailureId: '',
        EqFailureName: '',
        EqFailureDesc: '',
        Memo: '',
        EqRepairReqStatus: 100,
        Attachment: [],
      }
      this.choosedEquipmentList = []
      this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=1053').then((res) => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.formData, 'EqRepairReqNO', this.$getApiData(res) || res.data)
        }
      })
    },
    async resolveEqClass() {
      if (this.formData.EqClassId || !this.formData.EqId) return
      try {
        const res = await this.$http.post('/api/FactoryModel/GetEqById?id=' + this.formData.EqId)
        if (!this.$isApiSuccess(res)) return
        const eq = this.$getApiData(res) || res.data || {}
        if (eq.EqClassId) {
          this.$set(this.formData, 'EqClassId', eq.EqClassId)
          if (eq.EqClassName) this.$set(this.formData, 'EqClassName', eq.EqClassName)
          else {
            const hit = this.classList.find((c) => c.EqClassId == eq.EqClassId)
            if (hit) this.$set(this.formData, 'EqClassName', hit.EqClassName)
          }
        }
        if (eq.DeptId && !this.filterDeptId) this.filterDeptId = eq.DeptId
        if (!this.formData.EqCode && eq.EqCode) this.$set(this.formData, 'EqCode', eq.EqCode)
        if (!this.formData.EqName && eq.EqName) this.$set(this.formData, 'EqName', eq.EqName)
      } catch (e) { /* ignore */ }
    },
    loadById(id) {
      this.$http.get('/api/MaintMgmt/GetEqRepairReqById?id=' + id).then(async (res) => {
        if (this.$isApiSuccess(res)) {
          this.formData = this.$getApiData(res) || res.data || {}
          if (!Array.isArray(this.formData.Attachment)) {
            this.$set(this.formData, 'Attachment', [])
          }
          if (this.formData.EqId) {
            this.choosedEquipmentList = [{
              EqId: this.formData.EqId,
              EqCode: this.formData.EqCode,
              EqName: this.formData.EqName,
            }]
          }
          const orders = await this.loadRelatedOrders(id)
          this.$set(this.formData, 'EqRepairOrder', orders)
          await this.resolveEqClass()
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      })
    },
    latestOrderFromForm() {
      const orders = Array.isArray(this.formData.EqRepairOrder)
        ? this.formData.EqRepairOrder
        : (Array.isArray(this.formData.EqRepairOrders) ? this.formData.EqRepairOrders : [])
      if (orders.length) {
        return [...orders].sort((a, b) => (b.EqRepairOrderId || 0) - (a.EqRepairOrderId || 0))[0]
      }
      return null
    },
    resolveLatestOrderId() {
      const latest = this.latestOrderFromForm()
      if (latest && latest.EqRepairOrderId) {
        return Promise.resolve(latest.EqRepairOrderId)
      }
      return this.loadRelatedOrders(this.formData.EqRepairReqId).then((list) => {
        this.$set(this.formData, 'EqRepairOrder', list)
        return list.length ? list[0].EqRepairOrderId : null
      })
    },
    loadOrderById(orderId) {
      if (!orderId) return Promise.resolve(null)
      return this.$http.get('/api/MaintMgmt/GetEqRepairOrderById?id=' + orderId).then((res) => {
        if (!this.$isApiSuccess(res)) return null
        return this.$getApiData(res) || res.data || null
      }).catch(() => null)
    },
    onClassChange(val, name) {
      this.$set(this.formData, 'EqClassId', val || '')
      this.$set(this.formData, 'EqClassName', name || '')
      this.$set(this.formData, 'EqId', '')
      this.$set(this.formData, 'EqCode', '')
      this.$set(this.formData, 'EqName', '')
      this.$set(this.formData, 'EqFailureId', '')
      this.$set(this.formData, 'EqFailureName', '')
      this.choosedEquipmentList = []
    },
    openEqPop() {
      if (!this.canEdit) return
      if (!this.formData.EqClassId) {
        this.showMsg('error', '请先选择设备分类')
        return
      }
      this.showEqPop = true
    },
    openFailPop() {
      if (!this.canEdit) return
      if (!this.formData.EqClassId) {
        this.showMsg('error', '请先选择设备分类')
        return
      }
      this.$refs.failPop.open()
    },
    onEqChoose(list) {
      const row = (list && list[0]) || null
      if (!row) return
      this.$set(this.formData, 'EqId', row.EqId)
      this.$set(this.formData, 'EqCode', row.EqCode)
      this.$set(this.formData, 'EqName', row.EqName)
      if (row.DeptId) this.filterDeptId = row.DeptId
      this.choosedEquipmentList = [row]
    },
    onFailChoose(row) {
      this.$set(this.formData, 'EqFailureId', row.EqFailureId)
      this.$set(this.formData, 'EqFailureName', row.EqFailureName)
    },
    save() {
      if (!this.canSave) return
      if (!this.formData.EqRepairReqNO) return this.showMsg('error', '请输入登记单号')
      if (!this.formData.EqId) return this.showMsg('error', '请选择设备')
      if (!this.formData.EqFailureId) return this.showMsg('error', '请选择故障缺陷')
      if (this.saving) return
      const isCreate = !this.formData.EqRepairReqId
      const payload = {
        ...this.formData,
        CreatedBy: this.formData.CreatedBy || uni.getStorageSync('UserId'),
        CreatedAt: this.formData.CreatedAt || moment().format('YYYY-MM-DD HH:mm:ss'),
        Attachment: prepareEqAttachments(this.formData.Attachment, 'EqRepairReq', this.formData.EqRepairReqId || 0),
      }
      const url = isCreate ? '/api/MaintMgmt/CreateEqRepairReq' : '/api/MaintMgmt/UpdateEqRepairReq'
      this.saving = true
      this.$http.post(url, JSON.stringify(payload)).then((res) => {
        this.saving = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '保存成功')
          if (isCreate) {
            setTimeout(() => uni.navigateBack(), 800)
          } else {
            this.loadById(this.formData.EqRepairReqId)
          }
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      }).catch(() => { this.saving = false })
    },
    doAudit(type) {
      const map = { approve: 'ApproveEqRepairReq', unapprove: 'UnApproveEqRepairReq' }
      const tip = { approve: '确定审核？', unapprove: '确定撤审？' }
      const okMsg = { approve: '审核成功', unapprove: '撤审成功' }
      const id = this.formData.EqRepairReqId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: tip[type],
        success: (r) => {
          if (!r.confirm) return
          this.$http.post(`/api/MaintMgmt/${map[type]}?id=${id}&userId=${userId}`).then((res) => {
            if (this.$isApiSuccess(res)) {
              this.showMsg('success', okMsg[type])
              this.loadById(id)
            } else {
              this.showMsg('error', this.resMessage(res))
            }
          })
        },
      })
    },
    deleteOrder() {
      if (!this.canDelete) return
      const id = this.formData.EqRepairReqId
      uni.showModal({
        title: '提示',
        content: '确定删除该故障登记吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.get('/api/MaintMgmt/DeleteEqRepairReqById?id=' + id).then((res) => {
            if (this.$isApiSuccess(res)) {
              this.showMsg('success', '删除成功')
              setTimeout(() => uni.navigateBack(), 800)
            } else {
              this.showMsg('error', this.resMessage(res))
            }
          })
        },
      })
    },
    openStartRepair() {
      if (!this.canStartRepair) return
      this.startRepairForm = {
        EqRepairOrderNO: '',
        Solution: '',
        Memo: '',
      }
      this.$refs.startRepairPopup && this.$refs.startRepairPopup.open()
      this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=1054').then((res) => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.startRepairForm, 'EqRepairOrderNO', this.$getApiData(res) || res.data)
        }
      })
    },
    closeStartRepair() {
      this.$refs.startRepairPopup && this.$refs.startRepairPopup.close()
    },
    submitStartRepair() {
      if (this.actionLoading) return
      if (!this.startRepairForm.EqRepairOrderNO) return this.showMsg('error', '请输入维修单号')
      if (!this.startRepairForm.Solution) return this.showMsg('error', '请输入故障改善对策')
      const payload = {
        EqRepairOrderNO: this.startRepairForm.EqRepairOrderNO,
        Solution: this.startRepairForm.Solution,
        Memo: this.startRepairForm.Memo || '',
        CreatedBy: uni.getStorageSync('UserId'),
      }
      const reqId = this.formData.EqRepairReqId
      this.actionLoading = true
      this.$http.post(`/api/MaintMgmt/CreateEqRepairOrder?eqRepairReqId=${reqId}`, JSON.stringify(payload)).then((res) => {
        this.actionLoading = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '保存成功')
          this.closeStartRepair()
          this.loadById(reqId)
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      }).catch(() => { this.actionLoading = false })
    },
    openConfirm() {
      if (!this.canConfirm) return
      this.confirmRepairResult = null
      this.orderForm = {}
      this.confirmLoading = true
      this.$refs.confirmPopup && this.$refs.confirmPopup.open()
      this.resolveLatestOrderId().then((orderId) => {
        if (!orderId) {
          this.confirmLoading = false
          return
        }
        return this.loadOrderById(orderId).then((order) => {
          this.confirmLoading = false
          this.orderForm = order || {}
        })
      }).catch(() => { this.confirmLoading = false })
    },
    closeConfirm() {
      this.$refs.confirmPopup && this.$refs.confirmPopup.close()
    },
    onRepairResultChange(e) {
      const v = e.detail.value
      this.confirmRepairResult = v === '1'
    },
    submitConfirm() {
      if (this.confirmRepairResult !== true && this.confirmRepairResult !== false) {
        return this.showMsg('error', '请选择维修结果')
      }
      if (this.actionLoading) return
      const id = this.orderForm.EqRepairOrderId
      const userId = uni.getStorageSync('UserId')
      this.actionLoading = true
      this.$http.post(`/api/MaintMgmt/ConfirmEqRepairOrder?id=${id}&userId=${userId}&repairResult=${this.confirmRepairResult}`).then((res) => {
        this.actionLoading = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '操作成功')
          this.closeConfirm()
          this.loadById(this.formData.EqRepairReqId)
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      }).catch(() => { this.actionLoading = false })
    },
    viewRepairOrder() {
      if (!this.canViewOrder) return
      this.viewOrderForm = {}
      this.viewOrderLoading = true
      this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.open()
      this.resolveLatestOrderId().then((orderId) => {
        if (!orderId) {
          this.viewOrderLoading = false
          return
        }
        return this.loadOrderById(orderId).then((order) => {
          this.viewOrderLoading = false
          this.viewOrderForm = order || {}
        })
      }).catch(() => { this.viewOrderLoading = false })
    },
    closeViewOrder() {
      this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.close()
    },
  },
}
</script>

<style>
@import '@/common/css/eqFormPage.css';
@import '@/common/css/shiftDialog.css';
</style>