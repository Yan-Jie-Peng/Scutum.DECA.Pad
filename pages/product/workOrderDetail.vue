<template>
	<view class="out"
		:style="{ paddingBottom: showActionBar?'calc(100px + env(safe-area-inset-bottom))':'calc(env(safe-area-inset-bottom))' }">
		<!-- <view :style="{top:barHeight+'px'}" class="top-state" :state="orderDetail.WorkOrderStatus">
			<view>{{orderDetail.WorkOrderNo}}</view>
		</view> -->
		<view style="margin: 0 20px 20px 20px;">
			<view class="content-out">
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						ERP工单号
					</view>
					<view class="content-item2">{{orderDetail.MfgOrderNo}}
					</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						工单号
					</view>
					<view class="content-item2" style="display:flex">
						<text>{{orderDetail.WorkOrderNo}}</text>
					</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">生产中心</view>
					<view class="content-item2">{{orderDetail.WorkCenterName}}</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">状态</view>
					<view class="content-item2">
						<view class="state-item" :state="orderDetail.WorkOrderStatus">
							{{getWorkOrderStatusText(orderDetail.WorkOrderStatus)}}
						</view>
					</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						工序
					</view>
					<view class="content-item2">{{orderDetail.OperationName}}
					</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						工单日期
					</view>
					<view class="content-item2">{{$moment(orderDetail.WorkOrderDate).format("YYYY-MM-DD")}} </view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						产品编码
					</view>
					<view class="content-item2">{{orderDetail.ProductCode}}
					</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						{{$t("Message.WorkOrder_ProductName")}}
					</view>
					<view class="content-item2">{{orderDetail.ProductName}}
					</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						产品规格
					</view>
					<view class="content-item2">{{orderDetail.ProductModelNo}}
					</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						{{$t("Message.WorkOrder_Quantity")}}
					</view>
					<view class="content-item2">{{formatNumber(orderDetail.Qty)}}</view>
				</view>
				<!-- 
			<view class="table-out" v-show="visibleChanpin">
				<view class="table-head">
					<view class="table-col" style="width:50%">{{$t("Message.WorkOrder_ProductPropName")}}</view>
					<view class="table-col" style="width:50%">{{$t("Message.WorkOrder_ProductPropValue")}}</view>
				</view>
				<view class="table-body">
					<view class="table-row" v-for="item,index in ProductPropDetail" :key="index">
						<view class="table-col" style="width:50%">{{item.InventoryPropName}}</view>
						<view class="table-col" style="width:50%">{{item.InventoryPropValue}}</view>
					</view>
				</view>
				<view v-show="ProductPropDetail.length==0" class="no-data1">
					{{$t('Message.Equipment_NoData')}}
				</view>
			</view>
			 -->

				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						开始时间
					</view>
					<view class="content-item2">{{moment2(orderDetail.PlanStartAt)}}</view>
				</view>
				<view class="content-item">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
						结束时间
					</view>
					<view class="content-item2">{{moment2(orderDetail.PlanEndAt)}}</view>
				</view>
				<view class="content-item">
					<view class="content-item1">{{$t("Message.Memo")}}</view>
					<view class="content-item2">{{orderDetail.Memo?orderDetail.Memo:'-'}}</view>
				</view>
			</view>
			<view style="margin-top: 10px;">
				<view class="detail-tab-bar">
					<view class="detail-tab-item" :class="{ 'detail-tab-active': detailTab === 'cplt' }"
						@click="switchDetailTab('cplt')">报工</view>
					<view class="detail-tab-item" :class="{ 'detail-tab-active': detailTab === 'tool' }"
						@click="switchDetailTab('tool')">工具</view>
					<view class="detail-tab-item" :class="{ 'detail-tab-active': detailTab === 'ipqc' }"
						@click="switchDetailTab('ipqc')">IPQC</view>
					<view class="detail-tab-item" :class="{ 'detail-tab-active': detailTab === 'sop' }"
						@click="switchDetailTab('sop')">SOP指导书</view>
				</view>

				<!-- 报工 -->
				<view class="data-out" v-show="detailTab === 'cplt'">
					<view class="table-out" v-show="completeList.length>0">
						<view class="table-head" style="font-weight:bold">
							<view class="table-col" style="width:25%">生产中心</view>
							<view class="table-col" style="width:20%">合格量</view>
							<view class="table-col" style="width:20%">不合格量</view>
							<view class="table-col" style="width:20%">总量</view>
							<view class="table-col" style="width:15%"></view>
						</view>
						<view class="table-body">
							<view v-for="item,index in completeList" :key="index">
								<view class="table-row">
									<view class="table-col" style="width:25%;text-decoration: underline;"
										@click="showCompleteDetail(item)">
										{{item.WorkCenterName}}
									</view>
									<view class="table-col" style="width:20%">{{formatNumber(item.totalQty)}}</view>
									<view class="table-col" style="width:20%">{{formatNumber(item.totalBadQty)}}</view>
									<view class="table-col" style="width:20%">{{formatNumber(item.totalNum)}}</view>
									<view class="table-col" style="width:15%"></view>
								</view>
								<view v-if="item.showDetail"
									style="padding:5px 0;background:var(--back-gray);width: calc(100%);box-sizing: border-box;    margin: auto;">
									<view class="table-row">
										<view class="table-col" style="width:25%;">报工时间</view>
										<view class="table-col" style="width:20%">合格量</view>
										<view class="table-col" style="width:20%">不合格量</view>
										<view class="table-col" style="width:20%">数量</view>
										<view class="table-col" style="width:15%">状态</view>
									</view>
									<uni-swipe-action v-if="item.showDetail">
										<uni-swipe-action-item class="swipe-action-item" :threshold="0"
											v-for="item2,index2 in item.details" :key="index2+'-'">
											<view class="table-row">
												<view class="table-col" style="width:25%;">
													{{$moment(item2.OpDateTime).format("YYYY-MM-DD HH:mm")}}
												</view>
												<view class="table-col" style="width:20%">{{formatNumber(item2.Qty)}}</view>
												<view class="table-col" style="width:20%">{{formatNumber(item2.BadQty)}}</view>
												<view class="table-col" style="width:20%">{{formatNumber(item2.Num)}}</view>
												<view class="table-col" style="width:15%">
													<view class="state-item state-item-purple" style="width: 70px;margin: auto;" v-if="item2.ReviewedBy">已审核</view>
													<view class="state-item state-item-orange" style="width: 80px;margin: 0 auto;" v-else>未审核</view>
												</view>
											</view>
											<template v-slot:right>
												<view style="display: flex;"
													v-show="orderDetail.WorkOrderStatus&&orderDetail.WorkOrderStatus==210">
													<view class="action-items" v-if="item2.WorkCpltOrderStatus==100"
														@click="toEditWorkCpltOrder(item2)"
														style="background-color: var(--color-orange);">
														<view class="action-items-in">
															<view class="action-items-text">编辑</view>
														</view>
													</view>
													<view class="action-items" v-if="item2.WorkCpltOrderStatus==100"
														@click="toDeleteWorkCpltOrder(item2)"
														style="background-color: var(--color-red);">
														<view class="action-items-in">
															<view class="action-items-text">删除</view>
														</view>
													</view>
												</view>
											</template>
										</uni-swipe-action-item>
									</uni-swipe-action>
								</view>
							</view>
							<view class="table-row" style="font-weight:bold">
								<view class="table-col" style="width:25%">汇总</view>
								<view class="table-col" style="width:20%">{{formatNumber(num1)}}</view>
								<view class="table-col" style="width:20%">{{formatNumber(num2)}}</view>
								<view class="table-col" style="width:20%">{{formatNumber(num3)}}</view>
								<view class="table-col" style="width:15%"></view>
							</view>
						</view>
					</view>
					<view v-show="completeList.length==0" style="margin-top:10px" class="no-data-out">
						<no-data></no-data>
					</view>
					<view class="data-btn-out"
						v-show="orderDetail.WorkOrderStatus&&(orderDetail.WorkOrderStatus==210||orderDetail.WorkOrderStatus==220||orderDetail.WorkOrderStatus==300)">
						<view class="data-btn" v-if="!DisabledBtn('WOM.WorkOrderMgmt.Edit')" @click="addWorkOrderCplt">报工</view>
					</view>
				</view>

				<!-- 工具 -->
				<view class="data-out" v-show="detailTab === 'tool'">
					<view class="table-out" v-show="toolList.length>0">
						<view class="table-head" style="font-weight:bold">
							<view class="table-col" style="width:22%">类型</view>
							<view class="table-col" style="width:22%">编码</view>
							<view class="table-col" style="width:28%">名称</view>
							<view class="table-col" style="width:28%">操作</view>
						</view>
						<view class="table-body">
							<view class="table-row" v-for="item in toolList" :key="item.ToolingId">
								<view class="table-col" style="width:22%">{{item.ToolingTypeName || '-'}}</view>
								<view class="table-col" style="width:22%">{{item.ToolingCode || '-'}}</view>
								<view class="table-col" style="width:28%">{{item.ToolingName || '-'}}</view>
								<view class="table-col" style="width:28%">
									<view v-if="canShowInstall(item)" class="tool-action-btn tool-action-install"
										@click.stop="onToolAction(item, 'install')">安装</view>
									<view v-if="canShowUninstall(item)" class="tool-action-btn tool-action-uninstall"
										@click.stop="onToolAction(item, 'uninstall')">卸装</view>
								</view>
							</view>
						</view>
					</view>
					<view v-show="toolList.length==0" class="no-data-out">
						<no-data></no-data>
					</view>
					<view class="data-btn-out" v-show="targetEq">
						<view class="data-btn" @click="scanToolCode">扫码</view>
					</view>
				</view>

				<!-- IPQC -->
				<view class="data-out" v-show="detailTab === 'ipqc'">
					<view class="table-out" style="background:inherit;">
						<uni-swipe-action class="swipe-action-container">
							<uni-list :border="false">
								<uni-swipe-action-item class="item-container" v-for="item,index in InspOrderList"
									:key="index" :threshold="0" :right-options="item.btnList"
									@click="clickInspOrderBtn($event, item)">
									<view @click="clickInspOrderList(item)">
										<view
											style="display:flex;padding:10px;justify-content: space-between;align-items: center">
											<view>{{getInspTypeName(item)}}</view>
											<view>{{item.InspOrderNo}}</view>
											<view class="state-item state-item-orange"
												v-if="item.InspOrderStatus==100||item.InspOrderStatus=='100'"
												style="margin: initial;">创建</view>
											<view class="state-item state-item-blue"
												v-else-if="item.InspOrderStatus==200||item.InspOrderStatus=='200'"
												style="margin: initial;">审核</view>
											<view style="min-width: 45px;">{{item.OpUserName}}</view>
											<view>{{$moment(item.InspOrderDate).format("YYYY-MM-DD")}}</view>
											<view class="action-items">
												<image :src="require('@/common/images/edit.png')"
													:class="DisabledBtn('QCM.InspOrder.Edit')||(item.InspOrderStatus!=200&&item.InspOrderStatus!='200'&&item.InspOrderStatus!=100&&item.InspOrderStatus!='100')?'action-icon action-icon-disabled':'action-icon'"
													style="width: 24px;height: 24px;" @click.stop="editInspOrder(item)">
												</image>
												<image :src="require('@/common/images/delete.png')"
													:class="DisabledBtn('QCM.InspOrder.Delete')||(item.InspOrderStatus!=100&&item.InspOrderStatus!='100')?'action-icon action-icon-disabled':'action-icon'"
													style="width: 24px;height: 24px;"
													@click.stop="deleteInspOrder(item)">
												</image>
											</view>
										</view>
									</view>
								</uni-swipe-action-item>
							</uni-list>
						</uni-swipe-action>
						<view v-show="InspOrderList.length==0" class="no-data-out">
							<no-data></no-data>
						</view>
						<view class="data-btn-out"
							v-show="orderDetail.WorkOrderStatus&&orderDetail.WorkOrderStatus==210">
							<view class="data-btn" v-if="!DisabledBtn('QCM.InspOrder.Add')" @click="addInspOrder">检验</view>
						</view>
					</view>
				</view>

				<!-- SOP -->
				<view class="data-out" v-show="detailTab === 'sop'">
					<view class="table-out" style="background:inherit;">
						<uni-swipe-action class="swipe-action-container">
							<uni-list :border="false">
								<uni-swipe-action-item class="item-container" v-for="item,index in SopList"
									:key="index" :threshold="0" :right-options="item.btnList">
									<view>
										<view style="display:flex;padding:10px;align-items: center">
											<view style="min-width: 120px;line-height: 24px;">{{item.SopName}}{{item.SopVersion ? ' (' + item.SopVersion + ')' : ''}}</view>
											<view
												style="display:flex;align-items: center;line-height: 24px;flex-wrap: wrap;">
												<view v-for="item2,index2 in item.WorkInstruction" :key="index2"
													@click="showWorkInstruction(item2)">
													<view
														style="padding:0 10px;text-decoration: underline;text-underline-offset: 6px;text-decoration-thickness: 1px;">
														{{item2.WiTitle}}</view>
												</view>
											</view>
										</view>
									</view>
								</uni-swipe-action-item>
							</uni-list>
						</uni-swipe-action>
						<view v-show="SopList.length==0" class="no-data-out">
							<no-data></no-data>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)" v-show="showActionBar">
			<view class="do-action-btn" style="background-color: var(--color-status-green);"
				:disabled="(orderDetail.WorkOrderStatus!=200&&orderDetail.WorkOrderStatus!=220||(orderDetail.WorkOrderStatus==200&&(!orderDetail.WorkCenterId||DisabledBtn('WOM.WorkOrderMgmt.Exec')))||(orderDetail.WorkOrderStatus==220&&DisabledBtn('WOM.WorkOrderMgmt.Exec')))?1:''"
				@click="doAction(orderDetail.WorkOrderStatus==220?'resume':'startup')">
				{{orderDetail.WorkOrderStatus==220?'恢复':$t('Message.Operator_Start')}}
			</view>
			<view class="do-action-btn" style="background-color: var(--color-status-orange);"
				:disabled="orderDetail.WorkOrderStatus!=210||DisabledBtn('WOM.WorkOrderMgmt.Exec')?1:''"
				@click="doAction('stop')">{{$t('Message.Operator_Stop')}}</view>
			<view class="do-action-btn" style="background-color: var(--color-status-gray);"
				:disabled="(orderDetail.WorkOrderStatus!=210&&orderDetail.WorkOrderStatus!=220)||DisabledBtn('WOM.WorkOrderMgmt.Exec')?1:''"
				@click="doAction('cplt')">
				完工
			</view>
		</view>
		<uni-popup ref="popupDialog" type="dialog">
			<uni-popup-dialog :title="dialogTitle" :content="dialogContent" :cancelText="$t('Notice.Modal_CancelText')"
				:confirmText="$t('Notice.Modal_ConfirmText')" @confirm="confirmActionDialog">
				<view v-if="needMemoAction" class="action-memo-wrap">
					<view class="action-memo-tip">{{ dialogContent }}</view>
					<textarea v-model="actionMemo" class="action-memo-input" placeholder="请输入备注" />
				</view>
				<view v-else>
					<text>{{ dialogContent }}</text>
				</view>
			</uni-popup-dialog>
		</uni-popup>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import * as echarts from 'echarts'
