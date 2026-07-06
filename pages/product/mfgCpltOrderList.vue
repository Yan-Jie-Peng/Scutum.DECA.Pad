<template>
  <view class="container page-list-container">
    <view style="padding-bottom: 10px;background-color: #fff;">
      <view class="top-state">
        <view class="top-state-item top-state-item0" :current="currentItem=='all'?1:-1" @click="clickState('all')">
          <view class="top-state-name">全部</view>
        </view>
        <view class="top-state-item top-state-item1" :current="currentItem=='100'?1:-1" @click="clickState('100')">
          <view class="top-state-name">未审核</view>
          <view class="top-state-num top-state-num1" style="color:var(--color-status-orange)">
            ({{CreateNum<99999?CreateNum:"..."}})</view>
        </view>
        <view class="top-state-item top-state-item2" :current="currentItem=='200'?1:-1" @click="clickState('200')">
          <view class="top-state-name">已审核</view>
          <view class="top-state-num top-state-num2" style="color:var(--color-status-purple)">
            ({{CheckNum<99999?CheckNum:"..."}})</view>
        </view>
      </view>
      <view class="handle-container">
        <view class="input-container" style="width: calc(100% - 30px);">
          <input type="text" class="input1" style="left: 10px;" placeholder="查询工单号" v-model="searchData0.WorkOrderNo" confirm-type="search" @confirm="actionSend" @keyup.enter="actionSend">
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
              <uni-swipe-action-item class="swipe-action-item" style="margin-bottom:10px;border-radius: 12px;" v-for="(item,index) in cardList" :key="item.WorkCpltOrderId" :right-options="item.btnList" @click="clickBtn($event,item)" :threshold="0">
                <uni-list-item>
                  <template v-slot:body>
                    <view style="width:100%" @click="clickList(item)" class='list-item' :state='item.WorkCpltOrderStatus'>
                      <view class="text-row" style="    justify-content: space-between;">
                        <view class="text-title text-title-head" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">
                          {{$moment(item.WorkCpltOrderDate).format("YYYY-MM-DD")}}
                        </view>
                        <view class="text-title  text-right text-title-head">
                          {{item.ProductName}}
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          工单号
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{item.WorkOrderNo}}
                          </view>
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          生产中心
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{item.WorkCenterName}}
                          </view>
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          产品规格
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{item.ProductModelNo}}
                          </view>
                        </view>
                      </view>

                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          合格数量
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{item.Qty}}
                          </view>
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:150px;">
                          不合格数量
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{item.BadQty}}
                          </view>
                        </view>
                      </view>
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
      screenPopupData: [
        // 	{
        // 	key: 'WorkOrderNo',
        // 	value: '',
        // 	name: '工单号',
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
          name: "完工日期开始",
          type: 'date'
        }, {
          key: 'EndDateTime',
          value: dataEnd,
          name: "完工日期结束",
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
      title: "完工报产"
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
    uni.$on("refreshWorkCpltOrder", (id) => {
      if (!id) {
        this.PageIndex = 1
        this.cardList = []
        this.loadData()
        this.getAllList()
      } else { //编辑以后刷新列表
        this.$http.get("/api/OrderMgmt/GetWorkCpltOrderById?id=" + id).then(res => {
          if (this.$isApiSuccess(res)) {
            let result = this.$getApiData(res)
            let index_;
            this.cardList.forEach((a, index) => {
              if (a.WorkCpltOrderId == id) {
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


    getAllList() {
      var doc = this;
      var sortFilter = {};
      var filters = [];
      // filters.push({
      // 	FieldName: 'OrderStatus',
      // 	FieldValues: [100, 200],
      // 	Operator: 'Or'
      // });
      if (this.searchData0.WorkOrderNo) {
        filters.push({
          FieldName: 'WorkOrderNo',
          FieldValues: [this.searchData0.WorkOrderNo],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.StartDateTime) {
        filters.push({
          FieldName: 'WorkCpltOrderDate',
          FieldValues: [this.searchData0.StartDateTime],
          Operator: 'IsGreaterThanOrEqaulTo'
        });
      }

      if (this.searchData0.EndDateTime) {
        filters.push({
          FieldName: 'WorkCpltOrderDate',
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
        .post('/api/OrderMgmt/GetWorkCpltOrderList', JSON.stringify(sortFilter))
        .then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            let Create = result.filter(a => {
              return a.WorkCpltOrderStatus == 100
            })
            this.CreateNum = Create.length
            let Check = result.filter(a => {
              return a.WorkCpltOrderStatus == 200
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
        FieldName: 'WorkCpltOrderDate',
        Operator: 'DESC'
      }]
      var filters = [];
      if (this.searchData0.WorkOrderNo) {
        filters.push({
          FieldName: 'WorkOrderNo',
          FieldValues: [this.searchData0.WorkOrderNo],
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
          FieldName: 'WorkCpltOrderDate',
          FieldValues: [this.searchData0.StartDateTime],
          Operator: 'IsGreaterThanOrEqaulTo'
        });
      }

      if (this.searchData0.EndDateTime) {
        filters.push({
          FieldName: 'WorkCpltOrderDate',
          FieldValues: [moment(this.searchData0.EndDateTime).add(1, "days").format("YYYY-MM-DD")],
          Operator: 'IsLessThan'
        });
      }
      if (this.currentItem == "all") {

      } else {
        filters.push({
          FieldName: 'WorkCpltOrderStatus',
          FieldValues: [this.currentItem],
          Operator: 'Equals'
        });
      }
      sortFilter.FilterConditions = filters;
      this.$http
        .post('/api/OrderMgmt/GetWorkCpltOrderList', JSON.stringify(sortFilter))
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
              if (item.WorkCpltOrderStatus == '100') {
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
              if (item.WorkCpltOrderStatus == '200') {
                btnList.push({
                  text: '撤审',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'WOM.ProductionCompletionOrder.Audit') ?
                      'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
                  },
                });
              }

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
        url: '/pages/product/mfgCpltOrder?id=' + item.WorkCpltOrderId + '&type=查看'
      });
    },
    addData() {
      uni.navigateTo({
        url: "/pages/product/mfgCpltOrder"
      })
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
          url: '/pages/product/mfgCpltOrder?id=' + item.WorkCpltOrderId + '&type=编辑'
        });
        return;
      }

      if (item1.content.text == this.$t("Message.Operator_Delete") && !this.DisabledBtn(
        'WOM.ProductionCompletionOrder.Edit')) {
        let doc = this
        uni.showModal({
          title: doc.$t("Notice.Modal_Title"),
          content: doc.$t("Notice.Sure_Delete"),
          success: function (res) {
            if (res.confirm) {
              var url = '/api/OrderMgmt/DeleteWorkCpltOrderById?id=' + item
                .WorkCpltOrderId;
              doc.$http
                .get(url)
                .then(res => {
                  if (this.$isApiSuccess(res)) {
                    doc.type = "success";
                    doc.message = doc.$t("Message.Operator_Delete") + doc.$t(
                      "Notice.Success");
                    doc.$refs.popup.open();
                    let index_;
                    doc.cardList.forEach((a, index) => {
                      if (a.WorkCpltOrderId == item.WorkCpltOrderId) {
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
              var url = '/api/OrderMgmt/CheckCpltOrder?id=' + item.WorkCpltOrderId +
                "&operatorId=" + uni.getStorageSync("UserId");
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
              var url = '/api/OrderMgmt/unCheckCpltOrder?id=' + item.WorkCpltOrderId +
                "&operatorId=" + uni.getStorageSync("UserId");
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
  background-color: var(--color-status-orange);
}

/* //等待 */
.list-item[state|="200"]:before {
  background-color: var(--color-status-purple);
}

>>> .uni-list-cell-left,
>>> .uni-label-pointer {
  width: 100px !important;
}
</style>