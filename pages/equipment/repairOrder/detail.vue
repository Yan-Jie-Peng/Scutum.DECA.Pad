<template>
	<view :class="['container', 'form-container', 'form-container-has-btn', 'eq-form-page', { 'eq-form-page--create': isCreateMode }]">
		<uni-forms :modelValue="formData" label-width="110px" label-align="right">
			<view style="display:flex;flex-wrap:wrap;">
				<view class="form-field-col">
					<uni-forms-item required label="维修单据号">
						<uni-easyinput v-model="formData.EqRepairOrderNO" placeholder="请输入维修单据号" :disabled="!canEditHeader" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="故障登记">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openReqPop" :modelValue="formData.EqRepairReqNO" placeholder="请选择故障登记" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item label="设备">
						<uni-easyinput :modelValue="eqDisplay" disabled />
					</uni-forms-item>
				</view>
				<view v-if="formData.AssignToName || formData.AssignTo" class="form-field-col">
					<uni-forms-item label="维修人">
						<uni-easyinput :modelValue="formData.AssignToName" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col form-field-col--full">
					<uni-forms-item required label="故障改善对策">
						<uni-easyinput type="textarea" v-model="formData.Solution" placeholder="请输入故障改善对策"
							:disabled="!canEditHeader" />
					</uni-forms-item>
				</view>
				<view v-if="formData.EqRepairOrderId" class="form-field-col form-field-col--full">
					<uni-forms-item label="维修描述">
						<uni-easyinput type="textarea" v-model="formData.RootCause" disabled />
					</uni-forms-item>
				</view>
				<view v-if="showRepairResult" class="form-field-col form-field-col--full">
					<uni-forms-item label="维修结果">
						<radio-group class="shift-radio-row repair-result-radio">
							<label class="shift-radio-label">
								<radio value="true" :checked="formData.RepairResult === true" disabled color="#007aff" />
								<text>维修成功</text>
							</label>
							<label class="shift-radio-label">
								<radio value="false" :checked="formData.RepairResult === false" disabled color="#007aff" />
								<text>维修失败</text>
							</label>
						</radio-group>
					</uni-forms-item>
				</view>
				<view class="form-field-col form-field-col--full">
					<uni-forms-item label="备注">
						<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注"
							:disabled="!canEditHeader" />
					</uni-forms-item>
				</view>
			</view>
		</uni-forms>

		<view class="section-block" v-if="canEditImage || (formData.Attachment && formData.Attachment.length)">
			<view class="content-title">图样资料</view>
			<eq-attachment-list
				v-model="formData.Attachment"
				:disabled="!canEditImage"
				source-type="EqRepairOrder"
				:source-id="formData.EqRepairOrderId || 0"
			/>
		</view>

		<view v-if="isCreateMode" class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button class="mybutton" :loading="saving" @click="save">提交</button>
		</view>
		<view class="do-action-container" v-else-if="showActions">
			<view v-if="canSave" class="do-action-btn is-green" @click="save">保存</view>
			<view v-if="canDelete" class="do-action-btn is-red" @click="deleteOrder">删除</view>
			<view v-if="canApprove" class="do-action-btn is-blue" @click="doAudit('approve')">审核</view>
			<view v-if="canUnApprove" class="do-action-btn is-orange" @click="doAudit('unapprove')">撤审</view>
			<view v-if="canStart" class="do-action-btn is-blue do-action-btn--multiline" @click="doStart">
				<text>开始</text>
				<text>维修</text>
			</view>
			<view v-if="canComplete" class="do-action-btn is-blue do-action-btn--multiline" @click="openComplete">
				<text>结束</text>
				<text>维修</text>
			</view>
			<view v-if="canConfirm" class="do-action-btn is-blue do-action-btn--multiline" @click="openConfirm">
				<text>确认</text>
				<text>维修结果</text>
			</view>
		</view>

		<repair-req-pop ref="reqPop" :selectedId="formData.EqRepairReqId" @choose="onReqChoose" />

		<!-- 结束维修 -->
		<uni-popup ref="completePop" type="center" class="shift-popup-layer">
			<view class="shift-dialog">
				<view class="start-dialog-title">结束维修</view>
				<view class="shift-dialog-subtitle">{{ formData.EqRepairOrderNO || '' }}</view>
				<view class="shift-form-row shift-form-row-top">
					<view class="shift-form-label">维修描述</view>
					<view class="shift-form-control">
						<uni-easyinput type="textarea" v-model="completeForm.RootCause" placeholder="请输入维修描述" />
					</view>
				</view>
				<view class="shift-dialog-actions">
					<view class="shift-dialog-btn shift-dialog-btn-cancel" @click="closeComplete">取消</view>
					<view class="shift-dialog-btn shift-dialog-btn-confirm" @click="submitComplete">确定</view>
				</view>
			</view>
		</uni-popup>

		<!-- 确认维修结果 -->
		<uni-popup ref="confirmPop" type="center" class="shift-popup-layer">
			<view class="shift-dialog">
				<view class="start-dialog-title">确认维修结果</view>
				<view class="shift-form-row">
					<view class="shift-form-label">维修单号</view>
					<view class="shift-form-control">
						<uni-easyinput :modelValue="confirmForm.EqRepairOrderNO" disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label">设备</view>
					<view class="shift-form-control">
						<uni-easyinput :modelValue="confirmForm.EqName || formData.EqName || ''" disabled />
					</view>
				</view>
				<view v-if="confirmForm.AssignToName" class="shift-form-row">
					<view class="shift-form-label">维修人</view>
					<view class="shift-form-control">
						<uni-easyinput :modelValue="confirmForm.AssignToName" disabled />
					</view>
				</view>
				<view class="shift-form-row shift-form-row-top">
					<view class="shift-form-label">故障改善对策</view>
					<view class="shift-form-control">
						<uni-easyinput type="textarea" :modelValue="confirmForm.Solution || formData.Solution" disabled />
					</view>
				</view>
				<view class="shift-form-row shift-form-row-top">
					<view class="shift-form-label">维修描述</view>
					<view class="shift-form-control">
						<uni-easyinput type="textarea" :modelValue="confirmForm.RootCause || formData.RootCause" disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>维修结果</view>
					<view class="shift-form-control">
						<radio-group class="shift-radio-row" @change="onConfirmRadioChange">
							<label class="shift-radio-label">
								<radio value="true" :checked="confirmForm.RepairResult === true" color="#007aff" />
								<text>维修成功</text>
							</label>
							<label class="shift-radio-label">
								<radio value="false" :checked="confirmForm.RepairResult === false" color="#007aff" />
								<text>维修失败</text>
							</label>
						</radio-group>
					</view>
				</view>
				<view class="shift-dialog-actions">
					<view class="shift-dialog-btn shift-dialog-btn-cancel" @click="closeConfirm">取消</view>
					<view class="shift-dialog-btn shift-dialog-btn-confirm" @click="submitConfirm">确定</view>
				</view>
			</view>
		</uni-popup>

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import RepairReqPop from '@/components/RepairReqPop.vue'
import EqAttachmentList from '@/components/EqAttachmentList.vue'
import moment from '@/common/js/moment.js'
import { prepareEqAttachments } from '@/common/js/eqAttachment.js'

