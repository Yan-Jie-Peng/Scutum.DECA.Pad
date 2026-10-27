<template>
  <view class="container" :style="{'padding-bottom':AndonList.length>0?AnDonWidth+50+'px':'0'}">
    <!-- 安灯呼叫 -->
    <view v-if="AndonList.length>0" class="andon-container">
      <!-- 固定于此位置，限定5个呼叫，四个字，少于5个的则灰显，按下即呼叫并闪烁，再次按下则取消，绿色为正常，黄色为呼叫，红色为超期呼叫 -->
      <view class="eq-info" style="padding:0">
        <view class="andon-item " v-for="(item,index) in AndonList" :key="index" @click.stop="clickAndon(item)" :style="{width:'20%',padding:'10px 0 10px 0'}">
          <view class="andon-back" :style="{width:AnDonWidth+'px',height:AnDonWidth+'px'}">
            <view class="adon-back-in" :state="getstate(item)" :style="{width:AnDonWidth-16+'px',height:AnDonWidth-16+'px'}"></view>
          </view>
          <view class="andon-text">{{getAndonText(item)}}</view>
        </view>
      </view>
    </view>
    <view class="data-out" style="background-color: #fff;">
      <!-- <view class="content-title">今日概览</view> -->
      <view class="eq-info">
        <view class="eq-info-item">
          <view class="eq-info-text1">状态</view>
          <view class="eq-info-text2">
            <view class="state-item" :state='WorkCenterStatus'>{{getRunningStatus()}}</view>
          </view>
        </view>
        <view class="eq-info-item">
          <view class="eq-info-text1">产量</view>
          <view class="eq-info-text2" style="padding-right: 20px;">{{CalcQty}}</view>
        </view>
        <view class="eq-info-item">
          <view class="eq-info-text1">CT(s)</view>
          <view class="eq-info-text2">{{CtNum}}</view>
        </view>
        <view class="eq-info-item">
          <view class="eq-info-text1">OEE(%)</view>
          <view class="eq-info-text2">{{Oee}}<i :class="OeeTop?'scutum-zengchang scutumfont jiantou1':'scutum-zengchang scutumfont jiantou2'"></i>
          </view>
        </view>
      </view>
    </view>
    <view class="data-out" style="padding:0 5px 0px 5px">
      <scroll-view class="my-tab-container" scroll-x="true" v-if="WorkCenterType==1020">
        <view class="my-tab-in " :style="{width:WorkUnitListTabWidth+'px'}">
          <view :class="TabWorkUnitId==item1.WorkUnitId?'my-tab-item-workunit  my-tab-item my-current-tab-item':'my-tab-item-workunit  my-tab-item'" v-for="(item1,index1) in WorkUnitList" :key="index1" @click="getEquipment(item1)">
            <view class="my-tab-name">{{item1.WorkUnitName}}</view>
            <view class="my-tab-line"></view>
          </view>
        </view>
      </scroll-view>
      <view style="padding:0 ;position: relative;overflow: hidden;" v-if="CurrentEqInfo.EqCode">

        <!-- <image mode="aspectFit" src="../../common/images/alarmIcon.png" class='alarm-img'
					@click.stop="showAndon">
				</image> -->
        <view @click="toEqDetail(CurrentEqInfo)" style="background-color: var(--back-gray);;border-radius: 8px;padding:15px;margin: 0 5px;position:relative;">
          <!-- <i class="scutumfont scutum-gantanhao1 andon-icon1"></i> -->
          <image mode="aspectFit" v-if="CurrentEqInfo.EqImage&&CurrentEqInfo.EqImage.length>0" :src="getImg(CurrentEqInfo)" class='eq-img'></image>
          <view class="eq-info">
            <view class="eq-info-item">
              <view class="eq-info-text1">{{$t('Message.Equipment_Code')}}：</view>
              <view class="eq-info-text2">{{CurrentEqInfo.EqCode?CurrentEqInfo.EqCode:'-'}}</view>
            </view>
            <view class="eq-info-item">
              <view class="eq-info-text1">{{$t('Message.Equipment_Name')}}：</view>
              <view class="eq-info-text2">{{CurrentEqInfo.EqName?CurrentEqInfo.EqName:'-'}}</view>
            </view>
            <view class="eq-info-item">
              <view class="eq-info-text1">品牌：</view>
              <view class="eq-info-text2">{{CurrentEqInfo.EqBrand?CurrentEqInfo.EqBrand:'-'}}</view>
            </view>
            <view class="eq-info-item">
              <view class="eq-info-text1">规格：</view>
              <view class="eq-info-text2">{{CurrentEqInfo.EqSpec?CurrentEqInfo.EqSpec:'-'}}</view>
            </view>
          </view>
          <!-- 关键参数 -->
          <!-- 	<view class="eq-info ">
						<view class="eq-info-item" v-for="(item,index) in keyParamsList" :key="index">
							<view class="eq-info-text1">{{item.ParamName}}</view>
							<view class="eq-info-text2"
								:style="{'background':getText2Back(item),'color':item.color?item.color:'#000'}">
								{{getTagValueByTagFullName(item)}}
							</view>
						</view>
					</view> -->
        </view>
        <!-- 辅机 -->
        <uni-swiper-dot class="uni-swiper-dot-box" v-if="FuJiList.length>0" :info="FuJiList.length>1?FuJiList:[]" :current="currentSwiper" :mode="mode" field="content" :dots-styles="dotsStyles" :style="{height:FuJiList.length>1?'105px':'auto','margin-top':'10px'}">
          <swiper class="swiper-box" @change="changeSwiper" :current="swiperDotIndex" style="height:70px">
            <swiper-item v-for="(item, index) in FuJiList" :key="index" class="equipment-item-container">
              <view class="equipment-item" v-for="(item2,index2) in item" :key="index2" :style="{width:FuJiWidth+'px','margin':'0 5px ','border-radius':'8px','background-color': 'var(--back-gray)'}" @click="toAuxiliary(item2)">
                <!-- <i class="scutumfont scutum-gantanhao1 andon-icon1"></i> -->
                <view style="display: flex;align-items: center;width:50%;height:40px;flex-wrap: wrap;position: relative;">
                  <image mode="aspectFit" :src="getImg(item2)" v-show="(item2.EqImage&&item2.EqImage.length>0)||item2.DigitalEntityTypeIcon" :style="{'height':'40px','width':'100%'}"></image>
                  <view v-show="(!item2.EqImage||(item2.EqImage&&item2.EqImage.length==0))&&!item2.DigitalEntityTypeIcon" style="width: 100%;">
                    <no-img></no-img>
                  </view>
                </view>
                <!-- //有辅机报警的时候 margin-top:20px -->
                <view class="equipemt-item-text" style="position: relative;width: 50%;">
                  <view style="position: relative;width: 100%;text-align: center;color:#333">
                    <view style="width: 100%;text-align: left;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;text-align: center;display: flex;align-items: center;justify-content:center">
                      <text style="display: inline-block;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;justify-content:center">{{item2.EqName}}</text>
                    </view>
                  </view>
                </view>

              </view>
            </swiper-item>
          </swiper>
        </uni-swiper-dot>
        <!-- 辅机 -->
        <!-- 	<view class="equipment-item-container-out"
					v-if="CurrentEqInfo.EqAuxiliary&&CurrentEqInfo.EqAuxiliary.length>0"
					:style="{'padding':'10px 0 0 0','display':'flex'}">
					<scroll-view scroll-x="true" style="width:calc(100%)" class="scrollX" @scroll="scrollAuxiliary"
						:scroll-left="scrollAuxiliaryLeft">
						<view class="equipment-item-container"
							:style="{width:(FuJiWidth+10)*CurrentEqInfo.EqAuxiliary.length-10+'px'}">
							<view class="equipment-item" v-for="(item2,index2) in CurrentEqInfo.EqAuxiliary"
								:key="index2"
								:style="{width:FuJiWidth+'px','margin-left':index2==0?0:'10px','border-radius':'8px','background-color': '#e4e4e4'}"
								@click="toAuxiliary(item2)">
								<view
									style="display: flex;align-items: center;width:50%;height:60px;flex-wrap: wrap;position: relative;">
									<image mode="aspectFit" :src="getImg(item2)"
										v-show="(item2.EqImage&&item2.EqImage.length>0)||item2.DigitalEntityTypeIcon"
										:style="{'height':'50px','width':'100%'}"></image>
									<view
										v-show="(!item2.EqImage||(item2.EqImage&&item2.EqImage.length==0))&&!item2.DigitalEntityTypeIcon"
										style="width: 100%;">
										<no-img></no-img>
									</view>
								</view>
								<view class="equipemt-item-text" style="position: relative;width: 50%;">
									<view style="position: relative;width: 100%;text-align: center;color:#333">
										<view
											style="width: 100%;text-align: left;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;text-align: center;display: flex;align-items: center;">
											<text style="white-space: nowrap;"></text><text
												style="display: inline-block;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;">{{item2.EqName}}</text>
										</view>
											<view
											style="width: 100%;text-align: left;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;text-align: center;display: flex
											;align-items: center;margin-top:5px">
											<text>状态：</text>
											 <view class="eq-info-text2" v-if="item2.StatusItem"
												:style="{'background':getText2Back(item2.StatusItem),'color':item2.color?item2.color:'#fff','width':'30px'}">
												{{getTagValueByTagFullName(item2.StatusItem)}}
											</view>
											<view v-else>-</view>
										</view>
									</view>
								</view>

							</view>
						</view>
					</scroll-view>
				</view> -->
      </view>
      <!-- //单元下面还没有设备 -->
      <view style="background-color: #fff;padding:0 10px 10px 10px;position: relative;overflow: hidden;" v-else>
        <no-data text="暂无设备"></no-data>
      </view>
      <!-- <slide-bar :width="slideWidth" :left="slideLeft" v-show="showScroll1"></slide-bar> -->
    </view>
    <!-- 订单跟踪 -->
    <view class="data-out" v-if="WorOrderList.length>0&&$store.state.currentProductEdition>1">
      <view class="content-title" style="border-bottom: none;">工单跟踪</view>
      <view class="eq-info">
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">工单号</view>
          <view class="eq-info-text2">{{RunningWorOrder.WorkOrderNo}}</view>
        </view>
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">状态</view>
          <view class="eq-info-text2" :state='RunningWorOrder.WorkOrderStatus'>
            {{RunningWorOrder.WorkOrderStatus==200?'待发布':RunningWorOrder.WorkOrderStatus==210?'进行中':RunningWorOrder.WorkOrderStatus==220?'已挂起':''}}
          </view>
        </view>
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">产品名称</view>
          <view class="eq-info-text2">{{RunningWorOrder.ProductName}}</view>
        </view>
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">产品规格</view>
          <view class="eq-info-text2">{{RunningWorOrder.ProductModelNo}}</view>
        </view>
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">加工工序</view>
          <view class="eq-info-text2">{{RunningWorOrder.OperationName}}</view>
        </view>
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">生产进度</view>
          <view class="eq-info-text2" style="width: calc(100% - 110px);display: flex;">
            <!-- show-info -->
            <progress :percent="getPercent(RunningWorOrder.CpltQty,RunningWorOrder.Qty)" stroke-width="7" :state='RunningWorOrder.WorkOrderStatus' />
            <text style="white-space: nowrap;">{{RunningWorOrder.CpltQty}} / {{RunningWorOrder.Qty}}</text>
          </view>
        </view>
        <view class="MO-btn-container">
          <view style="display: flex;width: calc(100% - 100px);justify-content: left;">
            <view class='btn-1' state='green' v-if="(RunningWorOrder.WorkOrderStatus == '200' && !DisabledBtn('WOM.WorkOrderMgmt.Start')) || (RunningWorOrder.WorkOrderStatus == '220' && !DisabledBtn('WOM.WorkOrderMgmt.Resume'))" @click="toHandleWorkOrder('start')">{{ RunningWorOrder.WorkOrderStatus == '220' ? '恢复' : '启动' }}</view>
            <!-- <view class='btn-1' state='green' v-else style="opacity: 0.2;">启动</view> -->
            <view class='btn-1' state='yellow' v-if="RunningWorOrder.WorkOrderStatus == '210' && !DisabledBtn('WOM.WorkOrderMgmt.Suspend')" @click="toHandleWorkOrder('stop')">挂起</view>
            <!-- <view class='btn-1' state='orange' v-else style="opacity: 0.2;">挂起</view> -->
            <view class='btn-1' state='gray' v-if="RunningWorOrder.WorkOrderStatus == '200' && !DisabledBtn('WOM.WorkOrderMgmt.Close')" @click="toHandleWorkOrder('close')">关闭</view>
            <!-- <view class='btn-1' state='gray' v-else style="opacity: 0.2;">关闭</view> -->
          </view>
          <view class='btn-split-line' v-if="RunningWorOrder.WorkOrderStatus == '210' && !DisabledBtn('WOM.WorkOrderMgmt.Report')"></view>
          <view class='btn-1' state='blue' v-if="RunningWorOrder.WorkOrderStatus == '210' && !DisabledBtn('WOM.WorkOrderMgmt.Report')" @click="toCpltOrder(RunningWorOrder)">报工</view>
        </view>
      </view>
    </view>
    <!-- 联网版工单 -->
    <view class="data-out" v-if="$store.state.currentProductEdition==1">
      <view class="content-title" style="border-bottom: none;display: flex;justify-content: space-between;align-items: center;">工单跟踪
        <view class='btn-1' state='blue' v-if="RunningWorOrder.WorkOrderStatus&&RunningWorOrder.WorkOrderStatus == '210' && !DisabledBtn('WOM.WorkOrderMgmt.Complete')" @click="toHandleWorkOrder('complete')">完成</view>
      </view>
      <view class="add-workorder" @click="showValue2 = true" v-if="!RunningWorOrder.WorkOrderNo && !DisabledBtn('WOM.WorkOrderMgmt.Add')">
        <i class="scutum-jiahao scutumfont " style="margin-right: 5px;"></i>添加工单
      </view>
      <view class="eq-info" v-else>
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">工单号</view>
          <view class="eq-info-text2">{{RunningWorOrder.WorkOrderNo}}</view>
        </view>
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">产品名称</view>
          <view class="eq-info-text2">{{RunningWorOrder.ProductName}}</view>
        </view>
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">产品规格</view>
          <view class="eq-info-text2">{{RunningWorOrder.ProductModelNo}}</view>
        </view>
        <view class="eq-info-item Mo-item">
          <view class="eq-info-text1">理论进度</view>
          <view class="eq-info-text2" style="width: calc(100% - 110px);display: flex;">
            <!-- show-info -->
            <progress :percent="getPercent(RunningWorOrder.CpltQty,RunningWorOrder.Qty)" stroke-width="7" :state='RunningWorOrder.WorkOrderStatus' />
            <text style="white-space: nowrap;">{{RunningWorOrder.CpltQty}} / {{RunningWorOrder.Qty}}</text>
          </view>
        </view>
      </view>
    </view>
    <!-- 产量统计 -->
    <view class="data-out">
      <view class="content-title" style="border-bottom: none;">产量统计</view>
      <view class="chart-container">
        <l-echart ref="chart_1"></l-echart>
        <!-- 	<view v-show="dataChartProduction.length==0" style="background-color: #fff;height: 100%;width: 100%;display: flex;align-items: center;position: absolute;top:0;left:0;">
					<no-data ></no-data>
				</view> -->
      </view>
      <view class="chart-date">
        <view :class="dateProduction==1?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(1,'production')">近7日</view>
        <view :class="dateProduction==2?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(2,'production')">近1月</view>
        <view :class="dateProduction==3?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(3,'production')">近3月</view>
        <view :class="dateProduction==4?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(4,'production')">近6月</view>
        <view :class="dateProduction==5?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(5,'production')">近1年</view>
      </view>
    </view>
    <!-- OEE分析 -->
    <view class="data-out">
      <view class="content-title" style="border-bottom: none;">OEE趋势</view>
      <view class="chart-container">
        <l-echart ref="chart_2"></l-echart>
        <!-- <view v-show="dataChartOee.length==0" style="background-color: #fff;height: 100%;width: 100%;display: flex;align-items: center;position: absolute;top:0;left:0;">
					<no-data ></no-data>
				</view> -->
      </view>
      <view class="chart-date">
        <view :class="dateOee==1?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(1,'oee')">近7日</view>
        <view :class="dateOee==2?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(2,'oee')">近1月</view>
        <view :class="dateOee==3?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(3,'oee')">近3月</view>
        <view :class="dateOee==4?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(4,'oee')">近6月</view>
        <view :class="dateOee==5?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(5,'oee')">近1年</view>
      </view>
    </view>
    <!-- CT分析 -->
    <view class="data-out">
      <view class="content-title" style="border-bottom: none;">CT趋势</view>
      <view class="chart-container">
        <l-echart ref="chart_3"></l-echart>
        <!-- 	<view v-show="dataChartCt.length==0" style="background-color: #fff;height: 100%;width: 100%;display: flex;align-items: center;position: absolute;top:0;left:0;">
					<no-data ></no-data>
				</view> -->
      </view>
      <view class="chart-date">
        <view :class="dateCt==1?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(1,'ct')">近7日</view>
        <view :class="dateCt==2?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(2,'ct')">近1月</view>
        <view :class="dateCt==3?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(3,'ct')">近3月</view>
        <view :class="dateCt==4?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(4,'ct')">近6月</view>
        <view :class="dateCt==5?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(5,'ct')">近1年</view>
      </view>
    </view>
    <!-- 能耗趋势 -->
    <view class="data-out">
      <view class="content-title" style="border-bottom: none;">能耗趋势</view>
      <view class="chart-container">
        <l-echart ref="chart_4"></l-echart>
        <!-- <view v-show="dataChartEnergy.length==0" style="background-color: #fff;height: 100%;width: 100%;display: flex;align-items: center;position: absolute;top:0;left:0;">
					<no-data ></no-data>
				</view> -->
      </view>
      <view class="chart-date">
        <view :class="dateNh==1?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(1,'nh')">近7日</view>
        <view :class="dateNh==2?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(2,'nh')">近1月</view>
        <view :class="dateNh==3?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(3,'nh')">近3月</view>
        <view :class="dateNh==4?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(4,'nh')">近6月</view>
        <view :class="dateNh==5?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(5,'nh')">近1年</view>
      </view>
    </view>
    <uni-popup ref="popupDialog" type="dialog">
      <uni-popup-dialog ref="popupDialog" :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="handleDialog">
        <view v-if="actionType!='stop'">
          <text>{{ content }}</text>
        </view>
        <view v-else>
          <view style="margin-bottom: 10px;">挂起工单，是否释放生产资源?</view>
          <radio-group @change="radioChange" style="display: flex;font-size: 16px;justify-content: space-around;">
            <label class="uni-list-cell uni-list-cell-pd" style="display: flex;">
              <view>
                <radio value="1" :checked="'1' === currentRadio" />
              </view>
              <view>是</view>
            </label>
            <label class="uni-list-cell uni-list-cell-pd" style="display: flex;">
              <view>
                <radio value="0" :checked="'0' === currentRadio" />
              </view>
              <view>否</view>
            </label>
          </radio-group>
        </view>
      </uni-popup-dialog>
    </uni-popup>
    <work-order-add :showValue2.sync="showValue2" @refreshWorkOrder="refreshWorkOrder" :WorkCenterId="WorkCenterId"></work-order-add>
  </view>
