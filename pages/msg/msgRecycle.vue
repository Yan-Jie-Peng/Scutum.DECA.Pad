<template>
  <view class="page-list-container">
    <!-- <view class="my-tab-out" style="display: flex;">
			<text class="scutum-kaiguanclose scutumfont" :state="tabIndex"></text>
			<text :class="tabIndex==0?'tab0 tab1':'tab0'" @click="clickTab(0)">未读</text>
			<text style="margin: 0 3px;"> / </text>
			<text :class="tabIndex==1?'tab0 tab2':'tab0'" @click="clickTab(1)">已读</text>
		</view> -->
    <view class="handle-container">
      <view class="input-container">
        <!-- <i class="scutum-saoma scutumfont icon0" @click='toScan'></i> -->
        <!-- <text class="line0">|</text> -->
        <input type="text" class="input1" style="left: 10px;" placeholder="请输入查找内容" v-model="searchData0.MsgContent" confirm-type="search" @confirm="actionSend" @keyup.enter="actionSend">
      </view>
      <i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="getSearch"></i>
    </view>
    <scroll-view class="content-container" :scroll-top="scrollToTop1" scroll-y="true" :style="{height: scrollHeight+'px',background:'var(--back-gray)','padding':'10px 0'}" @scrolltolower="handleScrollToLower">
      <view id="data-container">
        <uni-swipe-action v-if="DataList.length>0">
          <uni-swipe-action-item v-for="(item,index) in DataList" :key="index" class="swipe-item" style="padding: 12px 0;">
            <view class="item-container" style="padding: 0 15px;">
              <view class="item-content">
                <view class="text-row">
                  <view class="text-title text-title-head" @click.stop>
                    <text>{{item.MsgTitle}}</text>
                  </view>
                  <view class="scutum-zhongyao scutumfont" style="color: red;" v-if="item.MsgGrade==1020"></view>
                </view>
                <view class="item-line"></view>
                <view class="item-text"><text class="text-left" style="white-space: pre-wrap;">{{item.MsgContent}}</text></view>
                <view class="item-line"></view>
                <view class="item-text"><text class="text-left">{{moment1(item.ReceiveDateTime)}}</text>
                  <text class="text-right">{{item.ReceiveUserName}}</text>
                </view>
              </view>
            </view>
            <!-- <template v-slot:right>
							<view style="display: flex;">
								<view class="action-items" @click="toRead(item)"
									style="background-color: var(--color-blue);">
									<view class="action-items-in">
										<view class="scutum-bianji5 scutumfont"></view>
										<view class="action-items-text">编辑</view>
									</view>
								</view>
								<view class="action-items" @click="toDelete(item)"
									style="background-color: var(--color-red);">
									<view class="action-items-in">
										<view class="scutum-shanchu2 scutumfont"></view>
										<view class="action-items-text">删除</view>
									</view>
								</view>
							</view>
						</template> -->
          </uni-swipe-action-item>
        </uni-swipe-action>
        <no-data v-else-if="!loadingData"></no-data>
      </view>

    </scroll-view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
    <uni-popup ref="popupDialog" type="dialog">
      <uni-popup-dialog ref="popupDialog" :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="handleDelete">
        <view>
          <text>{{ content }}</text>
        </view>
      </uni-popup-dialog>
    </uni-popup>
    <!-- 筛选的弹出层 -->
    <screenPopup ref="screenPopupSearch" :height="200" :screenPopupDataList.sync="screenPopupDataList" @reset="reset" @confirm="confirm"></screenPopup>
  </view>
</template>

