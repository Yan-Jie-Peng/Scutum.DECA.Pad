<template>
  <view class="container page-list-container">
    <view class="top-tit-container">
      <view class="top-tit-item">
        <view class="top-tit-item-name">{{qualityType==1000?'首件检列表':qualityType==1100?'巡检列表':qualityType==1200?'末件检列表':'质检列表'}}</view>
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
        <input type="text" class="input1" style="left: 10px;" placeholder="请输入工单号" v-model="searchData0.WorkOrderNo" confirm-type="search" @confirm="actionSend" @keyup.enter="actionSend">
      </view>
      <i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="getSearch"></i>
      <i class="scutum-jiahao scutumfont icon2" @click="addData()"></i>
    </view>
    <scroll-view class="content-container" refresher-enabled :refresher-threshold="60" :refresher-triggered="trigger" @refresherrefresh="refresherrefresh" scroll-y="true" :scroll-top="scrollToTop1" :style="{ height: scrollHeight + 'px', marginTop: 0 }" @scrolltolower="handleScrollToLower">
      <view class="main-list-out" ref="mainListOut" :style="{ paddingTop: 10 + 'px' }" id="data-container">
        <view class="main-list0" style="padding: 0 10px;">
          <uni-swipe-action v-if="cardList.length > 0">
            <uni-list :border="false">
              <uni-swipe-action-item :class="item.InspOrderStatus!=400&&item.InspOrderStatus!=500?'swipe-action-item swipe-action-item-orange':item.InspOrderStatus==500?'swipe-action-item swipe-action-item-grey':item.InspOrderStatus==400&&item.QualifiedQty>=item.Qty?'swipe-action-item swipe-action-item-green':item.InspOrderStatus==400&&item.QualifiedQty<item.Qty?'swipe-action-item swipe-action-item-red':'swipe-action-item'" style="margin-bottom:10px;border-radius: 12px;" v-for="(item, index) in cardList" :key="item.InspOrderId || item.Id || index" :right-options="item.btnList" @click="clickBtn($event, item)" :threshold="0">
                <uni-list-item :border="false">
                  <template v-slot:body>
                    <view style="width:100%" @click="clickList(item)" class="list-item">
                      <view class="text-row" style="justify-content: space-between;">
                        <view class="text-title  text-title-head">
                          {{item.InspOrderNo}}
                        </view>
                        <view :class="item.InspOrderStatus!=400&&item.InspOrderStatus!=500?'state-item state-item-orange':item.InspOrderStatus==500?'state-item state-item-grey':item.InspOrderStatus==400&&item.QualifiedQty>=item.Qty?'state-item state-item-green':item.InspOrderStatus==400&&item.QualifiedQty<item.Qty?'state-item state-item-red':'state-item'">
                          {{ item.InspOrderStatus!=400&&item.InspOrderStatus!=500?"检验中":item.InspOrderStatus==500?"已关闭":item.InspOrderStatus==400&&item.QualifiedQty>=item.Qty?"合格":"不合格" }}
                        </view>
                      </view>

                      <view class="text-row">
                        <view class="text-title" style="width:90px;">
                          工单号
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{ item.WorkOrderNo }}
                        </view>
                      </view>

                      <view class="text-row">
                        <view class="text-title" style="width:90px;">
                          产品名称
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{ item.InventoryName }}
                        </view>
                      </view>

                      <view class="text-row">
                        <view class="text-title" style="width:90px;">
                          产品规格
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{ item.InventoryModelNo }}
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
                          质检规程
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{item.SipName}}
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:110px;">
                          抽样数量
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          {{ item.Qty }}
                        </view>
                      </view>
                    </view>
                  </template>
                </uni-list-item>
              </uni-swipe-action-item>
            </uni-list>
          </uni-swipe-action>

          <no-data v-else-if="!loadingData"></no-data>
        </view>
      </view>
    </scroll-view>

    <!-- 筛选的弹出层 -->
    <screenPopup ref="screenPopupSearch" :height="150" :labelWidth="100" :screenPopupDataList.sync="screenPopupDataList" @reset="reset" @confirm="confirm"></screenPopup>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
  </view>
</template>

<script>
import screenPopup from '../../components/screenPopup.vue';
import moment from '@/common/js/moment.js';
let dataStart = '';
let dataEnd = '';

