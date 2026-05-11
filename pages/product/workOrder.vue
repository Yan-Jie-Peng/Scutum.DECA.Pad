<template>
  <view class="container page-list-container">
    <view class="top-tit-container">
      <view class="top-tit-item">
        <view class="top-tit-item-name">工单列表</view>
      </view>
    </view>
    <view class="my-tab-out" style="padding-top: 10px;">
      <scroll-view class="my-tab-container workOrder-tab-container" scroll-x="true">
        <view class="my-tab-in" :style="{width:tabWidth+'px'}">
          <view :class="tabIndex==index?'my-tab-item-area my-tab-item my-current-tab-item':'my-tab-item-area my-tab-item'" v-for="(item,index) in AreaList" :key="item.AreaId" @click="clickTab(item,index)">
            <view class="my-tab-name">{{item.AreaName}}</view>
            <view class="my-tab-line"></view>
          </view>
        </view>
      </scroll-view>
    </view>
    <view class="handle-container">
      <view class="input-container" style="width: calc(100% - 30px);">
        <input type="text" class="input1" style="left: 10px;" placeholder="请输入机台号" v-model="searchData0.EqCode" confirm-type="search" @confirm="actionSend" @keyup.enter="actionSend">
      </view>
      <i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="getSearch"></i>
    </view>
    <scroll-view class="content-container" refresher-enabled :refresher-threshold="60" :refresher-triggered="trigger" @refresherrefresh="refresherrefresh" scroll-y="true" :scroll-top="scrollToTop1" :style="{height: scrollHeight+'px','margin-top':0}" @scrolltolower="handleScrollToLower">

      <view class="main-list-out" ref='mainListOut' :style="{paddingTop:10+'px'}" id="data-container">
        <view class="main-list0" style="padding: 0 10px;">
          <uni-swipe-action ref="swipeAction" v-if="cardList.length>0">
            <uni-list :border="false">
              <uni-swipe-action-item :class="'swipe-action-item swipe-action-item-'+item.WorkOrderStatus" style="margin-bottom:10px;border-radius: 12px;" v-for="(item,index) in cardList" :key="item.WorkOrderId" :right-options="item.btnList" @click="clickBtn($event,item,index)" :threshold="0">
                <uni-list-item :border="false">
                  <template v-slot:body>
                    <view style="width:100%" @click="clickList(item)" class='list-item'>
                      <view class="text-row" style="justify-content: space-between;align-items: center;">
                        <view class="eq-img" style="width: 40%;height: 60px;">
                          <image :src="getEqImg(item)" mode="aspectFit" style="width: 100%;height: 100%;"></image>
                        </view>
                        <view class="text-title  text-title-head">
                          {{item.WorkCenterName}}
                        </view>
                        <view class="state-item" :state="item.WorkOrderStatus">
                          {{item.WorkOrderStatus==100?"等待中":item.WorkOrderStatus==200?"待发布":item.WorkOrderStatus==210?"进行中":item.WorkOrderStatus==220?'已挂起':item.WorkOrderStatus==300?"已完成":""}}
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:90px;">
                          工单号
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{item.WorkOrderNo}}
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:90px;">
                          产品名称
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{item.ProductName}}
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:90px;">
                          产品规格
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{item.ProductModelNo}}
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:90px;">
                          工序
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{item.OperationName}}
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:90px;">
                          数量
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{item.Qty}}
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:90px;">
                          进度
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;display: flex; align-items: center;width: calc(100% - 110px);">
                          <progress :percent="getPercent(item.CpltQty,item.Qty)" stroke-width="7" />
                          <text style="white-space: nowrap;">{{item.CpltQty}} / {{item.Qty}}</text>
                        </view>
                      </view>
                      <!-- 	<view class="text-row" v-for="(item1,index1) in item.ProductionCompletionOrderPropItem" :key="index1+'-'">
											<view class="text-title" style="width:110px;">
												{{item1.ProductionCompletionOrderPropName}}
											</view>
											<view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
												<view style="display: flex; align-items: center;">
													{{item1.ProductionCompletionOrderPropValue}}
												</view>
											</view>
										</view> -->
                      <!-- <view class="text-row">
                        <view class="text-title" style="width:110px;">
                          开始日期
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{$moment(item.StartDateTime).format("YYYY-MM-DD")}}
                          </view>
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:110px;">
                          结束日期
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{$moment(item.EndDateTime).format("YYYY-MM-DD")}}
                          </view>
                        </view>
                      </view> -->
                    </view>
                  </template>
                </uni-list-item>
              </uni-swipe-action-item>
            </uni-list>
          </uni-swipe-action>
          <view v-else class="noList">
            <no-data></no-data>
          </view>
        </view>
      </view>

    </scroll-view>
    <!-- 筛选的弹出层 -->
    <screenPopup ref="screenPopupSearch" :height="250" :screenPopupDataList.sync="screenPopupDataList" @reset="reset" @confirm="confirm" @changeSelect="changeSelect"></screenPopup>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
    <uni-popup ref="popupDialog" type="dialog">
      <uni-popup-dialog :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="confirmPopupDialog">
        <view v-if="actionType!='挂起'">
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
  </view>
