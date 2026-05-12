<template>
	<view class="container form-container form-container-has-btn"
		:style="{ paddingBottom: pageDisabled&&formData.InspOrderStatus!=400&&formData.InspOrderStatus!=500?'calc(100px + env(safe-area-inset-bottom))':pageDisabled&&(formData.InspOrderStatus!=400||formData.InspOrderStatus!=500)?'calc(env(safe-area-inset-bottom))':'calc(80px + env(safe-area-inset-bottom))' }">
		<uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="100px" label-align="right">
			<view style="display: flex;flex-wrap: wrap;">
				<uni-forms-item required label="质检单号" name="InspOrderNo">
					<uni-easyinput type="text" v-model="formData.InspOrderNo" placeholder="单据号" disabled />
				</uni-forms-item>
				<uni-forms-item required label="工单号" name="WorkOrderNo">
					<uni-easyinput :class="pageDisabled ? '' : 'input-readonly input-readonly-suffix'" type="text"
						suffixIcon="search" @iconClick="openWorkOrderPop" v-model="formData.WorkOrderNo"
						placeholder="请选择生产工单" disabled />
				</uni-forms-item>
				<uni-forms-item required label="产品编码" name="InventoryCode">
					<uni-easyinput type="text" v-model="formData.InventoryCode" placeholder="产品编码" disabled />
				</uni-forms-item>
				<uni-forms-item required label="产品名称" name="InventoryName">
					<uni-easyinput type="text" v-model="formData.InventoryName" placeholder="产品名称" disabled />
				</uni-forms-item>
				<uni-forms-item label="产品规格" name="InventoryModelNo">
					<uni-easyinput type="text" v-model="formData.InventoryModelNo" placeholder="产品规格" disabled />
				</uni-forms-item>
				<uni-forms-item required label="质检类型" name="InspType" v-if="from=='workOrderDetail'">
					<uni-data-select placeholder="请选择质检类型" v-model="formData.InspType" :localdata="InspTypeList"
						:disabled="pageDisabled" @change="changeInspType" />
				</uni-forms-item>
				<!-- <uni-forms-item required label="单据日期" name="InspOrderDate">
          <uni-datetime-picker type="date" v-model="formData.InspOrderDate" placeholder="请选择日期" :disabled="pageDisabled" />
        </uni-forms-item> -->
				<uni-forms-item required label="质检规程" name="SipId">
					<uni-easyinput :class="pageDisabled ? '' : 'input-readonly input-readonly-suffix'" type="text"
						suffixIcon="search" @iconClick="openSipPop" v-model="formData.SipName" placeholder="请选择质检规程"
						disabled />
				</uni-forms-item>
				<uni-forms-item required label="抽样数量" name="Qty">
					<uni-easyinput type="number" v-model="formData.Qty" placeholder="抽样数量" :disabled="pageDisabled" />
				</uni-forms-item>
				<uni-forms-item required label="合格数量" name="QualifiedQty">
					<uni-easyinput type="number" v-model="formData.QualifiedQty" placeholder="合格数量"
						:disabled="pageDisabled" />
				</uni-forms-item>
				<uni-forms-item :required="item.IsKey" :label="item.PropName" v-for="(item, idx) in propItems"
					:key="idx" :name="'PropName'+idx">
					<uni-easyinput type="text" v-model="item.PropValue" placeholder="请输入" :disabled="pageDisabled" />
				</uni-forms-item>
				<uni-forms-item label="备注" name="Memo" style="width: 100%;">
					<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注"
						:disabled="pageDisabled" />
				</uni-forms-item>
			</view>
		</uni-forms>
		<view style="padding: 10px 20px 0 20px;">
			<!--  <view class="data-out">
        <view class="content-title">操作记录
          <i class="scutumfont scutum-a-2-shujushousuo icon-add" v-if="expandOR" @click="expandOR = false"></i>
          <i class="scutumfont scutum-a-2-shujudankai icon-add" v-else @click="expandOR = true"></i>
        </view>
        <view class="table-out" style="background:inherit;" v-show="expandOR">
          <view class="item-container" v-for="item,index in OperationRecordList" :key="index">
            <view style="display:flex;padding:0 10px;justify-content: space-between;align-items: center;line-height: 24px;">
              <view>{{moment1(item.OpDateTime)}}</view>
              <view>{{ item.InspOrderStatus==100 ? '创建' : item.InspOrderStatus==200 ? '启动' : item.InspOrderStatus==300 ? '提交' : item.InspOrderStatus==400 ? '评审' : item.InspOrderStatus==500 ? '关闭' : '-' }}质检单</view>
              <view>{{item.OpUserName}}</view>
            </view>
          </view>
          <view v-show="OperationRecordList.length==0" class="no-data-out">
            <no-data></no-data>
          </view>

        </view>
      </view> -->
			<!-- 检测项目 -->
			<view class="insp-section" v-if="formData.SipName">
				<view class="section-title">检测项目</view>
				<view class="section-content" v-if="inspectionItems.length > 0">
					<view v-for="(item, idx) in inspectionItems" :key="'item-' + idx" class="insp-card">
						<view class="insp-card-header">
							<view class="header-top" style="min-width: 90px;margin-right: 10px;">
								<view class="insp-card-defectnum" v-show="item.InspResult==-1"
									@click.stop="openDefectPop(idx)">{{item.InspOrderDefect.length}}</view>
								<!-- <text class="insp-card-flag" v-if="item.IsSpcItem">*</text>  -->
								<text class="insp-card-title">{{ item.InspItemName }}</text>
							</view>
							<view class="target-row" style="min-width: calc(100% - 350px);margin-right: 10px;">
								<view class="target-cell">
									<text class="target-key">目标:</text>
									<text
										class="target-val">{{ item.ValueType==1000&& item.NominalValue==1?'合格':item.NominalValue != null ? item.NominalValue : '--' }}</text>
								</view>
								<!-- <view class="target-sep">|</view> -->
								<view class="target-cell">
									<text class="target-key">下限LSL:</text>
									<text class="target-val">{{ item.LslValue != null ? item.LslValue : '--' }}</text>
								</view>
								<!-- <view class="target-sep">|</view> -->

								<view class="target-cell">
									<text class="target-key">上限USL:</text>
									<text class="target-val">{{ item.UslValue != null ? item.UslValue : '--' }}</text>
								</view>
							</view>
							<view class="value-result-row" style="min-width: 230px;">
								<view style="display: flex;align-items: center;flex: 1;position:relative;width: 142px;">
									<view class="value-label">检测值</view>
									<view style="width:calc(100% - 50px);position: relative;">
										<switch style="padding-top: 0;" :disabled="pageDisabled"
											:checked="item.InspItemValue==1"
											@change="(e)=>{item.InspItemValue=e.target.value?1:0}"
											v-if="item.ValueType==1000" />
										<uni-easyinput class="value-input" type="number" v-model="item.InspItemValue"
											placeholder="请输入检测值" :disabled="pageDisabled" v-else-if="item.ValueType==2000"
											@change="changeInspItemValue(item)" />
										<uni-easyinput class="value-input" type="text" v-model="item.InspItemValue"
											placeholder="请输入检测值" :disabled="pageDisabled" v-else />
									</view>	
									
								</view>
								<radio-group class="result-radio-row"
									:key="'insp-result-' + idx + '-' + item.InspResult" :value="String(item.InspResult)"
									@change="() => {}">
									<label class="result-radio-label unqualified"
										:class="item.InspResult == -1 ? 'active' : ''"
										@tap="toggleResult(item, idx, -1)">
										<radio value="-1" :checked="item.InspResult == -1" :disabled="pageDisabled" />
										NG
									</label>
									<label class="result-radio-label qualified"
										:class="item.InspResult == 1 ? 'active' : ''" @tap="toggleResult(item, idx, 1)">
										<radio value="1" :checked="item.InspResult == 1" :disabled="pageDisabled" />
										OK
									</label>
								</radio-group>
							</view>
						</view>
						<view class="insp-card-body">
							<!-- 检验缺陷记录 -->
							<view class="defect-block" v-if="item.InspResult == -1&&(item.InspOrderDefect)">
								<view class="defect-header" @click="toggleDefect(idx)">
									<!-- <uni-icons class="defect-arrow" :type="item.defectOpen ? 'arrowdown' : 'arrowright'"
										color="#999" size="18"></uni-icons> -->
									<text class="defect-title">
										<text>检验缺陷记录</text>
										<text class="defect-add" @click.stop="openDefectPop(idx)" v-if="!pageDisabled">
											<i class="scutumfont scutum-unfolded-s icon-add"></i>
										</text></text>

								</view>
								<view class="defect-list" v-show="item.InspOrderDefect&&item.InspOrderDefect.length>0">
									<view v-for="(def, di) in (item.InspOrderDefect || [])"
										:key="def.InspDefectId || def.DefectId || ('d-' + di)" class="defect-item">
										<view class="delete-item scutum-jianshao1 scutumfont"
											@click="removeDefect(idx, di)" v-if="!pageDisabled"></view>
										<text class="defect-name-underline"
											@click="showDefectDetail(def)">{{ def.InspDefectName || def.DefectName || '--' }}</text>
										<uni-easyinput class="defect-qty" type="digit" v-model="def.InspDefectQty"
											placeholder="数量" :disabled="pageDisabled" />
									</view>
									<!-- <view v-show="item.InspOrderDefect.length==0" class="no-data-out">
										<no-data></no-data>
									</view> -->
								</view>
							</view>
						</view>
					</view>
				</view>

				<view v-show="inspectionItems.length==0" class="no-data-out">
					<no-data></no-data>
				</view>
			</view>
		</view>

		<view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)"
			v-show="pageDisabled&&formData.InspOrderStatus&&formData.InspOrderStatus!=400&&formData.InspOrderStatus!=500">
			<view class="do-action-btn" style="background-color: var(--color-status-purple);"
				:disabled="(formData.InspOrderStatus!=100||DisabledBtn('WOM.WorkOrder.Exec'))?1:''"
				@click="doAction('start')">启动</view>
			<view class="do-action-btn" style="background-color: var(--color-status-purple);"
				:disabled="formData.InspOrderStatus!=200||DisabledBtn('WOM.WorkOrder.Exec')?1:''"
				@click="doAction('submit')">提交</view>
			<view class="do-action-btn" style="background-color: var(--color-status-purple);"
				:disabled="(formData.InspOrderStatus!=300||DisabledBtn('WOM.WorkOrder.Exec'))?1:''"
				@click="doAction('unsubmit')">撤销</view>
			<view class="do-action-btn" style="background-color: var(--color-status-green);"
				:disabled="(formData.InspOrderStatus!=300||DisabledBtn('WOM.WorkOrder.Exec'))?1:''"
				@click="doAction('review')">评审</view>
			<view class="do-action-btn" style="background-color: var(--color-status-gray);"
				:disabled="(formData.InspOrderStatus!=200||DisabledBtn('WOM.WorkOrder.Exec'))?1:''"
				@click="doAction('close')">关闭</view>
		</view>
		<view class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button @click="saveEdit" class="mybutton"
				v-show="!pageDisabled">{{ $t('Message.Operator_Submit') }}</button>
		</view>

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>

		<work-order-pop :AreaId="AreaId" :showValue2.sync="showWorkOrderPop" @chooseData="onWorkOrderChoose"
			:choosedDataList="choosedWorkOrderList"></work-order-pop>
		<sip-pop :showValue2.sync="showSipPop" @chooseData="onSipChoose" :choosedDataList="choosedSipList"
			:InventoryId="formData.InventoryId" :InspType="formData.InspType"></sip-pop>
		<insp-defect-pop :showValue2.sync="showDefectPop" @chooseData="onDefectChoose"
			:choosedDefectList="currentDefectList" :InspItemId="InspItemId"></insp-defect-pop>
	</view>
