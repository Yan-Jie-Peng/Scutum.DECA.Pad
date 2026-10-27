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
					<uni-forms-item required label="点检规程">
						<uni-data-select placeholder="请选择点检规程" :localdata="specOptions"
							v-model="formData.EqInspSpecId" :disabled="!canEditHeader" @change="onSpecChange" />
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
			<view class="content-title">点检项目</view>
			<view v-for="(row, idx) in detailList" :key="'i-' + idx" class="detail-card">
				<view class="detail-name">{{ row.EqInspItemSn }}. {{ row.EqInspItemName }}</view>
				<view class="detail-meta-row">
					<view class="detail-meta" v-if="isNumericType(row.ValueType)">
						标准 {{ displayVal(row.NominalValue) }} / LSL {{ displayVal(row.LslValue) }} / USL {{ displayVal(row.UslValue) }}
					</view>
					<view class="detail-meta" v-else-if="isBooleanType(row.ValueType)">
						标准 {{ row.NominalValue === '1' || row.NominalValue === 1 ? 'OK' : row.NominalValue === '0' || row.NominalValue === 0 ? 'NG' : displayVal(row.NominalValue) }}
					</view>
					<view class="detail-meta" v-else>
						标准 {{ displayVal(row.NominalValue) }}
					</view>
					<view class="detail-meta" v-if="row.InspMethodDesc">方法：{{ row.InspMethodDesc }}</view>
				</view>

				<template v-if="showResultFields">
					<view class="detail-controls detail-result-row" v-if="isNumericType(row.ValueType)">
						<uni-easyinput class="detail-result-input" type="digit" v-model="row.EqInspValue" placeholder="结果值"
							:disabled="!canEditResult" @change="onNumericChange(row)" />
						<view class="result-text">结果：{{ resultText(row.EqInspResult) }}</view>
					</view>
					<view class="detail-controls" v-else-if="isBooleanType(row.ValueType)">
						<view class="matrix-result-btns bool-group"
							:class="{ 'is-picked': isResultPicked(row.EqInspResult), 'is-disabled': !canEditResult }">
							<text class="matrix-ng" :class="toInt(row.EqInspResult) === -1 ? 'active' : ''"
								@tap="setBoolResult(row, -1)">NG</text>
							<text class="matrix-ok" :class="toInt(row.EqInspResult) === 1 ? 'active' : ''"
								@tap="setBoolResult(row, 1)">OK</text>
						</view>
					</view>
					<view class="detail-controls detail-result-row" v-else>
						<uni-easyinput class="detail-result-input" v-model="row.EqInspValue" placeholder="结果值"
							:disabled="!canEditResult" />
						<view class="matrix-result-btns string-result"
							:class="{ 'is-picked': isResultPicked(row.EqInspResult), 'is-disabled': !canEditResult }">
							<text class="matrix-ok" :class="toInt(row.EqInspResult) === 1 ? 'active' : ''"
								@tap="setPassResult(row, 1)">合格</text>
							<text class="matrix-ng" :class="toInt(row.EqInspResult) === -1 ? 'active' : ''"
								@tap="setPassResult(row, -1)">不合格</text>
						</view>
					</view>
					<view class="detail-controls">
						<uni-easyinput v-model="row.Remark" placeholder="备注" :disabled="!canEditResult" />
					</view>
				</template>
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

const VALUE_BOOLEAN = 1000
const VALUE_NUMERIC = 2000
const VALUE_STRING = 3000