</template>

<script>
import WorkOrderAdd from '@/pages/home/workOrderAdd.vue';
// import * as echarts from 'echarts'
import * as echarts from 'echarts'
let timer1;
let timerHome;
export default {
  components: {
    WorkOrderAdd
  },
  data() {
    return {
      currentRadio: "1",
      AnDonWidth: 0,
      FuJiWidth: 0,
      actionType: "",
      title: "",
      content: "",
      RunningWorOrder: {},
      WorOrderList: [],
      dataChartProduction: [],
      dataChartOee: [],
      dataChartCt: [],
      dataChartEnergy: [],
      WorkCenterType: "",
      CalcQty: "",
      CtNum: "",
      Ct: "",
      Oee: "",
      OeeTop: "",
      WorkCenterStatus: "",
      dateProduction: 1,
      dateOee: 1,
      dateCt: 1,
      dateNh: 1,
      showFuJiImg: false,
      EquipmentList: [],
      TabWorkUnitId: "",
      WorkCenterName: "",
      WorkCenterId: "",
      WorkUnitListTabWidth: 0,
      tabIndexWorkUnit: 0,
      WorkUnitList: [],
      GuanJianParamKeyObject: {}, //存关键参数点位的ParamKey
      allTagValueGoodObj: {},
      CurrentEqInfo: {},
      keyParamsList: [],
      EqId: "",
      visibleAndon: false,
      WorkingModeValue: { //运行模式的枚举值
        4010: this.$t("WorkingMode.4010"),
        4020: this.$t("WorkingMode.4020"),
        4030: this.$t("WorkingMode.4030"),
        4040: this.$t("WorkingMode.4040"),
        4050: this.$t("WorkingMode.4050"),
        4090: this.$t("WorkingMode.4090"),
        4060: this.$t("WorkingMode.4060"),
      },
      RunningStatusValue: { //运行状态的枚举值
        0: this.$t("Message.Equipment_NoLine"),
        3010: this.$t("Message.Equipment_Free"),
        3020: this.$t("Message.Equipment_Running"),
        3030: this.$t("Message.Equipment_Fail"),
        3040: this.$t("Message.Equipment_Offline"),
      },
      AlarmStatusObj: {},
      AndonTypeList: [],
      AndonTypeList: [{
        AndonTypeName: "设备"
      }, {
        AndonTypeName: "质量"
      }, {
        AndonTypeName: "工艺"
      }],
      AndonList: [],
      scrollLeftNum: 0,
      showScroll1: false,
      slideWidth: 0,
      slideLeft: 0,
      scrollAuxiliaryLeft: 0,
      old: {
        scrollLeft: 0
      },
      optionBar: {
        animation: false,
        grid: {
          left: 10,
          right: 10,
          bottom: 10,
          top: 15,
          containLabel: true
        },
        tooltip: {
          trigger: "item",
          confine: true
        },
        title: {},
        xAxis: {
          data: [],
          axisLabel: {
            color: '#666'
          },
          axisTick: {
            show: false
          },
          axisLine: {
            show: false
          },
        },
        yAxis: {
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            color: '#666'
          },
          splitLine: {
            //分割线配置
            show: true,
            lineStyle: {
              color: "rgba(219,225,255,0.2)",
            },
          },
        },
        series: [{
          type: 'bar',
          barMaxWidth: '40px',
          showBackground: true,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
              offset: 0,
              color: '#83bff6'
            },
            {
              offset: 0.5,
              color: '#4472c4'
            },
            {
              offset: 1,
              color: '#4472c4'
            }
            ])
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                offset: 0,
                color: '#2378f7'
              },
              {
                offset: 0.7,
                color: '#2378f7'
              },
              {
                offset: 1,
                color: '#83bff6'
              }
              ])
            }
          },
          data: []
        }]
      },
      optionLine: {
        animation: false,
        grid: {
          left: 10,
          right: 10,
          bottom: 10,
          top: 15,
          containLabel: true
        },
        tooltip: {
          trigger: "axis",
          confine: true,
          formatter: `{b}：{c}`
        },
        xAxis: {
          type: 'category',
          data: []
        },
        yAxis: {
          type: 'value',
          splitLine: {
            //分割线配置
            show: true,
            lineStyle: {
              color: "rgba(219,225,255,0.4)",
            },
          },
        },
        series: [{
          data: [],
          type: 'line',
          itemStyle: {
            /*设置折线颜色*/
            normal: {
              color: 'rgba(68, 114, 196, 0.6)'
            }
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
              offset: 0,
              color: 'rgba(68, 114, 196,0.3)'
            },
            {
              offset: 1,
              color: 'rgba(68, 114, 196,0)'
            }
            ])
          },
        }]
      },
      modeIndex: -1,
      styleIndex: -1,
      currentSwiper: 0,
      mode: 'default',
      swiperDotIndex: 0,
      FuJiList: [],
      dotsStyles: {
        backgroundColor: 'rgba(255, 90, 95,0.3)',
        border: '1px rgba(255, 90, 95,0.3) solid',
        color: '#fff',
        selectedBackgroundColor: 'rgba(167, 33, 38,0.9)',
        selectedBorder: '1px rgba(167, 33, 38,0.9) solid'
      },
      showValue2: false
    }
  },
  onLoad(option) {
    this.WorkCenterName = option.WorkCenterName
    this.WorkCenterId = option.WorkCenterId

    this.getWorkUnit()
    this.getWorkCenterDetail()
    this.getWorkOrder()
    uni.setNavigationBarTitle({
      title: option.WorkCenterName
    })
    uni.$on("refreshWorkCpltOrder", e => {
      this.getWorkOrder()
    })

  },
  mounted() {
    let doc = this
    uni.getSystemInfo({
      success: function (res) {
        const screenWidth = res.screenWidth;
        let width = (screenWidth - 60) / 5 * 1 - 6 //一个安灯显示的宽度 
        doc.AnDonWidth = width - 10 <= 60 ? width - 10 : 60
      }
    });
    let StartDateTime = this.$moment().subtract(6, "days").format("YYYY-MM-DD")
    let EndDateTime = this.$moment().format("YYYY-MM-DD")
    this.setChartCL(StartDateTime, EndDateTime)
    this.setChartOee(StartDateTime, EndDateTime)
    this.setChartCT(StartDateTime, EndDateTime)
    this.setChartNH(StartDateTime, EndDateTime)
    //安灯相关-先注释
    this.getAndonType()
    // this.getAndonList()
    // this.getAlarmStatus()
    // this.$http.get("/api/SystemMgmt/getHttpHeaders").then(res=>{
    // 	console.log(res)
    // })
  },
  onUnload() {
    if (timer1) {
      clearTimeout(timer1)
    }
    if (timerHome) {
      clearTimeout(timerHome)
    }
  },
  methods: {
    refreshWorkOrder() {
      this.getWorkOrder()
    },
    //下拉刷新
    onPullDownRefresh() {
      this.getWorkUnit()
      this.getWorkCenterDetail()
      this.getWorkOrder()
      setTimeout(() => {
        uni.stopPullDownRefresh();
      }, 500)
    },
    toCpltOrder(order) {
      uni.navigateTo({
        url: "/pages/product/mfgCpltOrder?WorkOrderId=" + order.WorkOrderId
      })
    },

    changeSwiper(e) {

      this.currentSwiper = e.detail.current
    },
    getRunningStatus() {
      return this.RunningStatusValue[this.WorkCenterStatus] ? this.RunningStatusValue[this.WorkCenterStatus] :
        this.WorkCenterStatus

    },
    getPercent(num1, num2) {
      let n = num2 == 0 ? 0 : (num1 / num2) * 100
      return n
    },
    radioChange(evt) {
      this.currentRadio = evt.detail.value
    },
    changeDate(n, type) {
      let StartDateTime;
      let EndDateTime;
      if (n == 1) {
        StartDateTime = this.$moment().subtract(6, "days").format("YYYY-MM-DD")
        EndDateTime = this.$moment().format("YYYY-MM-DD")
      }
      if (n == 2) {
        StartDateTime = this.$moment().subtract(1, "months").format("YYYY-MM-DD")
        EndDateTime = this.$moment().format("YYYY-MM-DD")
      }
      if (n == 3) {
        StartDateTime = this.$moment().subtract(3, "months").format("YYYY-MM-DD")
        EndDateTime = this.$moment().format("YYYY-MM-DD")
      }
      if (n == 4) {
        StartDateTime = this.$moment().subtract(6, "months").format("YYYY-MM-DD")
        EndDateTime = this.$moment().format("YYYY-MM-DD")
      }
      if (n == 5) {
        StartDateTime = this.$moment().subtract(1, "years").format("YYYY-MM-DD")
        EndDateTime = this.$moment().format("YYYY-MM-DD")
      }
      switch (type) {
        case 'production':
          this.dateProduction = n
          this.setChartCL(StartDateTime, EndDateTime)
          break;
        case 'oee':
          this.dateOee = n
          this.setChartOee(StartDateTime, EndDateTime)
          break;
        case 'ct':
          this.dateCt = n
          this.setChartCT(StartDateTime, EndDateTime)
          break;
        case 'nh':
          this.dateNh = n
          this.setChartNH(StartDateTime, EndDateTime)
          break;

      }
    },
    getAlarmStatus() {
      return ///安灯先注释
      this.$http.post("/api/Alarming/GetNewestAlarmStatusList", "{}").then(res => {
        if (timerAlarmStatus) {
          clearTimeout(timerAlarmStatus)
        }
        timerAlarmStatus = setTimeout(() => {
          this.getAlarmStatus()
        }, 5000)
        if (this.$isApiSuccess(res)) {
          let result = (this.$getApiData(res) || {}).Collection
          let obj = {}
          result.forEach(item => {
            this.$set(obj, item.AlarmId, item.AlarmValue)
          })
          this.AlarmStatusObj = obj

        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      }).catch(e => {
        if (timerAlarmStatus) {
          clearTimeout(timerAlarmStatus)
        }
        timerAlarmStatus = setTimeout(() => {
          this.getAlarmStatus()
        }, 5000)
      })
    },
    getAndonType() {
      let doc = this
      let sortFilter = {}
      this.$http.post("/api/Alarming/getAndonTypeList", JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          let result = (this.$getApiData(res) || {}).Collection
          this.AndonTypeList = result
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    getAndonList(EqId) {
      let sortFilter = {}
      var filters = [];
      filters.push({
        FieldName: 'ParamSource',
        FieldValues: [1010], // 1010 设备；1020 仪表
        Operator: 'Equals'
      });
      filters.push({
        FieldName: 'ParamSourceId',
        FieldValues: [EqId], // 1010 设备；1020 仪表
        Operator: 'Equals'
      });
      sortFilter.FilterConditions = filters;
      this.$http.post("/api/Alarming/GetAndonAlarmSettingList", JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          let result = (this.$getApiData(res) || {}).Collection
          this.AndonList = result
          if (this.AndonList.length > 0 && this.AndonList.length < 5) {
            let n = 5 - this.AndonList.length
            for (let i = 0; i < n; i++) {
              this.AndonList.push({
                notSet: true
              })
            }
          }
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    getAndonText(item) {
      let obj = this.AndonTypeList.find(a => {
        return a.AndonTypeId == item.AndonTypeId
      })
      if (item.notSet) {
        return '未定义'
      } else {
        return obj.AndonTypeName
      }
      // if (obj && obj.Memo) {
      // 	return obj.Memo
      // } else if (obj) {
      // 	return obj.AndonTypeName.slice(0, 1)
      // }
    },
    clickAndon(item) {
      let value = this.AlarmStatusObj[item.AlarmId]
      let url;
      let msg = item.AlarmValue == 1 ? "关闭成功" : "开启成功"
      if (value == 0) {
        url = "/api/Alarming/TurnOnAndon?alarmId=" + item.AlarmId
      } else {
        url = "/api/Alarming/TurnOffAndon?alarmId=" + item.AlarmId
      }
      this.$http.post(url).then(res => {
        if (this.$isApiSuccess(res)) {
          this.type = "success";
          this.message = msg
          this.$refs.popup.open()
          this.getAlarmStatus()
        } else {
          uni.showModal({
            title: this.$t("Notice.Modal_Title"),
            content: this.$errorMsg(this.$getApiBody(res)),
            cancelText: this.$t("Notice.Modal_CancelText"),
            showCancel: false,
          })
        }
      })
    },
    getWorkUnit() {
      uni.showLoading({

      })
      return new Promise(resolve => {
        let sortFilter1 = {
          FilterConditions: [{
            FieldName: 'WorkCenterId',
            FieldValues: [this.WorkCenterId],
            Operator: 'equals'
          }]
        }
        this.$http.post("/Api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter1)).then(
          res => {
            if (this.$isApiSuccess(res)) {
              let result = (this.$getApiData(res) || {}).Collection
              this.WorkUnitList = result
              if (this.WorkUnitList.length > 0) {
                this.getEquipment(this.WorkUnitList[0])
              } else {
                uni.hideLoading()
              }
              this.$nextTick(async function () { //tabWidth
                let w = 0
                const query = uni.createSelectorQuery();
                // 选择所有具有指定类名的元素
                await query.selectAll('.my-tab-item-workunit')
                  .boundingClientRect(function (rects) {
                    // 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
                    rects.forEach(a => {
                      w = w + a.width
                    })
                  }).exec();
                this.WorkUnitListTabWidth = w
              })
              resolve()
            } else {
              this.type = "error";
              this.message = this.$errorMsg(this.$getApiBody(res))
              this.$refs.popup.open()
            }
          })
      })
    },
    getWorkCenterDetail() {
      if (timerHome) {
        clearTimeout(timerHome)
      }
      timerHome = setTimeout(() => {
        this.getWorkCenterDetail()
      }, 5000)
      const pages = getCurrentPages()
      const currentPage = pages[pages.length - 1]
      const pageName = currentPage.route
      if (pageName != "pages/home/WorkCenterDetail") {
        return
      }
      this.$http.get("/api/FactoryModel/getWorkCenterSummaryById?id=" + this.WorkCenterId).then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          this.CalcQty = result.CalcQty
          this.WorkCenterType = result.WorkCenterType
          this.CtNum = parseFloat(result.Ct.toFixed(2))
          this.Oee = parseFloat((result.Oee * 100)
            .toFixed(2))
          this.WorkCenterStatus = result.WorkCenterStatus
          this.Ct = parseFloat((result.Ct * 100)
            .toFixed(2))
          if (result.Oee > result.YesterdayOee) {
            this.OeeTop = true
          } else {
            this.OeeTop = false
          }

        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    //获取生产中的订单
    getWorkOrder() {
      if (this.$store.state.currentProductEdition == 1) {
        //查询条件
        var sortFilter = {
          sortConditions: [{
            FieldName: "StartDateTime",
            Operator: "DESC"
          }],
        }
        var filters = []
        filters.push({
          FieldName: 'WorkOrderStatus',
          FieldValues: [210],
          Operator: 'Equals'
        })
        filters.push({
          FieldName: 'WorkCenterId',
          FieldValues: [this.WorkCenterId],
          Operator: 'equals'
        });
        sortFilter.filterConditions = filters
        let URL = "/api/OrderMgmt/GetWorkOrderList"
        this.$http
          .post(URL, JSON.stringify(sortFilter))
          .then(res => {
            if (this.$isApiSuccess(res)) {
              let result = (this.$getApiData(res) || {}).Collection
              this.WorOrderList = result
              if (result.length > 0) {
                this.RunningWorOrder = result[0]
                this.RunningWorOrder.percent = this.RunningWorOrder.Qty == 0 ? 0 : parseFloat(((this
                  .RunningWorOrder.CpltQty / this.RunningWorOrder.Qty) * 100).toFixed(1))
              } else {
                this.RunningWorOrder = {}
              }
            } else {
              this.type = "error";
              this.message = this.$errorMsg(this.$getApiBody(res))
              this.$refs.popup.open()
            }
          })
      } else {
        //查询条件
        var sortFilter = {
          sortConditions: [{
            FieldName: "StartDateTime",
            Operator: "DESC"
          }],
        }
        var filters = []
        filters.push({
          FieldName: 'WorkOrderStatus',
          FieldValues: [200, 210, 220],
          Operator: 'Or'
        })
        filters.push({
          FieldName: 'WorkCenterId',
          FieldValues: [this.WorkCenterId],
          Operator: 'equals'
        });
        sortFilter.filterConditions = filters
        let URL = "/api/OrderMgmt/GetWorkOrderList"
        this.$http
          .post(URL, JSON.stringify(sortFilter))
          .then(res => {
            if (this.$isApiSuccess(res)) {
              let result = (this.$getApiData(res) || {}).Collection
              this.WorOrderList = result
              if (result.length == 0) {
                return
              }
              let result210 = result.filter(a => {
                return a.WorkOrderStatus == 210
              })
              if (result210.length > 0) {
                this.RunningWorOrder = result210[0]
              } else {
                let resultOther = result.filter(a => {
                  return a.WorkOrderStatus == 200 || a.WorkOrderStatus == 220
                })
                if (resultOther.length > 0) {
                  this.RunningWorOrder = resultOther[0]
                }
              }
              this.RunningWorOrder.percent = this.RunningWorOrder.Qty == 0 ? 0 : parseFloat(((this
                .RunningWorOrder.CpltQty / this.RunningWorOrder.Qty) * 100).toFixed(1))
            } else {
              this.type = "error";
              this.message = this.$errorMsg(this.$getApiBody(res))
              this.$refs.popup.open()
            }
          })
      }
    },
    //启动工单
    toHandleWorkOrder(type) {
      const status = String(this.RunningWorOrder && this.RunningWorOrder.WorkOrderStatus)
      let right = ({ start: 'Start', stop: 'Suspend', close: 'Close', complete: 'Complete' })[type]
      if (type === 'start' && status === '220') right = 'Resume'
      if (right && this.DisabledBtn('WOM.WorkOrderMgmt.' + right)) return
      this.$refs.popupDialog.open()
      this.actionType = type === 'start' && status === '220' ? 'resume' : type
      this.title = this.$t("Notice.Modal_Title")
      this.currentRadio = "1"
      switch (this.actionType) {
        case 'start':
          this.content = "确定启动工单吗？"
          break;
        case 'resume':
          this.content = "确定恢复工单吗？"
          break;
        case 'stop':
          this.content = "确定挂起工单吗？"
          break;
        case 'close':
          this.content = "确定关闭工单吗？"
          break;
        case 'complete':
          this.content = "确定完成工单吗？"
          break;
      }
    },
    handleDialog() {
      let url;
      if (this.actionType == 'start') {
        url = '/api/OrderMgmt/StartWorkOrder?id=' + this.RunningWorOrder.WorkOrderId + "&userId=" + uni
          .getStorageSync("UserId")
      } else if (this.actionType == 'stop') {
        let bool = this.currentRadio == '1' ? true : false
        url = '/api/OrderMgmt/SuspendWorkOrder?id=' + this.RunningWorOrder.WorkOrderId + "&isRelease=" + bool +
          "&userId=" + uni
            .getStorageSync("UserId")
      } else if (this.actionType == 'resume') {
        url = '/api/OrderMgmt/ResumeWorkOrder?id=' + this.RunningWorOrder.WorkOrderId + "&userId=" + uni
          .getStorageSync("UserId")
      } else if (this.actionType == 'close') {
        url = '/api/OrderMgmt/closeWorkOrder?id=' + this.RunningWorOrder.WorkOrderId + "&userId=" + uni
          .getStorageSync("UserId")
      } else if (this.actionType == 'complete') {
        url = '/api/OrderMgmt/CpltSimpleWorkOrderForApp?id=' + this.RunningWorOrder.WorkOrderId + "&userId=" + uni
          .getStorageSync("UserId")
      }
      this.$http.get(url).then(res => {
        if (this.$isApiSuccess(res)) {
          this.getWorkOrder()
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    getEquipment(item) {
      this.AndonList = []
      this.EqId = ""
      this.TabWorkUnitId = item.WorkUnitId
      this.EquipmentList = []
      var doc = this;
      var sortFilter = {
        SortConditions: [{
          FieldName: 'EqCode',
          Operator: 'ASC'
        }]
      };
      var filters = [];
      filters.push({
        FieldName: 'IsEnable',
        FieldValues: [true],
        Operator: 'equals'
      });

      sortFilter.FilterConditions = filters;
      let url = '/Api/FactoryModel/GetWorkUnitEqList?workUnitId=' + this.TabWorkUnitId
      this.$http
        .post(url, JSON.stringify(sortFilter))
        .then(res => {
          uni.hideLoading()
          if (this.$isApiSuccess(res)) {
            let result = this.$getApiData(res)
            result.forEach(a => {
              if (a.EqImage.length > 0) {
                this.$set(a, "image", this.$getPathByServerPath(a.EqImage[0]
                  .ServerPath))
              }
            })
            let ZhuJi = result.filter(a => {
              return a.IsHost
            })
            let FuJi = result.filter(a => {
              return !a.IsHost
            })
            let newFuJi = this.chunkArray(FuJi, 2)
            this.FuJiList = newFuJi
            if (ZhuJi.length > 0) {
              this.EqId = ZhuJi[0].EqId
              this.$set(ZhuJi[0], 'EqAuxiliary', FuJi)
              this.getEqParamRealTimeData(ZhuJi[0].EqId)
              this.getAndonList(this.EqId)
            }
            FuJi.forEach(a => {
              if (a.EqImage && a.EqImage.length > 0) {
                this.showFuJiImg = true
              }
              this.getEqFuJiParamRealTimeData(a.EqId).then(res => {
                a.StatusItem = res
              })
            })
            this.EquipmentList = ZhuJi
            if (this.EquipmentList.length > 0) {
              this.CurrentEqInfo = this.EquipmentList[0]
              let doc = this
              uni.getSystemInfo({
                success: function (res) {
                  const screenWidth = res.screenWidth;
                  let width = (screenWidth - 50) / 2 * 1 //一个辅机显示的宽度 
                  doc.FuJiWidth = width
                  if (width * doc.CurrentEqInfo.EqAuxiliary.length > screenWidth -
                    90 -
                    20) {
                    doc.showScroll1 = true
                  }
                  doc.slideWidth = doc.CurrentEqInfo.EqAuxiliary.length > 0 ? ((
                    screenWidth - 20) / (width * doc.CurrentEqInfo
                      .EqAuxiliary.length)) * 100 : 0
                }
              });

            } else {
              this.showScroll1 = false
              this.showFuJiImg = false
              this.CurrentEqInfo = {}
            }
          } else {
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })
    },
    chunkArray(arr, chunkSize) {
      let result = [];
      for (let i = 0; i < arr.length; i += chunkSize) {
        result.push(arr.slice(i, i + chunkSize));
      }
      return result;
    },
    //主机
    getEqParamRealTimeData(EqId) {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const route = currentPage ? currentPage.route : ""; // 获取当前页面的路由信息
      if (route.indexOf("/WorkCenterDetail") == -1) { //进入设备的页面以后
        if (timer1) {
          clearTimeout(timer1)
        }
        timer1 = setTimeout(() => {
          this.getEqParamRealTimeData(EqId)
        }, 5000)
        return
      }
      this.$http.post('/api/FactoryModel/getEqParamRealTimeData?EqId=' + EqId + "&eqParamTypeId=" + this.$store.state
        .GuanJianParentTypeId).then(res => {
          if (this.$isApiSuccess(res)) {
            let result = this.$getApiData(res)
            if (this.EqId == EqId) {
              this.keyParamsList = result != null ? result : []
              if (timer1) {
                clearTimeout(timer1)
              }
              timer1 = setTimeout(() => {
                this.getEqParamRealTimeData(EqId)
              }, 5000)
            }

          } else {
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })
    },
    //辅机
    getEqFuJiParamRealTimeData(EqId) {
      return new Promise(resolve => {
        this.$http.post('/api/FactoryModel/getEqParamRealTimeData?EqId=' + EqId + "&eqParamTypeId=" + this.$store
          .state
          .GuanJianParentTypeId).then(res => {
            if (this.$isApiSuccess(res)) {
              let result = this.$getApiData(res)
              let obj = {}
              if (result != null) {
                obj = result.find(a => {
                  return a.ParamCode == "EquipmentStatus"
                })
                if (obj) {
                  resolve(obj)
                }
              }
            }
          })
      })
    },
    getText2Back(item) {
      let color = "auto";
      if (item.ParamCode == "EquipmentStatus") { //运行状态的点位
        let tagValue = item.TagValue
        if (tagValue == 3010) {
          color = this.$store.state.blueColor
          this.$set(item, 'color', '#fff')
        }
        if (tagValue == 3020) {
          color = this.$store.state.greenColor
          this.$set(item, 'color', '#fff')
        }
        if (tagValue == 3030) {
          color = this.$store.state.redColor
          this.$set(item, 'color', '#fff')
        }
        if (tagValue == 3040) {
          color = this.$store.state.grayColor
          this.$set(item, 'color', '#fff')
        }
      }
      return color
    },

    getTagValueByTagFullName(item) {
      if (item.ParamCode == "WorkingMode") { //运行模式的点位
        return this.WorkingModeValue[item.TagValue] ? this.WorkingModeValue[item.TagValue] : item
          .TagValue
      } else if (item.ParamCode == "EquipmentStatus") { //运行状态的点位
        return this.RunningStatusValue[item.TagValue] ? this.RunningStatusValue[item.TagValue] :
          item.TagValue
      } else {
        return item.TagValue
      }

    },

    getImg(item) {
      let EqImage;
      if (item.EqImage && item.EqImage.length > 0) {
        EqImage = this.$getPathByFile(item.EqImage[0])
      } else if (item.DigitalEntityTypeIcon) {
        EqImage = this.pageUrl + item.DigitalEntityTypeIcon
      }
      return EqImage
    },
    scrollAuxiliary(e) {
      this.old.scrollLeft = e.detail.scrollLeft
      let num = e.detail.scrollLeft / e.detail.scrollWidth
      this.slideLeft = num * 100
    },
    //产量统计
    setChartCL(StartDateTime, EndDateTime) {
      this.$http.post("/api/PerfAnalysis/GetEqCrossSectionalDataList?workCenterId=" + this
        .WorkCenterId +
        "&beginDateTime=" + StartDateTime + "&EndDateTime=" + this.$moment(EndDateTime).add(1,
          'days')
          .format("YYYY-MM-DD")).then(res => {
            if (this.$isApiSuccess(res)) {
              let result = this.$getApiData(res) || []
              this.dataChartProduction = result
              let dataX = this.$getDaysBetween(StartDateTime, EndDateTime)
              let dataX1 = []
              let dataY = []
              dataX.forEach(item0 => {
                dataX1.push(this.$moment(item0).format("MM/DD"))
                let obj = result.find(a => {
                  return this.$moment(a.Day).format("YYYY-MM-DD") ==
                    item0
                })
                if (obj) {
                  dataY.push(parseFloat((obj.CalcQty).toFixed(1)))
                } else {
                  dataY.push(0)
                }
              })
              let option = JSON.parse(JSON.stringify(this.optionBar))

              option.xAxis.data = dataX1
              option.series[0].data = dataY
              this.$nextTick(() => {
                this.$refs.chart_1.init(echarts, chart => {
                  chart.setOption(option);
                });
              })
            } else {
              this.type = "error";
              this.message = this.$errorMsg(this.$getApiBody(res))
              this.$refs.popup.open()
            }
          })

    },
    //oee分析
    setChartOee(StartDateTime, EndDateTime) {
      this.$http.post("/api/PerfAnalysis/GetWorkCenterOeeRate?workCenterId=" + this.WorkCenterId +
        "&beginDateTime=" + StartDateTime + "&EndDateTime=" + EndDateTime).then(res => {
          if (this.$isApiSuccess(res)) {
            let result = this.$getApiData(res)
            this.dataChartOee = result
            let dataX = this.$getDaysBetween(StartDateTime, EndDateTime)
            let dataX1 = []
            let dataY = []
            dataX.forEach(item0 => {
              dataX1.push(this.$moment(item0).format("MM/DD"))
              let obj = result.find(a => {
                return this.$moment(a.Day).format("YYYY-MM-DD") ==
                  item0
              })
              if (obj) {
                dataY.push(parseFloat((obj.OeeRate * 100).toFixed(1)))
              } else {
                dataY.push(0)
              }
            })
            let option = JSON.parse(JSON.stringify(this.optionLine))
            // option.yAxis.axisLabel = {
            // 	formatter: '{value}'
            // }
            option.yAxis.max = 100
            option.tooltip.formatter = `{b}：{c}%`
            option.xAxis.data = dataX1
            option.series[0].data = dataY
            this.$nextTick(() => {
              this.$refs.chart_2.init(echarts, chart => {
                chart.setOption(option);
              });
            })
          } else {
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })

    },
    //ct分析
    setChartCT(StartDateTime, EndDateTime) {
      this.$http.post("/api/PerfAnalysis/GetWorkCenterOutputAndCtRate?workCenterId=" + this
        .WorkCenterId +
        "&beginDateTime=" + StartDateTime + "&EndDateTime=" + this.$moment(EndDateTime).add(1,
          'days')
          .format("YYYY-MM-DD")).then(res => {
            if (this.$isApiSuccess(res)) {
              let result = this.$getApiData(res)
              this.dataChartCt = result
              let dataX = this.$getDaysBetween(StartDateTime, EndDateTime)
              let dataX1 = []
              let dataY = []
              dataX.forEach(item0 => {
                dataX1.push(this.$moment(item0).format("MM/DD"))
                let obj = result.find(a => {
                  return this.$moment(a.Day).format("YYYY-MM-DD") ==
                    item0
                })
                if (obj) {
                  dataY.push(parseFloat((obj.Ct).toFixed(1)))
                } else {
                  dataY.push(0)
                }
              })


              let option = JSON.parse(JSON.stringify(this.optionLine))

              option.xAxis.data = dataX1
              option.series[0].data = dataY
              this.$nextTick(() => {
                this.$refs.chart_3.init(echarts, chart => {
                  chart.setOption(option);
                });
              })
            } else {
              this.type = "error";
              this.message = this.$errorMsg(this.$getApiBody(res))
              this.$refs.popup.open()
            }
          })
    },
    //能耗趋势
    setChartNH(StartDateTime, EndDateTime) {
      let dataX = this.$getDaysBetween(StartDateTime, EndDateTime)
      let dataX1 = []
      let dataY = []
      dataX.forEach(item0 => {
        dataX1.push(this.$moment(item0).format("MM/DD"))
        dataY.push(0)
      })

      this.dataChartEnergy = dataX
      let option = JSON.parse(JSON.stringify(this.optionLine))
      option.xAxis.data = dataX1
      option.series[0].data = dataY
      this.$nextTick(() => {
        this.$refs.chart_4.init(echarts, chart => {
          chart.setOption(option);
        });
      })
    },
    showAndon() {
      this.visibleAndon = !this.visibleAndon
    },
    getstate(item) {
      let alarmId = item.AlarmId
      let value = this.AlarmStatusObj[alarmId]
      if (item.notSet) {
        return "-1"
      } else if (value == 0) {
        return "0"
      } else if (value == 1) {
        return "1"
      } else {
        return "0"
      }
    },
    //查看主机
    toEqDetail() {
      uni.navigateTo({
        url: '/pages/equipment/equipmentDetail?EqId=' + this.CurrentEqInfo.EqId +
          "&DigitalEntityTypeId=" + this.CurrentEqInfo.DigitalEntityTypeId +
          "&DigitalEntityId=" + this.CurrentEqInfo.DigitalEntityId + "&EqName=" + this
            .CurrentEqInfo
            .EqName
      });
    },
    //查看辅机
    toAuxiliary(item) {
      uni.navigateTo({
        url: '/pages/equipment/equipmentDetail?EqId=' + item.EqId + '&EqName=' + item
          .EqName +
          '&EqCode=' + item.EqCode + "&DigitalEntityTypeId=" + item.DigitalEntityTypeId +
          "&type=Auxiliary" + "&DigitalEntityId=" + item.DigitalEntityId
      });
    }
  }
}
</script>

<style scoped>
@import "@/common/css/cardPerformance.css";

.icon0 {
  display: inline-block;
  margin-left: 5px;
  font-size: 18px;
  transform: rotateZ(90deg);
  color: #666;
}

.container {
  position: relative;
  width: 100%;
  height: 100%;
  left: 0;
  top: 0;
  box-sizing: border-box;
  overflow: auto;
}

.container::-webkit-scrollbar {
  display: none;
}

.eq-img {
  height: 60px;
  width: 100%;
  padding: 5px 10px 5px 10px;
  box-sizing: border-box;
}

.alarm-img {
  position: absolute;
  height: 16px;
  width: 52px;
  z-index: 1;
  right: 4px;
  top: 2px;
}

.data-out {
  /* background-color: var(--back-gray); */
  background-color: #fff;
  margin: auto;
  width: calc(100% - 20px);
  position: relative;
  overflow: auto;
  clear: both;
  box-sizing: border-box;
  padding: 0 10px 10px 10px;
  margin-bottom: 10px;
}

.content-title {
  position: relative;
  font-size: 15px;
  padding: 6px 0px;
  box-sizing: border-box;
  font-weight: bold;
  border-bottom: 1px solid #eaeaea;
  margin-bottom: 6px;
}

.eq-info {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  padding: 0 4px;
  justify-content: space-between;
}

.eq-info-line {
  margin-top: 10px;
}

.eq-info-line:before {
  position: absolute;
  content: "";
  left: 0;
  right: 0;
  height: 1px;
  top: -5px;
  background-color: #eaeaea;
}

.eq-info-item {
  position: relative;
  display: flex;
  width: calc(50% - 15px);
  justify-content: space-between;
  line-height: 24px;
  align-items: center;
}

.eq-info-text1 {
  font-size: 14px;
  color: #333;
  white-space: nowrap;
}

.eq-info-text2 {
  font-size: 14px;
  color: #333;
  /* width: 30%; */
  text-align: right;
  padding: 0 4px;
  line-height: 24px;
  height: 24px;
  border-radius: 2px;
}

.state-item {
  position: relative;
  background-color: #fff;
  border-radius: var(--border-radius1);
  margin: auto;
  padding: 0px 8px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

.state-item[state="3010"] {
  background-color: var(--color-blue);
  color: #fff;
}

.state-item[state="3020"] {
  background-color: var(--color-status-green);
  color: #fff;
}

.state-item[state="3030"] {
  background-color: var(--color-red);
  color: #fff;
}

.state-item[state="3040"] {
  background-color: var(--color-gray);
  color: #fff;
}

.state-item[state="0"] {
  background-color: var(--color-orange);
  color: #fff;
}

.equipment-item-container-out {
  position: relative;
  width: 100%;
  box-sizing: border-box;
}

.scrollX ::-webkit-scrollbar {
  display: none;
}

.equipment-item-container {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  min-width: 100%;
}

.equipment-item {
  position: relative;
  background-color: #fff;
  padding: 10px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

.equipment-item1 {
  width: 100%;
}

.equipment-item:before {
  display: none;
  content: "";
  position: absolute;
  left: 6px;
  top: 5px;
  bottom: 5px;
  width: 5px;
  /* ///// */
  /* background-color: var(--color-blue); */
  border-radius: 1px;
}

.equipment-item[state="3010"]:before {
  background-color: var(--color-blue);
}

.equipment-item[state="3020"]:before {
  background-color: var(--color-status-green);
}

.equipment-item[state="3030"]:before {
  background-color: red;
}

.equipment-item[state="3040"]:before {
  background-color: var(--color-gray);
}

.equipment-item[state="0"]:before {
  background-color: var(--color-orange);
}

.equipemt-item-text {
  overflow: hidden;
  width: 100%;
  display: flex;
  align-items: center;
  font-size: 14px;
  line-height: 20px;
  text-align: center;
  padding-left: 5px;
  padding-right: 5px;
  box-sizing: border-box;
  /* overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis; */
}

.Mo-item {
  width: 100%;
}

.jiantou1 {
  /* //上升 */
  display: inline-block;
  color: var(--color-red);
  font-size: 14px;
  line-height: 16px;
  margin-left: 4px;
}

.jiantou2 {
  /* //下降 */
  display: inline-block;
  color: var(--color-status-green);
  font-size: 14px;
  line-height: 16px;
  transform: scaleY(-1);
  margin-left: 4px;
}

.MO-btn-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  width: 100%;
  margin-top: 10px;
}

.btn-1 {
  width: 80px;
  height: 34px;
  line-height: 34px;
  margin-right: 8px;
  border-radius: 4px;
  font-size: 14px;
  color: #fff;
  text-align: center;
}

.btn-1[state="green"] {
  background-color: var(--color-status-green);
}

.btn-1[state="orange"] {
  background-color: var(--color-status-orange);
}

.btn-1[state="yellow"] {
  background-color: #efd325;
}

.btn-1[state="gray"] {
  background-color: #8c8c8c;
  margin-right: 0;
}

.btn-1[state="blue"] {
  background-color: var(--color-blue);
  margin-right: 0;
}

.btn-split-line {
  position: relative;
  width: 1px;
  height: 60%;
  background-color: #d8d8d8;
}

.chart-container {
  position: relative;
  width: 100%;
  height: 180px;
  background-color: #fff;
}

.andon-container {
  position: fixed;
  width: 100%;
  left: 0;
  z-index: 1;
  bottom: 0px;
  box-sizing: border-box;
  z-index: 2;
  background-color: #fff;
}

.andon-item {
  position: relative;
  box-sizing: border-box;
  border: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.andon-text {
  text-align: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  width: 100%;
  margin-top: 5px;
  font-size: 14px;
}

.andon-back,
.adon-back-in {
  border-radius: 100px;
  background-color: #dedfe0;
}

.adon-back-in[state="0"] {
  background-color: #00ac50;
  color: #fff;
  border: 2px solid #333;
}

.adon-back-in[state="1"] {
  background-color: var(--color-status-red);
  color: #fff;
  border: 2px solid #333;
}

.adon-back-in[state="-1"] {
  background-color: #dedfe0;
  color: #fff;
  border: 2px solid #333;
}

.andon-back {
  width: calc(100% - 10px);
  height: calc(100% - 10px);
  text-align: center;
  font-size: 16px;
  line-height: 16px;
  border-radius: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  overflow: hidden;
}

>>> .uni-progress {
  width: 100%;
  padding-right: 5px;
}

>>> .uni-progress-info {
  font-size: 14px;
}

>>> .uni-progress-bar {
  background-color: #fff;
}

.eq-info-text2[state="200"] {
  background-color: #aa76e3;
  color: #fff;
  border-radius: 4px;
  padding: 1px 4px;
}

>>> .uni-progress[state="200"] .uni-progress-inner-bar {
  background-color: #aa76e3 !important;
}

.eq-info-text2[state="210"] {
  background-color: var(--color-status-green);
  color: #fff;
  border-radius: 4px;
  padding: 1px 4px;
}

>>> .uni-progress[state="210"] .uni-progress-inner-bar {
  background-color: var(--color-status-green) !important;
}

.eq-info-text2[state="220"] {
  background-color: #efd325;
  color: #fff;
  border-radius: 4px;
  padding: 1px 4px;
}

>>> .uni-progress[state="200"] .uni-progress-inner-bar {
  background-color: #efd325 !important;
}

>>> .uni-progress-bar {
  height: 10px !important;
  border-radius: 5px;
}

>>> .uni-progress-inner-bar {
  border-radius: 5px;
  background-image: repeating-linear-gradient(
    45deg,
    transparent,
    transparent 5px,
    rgba(0, 0, 0, 0.1) 5px,
    rgba(0, 0, 0, 0.1) 10px
  );
}

.andon-icon1 {
  position: absolute;
  z-index: 1;
  color: var(--color-red);
  font-size: 18px;
  right: 8px;
  top: 6px;
  animation: blink 0.8s infinite;
}

.add-workorder {
  position: relative;
  width: 100%;
  height: 70px;
  line-height: 70px;
  background-color: var(--back-gray);
  border-radius: 4px;
  box-sizing: border-box;
  text-align: center;
  font-size: 14px;
}
</style>