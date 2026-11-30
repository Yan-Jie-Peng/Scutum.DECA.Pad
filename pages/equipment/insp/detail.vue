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
					<uni-forms-item required label="点检日期">
						<uni-datetime-picker type="date" v-model="formData.PlanDate" :disabled="!canEditHeader" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="设备分类">
						<eq-class-picker v-model="formData.EqClassId" :classList="classList"
							:disabled="!canEditHeader" @change="onClassChange" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="点检规程">
						<uni-data-select placeholder="请选择点检规程" :localdata="specOptions"
							v-model="formData.EqInspSpecId" :disabled="!canEditHeader" @change="onSpecChange" />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item required label="设备">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openEqPop" :modelValue="eqDisplay" placeholder="请选择设备" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col">
					<uni-forms-item label="上次点检时间">
						<uni-easyinput :modelValue="lastInspTimeText || '-'" disabled />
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

		<view class="section-block" v-if="canEditImage || (formData.Attachment && formData.Attachment.length)">
			<view class="content-title">图样资料</view>
			<eq-attachment-list
				v-model="formData.Attachment"
				:disabled="!canEditImage"
				source-type="EqInspOrder"
				:source-id="formData.EqInspOrderId || 0"
			/>
		</view>

		<view class="section-block" v-if="detailList.length || !isCreateMode">
			<view class="content-title">点检项目</view>
			<view v-for="(row, idx) in detailList" :key="'i-' + idx" class="detail-card detail-card--inline">
				<view class="detail-name detail-name--inline">
					{{ row.EqInspItemSn }}. {{ row.EqInspItemName }}
					<text v-if="isNumericType(row.ValueType) && numericSpecText(row)" class="detail-spec-inline">{{ numericSpecText(row) }}</text>
				</view>
				<template v-if="showResultFields">
					<view class="detail-result-row detail-controls--inline" v-if="isNumericType(row.ValueType)">
						<uni-easyinput class="detail-result-input" type="digit" v-model="row.EqInspValue" placeholder="结果值"
							:disabled="!canEditResult" @change="onNumericChange(row)" />
						<view class="result-text">{{ resultText(row.EqInspResult) }}</view>
					</view>
					<view class="detail-controls--inline" v-else-if="isBooleanType(row.ValueType)">
						<radio-group class="insp-radio-row" :key="'bool-' + row.EqInspItemId + '-' + row.EqInspResult"
							:value="String(toInt(row.EqInspResult) || 0)" @change="() => {}">
							<label class="insp-radio-label" @tap="toggleInspResult(row, 1)">
								<radio value="1" :checked="toInt(row.EqInspResult) === 1" :disabled="!canEditResult" color="#67c23a" />
								<text class="insp-radio-mark is-ok">✓</text>
							</label>
							<label class="insp-radio-label" @tap="toggleInspResult(row, -1)">
								<radio value="-1" :checked="toInt(row.EqInspResult) === -1" :disabled="!canEditResult" color="#f56c6c" />
								<text class="insp-radio-mark is-ng">✗</text>
							</label>
						</radio-group>
					</view>
					<view class="detail-result-row detail-controls--inline" v-else>
						<uni-easyinput class="detail-result-input" v-model="row.EqInspValue" placeholder="结果值"
							:disabled="!canEditResult" />
						<radio-group class="insp-radio-row" :key="'pass-' + row.EqInspItemId + '-' + row.EqInspResult"
							:value="String(toInt(row.EqInspResult) || 0)" @change="() => {}">
							<label class="insp-radio-label" @tap="toggleInspResult(row, 1)">
								<radio value="1" :checked="toInt(row.EqInspResult) === 1" :disabled="!canEditResult" color="#67c23a" />
								<text class="insp-radio-mark is-ok">✓</text>
							</label>
							<label class="insp-radio-label" @tap="toggleInspResult(row, -1)">
								<radio value="-1" :checked="toInt(row.EqInspResult) === -1" :disabled="!canEditResult" color="#f56c6c" />
								<text class="insp-radio-mark is-ng">✗</text>
							</label>
						</radio-group>
					</view>
				</template>
			</view>
			<view v-if="!detailList.length" class="empty-tip">暂无明细（选择规程后生成）</view>
		</view>

		<view v-if="isCreateMode" class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button class="mybutton" :loading="saving" @click="save">提交</button>
		</view>
		<view class="do-action-container" v-else-if="showActions">
			<view v-if="canSave" class="do-action-btn is-green" @click="save">保存</view>
			<view v-if="canSubmit" class="do-action-btn is-blue" @click="submitOrder">提交</view>
			<view v-if="canUnSubmit" class="do-action-btn is-orange" @click="unSubmit">撤销</view>
			<view v-if="canAudit" class="do-action-btn is-blue" @click="audit">审核</view>
			<view v-if="canUnAudit" class="do-action-btn is-gray" @click="unAudit">撤审</view>
			<view v-if="canDelete" class="do-action-btn is-red" @click="deleteOrder">删除</view>
		</view>

		<equipment-pop :IsSingle="true" :showValue2.sync="showEqPop" :EqClassId="formData.EqClassId"
			:DeptId="filterDeptId" :choosedEquipmentList="choosedEquipmentList" @chooseEquipment="onEqChoose" />
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import EquipmentPop from '@/components/EquipmentPop.vue'
import EqClassPicker from '@/components/EqClassPicker.vue'
import EqAttachmentList from '@/components/EqAttachmentList.vue'
import moment from '@/common/js/moment.js'
import { prepareEqAttachments } from '@/common/js/eqAttachment.js'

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
  components: { EquipmentPop, EqClassPicker, EqAttachmentList },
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
      filterDeptId: '',
      lastInspTimeText: '',
    }
  },
  computed: {
    orderStatus() {
      return String(this.formData.EqInspOrderStatus || '100')
    },
    detailList() {
      return this.formData.EqInspDetail || []
    },
    isWorkableStatus() {
      return this.orderStatus === '100' || this.orderStatus === '200'
    },
    canEditHeader() {
      return this.mode !== 'view' && this.isWorkableStatus
        && (!this.formData.EqInspOrderId || this.mode === 'edit' || this.mode === 'add')
    },
    canEditBody() {
      return this.mode !== 'view' && !!this.formData.EqInspOrderId && this.isWorkableStatus
    },
    canEditResult() {
      return this.canEditBody
    },
    canEditImage() {
      return this.mode !== 'view' && this.isWorkableStatus
    },
    showResultFields() {
      return this.detailList.length > 0
    },
    isCreateMode() {
      return !this.formData.EqInspOrderId
    },
    canSave() {
      return (this.canEditHeader || this.canEditBody) && !this.DisabledBtn('EQP.EqInspOrder.Edit')
    },
    canSubmit() {
      return !!this.formData.EqInspOrderId && this.isWorkableStatus
        && !this.DisabledBtn('EQP.EqInspOrder.Submit')
    },
    canUnSubmit() {
      return !!this.formData.EqInspOrderId && this.orderStatus === '300'
        && !this.DisabledBtn('EQP.EqInspOrder.UnSubmit')
    },
    canAudit() {
      return !!this.formData.EqInspOrderId && this.orderStatus === '300'
        && !this.DisabledBtn('EQP.EqInspOrder.Audit')
    },
    canUnAudit() {
      return !!this.formData.EqInspOrderId && this.orderStatus === '400'
        && !this.DisabledBtn('EQP.EqInspOrder.UnAudit')
    },
    canDelete() {
      return !!this.formData.EqInspOrderId && this.isWorkableStatus
        && !this.DisabledBtn('EQP.EqInspOrder.Delete')
    },
    showActions() {
      return this.canSave || this.canSubmit || this.canUnSubmit || this.canAudit || this.canUnAudit || this.canDelete
    },
    eqDisplay() {
      return `${this.formData.EqName || ''}`.trim()
    },
    planDateDisplay() {
      if (!this.formData.PlanDate) return '-'
      return moment(this.formData.PlanDate).format('YYYY-MM-DD')
    },
    specOptions() {
      return (this.specList || []).map((s) => ({
        value: s.EqInspSpecId,
        text: [s.EqInspSpecCode, s.EqInspSpecName, s.EqInspSpecVersion].filter(Boolean).join('-'),
      }))
    },
  },
  onLoad(option) {
    this.filterDeptId = option.deptId || ''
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
    resultText(v) {
      const n = toInt(v)
      if (n === 1) return '✓'
      if (n === -1) return '✗'
      return '-'
    },
    displaySpecVal(v) {
      if (v === null || v === undefined || v === '') return ''
      return String(v)
    },
    /** 数值项：名称后展示 标准值 / LSL / USL */
    numericSpecText(row) {
      if (!row || !isNumericType(row.ValueType)) return ''
      const parts = []
      const nominal = this.displaySpecVal(row.NominalValue)
      const lsl = this.displaySpecVal(row.LslValue)
      const usl = this.displaySpecVal(row.UslValue)
      if (nominal) parts.push('标准' + nominal)
      if (lsl) parts.push('LSL' + lsl)
      if (usl) parts.push('USL' + usl)
      return parts.length ? '（' + parts.join(' / ') + '）' : ''
    },
    /** 再点已选项可取消（置 0），与 Web / 质量页一致 */
    toggleInspResult(row, val) {
      if (!this.canEditResult || !row) return
      const cur = toInt(row.EqInspResult) || 0
      const next = cur === val ? 0 : val
      this.$set(row, 'EqInspResult', next)
      if (isBooleanType(row.ValueType)) {
        this.$set(row, 'EqInspValue', next === 1 ? 'OK' : next === -1 ? 'NG' : '')
      }
    },
    formatInspTime(row) {
      if (!row || !row.StartedAt) return ''
      const m = moment(row.StartedAt)
      return m.isValid() ? m.format('YYYY-MM-DD HH:mm') : String(row.StartedAt)
    },
    /** 历史单取「本单之前」的截止条件；新建单无截止，取设备最新一次 */
    resolveLastInspCutoff() {
      const id = this.formData.EqInspOrderId
      if (!id) return null
      if (this.formData.StartedAt) {
        const m = moment(this.formData.StartedAt)
        if (m.isValid()) {
          return { field: 'StartedAt', value: m.format('YYYY-MM-DD HH:mm:ss') }
        }
      }
      if (this.formData.CreatedAt) {
        const m = moment(this.formData.CreatedAt)
        if (m.isValid()) {
          return { field: 'CreatedAt', value: m.format('YYYY-MM-DD HH:mm:ss') }
        }
      }
      return { field: 'EqInspOrderId', value: id }
    },
    loadLastInspTime(eqId) {
      this.lastInspTimeText = ''
      if (!eqId) return
      const filters = [
        { FieldName: 'EqId', FieldValues: [eqId], Operator: 'Equals' },
      ]
      const cutoff = this.resolveLastInspCutoff()
      if (this.formData.EqInspOrderId) {
        filters.push({
          FieldName: 'EqInspOrderId',
          FieldValues: [this.formData.EqInspOrderId],
          Operator: 'DoesNotEqual',
        })
      }
      // 打开历史单时：取本单之前最近一次，不是设备上全量最新
      if (cutoff) {
        filters.push({
          FieldName: cutoff.field,
          FieldValues: [cutoff.value],
          Operator: 'IsLessThan',
        })
      }
      const body = {
        filterConditions: filters,
        sortConditions: [
          { FieldName: 'StartedAt', Operator: 'DESC' },
          { FieldName: 'EqInspOrderId', Operator: 'DESC' },
        ],
        pageCondition: { PageIndex: 1, PageSize: 1 },
      }
      this.$http.post('/api/MaintMgmt/GetEqInspOrderList', JSON.stringify(body)).then((res) => {
        if (!this.$isApiSuccess(res)) return
        if (this.formData.EqId != eqId) return
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        const row = list[0]
        this.lastInspTimeText = this.formatInspTime(row)
      })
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
        Attachment: [],
      }
      this.choosedEquipmentList = []
      this.lastInspTimeText = ''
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
        if (eq.DeptId && !this.filterDeptId) this.filterDeptId = eq.DeptId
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
        if (!Array.isArray(this.formData.Attachment)) {
          this.$set(this.formData, 'Attachment', [])
        }
        if (this.formData.EqId) {
          this.choosedEquipmentList = [{
            EqId: this.formData.EqId,
            EqCode: this.formData.EqCode,
            EqName: this.formData.EqName,
          }]
          this.loadLastInspTime(this.formData.EqId)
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
    onClassChange(val, name) {
      this.$set(this.formData, 'EqClassId', val || '')
      this.$set(this.formData, 'EqClassName', name || '')
      this.$set(this.formData, 'EqId', '')
      this.$set(this.formData, 'EqCode', '')
      this.$set(this.formData, 'EqName', '')
      this.$set(this.formData, 'EqInspSpecId', '')
      this.$set(this.formData, 'EqInspSpecName', '')
      this.$set(this.formData, 'EqInspDetail', [])
      this.choosedEquipmentList = []
      this.lastInspTimeText = ''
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
      if (row.DeptId) this.filterDeptId = row.DeptId
      this.choosedEquipmentList = [row]
      this.loadLastInspTime(row.EqId)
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
    validateHeader() {
      if (!this.formData.OrderNO) return '请输入单据号'
      if (!this.formData.PlanDate) return '请选择点检日期'
      if (!this.formData.EqId) return '请选择设备'
      if (!this.formData.EqInspSpecId) return '请选择点检规程'
      return ''
    },
    /** 对齐 Web applyStartedFields：提交/保存时写入点检员 */
    applyStartedFields(payload) {
      const data = Object.assign({}, payload)
      data.StartedBy = uni.getStorageSync('UserId')
      if (!data.StartedAt) {
        data.StartedAt = moment().format('YYYY-MM-DD HH:mm:ss')
      }
      data.Attachment = prepareEqAttachments(data.Attachment, 'EqInspOrder', data.EqInspOrderId || 0)
      delete data.OperatorId
      delete data.OperatorName
      delete data.CompletedAt
      delete data.ClosedAt
      return data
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
        } else {
          if (requireFilled) {
            if (!row.EqInspValue && row.EqInspValue !== '0') return `第${i + 1}行结果值不能为空`
            if (result !== 1 && result !== -1) return `第${i + 1}行点检结果未填写`
          }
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
          Attachment: prepareEqAttachments(this.formData.Attachment, 'EqInspOrder', 0),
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
      const msg = this.normalizeInsp(false)
      if (msg) {
        this.showMsg('error', msg)
        return
      }
      this.saving = true
      this.$http.post('/api/MaintMgmt/UpdateEqInspOrder', JSON.stringify(this.applyStartedFields(this.formData))).then((res) => {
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
    submitOrder() {
      if (!this.canSubmit) return
      if (this.canEditHeader) {
        const err = this.validateHeader()
        if (err) {
          this.showMsg('error', err)
          return
        }
      }
      const msg = this.normalizeInsp(true)
      if (msg) {
        this.showMsg('error', msg)
        return
      }
      const id = this.formData.EqInspOrderId
      uni.showModal({
        title: '提示',
        content: '确定提交吗？',
        success: (r) => {
          if (!r.confirm) return
          this.saving = true
          this.$http.post('/api/MaintMgmt/SubmitEqInspOrder', JSON.stringify(this.applyStartedFields(this.formData))).then((res) => {
            this.saving = false
            if (this.$isApiSuccess(res)) {
              this.showMsg('success', '操作成功')
              this.loadById(id)
            } else {
              this.showMsg('error', this.resMessage(res))
            }
          }).catch(() => { this.saving = false })
        },
      })
    },
    unSubmit() {
      if (!this.canUnSubmit) return
      const id = this.formData.EqInspOrderId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: '确定撤销吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.post(`/api/MaintMgmt/UnSubmitEqInspOrder?id=${id}&userId=${userId}`).then((res) => {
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
    audit() {
      if (!this.canAudit) return
      const id = this.formData.EqInspOrderId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: '确定审核吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.post(`/api/MaintMgmt/ReviewEqInspOrder?id=${id}&userId=${userId}`).then((res) => {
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
    unAudit() {
      if (!this.canUnAudit) return
      const id = this.formData.EqInspOrderId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: '确定撤审吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.post(`/api/MaintMgmt/UnReviewEqInspOrder?id=${id}&userId=${userId}`).then((res) => {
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

.detail-spec-inline {
	margin-left: 6px;
	font-size: 12px;
	color: #909399;
	font-weight: normal;
}
</style>
