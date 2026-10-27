<template>
	<view :class="['container', 'form-container', 'form-container-has-btn', 'eq-form-page', { 'eq-form-page--create': isCreateMode }]">
		<uni-forms :modelValue="formData" label-width="100px" label-align="right">
			<view style="display:flex;flex-wrap:wrap;">
				<view class="form-field-col">
					<uni-forms-item required label="维修单号">
						<uni-easyinput v-model="formData.EqRepairOrderNO" placeholder="请输入维修单号" :disabled="!canEditHeader" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="维修申请">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openReqPop" :modelValue="formData.EqRepairReqNO" placeholder="请选择申请单" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item label="设备">
						<uni-easyinput :modelValue="eqDisplay" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="维修人">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openUserPop" :modelValue="formData.AssignToName" placeholder="请选择维修人" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="根本原因">
						<uni-easyinput v-model="formData.RootCause" placeholder="请输入根本原因"
							:disabled="!canEditHeader && !canEditBody" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="维修结果">
						<uni-easyinput v-model="formData.Solution" placeholder="请输入维修结果"
							:disabled="!canEditHeader && !canEditBody" />
					</uni-forms-item>
				</view>
				<view class="form-field-col form-field-col--full">
					<uni-forms-item label="备注">
						<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注"
							:disabled="!canEditHeader && !canEditBody" />
					</uni-forms-item>
				</view>
			</view>
		</uni-forms>

		<view v-if="isCreateMode" class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button class="mybutton" :loading="saving" @click="save">提交</button>
		</view>
		<view class="do-action-container" v-else-if="showActions">
			<view v-if="canEditHeader || canEditBody" class="do-action-btn is-green" @click="save">保存</view>
			<view v-if="canStart" class="do-action-btn is-orange" @click="doAction('start')">启动</view>
			<view v-if="canComplete" class="do-action-btn is-blue" @click="doAction('complete')">完成</view>
			<view v-if="canClose" class="do-action-btn is-gray" @click="doAction('close')">关闭</view>
		</view>

		<repair-req-pop ref="reqPop" :selectedId="formData.EqRepairReqId" @choose="onReqChoose" />
		<user-pop :IsSingle="true" :showValue2.sync="showUserPop" :choosedUserList="choosedUserList"
			@chooseUser="onUserChoose" />

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import RepairReqPop from '@/components/RepairReqPop.vue'
import moment from '@/common/js/moment.js'

export default {
  components: { RepairReqPop },
  data() {
    return {
      type: '',
      message: '',
      mode: 'view',
      formData: {},
      saving: false,
      showUserPop: false,
      choosedUserList: [],
    }
  },
  computed: {
    orderStatus() {
      return String(this.formData.EqRepairOrderStatus || '100')
    },
    canEditHeader() {
      return this.mode !== 'view' && this.orderStatus === '100' && (!this.formData.EqRepairOrderId || this.mode === 'add' || this.mode === 'edit')
    },
    canEditBody() {
      return this.mode !== 'view' && !!this.formData.EqRepairOrderId && (this.orderStatus === '100' || this.orderStatus === '200')
    },
    canStart() {
      return !!this.formData.EqRepairOrderId && this.orderStatus === '100'
        && !this.DisabledBtn('EQP.EqRepairOrder.Start')
    },
    canComplete() {
      return this.orderStatus === '200'
        && !this.DisabledBtn('EQP.EqRepairOrder.Complete')
    },
    canClose() {
      return this.orderStatus === '300'
        && !this.DisabledBtn('EQP.EqRepairOrder.Close')
    },
    showActions() {
      return this.canEditHeader || this.canEditBody || this.canStart || this.canComplete || this.canClose
    },
    isCreateMode() {
      return !this.formData.EqRepairOrderId
    },
    eqDisplay() {
      return `${this.formData.EqName || this.formData.EqCode || ''}`.trim() || ''
    },
  },
  onLoad(option) {
    if (option.mode === 'add' || !option.id) {
      this.mode = 'add'
      uni.setNavigationBarTitle({ title: '添加' })
      this.initNew()
    } else {
      this.mode = 'edit'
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
    initNew() {
      this.formData = {
        EqRepairOrderNO: '',
        EqRepairReqId: '',
        EqRepairReqNO: '',
        EqId: '',
        EqCode: '',
        EqName: '',
        AssignTo: '',
        AssignToName: '',
        RootCause: '',
        Solution: '',
        Memo: '',
        EqRepairOrderStatus: 100,
      }
      this.choosedUserList = []
      this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=1054').then((res) => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.formData, 'EqRepairOrderNO', this.$getApiData(res) || res.data)
        }
      })
    },
    loadById(id) {
      this.$http.get('/api/MaintMgmt/GetEqRepairOrderById?id=' + id).then((res) => {
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return
        }
        this.formData = this.$getApiData(res) || res.data || {}
        if (this.formData.AssignTo) {
          this.choosedUserList = [{
            UserId: this.formData.AssignTo,
            UserName: this.formData.AssignToName,
          }]
        }
      })
    },
    openReqPop() {
      if (!this.canEditHeader) return
      this.$refs.reqPop.open()
    },
    openUserPop() {
      if (!this.canEditHeader && !this.canEditBody) return
      this.showUserPop = true
    },
    onReqChoose(row) {
      this.$set(this.formData, 'EqRepairReqId', row.EqRepairReqId)
      this.$set(this.formData, 'EqRepairReqNO', row.EqRepairReqNO)
      this.$set(this.formData, 'EqId', row.EqId)
      this.$set(this.formData, 'EqCode', row.EqCode)
      this.$set(this.formData, 'EqName', row.EqName)
    },
    onUserChoose(list) {
      const row = (list && list[0]) || null
      if (!row) return
      this.$set(this.formData, 'AssignTo', row.UserId)
      this.$set(this.formData, 'AssignToName', row.UserName)
      this.choosedUserList = [row]
    },
    save() {
      if (!this.formData.EqRepairOrderNO) return this.showMsg('error', '请输入维修单号')
      if (!this.formData.EqRepairReqId) return this.showMsg('error', '请选择维修申请')
      if (!this.formData.AssignTo) return this.showMsg('error', '请选择维修人')
      if (!this.formData.RootCause) return this.showMsg('error', '请输入根本原因')
      if (!this.formData.Solution) return this.showMsg('error', '请输入维修结果')
      if (this.saving) return
      const isCreate = !this.formData.EqRepairOrderId
      const payload = {
        ...this.formData,
        OpUserId: uni.getStorageSync('UserId'),
        EqId: this.formData.EqId || 0,
      }
      this.saving = true
      if (isCreate) {
        payload.CreatedBy = uni.getStorageSync('UserId')
        payload.CreatedAt = moment().format('YYYY-MM-DD HH:mm:ss')
        payload.EqRepairOrderStatus = 100
        this.$http.post(`/api/MaintMgmt/CreateEqRepairOrderFromReq?eqRepairReqId=${payload.EqRepairReqId}`, JSON.stringify(payload)).then((res) => {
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
    doAction(type) {
      const map = { start: 'StartEqRepairOrder', complete: 'CompleteEqRepairOrder', close: 'CloseEqRepairOrder' }
      const tip = { start: '确定启动？', complete: '确定完成？', close: '确定关闭？' }
      const id = this.formData.EqRepairOrderId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: tip[type],
        success: (r) => {
          if (!r.confirm) return
          this.$http.post(`/api/MaintMgmt/${map[type]}?id=${id}&userId=${userId}`).then((res) => {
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
  },
}
</script>

<style>
@import '@/common/css/eqFormPage.css';
</style>
