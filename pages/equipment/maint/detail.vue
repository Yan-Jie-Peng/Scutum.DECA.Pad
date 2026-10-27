<template>
	<view :class="['container', 'form-container', 'form-container-has-btn', 'eq-form-page', { 'eq-form-page--create': isCreateMode }]">
		<uni-forms :modelValue="formData" ref="form" label-width="100px" label-align="right">
			<view style="display:flex;flex-wrap:wrap;">
				<view class="form-field-col">
					<uni-forms-item required label="单据号">
						<uni-easyinput v-model="formData.OrderNO" placeholder="请输入单据号" :disabled="!canEditHeader" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="计划日期">
						<uni-datetime-picker type="date" v-model="formData.PlanDate" :disabled="!canEditHeader" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="设备分类">
						<uni-data-select placeholder="请选择设备分类" :localdata="classOptions"
							v-model="formData.EqClassId" :disabled="!canEditHeader" @change="onClassChange" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="设备">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openEqPop" :modelValue="eqDisplay" placeholder="请选择设备" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="保养规程">
						<uni-data-select placeholder="请选择保养规程" :localdata="specOptions"
							v-model="formData.EqMaintSpecId" :disabled="!canEditHeader" @change="onSpecChange" />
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

		<view class="section-block" v-if="detailList.length || !isCreateMode">
			<view class="content-title">保养项目</view>
			<view v-for="(row, idx) in detailList" :key="'m-' + idx" class="detail-card">
				<view class="detail-name">{{ row.EqMaintItemSn }}. {{ row.EqMaintItemName }}</view>
				<view class="detail-meta-row">
					<view class="detail-meta">标准：{{ row.MaintStandard || '-' }}</view>
					<view class="detail-meta">预估时间：{{ row.EstHours != null && row.EstHours !== '' ? row.EstHours : '-' }}</view>
					<view class="detail-meta">工具物料：{{ row.ToolMaterialDesc || '-' }}</view>
				</view>
				<view class="detail-controls detail-result-row" v-if="showResultFields">
					<view class="matrix-result-btns string-result"
						:class="{ 'is-picked': row.IsDone === true || row.IsDone === false, 'is-disabled': !canEditResult }">
						<text class="matrix-ok" :class="row.IsDone === true ? 'active' : ''"
							@tap="setMaintResult(row, true)">已完成</text>
						<text class="matrix-ng" :class="row.IsDone === false ? 'active' : ''"
							@tap="setMaintResult(row, false)">未完成</text>
					</view>
					<uni-easyinput class="detail-result-input" v-model="row.Remark" placeholder="备注" :disabled="!canEditResult" />
				</view>
			</view>
			<view v-if="!detailList.length" class="empty-tip">暂无明细（选择规程后生成）</view>
		</view>

		<view v-if="isCreateMode" class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button class="mybutton" :loading="saving" @click="save">提交</button>
		</view>
		<view class="do-action-container" v-else-if="showActions">
			<view v-if="canEditHeader || canEditBody" class="do-action-btn is-green" @click="save">保存</view>
			<view v-if="canStart" class="do-action-btn is-orange" @click="doAction('start')">启动</view>
			<view v-if="canComplete" class="do-action-btn is-blue" @click="doAction('complete')">完成</view>
			<view v-if="canClose" class="do-action-btn is-gray" @click="doAction('close')">关闭</view>
			<view v-if="canDelete" class="do-action-btn is-red" @click="deleteOrder">删除</view>
		</view>

		<equipment-pop :IsSingle="true" :showValue2.sync="showEqPop" :EqClassId="formData.EqClassId"
			:choosedEquipmentList="choosedEquipmentList" @chooseEquipment="onEqChoose" />
	
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import EquipmentPop from '@/components/EquipmentPop.vue'
import moment from '@/common/js/moment.js'