import moment from '@/common/js/moment.js'
// import alarmCard from "../alarm/alarmCard.vue"
export default {
  data() {
    return {
      num1: 0,
      num2: 0,
      num3: 0,
      clickSwipe: false,
      showValue4: false,
      showValue5: false,
      choosedEquipmentList0: [],
      choosedMoldList0: [],
      loadingOutPut: false,
      // noDataImg: require("@/common/images/noData.png"),
      shows: false,
      CompletionPercent: 0,
      visibleGongDan: true,
      visibleChanpin: false,
      visibleWanGong: true,
      WorkOrderDetail: [],
      ProductPropDetail: [],
      EquipmentList: [],
      MoldList: [],
      completeList: [],
      InspOrderList: [],
      sortDate: -1,
      sortNum: 1,
      chartbarH: 55,
      alarmList: [],
      processList: [],
      orderDetail: {
        ActualCostTime: 0,
        PlanCostTime: 0,
      },
      message: "",
      type: '',
      workOrderId: "",
      tabIndex: "1",
      barHeight: 0,
      safeAreaInsets_bottom: 0,
      chartsAllList: [],
      chartList: [],
      from: "",
      workOrderIDs: [],
      showType: 1, //1 汇总；2 详情
      InspTypeList: [],
      showInspc: false,
      detailTab: 'cplt',
      toolList: [],
      targetEq: null,
      toolingTypeMap: {},
      toolLoading: false,
      TOOLING_SETUP: 1,
      TOOLING_TEARDOWN: 2,
      SopList: [],
      pendingActionType: '',
      actionMemo: '',
      dialogTitle: '',
      dialogContent: '',
      // OperationRecordList: [],
      OperationRecordList: [{
        OpUserName: "张三",
        OpDateTime: "2026-04-16 10:00:00",
        WorkOrderStatus: 200
      }, {
        OpUserName: "李四",
        OpDateTime: "2026-04-16 10:00:00",
        WorkOrderStatus: 210
      }, {
        OpUserName: "王五",
        OpDateTime: "2026-04-16 10:00:00",
        WorkOrderStatus: 220
      }, {
        OpUserName: "赵六",
        OpDateTime: "2026-04-16 10:00:00",
        WorkOrderStatus: 300
      }],
    }
  },
  components: {
    // alarmCard,
  },
  computed: {
    i18n() {
      return this.$t('Service')
    },
    showActionBar() {
      const status = this.orderDetail.WorkOrderStatus
      return status && status != 100 && status != 300 && status != 400
    },
    needMemoAction() {
      return ['startup', 'stop', 'resume', 'cplt'].indexOf(this.pendingActionType) > -1
    },
    hasMoldInstalledOnTarget() {
      return (this.toolList || []).some(item => item.isInjectionMold && item.installedOnTarget)
    }
  },
  onReady() {
    uni.setNavigationBarTitle({
      title: this.$t('Bar.WorkOrderDetail_Title')
    })
  },
  onLoad(option) {
    this.workOrderId = option.id
    this.from = option.from
    this.getDetail()
    this.getWorkOrderCpltOrder()
    // this.getProcess() //进度
  },
  mounted() {
    this.safeAreaInsets_bottom = this.$store.state.safeAreaInsets_bottom
    let barHeight = 0
    // #ifdef H5
    barHeight = this.$store.state.sysCustomBar
    // #endif
    this.barHeight = barHeight
    uni.$on("refreshWorkCpltOrder", e => {
      this.getWorkOrderCpltOrder()
      this.getDetail()
      if (this.workOrderId) {
        uni.$emit('refreshWorkOrder', this.workOrderId)
      }
    })
    uni.$on('refreshQualityList', e => {
      if (this.showInspc) {
        this.getInspOrder()
      }
    })
  },
  onUnload() {
    uni.$off("refreshCompletion")
    uni.$off("refreshQualityList")
  },
  methods: {
    formatNumber(val) {
      if (val === null || val === undefined || val === '') return '-'
      const num = Number(val)
      if (isNaN(num)) return String(val)
      const parts = String(num).split('.')
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      return parts.join('.')
    },
    //下拉刷新
    onPullDownRefresh() {
      this.getDetail()
      this.getWorkOrderCpltOrder()
      this.loadToolList()
      setTimeout(() => {
        uni.stopPullDownRefresh();
      }, 500)
    },
    switchDetailTab(tab) {
      this.detailTab = tab
      if (tab === 'tool') {
        this.loadToolList()
      }
    },
    canShowInstall(item) {
      if (!this.targetEq || !item) return false
      if (item.installedOnTarget) return false
      if (item.isInjectionMold && this.hasMoldInstalledOnTarget) return false
      return true
    },
    canShowUninstall(item) {
      return !!(this.targetEq && item && item.installedOnTarget)
    },
    showToastMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    showAlertDialog(message, title, jumpTab) {
      uni.showModal({
        title: title || '提示',
        content: message || '',
        showCancel: false,
        confirmText: '确定',
        success: (res) => {
          if (res.confirm && jumpTab) {
            this.switchDetailTab(jumpTab)
          }
        }
      })
    },
    loadToolingTypeMap() {
      if (this.toolingTypeMap && Object.keys(this.toolingTypeMap).length > 0) {
        return Promise.resolve(this.toolingTypeMap)
      }
      return this.$http.post('/api/ToolingMgmt/GetToolingTypeList', JSON.stringify({})).then(res => {
        const map = {}
        if (this.$isApiSuccess(res)) {
          const list = (this.$getApiData(res) || {}).Collection || this.$getApiData(res) || []
            ; (Array.isArray(list) ? list : []).forEach(item => {
              map[item.ToolingTypeId] = item
            })
        }
        this.toolingTypeMap = map
        return map
      }).catch(() => {
        this.toolingTypeMap = {}
        return {}
      })
    },
    resolveTargetEq() {
      const workCenterId = this.orderDetail.WorkCenterId
      if (!workCenterId) {
        this.targetEq = null
        return Promise.resolve(null)
      }
      const sortFilter = {
        SortConditions: [{
          FieldName: 'WorkUnitCode',
          Operator: 'ASC'
        }],
        PageCondition: {
          PageIndex: 1,
          PageSize: 1
        },
        FilterConditions: [{
          FieldName: 'WorkCenterId',
          FieldValues: [workCenterId],
          Operator: 'Equals'
        }]
      }
      return this.$http.post('/api/FactoryModel/GetWorkUnitList', JSON.stringify(sortFilter)).then(res => {
        if (!this.$isApiSuccess(res)) {
          this.targetEq = null
          return null
        }
        const units = (this.$getApiData(res) || {}).Collection || []
        if (!units.length) {
          this.targetEq = null
          return null
        }
        const workUnitId = units[0].WorkUnitId
        return this.$http.post('/api/FactoryModel/GetWorkUnitEqList?workUnitId=' + workUnitId).then(res2 => {
          if (!this.$isApiSuccess(res2)) {
            this.targetEq = null
            return null
          }
          let eqs = this.$getApiData(res2) || []
          if (!Array.isArray(eqs)) eqs = []
          let eq = eqs.find(a => a.IsHost) || null
          if (!eq && eqs.length) {
            eqs = eqs.slice().sort((a, b) => String(a.EqCode || '').localeCompare(String(b.EqCode || '')))
            eq = eqs[0]
          }
          this.targetEq = eq || null
          return this.targetEq
        })
      }).catch(() => {
        this.targetEq = null
        return null
      })
    },
    fetchLatestSetupByToolingId(toolingId) {
      const sortFilter = {
        SortConditions: [{
          FieldName: 'OperatedAt',
          Operator: 'DESC'
        }],
        PageCondition: {
          PageIndex: 1,
          PageSize: 1
        },
        FilterConditions: [{
          FieldName: 'ToolingId',
          FieldValues: [toolingId],
          Operator: 'Equals'
        }]
      }
      return this.$http.post('/api/ToolingMgmt/GetToolingSetupRecordList', JSON.stringify(sortFilter)).then(res => {
        if (!this.$isApiSuccess(res)) return null
        const list = (this.$getApiData(res) || {}).Collection || []
        return list.length ? list[0] : null
      }).catch(() => null)
    },
    loadToolList() {
      if (this.toolLoading) return Promise.resolve()
      this.toolLoading = true
      const operationId = this.orderDetail.OperationId
      if (!operationId) {
        this.toolList = []
        this.targetEq = null
        this.toolLoading = false
        return Promise.resolve()
      }
      return Promise.all([
        this.resolveTargetEq(),
        this.loadToolingTypeMap(),
        this.$http.post('/api/ProcessMgmt/GetOperationStepList', JSON.stringify({
          FilterConditions: [{
            FieldName: 'OperationId',
            FieldValues: [operationId],
            Operator: 'Equals'
          }]
        }))
      ]).then(([, typeMap, stepRes]) => {
        if (!this.$isApiSuccess(stepRes)) {
          this.toolList = []
          return
        }
        const steps = (this.$getApiData(stepRes) || {}).Collection || []
        if (!steps.length) {
          this.toolList = []
          return
        }
        return Promise.all(steps.map(step => {
          return this.$http.post('/api/ProcessMgmt/GetRoutingToolingAsgmtList', JSON.stringify({
            FilterConditions: [{
              FieldName: 'StepId',
              FieldValues: [step.StepId],
              Operator: 'Equals'
            }]
          })).then(res => {
            if (!this.$isApiSuccess(res)) return []
            return (this.$getApiData(res) || {}).Collection || []
          }).catch(() => [])
        })).then(asgmtGroups => {
          const mapById = {}
          asgmtGroups.forEach(list => {
            ; (list || []).forEach(row => {
              if (row.ToolingId && !mapById[row.ToolingId]) {
                mapById[row.ToolingId] = {
                  ToolingId: row.ToolingId,
                  ToolingName: row.ToolingName || '',
                  ToolingTypeId: row.ToolingTypeId,
                  ToolingTypeName: row.ToolingTypeName || '',
                  ToolingCode: '',
                  ToolingTypeCode: '',
                  isInjectionMold: false,
                  installedOnTarget: false,
                  latestSetup: null
                }
              }
            })
          })
          const toolingIds = Object.keys(mapById)
          if (!toolingIds.length) {
            this.toolList = []
            return
          }
          return Promise.all(toolingIds.map(id => {
            return this.$http.get('/api/ToolingMgmt/GetToolingById?id=' + id).then(res => {
              if (this.$isApiSuccess(res)) {
                const detail = this.$getApiData(res) || {}
                const item = mapById[id]
                item.ToolingCode = detail.ToolingCode || ''
                item.ToolingName = detail.ToolingName || item.ToolingName
                item.ToolingTypeId = detail.ToolingTypeId || item.ToolingTypeId
                item.ToolingTypeName = detail.ToolingTypeName || item.ToolingTypeName
                const typeInfo = typeMap[item.ToolingTypeId] || {}
                item.ToolingTypeCode = typeInfo.ToolingTypeCode || ''
                item.isInjectionMold = item.ToolingTypeCode === 'InjectionMold' || !!detail.InjectionMold
              }
              return this.fetchLatestSetupByToolingId(id).then(latest => {
                const item = mapById[id]
                item.latestSetup = latest
                const targetEqId = this.targetEq ? this.targetEq.EqId : null
                item.installedOnTarget = !!(latest && latest.ToolingSetupType == this.TOOLING_SETUP && targetEqId && latest.EqId == targetEqId)
                return item
              })
            }).catch(() => mapById[id])
          })).then(list => {
            this.toolList = (list || []).filter(Boolean)
          })
        })
      }).catch(() => {
        this.toolList = []
        this.toolLoading = false
      }).then(() => {
        this.toolLoading = false
      })
    },
    onToolAction(item, action) {
      if (!item || !this.targetEq) {
        this.showAlertDialog('暂无可用设备')
        return
      }
      const isInstall = action === 'install'
      const actionText = isInstall ? '安装' : '卸装'
      const name = item.ToolingName || item.ToolingCode || ''
      uni.showModal({
        title: '提示',
        content: '确认要' + actionText + '工具[' + name + ']吗?',
        success: (res) => {
          if (res.confirm) {
            this.submitToolSetup(item, isInstall)
          }
        }
      })
    },
    submitToolSetup(item, isInstall) {
      const doc = this
      const runCreate = () => {
        const payload = {
          ToolingId: item.ToolingId,
          ToolingSetupType: isInstall ? doc.TOOLING_SETUP : doc.TOOLING_TEARDOWN,
          EqId: doc.targetEq.EqId,
          OperatedBy: uni.getStorageSync('UserId'),
          OperatedAt: moment().format('YYYY-MM-DD HH:mm:ss'),
          Memo: ''
        }
        uni.showLoading({ mask: true })
        doc.$http.post('/api/ToolingMgmt/CreateToolingSetupRecord', JSON.stringify(payload)).then(res => {
          uni.hideLoading()
          if (doc.$isApiSuccess(res)) {
            doc.showToastMsg('success', (isInstall ? '安装' : '卸装') + '成功')
            doc.loadToolList()
          } else {
            doc.showToastMsg('error', doc.$errorMsg(doc.$getApiBody(res)) || '操作失败')
          }
        }).catch(() => {
          uni.hideLoading()
        })
      }
      if (!isInstall) {
        runCreate()
        return
      }
      this.fetchLatestSetupByToolingId(item.ToolingId).then(latest => {
        if (latest && latest.ToolingSetupType == this.TOOLING_SETUP) {
          if (this.targetEq && latest.EqId == this.targetEq.EqId) {
            this.showAlertDialog('该工具已在本机台上，请先卸装')
            return
          }
          const eqLabel = latest.EqName || latest.EqCode || latest.EqId
          const toolLabel = item.ToolingName || item.ToolingCode || item.ToolingId
          this.showAlertDialog('工具[' + toolLabel + ']仍在机台[' + eqLabel + ']上，需卸装后再安装。')
          return
        }
        runCreate()
      })
    },
    scanToolCode() {
      if (!this.targetEq) {
        this.showAlertDialog('暂无可用设备')
        return
      }
      if (!this.toolList.length) {
        this.showAlertDialog('当前扫描的二维码不在工具列表内')
        return
      }
      // #ifdef APP-PLUS
      uni.scanCode({
        success: (res) => {
          const code = String((res && res.result) || '').trim()
          this.handleScannedToolCode(code)
        }
      })
      // #endif
      // #ifndef APP-PLUS
      this.showAlertDialog('请在App中扫码')
      // #endif
    },
    handleScannedToolCode(code) {
      if (!code) {
        this.showAlertDialog('当前扫描的二维码不在工具列表内')
        return
      }
      const item = (this.toolList || []).find(a => String(a.ToolingCode || '') === code)
      if (!item) {
        this.showAlertDialog('当前扫描的二维码不在工具列表内')
        return
      }
      if (this.canShowUninstall(item)) {
        this.onToolAction(item, 'uninstall')
        return
      }
      if (this.canShowInstall(item)) {
        this.onToolAction(item, 'install')
        return
      }
      if (item.isInjectionMold && this.hasMoldInstalledOnTarget) {
        this.showAlertDialog('已有工具安装，请先卸装后再安装其他工具')
        return
      }
      this.showAlertDialog('当前工具不可操作')
    },
    validateMoldInstalledForStart() {
      const molds = (this.toolList || []).filter(a => a.isInjectionMold)
      if (!molds.length) return true
      const installedCount = molds.filter(a => a.installedOnTarget).length
      return installedCount === 1
    },
    showWorkInstruction(item) {
      if (item.WiType == 1000) {
        uni.showModal({
          title: '内容',
          content: item.WiContent,
          showCancel: false
        });
      } else if (item.WiType == 2000) {
        // #ifdef APP-PLUS
        uni.downloadFile({
          url: this.$getPathByServerPath(item.WiFilePath),
          success: (res) => {
            if (res.statusCode === 200) {
              const tempFilePath = res.tempFilePath;

              // 打开文档
              uni.openDocument({
                filePath: tempFilePath,
                fileType: 'pdf', // pdf/doc/xls/ppt等
                success: () => {
                  console.log('打开文档成功');
                }
              });
            }
          }
        });
        plus.runtime.openFile(this.$getPathByServerPath(item.WiFilePath), (e) => {
          if (e.code === 0) {
            resolve();
          } else {
            reject(e);
          }
        });
        // #endif
        // #ifdef H5
        window.open(this.$getPathByServerPath(item.WiFilePath), '_blank');
        // #endif
      } else {
        // 验证 URL
        if (!item.WiFileUrl) return;
        // 添加协议前缀
        if (!item.WiFileUrl.startsWith('http://') && !item.WiFileUrl.startsWith('https://')) {
          item.WiFileUrl = 'https://' + item.WiFileUrl;
        }
        // 根据不同平台处理
        // #ifdef APP-PLUS
        plus.runtime.openURL(item.WiFileUrl, (err) => {
          if (err) {
            uni.showModal({
              content: '打开链接失败，请检查链接是否正确',
              showCancel: false
            });
          }
        });
        // #endif
        // #ifdef H5
        window.open(item.WiFileUrl, '_blank');
        // #endif
      }

    },
    showCompleteDetail(item) {
      if (item.showDetail) {
        item.showDetail = false
      } else {
        this.$set(item, "showDetail", true)
      }
    },
    toChangeShow() {
      if (this.showType == 1) {
        this.showType = 2
        this.loadingOutPut = true
        this.getWorkOrderCpltOrder()
      } else if (this.showType == 2) {
        this.showType = 1
      }
    },
    //报产
    getWorkOrderCpltOrder() {
      var doc = this;
      var sortFilter = {};
      sortFilter.SortConditions = [{
        FieldName: 'OpDateTime',
        Operator: 'DESC'
      }]
      var filters = [];
      filters.push({
        FieldName: 'WorkOrderId',
        FieldValues: [this.workOrderId],
        Operator: 'Equals'
      });

      sortFilter.FilterConditions = filters;

      this.$http
        .post('/api/OrderMgmt/GetWorkCpltOrderList', JSON.stringify(sortFilter))
        .then(res => {
          this.loadingOutPut = false
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            // console.log(result)
            let data = this.$groupArr(result, 'WorkCenterId')
            let num1 = 0
            let num2 = 0
            let num3 = 0
            let arr = []
            for (let n in data) {
              let totalQty = 0
              let totalBadQty = 0
              let totalNum = 0
              let details = []
              let obj = {
                WorkCenterName: data[n][0].WorkCenterName,
                totalQty: 0,
                totalBadQty: 0,
                totalNum: 0,
                details: []
              }
              data[n].forEach(item => {
                num1 = num1 + item.Qty
                num2 = num2 + item.BadQty
                totalQty = totalQty + item.Qty
                totalBadQty = totalBadQty + item.BadQty
                totalNum = totalNum + item.Qty + item.BadQty
                details.push({
                  WorkCpltOrderId: item.WorkCpltOrderId,
                  WorkCpltOrderStatus: item.WorkCpltOrderStatus,
                  WorkCpltOrderDate: item.WorkCpltOrderDate,
                  ReviewedBy: item.ReviewedBy,
                  OpDateTime: item.OpDateTime,
                  Qty: item.Qty,
                  BadQty: item.BadQty,
                  Num: parseFloat((item.Qty + item.BadQty).toFixed(0))
                })
              })
              obj.totalQty = parseFloat(totalQty.toFixed(0))
              obj.totalBadQty = parseFloat(totalBadQty.toFixed(0))
              obj.totalNum = parseFloat(totalNum.toFixed(0))
              obj.details = details
              arr.push(obj)
            }
            this.completeList = arr
            this.num1 = parseFloat(num1.toFixed(0))
            this.num2 = parseFloat(num2.toFixed(0))
            this.num3 = parseFloat((num1 + num2).toFixed(0))
          } else {
            this.type = "error";
            var _selft = this;
            this.message = this.$errorMsg(this.$getApiBody(res))
            _selft.$refs.popup.open()
          }
        })
        .catch(err => { });
    },

    addWorkOrderCplt() {
      uni.navigateTo({
        url: "/pages/product/mfgCpltOrder?WorkOrderId=" + this.orderDetail.WorkOrderId
      })
    },
    toEditWorkCpltOrder(item) {
      uni.navigateTo({
        url: "/pages/product/mfgCpltOrder?WorkOrderId=" + this.orderDetail.WorkOrderId + "&id=" + item
          .WorkCpltOrderId + "&type=编辑"
      })
    },
    swipeClick(e, item) {
      this.clickBtn(item, e.content.text)
    },
    clickList(item) {
      uni.navigateTo({
        url: "/pages/product/workOrderOpRcd?WorkOrderId=" + this.orderDetail.WorkOrderId +
          "&WorkOrderOpRcdId=" +
          item.WorkOrderOpRcdId + "&type=查看"
      })
    },
    clickBtn(item, text) {
      if (text == this.$t("Message.Operator_Edit")) {
        uni.navigateTo({
          url: "/pages/product/workOrderOpRcd?WorkOrderId=" + this.orderDetail.WorkOrderId +
            "&WorkOrderOpRcdId=" +
            item.WorkOrderOpRcdId + "&type=修改"
        })
      } else if (text == this.$t("Message.Operator_Delete")) {
        let doc = this
        uni.showModal({
          title: doc.$t("Notice.Modal_Title"),
          content: doc.$t("Notice.Sure_Delete"),
          success: function (res) {
            if (res.confirm) {
              var url = '/Api/workOrderOpRcd/DeleteById?id=' + item.WorkOrderOpRcdId;
              doc.$http
                .get(url)
                .then(res => {
                  if (doc.$isApiSuccess(res)) {
                    doc.type = "success";
                    doc.message = doc.$t("Message.Operator_Delete") + doc.$t(
                      "Notice.Success");
                    doc.$refs.popup.open();
                    doc.getWorkOrderCpltOrder()

                  } else {
                    doc.type = 'error';
                    doc.message = doc.$errorMsg(doc.$getApiBody(res))
                    doc.$refs.popup.open()
                  }
                })
                .catch(err => { });

            } else if (res.cancel) { }
          }
        });
      }
    },
    getWorkOrderStatusText(status) {
      if (status == 100) return '等待中'
      if (status == 200) return '待生产'
      if (status == 210) return '进行中'
      if (status == 220) return '已挂起'
      if (status == 300) return '已完工'
      if (status == 400) return '已关闭'
      return ''
    },
    getActionText(type) {
      switch (type) {
        case 'check':
          return this.$t('Message.Operator_Check')
        case 'uncheck':
          return this.$t('Message.Operator_UnCheck')
        case 'startup':
          return this.$t('Message.Operator_Start')
        case 'stop':
          return this.$t('Message.Operator_Stop')
        case 'resume':
          return '恢复'
        case 'cplt':
          return '完工'
        default:
          return ''
      }
    },
    buildActionUrl(type, memo) {
      const userId = uni.getStorageSync('UserId')
      const memoParam = memo ? '&memo=' + encodeURIComponent(memo) : ''
      switch (type) {
        case 'check':
          return '/api/OrderMgmt/CheckWorkOrder?id=' + this.workOrderId + '&userId=' + userId
        case 'uncheck':
          return '/api/OrderMgmt/unCheckWorkOrder?id=' + this.workOrderId + '&userId=' + userId
        case 'startup':
          return '/api/OrderMgmt/StartWorkOrder?id=' + this.workOrderId + '&userId=' + userId + memoParam
        case 'stop':
          return '/api/OrderMgmt/SuspendWorkOrder?id=' + this.workOrderId + '&userId=' + userId + memoParam
        case 'resume':
          return '/api/OrderMgmt/ResumeWorkOrder?id=' + this.workOrderId + '&userId=' + userId + memoParam
        case 'cplt':
          return '/api/OrderMgmt/CpltWorkOrder?id=' + this.workOrderId + '&userId=' + userId + memoParam
        default:
          return ''
      }
    },
    doAction(type) {
      if (!type) return
      const status = this.orderDetail.WorkOrderStatus
      if (type == 'check' && (status != 100 || this.DisabledBtn('WOM.WorkOrderMgmt.Audit'))) return
      if (type == 'uncheck' && (status != 200 || this.DisabledBtn('WOM.WorkOrderMgmt.Audit'))) return
      if (type == 'startup' && (status != 200 || !this.orderDetail.WorkCenterId || this.DisabledBtn('WOM.WorkOrderMgmt.Exec'))) return
      if (type == 'resume' && (status != 220 || this.DisabledBtn('WOM.WorkOrderMgmt.Exec'))) return
      if (type == 'stop' && (status != 210 || this.DisabledBtn('WOM.WorkOrderMgmt.Exec'))) return
      if (type == 'cplt' && ((status != 210 && status != 220) || this.DisabledBtn('WOM.WorkOrderMgmt.Exec'))) return
      const openDialog = () => {
        const text = this.getActionText(type)
        if (!text) return
        this.pendingActionType = type
        this.actionMemo = ''
        this.dialogTitle = this.$t('Notice.Modal_Title')
        this.dialogContent = this.$t('Notice.Modal_Content_Confirm') + text + this.$t('Notice.Modal_Content_Last')
        if (this.$refs.popupDialog) {
          this.$refs.popupDialog.open()
        }
      }
      if (type == 'startup') {
        uni.showLoading({ mask: true })
        this.loadToolList().then(() => {
          uni.hideLoading()
          if (!this.validateMoldInstalledForStart()) {
            this.showAlertDialog('工单启动前，请先安装模具', '提示', 'tool')
            return
          }
          openDialog()
        }).catch(() => {
          uni.hideLoading()
          openDialog()
        })
        return
      }
      openDialog()
    },
    confirmActionDialog() {
      const type = this.pendingActionType
      const text = this.getActionText(type)
      const url = this.buildActionUrl(type, this.actionMemo)
      if (!url) return
      const doc = this
      doc.$http.get(url).then(res => {
        if (doc.$isApiSuccess(res)) {
          doc.type = 'success'
          doc.message = text + doc.$t('Notice.Success')
          doc.$refs.popup.open()
          doc.getDetail()
          uni.$emit('refreshWorkOrder', doc.workOrderId)
        } else {
          doc.type = 'error'
          doc.message = doc.$errorMsg(doc.$getApiBody(res))
          doc.$refs.popup.open()
        }
      }).catch(() => { })
    },
    toComplete() {
      uni.navigateTo({
        url: "/pages/product/workOrderOpRcd?WorkOrderId=" + this.orderDetail.WorkOrderId

      })
    },
    moment1(val) {
      return moment(val).format('YYYY-MM-DD HH:mm:ss')
    },
    moment2(val) {
      return moment(val).format('YYYY-MM-DD HH:mm')
    },
    getPercent(n1, n2) {
      if (n2 == 0) {
        return '0%'
      } else if (n2) {
        let p = n1 / n2 * 100
        return p.toFixed(2) + '%'
      }
    },
    getDetail() {

      uni.showLoading({
        mask: false //显示透明蒙层，防止触摸穿透
      });
      this.$http.get("/api/OrderMgmt/getWorkorderbyid?id=" + this.workOrderId).then(res => {
        uni.hideLoading();
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          if (result.WorkOrderEquipment && result.WorkOrderEquipment.length > 0) {
            result.EquipmentId = result.WorkOrderEquipment[0].EquipmentId
            result.EquipmentName = result.WorkOrderEquipment[0].EquipmentName
            result.EquipmentCode = result.WorkOrderEquipment[0].EquipmentCode
          }
          if (result.WorkOrderMold && result.WorkOrderMold.length > 0) {
            result.MoldId = result.WorkOrderMold[0].MoldId
            result.MoldName = result.WorkOrderMold[0].MoldName
            result.MoldCode = result.WorkOrderMold[0].MoldCode
          }
          this.orderDetail = result
          this.$getDictionary("/api/QualityMgmt/GetInspTypeList", 2).then(inspTypes => {
            this.InspTypeList = inspTypes
          }).catch(() => { })
          this.getSipInventory().then(() => {
            this.getInspOrder()
          })
          this.getSopList()
          this.loadToolList()
          // let arr = []
          // let WorkOrderDetail = result.BindingWorkOrder ? result.BindingWorkOrder : []
          // WorkOrderDetail.forEach(a => {
          // 	arr.push(a.WorkOrderId)
          // })
          // this.workOrderIDs = arr
          // if (result.BindingWorkOrder && WorkOrderDetail.length > 0) {}
          // let percent = result.Quantity == 0 ? 0 : parseFloat(((result.CompletionQuantity /
          // 	result.Quantity) * 100).toFixed(1))
          // this.CompletionPercent = percent > 100 ? 100 : percent
          // result.WorkOrderDetail = WorkOrderDetail
          // this.WorkOrderDetail = result.WorkOrderDetail
          // this.getProductDetail()
        } else {
          this.type = "error";
          var _selft = this;
          this.message = this.$errorMsg(this.$getApiBody(res))
          _selft.$refs.popup.open()
        }
      })
    },
    getSopList() {
      if (!this.orderDetail.ProductId) {
        this.SopList = []
        return
      }
      var sortFilter = {
        SortConditions: [{
          FieldName: 'SopId',
          Operator: 'ASC'
        }],
        FilterConditions: [{
          FieldName: 'ProductId',
          FieldValues: [this.orderDetail.ProductId],
          Operator: 'Equals'
        }, {
          FieldName: 'SopStatus',
          FieldValues: ['200'],
          Operator: 'Equals'
        }]
      }
      this.$http.post('/api/ProcessMgmt/GetSopList', JSON.stringify(sortFilter)).then(res => {
        if (!this.$isApiSuccess(res)) {
          this.SopList = []
          return
        }
        var list = (this.$getApiData(res) || {}).Collection || []
        if (list.length === 0) {
          this.SopList = []
          return
        }
        Promise.all(list.map(item => {
          return new Promise(resolve => {
            this.$http.get('/api/ProcessMgmt/GetSopById?id=' + item.SopId).then(res2 => {
              if (this.$isApiSuccess(res2)) {
                var detail = this.$getApiData(res2) || {}
                if (!detail.WorkInstruction) {
                  detail.WorkInstruction = []
                }
                resolve(detail)
              } else {
                resolve(Object.assign({}, item, {
                  WorkInstruction: []
                }))
              }
            }).catch(() => {
              resolve(Object.assign({}, item, {
                WorkInstruction: []
              }))
            })
          })
        })).then(results => {
          this.SopList = results
        })
      })
    },
    getInspTypeName(item) {
      let obj = this.InspTypeList.find(a => {
        return a.value == item.InspType
      })
      if (obj) {
        return obj.text
      }
    },
    getSipInventory() {
      return new Promise(resolve => {
        if (!this.orderDetail.ProductId) {
          this.showInspc = false
          resolve()
          return
        }
        var sortFilter = {
          FilterConditions: [{
            FieldName: 'InventoryId',
            FieldValues: [this.orderDetail.ProductId],
            Operator: 'Equals'
          }, {
            FieldName: 'SipStatus',
            FieldValues: ['300'],
            Operator: 'Equals'
          }]
        }
        this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter)).then(res => {
          if (this.$isApiSuccess(res)) {
            var result = (this.$getApiData(res) || {}).Collection || []
            this.showInspc = result.length > 0
          } else {
            this.showInspc = false
          }
          resolve()
        }).catch(() => {
          this.showInspc = false
          resolve()
        })
      })
    },
    addInspOrder() {
      var url = '/pages/quality/add?from=workOrderDetail&controlPlanStage=2000'
      if (this.orderDetail.WorkOrderId) {
        url += '&WorkOrderId=' + this.orderDetail.WorkOrderId
      }
      if (this.orderDetail.WorkOrderNo) {
        url += '&WorkOrderNo=' + encodeURIComponent(this.orderDetail.WorkOrderNo)
      }
      if (this.orderDetail.MfgOrderId) {
        url += '&MfgOrderId=' + this.orderDetail.MfgOrderId
      }
      if (this.orderDetail.MfgOrderNo) {
        url += '&MfgOrderNo=' + encodeURIComponent(this.orderDetail.MfgOrderNo)
      }
      if (this.orderDetail.ProductId) {
        url += '&ProductId=' + this.orderDetail.ProductId
      }
      if (this.orderDetail.AreaId) {
        url += '&AreaId=' + this.orderDetail.AreaId
      }
      uni.navigateTo({
        url: url
      })
    },
    getInspOrder() {
      var filters = [{
        FieldName: 'ControlPlanStage',
        FieldValues: ['2000'],
        Operator: 'Equals'
      }]
      if (this.orderDetail.MfgOrderId) {
        filters.push({
          FieldName: 'SourceId',
          FieldValues: [this.orderDetail.MfgOrderId],
          Operator: 'Equals'
        })
      } else if (this.orderDetail.WorkOrderId) {
        filters.push({
          FieldName: 'WorkOrderId',
          FieldValues: [this.orderDetail.WorkOrderId],
          Operator: 'Equals'
        })
      } else {
        this.InspOrderList = []
        return
      }
      var sortFilter = {
        SortConditions: [{
          FieldName: 'InspOrderDate',
          Operator: 'DESC'
        }],
        FilterConditions: filters
      }
      this.InspOrderList = []
      this.$http.post('/api/QualityMgmt/GetInspOrderList', JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          this.InspOrderList = (this.$getApiData(res) || {}).Collection || []
        }
      })
    },
    editInspOrder(item) {
      if (this.DisabledBtn('QCM.InspOrder.Edit') || (item.InspOrderStatus != 200 && item.InspOrderStatus != '200' && item.InspOrderStatus != 100 && item.InspOrderStatus != '100')) {
        return;
      }
      setTimeout(() => {
        uni.navigateTo({
          url: '/pages/quality/add?id=' + item.InspOrderId + '&type=编辑&from=workOrderDetail&controlPlanStage=2000'
        });
      }, 100);
    },
    deleteInspOrder(item) {
      if (this.DisabledBtn('QCM.InspOrder.Delete') || (item.InspOrderStatus != 100 && item.InspOrderStatus != '100')) {
        return;
      }
      let doc = this
      let url = '/api/QualityMgmt/DeleteInspOrderById?id=' + item.InspOrderId;
      uni.showModal({
        title: doc.$t("Notice.Modal_Title"),
        content: "确定删除吗？",
        success: function (res) {
          if (res.confirm) {
            doc.$http
              .get(url)
              .then(res => {
                if (doc.$isApiSuccess(res)) {
                  doc.type = "success";
                  doc.message = "删除成功";
                  doc.$refs.popup.open();
                  doc.getInspOrder()
                } else {
                  doc.type = 'error';
                  doc.message = doc.$errorMsg(doc.$getApiBody(res))
                  doc.$refs.popup.open()
                }
              })
              .catch(err => { });

          } else if (res.cancel) { }
        }
      });
    },
    clickInspOrderBtn(item1, item) {
      this.clickSwipe = true;
      setTimeout(() => {
        this.clickSwipe = false;
      }, 500);
      var doc = this;
      if (item1.content.text === '编辑' && !this.DisabledBtn('QCM.InspOrder.Edit')) {
        setTimeout(() => {
          uni.navigateTo({
            url: '/pages/quality/add?id=' + item.InspOrderId +
              '&type=编辑&from=workOrderDetail'
          });
        }, 100);
        return;
      }
      let url;
      let content;
      if (item1.content.text == this.$t("Message.Operator_Delete") && !this.DisabledBtn(
        'QCM.InspOrder.Delete')) {
        url = '/api/QualityMgmt/DeleteInspOrder?id=' + item.InspOrderId;
        content = "删除";
      }
      if (item1.content.text == "启动" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/StartInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync(
          'UserId');
        content = "启动";
      }
      if (item1.content.text == "提交" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/SubmitInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync(
          'UserId');
        content = "提交";
      }
      if (item1.content.text == "撤销" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/UnSubmitInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync(
          'UserId');
        content = "撤销";
      }
      if (item1.content.text == "评审" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/ReviewInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync(
          'UserId');
        content = "评审";
      }
      if (item1.content.text == "关闭" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/CloseInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync(
          'UserId');
        content = "关闭";
      }
      uni.showModal({
        title: doc.$t("Notice.Modal_Title"),
        content: "确定" + content + "吗？",
        success: function (res) {
          if (res.confirm) {
            doc.$http
              .get(url)
              .then(res => {
                if (doc.$isApiSuccess(res)) {
                  doc.type = "success";
                  doc.message = content + doc.$t("Notice.Success");
                  doc.$refs.popup.open();
                  doc.getInspOrder()
                } else {
                  doc.type = 'error';
                  doc.message = doc.$errorMsg(doc.$getApiBody(res))
                  doc.$refs.popup.open()
                }
              })
              .catch(err => { });

          } else if (res.cancel) { }
        }
      });
    },
    clickInspOrderList(item) {
      if (this.clickSwipe) return;
      const id = item && (item.InspOrderId || item.Id);
      if (!id) return;
      uni.navigateTo({
        url: '/pages/quality/add?id=' + id + '&type=查看&from=workOrderDetail&controlPlanStage=2000'
      });
    },
    toDeleteWorkCpltOrder(item) {
      let doc = this
      uni.showModal({
        title: doc.$t("Notice.Modal_Title"),
        content: "确定删除吗？",
        success: function (res) {
          if (res.confirm) {
            doc.$http
              .get("/api/OrderMgmt/DeleteWorkCpltOrderById?id=" + item.WorkCpltOrderId)
              .then(res => {
                if (doc.$isApiSuccess(res)) {
                  doc.type = "success";
                  doc.message = "删除成功";
                  doc.getWorkOrderCpltOrder()
                  doc.getDetail()
                  if (doc.workOrderId) {
                    uni.$emit('refreshWorkOrder', doc.workOrderId)
                  }
                  doc.$refs.popup.open();
                } else {
                  doc.type = 'error';
                  doc.message = doc.$errorMsg(doc.$getApiBody(res))
                  doc.$refs.popup.open()
                }
              })
              .catch(err => { });

          } else if (res.cancel) { }
        }
      });
    },
    getCompletionPercent() {
      if (this.completeList.length > 0 && this.orderDetail.Qty) {
        let percent = this.orderDetail.Qty == 0 ? '0%' : parseFloat((this.completeList[0].totalQty / this
          .orderDetail.Qty * 100).toFixed(2)) + '%'
        return percent
      } else {
        return "0%"
      }
    },
    // getProductDetail() {
    // 	if (this.orderDetail.ProductId) {
    // 		this.$http.get("/api/MasterData/getbyid?id=" + this.orderDetail.ProductId).then(res => {
    // 			if (this.$isApiSuccess(res)) {
    // 				let result = this.$getApiData(res)
    // 				this.ProductPropDetail = result.InventoryPropItem
    // 			}
    // 		})
    // 	}
    // },
    // getCompletion() {
    // 	let doc = this
    // 	let filter = {
    // 		filterConditions: [{
    // 			"fieldName": "WorkOrderId",
    // 			"fieldValues": [
    // 				this.workOrderId
    // 			],
    // 			"operator": "Equals"
    // 		}]
    // 	}
    // 	let url = "/api/workorderOpRcd/GetList"
    // 	this.$http.post(url, JSON.stringify(filter)).then(res => {
    // 		if (this.$isApiSuccess(res)) {
    // 			let result = (this.$getApiData(res) || {}).Collection
    // 			//完工明细
    // 			const fields = ['ProductId'];
    // 			let arr = result

    // 			// 根据多个字段合并
    // 			const mergedArr = arr.reduce((acc, cur) => {
    // 				const key = fields.map(field => cur[field]).join('_');
    // 				const existItem = acc.find(item => item.key === key);
    // 				if (existItem) {
    // 					existItem.data.push(cur);
    // 				} else {
    // 					acc.push({
    // 						key,
    // 						data: [cur]
    // 					});
    // 				}
    // 				return acc;
    // 			}, []).map(item => item.data);
    // 			let arr1 = []
    // 			let allQualifiedQty = 0
    // 			let allUnQualifiedQty = 0
    // 			let allQuantity = 0
    // 			mergedArr.forEach(m => {
    // 				let QualifiedQty = 0
    // 				let UnQualifiedQty = 0
    // 				let Quantity = 0
    // 				m.forEach(item => {
    // 					QualifiedQty = QualifiedQty + item.QualifiedQty
    // 					UnQualifiedQty = UnQualifiedQty + item.UnQualifiedQty
    // 					Quantity = Quantity + item.Quantity
    // 					allQualifiedQty = allQualifiedQty + item.QualifiedQty
    // 					allUnQualifiedQty = allUnQualifiedQty + item.UnQualifiedQty
    // 					allQuantity = allQuantity + item.Quantity
    // 				})
    // 				let obj = {
    // 					ProductId: m[0].ProductId,
    // 					ProductName: m[0].ProductName,
    // 					ProductCode: m[0].ProductCode,
    // 					QualifiedQty: QualifiedQty,
    // 					UnQualifiedQty: UnQualifiedQty,
    // 					Quantity: Quantity,
    // 				}
    // 				arr1.push(obj)
    // 			})
    // 			if (result.length > 0) {
    // 				arr1.push({
    // 					ProductName: doc.$t('Message.WorkOrder_TotalQty'),
    // 					QualifiedQty: allQualifiedQty,
    // 					UnQualifiedQty: allUnQualifiedQty,
    // 					Quantity: allQuantity,

    // 				})
    // 			}
    // 			this.completeList = arr1
    // 		}
    // 	})
    // },

    getProcess() {
      let doc = this
      this.$http.post("/api/OrderMgmt/getProcessById?id=" + this.workOrderId).then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          this.processList = result.sort(function (a, b) {
            return doc.moment1(a.ProcessDateTime) < doc.moment1(b.ProcessDateTime) ? -1 : 1
          })
        } else {
          this.type = "error";
          var _selft = this;
          this.message = this.$errorMsg(this.$getApiBody(res))
          _selft.$refs.popup.open()
        }
      })
    },
    changeTab(n) {
      this.tabIndex = n
    }
  }
}
</script>