export default {
  components: {
    screenPopup
  },
  props: {
    qualityType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      trigger: false,
      loadingData: true,
      scrollToTop1: 0,
      scrollHeight: 0,
      clickSwipe: false,
      currentItem: '200',
      showCardList: false,
      safeAreaInsets_bottom: '',

      PageIndex: 1,
      PageSize: 4,
      TotalCount0: 0,

      message: '',
      type: '',
      cardList: [],
      searchData0: {
        ProductName: '',
        StartDateTime: '',
        EndDateTime: ''
      },
      screenPopupDataList: [],
      WaitingNum: 0,
      InspectingNum: 0,
      ReviewNum: 0,
      CompletedNum: 0,
      ClosedNum: 0,
      screenPopupData: [{
        key: 'ProductName',
        value: '',
        name: "产品名称",
        type: 'input',
      }, {
        key: 'StartDateTime',
        value: dataStart,
        name: "质检日期开始",
        type: 'date'
      }, {
        key: 'EndDateTime',
        value: dataEnd,
        name: "质检日期结束",
        type: 'date'
      },],
      InspTypeList: [],
      tabWidth: 0,
      tabIndex: 0,
      AreaList: [],
    };
  },
  onReady() {
    uni.setNavigationBarTitle({
      title: '质检单'
    });
    uni.hideLoading();
  },
  onResize() {
    this.$store.commit('resetSystemInfo');
    this.showCardList = false;
    this.$nextTick(() => {
      this.showCardList = true;
    });
  },
  watch: {
    qualityType(newVal) {
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    }
  },
  async mounted() {
    await this.getArea()
    this.safeAreaInsets_bottom = this.$store.state.safeAreaInsets_bottom;
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData));
    this.initScrollHeight();
    this.loadData();
    this.getInspTypeList();

    uni.$on('refreshQualityList', (id) => {
      if (!id) {
        this.PageIndex = 1;
        this.cardList = [];
        this.loadData();
      } else {
        this.$http.get('/api/QualityMgmt/GetInspOrderbyid?id=' + id).then((res) => {
          if (res.data && res.data.status === 200) {
            let result = JSON.parse(res.data.data);
            this.cardList.forEach((a) => {
              if (a.InspOrderId == id) {
                for (let n in result) {
                  if (result[n] !== undefined && result[n] !== null) {
                    a[n] = result[n];
                  }
                }
              }
            });
            this.$forceUpdate();
          }
        });
      }
    });

    // uni.onWindowResize(() => {
    //   this.initScrollHeight();
    // });
  },
  methods: {
    clickTab(item, index) {
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1
      this.tabIndex = index
      this.PageIndex = 1
      this.cardList = [];
      this.loadData()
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
    getInspTypeName(item) {
      return this.InspTypeList.find(a => a.value == item.InspType)?.text || '--';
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
        }
      });
    },
    clickState(state) {
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1;
      this.currentItem = state;
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    },

    initScrollHeight() {
      uni.getSystemInfo({
        success: (res) => {
          let height = res.safeArea.height //- res.windowTop;
          this.scrollHeight = res.windowHeight - res.statusBarHeight - 52 - 65 - 44 - 30;
        }
      });
    },

    reset() {
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData));
      this.screenPopupDataList.forEach((item) => {
        this.$set(this.searchData0, item.key, item.value);
      });
    },

    confirm() {
      this.screenPopupDataList.forEach((item) => {
        this.$set(this.searchData0, item.key, item.value);
      });
      this.refresh();
    },

    getSearch() {
      if (this.$refs.screenPopupSearch && typeof this.$refs.screenPopupSearch.show === 'function') {
        this.$refs.screenPopupSearch.show();
      }
    },

    search0() {
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    },

    getDefectTotal(item) {
      try {
        if (!item) return 0;
        if (Array.isArray(item.InspOrderDefect)) return item.InspOrderDefect.length;
        const inspItems = Array.isArray(item.InspOrderItem) ? item.InspOrderItem : [];
        let total = 0;
        inspItems.forEach((it) => {
          if (it && Array.isArray(it.InspOrderDefect)) total += it.InspOrderDefect.length;
        });
        return total;
      } catch (e) {
        return 0;
      }
    },

    actionSend() {
      this.search0();
    },

    addData() {
      uni.navigateTo({
        url: '/pages/quality/add?type=' + this.qualityType
      });
    },

    refresherrefresh() {
      this.trigger = true;
      this.refresh();
      setTimeout(() => {
        this.trigger = false;
      }, 500);
    },

    refresh() {
      this.PageIndex = 1;
      this.cardList = [];
      this.loadData();
    },

    //改变状态后刷新
    refreshState(InspOrderId) {
      let index = this.cardList.findIndex(a => {
        return a.InspOrderId == InspOrderId
      })
      if (index > -1) {
        this.cardList.splice(index, 1)
        this.checkHeightAuto()
      }
    },
    handleScrollToLower() {
      this.loadDataNext();
    },

    loadDataNext() {
      let totalPage = Math.ceil(this.TotalCount0 / this.PageSize);
      if (this.PageIndex >= totalPage) {
        return;
      }
      this.PageIndex = this.PageIndex + 1;
      this.loadData();
    },


    checkHeightAuto() {
      const doc = this;
      this.$nextTick(() => {
        uni.createSelectorQuery()
          .select('#data-container')
          .boundingClientRect((rect) => {
            if (!rect) {
              return;
            }
            if (rect.height <= doc.scrollHeight) {
              doc.handleScrollToLower();
            }
          })
          .exec();
      });
    },

    clickList(item) {
      if (this.clickSwipe) return;
      const id = item && (item.InspOrderId || item.Id);
      if (!id) return;
      uni.navigateTo({
        url: '/pages/quality/add?id=' + id + '&type=查看'
      });
    },

    clickBtn(item1, item) {
      this.clickSwipe = true;
      setTimeout(() => {
        this.clickSwipe = false;
      }, 500);
      var doc = this;
      if (item1.content.text === '编辑' && !this.DisabledBtn('QCM.InspOrder.Edit')) {
        setTimeout(() => {
          uni.navigateTo({
            url: '/pages/quality/add?id=' + item.InspOrderId + '&type=编辑'
          });
        }, 100);
        return;
      }
      let url;
      let content;
      if (item1.content.text == this.$t("Message.Operator_Delete") && !this.DisabledBtn('QCM.InspOrder.Delete')) {
        url = '/api/QualityMgmt/DeleteInspOrder?id=' + item.InspOrderId;
        content = "删除";
      }
      if (item1.content.text == "启动" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/StartInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
        content = "启动";
      }
      if (item1.content.text == "提交" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/SubmitInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
        content = "提交";
      }
      if (item1.content.text == "撤销" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/UnSubmitInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
        content = "撤销";
      }
      if (item1.content.text == "评审" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/ReviewInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
        content = "评审";
      }
      if (item1.content.text == "关闭" && !this.DisabledBtn('QCM.InspOrder.Audit')) {
        url = '/api/QualityMgmt/CloseInspOrder?id=' + item.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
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
                  // doc.refreshState(item.InspOrderId)
                  doc.refresh()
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

    loadData() {
      this.loadingData = true;
      uni.showLoading({
        mask: true
      });

      const sortFilter = {};
      sortFilter.PageCondition = {
        PageSize: this.PageSize,
        PageIndex: this.PageIndex
      };
      sortFilter.SortConditions = [
        {
          FieldName: 'InspOrderDate',
          Operator: 'DESC'
        }
      ];

      const filters = [];
      if (this.searchData0.WorkOrderNo) {
        filters.push({
          FieldName: 'WorkOrderNo',
          FieldValues: [this.searchData0.WorkOrderNo],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.ProductName) {
        filters.push({
          FieldName: 'InventoryName',
          FieldValues: [this.searchData0.ProductName],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.StartDateTime) {
        filters.push({
          FieldName: 'InspOrderDate',
          FieldValues: [this.searchData0.StartDateTime],
          Operator: 'IsGreaterThanOrEqaulTo'
        });
      }
      if (this.searchData0.EndDateTime) {
        filters.push({
          FieldName: 'InspOrderDate',
          FieldValues: [moment(this.searchData0.EndDateTime).add(1, 'days').format('YYYY-MM-DD')],
          Operator: 'IsLessThan'
        });
      }
      if (this.qualityType) {
        filters.push({
          FieldName: 'InspType',
          FieldValues: [this.qualityType],
          Operator: 'Equals'
        });
      }
      // filters.push({
      //   FieldName: 'AreaId',
      //   FieldValues: [this.AreaList[this.tabIndex].AreaId],
      //   Operator: 'Equals'
      // });
      sortFilter.FilterConditions = filters;

      this.$http
        .post('/api/QualityMgmt/GetInspOrderList', JSON.stringify(sortFilter))
        .then((res) => {
          this.loadingData = false;
          this.showCardList = true;
          uni.hideLoading();
          if (uni.stopPullDownRefresh) uni.stopPullDownRefresh();

          if (res.data && res.data.status === 200) {
            let data = {};
            try {
              data = typeof res.data.data === 'string' ? JSON.parse(res.data.data || '{}') : res.data.data || {};
            } catch (e) {
              data = {};
            }

            this.TotalCount0 = data.TotalCount || 0;
            this.PageIndex = data.PageNumber || this.PageIndex;
            const collection = data.Collection || [];
            this.cardList = this.cardList.concat(collection);

            this.cardList.forEach((it) => {
              if (!it) return;
              let btnList = [];
              if (it.InspOrderStatus == '100') {
                btnList.push({
                  text: '编辑',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'QCM.InspOrder.Edit') ?
                      'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
                  },
                });
                btnList.push({
                  text: '启动',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'QCM.InspOrder.Audit') ?
                      'rgba(170,118,227,0.5)' : 'rgba(170,118,227,1)',
                  },
                });
                btnList.push({
                  text: '删除',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'QCM.InspOrder.Delete') ?
                      'rgba(247, 81, 74,0.5)' : 'rgba(247, 81, 74,1)',
                  },
                });
              }
              if (it.InspOrderStatus == '200') {
                btnList.push({
                  text: '编辑',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'QCM.InspOrder.Edit') ?
                      'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
                  },
                });
                btnList.push({
                  text: '提交',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'QCM.InspOrder.Audit') ?
                      'rgba(50, 206, 123,0.5)' : 'rgba(50, 206, 123,1)',
                  },
                });
                btnList.push({
                  text: '关闭',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'QCM.InspOrder.Audit') ?
                      'rgba(140, 140,140,0.5)' : 'rgba(140, 140, 140,1)',
                  },
                });
              }
              if (it.InspOrderStatus == '300') {
                btnList.push({
                  text: '撤销',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'QCM.InspOrder.Audit') ?
                      'rgba(170,118,227,0.5)' : 'rgba(170,118,227,1)',
                  },
                });
                btnList.push({
                  text: '评审',
                  style: {
                    backgroundColor: this.DisabledBtn(
                      'QCM.InspOrder.Audit') ?
                      'rgba(68, 95, 237,0.5)' : 'rgba(68, 95, 237,1)',
                  },
                });
              }
              this.$set(it, 'btnList', btnList);
            });
            this.checkHeightAuto();
          } else {
            this.type = 'error';
            this.message =
              (this.$errorMsg && this.$errorMsg(res.data)) ||
              (res.data && res.data.message) ||
              '加载失败';
            if (this.$refs.popup) this.$refs.popup.open();
          }
        })
        .catch(() => {
          this.loadingData = false;
          uni.hideLoading();
        });
    }
  }
};
</script>