</template>

<script>
import screenPopup from '../../components/screenPopup.vue';
import searchInput from '../../components/searchInput.vue';
import moment from '@/common/js/moment.js';
// let dataStart = moment().add(-7, "days").format("YYYY-MM-DD");
// let dataEnd = moment().add(1, "months").format("YYYY-MM-DD");
let dataStart = "";
let dataEnd = "";
import {
  hasBtn
} from "@/common/js/tools.js";
export default {
  data() {
    return {
      currentRadio: "1",
      actionType: "",
      actionItem: "",
      title: "",
      content: "",
      trigger: false,
      loadingData: true,
      scrollToTop1: 0,
      scrollHeight: 0,
      currentItem: "100",
      clickSwipe: false,
      safeAreaInsets_bottom: "",
      PageIndex: 1,
      PageSize: 20, //一页加载20条
      TotalCount0: 1, //总页数
      message: "",
      type: '',
      cardList: [], //列表的值
      searchData0: {},
      showCardList: false,
      CreateNum: "",
      CheckNum: "",
      WarehouseList: [],
      screenPopupDataList: [],
      showDrawer: 0,
      CreateNum: 0,
      WaitingNum: 0,
      RunningNum: 0,
      SuspendNum: 0,
      FinishNum: 0,
      tabWidth: 0,
      tabIndex: 0,
      AreaList: [],
      screenPopupData: [{
        key: 'WorkCenterName',
        value: '',
        name: "生产中心",
        type: 'select',
        array: [],
      }, {
        key: 'ProductName',
        value: '',
        name: "产品名称",
        type: 'input',
      }, {
        key: 'StartDateTime',
        value: dataStart,
        name: "工单日期开始",
        type: 'date'
      }, {
        key: 'EndDateTime',
        value: dataEnd,
        name: "工单日期结束",
        type: 'date'
      },],
    };
  },
  components: {
    searchInput,
    screenPopup
  },
  onReady() {
    uni.setNavigationBarTitle({
      title: "生产工单"
    })
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  onResize() {
    this.$store.commit('resetSystemInfo'); //修改store里的系统信息（屏幕的宽高）
    this.showCardList = false;
    this.$nextTick(function () {
      this.showCardList = true;
    });
  },

  async mounted() {
    this.safeAreaInsets_bottom = this.$store.state.safeAreaInsets_bottom
    uni.getSystemInfo({
      success: (res) => {
        let height = res.safeArea.height//- res.windowTop;
        this.scrollHeight = res.windowHeight - res.statusBarHeight - 52 - 65 - 44 - 30
      }
    });
    // uni.onWindowResize(() => {
    //   uni.getSystemInfo({
    //     success: (res) => {
    //       let height = res.safeArea.height//- res.windowTop;
    //       this.scrollHeight = res.windowHeight - res.statusBarHeight - 52 - 65 - 44
    //     }
    //   });
    // });

    await this.getArea()
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
    this.loadData();
    uni.$on("refreshWorkOrder", (id) => {
      if (!id) {
        this.PageIndex = 1
        this.cardList = []
        this.loadData()
      } else { //编辑以后刷新列表
        this.$http.get("/api/OrderMgmt/getWorkOrderbyid?id=" + id).then(res => {
          if (res.data.status == 200) {
            let result = JSON.parse(res.data.data)
            let index_;
            this.cardList.forEach((a, index) => {
              if (a.WorkOrderId == id) {
                for (let n in a) {
                  if (result[n] || result[n] == 0) {
                    a[n] = result[n]
                  }
                }
              }
            })
            this.$forceUpdate()
          }
        })
      }
    })
  },
  methods: {
    getPercent(num1, num2) {
      let n = num2 == 0 ? 0 : (num1 / num2) * 100
      return n
    },
    getEqImg(item) {
      // if (item.EqImage) {
      //   return this.$getPathByServerPath(item.EqImage)
      // }
      return this.$getPathByServerPath("/Upload/Attachment/2026-04-08/1134627.png")
    },
    clickTab(item, index) {
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1
      this.tabIndex = index
      this.PageIndex = 1
      this.cardList = [];
      this.loadData()
    },
    radioChange(evt) {
      this.currentRadio = evt.detail.value
    },
    getArea() {
      return new Promise(resolve => {
        let sortFilter = {
          FilterConditions: [{
            FieldName: 'SiteId',
            FieldValues: [uni.getStorageSync('defaultSiteId')],
            Operator: 'equals'
          }]
        }
        this.$http.post("/Api/FactoryModel/GetAreaList", JSON.stringify(sortFilter)).then(res => {
          if (res.data.status == 200) {
            let result = JSON.parse(res.data.data).Collection
            this.AreaList = result
            this.setTabWidth()
            resolve()
          }
        })
      })
    },
    setTabWidth() {
      this.$nextTick(async function () { //tabWidth
        let w = 0
        const query = uni.createSelectorQuery();
        // 选择所有具有指定类名的元素
        await query.selectAll('.my-tab-item-area').boundingClientRect(function (rects) {
          // 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
          rects.forEach(a => {
            w = w + a.width
          })
        }).exec();
        this.tabWidth = w
      })
    },
    changeSelect(value) {
      if (value.name == "区域") {
        let sortFilter1 = {
          FilterConditions: [{
            FieldName: 'AreaName',
            FieldValues: [value.value],
            Operator: 'equals'
          }]
        }
        this.$http.post("/Api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter1))
          .then(res => {
            if (res.data.status == 200) {
              let result = JSON.parse(res.data.data).Collection
              this.screenPopupData[0].array = result.map(a => {
                return a.WorkCenterName
              })
              this.screenPopupDataList[0].array = result.map(a => {
                return a.WorkCenterName
              })
            }
          })
      }
    },
    actionSend() {
      this.search0()
    },
    //筛选重置
    reset() {
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
      this.screenPopupDataList.forEach(item => {
        this.$set(this.searchData0, item.key, item.value);
      });
    },
    //筛选确定
    confirm() {
      this.screenPopupDataList.forEach(item => {
        this.$set(this.searchData0, item.key, item.value);
      });
      this.refresh()
    },
    clickState(state) {
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1
      this.currentItem = state
      this.PageIndex = 1
      this.cardList = [];
      this.loadData()
    },
    hasBtn(n) {
      return hasBtn(n)
    },
    search0() {
      this.PageIndex = 1
      this.cardList = [];
      this.loadData();
    },
    clear0() {
      this.PageIndex = 1
      this.cardList = [];
      this.$nextTick(() => {
        this.loadData();
      })
    },
    refresh() {
      this.PageIndex = 1
      this.cardList = [];
      this.loadData();
    },
    //改变状态后刷新
    refreshState(WorkOrderId, actionType) {
      let index = this.cardList.findIndex(a => {
        return a.WorkOrderId == WorkOrderId
      })
      if (index > -1) {
        if (actionType == "删除") {
          this.cardList.splice(index, 1)
        } else {
          this.cardList[index].WorkOrderStatus = actionType == "审核" ? 200 : actionType == "撤审" ? 100 : actionType == "启动" ? 210 : actionType == "挂起" ? 220 : actionType == "完成" ? 300 : ""
          this.cardList.forEach(item => {
            //设置按钮颜色
            let btnList = [];
            if (item.WorkOrderStatus == '100') {
              btnList.push({
                text: '编辑',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Edit') ?
                    'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
                },
              });
              btnList.push({
                text: '审核',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Audit') ?
                    'rgba(170,118,227,0.5)' : 'rgba(170,118,227,1)',
                },
              });
              btnList.push({
                text: '删除',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Edit') ?
                    'rgba(247, 81, 74,0.5)' : '#F7514A',
                },
              });
            }
            if (item.WorkOrderStatus == '200') {
              btnList.push({
                text: '撤审',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Audit') ?
                    'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
                },
              });
              btnList.push({
                text: '启动',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Audit') ?
                    'rgba(50, 206, 123,0.5)' : 'rgba(50, 206, 123,1)',
                },
              });
            }
            if (item.WorkOrderStatus == '210') {
              btnList.push({
                text: '挂起',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Audit') ?
                    'rgba(239, 211, 37,0.5)' : 'rgba(239, 211, 37,1)',
                },
              });
              btnList.push({
                text: '完成',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Audit') ?
                    'rgba(68, 95, 237,0.5)' : 'rgba(68, 95, 237,1)',
                },
              });
              btnList.push({
                text: '关闭',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Audit') ?
                    'rgba(140, 140,140,0.5)' : 'rgba(140, 140, 140,1)',
                },
              });
            }
            if (item.WorkOrderStatus == '220') {
              btnList.push({
                text: '启动',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Audit') ?
                    'rgba(50, 206, 123,0.5)' : 'rgba(50, 206, 123,1)',
                },
              });
              btnList.push({
                text: '完成',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Audit') ?
                    'rgba(68, 95, 237,0.5)' : 'rgba(68, 95, 237,1)',
                },
              });
              btnList.push({
                text: '关闭',
                style: {
                  backgroundColor: this.DisabledBtn(
                    'WOM.ProductionCompletionOrder.Audit') ?
                    'rgba(140, 140,140,0.5)' : 'rgba(140, 140, 140,1)',
                },
              });
            }
            this.$set(item, 'btnList', btnList);
          });
        }
        this.checkHeightAuto()
      }
    },
    getSearch() {
      this.$refs.screenPopupSearch.show()
    },
    addData() {
      uni.navigateTo({
        url: "/pages/product/workOrderAdd"
      })
    },

    handleScrollToLower() {
      this.loadDataNext()
    },
    //滚动到底部
    loadDataNext() {
      let totalPage = Math.ceil(this.TotalCount0 / this.PageSize) //总页数
      if (this.PageIndex >= totalPage) {
        return
      } else {
        this.PageIndex = this.PageIndex + 1
        this.loadData()
      }
    },
    //下拉刷新
    refresherrefresh() {
      this.trigger = true;
      this.refresh()
      setTimeout(() => {
        this.trigger = false;
      }, 500)
    },
    loadData() {
      uni.showLoading({
        mask: true //显示透明蒙层，防止触摸穿透
      });
      var doc = this;
      var sortFilter = {};
      sortFilter.PageCondition = {
        PageSize: this.PageSize,
        PageIndex: this.PageIndex
      }
      sortFilter.SortConditions = [{
        FieldName: 'WorkCenterName',
        Operator: 'ASC'
      }]
      var filters = [];
      if (this.searchData0.EqCode) {
        filters.push({
          FieldName: 'EqCode',
          FieldValues: [this.searchData0.EqCode],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.WorkCenterName) {
        filters.push({
          FieldName: 'WorkCenterName',
          FieldValues: [this.searchData0.WorkCenterName],
          Operator: 'Equals'
        });
      }
      if (this.searchData0.ProductName) {
        filters.push({
          FieldName: 'ProductName',
          FieldValues: [this.searchData0.ProductName],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.StartDateTime) {
        filters.push({
          FieldName: 'WorkOrderDate',
          FieldValues: [this.searchData0.StartDateTime],
          Operator: 'IsGreaterThanOrEqaulTo'
        });
      }

      if (this.searchData0.EndDateTime) {
        filters.push({
          FieldName: 'WorkOrderDate',
          FieldValues: [moment(this.searchData0.EndDateTime).add(1, "days").format("YYYY-MM-DD")],
          Operator: 'IsLessThan'
        });
      }
      filters.push({
        FieldName: 'WorkOrderStatus',
        FieldValues: [100, 200, 210, 220, 300],
        Operator: 'Or'
      });
      filters.push({
        FieldName: 'AreaId',
        FieldValues: [this.AreaList[this.tabIndex].AreaId],
        Operator: 'Equals'
      });
      sortFilter.FilterConditions = filters;
      this.$http
        .post('/api/OrderMgmt/GetWorkOrderList', JSON.stringify(sortFilter))
        .then(res => {
          this.showCardList = true
          uni.hideLoading();
          uni.stopPullDownRefresh();
          if (res.data.status == 200) {
            this.TotalCount0 = JSON.parse(res.data.data).TotalCount
            this.PageIndex = JSON.parse(res.data.data).PageNumber
            this.cardList = this.cardList.concat(JSON.parse(res.data.data).Collection)
            this.cardList.forEach(item => {
              //设置按钮颜色
              let btnList = [];
              if (item.WorkOrderStatus == '100') {
                btnList.push({
                  text: '编辑',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Edit') ?
                      'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
                  },
                });
                btnList.push({
                  text: '审核',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(170,118,227,0.5)' : 'rgba(170,118,227,1)',
                  },
                });
                btnList.push({
                  text: '删除',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Edit') ?
                      'rgba(247, 81, 74,0.5)' : '#F7514A',
                  },
                });
              }
              if (item.WorkOrderStatus == '200') {
                btnList.push({
                  text: '撤审',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
                  },
                });
                btnList.push({
                  text: '启动',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(50, 206, 123,0.5)' : 'rgba(50, 206, 123,1)',
                  },
                });
              }
              if (item.WorkOrderStatus == '210') {
                btnList.push({
                  text: '挂起',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(239, 211, 37,0.5)' : 'rgba(239, 211, 37,1)',
                  },
                });
                btnList.push({
                  text: '完成',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(68, 95, 237,0.5)' : 'rgba(68, 95, 237,1)',
                  },
                });
                btnList.push({
                  text: '关闭',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(140, 140,140,0.5)' : 'rgba(140, 140, 140,1)',
                  },
                });
              }
              if (item.WorkOrderStatus == '220') {
                btnList.push({
                  text: '启动',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(50, 206, 123,0.5)' : 'rgba(50, 206, 123,1)',
                  },
                });
                btnList.push({
                  text: '完成',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(68, 95, 237,0.5)' : 'rgba(68, 95, 237,1)',
                  },
                });
                btnList.push({
                  text: '关闭',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(140, 140,140,0.5)' : 'rgba(140, 140, 140,1)',
                  },
                });
              }
              this.$set(item, 'btnList', btnList);
            });
            this.checkHeightAuto()
          } else {
            doc.type = 'error';
            doc.message = doc.$errorMsg(res.data)
            doc.$refs.popup.open()
          }
        })
        .catch(err => { });
    },
    //用于翻页加载的列表。检验内容高度跟滚动区域的高度，判断是否要继续加载下一页
    checkHeightAuto() {
      let doc = this
      this.$nextTick(function () {
        // 获取元素高度
        uni.createSelectorQuery().select('#data-container').boundingClientRect(function (rect) {
          if (!rect) {
            return
          }
          if (rect.height <= doc.scrollHeight) {
            doc.handleScrollToLower()
          }
        }).exec();

      })
    },
    //点击列表每一行
    clickList(item) {
      if (this.clickSwipe) {
        return
      }
      uni.navigateTo({
        url: '/pages/product/workOrderDetail?id=' + item.WorkOrderId
      });
    },
    //点击右侧滑出的按钮
    clickBtn(item1, item, index) {
      this.clickSwipe = true //防止误点进入详情页
      setTimeout(() => {
        this.clickSwipe = false
      }, 500)
      //item是列表的每一项，item1是按钮的每一项
      var doc = this;
      if (item1.content.text == "编辑" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Edit')) {
        setTimeout(() => {
          uni.navigateTo({
            url: '/pages/product/workOrderAdd?id=' + item.WorkOrderId + '&type=编辑'
          });
        }, 100)
        return;
      }
      let url;
      let content;
      if (item1.content.text == "删除" && !this.DisabledBtn(
        'WOM.ProductionCompletionOrder.Audit')) {
        content = "删除"
      } else if (item1.content.text == "审核" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Audit')) {
        content = "审核"
      } else if (item1.content.text == "撤审" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Audit')) {
        content = "撤审"
      } else if (item1.content.text == "启动" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Audit')) {
        content = "启动"
      } else if (item1.content.text == "挂起" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Audit')) {
        content = "挂起"
        this.currentRadio = "1"
      } else if (item1.content.text == "完成" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Audit')) {
        content = "完成"
      } else if (item1.content.text == "关闭" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Audit')) {
        content = "关闭"
      }
      this.$refs.popupDialog.open()
      this.title = "提示"
      this.content = "确定" + content + "吗？"
      this.actionType = content
      this.actionItem = item
      this.actionIndex = index
      /* uni.showModal({
        title: doc.$t("Notice.Modal_Title"),
        content: "确定" + content + "吗？",
        success: function(res) {
          if (res.confirm) {
            doc.$http
              .get(url)
              .then(res => {
                if (res.data.status == 200) {
                  doc.type = "success";
                  doc.message = content + doc.$t("Notice.Success");
                  doc.$refs.popup.open();
                  doc.refreshState(item.WorkOrderId)
                } else {
                  doc.type = 'error';
                  doc.message = doc.$errorMsg(res.data)
                  doc.$refs.popup.open()
                }
              })
              .catch(err => {});

          } else if (res.cancel) {}
        }
      }); */
    },
    confirmPopupDialog() {
      let url;
      if (this.actionType == "删除") {
        url = '/api/OrderMgmt/DeleteWorkOrderById?id=' + this.actionItem.WorkOrderId
      } else if (this.actionType == "审核") {
        url = '/api/OrderMgmt/CheckWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + uni
          .getStorageSync(
            "UserId");
      } else if (this.actionType == "撤审") {
        url = '/api/OrderMgmt/unCheckWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + uni
          .getStorageSync(
            "UserId");
      } else if (this.actionType == "启动") {
        url = '/api/OrderMgmt/StartWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + uni
          .getStorageSync(
            "UserId");
      } else if (this.actionType == "挂起") {
        let bool = this.currentRadio == '1' ? true : false
        url = '/api/OrderMgmt/SuspendWorkOrder?id=' + this.actionItem.WorkOrderId + "&isRelease=" + bool +
          "&userId=" + uni
            .getStorageSync(
              "UserId");
      } else if (this.actionType == "完成") {
        url = '/api/OrderMgmt/cpltWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + uni
          .getStorageSync(
            "UserId");
      } else if (this.actionType == "关闭") {
        url = '/api/OrderMgmt/CloseWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + uni
          .getStorageSync(
            "UserId");
      }
      this.$http
        .get(url)
        .then(res => {
          if (res.data.status == 200) {
            this.type = "success";
            this.message = this.actionType + this.$t("Notice.Success");
            this.$refs.popup.open();
            this.refresh()
            // this.$refs.swipeAction.closeAll()
            // this.refreshState(this.actionItem.WorkOrderId, this.actionType)
          } else {
            this.type = 'error';
            this.message = this.$errorMsg(res.data)
            this.$refs.popup.open()
          }
        })
        .catch(err => { });
    }
  }
};
</script>