<script>
import moment from '@/common/js/moment.js'
export default {
  data() {
    return {
      pageUrl: uni.getStorageSync('ConfigHttpIP') + "/DefaultImage/",
      searchData0: {
        MsgContent: ""
      },
      screenPopupData: [{
        key: 'MsgTitle',
        value: '',
        name: '报警标题',
        type: 'input'
      }, {
        key: 'MsgContent',
        value: '',
        name: '报警内容',
        type: 'input'
      }],
      screenPopupDataList: [],
      showDrawer: 0,
      titlePopRight: "",
      operation: "list",
      formDataPopRight: {},
      actionItem: {},

      formData: {},
      content: "",
      title: "",
      showTab: false,
      WorkCenterId: "",
      WorkCenterName: "",
      tabWidth: 0,
      tabIndex: 0,
      message: "",
      type: "",
      searchInput: "",
      DataList: [],
      scrollHeight: 0,
      actionItem: {},
      lang: uni.getStorageSync('language') ? uni.getStorageSync('language') : "zh-CN",
      DeviceTagList: [],
      actionType: "",
      scrollToTop1: 0,
      loadingData: true,
      PageSize: 20, //一页加载20条
      PageIndex0: 1,
      TotalCount0: 1, //总页数
    }
  },
  components: {},
  onLoad(option) {
    let title = "消息回收站"
    uni.setNavigationBarTitle({
      title: title
    })
  },
  mounted() {
    this.clickTab(0)
    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))

    uni.getSystemInfo({
      success: (res) => {
        let height = res.safeArea.height - res.windowTop
        this.scrollHeight = height - this.$store.state.tabHeight - 36 + 29
      }
    });
    uni.onWindowResize(() => {
      uni.getSystemInfo({
        success: (res) => {
          let height = res.safeArea.height - res.windowTop
          this.scrollHeight = height - this.$store.state.tabHeight - 36 + 29

        }
      });
    });

    uni.showLoading({
      mask: true
    })
    this.setTabWidth()
  },

  methods: {
    moment1(val) {
      return moment(val).format('YYYY/MM/DD HH:mm:ss')
    },
    getTotalDuration(num) {
      let data = this.$secondsToDHMS(num)
      return data
    },
    //筛选重置
    reset() {
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
      this.screenPopupDataList.forEach(item => {
        this.$set(this.searchData0, item.key, item.value);
      });
      // this.refresh();
    },
    //筛选确定
    confirm() {
      this.screenPopupDataList.forEach(item => {
        this.$set(this.searchData0, item.key, item.value);
      });
      this.refresh()
    },
    getSearch() {
      this.$refs.screenPopupSearch.show()
    },
    refresh() {
      this.PageIndex0 = 1
      this.DataList = [];
      this.getData();
    },

    handleDelete() {
      // let url;
      // if (this.actionType == 'delete') {
      // 	url = "/api/Alarming/deleteAlarmById?id=" + this.actionItem.AlarmSourceId
      // }
      // this.$http.get(url).then(res => {
      // 	if (this.$isApiSuccess(res)) {
      // 		this.getData()
      // 	} else {
      // 		this.type = "error";
      // 		this.message = this.$errorMsg(this.$getApiBody(res))
      // 		this.$refs.popup.open()
      // 	}
      // })
    },
    setTabWidth() {
      this.$nextTick(function () {
        this.$nextTick(async function () { //tabWidth
          let w = 0
          const query = uni.createSelectorQuery();
          // 选择所有具有指定类名的元素
          await query.selectAll('.my-tab-item').boundingClientRect(function (rects) {
            // 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
            rects.forEach(a => {
              w = w + a.width
            })
          }).exec();
          this.tabWidth = w
          this.showTab = true
        })
      })
    },
    clickTab(index) {
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1
      this.tabIndex = index
      this.refresh()
    },

    handleScrollToLower() {
      this.loadDataNext()
    },
    //滚动到底部
    loadDataNext() {
      let totalPage = Math.ceil(this.TotalCount0 / this.PageSize) //总页数
      if (this.PageIndex0 >= totalPage) {
        return
      } else {
        this.PageIndex0 = this.PageIndex0 + 1
        this.getData()
      }
    },
    getData() {
      this.getData1()
    },
    //参数列表
    getData1() {
      this.loadingData = true
      uni.showLoading({
        mask: true
      })
      var doc = this;
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: 'HasDelete',
        FieldValues: [true],
        Operator: 'Equals'
      });
      filters.push({
        FieldName: 'ReceiveUserId',
        FieldValues: [uni.getStorageSync('UserId')],
        Operator: 'Equals'
      });
      if (this.tabIndex == 0) {
        filters.push({
          FieldName: 'HasRead',
          FieldValues: [false],
          Operator: 'Equals'
        });
      } else if (this.tabIndex == 1) {
        filters.push({
          FieldName: 'HasRead',
          FieldValues: [true],
          Operator: 'Equals'
        });
      }
      if (this.searchData0.MsgTitle) {
        filters.push({
          FieldName: 'MsgTitle',
          FieldValues: [this.searchData0.MsgTitle],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.MsgContent) {
        filters.push({
          FieldName: 'MsgContent',
          FieldValues: [this.searchData0.MsgContent],
          Operator: 'Contains'
        });
      }
      sortFilter.FilterConditions = filters;
      sortFilter.PageCondition = {
        PageSize: this.PageSize,
        PageIndex: this.PageIndex0
      }

      sortFilter.SortConditions = [{
        FieldName: 'ReceiveDateTime',
        Operator: 'DESC'
      }]
      this.$http
        .post('/Api/msg/GetReceiveMsgList', JSON.stringify(sortFilter))
        .then(res => {
          uni.hideLoading()
          this.loadingData = false
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            this.TotalCount0 = (this.$getApiData(res) || {}).TotalCount
            this.PageIndex0 = (this.$getApiData(res) || {}).PageNumber
            this.DataList = this.DataList.concat((this.$getApiData(res) || {}).Collection)
            this.checkHeightAuto()
          } else {
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })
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
    actionSend() {
      this.refresh()
    },

    toDelete(item) {
      this.actionType = "delete"
      this.actionItem = item
      this.$refs.popupDialog.open()
      this.title = this.$t("Notice.Modal_Title")
      this.content = this.$t("Notice.Sure_Delete")
    },
    toEdit(item) {
      // uni.navigateTo({
      // 	url: "/pages/alarm/setParamAlarm?id=" + item.AlarmSourceId +
      // 		"&type=编辑"
      // })
    },


  }
}
</script>

<style scoped>
.item-text {
  display: flex;
  width: 100% !important;
  justify-content: space-between;
  padding-left: 0 !important;
}

.text-left,
.text-right {
  display: inline-block;
}

.text-left {
  text-align: left;
}

.text-right {
  text-align: left;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.text-row {
  position: relative;
  display: flex;
  justify-content: space-between;
}

.text-title {
  font-size: 14px;
  padding: 2px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #999999;
}

.text-title-head {
  font-size: 13px;
  color: #333;
  font-weight: bold;
}

.item-line {
  width: 100%;
  height: 1px;
  background-color: #f3f3f3;
  margin: 5px 0;
  clear: both;
}

.tab0 {
  font-size: 14px;
}

.tab1,
.tab2 {
  font-weight: bold;
  display: inline-block;
}

.scutum-kaiguanclose {
  font-size: 24px;
  margin-right: 5px;
  display: inline-block;
  color: #12c412;
}
.scutum-kaiguanclose[state="1"] {
  transform: rotateZ(180deg);
}
</style>