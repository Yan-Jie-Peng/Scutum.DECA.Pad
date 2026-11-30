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
				<view class="content-item content-item-progress">
					<view class="content-item1" style="white-space: nowrap;margin-right: 18px;">报工进度</view>
					<view class="content-item2 content-item2-progress">
						<progress class="progress-bar" :percent="getProgressBarPercent(orderDetail.CpltQty, orderDetail.Qty)"
							stroke-width="7" :activeColor="getProgressColor(orderDetail.CpltQty, orderDetail.Qty)"
							backgroundColor="#e5e7eb" :show-info="false" />
						<text class="progress-text">{{formatNumber(orderDetail.CpltQty)}} /
							{{formatNumber(orderDetail.Qty)}}</text>
					</view>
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
						<view class="data-btn" v-if="!DisabledBtn('WOM.WorkOrderMgmt.Report')" @click="addWorkOrderCplt">报工</view>
					</view>
				</view>

				<!-- 工具 -->
				<view class="data-out" v-show="detailTab === 'tool'">
					<view class="table-out" v-show="toolList.length>0">
						<template v-if="showToolRecordView">
							<view class="table-head" style="font-weight:bold">
								<view class="table-col" style="width:14%">工具类型</view>
								<view class="table-col" style="width:16%">工具编码</view>
								<view class="table-col" style="width:12%">装卸类型</view>
								<view class="table-col" style="width:14%">操作</view>
								<view class="table-col" style="width:28%">时间</view>
								<view class="table-col" style="width:16%">人员</view>
							</view>
							<view class="table-body">
								<view class="table-row" v-for="row in toolOpRows" :key="row.key">
									<view class="table-col" style="width:14%">{{row.ToolingTypeName || '-'}}</view>
									<view class="table-col" style="width:16%">{{row.ToolingCode || '-'}}</view>
									<view class="table-col" style="width:12%">{{row.stage}}</view>
									<view class="table-col" style="width:14%">{{row.op}}
										<!-- <view class="tool-op-tag" :class="row.opType === 'end' ? 'tool-op-end' : 'tool-op-start'"></view> -->
									</view>
									<view class="table-col" style="width:28%">{{row.timeText}}</view>
									<view class="table-col" style="width:16%">{{row.person || '-'}}</view>
								</view>
							</view>
						</template>
						<template v-else>
							<view class="table-head" style="font-weight:bold">
								<view class="table-col" style="width:16%"></view>
								<view class="table-col" style="width:34%">类型</view>
								<view class="table-col" style="width:50%">编码</view>
							</view>
							<view class="table-body">
								<view class="table-row" v-for="item in toolList" :key="item.ToolingId"
									:class="{ 'tool-row-selected': selectedToolingId == item.ToolingId }"
									@click="toggleToolSelect(item)">
									<view class="table-col" style="width:16%">
										<view class="tool-check-box"
											:class="{ 'tool-check-on': selectedToolingId == item.ToolingId }">
											<text v-if="selectedToolingId == item.ToolingId">✓</text>
										</view>
									</view>
									<view class="table-col" style="width:34%">{{item.ToolingTypeName || '-'}}</view>
									<view class="table-col" style="width:50%">{{item.ToolingCode || '-'}}</view>
								</view>
							</view>
						</template>
					</view>
					<view v-show="toolList.length==0" class="no-data-out">
						<no-data></no-data>
					</view>
					<view class="data-btn-out" v-if="targetWorkUnit && toolPrimaryAction && canManageToolingSetup">
						<view class="data-btn"
							:class="toolPrimaryAction.tone === 'end' ? 'tool-primary-end' : 'tool-primary-start'"
							@click="onPrimaryToolAction">{{toolPrimaryAction.text}}</view>
					</view>
					<view class="data-btn-out" v-if="showEditMoldCavityBtn">
						<view class="data-btn tool-cavity-btn" @click="openMoldCavityPopup">修改穴数</view>
					</view>
				</view>

				<!-- IPQC -->
				<view class="data-out" v-show="detailTab === 'ipqc'">
					<view class="table-out" style="background:inherit;" v-show="InspOrderList.length>0">
						<view class="swipe-action-container">
							<view class="item-container" v-for="item,index in InspOrderList"
								:key="item.InspOrderId || index">
								<view @click="clickInspOrderList(item)">
									<view
										style="display:flex;padding:10px;justify-content: space-between;align-items: center">
										<view>{{getInspTypeName(item)}}</view>
										<view>{{item.InspOrderNo}}</view>
										<view class="state-item" :class="getInspOrderResultClass(item)"
											style="width: 70px;margin: 0;flex-shrink: 0;">
											{{getInspOrderResultText(item)}}
										</view>
										<view style="min-width: 45px;">{{item.OpUserName}}</view>
										<view>{{$moment(item.InspOrderDate).format("YYYY-MM-DD HH:mm")}}</view>
										<view class="action-items">
											<image :src="require('@/common/images/delete.png')"
												:class="canDeleteInspOrder(item) ? 'action-icon' : 'action-icon action-icon-disabled'"
												style="width: 24px;height: 24px;"
												@click.stop="deleteInspOrder(item)">
											</image>
										</view>
									</view>
								</view>
							</view>
						</view>
					</view>
						<view v-show="InspOrderList.length==0" class="no-data-out">
							<no-data></no-data>
						</view>
						<view class="data-btn-out" v-if="showFirstArticleActionBar"
							:class="{ 'data-btn-out-row': showApplyFirstArticleBtn && showExemptActionBtn }">
							<!-- v-show="orderDetail.WorkOrderStatus&&orderDetail.WorkOrderStatus==210" -->
							<view class="data-btn" v-if="showApplyFirstArticleBtn" @click="addInspOrder">申请首件检</view>
							<view class="data-btn" v-if="showExemptBtn" @click="setNonInspOrder">免检</view>
							<view class="data-btn data-btn-cancel-exempt" v-if="showCancelExemptBtn"
								@click="cancelNonInspOrder">取消免检</view>
						</view>
				</view>

				<!-- SOP -->
				<view class="data-out" v-show="detailTab === 'sop'">
					<view class="sop-grid" v-show="sopCardList.length>0">
						<view class="sop-card" v-for="item in sopCardList" :key="item.WiId"
							@click="showWorkInstruction(item)">
							<image class="sop-card-icon" :src="getSopCardIcon(item)" mode="aspectFit"></image>
							<view class="sop-card-title">{{item.WiTitle || '-'}}</view>
						</view>
					</view>
					<view v-show="sopCardList.length==0" class="no-data-out">
						<no-data></no-data>
					</view>
				</view>
			</view>
		</view>
		<view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)" v-show="showActionBar">
			<view class="do-action-btn" style="background-color: var(--color-status-green);"
				:disabled="(orderDetail.WorkOrderStatus!=200&&orderDetail.WorkOrderStatus!=220||(orderDetail.WorkOrderStatus==200&&(!orderDetail.WorkCenterId||DisabledBtn('WOM.WorkOrderMgmt.Start')))||(orderDetail.WorkOrderStatus==220&&DisabledBtn('WOM.WorkOrderMgmt.Resume')))?1:''"
				@click="doAction(orderDetail.WorkOrderStatus==220?'resume':'startup')">
				{{orderDetail.WorkOrderStatus==220?'恢复':$t('Message.Operator_Start')}}
			</view>
			<view class="do-action-btn" style="background-color: var(--color-status-orange);"
				:disabled="orderDetail.WorkOrderStatus!=210||DisabledBtn('WOM.WorkOrderMgmt.Suspend')?1:''"
				@click="doAction('stop')">{{$t('Message.Operator_Stop')}}</view>
			<view class="do-action-btn" style="background-color: var(--color-status-gray);"
				:disabled="(orderDetail.WorkOrderStatus!=210&&orderDetail.WorkOrderStatus!=220)||DisabledBtn('WOM.WorkOrderMgmt.Complete')?1:''"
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
		<uni-popup ref="moldCavityPopup" type="center" class="shift-popup-layer">
			<view class="shift-dialog">
				<view class="start-dialog-title">修改穴数</view>
				<view class="shift-dialog-subtitle">{{ cavityForm.ToolingCode || '-' }}</view>
				<view class="shift-form-row">
					<view class="shift-form-label">穴数</view>
					<view class="shift-form-control">
						<uni-easyinput :value="String(cavityForm.CavityQty || '')" disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label cavity-required-label"><text class="is-required">*</text><text>有用穴数</text></view>
					<view class="shift-form-control">
						<uni-easyinput type="number" v-model="cavityForm.UsefulCavityQty" placeholder="请输入有用穴数" />
					</view>
				</view>
				<view class="shift-dialog-actions">
					<view class="shift-dialog-btn shift-dialog-btn-cancel" @click="closeMoldCavityPopup">取消</view>
					<view class="shift-dialog-btn shift-dialog-btn-confirm"
						:class="{ 'is-saving': cavitySaving }" @click="saveMoldCavity">保存</view>
				</view>
			</view>
		</uni-popup>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
		<view class="sop-video-mask" v-if="showSopVideo" @click="closeSopVideo">
			<view class="sop-video-box" @click.stop>
				<view class="sop-video-close" @click="closeSopVideo">×</view>
				<video class="sop-video" :src="sopVideoUrl" controls autoplay object-fit="contain"></video>
			</view>
		</view>
		<first-article-create-popup ref="firstArticlePopup" :areaId="orderDetail.AreaId || ''" :inspType="1000"
			@success="onFirstArticleCreateSuccess"></first-article-create-popup>
		<technician-select-popup ref="technicianPopup" title="选择技术员" confirm-text="确定申请"
			empty-text="该区域暂未配置技术员，可直接申请"
			@confirm="onTechnicianConfirm"></technician-select-popup>
	</view>