<style>
.container {
  position: relative;
  width: 100%;
  /* height: 100%; */
  overflow: auto;
}

.item-line {
  width: 100%;
  height: 1px;
  background-color: #f3f3f3;
  margin: 15px 0;
}

.text-title {
  font-size: 14px;
  padding: 2px 0;
  color: #999999;
}

.text-title-head {
  font-size: 15px;
  color: #333;
  font-weight: bold;
}

.text-normal {
  font-size: 14px;
  padding: 2px 0;
}

.text-right {
  text-align: right;
  color: #333333;
  white-space: nowrap;
}

.text-row {
  position: relative;
  display: flex;
  justify-content: space-between;
}

.list-item {
  position: relative;
}

.list-item:before {
  position: absolute;
  content: "";
  width: 4px;
  left: -15px;
  top: -12px;
  bottom: -12px;
  border-top-left-radius: 12px;
  border-bottom-left-radius: 12px;
}

/* //新建 */
.list-item[state|="100"]:before {
  background-color: var(--color-status-orange);
}

/* //等待 */
.list-item[state|="200"]:before {
  background-color: var(--color-status-purple);
}

/* //执行 */
.list-item[state|="210"]:before {
  background-color: var(--color-status-green);
}

/* //暂停 */
.list-item[state|="220"]:before {
  background-color: var(--color-status-yellow);
}

