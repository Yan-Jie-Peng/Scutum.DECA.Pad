<template>
  <view class="my-setting">
    <view class="top-tit-container">
      <view class="top-tit-item">
        <view class="top-tit-item-name">我的</view>
      </view>
    </view>
    <!-- <view class="items items1" @click="aboutUs()">
      <view class="items-title">
        {{$t('Message.Setting_AboutScutum')}}
      </view>
      <view class="items-icon">
        <i class="hp-iconfont hp-icon-jiantou"></i>
      </view>
    </view> -->
   <!-- <view class="items items1" @click="check()">
      <view class="items-title">
        {{$t('Message.Setting_CheckUpdate')}}
      </view>
      <view class="items-icon">
        <i class="hp-iconfont hp-icon-jiantou"></i>
      </view>
    </view>
    <view class="items items1" @click="changePwd()" v-if="UserCode.indexOf( this.$store.state.accountCodeAdmin) == -1">
      <view class="items-title">
        {{$t('Message.Setting_ChangePwd')}}
      </view>
      <view class="items-icon">
        <i class="hp-iconfont hp-icon-jiantou"></i>
      </view>
    </view>
    <view class="items items1" @click="toCode()">
      <view class="items-title">
        {{$t('Message.Setting_QRCode')}}
      </view>
      <view class="items-icon">
        <i class="hp-iconfont hp-icon-jiantou"></i>
      </view>
    </view>
    <view class="items items1" @click="toNetWork()">
      <view class="items-title">
        {{$t('Message.Setting_NetWork')}}
      </view>
      <view class="items-icon">
        <i class="hp-iconfont hp-icon-jiantou"></i>
      </view>
    </view>
    <view class="items" @click="toInfo()">
      <view class="items-title">
        消息中心
      </view>
      <view class="items-icon">
        <i class="hp-iconfont hp-icon-jiantou"></i>
      </view>
      <view class="my-msg-dot" v-if="$store.state.MsgNum>0">{{$store.state.MsgNum}}</view>
    </view> -->

    <!-- <view class="items" >
			<view class="items-title">
				{{$t("Bar.Discover")}}
			</view>
			<view class="items-icon">
					<switch :checked="findChecked" @change="switch1Change"  color="#B1A1EA"/>
			</view>
		</view> -->
    <view class="list_button" @click="check()" style="border-bottom:none;">
        {{$t('Message.Setting_OnlineUpdate')}}
    </view>
    <view class="list_button" @click="changeAcount()" style="border-bottom:none;">
      {{$t('Message.Setting_SwitchAccount')}}
    </view>
    <view class="list_button" @click="logoff()" style="border-bottom:none;color:var(--color-red);margin-bottom:5px">
      {{$t('Message.Setting_LogOut')}}
    </view>
    <version ref='version' :isCheck='true'></version>
  </view>
</template>