</template>

<script>
	import moment from '@/common/js/moment.js'
	import WorkOrderPop from '@/components/WorkOrderPop.vue';
	import SipPop from '@/components/SipPop.vue';
	import InspDefectPop from '@/components/InspDefectPop.vue';

	export default {
		components: {
			WorkOrderPop,
			SipPop,
			InspDefectPop
		},
		data() {
			return {
				loadingSubmit: false,
				pageDisabled: false,
				type: '',
				message: '',
				showWorkOrderPop: false,
				showSipPop: false,
				showDefectPop: false,
				choosedWorkOrderList: [],
				choosedSipList: [],
				currentDefectItemIdx: -1,
				currentDefectList: [],
				formData: {
					InspOrderNo: '',
					InspOrderDate: '',
					WorkOrderNo: '',
					WorkOrderId: null,
					InventoryName: '',
					InventoryModelNo: '',
					InventoryId: null,
					InspType: '',
					InspTypeName: '',
					SipId: null,
					SipName: '',
					Qty: "",
					QualifiedQty: "",
					Memo: ''
				},
				rules: {
					InspOrderNo: {
						rules: [{
							required: true,
							errorMessage: '请输入单据号'
						}]
					},
					InspOrderDate: {
						rules: [{
							required: true,
							errorMessage: '请选择单据日期'
						}]
					},
					WorkOrderNo: {
						rules: [{
							required: true,
							errorMessage: '请选择生产工单'
						}]
					},
					InventoryName: {
						rules: [{
							required: true,
							errorMessage: '请选择产品名称'
						}]
					},
					// InventoryModelNo: {
					//   rules: [{
					//     required: true,
					//     errorMessage: '请选择产品规格'
					//   }]
					// },
					Qty: {
						rules: [{
							required: true,
							errorMessage: '请输入数量'
						}]
					},
					QualifiedQty: {
						rules: [{
							required: true,
							errorMessage: '请输入合格数量'
						}]
					},
					InspType: {
						rules: [{
							required: true,
							errorMessage: '请选择质检类型'
						}]
					},
					SipId: {
						rules: [{
							required: true,
							errorMessage: '请选择质检规程'
						}]
					}
				},
				InspTypeList: [],
				inspectionItems: [],
				propItems: [],
				InspOrderId: null,
				operation: '添加',
				InspItemId: null,
				expandOR: false,
				from: '',
				AreaId: "",
				// OperationRecordList: [],
				OperationRecordList: [{
					OpUserName: "张三",
					OpDateTime: "2026-04-16 10:00:00",
					InspOrderStatus: 100
				}, {
					OpUserName: "李四",
					OpDateTime: "2026-04-16 10:00:00",
					InspOrderStatus: 200
				}, {
					OpUserName: "王五",
					OpDateTime: "2026-04-16 10:00:00",
					InspOrderStatus: 300
				}, {
					OpUserName: "赵六",
					OpDateTime: "2026-04-16 10:00:00",
					InspOrderStatus: 400
				}],
			};
		},
		onReady() {
			uni.hideLoading();
		},
		onLoad(option) {
			this.AreaId = option.AreaId
			if (option.type === '编辑' && option.id) {
				this.operation = '编辑';
				this.InspOrderId = option.id;
				this.pageDisabled = false;
				uni.setNavigationBarTitle({
					title: '编辑'
				});
				this.getDetail(option.id);
			} else if (option.type === '查看' && option.id) {
				this.operation = '查看';
				this.InspOrderId = option.id;
				this.pageDisabled = true;
				uni.setNavigationBarTitle({
					title: '查看'
				});
				this.getDetail(option.id);
			} else {
				this.operation = "添加";
				this.pageDisabled = false;
				uni.setNavigationBarTitle({
					title: '添加'
				});
				this.getOrderNO();
				if (option.type) {
					this.formData.InspType = parseInt(option.type);
				}
				try {
					this.formData.InspOrderDate = (this.$moment && this.$moment().format('YYYY-MM-DD')) || '';
				} catch (e) {
					this.formData.InspOrderDate = '';
				}
			}
			if (option.from) {
				this.from = option.from;
			}
			if (option.WorkOrderId) {
				this.formData.WorkOrderId = option.WorkOrderId;
				this.formData.WorkOrderNo = option.WorkOrderNo || '';
				this.loadWorkOrderInfo(option.WorkOrderId);
			}
			this.getInspTypeList();
		},
		methods: {
			moment1(val) {
				return moment(val).format('YYYY-MM-DD HH:mm:ss')
			},
			clickItem(item) {
				item.expandItem = !item.expandItem;
				this.$forceUpdate();
			},
			changeInspItemValue(item) {
				let bool = true
				if (item.LslValue && item.InspItemValue) {
					let LslValue = parseFloat(item.LslValue)
					let InspItemValue = parseFloat(item.InspItemValue)
					if (InspItemValue < LslValue) {
						bool = false
					}
				}
				if (item.UslValue && item.InspItemValue) {
					let UslValue = parseFloat(item.UslValue)
					let InspItemValue = parseFloat(item.InspItemValue)
					if (InspItemValue > UslValue) {
						bool = false
					}
				}
				if (!item.LslValue && !item.UslValue && item.NominalValue && item.InspItemValue) {
					let NominalValue = parseFloat(item.NominalValue)
					let InspItemValue = parseFloat(item.InspItemValue)
					if (NominalValue != InspItemValue) {
						bool = false
					}
				}
				if (!bool) {
					this.$set(item, "InspResult", -1)
				} else {
					this.$set(item, "InspResult", 1)
				}
				this.$forceUpdate()
			},
			changeInspType(e) {
				if (!e) {
					this.formData.SipId = "";
					this.formData.SipName = "";
				} else {
					this.selectSip()
				}
			},
			selectSip() {
				if (this.formData.InventoryId && this.formData.InspType) {
					const sortFilter = {
						SortConditions: [{
							FieldName: 'SipId',
							Operator: 'ASC'
						}],
						FilterConditions: [{
								FieldName: 'InventoryId',
								FieldValues: [this.formData.InventoryId],
								Operator: 'equals'
							},
							{
								FieldName: 'InspType',
								FieldValues: [this.formData.InspType],
								Operator: 'equals'
							},
							{
								FieldName: 'SipStatus',
								FieldValues: [200],
								Operator: 'Equals'
							}
						],
						PageCondition: {
							PageSize: 20,
							PageIndex: 1
						}
					};

					this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter)).then(res => {
						this.loadingIn = false;
						if (res.data && res.data.status === 200) {
							let data = JSON.parse(res.data.data).Collection
							if (data.length == 1) {
								this.$set(this.formData, "SipId", data[0].SipId)
								this.$set(this.formData, "SipName", data[0].SipName)
								this.onSipChoose([data[0]])
							}
						}
					})
				}
			},
			getInspTypeList() {
				this.$http.post('/api/QualityMgmt/GetInspTypeList').then(res => {
					if (res.data && res.data.status === 200) {
						let result = JSON.parse(res.data.data);
						this.InspTypeList = result.map(a => {
							return {
								value: a.EnumValue,
								text: a.DisplayName
							}
						})
						if (this.InspTypeList.length == 1 && this.operation == "添加") {
							this.$set(this.formData, "InspType", this.InspTypeList[0].value)
						}
					}
				});
			},
			openWorkOrderPop() {
				if (this.pageDisabled) return;
				this.choosedWorkOrderList = this.formData.WorkOrderId ? [{
					WorkOrderId: this.formData.WorkOrderId,
					WorkOrderNo: this.formData.OrderNo
				}] : [];
				this.showWorkOrderPop = true;
			},
			onWorkOrderChoose(list) {
				if (!list || list.length === 0) return;
				const row = list[0];
				this.$set(this.formData, 'WorkOrderId', row.WorkOrderId);
				this.$set(this.formData, 'WorkOrderNo', row.WorkOrderNo);
				this.$set(this.formData, 'InventoryId', row.ProductId);
				this.$set(this.formData, 'InventoryName', row.ProductName);
				this.$set(this.formData, 'InventoryModelNo', row.ProductModelNo);
				this.$set(this.formData, 'Qty', row.Qty);
				this.$set(this.formData, 'SipId', null);
				this.$set(this.formData, 'SipName', '');
				this.$set(this.formData, 'PropItems', []);
				this.$set(this.formData, 'InspItems', []);
				this.choosedWorkOrderList = list;
				this.selectSip()
			},
			openSipPop() {
				if (this.pageDisabled) return;
				if (!this.formData.InventoryId) {
					this.type = 'error';
					this.message = '请先选择产品';
					if (this.$refs.popup) this.$refs.popup.open();
					return;
				}
				if (!this.formData.InspType) {
					this.type = 'error';
					this.message = '请先选择质检类型';
					if (this.$refs.popup) this.$refs.popup.open();
					return;
				}
				this.choosedSipList = this.formData.SipId ? [{
					SipId: this.formData.SipId,
					SipName: this.formData.SipName
				}] : [];
				this.showSipPop = true;
			},
			onSipChoose(list) {
				if (!list || list.length === 0) return;
				const row = list[0];
				this.$set(this.formData, 'SipId', row.SipId);
				this.$set(this.formData, 'SipName', row.SipName || row.Name);
				this.$set(this.formData, 'Qty', row.SamplingSize);
				this.choosedSipList = list;
				this.getSipById(row.SipId).then((sipRes) => {
					this.propItems = sipRes.SipProp;
					this.inspectionItems = sipRes.SipInspItem;
					this.propItems.forEach(item => {
						item.PropValue = item.DefaultPropValue;
					});
					this.inspectionItems.forEach(item => {
						item.expandItem = false;
						item.InspResult = 0;
						item.InspItemValue = '';
						item.InspOrderDefect = [];
						if (item.ValueType == 1000) { //布尔值
							item.InspResult = 1
							item.InspItemValue = 1
						}
					})
				});
			},
			getSipById(sipId) {
				if (!sipId) return;
				return new Promise((resolve, reject) => {
					this.$http.get('/api/QualityMgmt/getSipById?id=' + sipId).then(res => {
						if (res.data && res.data.status === 200) {
							let result = JSON.parse(res.data.data);
							resolve(result)
						}
					})
				})
			},
			getOrderNO() {
				this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=1040').then(res => {
					if (res.data && res.data.status === 200) {

						this.$set(this.formData, 'InspOrderNo', JSON.parse(res.data.data))
					}
				}).catch(() => {});
			},
			loadWorkOrderInfo(workOrderId) {
				if (!workOrderId) return;
				this.$http.get('/api/OrderMgmt/getWorkOrderById?id=' + workOrderId).then(res => {
					if (res.data && res.data.status === 200) {
						let row = {};
						try {
							row = typeof res.data.data === 'string' ? JSON.parse(res.data.data || '{}') : (res.data
								.data || {});
						} catch (e) {}
						this.$set(this.formData, 'InventoryId', row.ProductId);
						this.$set(this.formData, 'InventoryName', row.ProductName);
						this.$set(this.formData, 'InventoryCode', row.ProductCode);
						this.$set(this.formData, 'InventoryModelNo', row.ProductModelNo);
						// this.$set(this.formData, 'Qty', row.Qty);
					}
				}).catch(() => {});
			},
			getDetail(id) {
				uni.showLoading({
					title: '加载中'
				});
				this.$http.get('/api/QualityMgmt/getInspOrderById?id=' + id).then(async (res) => {
					uni.hideLoading();
					if (res.data && res.data.status === 200) {
						let result = JSON.parse(res.data.data);
						this.formData = result
						if (result.InspOrderItem && result.InspOrderItem.length) {
							this.inspectionItems = result.InspOrderItem.map(it => ({
								...it,
								defectOpen: false,
								expandItem: false
							}));
						}
						this.propItems = result.InspOrderPropItem || [];
						try {
							await Promise.all(
								this.inspectionItems.map(async (item) => {
									let InspItem = await this.getInspItem(item.InspItemId);
									item.InspItemDefect = InspItem.InspItemDefect;
									item.InspResult = parseInt(item.InspResult, 10);
									if (!Array.isArray(item.InspOrderDefect)) {
										item.InspOrderDefect = [];
									}
								})
							);
						} catch (e) {
							return;
						}
						this.getSipById(this.formData.SipId).then((sipRes) => {
							if (sipRes) {
								this.inspectionItems.forEach((item) => {
									sipRes.SipInspItem.forEach((item1) => {
										if (item.InspItemId == item1.InspItemId) {
											item.NominalValue = item1.NominalValue;
											item.LslValue = item1.LslValue;
											item.UslValue = item1.UslValue;
											item.IsSpcItem = item1.IsSpcItem;
											item.ValueType = item1.ValueType;
											item.ValuePrecision = item1.ValuePrecision;
											item.InspOrderDefect.forEach((item2) => {
												item.InspItemDefect.forEach((
													item3) => {
													if (item3
														.InspDefectId ==
														item2
														.InspDefectId
													) {
														item2
															.SuggestedAction =
															item3
															.SuggestedAction;
													}
												});
											});
										}
									});
								});
								this.propItems.forEach((item) => {
									sipRes.SipProp.forEach((item1) => {
										if (item.PropId == item1.PropId) {
											item.IsKey = item1.IsKey;
										}
									});
								});
								this.$forceUpdate();
							}
						});
					} else {
						this.type = 'error';
						this.message = (this.$errorMsg && this.$errorMsg(res.data)) || (res.data && res.data
							.message) || '加载失败';
						if (this.$refs.popup) this.$refs.popup.open();
					}
				}).catch(() => {
					uni.hideLoading();
				});
			},
			getInspItem(inspItemId) {
				return new Promise((resolve, reject) => {
					this.$http.get('/api/QualityMgmt/getInspItemById?id=' + inspItemId).then(res => {
						if (res.data && res.data.status === 200) {
							resolve(JSON.parse(res.data.data));
						} else {
							this.type = 'error';
							this.message = this.$errorMsg(res.data);
							if (this.$refs.popup) this.$refs.popup.open();
							reject();
						}
					})
				});
			},
			toggleDefect(idx) {
				let item = this.inspectionItems[idx];
				if (!item) return;
				if (parseInt(item.InspResult, 10) !== -1) return;
				this.$set(item, 'defectOpen', !item.defectOpen);
			},
			openDefectPop(itemIdx) {
				if (this.pageDisabled) return;
				const item = this.inspectionItems[itemIdx];
				if (!item) return;
				if (parseInt(item.InspResult, 10) !== -1) return;
				this.currentDefectItemIdx = itemIdx;
				if (!item.InspOrderDefect) this.$set(item, 'InspOrderDefect', []);
				this.currentDefectList = JSON.parse(JSON.stringify(item.InspOrderDefect));
				this.InspItemId = item.InspItemId;
				this.showDefectPop = true;
			},
			onDefectChoose(list) {
				if (this.currentDefectItemIdx < 0) return;
				let item = this.inspectionItems[this.currentDefectItemIdx];
				if (item) {
					this.$set(item, 'InspOrderDefect', list || []);
					this.$set(item, 'defectOpen', true);
				}
				this.currentDefectItemIdx = -1;
			},
			removeDefect(itemIdx, defectIdx) {
				let item = this.inspectionItems[itemIdx];
				if (!item) return;
				const list = Array.isArray(item.InspOrderDefect) ? item.InspOrderDefect : [];
				if (defectIdx < 0 || defectIdx >= list.length) return;
				const next = list.slice();
				next.splice(defectIdx, 1);
				this.$set(item, 'InspOrderDefect', next);

				// 当没有不良数据时，收起列表；同时强制刷新一次避免深层变更不触发重绘
				if (next.length === 0) {
					this.$set(item, 'defectOpen', false);
				}
				this.$nextTick(() => {
					if (this.$forceUpdate) this.$forceUpdate();
				});
			},
			showDefectDetail(def) {
				uni.showModal({
					title: '建议措施',
					content: def.SuggestedAction,
					showCancel: false
				});
			},
			toggleResult(item, idx, val) {
				if (this.pageDisabled) return;
				const current = item && item.InspResult != null ? parseInt(item.InspResult, 10) : 0;
				const next = current == val ? 0 : val; // -1/1/0
				this.$set(item, 'InspResult', next);

				// 合格/未选择：不允许保留检验缺陷记录（切回“不合格”后再创建）
				if (next !== -1) {
					this.$set(item, 'InspOrderDefect', []);
					this.$set(item, 'defectOpen', false);
				}

				// 选中“不合格”：提示是否添加检验缺陷记录，确认后打开弹框
				// if (next === -1) {
				// 	if (!item.InspOrderDefect) this.$set(item, 'InspOrderDefect', []);
				// 	uni.showModal({
				// 		title: '提示',
				// 		content: '检测项目不合格，是否添加检验缺陷记录？',
				// 		confirmText: '是',
				// 		cancelText: '否',
				// 		success: (res) => {
				// 			if (res && res.confirm) {
				// 				this.openDefectPop(idx);
				// 				this.$set(item, 'defectOpen', true);
				// 			}
				// 		}
				// 	});
				// }

				// uni-app 的 radio 渲染有时不会在受控值变化时立即同步，强制重绘一次
				this.$nextTick(() => {
					if (this.$forceUpdate) this.$forceUpdate();
				});
			},
			saveEdit() {
				let doc = this;
				if (!this.$refs.form || typeof this.$refs.form.validate !== 'function') {
					this.type = 'error';
					this.message = '表单未就绪';
					if (this.$refs.popup) this.$refs.popup.open();
					return;
				}
				doc.formData.OpUserId = uni.getStorageSync("UserId")
				doc.formData.OpDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
				this.$refs.form.validate().then(() => {
					let payload = {
						...doc.formData,
						InspOrderItem: doc.inspectionItems.map(it => ({
							InspItemId: it.InspItemId,
							InspItemValue: it.InspItemValue,
							InspResult: it.InspResult,
							InspOrderDefect: (it.InspOrderDefect || []).map(d => ({
								InspDefectId: d.InspDefectId,
								InspDefectQty: d.InspDefectQty
							}))
						})),
						InspOrderPropItem: doc.propItems
					};
					if (doc.loadingSubmit) return;
					doc.loadingSubmit = true;
					let url = doc.operation === '编辑' ? '/api/QualityMgmt/UpdateInspOrder' :
						'/api/QualityMgmt/CreateInspOrder';
					doc.$http.post(url, JSON.stringify(payload)).then(res => {
						if (res.data && res.data.status === 200) {
							doc.type = 'success';
							doc.message = '保存成功';
							if (doc.$refs.popup) doc.$refs.popup.open();
							if (doc.operation === '添加') {
								doc.$http.get('/api/QualityMgmt/StartInspOrder?id=' + JSON.parse(res.data
									.data) + '&userId=' + uni.getStorageSync('UserId')).then(res => {
									if (res.data && res.data.status === 200) {
										uni.$emit('refreshQualityList');
									}
								});
							} else if (doc.operation == "编辑") {
								uni.$emit("refreshQualityList", doc.formData.InspOrderId)
							}
							setTimeout(() => {
								doc.loadingSubmit = false;
								uni.navigateBack();
							}, 800);
						} else {
							doc.loadingSubmit = false;
							doc.type = 'error';
							doc.message = (doc.$errorMsg && doc.$errorMsg(res.data)) || (res.data && res
								.data.message) || '保存失败';
							if (doc.$refs.popup) doc.$refs.popup.open();
						}
					}).catch(() => {
						doc.loadingSubmit = false;
					});
				}).catch(() => {});
			},
			doAction(type) {
				if (!type) {
					return
				}
				if (type == 'start' && this.orderDetail.WorkOrderStatus != 100 || this.DisabledBtn('WOM.WorkOrder.Exec')) {
					return
				}
				if (type == 'submit' && this.formData.InspOrderStatus != 200 || this.DisabledBtn('WOM.WorkOrder.Exec')) {
					return
				}
				if (type == 'unsubmit' && this.formData.InspOrderStatus != 300 || this.DisabledBtn('WOM.WorkOrder.Exec')) {
					return
				}
				if (type == 'review' && this.formData.InspOrderStatus != 300 || this.DisabledBtn('WOM.WorkOrder.Exec')) {
					return
				}
				if (type == 'close' && this.formData.InspOrderStatus != 200 || this.DisabledBtn('WOM.WorkOrder.Exec')) {
					return
				}
				let url;
				let text;
				let newStatus;
				switch (type) {
					case "start":
						url = "/api/QualityMgmt/StartInspOrder?id=" + this.formData.InspOrderId + "&userId=" + uni
							.getStorageSync("UserId")
						text = "启动"
						newStatus = 200
						break;
					case "submit":
						url = "/api/QualityMgmt/SubmitInspOrder?id=" + this.formData.InspOrderId + "&userId=" + uni
							.getStorageSync("UserId")
						text = "提交"
						newStatus = 300
						break;
					case "unsubmit":
						url = "/api/QualityMgmt/UnSubmitInspOrder?id=" + this.formData.InspOrderId + "&userId=" + uni
							.getStorageSync("UserId")
						text = "撤销"
						newStatus = 200
						break;
					case "review":
						url = "/api/QualityMgmt/ReviewInspOrder?id=" + this.formData.InspOrderId + "&userId=" + uni
							.getStorageSync("UserId")
						text = "评审"
						newStatus = 400
						break;
					case "close":
						url = "/api/QualityMgmt/CloseInspOrder?id=" + this.formData.InspOrderId + "&userId=" + uni
							.getStorageSync("UserId")
						text = "关闭"
						newStatus = 500
						break;
				}
				let doc = this
				uni.showModal({
					title: doc.$t("Notice.Modal_Title"),
					content: doc.$t("Notice.Modal_Content_Confirm") + text + doc.$t("Notice.Modal_Content_Last"),
					success: function(res) {
						if (res.confirm) {
							doc.$http
								.get(url)
								.then(res => {
									if (res.data.status == 200) {
										doc.type = "success";
										doc.message = text + doc.$t("Notice.Success");
										doc.$refs.popup.open();
										doc.getDetail(doc.formData.InspOrderId)
										uni.$emit("refreshQualityList", doc.formData.InspOrderId)
									} else {
										doc.type = 'error';
										doc.message = doc.$errorMsg(res.data)
										doc.$refs.popup.open()
									}
								})
								.catch(err => {});

						} else if (res.cancel) {}
					}
				});
			},
		},
	};