<style>
.container {
  position: relative;
  width: 100%;
  overflow: auto;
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
  /* background-color: rgba(0, 0, 0, 0.08); */
}

.list-item[state|="100"]:before {
  background-color: var(--color-status-orange);
}
.list-item[state|="200"]:before {
  background-color: var(--color-status-purple);
}
.list-item[state|="300"]:before {
  background-color: var(--color-status-green);
}
.list-item[state|="400"]:before {
  background-color: var(--color-status-blue);
}
.list-item[state|="500"]:before {
  background-color: var(--color-status-gray);
}

.noList {
  padding: 20px 0;
  text-align: center;
  color: #999;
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
  border: 1px solid #f6f6f8;
}
.swipe-action-item:nth-child(2n-1) {
  margin-right: 10px;
}
.swipe-action-item-orange {
  border: 1px solid var(--color-status-orange);
}
.swipe-action-item-grey {
  border: 1px solid var(--color-status-grey);
}
.swipe-action-item-green {
  border: 1px solid var(--color-status-green);
}
.swipe-action-item-red {
  border: 1px solid var(--color-status-red);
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

.state-item-orange {
  background-color: var(--color-status-orange);
}
.state-item-grey {
  background-color: var(--color-status-grey);
}
.state-item-green {
  background-color: var(--color-status-green);
}
.state-item-red {
  background-color: var(--color-status-red);
}
</style>