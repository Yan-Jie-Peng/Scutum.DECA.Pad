<template>
	<view class="container form-container form-container-has-btn eq-form-page eq-form-page--create">
		<uni-forms :modelValue="formData" label-width="100px" label-align="right">
			<uni-forms-item required label="装卸类型">
				<uni-data-select placeholder="请选择装卸类型" :localdata="setupTypeOptions"
					v-model="formData.ToolingSetupType" />
			</uni-forms-item>
			<uni-forms-item required label="生产中心">
				<uni-data-select placeholder="请选择生产中心" :localdata="wcOptions"
					v-model="formData.WorkCenterId" @change="onWcChange" />
			</uni-forms-item>
			<uni-forms-item label="工作单元">
				<uni-data-select placeholder="请选择工作单元" :localdata="wuOptions"
					v-model="formData.WorkUnitId" :disabled="!wuOptions.length" />
			</uni-forms-item>
			<uni-forms-item required label="工具">
				<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
					@iconClick="openToolPop" :modelValue="toolDisplay" placeholder="请选择工具" disabled />
			</uni-forms-item>
			<uni-forms-item label="备注">
				<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注" />
			</uni-forms-item>
		</uni-forms>
		<view class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button class="mybutton" :loading="saving" @click="save">提交</button>
		</view>
		<tooling-pop ref="toolPop" need-setup-only @choose="onToolChoose" />

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import ToolingPop from '@/components/ToolingPop.vue'

export default {
  components: { ToolingPop },
  data() {
    return {
      type: '',
      message: '',
      areaId: '',
      formData: {
        ToolingSetupType: '',
        WorkCenterId: '',
        WorkUnitId: '',
        ToolingId: '',
        ToolingCode: '',
        ToolingName: '',
        Memo: '',
      },
      setupTypeList: [],
      workCenterList: [],
      workUnitList: [],
      saving: false,
    }
  },
  computed: {
    setupTypeOptions() {
      return (this.setupTypeList || []).map((x) => ({
        value: x.EnumValue,
        text: x.DisplayName,
      }))
    },
    wcOptions() {
      return (this.workCenterList || []).map((x) => ({
        value: x.WorkCenterId,
        text: x.WorkCenterName,
      }))
    },
    wuOptions() {
      return (this.workUnitList || []).map((x) => ({
        value: x.WorkUnitId,
        text: x.WorkUnitName,
      }))
    },
    toolDisplay() {
      return `${this.formData.ToolingCode || ''} ${this.formData.ToolingName || ''}`.trim()
    },
  },
  onLoad(option) {
    uni.setNavigationBarTitle({ title: '添加' })
    this.areaId = option.areaId || ''
    this.loadSetupTypes()
    this.loadWorkCenters()
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    loadSetupTypes() {
      this.$http.post('/api/ToolingMgmt/GetToolingSetupTypeList').then((res) => {
        if (this.$isApiSuccess(res)) {
          this.setupTypeList = this.$getApiData(res) || res.data || []
          if (this.setupTypeList.length === 1) {
            this.formData.ToolingSetupType = this.setupTypeList[0].EnumValue
          }
        }
      })
    },
    loadWorkCenters() {
      const body = {
        filterConditions: this.areaId
          ? [{ FieldName: 'AreaId', FieldValues: [Number(this.areaId)], Operator: 'Equals' }]
          : [],
      }
      this.$http.post('/api/FactoryModel/GetWorkCenterList', JSON.stringify(body)).then((res) => {
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res) || res.data || {}
          this.workCenterList = data.Collection || []
          if (this.workCenterList.length === 1) {
            this.formData.WorkCenterId = this.workCenterList[0].WorkCenterId
            this.loadWorkUnits(this.formData.WorkCenterId)
          }
        }
      })
    },
    loadWorkUnits(wcId) {
      if (!wcId) {
        this.workUnitList = []
        return
      }
      const body = {
        filterConditions: [{ FieldName: 'WorkCenterId', FieldValues: [wcId], Operator: 'Equals' }],
      }
      this.$http.post('/api/FactoryModel/GetWorkUnitList', JSON.stringify(body)).then((res) => {
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res) || res.data || {}
          this.workUnitList = data.Collection || []
        }
      })
    },
    onWcChange(val) {
      this.formData.WorkCenterId = val || ''
      this.formData.WorkUnitId = ''
      this.loadWorkUnits(val)
    },
    openToolPop() {
      this.$refs.toolPop.open()
    },
    onToolChoose(row) {
      this.formData.ToolingId = row.ToolingId
      this.formData.ToolingCode = row.ToolingCode
      this.formData.ToolingName = row.ToolingName
    },
    save() {
      if (this.formData.ToolingSetupType === '' || this.formData.ToolingSetupType == null) {
        return this.showMsg('error', '请选择装卸类型')
      }
      if (!this.formData.WorkCenterId) return this.showMsg('error', '请选择生产中心')
      if (!this.formData.ToolingId) return this.showMsg('error', '请选择工具')
      if (this.saving) return
      const payload = {
        ToolingSetupType: this.formData.ToolingSetupType,
        WorkCenterId: this.formData.WorkCenterId,
        WorkUnitId: this.formData.WorkUnitId || 0,
        ToolingId: this.formData.ToolingId,
        Memo: this.formData.Memo || '',
        OperatorId: uni.getStorageSync('UserId'),
      }
      this.saving = true
      this.$http.post('/api/ToolingMgmt/StartToolingSetup', JSON.stringify(payload)).then((res) => {
        this.saving = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '上机成功')
          setTimeout(() => uni.navigateBack(), 800)
        } else {
          this.showMsg('error', this.resMessage(res))
        }
      }).catch(() => { this.saving = false })
    },
  },
}
</script>

<style>
@import '@/common/css/eqFormPage.css';
</style>