export default {
  components: { RepairReqPop, EqAttachmentList },
  data() {
    return {
      type: '',
      message: '',
      formData: {},
      saving: false,
      actionLoading: false,
      completeForm: { RootCause: '' },
      confirmForm: { RepairResult: null },
    }
  },
  computed: {
    orderStatus() {
      return String(this.formData.EqRepairOrderStatus || '100')
    },
    isCreateMode() {
      return !this.formData.EqRepairOrderId
    },
    canEditHeader() {
      return this.isCreateMode || this.orderStatus === '100'
    },
    canEditImage() {
      return this.canEditHeader
    },
    canSave() {
      return !!this.formData.EqRepairOrderId && this.orderStatus === '100'
        && !this.DisabledBtn('EQP.EqRepairOrder.Edit')
    },
    canDelete() {
      return !!this.formData.EqRepairOrderId && this.orderStatus === '100'
        && !this.DisabledBtn('EQP.EqRepairOrder.Delete')
    },
    canApprove() {
      return !!this.formData.EqRepairOrderId && this.orderStatus === '100'
        && !this.DisabledBtn('EQP.EqRepairOrder.Audit')
    },
    canUnApprove() {
      return !!this.formData.EqRepairOrderId && this.orderStatus === '150'
        && !this.DisabledBtn('EQP.EqRepairOrder.UnAudit')
    },
    canStart() {
      return !!this.formData.EqRepairOrderId && this.orderStatus === '150'
        && !this.DisabledBtn('EQP.EqRepairOrder.Start')
    },
    canComplete() {
      return !!this.formData.EqRepairOrderId && this.orderStatus === '200'
        && !this.DisabledBtn('EQP.EqRepairOrder.Complete')
    },
    canConfirm() {
      return !!this.formData.EqRepairOrderId && this.orderStatus === '300'
        && !this.DisabledBtn('EQP.EqRepairOrder.Confirm')
    },
    showActions() {
      return this.canSave || this.canDelete || this.canApprove || this.canUnApprove
        || this.canStart || this.canComplete || this.canConfirm
    },
    eqDisplay() {
      return `${this.formData.EqName || this.formData.EqCode || ''}`.trim() || ''
    },
    showRepairResult() {
      return this.formData.RepairResult === true || this.formData.RepairResult === false
    },
  },
  onLoad(option) {
    const reqId = option.reqId || option.EqRepairReqId
    if (option.mode === 'add' || !option.id) {
      uni.setNavigationBarTitle({ title: '添加' })
      this.initNew().then(() => {
        if (reqId) this.prefillFromReq(reqId)
      })
    } else {
      uni.setNavigationBarTitle({ title: '维修单' })
      this.loadById(option.id)
    }
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    postMaintAction(action, params) {
      const qs = Object.keys(params)
        .filter((k) => params[k] !== undefined && params[k] !== null)
        .map((k) => `${k}=${encodeURIComponent(params[k])}`)
        .join('&')
      return this.$http.post(`/api/MaintMgmt/${action}?${qs}`)
    },
    initNew() {
      this.formData = {
        EqRepairOrderNO: '',
        EqRepairReqId: '',
        EqRepairReqNO: '',
        EqId: '',
        EqCode: '',
        EqName: '',
        Solution: '',
        Memo: '',
        EqRepairOrderStatus: 100,
        Attachment: [],
      }
      return this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=1054').then((res) => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.formData, 'EqRepairOrderNO', this.$getApiData(res) || res.data)
        }
      })
    },
    prefillFromReq(reqId) {
      this.$http.get('/api/MaintMgmt/GetEqRepairReqById?id=' + reqId).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const row = this.$getApiData(res) || res.data || {}
        this.onReqChoose(row)
      })
    },
    loadById(id) {
      this.$http.get('/api/MaintMgmt/GetEqRepairOrderById?id=' + id).then((res) => {
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return
        }
        this.formData = this.$getApiData(res) || res.data || {}
        if (!Array.isArray(this.formData.Attachment)) {
          this.$set(this.formData, 'Attachment', [])
        }
      })
    },
    openReqPop() {
      if (!this.canEditHeader || !this.isCreateMode) return
      this.$refs.reqPop.open()
    },
    onReqChoose(row) {
      if (!row) return
      this.$set(this.formData, 'EqRepairReqId', row.EqRepairReqId)
      this.$set(this.formData, 'EqRepairReqNO', row.EqRepairReqNO)
      this.$set(this.formData, 'EqId', row.EqId)
      this.$set(this.formData, 'EqCode', row.EqCode)
      this.$set(this.formData, 'EqName', row.EqName)
    },
    buildSavePayload() {
      const id = this.formData.EqRepairOrderId || 0
      return {
        EqRepairOrderId: id,
        EqRepairOrderNO: this.formData.EqRepairOrderNO || '',
        EqRepairReqId: this.formData.EqRepairReqId || 0,
        Solution: this.formData.Solution || '',
        Memo: this.formData.Memo || '',
        CreatedBy: this.formData.CreatedBy || uni.getStorageSync('UserId'),
        EqRepairOrderStatus: this.formData.EqRepairOrderStatus || 100,
        Attachment: prepareEqAttachments(this.formData.Attachment, 'EqRepairOrder', id),
      }
    },
    save() {
      if (!this.formData.EqRepairOrderNO) return this.showMsg('error', '请输入维修单据号')
      if (!this.formData.EqRepairReqId) return this.showMsg('error', '请选择故障登记')
      if (!this.formData.Solution) return this.showMsg('error', '请输入故障改善对策')
      if (this.saving) return
      const isCreate = !this.formData.EqRepairOrderId
      const payload = this.buildSavePayload()
      this.saving = true
      if (isCreate) {
        const reqId = payload.EqRepairReqId
        this.$http.post(`/api/MaintMgmt/CreateEqRepairOrder?eqRepairReqId=${reqId}`, JSON.stringify(payload)).then((res) => {
          this.saving = false
          if (this.$isApiSuccess(res)) {
            this.showMsg('success', '保存成功')
            setTimeout(() => uni.navigateBack(), 800)
          } else {
            this.showMsg('error', this.resMessage(res))
          }
        }).catch(() => { this.saving = false })
        return
      }
      this.$http.post('/api/MaintMgmt/UpdateEqRepairOrder', JSON.stringify(payload)).then((res) => {
        this.saving = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '保存成功')
          this.loadById(this.formData.EqRepairOrderId)
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      }).catch(() => { this.saving = false })
    },
    doAudit(type) {
      const map = { approve: 'ApproveEqRepairOrder', unapprove: 'UnApproveEqRepairOrder' }
      const tip = { approve: '确定审核？', unapprove: '确定撤审？' }
      const okMsg = { approve: '审核成功', unapprove: '撤审成功' }
      const id = this.formData.EqRepairOrderId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: tip[type],
        success: (r) => {
          if (!r.confirm) return
          this.postMaintAction(map[type], { id, userId }).then((res) => {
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
      const id = this.formData.EqRepairOrderId
      uni.showModal({
        title: '提示',
        content: '确定删除该维修单吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.get('/api/MaintMgmt/DeleteEqRepairOrderById?id=' + id).then((res) => {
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
    doStart() {
      const id = this.formData.EqRepairOrderId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: '确定开始维修吗？',
        success: (r) => {
          if (!r.confirm) return
          this.postMaintAction('StartEqRepairOrder', { id, userId }).then((res) => {
            if (this.$isApiSuccess(res)) {
              this.showMsg('success', '操作成功')
              this.loadById(id)
            } else {
              this.showMsg('error', this.resMessage(res))
            }
          })
        },
      })
    },
    openComplete() {
      this.completeForm = {
        RootCause: this.formData.RootCause || '',
      }
      this.$refs.completePop && this.$refs.completePop.open()
    },
    closeComplete() {
      this.$refs.completePop && this.$refs.completePop.close()
    },
    submitComplete() {
      if (this.actionLoading) return
      const id = this.formData.EqRepairOrderId
      const userId = uni.getStorageSync('UserId')
      this.actionLoading = true
      this.postMaintAction('CompleteEqRepairOrder', {
        id,
        userId,
        rootCause: this.completeForm.RootCause || '',
      }).then((res) => {
        this.actionLoading = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '操作成功')
          this.closeComplete()
          this.loadById(id)
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      }).catch(() => { this.actionLoading = false })
    },
    openConfirm() {
      const id = this.formData.EqRepairOrderId
      this.confirmForm = {
        EqRepairOrderNO: this.formData.EqRepairOrderNO,
        EqName: this.formData.EqName,
        AssignToName: this.formData.AssignToName,
        Solution: this.formData.Solution,
        RootCause: this.formData.RootCause,
        RepairResult: null,
      }
      this.$refs.confirmPop && this.$refs.confirmPop.open()
      this.$http.get('/api/MaintMgmt/GetEqRepairOrderById?id=' + id).then((res) => {
        if (this.$isApiSuccess(res)) {
          const row = this.$getApiData(res) || res.data || {}
          this.confirmForm = {
            EqRepairOrderNO: row.EqRepairOrderNO,
            EqName: row.EqName,
            AssignToName: row.AssignToName,
            Solution: row.Solution,
            RootCause: row.RootCause,
            RepairResult: null,
          }
        }
      })
    },
    closeConfirm() {
      this.$refs.confirmPop && this.$refs.confirmPop.close()
    },
    onConfirmRadioChange(e) {
      const v = e.detail.value
      this.confirmForm.RepairResult = v === 'true'
    },
    submitConfirm() {
      if (this.confirmForm.RepairResult !== true && this.confirmForm.RepairResult !== false) {
        return this.showMsg('error', '请选择维修结果')
      }
      if (this.actionLoading) return
      const id = this.formData.EqRepairOrderId
      const userId = uni.getStorageSync('UserId')
      this.actionLoading = true
      this.postMaintAction('ConfirmEqRepairOrder', {
        id,
        userId,
        repairResult: this.confirmForm.RepairResult,
      }).then((res) => {
        this.actionLoading = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '操作成功')
          this.closeConfirm()
          this.loadById(id)
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      }).catch(() => { this.actionLoading = false })
    },
  },
}
</script>

<style>
@import '@/common/css/eqFormPage.css';
@import '@/common/css/shiftDialog.css';
</style>