</script>

<style scoped>
	.container {
		min-height: 100%;
	}

	.insp-section {
		padding: 10px 0;
		font-size: 15px;
	}

	.section-title {
		position: relative;
		font-size: 15px;
		padding-left: 12px;
		height: 20px;
		line-height: 20px;
		box-sizing: border-box;
		font-weight: bold;
	}

	.section-title:before {
		content: "";
		position: absolute;
		left: 0;
		top: 2px;
		width: 4px;
		height: 16px;
		border-radius: 2px;
		background-color: var(--color-theme1);
	}

	.section-content {
		margin-top: 10px;
		background: var(--back-gray);
		padding: 10px;
		/* background: #fff; */
		/* border-radius: 8px; */
		/* padding: 10px 12px; */
		/* box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06); */
	}

	.property-item {
		display: flex;
		align-items: center;
		margin-bottom: 8px;
	}

	.property-item:last-child {
		margin-bottom: 0;
	}

	.property-name {
		width: 110px;
		flex-shrink: 0;
		font-size: 13px;
		color: #606266;
	}

	.property-key-star {
		width: 14px;
		flex-shrink: 0;
		font-size: 16px;
		color: #dc3040;
		line-height: 18px;
		margin-right: 4px;
	}

	.insp-card {
		background: #fff;
		border-radius: 2px;
		overflow: hidden;
		padding: 10px;
		/* box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06); */
	}

	.insp-card+.insp-card {
		margin-top: 10px;
	}

	.insp-card-header {
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: center;
		/* padding: 10px 12px; */
		/* background: var(--back-gray); */
		/* border-bottom: 1px solid #eee; */
	}

	.insp-card-defectnum {
		position: absolute;
		width: 20px;
		height: 20px;
		background: var(--color-theme1);
		color: #fff;
		border-radius: 50%;
		text-align: center;
		line-height: 20px;
	}

	.insp-card-title {
		padding-left: 22px;
		flex: 1;
		font-size: 14px;
		color: #333;
		font-weight: bold;
	}

	.insp-card-flag {
		width: 14px;
		flex-shrink: 0;
		font-size: 16px;
		color: #dc3040;
		line-height: 18px;
		margin-right: 4px;
	}

	.insp-card-body {}

	.target-row {
		display: flex;
		align-items: center;
		/* margin: 10px 0;  */
	}

	.target-cell {
		flex: 1;
		font-size: 13px;
		color: #666;
		display: flex;
		align-items: center;
		justify-content: space-between;
		box-sizing: border-box;
	}

	.target-key {
		color: #666;
		flex-shrink: 0;
		font-weight: bold;
	}

	.target-val {
		color: #333;
		flex: 1;
		/* text-align: right; */
		margin-left: 8px;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.target-sep {
		width: 30px;
		text-align: center;
		color: #666;
		font-size: 16px;
		flex-shrink: 0;
	}

	.header-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		position: relative;
	}

	.value-result-row {
		font-size: 14px;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.value-label {
		font-size: 14px;
		color: #606266;
		width: 50px;
		flex-shrink: 0;
	}

	.result-toggle {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.result-radio-row {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.result-radio-label {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		color: #606266;
		background: #fff;
	}

	.result-radio-label.unqualified.active,
	.result-radio-label.qualified.active {
		font-weight: 500;
	}

	.result-radio-label.unqualified {
		border-color: var(--color-theme1);
		color: var(--color-theme1);
		/* background: rgba(204, 0, 0, 0.08); */
	}

	.result-radio-label.qualified {
		border-color: var(--color-green);
		color: var(--color-green);
		/* background: rgba(103, 194, 58, 0.08); */
	}

	.result-radio-row>>>.uni-radio-input {
		margin: 0 !important;
	}

	.toggle-item {
		border: 1px solid #dcdfe6;
		border-radius: 16px;
		padding: 6px 12px;
		font-size: 13px;
		color: #606266;
		background: #fff;
	}

	.toggle-item.unqualified.active {
		border-color: var(--color-theme1);
		color: var(--color-theme1);
		background: rgba(204, 0, 0, 0.08);
	}

	.toggle-item.qualified.active {
		border-color: var(--color-green);
		color: var(--color-green);
		background: rgba(103, 194, 58, 0.08);
	}

	>>>.unqualified .uni-radio-input-checked {
		border-color: var(--color-theme1) !important;
		background-color: var(--color-theme1) !important;
	}

	>>>.qualified .uni-radio-input-checked {
		border-color: var(--color-green) !important;
		background-color: var(--color-green) !important;
	}

	.toggle-item.unqualified.active,
	.toggle-item.qualified.active {
		font-weight: 500;
	}

	.value-input {
		flex: 1;
	}

	.defect-block {
		overflow: hidden;
		margin-top: 12px;
	}

	.defect-header {
		position: relative;
		display: flex;
		align-items: center;
		padding: 8px 10px;
		background: var(--back-gray);
		font-size: 16px;
		color: #333;
	}

	.defect-arrow {
		margin-right: 6px;
		display: inline-flex;
		align-items: center;
	}

	.defect-title {
		flex: 1;
		font-weight: bold;
	}

	.defect-count {
		color: #999;
		margin-right: 8px;
	}

	.defect-add {
		height: 24px;
		line-height: 24px;
		margin-left: 0px;
	}

	.defect-add i {
		font-size: 22px;
		color: #333;
		/* font-weight: bold; */
	}

	.defect-list {
		padding: 0 8px 8px 8px;
		background: var(--back-gray);
	}

	.defect-item {
		display: flex;
		align-items: center;
		position: relative;
		padding-left: 0;
	}

	.defect-item+.defect-item {
		margin-top: 8px;
	}

	.delete-item {
		position: static;
		transform: none;
		font-size: 18px;
		color: var(--color-theme1);
		width: 22px;
		height: 22px;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 6px;
	}

	.defect-name-underline {
		flex: 1;
		font-size: 14px;
		color: #333;
		text-decoration: underline;
		text-underline-offset: 6px;
		text-decoration-thickness: 1px;
		margin-right: 8px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		line-height: 30px;
	}

	.defect-qty {
		width: 80px;
		flex-shrink: 0;
	}

	.defect-empty {
		text-align: center;
		color: #999;
		font-size: 14px;
		margin-top: 10px;
		padding: 10px;
	}

	.state-item {
		position: relative;
		background-color: #fff;
		border-radius: var(--border-radius1);
		margin: auto;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff;
		width: auto;
		margin-left: 10px;
		padding: 0 8px;
	}

	/* //新建 */
	.state-item[state|="100"],
	.state-item-orange {
		background-color: var(--color-status-orange);
	}

	/* //等待 */
	.state-item[state|="200"] {
		background-color: var(--color-status-purple);
	}

	/* //执行 */
	.state-item[state|="210"],
	.state-item-green {
		background-color: var(--color-status-green);
	}

	/* //暂停 */
	.state-item[state|="220"] {
		background-color: var(--color-status-yellow);
	}

	/* //完成 */
	.state-item[state|="300"] {
		background-color: var(--color-status-blue);
	}

	/* //已关闭 */
	.top-state[state|="400"],
	.state-item-gray {
		background-color: var(--color-status-gray);
	}

	.state-item-red {
		background-color: var(--color-status-red);
	}

	.do-action-container {
		position: fixed;
		bottom: 0;
		height: 100px;
		width: 100%;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: var(--back-gray);
		/* 苹果手机距离底部的安全距离 */
		padding-bottom: env(safe-area-inset-bottom);
	}

	.do-action-btn {
		width: 60px;
		height: 60px;
		text-align: center;
		color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
		border-radius: 2px;
		letter-spacing: 2px;
		margin: 0 10px;
		border-radius: 50%;
	}

	.do-action-btn[disabled|="1"] {
		/* opacity: 0.4; */
		background-color: #e4e4e4 !important;
		cursor: not-allowed;
	}

	.uni-forms-item {
		width: 50%;
		box-sizing: border-box;
	}

	.no-data-out {
		background-color: var(--back-gray);
		padding: 10px 0;
	}

	.data-out {
		/* background-color: var(--back-gray); */
		width: 100%;
		position: relative;
		overflow: auto;
		clear: both;
		box-sizing: border-box;
		padding: 10px 0;
		/* margin-bottom: 10px; */
	}

	.content-title {
		position: relative;
		font-size: 15px;
		padding-left: 12px;
		height: 20px;
		line-height: 20px;
		box-sizing: border-box;
		font-weight: bold;
		/* border-bottom: 1px solid #eaeaea; */
		/* margin-bottom: 6px; */
	}

	.content-title:before {
		content: "";
		position: absolute;
		left: 0;
		top: 2px;
		width: 4px;
		height: 16px;
		border-radius: 2px;
		background-color: var(--color-theme1);
	}

	.icon-add {
		position: relative;
		right: 0px;
		top: 4px;
		font-size: 24px;
		font-weight: normal;
	}

	.swipe-action-container {
		background: var(--back-gray);
		padding: 10px;
	}

	.item-container {
		position: relative;
		width: 100%;
		margin-bottom: 10px;
		font-size: 15px;
		background: #fff;
		/* padding: 0 0 10px 0; */
	}

	.table-out {
		background-color: #fff;
		border-radius: 2px;
		width: 100%;
		position: relative;
		overflow: auto;
		clear: both;
		box-sizing: border-box;
		height: calc(100% - 10px);
		margin-top: 10px;
	}

	.table-out .item-container:last-child {
		margin-bottom: 0px;
	}
</style>