</template>

<script>
import * as echarts from 'echarts'
import moment from '@/common/js/moment.js'
import FirstArticleCreatePopup from '@/components/FirstArticleCreatePopup.vue'
import TechnicianSelectPopup from '@/components/TechnicianSelectPopup.vue'
import {
  getInspOrderResultText as formatInspOrderResultText,
  getInspOrderResultClass as formatInspOrderResultClass
} from '@/common/js/qualityLabels.js'
import { getTechnicianOptions } from '@/common/js/dictionary.js';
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
      /** 本区域技术员下拉（申请首件检时选，value=DictionaryCode） */
      TechnicianList: [],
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
      detailTab: 'cplt',
      toolList: [],
      targetWorkUnit: null,
      toolingTypeMap: {},
      toolLoading: false,
      toolListPromise: null,
      selectedToolingId: null,
      toolOpRecords: [],
      unitSetupRecords: [],
      TOOLING_SETUP: 1,
      TOOLING_TEARDOWN: 2,
      SopList: [],
      showSopVideo: false,
      sopVideoUrl: '',
      pendingActionType: '',
      actionMemo: '',
      dialogTitle: '',
      dialogContent: '',
      cavitySaving: false,
      cavityEditTooling: null,
      cavityForm: {
        ToolingId: 0,
        ToolingCode: '',
        CavityQty: '',
        UsefulCavityQty: '',
      },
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
    FirstArticleCreatePopup,
    TechnicianSelectPopup,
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
    },
    hasToolOccupyingTarget() {
      return (this.toolList || []).some(item => item.installedOnTarget || item.setupInProgress)
    },
    occupyingTool() {
      return (this.toolList || []).find(item => item.installedOnTarget || item.setupInProgress) || null
    },
    showToolRecordView() {
      return !!this.occupyingTool
    },
    isInjectionArea() {
      return String((this.orderDetail && this.orderDetail.AreaName) || '').indexOf('注塑') > -1
    },
    /** 手工线 / 开关 / 轨道端子 可手动免首检 */
    isExemptableArea() {
      const codes = ['35110000', '35110002', '35110004']
      const code = String((this.orderDetail && this.orderDetail.AreaCode) || '')
      if (code && codes.indexOf(code) > -1) return true
      const name = String((this.orderDetail && this.orderDetail.AreaName) || '')
      return name.indexOf('手工线') > -1 || name.indexOf('开关') > -1 || name.indexOf('轨道端子') > -1
    },
    isFirstArticleExempt() {
      const nonFai = this.orderDetail && this.orderDetail.WorkOrderNonFai
      return !!(nonFai && (nonFai.Id || nonFai.WorkOrderId))
    },
    canApplyFirstArticle() {
      return !this.DisabledBtn('WOM.WorkOrderMgmt.ApplyFirstArticle')
    },
    canExemptFirstArticle() {
      return !this.DisabledBtn('WOM.WorkOrderMgmt.ExemptFirstArticle')
    },
    showApplyFirstArticleBtn() {
      return this.canApplyFirstArticle && !this.isFirstArticleExempt
    },
    showExemptBtn() {
      return this.canExemptFirstArticle && this.isExemptableArea && !this.isFirstArticleExempt
    },
    showCancelExemptBtn() {
      return this.canExemptFirstArticle && this.isExemptableArea && this.isFirstArticleExempt
    },
    showExemptActionBtn() {
      return this.showExemptBtn || this.showCancelExemptBtn
    },
    showFirstArticleActionBar() {
      return this.showApplyFirstArticleBtn || this.showExemptBtn || this.showCancelExemptBtn
    },
    canManageToolingSetup() {
      return !this.DisabledBtn('TLM.ToolingSetupRecord.Edit')
    },
    canEditMoldCavity() {
      return !this.DisabledBtn('WOM.WorkOrderMgmt.EditCavity')
    },
    cavityEditTarget() {
      const occupying = this.occupyingTool
      if (occupying && this.isMoldTool(occupying)) return occupying
      if (this.selectedToolingId) {
        const selected = (this.toolList || []).find(a => a.ToolingId == this.selectedToolingId)
        if (selected && this.isMoldTool(selected)) return selected
      }
      const molds = (this.toolList || []).filter(a => this.isMoldTool(a))
      return molds.length === 1 ? molds[0] : null
    },
    showEditMoldCavityBtn() {
      return this.canEditMoldCavity && !!this.cavityEditTarget
    },
    sopCardList() {
      const cards = []
        ; (this.SopList || []).forEach(sop => {
          ; (sop.WorkInstruction || []).forEach(wi => {
            if (wi) cards.push(wi)
          })
        })
      return cards
    },
    toolPrimaryAction() {
      if (!this.targetWorkUnit) return null
      const occupying = this.occupyingTool
      if (occupying) {
        if (occupying.setupInProgress) return { action: 'endSetup', text: '结束上模', tone: 'end' }
        if (occupying.teardownInProgress) return { action: 'endTeardown', text: '结束下模', tone: 'end' }
        if (occupying.installedOnTarget) return { action: 'startTeardown', text: '开始下模', tone: 'start' }
        return null
      }
      if (!this.toolList.length) return null
      if (this.selectedToolingId) return { action: 'startSetup', text: '开始上模', tone: 'start' }
      return { action: 'scanSetup', text: '扫码上模', tone: 'start' }
    },
    toolOpRows() {
      const occupying = this.occupyingTool
      const records = (this.toolOpRecords && this.toolOpRecords.length)
        ? this.toolOpRecords
        : (occupying && occupying.latestSetup ? [occupying.latestSetup] : [])
      const rows = []
      records.forEach((rec, idx) => {
        if (!rec) return
        const stage = rec.ToolingSetupType == this.TOOLING_TEARDOWN ? '下模' : '上模'
        const typeName = occupying ? occupying.ToolingTypeName : rec.ToolingTypeName
        const code = occupying ? occupying.ToolingCode : rec.ToolingCode
        rows.push({
          key: (rec.ToolingOpRecordId || idx) + '-start',
          ToolingTypeName: typeName,
          ToolingCode: code,
          stage: stage,
          op: '开始',
          opType: 'start',
          timeText: this.formatToolDateTime(rec.BeginAt),
          person: rec.BeginByName || '-'
        })
        if (!this.isSetupRecordOpen(rec)) {
          rows.push({
            key: (rec.ToolingOpRecordId || idx) + '-end',
            ToolingTypeName: typeName,
            ToolingCode: code,
            stage: stage,
            op: '结束',
            opType: 'end',
            timeText: this.formatToolDateTime(rec.EndAt),
            person: rec.EndByName || rec.BeginByName || '-'
          })
        }
      })
      return rows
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
      if (this.workOrderId) {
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
    isMoldTool(item) {
      if (!item) return false
      if (item.isInjectionMold) return true
      const code = String(item.ToolingTypeCode || '').toLowerCase()
      const name = String(item.ToolingTypeName || '')
      return code === 'injectionmold' || name.indexOf('模具') > -1
    },
    getTargetWorkUnitId() {
      return this.targetWorkUnit ? this.targetWorkUnit.WorkUnitId : null
    },
    getCurrentUserId() {
      return Number(uni.getStorageSync('UserId')) || 0
    },
    isSetupRecordOpen(record) {
      if (!record) return false
      const endAt = record.EndAt
      if (endAt == null || endAt === '') return true
      return String(endAt).indexOf('0001-01-01') === 0
    },
    isToolMounted(latest) {
      if (!latest) return false
      if (this.isSetupRecordOpen(latest)) {
        return latest.ToolingSetupType == this.TOOLING_SETUP || latest.ToolingSetupType == this.TOOLING_TEARDOWN
      }
      return latest.ToolingSetupType == this.TOOLING_SETUP
    },
    applyToolSetupState(item, latest) {
      item.latestSetup = latest || null
      item.setupInProgress = false
      item.teardownInProgress = false
      item.installedOnTarget = false
      const targetWorkUnitId = this.getTargetWorkUnitId()
      if (!latest || !targetWorkUnitId) return item
      const onTarget = latest.WorkUnitId == targetWorkUnitId
      const open = this.isSetupRecordOpen(latest)
      if (onTarget && open && latest.ToolingSetupType == this.TOOLING_SETUP) {
        item.setupInProgress = true
      } else if (onTarget && open && latest.ToolingSetupType == this.TOOLING_TEARDOWN) {
        item.teardownInProgress = true
        item.installedOnTarget = true
      } else if (onTarget && !open && latest.ToolingSetupType == this.TOOLING_SETUP) {
        item.installedOnTarget = true
      }
      return item
    },
    canShowInstall(item) {
      if (!this.targetWorkUnit || !item) return false
      if (item.installedOnTarget) return false
      if (item.setupInProgress) return true
      if (this.hasToolOccupyingTarget) return false
      return true
    },
    canShowUninstall(item) {
      return !!(this.targetWorkUnit && item && item.installedOnTarget)
    },
    canStartSetup(item) {
      return this.canShowInstall(item) && !item.setupInProgress
    },
    canEndSetup(item) {
      return this.canShowInstall(item) && !!item.setupInProgress
    },
    canStartTeardown(item) {
      return this.canShowUninstall(item) && !item.teardownInProgress
    },
    canEndTeardown(item) {
      return this.canShowUninstall(item) && !!item.teardownInProgress && this.isInjectionArea
    },
    getToolStage(item) {
      if (this.canShowUninstall(item) || (item && item.teardownInProgress)) return '下模'
      return '上模'
    },
    formatToolDateTime(val) {
      if (!val || String(val).indexOf('0001-01-01') === 0) return '-'
      return this.$moment(val).format('YYYY/MM/DD HH:mm')
    },
    toggleToolSelect(item) {
      if (!item || this.showToolRecordView) return
      if (this.selectedToolingId == item.ToolingId) {
        this.selectedToolingId = null
        return
      }
      this.selectedToolingId = item.ToolingId
    },
    onPrimaryToolAction() {
      if (!this.canManageToolingSetup) return
      const act = this.toolPrimaryAction
      if (!act) return
      if (act.action === 'scanSetup') {
        this.scanToolCode()
        return
      }
      let item = this.occupyingTool
      if (act.action === 'startSetup') {
        item = (this.toolList || []).find(a => a.ToolingId == this.selectedToolingId)
      }
      this.onToolAction(item, act.action)
    },
    openMoldCavityPopup() {
      if (!this.canEditMoldCavity) {
        this.showToastMsg('error', '无修改穴数权限')
        return
      }
      const target = this.cavityEditTarget
      if (!target || !target.ToolingId) {
        this.showToastMsg('error', '请先选择模具')
        return
      }
      this.cavitySaving = false
      this.cavityEditTooling = null
      this.cavityForm = {
        ToolingId: target.ToolingId,
        ToolingCode: target.ToolingCode || '',
        CavityQty: '',
        UsefulCavityQty: '',
      }
      if (this.$refs.moldCavityPopup) this.$refs.moldCavityPopup.open()
      this.$http.get('/api/ToolingMgmt/GetToolingById?id=' + target.ToolingId).then(res => {
        if (!this.$isApiSuccess(res)) {
          this.showToastMsg('error', this.$errorMsg(this.$getApiBody(res)) || '加载模具失败')
          this.closeMoldCavityPopup()
          return
        }
        const tooling = this.$getApiData(res) || {}
        const mold = tooling.InjectionMold
        if (!mold) {
          this.showToastMsg('error', '该工具不是模具')
          this.closeMoldCavityPopup()
          return
        }
        if (mold.IsCavityMgtByProduct) {
          this.showToastMsg('error', '该模具按产品管理穴数，请在 Web 工具台账维护')
          this.closeMoldCavityPopup()
          return
        }
        const cavityQty = Number(mold.CavityQty) || 0
        let useful = Number(mold.UsefulCavityQty)
        if (!useful || useful < 0) useful = cavityQty
        this.cavityEditTooling = tooling
        this.cavityForm = {
          ToolingId: tooling.ToolingId,
          ToolingCode: tooling.ToolingCode || target.ToolingCode || '',
          CavityQty: cavityQty,
          UsefulCavityQty: useful,
        }
      }).catch(() => {
        this.showToastMsg('error', '加载模具失败')
        this.closeMoldCavityPopup()
      })
    },
    closeMoldCavityPopup() {
      if (this.$refs.moldCavityPopup) this.$refs.moldCavityPopup.close()
      this.cavitySaving = false
      this.cavityEditTooling = null
    },
    saveMoldCavity() {
      if (this.cavitySaving) return
      if (!this.canEditMoldCavity) {
        this.showToastMsg('error', '无修改穴数权限')
        return
      }
      const tooling = this.cavityEditTooling
      if (!tooling || !tooling.InjectionMold) {
        this.showToastMsg('error', '模具数据未加载完成')
        return
      }
      const useful = Number(this.cavityForm.UsefulCavityQty)
      const cavityQty = Number(this.cavityForm.CavityQty) || 0
      if (!Number.isFinite(useful) || useful <= 0 || Math.floor(useful) !== useful) {
        this.showToastMsg('error', '有用穴数须为正整数')
        return
      }
      if (cavityQty > 0 && useful > cavityQty) {
        this.showToastMsg('error', '有用穴数不能大于穴数')
        return
      }
      const payload = Object.assign({}, tooling, {
        InjectionMold: Object.assign({}, tooling.InjectionMold, {
          UsefulCavityQty: useful,
          CavityQty: cavityQty,
          IsCavityMgtByProduct: false,
        }),
      })
      this.cavitySaving = true
      this.$http.post('/api/ToolingMgmt/UpdateTooling', JSON.stringify(payload)).then(res => {
        this.cavitySaving = false
        if (!this.$isApiSuccess(res)) {
          this.showToastMsg('error', this.$errorMsg(this.$getApiBody(res)) || '保存失败')
          return
        }
        this.showToastMsg('success', '保存成功')
        this.closeMoldCavityPopup()
        this.loadToolList()
      }).catch(() => {
        this.cavitySaving = false
        this.showToastMsg('error', '保存失败')
      })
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
    resolveTargetWorkUnit() {
      const workCenterId = this.orderDetail.WorkCenterId
      if (!workCenterId) {
        this.targetWorkUnit = null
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
          this.targetWorkUnit = null
          return null
        }
        const units = (this.$getApiData(res) || {}).Collection || []
        if (!units.length) {
          this.targetWorkUnit = null
          return null
        }
        this.targetWorkUnit = units[0] || null
        return this.targetWorkUnit
      }).catch(() => {
        this.targetWorkUnit = null
        return null
      })
    },
    fetchUnitSetupRecords() {
      const workUnitId = this.getTargetWorkUnitId()
      if (!workUnitId) return Promise.resolve([])
      const sortFilter = {
        SortConditions: [{
          FieldName: 'BeginAt',
          Operator: 'ASC'
        }],
        PageCondition: {
          PageIndex: 1,
          PageSize: 100
        },
        FilterConditions: [{
          FieldName: 'WorkUnitId',
          FieldValues: [workUnitId],
          Operator: 'Equals'
        }]
      }
      return this.$http.post('/api/ToolingMgmt/GetToolingSetupRecordList', JSON.stringify(sortFilter)).then(res => {
        if (!this.$isApiSuccess(res)) return []
        return (this.$getApiData(res) || {}).Collection || []
      }).catch(() => [])
    },
    getLatestSetupFromRecords(toolingId, records) {
      const list = (records || []).filter(r => r && r.ToolingId == toolingId)
      if (!list.length) return null
      return list[list.length - 1]
    },
    syncToolOpRecords() {
      this.selectedToolingId = null
      this.toolOpRecords = this.buildCurrentCycleRecords(this.unitSetupRecords, this.occupyingTool)
      return Promise.resolve()
    },
    buildCurrentCycleRecords(list, occupying) {
      if (!occupying) return []
      const records = (list || []).filter(r => r && r.ToolingId == occupying.ToolingId)
      if (occupying.setupInProgress) {
        return records.filter(r => this.isSetupRecordOpen(r) && r.ToolingSetupType == this.TOOLING_SETUP).slice(-1)
      }
      if (occupying.teardownInProgress) {
        const completedSetup = records.filter(r => !this.isSetupRecordOpen(r) && r.ToolingSetupType == this.TOOLING_SETUP).slice(-1)
        const openTeardown = records.filter(r => this.isSetupRecordOpen(r) && r.ToolingSetupType == this.TOOLING_TEARDOWN).slice(-1)
        return completedSetup.concat(openTeardown)
      }
      if (occupying.installedOnTarget) {
        return records.filter(r => !this.isSetupRecordOpen(r) && r.ToolingSetupType == this.TOOLING_SETUP).slice(-1)
      }
      return []
    },
    fetchLatestSetupByToolingId(toolingId) {
      const sortFilter = {
        SortConditions: [{
          FieldName: 'BeginAt',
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
      if (this.toolListPromise) return this.toolListPromise
      const operationId = this.orderDetail.OperationId
      if (!operationId) {
        this.toolList = []
        this.targetWorkUnit = null
        this.toolOpRecords = []
        this.unitSetupRecords = []
        this.selectedToolingId = null
        this.toolLoading = false
        return Promise.resolve()
      }
      this.toolLoading = true
      this.toolListPromise = Promise.all([
        this.resolveTargetWorkUnit(),
        this.loadToolingTypeMap(),
        this.$http.post('/api/ProcessMgmt/GetOperationStepList', JSON.stringify({
          FilterConditions: [{
            FieldName: 'OperationId',
            FieldValues: [operationId],
            Operator: 'Equals'
          }]
        }))
      ]).then(([, typeMap, stepRes]) => {
        return this.fetchUnitSetupRecords().then(setupRecords => {
          this.unitSetupRecords = setupRecords || []
          if (!this.$isApiSuccess(stepRes)) {
            throw new Error('工步列表加载失败')
          }
          const steps = (this.$getApiData(stepRes) || {}).Collection || []
          const stepIds = (steps || []).map(step => step.StepId).filter(Boolean)
          if (!stepIds.length) {
            this.toolList = []
            this.toolOpRecords = []
            this.selectedToolingId = null
            return
          }
          return this.$http.post('/api/ProcessMgmt/GetRoutingToolingAsgmtList', JSON.stringify({
            PageCondition: {
              PageIndex: 1,
              PageSize: 200
            },
            FilterConditions: [{
              FieldName: 'StepId',
              FieldValues: stepIds,
              Operator: 'Or'
            }]
          })).then(asgmtRes => {
            const asgmtList = this.$isApiSuccess(asgmtRes) ? ((this.$getApiData(asgmtRes) || {}).Collection || []) : []
            const mapById = {}
              ; (asgmtList || []).forEach(row => {
                if (row.ToolingId && !mapById[row.ToolingId]) {
                  mapById[row.ToolingId] = {
                    ToolingId: row.ToolingId,
                    ToolingName: row.ToolingName || '',
                    ToolingTypeId: row.ToolingTypeId,
                    ToolingTypeName: row.ToolingTypeName || '',
                    ToolingCode: '',
                    ToolingTypeCode: '',
                    isInjectionMold: this.isMoldTool(row),
                    installedOnTarget: false,
                    setupInProgress: false,
                    teardownInProgress: false,
                    latestSetup: null
                  }
                }
              })
            const toolingIds = Object.keys(mapById).map(id => Number(id)).filter(Boolean)
            if (!toolingIds.length) {
              this.toolList = []
              this.toolOpRecords = []
              this.selectedToolingId = null
              return
            }
            return this.$http.post('/api/ToolingMgmt/GetToolingList', JSON.stringify({
              PageCondition: {
                PageIndex: 1,
                PageSize: Math.max(toolingIds.length, 50)
              },
              FilterConditions: [{
                FieldName: 'ToolingId',
                FieldValues: toolingIds,
                Operator: 'Or'
              }]
            })).then(toolRes => {
              const details = this.$isApiSuccess(toolRes) ? ((this.$getApiData(toolRes) || {}).Collection || []) : []
                ; (details || []).forEach(detail => {
                  const item = mapById[detail.ToolingId]
                  if (!item) return
                  item.ToolingCode = detail.ToolingCode || ''
                  item.ToolingName = detail.ToolingName || item.ToolingName
                  item.ToolingTypeId = detail.ToolingTypeId || item.ToolingTypeId
                  item.ToolingTypeName = detail.ToolingTypeName || item.ToolingTypeName
                  const typeInfo = typeMap[item.ToolingTypeId] || {}
                  item.ToolingTypeCode = typeInfo.ToolingTypeCode || ''
                  item.isInjectionMold = this.isMoldTool(item) || !!detail.InjectionMold
                  item.InjectionMold = detail.InjectionMold || null
                })
              this.toolList = toolingIds.map(id => {
                return this.applyToolSetupState(mapById[id], this.getLatestSetupFromRecords(id, this.unitSetupRecords))
              }).filter(Boolean)
              return this.syncToolOpRecords()
            })
          })
        })
      }).catch(err => {
        this.toolList = []
        this.toolOpRecords = []
        this.unitSetupRecords = []
        this.selectedToolingId = null
        throw err
      }).then(result => {
        this.toolLoading = false
        this.toolListPromise = null
        return result
      }, err => {
        this.toolLoading = false
        this.toolListPromise = null
        throw err
      })
      return this.toolListPromise
    },
    onToolAction(item, action) {
      if (!this.canManageToolingSetup) return
      if (!item || !this.targetWorkUnit) {
        this.showAlertDialog('暂无可用工作单元')
        return
      }
      if (action === 'startSetup' && this.hasToolOccupyingTarget && !item.setupInProgress) {
        this.showAlertDialog('已有工具安装，请先下模后再安装其他工具')
        return
      }
      if (action === 'startSetup' && !this.canStartSetup(item)) return
      if (action === 'endSetup' && !this.canEndSetup(item)) return
      if (action === 'endTeardown' && !this.canEndTeardown(item)) return
      if (action === 'startTeardown' && this.isInjectionArea && !this.canStartTeardown(item)) return
      if (action === 'startTeardown' && !this.isInjectionArea && !this.canShowUninstall(item)) return
      const textMap = {
        startSetup: '开始上模',
        endSetup: '结束上模',
        startTeardown: '开始下模',
        endTeardown: '结束下模'
      }
      const actionText = textMap[action] || ''
      const name = item.ToolingName || item.ToolingCode || ''
      uni.showModal({
        title: '提示',
        content: '确认要' + actionText + '工具[' + name + ']吗?',
        success: (res) => {
          if (res.confirm) {
            this.submitToolAction(item, action)
          }
        }
      })
    },
    parseSetupRecordId(res) {
      const data = this.$getApiData(res)
      if (data == null) return 0
      if (typeof data === 'object') {
        return Number(data.ToolingOpRecordId || data.Data || 0)
      }
      return Number(data) || 0
    },
    startToolingSetup(item, setupType) {
      const payload = {
        ToolingId: item.ToolingId,
        ToolingSetupType: setupType,
        WorkUnitId: this.getTargetWorkUnitId(),
        BeginBy: this.getCurrentUserId(),
        Memo: ''
      }
      return this.$http.post('/api/ToolingMgmt/StartToolingSetup', JSON.stringify(payload)).then(res => {
        if (!this.$isApiSuccess(res)) {
          throw new Error(this.$errorMsg(this.$getApiBody(res)) || '操作失败')
        }
        const id = this.parseSetupRecordId(res)
        if (!id) {
          throw new Error('未返回上下模记录')
        }
        return id
      })
    },
    endToolingSetup(recordId) {
      const userId = this.getCurrentUserId()
      return this.$http.post('/api/ToolingMgmt/EndToolingSetup?id=' + recordId + '&userId=' + userId).then(res => {
        if (!this.$isApiSuccess(res)) {
          throw new Error(this.$errorMsg(this.$getApiBody(res)) || '操作失败')
        }
        return true
      })
    },
    guardStartSetup(item) {
      return this.fetchLatestSetupByToolingId(item.ToolingId).then(latest => {
        if (!this.isToolMounted(latest)) return true
        const targetWorkUnitId = this.getTargetWorkUnitId()
        if (latest.WorkUnitId == targetWorkUnitId) {
          if (this.isSetupRecordOpen(latest) && latest.ToolingSetupType == this.TOOLING_SETUP) {
            this.showAlertDialog('该工具正在上模，请先完成上模')
          } else {
            this.showAlertDialog('该工具已在本单元上，请先下模')
          }
          return false
        }
        const unitLabel = latest.WorkUnitName || latest.WorkUnitCode || latest.WorkUnitId
        const toolLabel = item.ToolingName || item.ToolingCode || item.ToolingId
        this.showAlertDialog('工具[' + toolLabel + ']仍在工作单元[' + unitLabel + ']上，需下模后再上模。')
        return false
      })
    },
    submitToolAction(item, action) {
      const runTask = (task, successText) => {
        uni.showLoading({ mask: true })
        return task.then(() => {
          uni.hideLoading()
          this.showToastMsg('success', successText)
          this.loadToolList()
        }).catch(err => {
          uni.hideLoading()
          this.showToastMsg('error', (err && err.message) || '操作失败')
          this.loadToolList()
        })
      }
      if (action === 'startSetup') {
        this.guardStartSetup(item).then(ok => {
          if (!ok) return
          runTask(this.startToolingSetup(item, this.TOOLING_SETUP), '上模已开始')
        })
        return
      }
      if (action === 'endSetup') {
        const id = item.latestSetup && item.latestSetup.ToolingOpRecordId
        if (!id) {
          this.showAlertDialog('未找到上模记录')
          return
        }
        runTask(this.endToolingSetup(id), '上模完成')
        return
      }
      if (action === 'endTeardown') {
        const id = item.latestSetup && item.latestSetup.ToolingOpRecordId
        if (!id) {
          this.showAlertDialog('未找到下模记录')
          return
        }
        runTask(this.endToolingSetup(id), '下模完成')
        return
      }
      if (action === 'startTeardown') {
        if (!this.isInjectionArea) {
          if (item.teardownInProgress && item.latestSetup && item.latestSetup.ToolingOpRecordId) {
            runTask(this.endToolingSetup(item.latestSetup.ToolingOpRecordId), '下模完成')
            return
          }
          runTask(this.startToolingSetup(item, this.TOOLING_TEARDOWN).then(id => this.endToolingSetup(id)), '下模完成')
          return
        }
        runTask(this.startToolingSetup(item, this.TOOLING_TEARDOWN), '下模已开始')
      }
    },
    scanToolCode() {
      if (!this.targetWorkUnit) {
        this.showAlertDialog('暂无可用工作单元')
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
      if (this.hasToolOccupyingTarget) {
        this.showAlertDialog('已有工具安装，请先下模后再安装其他工具')
        return
      }
      if (this.canStartSetup(item)) {
        this.onToolAction(item, 'startSetup')
        return
      }
      this.showAlertDialog('当前工具不可操作')
    },
    validateMoldInstalledForStart() {
      return !this.getMoldStartBlockReason()
    },
    getMoldStartBlockReason() {
      const molds = (this.toolList || []).filter(a => this.isMoldTool(a))
      if (!molds.length) return ''
      if (molds.some(a => a.setupInProgress)) return '工单启动前，请先完成上模'
      const installedCount = molds.filter(a => a.installedOnTarget).length
      if (installedCount === 0) return '工单启动前，请先安装模具'
      if (installedCount > 1) return '本单元已安装多套模具，请先下模只保留一套后再启动'
      return ''
    },
    getSopFileExt(item) {
      const path = String((item && (item.WiFilePath || item.WiFileUrl)) || '').split('?')[0].toLowerCase()
      const idx = path.lastIndexOf('.')
      return idx > -1 ? path.slice(idx + 1) : ''
    },
    isSopVideo(item) {
      return ['mp4', 'mov', 'avi', 'wmv', 'webm', 'm4v'].indexOf(this.getSopFileExt(item)) > -1
    },
    getSopCardIcon(item) {
      return this.isSopVideo(item) ? require('@/common/images/mp4.png') : require('@/common/images/pdf.png')
    },
    openSopVideo(item) {
      let url = ''
      if (item.WiFilePath) {
        url = this.$getPathByServerPath(item.WiFilePath)
      } else if (item.WiFileUrl) {
        url = item.WiFileUrl
        if (url.indexOf('http://') !== 0 && url.indexOf('https://') !== 0) {
          url = 'https://' + url
        }
      }
      if (!url) {
        this.showAlertDialog('未找到视频地址')
        return
      }
      this.sopVideoUrl = url
      this.showSopVideo = true
    },
    closeSopVideo() {
      this.showSopVideo = false
      this.sopVideoUrl = ''
    },
    showWorkInstruction(item) {
      if (this.isSopVideo(item)) {
        this.openSopVideo(item)
        return
      }
      if (item.WiType == 1000) {
        uni.showModal({
          title: '内容',
          content: item.WiContent,
          showCancel: false
        });
      } else if (item.WiType == 2000) {
        const fileUrl = this.$getPathByServerPath(item.WiFilePath)
        const fileType = this.isSopVideo(item) ? 'mp4' : (this.getSopFileExt(item) || 'pdf')
        // #ifdef APP-PLUS
        uni.downloadFile({
          url: fileUrl,
          success: (res) => {
            if (res.statusCode === 200) {
              uni.openDocument({
                filePath: res.tempFilePath,
                fileType: fileType,
                success: () => {
                  console.log('打开文档成功');
                }
              });
            }
          }
        });
        plus.runtime.openFile(fileUrl);
        // #endif
        // #ifdef H5
        window.open(fileUrl, '_blank');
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
      if (type == 'uncheck' && (status != 200 || this.DisabledBtn('WOM.WorkOrderMgmt.UnAudit'))) return
      if (type == 'startup' && (status != 200 || !this.orderDetail.WorkCenterId || this.DisabledBtn('WOM.WorkOrderMgmt.Start'))) return
      if (type == 'resume' && (status != 220 || this.DisabledBtn('WOM.WorkOrderMgmt.Resume'))) return
      if (type == 'stop' && (status != 210 || this.DisabledBtn('WOM.WorkOrderMgmt.Suspend'))) return
      if (type == 'cplt' && ((status != 210 && status != 220) || this.DisabledBtn('WOM.WorkOrderMgmt.Complete'))) return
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
      if (type == 'startup' || type == 'resume') {
        uni.showLoading({ mask: true })
        this.loadToolList().then(() => {
          uni.hideLoading()
          const reason = this.getMoldStartBlockReason()
          if (reason) {
            this.showAlertDialog(reason, '提示', 'tool')
            return
          }
          openDialog()
        }).catch(() => {
          uni.hideLoading()
          this.showAlertDialog('工装信息加载失败，无法启动，请稍后重试', '提示', 'tool')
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
    getProgressBarPercent(cpltQty, qty) {
      const n1 = Number(cpltQty) || 0
      const n2 = Number(qty) || 0
      return n2 == 0 ? 0 : (n1 / n2) * 100
    },
    getProgressColor(cpltQty, qty) {
      const n1 = Number(cpltQty) || 0
      const n2 = Number(qty) || 0
      return n1 >= n2 && n2 > 0 ? '#f0001a' : '#32ce7b'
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
          this.loadTechnicianOptions()
          this.$getDictionary("/api/QualityMgmt/GetInspTypeList", 2).then(inspTypes => {
            this.InspTypeList = inspTypes
          }).catch(() => { })
          this.getInspOrder()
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
          FieldValues: ['300'],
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
    getInspOrderResultText(item) {
      return formatInspOrderResultText(item)
    },
    getInspOrderResultClass(item) {
      return formatInspOrderResultClass(item)
    },
    canDeleteInspOrder(item) {
      if (!item || this.DisabledBtn('QCM.IPQCOrder.Delete')) return false
      if (String(item.InspOrderStatus) !== '0') return false
      const uid = this.getCurrentUserId()
      const applicant = Number(item.GeneratedBy || item.CreatedBy || 0)
      return !!(uid && applicant && uid === applicant)
    },
    addInspOrder() {
      if (!this.canApplyFirstArticle) return
      if (!this.orderDetail.WorkOrderId) {
        this.type = 'error'
        this.message = '工单信息不完整'
        this.$refs.popup.open()
        return
      }
      // 技术员选择弹层：选项按本区域字典取；未配置字典时直接走申请
      const ensure = this.TechnicianList && this.TechnicianList.length
        ? Promise.resolve()
        : this.loadTechnicianOptions()
      ensure.then(() => {
        const options = this.TechnicianList || []
        if (!options.length || !this.$refs.technicianPopup) {
          this.confirmApplyFirstArticle('')
          return
        }
        this.$refs.technicianPopup.open({
          options,
          value: '',
          subtitle: this.technicianSheetSubtitle()
        })
      })
    },
    /** 弹层副标题：工单号 + 区域，便于确认取的是本区域技术员 */
    technicianSheetSubtitle() {
      const parts = []
      if (this.orderDetail.WorkOrderNo) parts.push('工单 ' + this.orderDetail.WorkOrderNo)
      if (this.orderDetail.AreaName) parts.push(this.orderDetail.AreaName)
      return parts.join('　·　')
    },
    /** 选中技术员后提交申请（DictionaryCode，可为空表示暂不指定） */
    onTechnicianConfirm(technician) {
      this.confirmApplyFirstArticle(technician || '')
    },
    /** 技术员下拉数据：按工单所属区域取对应 *_Technician 字典分类下的人名 */
    loadTechnicianOptions() {
      const area = {
        areaId: this.orderDetail.AreaId || '',
        areaCode: this.orderDetail.AreaCode || '',
        areaName: this.orderDetail.AreaName || ''
      }
      return getTechnicianOptions(area)
        .then((options) => { this.TechnicianList = options || [] })
        .catch(() => { this.TechnicianList = [] })
    },
    /** 提交首件检申请（技术员已在上一步弹层确认，这里不再二次弹框） */
    confirmApplyFirstArticle(technician) {
      const doc = this
      const userId = doc.getCurrentUserId()
      const now = doc.$moment().format('YYYY-MM-DD HH:mm:ss')
      const payload = {
        SourceType: 'WorkOrder',
        SourceId: doc.orderDetail.WorkOrderId,
        InspType: 1000,
        ControlPlanStage: 2000,
        InventoryId: doc.orderDetail.ProductId || 0,
        Qty: 0,
        MachineNo: doc.orderDetail.WorkCenterCode || '',
        Technician: technician || '',
        InspOrderDate: doc.$moment().format('YYYY-MM-DD'),
        CreatedBy: userId,
        GeneratedBy: userId,
        CreatedAt: now,
        GeneratedAt: now,
        InspOrderDetail: []
      }
      uni.showLoading({ mask: true, title: '提交中' })
      doc.$http.post('/api/QualityMgmt/GenerateInspOrder', JSON.stringify(payload)).then((apiRes) => {
        uni.hideLoading()
        if (doc.$isApiSuccess(apiRes)) {
          doc.type = 'success'
          doc.message = '申请成功'
          doc.$refs.popup.open()
          doc.getInspOrder()
          uni.$emit('refreshQualityList')
        } else {
          doc.type = 'error'
          doc.message = (doc.$errorMsg && doc.$errorMsg(doc.$getApiBody(apiRes))) || '申请失败'
          doc.$refs.popup.open()
        }
      }).catch(() => {
        uni.hideLoading()
      })
    },
    setNonInspOrder() {
      if (!this.canExemptFirstArticle) return
      if (!this.orderDetail.WorkOrderId) {
        this.type = 'error'
        this.message = '工单信息不完整'
        this.$refs.popup.open()
        return
      }
      if ((this.InspOrderList || []).length > 0) {
        this.type = 'warn'
        this.message = '已有首件检单，请先处理后再免检'
        this.$refs.popup.open()
        return
      }
      const doc = this
      uni.showModal({
        title: doc.$t('Notice.Modal_Title'),
        content: '确定将该工单设为免首检？',
        success(res) {
          if (!res.confirm) return
          const userId = doc.getCurrentUserId()
          const workOrderId = doc.orderDetail.WorkOrderId
          const url = '/api/QualityMgmt/SetNonInspOrder?workOrderId=' + workOrderId
            + '&userId=' + userId
            + '&memo='
          uni.showLoading({ mask: true, title: '提交中' })
          doc.$http.get(url).then((apiRes) => {
            uni.hideLoading()
            if (doc.$isApiSuccess(apiRes)) {
              doc.type = 'success'
              doc.message = '已设为免首检'
              doc.$refs.popup.open()
              doc.getDetail()
              uni.$emit('refreshWorkOrder', workOrderId)
              uni.$emit('refreshQualityList')
            } else {
              doc.type = 'error'
              doc.message = (doc.$errorMsg && doc.$errorMsg(doc.$getApiBody(apiRes))) || '操作失败'
              doc.$refs.popup.open()
            }
          }).catch(() => {
            uni.hideLoading()
          })
        }
      })
    },
    cancelNonInspOrder() {
      if (!this.canExemptFirstArticle) return
      if (!this.orderDetail.WorkOrderId) {
        this.type = 'error'
        this.message = '工单信息不完整'
        this.$refs.popup.open()
        return
      }
      const doc = this
      uni.showModal({
        title: doc.$t('Notice.Modal_Title'),
        content: '确定取消免首检？',
        success(res) {
          if (!res.confirm) return
          const workOrderId = doc.orderDetail.WorkOrderId
          uni.showLoading({ mask: true, title: '提交中' })
          doc.$http.get('/api/QualityMgmt/CancelNonInspOrder?workOrderId=' + workOrderId).then((apiRes) => {
            uni.hideLoading()
            if (doc.$isApiSuccess(apiRes)) {
              doc.type = 'success'
              doc.message = '已取消免首检'
              doc.$refs.popup.open()
              doc.getDetail()
              uni.$emit('refreshWorkOrder', workOrderId)
              uni.$emit('refreshQualityList')
            } else {
              doc.type = 'error'
              doc.message = (doc.$errorMsg && doc.$errorMsg(doc.$getApiBody(apiRes))) || '操作失败'
              doc.$refs.popup.open()
            }
          }).catch(() => {
            uni.hideLoading()
          })
        }
      })
    },
    onFirstArticleCreateSuccess() {
      this.getInspOrder()
      uni.$emit('refreshQualityList')
    },
    fetchFirstArticleInspOrders(orderStatus, startDate, endDate) {
      const params = {
        startDate,
        endDate,
        orderStatus: Number(orderStatus)
      }
      if (this.orderDetail.AreaId) params.areaId = Number(this.orderDetail.AreaId)
      if (this.orderDetail.ProductId) params.inventoryId = Number(this.orderDetail.ProductId)
      const qs = Object.keys(params)
        .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
        .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
        .join('&')
      return this.$http.post('/api/QualityMgmt/GetFirstArticleInspOrderList?' + qs, '{}').then((res) => {
        if (!this.$isApiSuccess(res)) return []
        let list = this.$getApiData(res) || []
        if (!Array.isArray(list)) list = list.Collection || []
        return list
      })
    },
    getInspOrder() {
      if (!this.orderDetail.WorkOrderId) {
        this.InspOrderList = []
        return
      }
      const workOrderId = Number(this.orderDetail.WorkOrderId)
      const startDate = this.orderDetail.WorkOrderDate
        ? this.$moment(this.orderDetail.WorkOrderDate).subtract(30, 'days').format('YYYY-MM-DD')
        : this.$moment().subtract(365, 'days').format('YYYY-MM-DD')
      const endDate = this.$moment().add(30, 'days').format('YYYY-MM-DD')
      const statuses = [0, 100, 110, 200]
      this.InspOrderList = []
      Promise.all(statuses.map((status) => this.fetchFirstArticleInspOrders(status, startDate, endDate)))
        .then((groups) => {
          const seen = new Set()
          const list = []
          groups.flat().forEach((row) => {
            if (!row || row.SourceType !== 'WorkOrder') return
            if (Number(row.SourceId) !== workOrderId) return
            const id = row.InspOrderId
            if (id != null && seen.has(id)) return
            if (id != null) seen.add(id)
            list.push({
              ...row,
              OpUserName: row.GeneratedByName || row.CreatedByName || row.OpUserName || ''
            })
          })
          list.sort((a, b) => {
            const ta = a.InspOrderDate ? new Date(a.InspOrderDate).getTime() : 0
            const tb = b.InspOrderDate ? new Date(b.InspOrderDate).getTime() : 0
            return tb - ta
          })
          this.InspOrderList = list
        })
    },
    editInspOrder(item) {
      if (this.DisabledBtn('QCM.IPQCOrder.Edit') || (item.InspOrderStatus != 200 && item.InspOrderStatus != '200' && item.InspOrderStatus != 100 && item.InspOrderStatus != '100')) {
        return;
      }
      setTimeout(() => {
        uni.navigateTo({
          url: '/pages/quality/add?id=' + item.InspOrderId + '&type=编辑&from=workOrderDetail&controlPlanStage=2000'
        });
      }, 100);
    },
    deleteInspOrder(item) {
      if (!this.canDeleteInspOrder(item)) {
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
      if (item1.content.text === '编辑' && !this.DisabledBtn('QCM.IPQCOrder.Edit')) {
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
        'QCM.IPQCOrder.Delete')) {
        url = '/api/QualityMgmt/DeleteInspOrder?id=' + item.InspOrderId;
        content = "删除";
      }
      if (item1.content.text == "启动" && !this.DisabledBtn('QCM.InspOrder.Start')) {
        url = '/api/QualityMgmt/StartInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync(
          'UserId');
        content = "启动";
      }
      if (item1.content.text == "提交" && !this.DisabledBtn('QCM.InspOrder.Submit')) {
        url = '/api/QualityMgmt/SubmitInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync(
          'UserId');
        content = "提交";
      }
      if (item1.content.text == "撤销" && !this.DisabledBtn('QCM.InspOrder.UnSubmit')) {
        url = '/api/QualityMgmt/UnSubmitInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync(
          'UserId');
        content = "撤销";
      }
      if (item1.content.text == "评审" && !this.DisabledBtn('QCM.InspOrder.Review')) {
        url = '/api/QualityMgmt/ReviewInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync(
          'UserId');
        content = "评审";
      }
      if (item1.content.text == "关闭" && !this.DisabledBtn('QCM.InspOrder.Close')) {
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
      const status = String(item.InspOrderStatus);
      if (status === '100') {
        uni.navigateTo({
          url: '/pages/quality/add?id=' + id + '&mode=inspect&firstArticle=1&from=workOrderDetail&controlPlanStage=2000&InspType=1000'
        });
        return;
      }
      if (status === '110') {
        uni.navigateTo({
          url: '/pages/quality/add?id=' + id + '&mode=view-judged&firstArticle=1&from=workOrderDetail&controlPlanStage=2000&InspType=1000'
        });
        return;
      }
      if (status === '200') {
        uni.navigateTo({
          url: '/pages/quality/add?id=' + id + '&mode=view-reviewed&firstArticle=1&from=workOrderDetail&controlPlanStage=2000&InspType=1000'
        });
        return;
      }
      if (status === '0') {
        if (this.$refs.firstArticlePopup) {
          this.$refs.firstArticlePopup.openFromWait(item);
        }
        return;
      }
      uni.navigateTo({
        url: '/pages/quality/add?id=' + id + '&type=查看&from=workOrderDetail&controlPlanStage=2000&InspType=1000'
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
@import '@/common/css/shiftDialog.css';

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
		font-size: 13px;
		line-height: 24px;
		height: 24px;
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

	.content-item.content-item-progress,
	.content-item.content-item-progress:nth-child(2n-1) {
		width: 100%;
		margin-right: 0;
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

	.content-item2-progress {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		overflow: visible;
		white-space: normal;
	}

	.progress-bar {
		flex: 1;
		min-width: 0;
	}

	.progress-text {
		flex-shrink: 0;
		white-space: nowrap;
		margin-left: 8px;
	}

	>>>.uni-progress {
		width: 100%;
		padding-right: 5px;
	}

	>>>.uni-progress-bar {
		background-color: #e5e7eb;
		border-radius: 8px;
		overflow: hidden;
	}

	>>>.uni-progress-inner-bar {
		border-radius: 8px;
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

	.sop-grid {
		display: flex;
		flex-wrap: wrap;
		padding: 4px 6px 0;
	}

	.sop-card {
		width: calc(25% - 12px);
		margin: 6px;
		border: 1px solid #eceff3;
		border-radius: 10px;
		box-sizing: border-box;
		padding: 18px 10px 14px;
		text-align: center;
		background: #fff;
		box-shadow: 0 1px 4px rgba(31, 41, 55, 0.06);
	}

	.sop-card-icon {
		width: 72px;
		height: 72px;
		margin: 4px auto 14px;
	}

	.sop-card-title {
		font-size: 13px;
		color: #4b5563;
		line-height: 20px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.sop-video-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.72);
		z-index: 999;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.sop-video-box {
		position: relative;
		width: 86%;
		max-width: 900px;
	}

	.sop-video {
		width: 100%;
		height: 420px;
		background: #000;
	}

	.sop-video-close {
		position: absolute;
		right: 0;
		top: -36px;
		width: 32px;
		height: 32px;
		line-height: 30px;
		text-align: center;
		color: #fff;
		font-size: 28px;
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

	.tool-row-selected {
		background: #eceff3;
	}

	.tool-check-box {
		width: 16px;
		height: 16px;
		margin: auto;
		border: 1px solid #c5c9d0;
		border-radius: 2px;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 12px;
		line-height: 1;
		color: #fff;
	}

	.tool-check-on {
		background: var(--color-theme1);
		border-color: var(--color-theme1);
	}

	.tool-op-tag {
		display: inline-block;
		min-width: 44px;
		height: 22px;
		line-height: 22px;
		padding: 0 8px;
		border-radius: 999px;
		color: #fff;
		font-size: 12px;
	}

	.tool-op-start {
		background-color: var(--color-status-green, #32ce7b);
	}

	.tool-op-end {
		background-color: var(--color-theme1, #a72126);
	}

	.data-btn.tool-primary-start {
		background-color: var(--color-status-green, #32ce7b);
	}

	.data-btn.tool-primary-end {
		background-color: var(--color-theme1, #a72126);
	}

	.data-btn.tool-cavity-btn {
		background-color: var(--color-status-blue, #2f7cf6);
	}

	.shift-dialog-btn-confirm.is-saving {
		opacity: 0.7;
	}

	.cavity-required-label {
		white-space: nowrap;
	}

	.cavity-required-label .is-required,
	.cavity-required-label text {
		display: inline;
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
    font-size: 14px;
	}

	.data-btn-out-row {
		display: flex;
		justify-content: space-between;
		padding: 0 10px;
		box-sizing: border-box;
	}

	.data-btn-out-row .data-btn {
		width: calc(50% - 5px);
		margin: 0;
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

	.data-btn-cancel-exempt {
		background-color: var(--color-status-orange, #f5a623);
	}

	.no-data-out {
		/* background-color: var(--back-gray); */
		padding: 10px 0;
	}
</style>