<script>
import version from "../../components/version.vue"
export default {
  data() {
    return {
      ImageUploadUrl: '',
      OriginalImage: '',
      OwnerName: "",
      UserName: "",
      successCompany: false,
      findChecked: this.$store.state.findChecked == 1 ? true : false,//1显示，-1不显示
      UserCode: uni.getStorageSync("UserCode")
    };
  },
  props: {
    MsgNum: {
      default: 0,
    },
  },
  mounted() {
    this.UserName = uni.getStorageSync("UserName")
    this.UserCode = uni.getStorageSync("UserCode");
  },
  components: {
    version
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  onReady() {
    uni.setNavigationBarTitle({
      title: this.$t('Bar.MySetting_Title')
    })
  },
  methods: {
    switch1Change(e) {
      let n = e.detail.value ? 1 : -1
      this.findChecked = e.detail.value
      this.$store.commit("setFindChecked", n)
    },
    //切换账号
    changeAcount() {
      let self = this
      uni.showModal({
        title: self.$t("Notice.Modal_Title"),
        content: self.$t("Notice.Modal_Content_ChangeAccount"),
        success: function (res) {
          if (res.confirm) {
            self.$store.commit("clearLogin")
            uni.reLaunch({
              url: '/pages/index/index'
            });
          } else if (res.cancel) {
            return;
          }
        }
      })
    },
    //退出账号
    logoff() {
      this.$store.commit("clearLogin")
      uni.reLaunch({
        url: '/pages/index/index'
      });
    },
    // 在线更新（本地 Packages 热更新）
    check() {
      if (this.$refs.version) {
        this.$refs.version.getVersion(true)
      }
    },
    set() {
      uni.navigateTo({
        url: "/pages/personalCenter/myHomeEX"
      });
    },
    //关于注塑云
    aboutUs() {
      uni.navigateTo({
        url: "/pages/index/aboutUs"
      });
    },
    //二维码
    toCode() {
      uni.navigateTo({
        url: "/pages/index/qrCode"
      });
    },
    //卡片
    toCard() {
      uni.navigateTo({
        url: "/pages/index/cardSetting"
      });
    },
    //特别鸣谢
    thanks() {
      uni.navigateTo({
        url: "/pages/index/thanks"
      });
    },
    //隐私政策
    policy() {
      uni.navigateTo({
        url: "/pages/index/privacyPolicy"
      });
    },
    agreement() {
      uni.navigateTo({
        url: "/pages/index/agreement"
      });
    },
    //修改密码
    changePwd() {
      uni.navigateTo({
        url: "/pages/index/changepwd"
      });
    },
    //网络设置
    toNetWork() {
      uni.navigateTo({
        url: "/pages/index/network"
      });
    },
    toInfo() {
      uni.navigateTo({
        url: "/pages/msg/msg"
      });
    }
  },
}
</script>

<style scoped>
* {
  font-family: "微软雅黑";
}

.top-nav {
  position: relative;
  height: 44px;
  box-sizing: border-box;
  border-bottom: 1px solid #f6f6f8;
  background-color: #fff;
}

.top-name {
  font-size: 18px;
  line-height: 44px;
  color: #000;
  text-align: center;
  font-weight: bold;
}
.logo_out {
  position: absolute;
  width: 60px;
  height: 60px;
  left: 25px;
  top: 30px;
  /* padding: 5px; */
  box-sizing: border-box;
  /* background-color: #fff; */
  border-radius: 8px;
  border: 1px solid #b3b3b3;
}

.logo {
  width: 60px;
  height: 60px;
  /* background-image: url(../../common/images/logo.png); */
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
}

.list_button {
  /* width: 100%; */
  height: 51px;
  line-height: 51px;
  text-align: center;
  border-bottom: 1px solid #e0e0e0;
  background-color: #fff;
  margin-top: 5px;
}

.user_container {
  position: absolute;
  left: 25px;
  top: 35px;
}

.user_RoleName {
  position: absolute;
  left: 25px;
  top: 65px;

  font-size: 12px;
}

.icon {
  position: absolute;
  right: 10px;
  top: 50px;

  font-size: 16px;
}

.user_name {
  font-size: 16px;
  float: left;
  line-height: 18px;
}

.imgParent {
  width: 100%;
  height: 120px;
  background-color: #ffffff;
  color: #000000;
}

.sign {
  width: 100%;
  font-size: 20px;
  color: #212121;
  height: 50px;
  line-height: 50px;
  vertical-align: middle;
  color: #ffffff;
}

.sleft {
  padding-left: 25%;
  padding-top: 50px;
}

.sright {
  padding-left: 40%;
}

.items {
  position: relative;
  background-color: #ffffff;
  padding: 15px 10px 15px 25px;
  overflow: auto;
  vertical-align: middle;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
}
.items1 {
  margin-bottom: 0;
}
.items1:after {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 0;
  content: "";
  height: 1px;
  background-color: #f6f6f8;
}
.head {
  position: relative;
  float: left;
  width: 55px;
  height: 55px;
  border-radius: 4px;
  vertical-align: middle;
}

.more-item {
  position: relative;
  float: right;
  width: calc(100% - 65px);
  height: auto;
  overflow: auto;
}

.name {
  font-size: 12px;
  color: #585858;
  line-height: 25px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #f0f0f0;
}

.content {
  font-size: 14px;
  color: #212121;
  line-height: 20px;
  margin-top: 5px;
}

.content-item {
  width: 92%;
}

.my-msg-dot {
  position: absolute;
  right: 40px;
  top: 13px;
  min-width: 18px;
  line-height: 18px;
  padding: 2px 8px;
  box-sizing: border-box;
  text-align: center;
  font-size: 12px;
  border-radius: 100px;
  background-color: red;
  color: #fff;
  font-weight: normal;
}
/* 320px以下的屏幕 */
@media screen and (max-width: 320px) {
  .imgParent {
    width: 100%;
    height: 120px;
  }
}

/* 414px以上的屏幕 */
@media screen and (min-width: 414px) {
  .imgParent {
    width: 100%;
    height: 120px;
  }
}

/* 540px以上的屏幕 */
@media screen and (min-width: 540px) {
  .imgParent {
    width: 100%;
    height: 120px;
  }
}

/* 760px以上的屏幕 */
@media screen and (min-width: 760px) {
  .imgParent {
    width: 100%;
    height: 120px;
  }
}

/* 1024以上的屏幕 */
@media screen and (min-width: 1024px) {
  .imgParent {
    width: 100%;
    height: 120px;
  }
}
.my-setting {
  position: relative;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #f6f6f8;
}
</style>