<style scoped>
	.out {
		position: relative;
		width: 100%;
		padding-top: 10px;
		box-sizing: border-box;
		overflow: auto;
		padding-bottom: calc(100px + env(safe-area-inset-bottom));
	}

	/* 	.top-state {
		position: fixed;
		display: flex;
		justify-content: space-between;
		z-index: 1;
		width: 100%;
		height: 30px;
		line-height: 30px;
		padding: 0 22px;
		box-sizing: border-box;
		left: 0;
		color: #fff;
		font-size: 14px;
	} */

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
		font-size: 15px;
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

	/* //已完工 */
	.state-item[state|="300"] {
		background-color: var(--color-status-blue);
	}

	/* //已关闭 */
	.state-item[state|="400"],
	.top-state[state|="400"],
	.state-item-gray {
		background-color: var(--color-status-gray);
	}

	.state-item-purple {
		background-color: var(--color-status-purple);
	}

	.state-item-red {
		background-color: var(--color-status-red);
	}

	.content-out {
		position: relative;
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		background-color: #fff;
		box-sizing: border-box;
	}

	.content-item {
		display: flex;
		justify-content: space-between;
		line-height: 32px;
		align-items: center;
		width: calc(50% - 10px);
	}

	.content-item:nth-child(2n-1) {
		margin-right: 20px;
	}

	.content-item1 {
		min-width: 60px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		color: #333;
		font-size: 14px;
    font-weight: bold;
	}

	.content-item2 {
		color: #333;
		font-size: 14px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.content-item3 {
		color: #333;
		font-size: 14px;
		overflow: hidden;
		text-overflow: ellipsis;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		display: -webkit-box;
	}

	.item-line {
		width: 100%;
		height: 1px;
		background-color: #f3f3f3;
		margin: 6px 0;
	}

	.content-bottom {
		position: relative;
		width: calc(100% - 20px);
		margin: auto;
		margin-bottom: 10px;
		min-height: calc(100% - 235px - 12px - 100px);
		box-sizing: border-box;
		background-color: #fff;
		padding: 10px 12px;
		border-radius: 12px;
	}

	.content-bottom-1 {
		min-height: calc(100% - 235px - 12px - 100px + 45px);
	}

	.action-btn {
		padding: 0px 10px;
		height: 30px;
		line-height: 30px;
		box-sizing: border-box;
		background-color: #dc3040;
		border-radius: 2px;
		color: #fff;
		font-size: 12px;
		margin: 2px 0;
	}

	.content-bottom-item {
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 15px;
		color: #333;
		line-height: 36px;
		margin-top: 10px;
	}

	.item-title {}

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

	.no-data {
		position: absolute;
		width: 100%;
		left: 0;
		top: 60px;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #666;
	}

	.no-data1 {
		width: 100%;
		height: 60px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #666;
		font-size: 12px;
	}

	.table-head {
		position: relative;
		color: #666;
		font-size: 14px;
		display: flex;
		align-items: center;
	}

	.table-body {
		height: calc(100% - 33px);
		overflow: scroll;
	}

	.table-body::-webkit-scrollbar {
		display: none;
	}

	.table-row {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		font-size: 12px;
		align-items: center;
	}

	.table-row:after,
	.table-head:after {
		position: absolute;
		left: 0;
		right: 0;
		height: 1px;
		content: "";
		background-color: #f3f3f3;
		bottom: 0;
	}

	.table-col {
		padding: 8px 2px;
		color: #333;
		font-size: 15px;
		text-align: center;
		box-sizing: border-box;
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

	.action-memo-wrap {
		width: 260px;
		box-sizing: border-box;
	}

	.action-memo-tip {
		margin-bottom: 12px;
		font-size: 14px;
		color: #6C6C6C;
		line-height: 1.5;
		word-break: break-all;
	}

	.action-memo-input {
		display: block;
		width: 100%;
		height: 120px;
		border: 1px solid #ddd;
		padding: 10px;
		box-sizing: border-box;
		font-size: 14px;
		line-height: 1.5;
		border-radius: 4px;
		background-color: #fff;
	}

	.text-row {
		display: flex;
		font-size: 14px;
		justify-content: space-between;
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

	.detail-tab-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: #eceff3;
		border-radius: 999px;
		padding: 4px;
		margin-bottom: 8px;
		box-sizing: border-box;
	}

	.detail-tab-item {
		flex: 1;
		text-align: center;
		font-size: 13px;
		color: #1f2937;
		line-height: 32px;
		border-radius: 999px;
		font-weight: 600;
		padding: 0 6px;
	}

	.detail-tab-active {
		background: #fff;
		color: #1f2937;
		font-weight: 600;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
	}

	.tool-action-btn {
		display: inline-block;
		min-width: 52px;
		padding: 0 10px;
		height: 26px;
		line-height: 26px;
		text-align: center;
		border-radius: 4px;
		color: #fff;
		font-size: 12px;
		margin: 0 2px;
	}

	.tool-action-install {
		background-color: var(--color-status-green);
	}

	.tool-action-uninstall {
		background-color: var(--color-status-orange);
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


	.action-items {
		position: relative;
		width: 55px;
		height: 100%;
		/* background-color: #333; */
		display: flex;
		align-items: center;
	}

	.action-items-in {
		position: relative;
		width: 100%;
	}

	.action-items-text {
		width: 100%;
		text-align: center;
		font-size: 13px;
		padding-top: 4px;
		color: #fff;
	}

	.action-items .scutumfont {
		font-size: 16px;
		width: 100%;
		text-align: center;
		color: #fff;
	}

	.action-icon {
		width: 24px;
		height: 24px;
	}

	.action-icon+.action-icon {
		margin-left: 10px;
	}

	.action-icon-disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.icon-add {
		position: absolute;
		right: 0px;
		top: 2px;
		font-size: 24px;
		font-weight: normal;
	}

	.swipe-action-container {
		/* background: var(--back-gray); */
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

	.table-out .item-container:last-child {
		margin-bottom: 0px;
	}

	.type-item {
		border: 1px solid #666;
		border-radius: 4px;
		padding: 2px 4px;
	}

	>>>.uni-swipe_button-text {
		font-size: 13px !important;
	}

	.data-btn-out {
		width: 100%;
		margin-top: 10px;
	}

	.data-btn {
		width: calc(100% - 20px);
		margin: auto;
		height: 30px;
		line-height: 30px;
		text-align: center;
		color: #fff;
		background-color: var(--color-theme1);
		border-radius: 4px;
	}

	.no-data-out {
		/* background-color: var(--back-gray); */
		padding: 10px 0;
	}
</style>