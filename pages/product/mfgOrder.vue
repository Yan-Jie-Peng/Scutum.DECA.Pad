<template>
  <view class="container page-list-container">
    <view style="padding-bottom: 10px;background-color: #fff;">
      <view class="top-state">
        <view class="top-state-item top-state-item0" :current="currentItem=='all'?1:-1" @click="clickState('all')">
          <view class="top-state-name">全部</view>
        </view>
        <view class="top-state-item top-state-item1" :current="currentItem=='100'?1:-1" @click="clickState('100')">
          <view class="top-state-name">未审核</view>
          <view class="top-state-num top-state-num1" style="color:#445ff7">({{CreateNum<99999?CreateNum:"..."}})</view>
        </view>
        <view class="top-state-item top-state-item2" :current="currentItem=='200'?1:-1" @click="clickState('200')">
          <view class="top-state-name">已审核</view>
          <view class="top-state-num top-state-num2" style="color:#aa76e3">({{CheckNum<99999?CheckNum:"..."}})</view>
        </view>
      </view>
      <view class="handle-container">
        <view class="input-container">
          <input type="text" class="input1" style="left: 10px;" placeholder="查询订单号" v-model="searchData0.MfgOrderNo" confirm-type="search" @confirm="actionSend" @keyup.enter="actionSend">
        </view>
        <i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="getSearch"></i>
        <i class="scutum-jiahao scutumfont icon2" @click="addData()"></i>
      </view>
    </view>
    <scroll-view class="content-container" refresher-enabled :refresher-threshold="60" :refresher-triggered="trigger" @refresherrefresh="refresherrefresh" scroll-y="true" :scroll-top="scrollToTop1" :style="{height: scrollHeight+'px','margin-top':0}" @scrolltolower="handleScrollToLower">

      <view class="main-list-out" ref='mainListOut' :style="{paddingTop:10+'px'}" id="data-container">
        <view class="main-list0" style="padding: 0 10px;">
          <uni-swipe-action v-if="cardList.length>0">
            <uni-list>
              <uni-swipe-action-item class="swipe-action-item" style="margin-bottom:10px;border-radius: 12px;" v-for="(item,index) in cardList" :key="item.MfgOrderId" :right-options="item.btnList" @click="clickBtn($event,item)" :threshold="0">
                <uni-list-item>
                  <template v-slot:body>
                    <view style="width:100%" @click="clickList(item)" class='list-item' :state='item.MfgOrderStatus'>
                      <view class="text-row" style="    justify-content: space-between;">
                        <view class="text-title text-title-head" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">
                          {{$moment(item.MfgOrderDate).format("YYYY-MM-DD")}}
                        </view>
                        <view class="text-title  text-right text-title-head">
                          {{item.ProductName}}
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          订单号
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{item.MfgOrderNo}}
                          </view>
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          车间
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{item.WorkCenterName}}
                          </view>
                        </view>
                      </view>
                      <!-- 	<view class="text-row">
											<view class="text-title" style="width:150px;">
												产品规格
											</view>
											<view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
												<view style="display: flex; align-items: center;">
													{{item.ProductSpc}}
												</view>
											</view>
										</view> -->

                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          数量
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{item.Qty}}
                          </view>
                        </view>
                      </view>
                      <!-- 	<view class="text-row" v-for="(item1,index1) in item.ProductionCompletionOrderPropItem" :key="index1+'-'">
											<view class="text-title" style="width:150px;">
												{{item1.ProductionCompletionOrderPropName}}
											</view>
											<view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
												<view style="display: flex; align-items: center;">
													{{item1.ProductionCompletionOrderPropValue}}
												</view>
											</view>
										</view> -->
                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          开始日期
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{$moment(item.StartDateTime).format("YYYY-MM-DD")}}
                          </view>
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          结束日期
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{$moment(item.EndDateTime).format("YYYY-MM-DD")}}
                          </view>
                        </view>
                      </view>
                    </view>
                  </template>
                </uni-list-item>
              </uni-swipe-action-item>
            </uni-list>
          </uni-swipe-action>
          <view v-else class="noList">{{$t('Message.List_NoData')}}</view>
        </view>
      </view>

    </scroll-view>
    <!-- 筛选的弹出层 -->
    <screenPopup ref="screenPopupSearch" :height="250" :screenPopupDataList.sync="screenPopupDataList" @reset="reset" @confirm="confirm"></screenPopup>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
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
      trigger: false,
      loadingData: true,
      scrollToTop1: 0,
      scrollHeight: 0,
      currentItem: "all",
      clickSwipe: false,
      safeAreaInsets_bottom: "",
      PageIndex: 1,
      PageSize: 4, //一页加载20条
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
      screenPopupData: [
        // 	{
        // 	key: 'MfgOrderNo',
        // 	value: '',
        // 	name: '订单号',
        // 	type: 'input'
        // }, 
        {
          key: 'ProductName',
          value: '',
          name: "产品名称",
          type: 'input',
        }, {
          key: 'StartDateTime',
          value: dataStart,
          name: "订单日期开始",
          type: 'date'
        }, {
          key: 'EndDateTime',
          value: dataEnd,
          name: "订单日期结束",
          type: 'date'
        },
      ],
    };
  },
  components: {
    searchInput,
    screenPopup
  },
  onReady() {
    uni.setNavigationBarTitle({
      title: "生产订单"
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

  mounted() {
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
    this.safeAreaInsets_bottom = this.$store.state.safeAreaInsets_bottom
    uni.getSystemInfo({
      success: (res) => {
        let height = res.safeArea.height - res.windowTop
        this.scrollHeight = height - 86
      }
    });
    uni.onWindowResize(() => {
      uni.getSystemInfo({
        success: (res) => {
          let height = res.safeArea.height - res.windowTop
          this.scrollHeight = height - 86

        }
      });
    });
    this.loadData();
    this.getAllList()
    uni.$on("refreshMfgOrder", (id) => {
      if (!id) {
        this.PageIndex = 1
        this.cardList = []
        this.loadData()
        this.getAllList()
      } else { //编辑以后刷新列表
        this.$http.get("/Api/OrderMgmt/getbyid?id=" + id).then(res => {
          if (this.$isApiSuccess(res)) {
            let result = this.$getApiData(res)
            let index_;
            this.cardList.forEach((a, index) => {
              if (a.MfgOrderId == id) {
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

    actionSend() {
      this.search0()
    },
    //筛选重置
    reset() {
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
      this.screenPopupDataList.forEach(item => {
        this.$set(this.searchData0, item.key, item.value);
      });
      this.refresh();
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
      this.getAllList()
    },

    getSearch() {
      this.$refs.screenPopupSearch.show()
    },
    addData() {
      uni.navigateTo({
        url: "/pages/product/mfgOrderAdd"
      })
    },

    getAllList() {
      var doc = this;
      var sortFilter = {};
      var filters = [];
      // filters.push({
      // 	FieldName: 'OrderStatus',
      // 	FieldValues: [100, 200],
      // 	Operator: 'Or'
      // });
      if (this.searchData0.MfgOrderNo) {
        filters.push({
          FieldName: 'MfgOrderNo',
          FieldValues: [this.searchData0.MfgOrderNo],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.StartDateTime) {
        filters.push({
          FieldName: 'MfgOrderDate',
          FieldValues: [this.searchData0.StartDateTime],
          Operator: 'IsGreaterThanOrEqaulTo'
        });
      }

      if (this.searchData0.EndDateTime) {
        filters.push({
          FieldName: 'MfgOrderDate',
          FieldValues: [moment(this.searchData0.EndDateTime).add(1, "days").format("YYYY-MM-DD")],
          Operator: 'IsLessThan'
        });
      }
      if (this.searchData0.ProductName) {
        filters.push({
          FieldName: 'ProductName',
          FieldValues: [this.searchData0.ProductName],
          Operator: 'Contains'
        });
      }
      sortFilter.FilterConditions = filters;
      this.$http
        .post('/Api/OrderMgmt/GetList', JSON.stringify(sortFilter))
        .then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            let Create = result.filter(a => {
              return a.MfgOrderStatus == 100
            })
            this.CreateNum = Create.length
            let Check = result.filter(a => {
              return a.MfgOrderStatus == 200
            })
            this.CheckNum = Check.length
          }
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
        FieldName: 'MfgOrderDate',
        Operator: 'DESC'
      }]
      var filters = [];
      if (this.searchData0.MfgOrderNo) {
        filters.push({
          FieldName: 'MfgOrderNo',
          FieldValues: [this.searchData0.MfgOrderNo],
          Operator: 'Contains'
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
          FieldName: 'MfgOrderDate',
          FieldValues: [this.searchData0.StartDateTime],
          Operator: 'IsGreaterThanOrEqaulTo'
        });
      }

      if (this.searchData0.EndDateTime) {
        filters.push({
          FieldName: 'MfgOrderDate',
          FieldValues: [moment(this.searchData0.EndDateTime).add(1, "days").format("YYYY-MM-DD")],
          Operator: 'IsLessThan'
        });
      }
      if (this.currentItem == "all") {
        // filters.push({
        // 	FieldName: 'MfgOrderStatus',
        // 	FieldValues: [100, 200],
        // 	Operator: 'Or'
        // });
      } else {
        filters.push({
          FieldName: 'MfgOrderStatus',
          FieldValues: [this.currentItem],
          Operator: 'Equals'
        });
      }
      sortFilter.FilterConditions = filters;
      this.$http
        .post('/Api/OrderMgmt/GetList', JSON.stringify(sortFilter))
        .then(res => {
          this.showCardList = true
          uni.hideLoading();
          uni.stopPullDownRefresh();
          if (this.$isApiSuccess(res)) {
            this.TotalCount0 = (this.$getApiData(res) || {}).TotalCount
            this.PageIndex = (this.$getApiData(res) || {}).PageNumber
            this.cardList = this.cardList.concat((this.$getApiData(res) || {}).Collection)
            this.cardList.forEach(item => {
              //设置按钮颜色
              let btnList = [];
              if (item.MfgOrderStatus == '100') {
                btnList.push({
                  text: '编辑',
                  style: {
                    backgroundColor: this.DisabledBtn('WOM.ProductionCompletionOrder.Edit') ? 'rgba(61, 131, 229,0.5)' : '#3D83E5',
                  },
                });
                btnList.push({
                  text: '审核',
                  style: {
                    backgroundColor: this.DisabledBtn('WOM.ProductionCompletionOrder.Audit') ? 'rgba(255,163,68,0.5)' : '#FFA344',
                  },
                });
                btnList.push({
                  text: '删除',
                  style: {
                    backgroundColor: this.DisabledBtn('WOM.ProductionCompletionOrder.Edit') ? 'rgba(247, 81, 74,0.5)' : '#F7514A',
                  },
                });
              }
              if (item.MfgOrderStatus == '200') {
                btnList.push({
                  text: '撤审',
                  style: {
                    backgroundColor: this.DisabledBtn('WOM.ProductionCompletionOrder.Audit') ? 'rgba(255,163,68,0.5)' : '#FFA344',
                  },
                });
              }
              btnList.push({
                text: '报产',
                style: {
                  backgroundColor: this.DisabledBtn('WOM.ProductionCompletionOrder.Audit') ? 'rgba(46,175,32,0.5)' : 'rgba(46,175,32,1)',
                },
              });
              this.$set(item, 'btnList', btnList);
            });
            this.checkHeightAuto()
          } else {
            doc.type = 'error';
            doc.message = doc.$errorMsg(doc.$getApiBody(res))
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
        url: '/pages/product/mfgOrderAdd?id=' + item.MfgOrderId + '&type=查看'
      });
    },
    //点击右侧滑出的按钮
    clickBtn(item1, item) {
      this.clickSwipe = true //防止误点进入详情页
      setTimeout(() => {
        this.clickSwipe = false
      }, 500)
      //item是列表的每一项，item1是按钮的每一项
      var doc = this;
      if (item1.content.text == "编辑" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Edit')) {
        uni.navigateTo({
          url: '/pages/product/mfgOrderAdd?id=' + item.MfgOrderId + '&type=编辑'
        });
        return;
      }
      if (item1.content.text == "报产" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Edit')) {
        uni.navigateTo({
          url: '/pages/product/mfgCpltOrder?MfgOrderId=' + item.MfgOrderId + "&ProductId=" + item.ProductId + "&ProductName=" + item.ProductName + "&ProductCode=" + item.ProductCode
        });
        return;
      }
      if (item1.content.text == this.$t("Message.Operator_Delete") && !this.DisabledBtn('WOM.ProductionCompletionOrder.Edit')) {
        let doc = this
        uni.showModal({
          title: doc.$t("Notice.Modal_Title"),
          content: doc.$t("Notice.Sure_Delete"),
          success: function (res) {
            if (res.confirm) {
              var url = '/Api/OrderMgmt/DeleteById?id=' + item.MfgOrderId;
              doc.$http
                .get(url)
                .then(res => {
                  if (this.$isApiSuccess(res)) {
                    doc.type = "success";
                    doc.message = doc.$t("Message.Operator_Delete") + doc.$t("Notice.Success");
                    doc.$refs.popup.open();
                    let index_;
                    doc.cardList.forEach((a, index) => {
                      if (a.MfgOrderId == item.MfgOrderId) {
                        index_ = index
                      }
                    })
                    if (index_ != undefined) {
                      doc.cardList.splice(index_, 1)
                    }
                    doc.checkHeightAuto()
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
      } else if (item1.content.text == "审核" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Audit')) {
        let doc = this
        uni.showModal({
          title: doc.$t("Notice.Modal_Title"),
          content: "确定审核吗？",
          success: function (res) {
            if (res.confirm) {
              var url = '/Api/OrderMgmt/CheckCpltOrder?id=' + item.MfgOrderId + "&operatorId=" + uni.getStorageSync("UserId");
              doc.$http
                .get(url)
                .then(res => {
                  if (this.$isApiSuccess(res)) {
                    doc.type = "success";
                    doc.message = "审核" + doc.$t("Notice.Success");
                    doc.$refs.popup.open();
                    doc.refresh()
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
      } else if (item1.content.text == "撤审" && !this.DisabledBtn('WOM.ProductionCompletionOrder.Audit')) {
        let doc = this
        uni.showModal({
          title: doc.$t("Notice.Modal_Title"),
          content: "确定撤审吗？",
          success: function (res) {
            if (res.confirm) {
              var url = '/Api/OrderMgmt/unCheckCpltOrder?id=' + item.MfgOrderId + "&operatorId=" + uni.getStorageSync("UserId");
              doc.$http
                .get(url)
                .then(res => {
                  if (this.$isApiSuccess(res)) {
                    doc.type = "success";
                    doc.message = "撤审" + doc.$t("Notice.Success");
                    doc.$refs.popup.open();
                    doc.refresh()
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
  }
};
</script>

<style>
.container {
  position: relative;
  width: 100%;
  /* height: 100%; */
  overflow: auto;
  background-color: #f6f6f8;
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
  background-color: #445ff7;
}

/* //等待 */
.list-item[state|="200"]:before {
  background-color: #aa76e3;
}

/* //执行 */
.list-item[state|="210"]:before {
  background-color: #32ce7b;
}

/* //暂停 */
.list-item[state|="220"]:before {
  background-color: #ffbf63;
}

/* //完成 */
.list-item[state|="300"]:before {
  background-color: #383553;
}

/* //挂起 */
.list-item[state|="230"]:before {
  background-color: #ff6f6f;
}

>>> .uni-list-cell-left,
>>> .uni-label-pointer {
  width: 100px !important;
}
</style>