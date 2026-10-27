<template>
	<view :class="['container', 'form-container', 'form-container-has-btn', 'eq-form-page', { 'eq-form-page--create': isCreateMode }]">
		<uni-forms :modelValue="formData" label-width="100px" label-align="right">
			<view style="display:flex;flex-wrap:wrap;">
				<view class="form-field-col">
					<uni-forms-item required label="申请单号">
						<uni-easyinput v-model="formData.EqRepairReqNO" placeholder="请输入申请单号" :disabled="!canEdit" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="设备分类">
						<uni-data-select placeholder="请选择设备分类" :localdata="classOptions"
							v-model="formData.EqClassId" :disabled="!canEdit" @change="onClassChange" />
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

		<view v-if="canEdit && isCreateMode" class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button class="mybutton" :loading="saving" @click="save">提交</button>
		</view>
		<view class="do-action-container" v-else-if="showActions">
			<view v-if="canEdit" class="do-action-btn is-green" @click="save">保存</view>
			<view v-if="canApprove" class="do-action-btn is-blue" @click="doAudit('approve')">审核</view>
			<view v-if="canUnApprove" class="do-action-btn is-orange" @click="doAudit('unapprove')">撤审</view>
			<view v-if="canDelete" class="do-action-btn is-red" @click="deleteOrder">删除</view>
		</view>

		<equipment-pop :IsSingle="true" :showValue2.sync="showEqPop" :EqClassId="formData.EqClassId"
			:choosedEquipmentList="choosedEquipmentList" @chooseEquipment="onEqChoose" />
		<eq-failure-pop ref="failPop" :eqClassId="formData.EqClassId" @choose="onFailChoose" />

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import EquipmentPop from '@/components/EquipmentPop.vue'
import EqFailurePop from '@/components/EqFailurePop.vue'
import moment from '@/common/js/moment.js'

export default {
  components: { EquipmentPop, EqFailurePop },
  data() {
    return {
      type: '',
      message: '',
      formData: {},
      saving: false,
      classList: [],
      showEqPop: false,
      choosedEquipmentList: [],
    }
  },
  computed: {
    isCreateMode() {
      return !this.formData.EqRepairReqId
    },
    reqStatus() {
      return String(this.formData.EqRepairReqStatus || '100')
    },
    canEdit() {
      return this.isCreateMode || this.reqStatus === '100'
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
    showActions() {
      return this.canEdit || this.canApprove || this.canUnApprove || this.canDelete
    },
    eqDisplay() {
      return `${this.formData.EqName || this.formData.EqCode || ''}`.trim()
    },
    classOptions() {
      return (this.classList || []).map((c) => ({
        value: c.EqClassId,
        text: c.EqClassName,
      }))
    },
  },
  onLoad(option) {
    this.loadClassList()
    if (option.mode === 'add' || !option.id) {
      uni.setNavigationBarTitle({ title: '添加' })
      this.initNew()
    } else {
      uni.setNavigationBarTitle({ title: '维修申请' })
      this.loadById(option.id)
    }
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    loadClassList() {
      const body = {
        filterConditions: [],
        pageCondition: { PageIndex: 1, PageSize: 500 },
        sortConditions: [],
      }
      this.$http.post('/api/MaintMgmt/GetEqClassList', JSON.stringify(body)).then((res) => {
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
        if (!this.formData.EqCode && eq.EqCode) this.$set(this.formData, 'EqCode', eq.EqCode)
        if (!this.formData.EqName && eq.EqName) this.$set(this.formData, 'EqName', eq.EqName)
      } catch (e) { /* ignore */ }
    },
    loadById(id) {
      this.$http.get('/api/MaintMgmt/GetEqRepairReqById?id=' + id).then(async (res) => {
        if (this.$isApiSuccess(res)) {
          this.formData = this.$getApiData(res) || res.data || {}
          if (this.formData.EqId) {
            this.choosedEquipmentList = [{
              EqId: this.formData.EqId,
              EqCode: this.formData.EqCode,
              EqName: this.formData.EqName,
            }]
          }
          await this.resolveEqClass()
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      })
    },
    onClassChange(val) {
      const hit = this.classList.find((c) => c.EqClassId == val)
      this.$set(this.formData, 'EqClassId', val || '')
      this.$set(this.formData, 'EqClassName', hit ? hit.EqClassName : '')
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
      this.choosedEquipmentList = [row]
    },
    onFailChoose(row) {
      this.$set(this.formData, 'EqFailureId', row.EqFailureId)
      this.$set(this.formData, 'EqFailureName', row.EqFailureName)
    },
    save() {
      if (!this.formData.EqRepairReqNO) return this.showMsg('error', '请输入申请单号')
      if (!this.formData.EqId) return this.showMsg('error', '请选择设备')
      if (!this.formData.EqFailureId) return this.showMsg('error', '请选择故障缺陷')
      if (this.saving) return
      const isCreate = !this.formData.EqRepairReqId
      const payload = {
        ...this.formData,
        CreatedBy: this.formData.CreatedBy || uni.getStorageSync('UserId'),
        CreatedAt: this.formData.CreatedAt || moment().format('YYYY-MM-DD HH:mm:ss'),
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
        content: '确定删除该维修申请吗？',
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
  },
}
</script>

<style>
@import '@/common/css/eqFormPage.css';
</style>
