<template>
  <view class="page-list-container">
    <view class="my-tab-out" style="display: flex;align-items: center;">
      <text class="scutum-kaiguanclose scutumfont" :state="tabIndex"></text>
      <text :class="tabIndex==0?'tab0 tab1':'tab0'">未读</text>
      <text style="margin: 0 3px;"> / </text>
      <text :class="tabIndex==1?'tab0 tab2':'tab0'">已读</text>
      <!-- 	<scroll-view class="my-tab-container" scroll-x="true">
				<view class="my-tab-in" :style="{width:tabWidth+'px'}">
					<view :class="tabIndex==0?'my-tab-item my-current-tab-item':'my-tab-item'" @click="clickTab(0)">
						<view class="my-tab-name">启用</view>
						<view class="my-tab-line"></view>
					</view>
					<view :class="tabIndex==1?'my-tab-item my-current-tab-item':'my-tab-item'" @click="clickTab(1)">
						<view class="my-tab-name">禁用</view>
						<view class="my-tab-line"></view>
					</view>
				</view>
			</scroll-view> -->
    </view>
    <view class="handle-container">
      <view class="input-container" style="width: calc(100% - 30px);">
        <!-- <i class="scutum-saoma scutumfont icon0" @click='toScan'></i> -->
        <!-- <text class="line0">|</text> -->
        <input type="text" class="input1" style="left: 10px;" placeholder="请输入查找内容" v-model="searchData0.UserCode" confirm-type="search" @confirm="actionSend" @keyup.enter="actionSend">
      </view>
      <i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="getSearch" style="right: 10px;"></i>
    </view>
    <scroll-view class="content-container" :scroll-top="scrollToTop1" scroll-y="true" :style="{height: scrollHeight+'px',background:'var(--back-gray)','padding':'10px 0'}">
      <uni-swipe-action v-if="UserList.length>0">
        <uni-swipe-action-item v-for="(item,index) in UserList" :key="index" class="swipe-item">
          <view class="item-container" @click="toDetail(item)">
            <view class="item-content">
              <view class="item-text"><text class="text-left">账号：</text> <text class="text-right">{{item.UserCode}}</text></view>
              <view class="item-text"><text class="text-left">名称：</text> <text class="text-right">{{item.UserName}}</text></view>
              <view class="item-text"><text class="text-left">手机：</text> <text class="text-right">{{item.MobilePhone}}</text></view>
              <view class="item-text"><text class="text-left">邮箱：</text> <text class="text-right">{{item.EMail}}</text></view>
            </view>
          </view>
          <template v-slot:right>
            <view style="display: flex;">
              <view class="action-items" @click="toEdit(item)" style="background-color: var(--color-blue);">
                <view class="action-items-in">
                  <view class="scutum-bianji5 scutumfont"></view>
                  <view class="action-items-text">编辑</view>
                </view>
              </view>
              <view class="action-items" @click="toDelete(item)" style="background-color: var(--color-red);">
                <view class="action-items-in">
                  <view class="scutum-shanchu2 scutumfont"></view>
                  <view class="action-items-text">删除</view>
                </view>
              </view>
              <view class="action-items" v-if="!item.IsEnable" @click="toEnable(item)" style="background-color: var(--color-green);">
                <view class="action-items-in">
                  <view class="scutum-kaishi scutumfont"></view>
                  <view class="action-items-text">启用</view>
                </view>
              </view>
              <view class="action-items" v-if="item.IsEnable" @click="toUnable(item)" style="background-color: var(--color-orange);">
                <view class="action-items-in">
                  <view class="scutum-guanbi scutumfont"></view>
                  <view class="action-items-text">停用</view>
                </view>
              </view>
              <view class="action-items" @click="toReset(item)" style="background-color: var(--color-pink);">
                <view class="action-items-in">
                  <view class="scutum-shuaxin1 scutumfont"></view>
                  <view class="action-items-text" style="font-size: 11px;">重置密码</view>
                </view>
              </view>
            </view>
          </template>
        </uni-swipe-action-item>
      </uni-swipe-action>
      <view v-else-if="!loadingData" class="noList">{{$t('Message.List_NoData')}}</view>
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
export default {
  data() {
    return {
      pageUrl: uni.getStorageSync('ConfigHttpIP') + "/DefaultImage/",
      searchData0: { UserCode: "" },
      screenPopupData: [{
        key: 'UserCode',
        value: '',
        name: '内容',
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
      UserList: [],
      scrollHeight: 0,
      actionItem: {},
      lang: uni.getStorageSync('language') ? uni.getStorageSync('language') : "zh-CN",
      DeviceTagList: [],
      actionType: "",
      scrollToTop1: 0,
      loadingData: true
    }
  },
  components: {},
  onLoad(option) {
    let title = "消息中心"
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
        this.scrollHeight = height - this.$store.state.tabHeight - 50
      }
    });
    uni.onWindowResize(() => {
      uni.getSystemInfo({
        success: (res) => {
          let height = res.safeArea.height - res.windowTop
          this.scrollHeight = height - this.$store.state.tabHeight - 50

        }
      });
    });
    uni.$on("refreshUser", () => {
      this.getData()
    })
    uni.showLoading({
      mask: true
    })
    this.setTabWidth()
  },
  methods: {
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
      this.UserList = [];
      this.loadingData = true
      uni.showLoading({
        mask: true
      })
      this.getData();
    },

    handleDelete() {
      let url;
      if (this.actionType == 'delete') {
        url = "/Api/SystemMgmt/deleteUserById?id=" + this.actionItem.UserId
      }
      if (this.actionType == 'unable') {
        url = "/api/user/DisableById?id=" + this.actionItem.UserId
      }
      if (this.actionType == 'enable') {
        url = "/api/user/EnableById?id=" + this.actionItem.UserId
      }
      this.$http.get(url).then(res => {
        if (this.$isApiSuccess(res)) {
          this.getData()
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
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
      uni.showLoading({
        mask: true
      })
      this.loadingData = true
      this.tabIndex = index
      this.getData()
    },

    getData() {
      this.UserList = []
      var doc = this;
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: 'IsDelete',
        FieldValues: [false],
        Operator: 'equals'
      });
      if (this.tabIndex == 0) {
        filters.push({
          FieldName: 'IsEnable',
          FieldValues: [true],
          Operator: 'equals'
        });
      } else {
        filters.push({
          FieldName: 'IsEnable',
          FieldValues: [false],
          Operator: 'equals'
        });
      }

      if (this.searchData0.UserName) {
        filters.push({
          FieldName: 'UserName',
          FieldValues: [this.searchData0.UserName],
          Operator: 'Contains'
        });
      }

      if (this.searchData0.UserCode) {
        filters.push({
          FieldName: 'UserCode',
          FieldValues: [this.searchData0.UserCode],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.MobilePhone) {
        filters.push({
          FieldName: 'MobilePhone',
          FieldValues: [this.searchData0.MobilePhone],
          Operator: 'Contains'
        });
      }

      sortFilter.FilterConditions = filters;
      this.$http
        .post('/Api/SystemMgmt/getUserList', JSON.stringify(sortFilter))
        .then(res => {
          uni.hideLoading()
          this.loadingData = false
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            this.UserList = result
            console.log(this.UserList)
          } else {
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })
    },
    actionSend() {
      this.search0()
    },
    search0() {
      this.UserList = [];
      this.getData();
    },
    addUser() {
      uni.navigateTo({
        url: "/pages/system/user/add"
      })
    },
    toDelete(item) {
      this.actionType = "delete"
      this.actionItem = item
      this.$refs.popupDialog.open()
      this.title = this.$t("Notice.Modal_Title")
      this.content = this.$t("Notice.Sure_Delete")
    },
    toUnable(item) {
      this.actionType = "unable"
      this.actionItem = item
      this.$refs.popupDialog.open()
      this.title = this.$t("Notice.Modal_Title")
      this.content = "确定停用吗？"
    },
    toEnable(item) {
      this.actionType = "enable"
      this.actionItem = item
      this.$refs.popupDialog.open()
      this.title = this.$t("Notice.Modal_Title")
      this.content = "确定启用吗？"
    },
    toEdit(item) {
      uni.navigateTo({
        url: "/pages/system/user/add?id=" + item.UserId +
          "&type=编辑"
      })
    },
    toReset(item) {
      uni.navigateTo({
        url: "/pages/system/user/add?id=" + item.UserId +
          "&type=重置密码"
      })
    },
    toDetail(item) {
      uni.navigateTo({
        url: "/pages/system/user/add?id=" + item.UserId +
          "&type=查看"
      })
    },

  }
}
</script>

<style scoped>
.item-text {
  display: flex;
}

.text-left,
.text-right {
  display: inline-block;
}

.text-left {
  text-align: right;
}

.text-right {
  text-align: left;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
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
</style>