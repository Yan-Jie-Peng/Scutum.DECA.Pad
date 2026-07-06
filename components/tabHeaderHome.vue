<template>
  <view :class="$store.state.IsIpcRenderer?'tab-header-container tab-header-container-ipcRenderer':'tab-header-container tab-header-container-no-ipcRenderer'" :style="{'padding-top':safeTop+'px',top:0,height:60+safeTop+'px'}">
    <view class="tab-header-info" style="width: 100%;">
      <image @click="toShowPop" class="logo-img" mode="heightFix" :src="OwnerInfo.OwnerLogo?OwnerInfo.OwnerLogo:defaultLogo" @error="imgerror"></image>
      <view @click="toShowPop" class="info-name-container" style="padding-left: 8px;">
        <view style="color: #000;font-size: 13px;line-height: 20px;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;">{{UserName}}</view>
        <view style="color: #000;font-size: 13px;line-height: 20px;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;">{{OwnerInfo.EnterpriseShortName?OwnerInfo.EnterpriseShortName:OwnerInfo.OwnerShortName?OwnerInfo.OwnerShortName:"Scutum 数腾"}}</view>
      </view>

    </view>
    <view class="tianjia-container" :style="{top:safeTop+'px'}">
      <i class="scutumfont scutum-xiaoxi2" style="font-weight: bold;" @click="toInfo">
        <text class="red-dot" v-show="showMsg">{{showMsgNum}}</text>
      </i>
    </view>
    <view class="head-pop" v-show="showPop">
      <view class="head-pop-back" @click="showPop=false"></view>
      <view class="head-pop-in">
        <view class="head-pop-img-container">
          <image class="head-img" mode="heightFix" :src="OwnerInfo.OwnerLogo?OwnerInfo.OwnerLogo:defaultLogo" @error="imgerror"></image>
          <view style="width: calc(100% - 60px);">
            <view class="head-pop-username">{{UserName}}</view>
            <view class="head-pop-enterprisename" style="margin-bottom: 6px;">{{OwnerInfo.EnterpriseShortName?OwnerInfo.EnterpriseShortName:OwnerInfo.OwnerShortName?OwnerInfo.OwnerShortName:"Scutum 数腾"}}</view>
          </view>
          <view class="head-close" @click="showPop=false">
            <i class="scutum-delete scutumfont"></i>
          </view>
        </view>
        <view class="head-pop-item" @click="toUrl('/pages/index/enterpriseEdit')">
          <view class="head-pop-item-name">企业信息</view>
        </view>
        <!-- <view class="head-pop-item"  @click="toUrl('/pages/personalCenter/mySetting')">
					<view class="head-pop-item-name">设置</view>
				</view> -->
        <view class="head-pop-item" @click="toUrl('/pages/index/aboutSystem')">
          <view class="head-pop-item-name">关于系统</view>
        </view>
        <view class="head-pop-item" @click="check()">
          <view class="head-pop-item-name">软件更新</view>
        </view>
        <view class="head-pop-item" @click="toUrl('/pages/index/network')">
          <view class="head-pop-item-name">网络设置</view>
        </view>
        <view class="head-pop-item" @click="toUrl('/pages/index/qrCode')">
          <view class="head-pop-item-name">分享二维码</view>
        </view>
        <view class="head-pop-item" @click="toUrl('/pages/personalCenter/changepwd')">
          <view class="head-pop-item-name">修改密码</view>
        </view>
        <view class="login-out form-container">
          <button @click="loginOut" class="mybutton">{{$t('Message.Setting_LogOut')}}</button>
        </view>
      </view>

    </view>
    <version ref='version'></version>
  </view>
</template>

