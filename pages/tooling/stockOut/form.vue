<template>
	<view class="container form-container form-container-has-btn eq-form-page eq-form-page--create">
		<uni-forms :modelValue="formData" label-width="100px" label-align="right">
			<uni-forms-item required label="存储区">
				<uni-data-select placeholder="请选择存储区" :localdata="zoneOptions"
					v-model="formData.StorageZoneId" @change="onZoneChange" />
			</uni-forms-item>
			<uni-forms-item required label="存储单元">
				<uni-data-select placeholder="请选择存储单元" :localdata="unitOptions"
					v-model="formData.StorageUnitId" :disabled="!unitOptions.length" @change="onUnitChange" />
			</uni-forms-item>
			<uni-forms-item required label="库位">
				<uni-data-select placeholder="请选择库位" :localdata="cellOptions"
					v-model="formData.StorageCellId" :disabled="!cellOptions.length" />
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
		<tooling-pop ref="toolPop" has-storage-only @choose="onToolChoose" />
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import ToolingPop from '@/components/ToolingPop.vue'
import moment from '@/common/js/moment.js'

export default {
  components: { ToolingPop },
  data() {
    return {
      type: '',
      message: '',
      formData: {
        StorageZoneId: '',
        StorageUnitId: '',
        StorageCellId: '',
        ToolingId: '',
        ToolingCode: '',
        ToolingName: '',
        Memo: '',
        ToolingStockBizType: 2,
      },
      zoneList: [],
      unitList: [],
      cellList: [],
      saving: false,
    }
  },
  computed: {
    zoneOptions() {
      return (this.zoneList || []).map((z) => ({
        value: z.StorageZoneId,
        text: z.StorageZoneName,
      }))
    },
    unitOptions() {
      return (this.unitList || []).map((u) => ({
        value: u.StorageUnitId,
        text: u.StorageUnitName,
      }))
    },
    cellOptions() {
      return (this.cellList || []).map((c) => ({
        value: c.StorageCellId,
        text: c.StorageCellName,
      }))
    },
    toolDisplay() {
      return `${this.formData.ToolingCode || ''} ${this.formData.ToolingName || ''}`.trim()
    },
  },
  onLoad() {
    uni.setNavigationBarTitle({ title: '添加出库' })
    this.loadZones()
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    loadZones() {
      this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({
        filterConditions: [],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        this.zoneList = (list || []).filter((z) => z.HasStorageUnit)
        if (this.zoneList.length === 1) {
          this.formData.StorageZoneId = this.zoneList[0].StorageZoneId
          this.loadUnits(this.formData.StorageZoneId)
        }
      })
    },
    loadUnits(zoneId) {
      this.unitList = []
      this.cellList = []
      if (!zoneId) return
      this.$http.post('/api/FactoryModel/GetStorageUnitList', JSON.stringify({
        filterConditions: [{ FieldName: 'StorageZoneId', FieldValues: [zoneId], Operator: 'Equals' }],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const data = this.$getApiData(res) || {}
        this.unitList = Array.isArray(data) ? data : (data.Collection || [])
        if (this.unitList.length === 1) {
          this.formData.StorageUnitId = this.unitList[0].StorageUnitId
          this.applyCells(this.formData.StorageUnitId)
        }
      })
    },
    applyCells(unitId) {
      this.cellList = []
      this.formData.StorageCellId = ''
      const hit = (this.unitList || []).find((u) => u.StorageUnitId == unitId)
      this.cellList = (hit && hit.StorageCell) ? hit.StorageCell : []
      if (this.cellList.length === 1) {
        this.formData.StorageCellId = this.cellList[0].StorageCellId
      }
    },
    onZoneChange(val) {
      this.formData.StorageZoneId = val || ''
      this.formData.StorageUnitId = ''
      this.formData.StorageCellId = ''
      this.loadUnits(val)
    },
    onUnitChange(val) {
      this.formData.StorageUnitId = val || ''
      this.applyCells(val)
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
      if (!this.formData.StorageZoneId) return this.showMsg('error', '请选择存储区')
      if (!this.formData.StorageUnitId) return this.showMsg('error', '请选择存储单元')
      if (!this.formData.StorageCellId) return this.showMsg('error', '请选择库位')
      if (!this.formData.ToolingId) return this.showMsg('error', '请选择工具')
      if (this.saving) return
      const payload = {
        ToolingStockBizType: 2,
        StorageZoneId: this.formData.StorageZoneId,
        StorageUnitId: this.formData.StorageUnitId,
        StorageCellId: this.formData.StorageCellId,
        ToolingId: this.formData.ToolingId,
        Memo: this.formData.Memo || '',
        OperatedBy: uni.getStorageSync('UserId'),
        OperatedAt: moment().format('YYYY-MM-DD HH:mm:ss'),
      }
      this.saving = true
      this.$http.post('/api/ToolingMgmt/OutboundTooling', JSON.stringify(payload)).then((res) => {
        this.saving = false
        if (this.$isApiSuccess(res)) {
          this.showMsg('success', '保存成功')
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
