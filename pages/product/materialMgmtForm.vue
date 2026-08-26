<template>
	<view class="container">
		<view class="form-container">
			<uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="100px" label-align="right"
				class="form-container-has-btn" style="padding-bottom: calc(env(safe-area-inset-bottom) + 80px)">
				<uni-forms-item label="制造订单">
					<uni-easyinput type="text" v-model="formData.MfgOrderNo" disabled />
				</uni-forms-item>
				<uni-forms-item required label="物料" name="InventoryId">
					<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
						v-model="formData.InventoryName" placeholder="请选择物料" disabled @iconClick="openProductPop" />
				</uni-forms-item>
				<uni-forms-item :required="batchRequired" label="批次号" name="BatchNo">
					<uni-easyinput type="text" v-model="formData.BatchNo" placeholder="请输入批次号" />
				</uni-forms-item>
				<uni-forms-item required :label="qtyLabel" :name="qtyField">
					<uni-easyinput type="digit" v-model="formData[qtyField]" placeholder="请输入数量" />
				</uni-forms-item>
				<uni-forms-item v-if="formType === 'consume'" required label="耗料方式" name="ConsumptionMode">
					<uni-data-select placeholder="请选择" v-model="formData.ConsumptionMode"
						:localdata="consumptionModeOptions"></uni-data-select>
				</uni-forms-item>
				<uni-forms-item v-if="formType === 'return'" label="退料原因" name="ReturnReason">
					<uni-easyinput type="textarea" v-model="formData.ReturnReason" placeholder="请输入退料原因" />
				</uni-forms-item>
				<uni-forms-item v-if="formType !== 'return'" label="备注" name="Memo">
					<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注" />
				</uni-forms-item>
			</uni-forms>
			<view class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
				<button class="mybutton" :loading="submitting" @click="saveEdit">确定</button>
			</view>
		</view>

		<product-pop :hasList="false" :IsSingle="true" :showValue2.sync="showProductPop" @chooseData="onProductChoose"
			:choosedDataList="choosedProductList"></product-pop>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
const FORM_META = {
	call: {
		title: '备料',
		qtyField: 'RequestQty',
		qtyLabel: '数量',
		batchRequired: false,
		getApi: '/api/RawMaterialMgmt/GetMaterialRequirementById',
		createApi: '/api/RawMaterialMgmt/CreateMaterialRequirement',
		updateApi: '/api/RawMaterialMgmt/UpdateMaterialRequirement',
		userField: 'RequestByUserID',
		timeField: 'RequestAt'
	},
	receive: {
		title: '收料',
		qtyField: 'ReceivedQty',
		qtyLabel: '数量',
		batchRequired: true,
		getApi: '/api/RawMaterialMgmt/GetMaterialReciveById',
		createApi: '/api/RawMaterialMgmt/CreateMaterialRecive',
		updateApi: '/api/RawMaterialMgmt/UpdateMaterialRecive',
		userField: 'ReceivedByUserID',
		timeField: 'ReceivedAt'
	},
	consume: {
		title: '耗料',
		qtyField: 'ConsumedQty',
		qtyLabel: '数量',
		batchRequired: true,
		getApi: '/api/RawMaterialMgmt/GetMaterialConsumptionById',
		createApi: '/api/RawMaterialMgmt/CreateMaterialConsumption',
		updateApi: '/api/RawMaterialMgmt/UpdateMaterialConsumption',
		userField: 'ConsumedByUserID',
		timeField: 'ConsumedAt'
	},
	return: {
		title: '退料',
		qtyField: 'ReturnQty',
		qtyLabel: '数量',
		batchRequired: true,
		getApi: '/api/RawMaterialMgmt/GetMaterialReturnById',
		createApi: '/api/RawMaterialMgmt/CreateMaterialReturn',
		updateApi: '/api/RawMaterialMgmt/UpdateMaterialReturn',
		userField: 'ReturnByUserID',
		timeField: 'ReturnAt'
	}
};