export default {
  components: { EquipmentPop },
  data() {
    return {
      type: '',
      message: '',
      mode: 'view',
      formData: {},
      classList: [],
      specList: [],
      saving: false,
      showEqPop: false,
      choosedEquipmentList: [],
    }
  },
  computed: {
    orderStatus() {
      return String(this.formData.EqMaintOrderStatus || '100')
    },
    detailList() {
      return this.formData.EqMaintOrderDetail || []
    },
    canEditHeader() {
      return this.mode !== 'view' && this.orderStatus === '100' && (!this.formData.EqMaintOrderId || this.mode === 'edit' || this.mode === 'add')
    },
    canEditBody() {
      return this.mode !== 'view' && !!this.formData.EqMaintOrderId && (this.orderStatus === '100' || this.orderStatus === '200')
    },
    canEditResult() {
      return this.canEditBody
    },
    showResultFields() {
      return !!this.formData.EqMaintOrderId
    },
    isCreateMode() {
      return !this.formData.EqMaintOrderId
    },
    canStart() {
      return !!this.formData.EqMaintOrderId && this.orderStatus === '100'
        && !this.DisabledBtn('EQP.EqMaintOrder.Start')
    },
    canComplete() {
      return this.orderStatus === '200'
        && !this.DisabledBtn('EQP.EqMaintOrder.Complete')
    },
    canClose() {
      return this.orderStatus === '300'
        && !this.DisabledBtn('EQP.EqMaintOrder.Close')
    },
    canDelete() {
      return !!this.formData.EqMaintOrderId && this.orderStatus === '100'
        && !this.DisabledBtn('EQP.EqMaintOrder.Delete')
    },
    showActions() {
      return this.canEditHeader || this.canEditBody || this.canStart || this.canComplete || this.canClose || this.canDelete
    },
    eqDisplay() {
      return `${this.formData.EqCode || ''} ${this.formData.EqName || ''}`.trim()
    },
    planDateDisplay() {
      if (!this.formData.PlanDate) return '--'
      return moment(this.formData.PlanDate).format('YYYY-MM-DD')
    },
    classOptions() {
      return (this.classList || []).map((c) => ({
        value: c.EqClassId,
        text: c.EqClassName,
      }))
    },
    specOptions() {
      return (this.specList || []).map((s) => ({
        value: s.EqMaintSpecId,
        text: [s.EqMaintSpecCode, s.EqMaintSpecName, s.EqMaintSpecVersion].filter(Boolean).join('-'),
      }))
    },
  },
  onLoad(option) {
    this.loadClassList()
    if (option.mode === 'add' || !option.id) {
      this.mode = 'add'
      uni.setNavigationBarTitle({ title: '添加' })
      this.initNew()
    } else {
      this.mode = 'edit'
      uni.setNavigationBarTitle({ title: '设备保养' })
      this.loadById(option.id)
    }
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    setMaintResult(row, val) {
      if (!this.canEditResult) return
      this.$set(row, 'IsDone', val)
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
        OrderNO: '',
        PlanDate: moment().format('YYYY-MM-DD'),
        EqClassId: '',
        EqClassName: '',
        EqId: '',
        EqCode: '',
        EqName: '',
        Memo: '',
        EqMaintOrderStatus: 100,
        EqMaintSpecId: '',
        EqMaintSpecName: '',
        EqMaintOrderDetail: [],
      }
      this.choosedEquipmentList = []
      this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=1052').then((res) => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.formData, 'OrderNO', this.$getApiData(res) || res.data)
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
      this.$http.get('/api/MaintMgmt/GetEqMaintOrderById?id=' + id).then(async (res) => {
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return
        }
        this.formData = this.$getApiData(res) || res.data || {}
        if (!Array.isArray(this.formData.EqMaintOrderDetail)) {
          this.$set(this.formData, 'EqMaintOrderDetail', [])
        }
        if (this.formData.EqId) {
          this.choosedEquipmentList = [{
            EqId: this.formData.EqId,
            EqCode: this.formData.EqCode,
            EqName: this.formData.EqName,
          }]
        }
        await this.resolveEqClass()
        if (this.formData.EqClassId) this.loadSpecList()
        if (this.formData.EqMaintSpecId) {
          const specRes = await this.$http.get('/api/MaintMgmt/GetEqMaintSpecById?id=' + this.formData.EqMaintSpecId)
          if (this.$isApiSuccess(specRes)) {
            this.mergeSpec(this.$getApiData(specRes) || specRes.data)
          }
        }
      })
    },
    mergeSpec(spec) {
      if (!spec) return
      this.$set(this.formData, 'EqMaintSpecName', spec.EqMaintSpecName)
      const items = spec.EqMaintItem || []
      const list = (this.formData.EqMaintOrderDetail || []).map((d) => {
        const s = items.find((x) => x.EqMaintItemId == d.EqMaintItemId)
        if (!s) return Object.assign({}, d)
        return Object.assign({}, d, {
          EqMaintItemSn: s.EqMaintItemSn,
          EqMaintItemName: s.EqMaintItemName,
          MaintStandard: s.MaintStandard || '',
          EstHours: s.EstHours,
          ToolMaterialDesc: s.ToolMaterialDesc || '',
        })
      })
      this.$set(this.formData, 'EqMaintOrderDetail', list)
    },
    onClassChange(val) {
      const hit = this.classList.find((c) => c.EqClassId == val)
      this.$set(this.formData, 'EqClassId', val || '')
      this.$set(this.formData, 'EqClassName', hit ? hit.EqClassName : '')
      this.$set(this.formData, 'EqId', '')
      this.$set(this.formData, 'EqCode', '')
      this.$set(this.formData, 'EqName', '')
      this.$set(this.formData, 'EqMaintSpecId', '')
      this.$set(this.formData, 'EqMaintSpecName', '')
      this.$set(this.formData, 'EqMaintOrderDetail', [])
      this.choosedEquipmentList = []
      this.specList = []
      if (val) this.loadSpecList()
    },
    openEqPop() {
      if (!this.canEditHeader) return
      if (!this.formData.EqClassId) {
        this.showMsg('error', '请先选择设备分类')
        return
      }
      this.showEqPop = true
    },
    onEqChoose(list) {
      const row = (list && list[0]) || null
      if (!row) return
      this.$set(this.formData, 'EqId', row.EqId)
      this.$set(this.formData, 'EqCode', row.EqCode)
      this.$set(this.formData, 'EqName', row.EqName)
      this.choosedEquipmentList = [row]
    },
    loadSpecList() {
      if (!this.formData.EqClassId) {
        this.specList = []
        return
      }
      const body = {
        filterConditions: [
          { FieldName: 'EqMaintSpecStatus', FieldValues: ['300'], Operator: 'Equals' },
          { FieldName: 'EqClassId', FieldValues: [this.formData.EqClassId], Operator: 'Equals' },
        ],
      }
      this.$http.post('/api/MaintMgmt/GetEqMaintSpecList', JSON.stringify(body)).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const data = this.$getApiData(res) || res.data || {}
        this.specList = data.Collection || []
        if (this.specList.length === 1 && !this.formData.EqMaintSpecId) {
          this.applySpec(this.specList[0].EqMaintSpecId)
        }
      })
    },
    onSpecChange(val) {
      this.applySpec(val)
    },
    applySpec(specId) {
      this.$set(this.formData, 'EqMaintSpecId', specId || '')
      const item = this.specList.find((s) => s.EqMaintSpecId == specId)
      if (item) this.$set(this.formData, 'EqMaintSpecName', item.EqMaintSpecName)
      if (!specId) {
        this.$set(this.formData, 'EqMaintOrderDetail', [])
        return
      }
      this.$http.get('/api/MaintMgmt/GetEqMaintSpecById?id=' + specId).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const spec = this.$getApiData(res) || res.data
        const list = (spec.EqMaintItem || []).map((it) => ({
          EqMaintItemId: it.EqMaintItemId,
          EqMaintItemSn: it.EqMaintItemSn,
          EqMaintItemName: it.EqMaintItemName,
          MaintStandard: it.MaintStandard,
          EstHours: it.EstHours,
          ToolMaterialDesc: it.ToolMaterialDesc,
          IsDone: false,
          Remark: '',
        }))
        this.$set(this.formData, 'EqMaintOrderDetail', list)
      })
    },
    validateHeader() {
      if (!this.formData.OrderNO) return '请输入单据号'
      if (!this.formData.PlanDate) return '请选择计划日期'
      if (!this.formData.EqId) return '请选择设备'
      if (!this.formData.EqMaintSpecId) return '请选择保养规程'
      return ''
    },
    save() {
      if (this.canEditHeader) {
        const err = this.validateHeader()
        if (err) {
          this.showMsg('error', err)
          return
        }
      }
      if (this.saving) return
      const isCreate = !this.formData.EqMaintOrderId
      if (isCreate) {
        const payload = {
          OrderNO: this.formData.OrderNO,
          PlanDate: this.formData.PlanDate,
          EqId: this.formData.EqId,
          EqMaintSpecId: this.formData.EqMaintSpecId,
          Memo: this.formData.Memo || '',
          CreatedBy: uni.getStorageSync('UserId'),
          CreatedAt: moment().format('YYYY-MM-DD HH:mm:ss'),
          OperatorId: uni.getStorageSync('UserId'),
        }
        this.saving = true
        this.$http.post('/api/MaintMgmt/CreateEqMaintOrder', JSON.stringify(payload)).then((res) => {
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
      const payload = {
        ...this.formData,
        EqMaintOrderDetail: (this.formData.EqMaintOrderDetail || []).map((d) => ({
          EqMaintOrderDetailId: d.EqMaintOrderDetailId || 0,
          EqMaintOrderId: this.formData.EqMaintOrderId,
          EqMaintItemId: d.EqMaintItemId,
          EqMaintItemSn: d.EqMaintItemSn,
          EqMaintItemName: d.EqMaintItemName,
          IsDone: !!d.IsDone,
          Remark: d.Remark || '',
        })),
      }
      this.saving = true
      this.$http.post('/api/MaintMgmt/UpdateEqMaintOrder', JSON.stringify(payload)).then((res) => {
        this.saving = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '保存成功')
          this.loadById(this.formData.EqMaintOrderId)
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      }).catch(() => { this.saving = false })
    },
    deleteOrder() {
      if (!this.canDelete) return
      const id = this.formData.EqMaintOrderId
      uni.showModal({
        title: '提示',
        content: '确定删除该保养单吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.get('/api/MaintMgmt/DeleteEqMaintOrderById?id=' + id).then((res) => {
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
    doAction(type) {
      const map = { start: 'StartEqMaintOrder', complete: 'CompleteEqMaintOrder', close: 'CloseEqMaintOrder' }
      const tip = { start: '确定启动？', complete: '确定完成？', close: '确定关闭？' }
      const id = this.formData.EqMaintOrderId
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
