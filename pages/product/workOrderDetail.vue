<template>
  <view class="out" :style="{ paddingBottom: orderDetail.WorkOrderStatus&&orderDetail.WorkOrderStatus!=100&&orderDetail.WorkOrderStatus!=300?'calc(100px + env(safe-area-inset-bottom))':'calc(env(safe-area-inset-bottom))' }">
    <!-- <view :style="{top:barHeight+'px'}" class="top-state" :state="orderDetail.WorkOrderStatus">
			<view>{{orderDetail.WorkOrderNo}}</view>
		</view> -->
    <view style="margin: 0 20px 20px 20px;">
      <view class="content-out">
        <view class="content-item">
          <view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
            工单号
          </view>
          <view class="content-item2" style="display:flex">
            <text>{{orderDetail.WorkOrderNo}}</text>
          </view>
        </view>
        <view class="content-item">
          <view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
            订单号
          </view>
          <view class="content-item2">{{orderDetail.MfgOrderNo}}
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
          <view class="content-item2">{{orderDetail.Qty}}</view>
        </view>
        <view class="content-item">
          <view class="content-item1" style="white-space: nowrap;margin-right: 18px;">生产中心</view>
          <view class="content-item2">{{orderDetail.AreaName}} / {{orderDetail.WorkCenterName}}</view>
        </view>
        <view class="content-item">
          <view class="content-item1" style="white-space: nowrap;margin-right: 18px;">状态</view>
          <view class="content-item2">
            <view class="state-item" :state="orderDetail.WorkOrderStatus">
              {{orderDetail.WorkOrderStatus==100?"等待中":orderDetail.WorkOrderStatus==200?"待发布":orderDetail.WorkOrderStatus==210?"进行中":orderDetail.WorkOrderStatus==220?'已挂起':orderDetail.WorkOrderStatus==300?"已完成":""}}
            </view>
          </view>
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
          <view class="content-item2">{{moment2(orderDetail.StartDateTime)}}</view>
        </view>
        <view class="content-item">
          <view class="content-item1" style="white-space: nowrap;margin-right: 18px;">
            结束时间
          </view>
          <view class="content-item2">{{moment2(orderDetail.EndDateTime)}}</view>
        </view>
        <view class="content-item">
          <view class="content-item1">{{$t("Message.Memo")}}</view>
        </view>
        <view class="content-item3">{{orderDetail.Memo}}XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX</view>
      </view>
      <view style="margin-top: 10px;">
        <view class="data-out">
          <view class="content-title">操作记录
            <i class="scutumfont scutum-a-2-shujushousuo icon-add" v-if="expandOR" @click="expandOR = false"></i>
            <i class="scutumfont scutum-a-2-shujudankai icon-add" v-else @click="expandOR = true"></i>
          </view>
          <view class="table-out" style="background:inherit;" v-show="expandOR">
            <view class="item-container" v-for="item,index in OperationRecordList" :key="index">
              <view style="display:flex;padding:0 10px;justify-content: space-between;align-items: center;line-height: 24px;">
                <view>{{moment1(item.OpDateTime)}}</view>
                <view>{{ item.WorkOrderStatus==100 ? '撤审' : item.WorkOrderStatus==200 ? '审核' : item.WorkOrderStatus==210 ? '启动' : item.WorkOrderStatus==220 ? '挂起' : item.WorkOrderStatus==300 ? '完成' : '-' }}工单</view>
                <view>{{item.OpUserName}}</view>
              </view>
            </view>
            <view v-show="OperationRecordList.length==0" class="no-data-out">
              <no-data></no-data>
            </view>

          </view>
        </view>
        <view class="data-out">
          <view class="content-title">作业指导书
            <i class="scutumfont scutum-a-2-shujushousuo icon-add" v-if="expandWi" @click="expandWi = false"></i>
            <i class="scutumfont scutum-a-2-shujudankai icon-add" v-else @click="expandWi = true"></i>
          </view>
          <view class="table-out" style="background:inherit;" v-show="expandWi">
            <uni-swipe-action class="swipe-action-container">
              <uni-list :border="false">
                <uni-swipe-action-item class="item-container" v-for="item,index in OperationStepList" :key="index" :threshold="0" :right-options="item.btnList">
                  <view>
                    <view style="display:flex;padding:10px;align-items: center">
                      <view style="min-width: 120px;line-height: 24px;">{{item.StepName}} </view>
                      <view style="display:flex;align-items: center;line-height: 24px;flex-wrap: wrap;">
                        <view v-for="item2,index2 in item.WorkInstruction" :key="index2" @click="showWorkInstruction(item2)">
                          <view style="padding:0 10px;text-decoration: underline;text-underline-offset: 6px;text-decoration-thickness: 1px;">{{item2.WiTitle}}</view>
                        </view>
                      </view>
                    </view>
                  </view>
                </uni-swipe-action-item>
              </uni-list>
            </uni-swipe-action>
            <view v-show="OperationStepList.length==0" class="no-data-out">
              <no-data></no-data>
            </view>

          </view>
        </view>
        <view class="data-out" v-show="orderDetail.WorkOrderStatus != 100 && orderDetail.WorkOrderStatus != 200">
          <view class="content-title">装卸工具
            <i class="scutumfont scutum-a-2-shujushousuo icon-add" v-if="expandTool" @click="expandTool = false"></i>
            <i class="scutumfont scutum-a-2-shujudankai icon-add" v-else @click="expandTool = true"></i>
          </view>
          <view class="table-out" style="background:inherit;" v-show="expandTool">
            <uni-swipe-action class="swipe-action-container">
              <uni-list :border="false">
                <uni-swipe-action-item class="item-container" v-for="item,index in InspOrderList" :key="index" :threshold="0" :right-options="item.btnList" @click="clickInspOrderBtn($event, item)">
                  <view @click="clickInspOrderList(item)">
                    <view style="display:flex;padding:10px;justify-content: space-between;align-items: center">
                      <text style="font-weight: bold;">模具：*******{{item.ToolingName}}</text>
                      <view class="state-item state-item-orange" style="margin: initial;">拆卸 </view>
                      <view>张三</view>
                      <view>{{$moment(item.InspOrderDate).format("YYYY-MM-DD HH:mm:ss")}}</view>
                    </view>
                  </view>
                </uni-swipe-action-item>
              </uni-list>
            </uni-swipe-action>
            <view v-show="InspOrderList.length==0" class="no-data-out">
              <no-data></no-data>
            </view>
            <view class="data-btn-out" v-show="orderDetail.WorkOrderStatus&&orderDetail.WorkOrderStatus==210">
              <view class="data-btn" @click="addInspOrder">检验</view>
            </view>

          </view>
        </view>
        <view class="data-out" v-show="orderDetail.WorkOrderStatus != 100 && orderDetail.WorkOrderStatus != 200">
          <view class="content-title">完工汇报
            <i class="scutumfont scutum-a-2-shujushousuo icon-add" v-if="expandCplt" @click="expandCplt = false"></i>
            <i class="scutumfont scutum-a-2-shujudankai icon-add" v-else @click="expandCplt = true"></i>
          </view>
          <view v-show="expandCplt">
            <view class="table-out" v-show="completeList.length>0">
              <view class="table-head" style="font-weight:bold">
                <view class="table-col" style="width:25%">生产中心</view>
                <view class="table-col" style="width:25%">合格量</view>
                <view class="table-col" style="width:25%">不合格量</view>
                <view class="table-col" style="width:25%">总量</view>
              </view>
              <view class="table-body">
                <view v-for="item,index in completeList" :key="index">
                  <view class="table-row">
                    <view class="table-col" style="width:25%;text-decoration: underline;" @click="showCompleteDetail(item)">
                      {{item.WorkCenterName}}
                    </view>
                    <view class="table-col" style="width:25%">{{item.totalQty}}</view>
                    <view class="table-col" style="width:25%">{{item.totalBadQty}}</view>
                    <view class="table-col" style="width:25%">{{item.totalNum}}</view>
                  </view>
                  <!-- 展开报工明细 -->
                  <view v-if="item.showDetail" style="padding:5px;background:var(--back-gray);width: calc(100% - 20px);box-sizing: border-box;    margin: auto;">
                    <view class="table-row">
                      <view class="table-col" style="width:25%;">
                        报工时间
                      </view>
                      <view class="table-col" style="width:25%">合格量</view>
                      <view class="table-col" style="width:25%">不合格量</view>
                      <view class="table-col" style="width:25%">总量</view>
                    </view>
                    <uni-swipe-action v-if="item.showDetail">
                      <uni-swipe-action-item class="swipe-action-item" :threshold="0" v-for="item2,index2 in item.details" :key="index2+'-'">
                        <view class="table-row">
                          <view class="table-col" style="width:25%;">
                            {{$moment(item2.WorkCpltOrderDate).format("YYYY-MM-DD")}}
                          </view>
                          <view class="table-col" style="width:25%">{{item2.Qty}}</view>
                          <view class="table-col" style="width:25%">{{item2.BadQty}}</view>
                          <view class="table-col" style="width:25%">{{item2.Num}}</view>
                        </view>
                      </uni-swipe-action-item>
                    </uni-swipe-action>
                  </view>
                </view>
                <view class="table-row" style="font-weight:bold">
                  <view class="table-col" style="width:25%">汇总</view>
                  <view class="table-col" style="width:25%">{{num1}}</view>
                  <view class="table-col" style="width:25%">{{num2}}</view>
                  <view class="table-col" style="width:25%">{{num3}}</view>
                </view>
              </view>
            </view>
            <view v-show="completeList.length==0 && expandCplt" class="no-data-out">
              <no-data></no-data>
            </view>
            <view class="data-btn-out" v-show="orderDetail.WorkOrderStatus&&orderDetail.WorkOrderStatus==210">
              <view class="data-btn" @click="addWorkOrderCplt">报工</view>
            </view>
          </view>
        </view>
        <view class="data-out" v-if="showInspc" v-show="orderDetail.WorkOrderStatus != 100 && orderDetail.WorkOrderStatus != 200">
          <view class="content-title">质量检测
            <i class="scutumfont scutum-a-2-shujushousuo icon-add" v-if="expandInsp" @click="expandInsp = false"></i>
            <i class="scutumfont scutum-a-2-shujudankai icon-add" v-else @click="expandInsp = true"></i>
          </view>
          <view class="table-out" style="background:inherit;" v-show="expandInsp">
            <uni-swipe-action class="swipe-action-container">
              <uni-list :border="false">
                <uni-swipe-action-item class="item-container" v-for="item,index in InspOrderList" :key="index" :threshold="0" :right-options="item.btnList" @click="clickInspOrderBtn($event, item)">
                  <view @click="clickInspOrderList(item)">
                    <view style="display:flex;padding:10px;justify-content: space-between;align-items: center">
                      <view>{{getInspTypeName(item)}}</view>
                      <view>{{item.InspOrderNo}}</view>
                      <!-- 	100（预留状态）：创建，可以启动检验，可删除
									200：检验，可检验，可提交，可关闭（暂用删除替代）
									300：评审，可撤销，可评审
									400：完成
									500：关闭 -->
                      <view class="state-item state-item-orange" v-if="item.InspOrderStatus!=400&&item.InspOrderStatus!=500" style="margin: initial;">检验中 </view>
                      <view class="state-item state-item-gray" v-else-if="item.InspOrderStatus==500" style="margin: initial;">已关闭 </view>
                      <view class="state-item state-item-green" style="margin: initial;" v-else-if="item.InspOrderStatus==400&&item.QualifiedQty>=item.Qty">合格 </view>
                      <view class="state-item state-item-red" style="margin: initial;" v-else-if="item.InspOrderStatus==400&&item.QualifiedQty<item.Qty">不合格 </view>
                      <view>张三</view>
                      <view>{{$moment(item.InspOrderDate).format("YYYY-MM-DD HH:mm:ss")}}</view>
                      <view class="action-items">
                        <image :src="require('@/common/images/edit.png')" :class="DisabledBtn('QCM.InspOrder.Edit')||(item.InspOrderStatus!=200&&item.InspOrderStatus!=100)?'action-icon action-icon-disabled':'action-icon'" style="width: 24px;height: 24px;" @click.stop="editInspOrder(item)">
                        <image :src="require('@/common/images/delete.png')" :class="DisabledBtn('QCM.InspOrder.Delete')||item.InspOrderStatus!=100?'action-icon action-icon-disabled':'action-icon'" style="width: 24px;height: 24px;" @click.stop="deleteInspOrder(item)">
                      </view>
                    </view>
                  </view>
                </uni-swipe-action-item>
              </uni-list>
            </uni-swipe-action>
            <view v-show="InspOrderList.length==0" class="no-data-out">
              <no-data></no-data>
            </view>
            <view class="data-btn-out" v-show="orderDetail.WorkOrderStatus&&orderDetail.WorkOrderStatus==210">
              <view class="data-btn" @click="addInspOrder">检验</view>
            </view>

          </view>
        </view>
      </view>
    </view>
    <view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)" v-show="orderDetail.WorkOrderStatus&&orderDetail.WorkOrderStatus!=100&&orderDetail.WorkOrderStatus!=300">
      <view class="do-action-btn" style="background-color: var(--color-status-green);" :disabled="(orderDetail.WorkOrderStatus!=200&&orderDetail.WorkOrderStatus!=220&&orderDetail.WorkOrderStatus!=230||DisabledBtn('WOM.WorkOrder.Exec'))?1:''" @click="doAction('startup')">
        {{$t('Message.Operator_Start')}}
      </view>
      <view class="do-action-btn" style="background-color: var(--color-status-orange);" :disabled="orderDetail.WorkOrderStatus!=210||DisabledBtn('WOM.WorkOrder.Exec')?1:''" @click="doAction('stop')">{{$t('Message.Operator_Stop')}}</view>
      <view class="do-action-btn" style="background-color: var(--color-status-gray);" :disabled="(orderDetail.WorkOrderStatus!=210&&orderDetail.WorkOrderStatus!=220||DisabledBtn('WOM.WorkOrder.Exec'))?1:''" @click="doAction('complete')">
        {{$t('Message.Operator_Complete')}}
      </view>
    </view>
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
      expandOR: false,
      expandCplt: false,
      expandInsp: false,
      expandWi: false,
      expandTool: false,
      OperationStepList: [],
      // OperationRecordList: [],
      OperationRecordList: [{ OpUserName: "张三", OpDateTime: "2026-04-16 10:00:00", WorkOrderStatus: 200 }, { OpUserName: "李四", OpDateTime: "2026-04-16 10:00:00", WorkOrderStatus: 210 }, { OpUserName: "王五", OpDateTime: "2026-04-16 10:00:00", WorkOrderStatus: 220 }, { OpUserName: "赵六", OpDateTime: "2026-04-16 10:00:00", WorkOrderStatus: 300 }],
    }
  },
  components: {
    // alarmCard,
  },
  computed: {
    i18n() {
      return this.$t('Service')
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
    showWorkInstruction(item) {
      if (item.WiType == 1000) {
        uni.showModal({
          title: '内容',
          content: item.WiContent,
          showCancel: false
        });
      } else if (item.WiType == 2000) {
        // #ifdef APP-PLUS
        console.log(this.$getPathByServerPath(item.WiFilePath))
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
          console.log(e)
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
        FieldName: 'WorkCpltOrderDate',
        Operator: 'DESC'
      }]
      var filters = [];
      filters.push({
        FieldName: 'WorkOrderId',
        FieldValues: [this.workOrderId],
        Operator: 'Equals'
      });
      filters.push({
        FieldName: 'WorkCpltOrderStatus',
        FieldValues: [200],
        Operator: 'Equals'
      });

      sortFilter.FilterConditions = filters;

      this.$http
        .post('/api/OrderMgmt/GetWorkCpltOrderList', JSON.stringify(sortFilter))
        .then(res => {
          this.loadingOutPut = false
          if (res.data.status == 200) {
            let result = JSON.parse(res.data.data).Collection
            console.log(result)
            let data = this.$groupArr(result, 'WorkCenterId')
            console.log(data)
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
                  WorkCpltOrderDate: item.WorkCpltOrderDate,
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
            this.message = this.$errorMsg(res.data)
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
                  if (res.data.status == 200) {
                    doc.type = "success";
                    doc.message = doc.$t("Message.Operator_Delete") + doc.$t(
                      "Notice.Success");
                    doc.$refs.popup.open();
                    doc.getWorkOrderCpltOrder()

                  } else {
                    doc.type = 'error';
                    doc.message = doc.$errorMsg(res.data)
                    doc.$refs.popup.open()
                  }
                })
                .catch(err => { });

            } else if (res.cancel) { }
          }
        });
      }
    },
    doAction(type) {
      if (!type) {
        return
      }
      if (type == 'check' && this.orderDetail.WorkOrderStatus != 100 || this.DisabledBtn('WOM.WorkOrder.Audit')) {
        return
      }
      if (type == 'uncheck' && this.orderDetail.WorkOrderStatus != 200 || this.DisabledBtn('WOM.WorkOrder.Audit')) {
        return
      }
      if (type == 'startup' && this.orderDetail.WorkOrderStatus != 200 && this.orderDetail.WorkOrderStatus != 220 || this.DisabledBtn('WOM.WorkOrder.Exec')) {
        return
      }
      if (type == 'complete' && this.orderDetail.WorkOrderStatus != 210 && this.orderDetail.WorkOrderStatus !=
        220 ||
        this.DisabledBtn('WOM.WorkOrder.Exec')) {
        return
      }
      if (type == 'stop' && this.orderDetail.WorkOrderStatus != 210 || this.DisabledBtn('WOM.WorkOrder.Exec')) {
        return
      }
      let url;
      let text;
      let newStatus;
      switch (type) {
        case "check":
          url = "/api/OrderMgmt/CheckWorkOrder?id=" + this.workOrderId + "&userId=" + uni.getStorageSync("UserId")
          text = this.$t("Message.Operator_Check")
          newStatus = 200
          break;
        case "uncheck":
          url = "/api/OrderMgmt/unCheckWorkOrder?id=" + this.workOrderId + "&userId=" + uni.getStorageSync(
            "UserId")
          text = this.$t("Message.Operator_UnCheck")
          newStatus = 100
          break;
        case "startup":
          url = "/api/OrderMgmt/StartWorkOrder?id=" + this.workOrderId + "&userId=" + uni.getStorageSync("UserId")
          text = this.$t("Message.Operator_Start")
          newStatus = 210
          break;
        case "stop":
          url = "/api/OrderMgmt/SuspendWorkOrder?id=" + this.workOrderId + "&userId=" + uni.getStorageSync("UserId")
          text = this.$t("Message.Operator_Stop")
          newStatus = 220
          break;
        case "complete":
          url = "/api/OrderMgmt/cpltWorkOrder?id=" + this.workOrderId + "&userId=" + uni.getStorageSync(
            "UserId")
          text = this.$t("Message.Operator_Complete")
          newStatus = 300
          break;
      }
      let doc = this
      uni.showModal({
        title: doc.$t("Notice.Modal_Title"),
        content: doc.$t("Notice.Modal_Content_Confirm") + text + doc.$t("Notice.Modal_Content_Last"),
        success: function (res) {
          if (res.confirm) {
            doc.$http
              .get(url)
              .then(res => {
                if (res.data.status == 200) {
                  doc.type = "success";
                  doc.message = text + doc.$t("Notice.Success");
                  doc.$refs.popup.open();
                  doc.getDetail()
                  uni.$emit("refreshWorkOrder", doc.workOrderId)
                } else {
                  doc.type = 'error';
                  doc.message = doc.$errorMsg(res.data)
                  doc.$refs.popup.open()
                }
              })
              .catch(err => { });

          } else if (res.cancel) { }
        }
      });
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
        if (res.data.status == 200) {
          let result = JSON.parse(res.data.data)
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
          if (result.WorkOrderStatus != 100 && result.WorkOrderStatus != 200) {
            this.$getDictionary("/api/QualityMgmt/GetInspTypeList", 2).then(result => {
              this.InspTypeList = result
            })
            this.getSipInventory().then(res => {
              this.getInspOrder()
            })
          }
          this.getOperationStep()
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
          this.message = this.$errorMsg(res.data)
          _selft.$refs.popup.open()
        }
      })
    },
    getOperationStep() {
      if (!this.orderDetail.OperationId) {
        return
      }
      this.$http.get("/api/ProcessMgmt/GetRoutingOperationById?id=" + this.orderDetail.OperationId).then(res => {
        if (res.data.status == 200) {
          let result = JSON.parse(res.data.data)
          this.$http.get("/api/ProcessMgmt/GetRoutingById?id=" + result.RoutingId).then(res => {
            if (res.data.status == 200) {
              let result2 = JSON.parse(res.data.data)
              let operation = result2.RoutingOperation.find(a => {
                return a.OperationId == this.orderDetail.OperationId
              })
              if (operation) {
                this.OperationStepList = operation.OperationStep
                console.log(this.OperationStepList)
              }
            }
          })
        }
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
        let doc = this
        let filter = {
          filterConditions: [{
            "fieldName": "InventoryId",
            "fieldValues": [
              this.orderDetail.ProductId
            ],
            "operator": "Equals"
          }, {
            "fieldName": "SipType",
            "fieldValues": [
              2000 //过程检
            ],
            "operator": "Equals"
          }]
        }
        let url = "/api/QualityMgmt/GetSipList"
        this.$http.post(url, JSON.stringify(filter)).then(res => {
          if (res.data.status == 200) {
            let result = JSON.parse(res.data.data).Collection
            if (result.length > 0) {
              this.showInspc = true
              resolve()
            } else {
              this.showInspc = false
            }
          }
        })
      })
    },
    addInspOrder() {
      uni.navigateTo({
        url: "/pages/quality/add?WorkOrderId=" + this.orderDetail.WorkOrderId + "&WorkOrderNo=" + this
          .orderDetail.WorkOrderNo + "&from=workOrderDetail"
      })
    },
    //获取过程检单
    getInspOrder() {
      let doc = this
      let filter = {
        filterConditions: [{
          "fieldName": "WorkOrderId",
          "fieldValues": [
            this.orderDetail.WorkOrderId
          ],
          "operator": "Equals"
        }]
      }
      let url = "/api/QualityMgmt/GetInspOrderList"
      this.InspOrderList = []
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.data.status == 200) {
          let result = JSON.parse(res.data.data).Collection
          console.log(result)
          this.InspOrderList = result
          // this.InspOrderList.forEach((it) => {
          //   let btnList = [];
          //   if (it.InspOrderStatus == '100') {
          //     btnList.push({
          //       text: '编辑',
          //       style: {
          //         backgroundColor: this.DisabledBtn(
          //           'QCM.InspOrder.Edit') ?
          //           'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
          //       },
          //     });
          //     btnList.push({
          //       text: '启动',
          //       style: {
          //         backgroundColor: this.DisabledBtn(
          //           'QCM.InspOrder.Audit') ?
          //           'rgba(170,118,227,0.5)' : 'rgba(170,118,227,1)',
          //       },
          //     });
          //     btnList.push({
          //       text: '删除',
          //       style: {
          //         backgroundColor: this.DisabledBtn(
          //           'QCM.InspOrder.Delete') ?
          //           'rgba(247, 81, 74,0.5)' : 'rgba(247, 81, 74,1)',
          //       },
          //     });
          //   }
          //   if (it.InspOrderStatus == '200') {
          //     btnList.push({
          //       text: '编辑',
          //       style: {
          //         backgroundColor: this.DisabledBtn(
          //           'QCM.InspOrder.Edit') ?
          //           'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
          //       },
          //     });
          //     btnList.push({
          //       text: '提交',
          //       style: {
          //         backgroundColor: this.DisabledBtn(
          //           'QCM.InspOrder.Audit') ?
          //           'rgba(50, 206, 123,0.5)' : 'rgba(50, 206, 123,1)',
          //       },
          //     });
          //     btnList.push({
          //       text: '关闭',
          //       style: {
          //         backgroundColor: this.DisabledBtn(
          //           'QCM.InspOrder.Audit') ?
          //           'rgba(140, 140,140,0.5)' : 'rgba(140, 140, 140,1)',
          //       },
          //     });
          //   }
          //   if (it.InspOrderStatus == '300') {
          //     btnList.push({
          //       text: '撤销',
          //       style: {
          //         backgroundColor: this.DisabledBtn(
          //           'QCM.InspOrder.Audit') ?
          //           'rgba(170,118,227,0.5)' : 'rgba(170,118,227,1)',
          //       },
          //     });
          //     btnList.push({
          //       text: '评审',
          //       style: {
          //         backgroundColor: this.DisabledBtn(
          //           'QCM.InspOrder.Audit') ?
          //           'rgba(68, 95, 237,0.5)' : 'rgba(68, 95, 237,1)',
          //       },
          //     });
          //   }
          //   if (this.orderDetail.WorkOrderStatus && this.orderDetail.WorkOrderStatus == 210) {
          //     this.$set(it, 'btnList', btnList);
          //   }
          // });
        }
      })
    },
    editInspOrder(item) {
      if (this.DisabledBtn('QCM.InspOrder.Edit') || (item.InspOrderStatus != 200 && item.InspOrderStatus != 100)) {
        return;
      }
      setTimeout(() => {
        uni.navigateTo({
          url: '/pages/quality/add?id=' + item.InspOrderId + '&type=编辑&from=workOrderDetail'
        });
      }, 100);
    },
    deleteInspOrder(item) {
      if (this.DisabledBtn('QCM.InspOrder.Delete') || item.InspOrderStatus != 100) {
        return;
      }
      let url = '/api/QualityMgmt/DeleteInspOrder?id=' + item.InspOrderId;
      uni.showModal({
        title: doc.$t("Notice.Modal_Title"),
        content: "确定删除吗？",
        success: function (res) {
          if (res.confirm) {
            doc.$http
              .get(url)
              .then(res => {
                if (res.data.status == 200) {
                  doc.type = "success";
                  doc.message = "删除成功";
                  doc.$refs.popup.open();
                  doc.getInspOrder()
                } else {
                  doc.type = 'error';
                  doc.message = doc.$errorMsg(res.data)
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
            url: '/pages/quality/add?id=' + item.InspOrderId + '&type=编辑&from=workOrderDetail'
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
                if (res.data.status == 200) {
                  doc.type = "success";
                  doc.message = content + doc.$t("Notice.Success");
                  doc.$refs.popup.open();
                  doc.getInspOrder()
                } else {
                  doc.type = 'error';
                  doc.message = doc.$errorMsg(res.data)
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
        url: '/pages/quality/add?id=' + id + '&type=查看&from=workOrderDetail'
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
                if (res.data.status == 200) {
                  doc.type = "success";
                  doc.message = "删除成功";
                  doc.getWorkOrderCpltOrder()
                  doc.$refs.popup.open();
                } else {
                  doc.type = 'error';
                  doc.message = doc.$errorMsg(res.data)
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
    // 			if (res.data.status == 200) {
    // 				let result = JSON.parse(res.data.data)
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
    // 		if (res.data.status == 200) {
    // 			let result = JSON.parse(res.data.data).Collection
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
        if (res.data.status == 200) {
          let result = JSON.parse(res.data.data)
          this.processList = result.sort(function (a, b) {
            return doc.moment1(a.ProcessDateTime) < doc.moment1(b.ProcessDateTime) ? -1 : 1
          })
        } else {
          this.type = "error";
          var _selft = this;
          this.message = this.$errorMsg(res.data)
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
  line-height: 27px;
  align-items: center;
  width: calc(50% - 10px);
}

.content-item:nth-child(2n-1) {
  margin-right: 20px;
}

.content-item1 {
  min-width: 30px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #333;
  font-size: 14px;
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

.item-title {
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
  padding: 15px 2px;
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
  display: flex;
  align-items: center;
  height: 24px;
}

.action-icon {
  width: 24px;
  height: 24px;
}

.action-icon + .action-icon {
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

.table-out .item-container:last-child {
  margin-bottom: 0px;
}

.type-item {
  border: 1px solid #666;
  border-radius: 4px;
  padding: 2px 4px;
}

>>> .uni-swipe_button-text {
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
  background-color: var(--back-gray);
  padding: 10px 0;
}
</style>