export default {
	data() {
		return {
			formType: 'call',
			recordId: '',
			submitting: false,
			showProductPop: false,
			choosedProductList: [],
			ConsumptionModeList: [],
			type: '',
			message: '',
			formData: {
				Id: null,
				MfgOrderId: null,
				MfgOrderNo: '',
				InventoryId: null,
				InventoryName: '',
				BatchNo: '',
				RequestQty: '',
				ReceivedQty: '',
				ConsumedQty: '',
				ReturnQty: '',
				ConsumptionMode: null,
				ReturnReason: '',
				Memo: ''
			},
			rules: {}
		};
	},
	computed: {
		meta() {
			return FORM_META[this.formType] || FORM_META.call;
		},
		qtyField() {
			return this.meta.qtyField;
		},
		qtyLabel() {
			return this.meta.qtyLabel;
		},
		batchRequired() {
			return this.meta.batchRequired;
		},
		consumptionModeOptions() {
			return (this.ConsumptionModeList || []).map((item) => ({
				value: item.EnumValue,
				text: item.DisplayName
			}));
		}
	},
	onLoad(option) {
		this.formType = option.type || 'call';
		this.recordId = option.id || '';
		this.formData.MfgOrderId = option.mfgOrderId || null;
		this.formData.MfgOrderNo = option.mfgOrderNo ? decodeURIComponent(option.mfgOrderNo) : '';
		this.buildRules();
		this.loadConsumptionModeList();
		const title = (this.recordId ? '编辑' : '添加') + this.meta.title;
		uni.setNavigationBarTitle({ title });
		if (this.recordId) {
			this.getDetail(this.recordId);
		}
	},
	methods: {
		buildRules() {
			const rules = {
				InventoryId: { rules: [{ required: true, errorMessage: '请选择物料' }] },
				[this.qtyField]: { rules: [{ required: true, errorMessage: '请填写数量' }] }
			};
			if (this.batchRequired) {
				rules.BatchNo = { rules: [{ required: true, errorMessage: '请输入批次号' }] };
			}
			if (this.formType === 'consume') {
				rules.ConsumptionMode = { rules: [{ required: true, errorMessage: '请选择耗料方式' }] };
			}
			this.rules = rules;
		},
		loadConsumptionModeList() {
			if (this.formType !== 'consume') return;
			this.$http.post('/api/RawMaterialMgmt/GetConsumptionModeList', JSON.stringify({})).then((res) => {
				if (this.$isApiSuccess(res)) {
					this.ConsumptionModeList = this.$getApiData(res) || [];
				}
			});
		},
		getDetail(id) {
			uni.showLoading({ title: '加载中' });
			this.$http.get(this.meta.getApi, { id }).then((res) => {
				uni.hideLoading();
				if (this.$isApiSuccess(res)) {
					const result = this.$getApiData(res) || {};
					this.formData = Object.assign({}, this.formData, result);
					if (result.InventoryId) {
						this.choosedProductList = [{
							InventoryId: result.InventoryId,
							InventoryName: result.InventoryName
						}];
					}
				}
			}).catch(() => uni.hideLoading());
		},
		openProductPop() {
			this.choosedProductList = this.formData.InventoryId ? [{
				InventoryId: this.formData.InventoryId,
				InventoryName: this.formData.InventoryName
			}] : [];
			this.showProductPop = true;
		},
		onProductChoose(list) {
			if (!list || !list.length) return;
			const row = list[0];
			this.formData.InventoryId = row.InventoryId;
			this.formData.InventoryName = row.InventoryName;
			this.choosedProductList = list;
		},
		saveEdit() {
			this.$refs.form.validate().then(() => {
				if (this.submitting) return;
				this.submitting = true;
				const payload = { ...this.formData };
				payload.MfgOrderId = this.formData.MfgOrderId;
				payload.MfgOrderNo = this.formData.MfgOrderNo;
				payload[this.meta.userField] = uni.getStorageSync('UserId');
				payload[this.meta.timeField] = (this.$moment && this.$moment().format('YYYY-MM-DD HH:mm:ss')) || '';
				if (payload[this.qtyField] != null && payload[this.qtyField] !== '') {
					payload[this.qtyField] = Number(payload[this.qtyField]);
				}
				const isEdit = !!this.recordId || !!payload.Id;
				if (!isEdit) {
					delete payload.Id;
				}
				const url = isEdit ? this.meta.updateApi : this.meta.createApi;
				this.$http.post(url, JSON.stringify(payload)).then((res) => {
					this.submitting = false;
					if (this.$isApiSuccess(res)) {
						this.type = 'success';
						this.message = '保存成功';
						if (this.$refs.popup) this.$refs.popup.open();
						uni.$emit('refreshMaterialMgmtDetail');
						setTimeout(() => uni.navigateBack(), 600);
					} else {
						this.type = 'error';
						this.message = (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '保存失败';
						if (this.$refs.popup) this.$refs.popup.open();
					}
				}).catch(() => {
					this.submitting = false;
				});
			}).catch(() => {});
		}
	}
};
</script>