/* //完成 */
.list-item[state|="300"]:before {
  background-color: var(--color-status-blue);
}

/* //已关闭 */
.list-item[state|="400"]:before {
  background-color: var(--color-status-gray);
}

>>> .uni-list-cell-left,
>>> .uni-label-pointer {
  width: 100px !important;
}
.my-tab-in {
  display: flex;
  justify-content: center;
}
.my-tab-name {
  white-space: nowrap;
}
.swipe-action-item {
  width: calc(50% - 5px);
  box-sizing: border-box;
}
.swipe-action-item:nth-child(2n-1) {
  margin-right: 10px;
}

/* //新建 */
.swipe-action-item-100 {
  border: 1px solid var(--color-status-orange);
}

/* //等待 */
.swipe-action-item-200 {
  border: 1px solid var(--color-status-purple) !important;
}

/* //执行 */
.swipe-action-item-210 {
  border: 1px solid var(--color-status-green) !important;
}

/* //暂停 */
.swipe-action-item-220 {
  border: 1px solid var(--color-status-yellow) !important;
}

/* //完成 */
.swipe-action-item-300 {
  border: 1px solid var(--color-status-blue) !important;
}

/* //已关闭 */
.swipe-action-item-400 {
  border: 1px solid var(--color-status-gray) !important;
}

.state-item {
  position: relative;
  background-color: #fff;
  border-radius: var(--border-radius1);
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
</style>