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
					<uni-forms-item required label="保养日期">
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
				<view class="form-field-col">
					<uni-forms-item label="上次保养时间">
						<uni-easyinput :modelValue="lastMaintTimeText || '-'" disabled />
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
				source-type="EqMaintOrder"
				:source-id="formData.EqMaintOrderId || 0"
			/>
		</view>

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
      filterDeptId: '',
      choosedEquipmentList: [],
      lastMaintTimeText: '',
    }
  },
  computed: {
    orderStatus() {
      return String(this.formData.EqMaintOrderStatus || '100')
    },
    detailList() {
      return this.formData.EqMaintOrderDetail || []
    },
    isWorkableStatus() {
      return this.orderStatus === '100' || this.orderStatus === '200'
    },
    canEditHeader() {
      return this.mode !== 'view' && this.isWorkableStatus
        && (!this.formData.EqMaintOrderId || this.mode === 'edit' || this.mode === 'add')
    },
    canEditBody() {
      return this.mode !== 'view' && !!this.formData.EqMaintOrderId && this.isWorkableStatus
    },
    canEditImage() {
      return this.mode !== 'view' && this.isWorkableStatus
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
    canSave() {
      return (this.canEditHeader || this.canEditBody) && !this.DisabledBtn('EQP.EqMaintOrder.Edit')
    },
    canSubmit() {
      return !!this.formData.EqMaintOrderId && this.isWorkableStatus
        && !this.DisabledBtn('EQP.EqMaintOrder.Submit')
    },
    canUnSubmit() {
      return !!this.formData.EqMaintOrderId && this.orderStatus === '300'
        && !this.DisabledBtn('EQP.EqMaintOrder.UnSubmit')
    },
    canAudit() {
      return !!this.formData.EqMaintOrderId && this.orderStatus === '300'
        && !this.DisabledBtn('EQP.EqMaintOrder.Audit')
    },
    canUnAudit() {
      return !!this.formData.EqMaintOrderId && this.orderStatus === '400'
        && !this.DisabledBtn('EQP.EqMaintOrder.UnAudit')
    },
    canDelete() {
      return !!this.formData.EqMaintOrderId && this.isWorkableStatus
        && !this.DisabledBtn('EQP.EqMaintOrder.Delete')
    },
    showActions() {
      return this.canSave || this.canSubmit || this.canUnSubmit || this.canAudit || this.canUnAudit || this.canDelete
    },
    eqDisplay() {
      return `${this.formData.EqCode || ''} ${this.formData.EqName || ''}`.trim()
    },
    planDateDisplay() {
      if (!this.formData.PlanDate) return '-'
      return moment(this.formData.PlanDate).format('YYYY-MM-DD')
    },
    specOptions() {
      return (this.specList || []).map((s) => ({
        value: s.EqMaintSpecId,
        text: [s.EqMaintSpecCode, s.EqMaintSpecName, s.EqMaintSpecVersion].filter(Boolean).join('-'),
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
      this.$http.post('/api/MaintMgmt/GetEqClassList', JSON.stringify({
        filterConditions: [],
        sortConditions: [],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const data = this.$getApiData(res) || {}
        this.classList = Array.isArray(data) ? data : (data.Collection || [])
      })
    },
    formatMaintTime(row) {
      if (!row || !row.StartedAt) return ''
      const m = moment(row.StartedAt)
      return m.isValid() ? m.format('YYYY-MM-DD HH:mm') : String(row.StartedAt)
    },
    /** 历史单取「本单之前」；新建单取设备最新一次 */
    resolveLastMaintCutoff() {
      const id = this.formData.EqMaintOrderId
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
      return { field: 'EqMaintOrderId', value: id }
    },
    loadLastMaintTime(eqId) {
      this.lastMaintTimeText = ''
      if (!eqId) return
      const filters = [
        { FieldName: 'EqId', FieldValues: [eqId], Operator: 'Equals' },
      ]
      const cutoff = this.resolveLastMaintCutoff()
      if (this.formData.EqMaintOrderId) {
        filters.push({
          FieldName: 'EqMaintOrderId',
          FieldValues: [this.formData.EqMaintOrderId],
          Operator: 'DoesNotEqual',
        })
      }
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
          { FieldName: 'EqMaintOrderId', Operator: 'DESC' },
        ],
        pageCondition: { PageIndex: 1, PageSize: 1 },
      }
      this.$http.post('/api/MaintMgmt/GetEqMaintOrderList', JSON.stringify(body)).then((res) => {
        if (!this.$isApiSuccess(res)) return
        if (this.formData.EqId != eqId) return
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        this.lastMaintTimeText = this.formatMaintTime(list[0])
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
        Attachment: [],
      }
      this.choosedEquipmentList = []
      this.lastMaintTimeText = ''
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
        if (eq.DeptId && !this.filterDeptId) this.filterDeptId = eq.DeptId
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
        if (!Array.isArray(this.formData.Attachment)) {
          this.$set(this.formData, 'Attachment', [])
        }
        if (this.formData.EqId) {
          this.choosedEquipmentList = [{
            EqId: this.formData.EqId,
            EqCode: this.formData.EqCode,
            EqName: this.formData.EqName,
          }]
          this.loadLastMaintTime(this.formData.EqId)
        } else {
          this.lastMaintTimeText = ''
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
    onClassChange(val, name) {
      this.$set(this.formData, 'EqClassId', val || '')
      this.$set(this.formData, 'EqClassName', name || '')
      this.$set(this.formData, 'EqId', '')
      this.$set(this.formData, 'EqCode', '')
      this.$set(this.formData, 'EqName', '')
      this.$set(this.formData, 'EqMaintSpecId', '')
      this.$set(this.formData, 'EqMaintSpecName', '')
      this.$set(this.formData, 'EqMaintOrderDetail', [])
      this.choosedEquipmentList = []
      this.lastMaintTimeText = ''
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
      this.loadLastMaintTime(row.EqId)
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
      if (!this.formData.PlanDate) return '请选择保养日期'
      if (!this.formData.EqId) return '请选择设备'
      if (!this.formData.EqMaintSpecId) return '请选择保养规程'
      return ''
    },
    normalizeMaint(requireFilled) {
      const list = this.formData.EqMaintOrderDetail || []
      for (let i = 0; i < list.length; i++) {
        const row = list[i]
        if (requireFilled && row.IsDone !== true && row.IsDone !== false) {
          return `第${i + 1}行保养结果未填写`
        }
      }
      return ''
    },
    /** 对齐 Web applyStartedFields：提交/保存时写入保养员 */
    applyStartedFields(payload) {
      const data = Object.assign({}, payload)
      data.StartedBy = uni.getStorageSync('UserId')
      if (!data.StartedAt) {
        data.StartedAt = moment().format('YYYY-MM-DD HH:mm:ss')
      }
      data.Attachment = prepareEqAttachments(data.Attachment, 'EqMaintOrder', data.EqMaintOrderId || 0)
      delete data.OperatorId
      delete data.OperatorName
      delete data.CompletedAt
      delete data.ClosedAt
      return data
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
          Attachment: prepareEqAttachments(this.formData.Attachment, 'EqMaintOrder', 0),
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
      const msg = this.normalizeMaint(false)
      if (msg) {
        this.showMsg('error', msg)
        return
      }
      this.saving = true
      this.$http.post('/api/MaintMgmt/UpdateEqMaintOrder', JSON.stringify(this.applyStartedFields(this.formData))).then((res) => {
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
    submitOrder() {
      if (!this.canSubmit) return
      if (this.canEditHeader) {
        const err = this.validateHeader()
        if (err) {
          this.showMsg('error', err)
          return
        }
      }
      const msg = this.normalizeMaint(true)
      if (msg) {
        this.showMsg('error', msg)
        return
      }
      const id = this.formData.EqMaintOrderId
      uni.showModal({
        title: '提示',
        content: '确定提交吗？',
        success: (r) => {
          if (!r.confirm) return
          this.saving = true
          this.$http.post('/api/MaintMgmt/SubmitEqMaintOrder', JSON.stringify(this.applyStartedFields(this.formData))).then((res) => {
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
      const id = this.formData.EqMaintOrderId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: '确定撤销吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.post(`/api/MaintMgmt/UnSubmitEqMaintOrder?id=${id}&userId=${userId}`).then((res) => {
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
      const id = this.formData.EqMaintOrderId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: '确定审核吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.post(`/api/MaintMgmt/ReviewEqMaintOrder?id=${id}&userId=${userId}`).then((res) => {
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
      const id = this.formData.EqMaintOrderId
      const userId = uni.getStorageSync('UserId')
      uni.showModal({
        title: '提示',
        content: '确定撤审吗？',
        success: (r) => {
          if (!r.confirm) return
          this.$http.post(`/api/MaintMgmt/UnReviewEqMaintOrder?id=${id}&userId=${userId}`).then((res) => {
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