<script>
import version from "@/components/version.vue"
let defaultLogo = require("@/common/images/logoWhite.png")
let timerMsg;
export default {
  data() {
    return {
      showMsg: false,
      showMsgNum: 0,
      defaultLogo: defaultLogo,
      baseURL: uni.getStorageSync('ConfigHttpIP'),
      OwnerInfo: {
        OwnerLogo: "",
        EnterpriseShortName: "-"
      },
      UserName: "",
      statusBarHeight: 0,
      showPop: false,
      safeTop: 0
    }
  },
  mounted() {
    let system = uni.getSystemInfoSync();
    this.statusBarHeight = system.statusBarHeight
    this.safeTop = system.safeArea.top
    this.UserName = uni.getStorageSync("UserName")
    this.getOwner()
    this.getMsg()
  },

  components: {
    version
  },
  methods: {

    //退出账号
    loginOut() {
      this.$store.commit("clearLogin")
      uni.reLaunch({
        url: '/pages/index/index'
      });
    },
    toShowPop() {
      this.showPop = true
    },
    getMsg() {
      if (timerMsg) {
        clearTimeout(timerMsg)
      }
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const route = currentPage.route; // 获取当前页面的路由信息
      if (route.indexOf("/tabPage") == -1 && route.indexOf("/mySetting") == -1) {
        timerMsg = setTimeout(() => {
          this.getMsg()
        }, 3000)
        return
      }
      if (!uni.getStorageSync('UserId')) {
        return
      }
      var doc = this;
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: 'HasDelete',
        FieldValues: [false],
        Operator: 'Equals'
      });
      filters.push({
        FieldName: 'ReceiveUserId',
        FieldValues: [uni.getStorageSync('UserId')],
        Operator: 'Equals'
      });
      filters.push({
        FieldName: 'HasRead',
        FieldValues: [false],
        Operator: 'Equals'
      });
      sortFilter.FilterConditions = filters;

      this.$http
        .post('/Api/msg/GetReceiveMsgList', JSON.stringify(sortFilter))
        .then(res => {
          timerMsg = setTimeout(() => {
            this.getMsg()
          }, 3000)
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            this.showMsgNum = result.length <= 99 ? result.length : "99+"
            if (result.length > 0) {
              this.showMsg = true
            } else {
              this.showMsg = false
            }
            this.$store.commit("setMsgNum", result.length)
          }
        }).catch(e => {
          timerMsg = setTimeout(() => {
            this.getMsg()
          }, 3000)
        })
    },
    toInfo() {
      uni.navigateTo({
        url: "/pages/msg/msg"
      });
    },
    imgerror() {
      this.OwnerInfo.OwnerLogo = this.defaultLogo
    },

    getOwner() {
      this.$http.get("/Api/FactoryModel/GetEnterprise").then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          let OwnerLogo = result.EnterpriseLogo ? this.$getPathByServerPath(result.EnterpriseLogo) : result.OwnerLogo ? this.$getPathByServerPath(result.OwnerLogo) : ""
          result.OwnerLogo = OwnerLogo
          this.OwnerInfo = result
        }
      })
    },
    toUrl(url) {
      this.showPop = false
      uni.navigateTo({
        url: url
      })
    },

    //检查更新
    check() {
      this.$refs.version.getVersion(true)
    },
    toSet() {
      this.showPop = false
      uni.navigateTo({
        url: "/pages/personalCenter/mySetting"
      })

    }
  }
}
</script>

<style scoped>
.tab-header-container {
  position: fixed;
  background-color: #fff;
  z-index: 10;
  border-bottom: 1px solid var(--line-gray);
}

.tab-header-container-ipcRenderer {
  width: 80px;
  height: 80px;
  padding-top: 10px;
  padding-bottom: 10px;
  box-sizing: initial;
}

.tab-header-container-no-ipcRenderer {
  width: 100%;
  height: 60px;
  padding-right: 14px;
  padding-left: 14px;
  box-sizing: border-box;
}

.tab-header-container-ipcRenderer .info-name-container {
  width: 100%;
  text-align: center;
}

.tab-header-container-ipcRenderer .tab-header-info {
  flex-wrap: wrap;
  justify-content: center;
}

.tab-header-info {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
}

.logo-img {
  width: 35px;
  height: 35px;
  border-radius: 5px;
}

.info-name-container {
  position: relative;
}

.tianjia-container {
  position: absolute;
  right: 20px;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
}

.scutum-xiaoxi2 {
  color: #000;
  font-size: 20px;
  position: relative;
}

.red-dot {
  position: absolute;
  right: -10px;
  top: -5px;
  min-width: 18px;
  height: 18px;
  line-height: 18px;
  padding: 0 4px;
  box-sizing: border-box;
  overflow: auto;
  text-align: center;
  font-size: 12px;
  border-radius: 100px;
  background-color: red;
  color: #fff;
  font-weight: normal;
}

.head-pop {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.8);
  z-index: 10;
}
.head-pop-back {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
}
.head-pop-in {
  position: absolute;
  left: 0;
  top: 0;
  right: 20%;
  bottom: 0;
  background-color: #fff;
  padding: 20px 20px;
  box-sizing: border-box;
  box-shadow: 1px 1px 5px #d1d1d1;
}

.head-pop-img-container {
  position: relative;
  display: flex;
  align-items: center;
  padding-right: 40px;
  padding-top: var(--status-bar-height);
}
.head-pop-img-container:after {
  position: absolute;
  left: 0px;
  right: 0px;
  bottom: 2px;
  content: "";
  height: 1px;
  background-color: rgba(144, 144, 144, 0.1);
}

.head-img {
  width: 60px;
  height: 60px;
  border-radius: 65px;
  box-sizing: content-box;
}

.head-pop-username {
  font-size: 18px;
  color: #000;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.head-pop-enterprisename {
  font-size: 14px;
  color: #666;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.head-close {
  position: absolute;
  right: 10px;
}
.head-close .scutum-delete {
  font-size: 22px;
  color: #adadad;
}
.head-pop-item {
  position: relative;
  height: 50px;
  display: flex;
  align-items: center;
}

.head-pop-item .scutumfont {
  display: block;
  font-size: 16px;
  margin-right: 10px;
}

.head-pop-item-name {
  font-size: 16px;
}

.head-pop-item:after {
  position: absolute;
  left: 0px;
  right: 0px;
  bottom: 0;
  content: "";
  height: 1px;
  background-color: rgba(144, 144, 144, 0.1);
}
.login-out {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
}
</style>