function isBooleanType(vt) {
  return vt == VALUE_BOOLEAN || vt == String(VALUE_BOOLEAN)
}
function isNumericType(vt) {
  return vt == VALUE_NUMERIC || vt == String(VALUE_NUMERIC)
}
function isStringType(vt) {
  return vt == VALUE_STRING || vt == String(VALUE_STRING)
}
function toInt(val) {
  if (val === null || val === undefined) return val
  const n = typeof val === 'string' ? parseInt(val, 10) : val
  return Number.isNaN(n) ? val : n
}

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
      return String(this.formData.EqInspOrderStatus || '100')
    },
    detailList() {
      return this.formData.EqInspDetail || []
    },
    canEditHeader() {
      return this.mode !== 'view' && this.orderStatus === '100' && (!this.formData.EqInspOrderId || this.mode === 'edit' || this.mode === 'add')
    },
    canEditBody() {
      return this.mode !== 'view' && !!this.formData.EqInspOrderId && (this.orderStatus === '100' || this.orderStatus === '200')
    },
    canEditResult() {
      return this.canEditBody
    },
    showResultFields() {
      return !!this.formData.EqInspOrderId
    },
    isCreateMode() {
      return !this.formData.EqInspOrderId
    },
    canStart() {
      return !!this.formData.EqInspOrderId && this.orderStatus === '100'
        && !this.DisabledBtn('EQP.EqInspOrder.Start')
    },
    canComplete() {
      return this.orderStatus === '200'
        && !this.DisabledBtn('EQP.EqInspOrder.Complete')
    },
    canClose() {
      return this.orderStatus === '300'
        && !this.DisabledBtn('EQP.EqInspOrder.Close')
    },
    canDelete() {
      return !!this.formData.EqInspOrderId && this.orderStatus === '100'
        && !this.DisabledBtn('EQP.EqInspOrder.Delete')
    },
    showActions() {
      return this.canEditHeader || this.canEditBody || this.canStart || this.canComplete || this.canClose || this.canDelete
    },
    eqDisplay() {
      return `${this.formData.EqName || ''}`.trim()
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
        value: s.EqInspSpecId,
        text: [s.EqInspSpecCode, s.EqInspSpecName, s.EqInspSpecVersion].filter(Boolean).join('-'),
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
      uni.setNavigationBarTitle({ title: '设备点检' })
      this.loadById(option.id)
    }
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    isBooleanType,
    isNumericType,
    isStringType,
    toInt,
    displayVal(v) {
      return v === null || v === undefined || v === '' ? '-' : v
    },
    isResultPicked(v) {
      const n = toInt(v)
      return n === 1 || n === -1
    },
    resultText(v) {
      const n = toInt(v)
      if (n === 1) return '合格'
      if (n === -1) return '不合格'
      return '-'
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
        EqInspOrderStatus: 100,
        EqInspSpecId: '',
        EqInspSpecName: '',
        EqInspDetail: [],
      }
      this.choosedEquipmentList = []
      this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=1051').then((res) => {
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
      this.$http.get('/api/MaintMgmt/GetEqInspOrderById?id=' + id).then(async (res) => {
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return
        }
        this.formData = this.$getApiData(res) || res.data || {}
        if (!Array.isArray(this.formData.EqInspDetail)) {
          this.$set(this.formData, 'EqInspDetail', [])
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
        if (this.formData.EqInspSpecId) {
          const specRes = await this.$http.get('/api/MaintMgmt/GetEqInspSpecById?id=' + this.formData.EqInspSpecId)
          if (this.$isApiSuccess(specRes)) {
            this.mergeSpec(this.$getApiData(specRes) || specRes.data)
          }
        }
      })
    },
    mergeSpec(spec) {
      if (!spec) return
      this.$set(this.formData, 'EqInspSpecName', spec.EqInspSpecName)
      const items = spec.EqInspItem || []
      const list = (this.formData.EqInspDetail || []).map((d) => {
        const s = items.find((x) => x.EqInspItemId == d.EqInspItemId)
        if (!s) return Object.assign({}, d)
        return Object.assign({}, d, {
          EqInspItemSn: s.EqInspItemSn,
          EqInspItemName: s.EqInspItemName,
          NominalValue: s.NominalValue,
          LslValue: s.LslValue,
          UslValue: s.UslValue,
          ValueType: s.ValueType,
          ValuePrecision: s.ValuePrecision,
          InspMethodDesc: s.InspMethodDesc || '',
        })
      })
      this.$set(this.formData, 'EqInspDetail', list)
    },
    onClassChange(val) {
      const hit = this.classList.find((c) => c.EqClassId == val)
      this.$set(this.formData, 'EqClassId', val || '')
      this.$set(this.formData, 'EqClassName', hit ? hit.EqClassName : '')
      this.$set(this.formData, 'EqId', '')
      this.$set(this.formData, 'EqCode', '')
      this.$set(this.formData, 'EqName', '')
      this.$set(this.formData, 'EqInspSpecId', '')
      this.$set(this.formData, 'EqInspSpecName', '')
      this.$set(this.formData, 'EqInspDetail', [])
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
          { FieldName: 'EqInspSpecStatus', FieldValues: ['300'], Operator: 'Equals' },
          { FieldName: 'EqClassId', FieldValues: [this.formData.EqClassId], Operator: 'Equals' },
        ],
      }
      this.$http.post('/api/MaintMgmt/GetEqInspSpecList', JSON.stringify(body)).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const data = this.$getApiData(res) || res.data || {}
        this.specList = data.Collection || []
        if (this.specList.length === 1 && !this.formData.EqInspSpecId) {
          this.applySpec(this.specList[0].EqInspSpecId)
        }
      })
    },
    onSpecChange(val) {
      this.applySpec(val)
    },
    applySpec(specId) {
      this.$set(this.formData, 'EqInspSpecId', specId || '')
      const item = this.specList.find((s) => s.EqInspSpecId == specId)
      if (item) this.$set(this.formData, 'EqInspSpecName', item.EqInspSpecName)
      if (!specId) {
        this.$set(this.formData, 'EqInspDetail', [])
        return
      }
      this.$http.get('/api/MaintMgmt/GetEqInspSpecById?id=' + specId).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const spec = this.$getApiData(res) || res.data
        const list = (spec.EqInspItem || []).map((it) => ({
          EqInspItemId: it.EqInspItemId,
          EqInspItemSn: it.EqInspItemSn,
          EqInspItemName: it.EqInspItemName,
          NominalValue: it.NominalValue,
          LslValue: it.LslValue,
          UslValue: it.UslValue,
          ValueType: it.ValueType,
          ValuePrecision: it.ValuePrecision,
          InspMethodDesc: it.InspMethodDesc,
          EqInspValue: isNumericType(it.ValueType) ? null : '',
          EqInspResult: 0,
          Remark: '',
        }))
        this.$set(this.formData, 'EqInspDetail', list)
      })
    },
    onNumericChange(row) {
      const v = row.EqInspValue
      if (v === '' || v == null) {
        row.EqInspResult = 0
        return
      }
      const num = Number(v)
      const lsl = row.LslValue == null || row.LslValue === '' ? null : Number(row.LslValue)
      const usl = row.UslValue == null || row.UslValue === '' ? null : Number(row.UslValue)
      let ok = true
      if (lsl != null && !Number.isNaN(lsl) && num < lsl) ok = false
      if (usl != null && !Number.isNaN(usl) && num > usl) ok = false
      row.EqInspResult = ok ? 1 : -1
    },
    setBoolResult(row, val) {
      if (!this.canEditResult) return
      if (toInt(row.EqInspResult) === val) {
        row.EqInspResult = 0
        row.EqInspValue = ''
      } else {
        row.EqInspResult = val
        row.EqInspValue = val === 1 ? 'OK' : 'NG'
      }
    },
    setPassResult(row, val) {
      if (!this.canEditResult) return
      row.EqInspResult = toInt(row.EqInspResult) === val ? 0 : val
    },
    validateHeader() {
      if (!this.formData.OrderNO) return '请输入单据号'
      if (!this.formData.PlanDate) return '请选择计划日期'
      if (!this.formData.EqId) return '请选择设备'
      if (!this.formData.EqInspSpecId) return '请选择点检规程'
      return ''
    },
    normalizeInsp(requireFilled) {
      const list = this.formData.EqInspDetail || []
      for (let i = 0; i < list.length; i++) {
        const row = list[i]
        const result = toInt(row.EqInspResult)
        if (isBooleanType(row.ValueType)) {
          if (requireFilled && result !== 1 && result !== -1) return `第${i + 1}行点检结果未填写`
          row.EqInspValue = result === 1 ? 'OK' : result === -1 ? 'NG' : ''
        } else if (isNumericType(row.ValueType)) {
          if (requireFilled) {
            if (row.EqInspValue === '' || row.EqInspValue == null) return `第${i + 1}行结果值不能为空`
            if (result !== 1 && result !== -1) return `第${i + 1}行点检结果未填写`
          }
          row.EqInspValue = row.EqInspValue == null || row.EqInspValue === '' ? '' : String(row.EqInspValue)
        } else if (requireFilled) {
          if (!row.EqInspValue && row.EqInspValue !== '0') return `第${i + 1}行结果值不能为空`
          if (result !== 1 && result !== -1) return `第${i + 1}行点检结果未填写`
          row.EqInspValue = row.EqInspValue == null ? '' : String(row.EqInspValue)
        }
      }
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
      const isCreate = !this.formData.EqInspOrderId
      if (isCreate) {
        const payload = {
          OrderNO: this.formData.OrderNO,
          PlanDate: this.formData.PlanDate,
          EqId: this.formData.EqId,
          EqInspSpecId: this.formData.EqInspSpecId,
          Memo: this.formData.Memo || '',
          CreatedBy: uni.getStorageSync('UserId'),
          CreatedAt: moment().format('YYYY-MM-DD HH:mm:ss'),
          OperatorId: uni.getStorageSync('UserId'),
        }
        this.saving = true
        this.$http.post('/api/MaintMgmt/CreateEqInspOrder', JSON.stringify(payload)).then((res) => {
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
      const msg = this.normalizeInsp(this.orderStatus === '200')
      if (msg) {
        this.showMsg('error', msg)
        return
      }
      this.saving = true
      this.$http.post('/api/MaintMgmt/UpdateEqInspOrder', JSON.stringify(this.formData)).then((res) => {
        this.saving = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '保存成功')
          this.loadById(this.formData.EqInspOrderId)
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      }).catch(() => { this.saving = false })
    },
    deleteOrder() {
      if (!this.canDelete) return
      const id = this.formData.EqInspOrderId
      uni.showModal({
        title: '提示',
        content: '确定删除该点检单吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.get('/api/MaintMgmt/DeleteEqInspOrderById?id=' + id).then((res) => {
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
      const map = { start: 'StartEqInspOrder', complete: 'CompleteEqInspOrder', close: 'CloseEqInspOrder' }
      const tip = { start: '确定启动？', complete: '确定完成？', close: '确定关闭？' }
      const id = this.formData.EqInspOrderId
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
