<template>
  <view class="out-index">
    <view class="operateDiv">
      <view style="font-size: 24px;margin-top:10px;font-weight: bold;margin-bottom: 40px;text-align: center;">
        {{$t('Message.Login_Title')}}{{$t('Message.Login_Title_')}}</view>
      <view style="position:relative;border-bottom: 1px solid #f6f6f8;">
        <input v-model="userCode" class="uni-input" :placeholder="$t('Placeholder.Login_UserCode')" @confirm="login" @click="focusMobile" @blur="blurMobile" />
        <i class="hp-iconfont hp-icon-fork ims-icon-shanchu" @click="userCode=''" v-show="showmobile&&userCode"></i>
      </view>
      <view style="position:relative;border-bottom: 1px solid #f6f6f8;;">
        <input v-model="password" class="uni-input" :password="seePassword" type="text" :placeholder="$t('Placeholder.Login_Password')" @confirm="login" @click="focusPassword" @blur="blurPassword" />
        <!-- <i class="hp-iconfont hp-icon-fork ims-icon-shanchu" @click="password=''" v-show="showpassword&&password"></i> -->
        <i :class="!seePassword?'hp-iconfont hp-icon-chakanmima icon-password':'hp-iconfont hp-icon-chakanmimaclose icon-password'" @click="changePassword" v-show="password"></i>
      </view>
      <button type="primary" @click="login" :class="userCode&&password&&isChecked?'mybutton ':'mybutton mybutton-no'">{{$t('Message.Login_Login')}}</button>
      <view class="tips">
        <checkbox-group @change="checkboxChange">
          <checkbox class="radio_" value="1" :checked="isChecked" />
          {{$t('Message.Login_ReadAndAgree')}}<span @click="toAgreement">《{{$t('Message.Login_UserAggrement')}}》</span>、<span @click="toPolicy">《{{$t('Message.Login_PrivacyPolicy')}}》</span>
        </checkbox-group>

      </view>

      <!-- 访问设置 -->
      <view style="position: absolute;bottom:30px;width: 100%;text-align: center;font-size: 12px;color: #383553;left:0;text-decoration: underline;" @click="toConfig">{{$t('Message.Login_Access')}}</view>
    </view>
    <view style="position: absolute;bottom:0px;width: 100%;text-align: right;font-size: 12px;color: #999;height: 40px;line-height: 40px;background-color: #fff;">
      <span :style="{color:$i18n.locale=='zh-CN'?'#333':'#999',padding: '0 16px'}" @click="setLan('zh-CN')">简体中文</span>|<span :style="{color:$i18n.locale=='en'?'#333':'#999',padding: '0 26px 0 16px'}" @click="setLan('en')">English</span>
    </view>
    <view class="config-out" v-if="showConfig">
      <view class="config-back" @click="showConfig=false"></view>
      <view class="config-container" :style="{bottom:$store.state.safeAreaInsets_bottom+'px'}">
        <xsInput :value="formData.ConfigHttpIP" @onInput="(newv,a)=>{onInput1(newv,'ConfigHttpIP')}" name="" labelWidth="5px" :placeholder="$t('Placeholder.Access_IPAddressPort')" type="input" @changeValue="(newv)=>{changeValue1(newv,'ConfigHttpIP')}"></xsInput>
        <button @click="saveEdit" :class="formData.ConfigHttpIP?'mybutton ':'mybutton mybutton-no'">{{$t('Message.Operator_Submit')}}</button>
      </view>
    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
    <uni-popup ref="popupDialog" type="dialog">
      <uni-popup-dialog ref="popupDialog" :title="title" :content="content" :cancelText="cancelText" :confirmText="confirmText" @confirm="handleConfirm">
        <view>
          <text>{{ content }}</text>
        </view>
      </uni-popup-dialog>
    </uni-popup>
  </view>
</template>

<script>
import {
  hex_md5
} from '@/common/js/md5.js';
import Vue from 'vue'
export default {
  data() {
    return {
      confirmText: "",
      cancelText: "",
      title: "",
      content: "",
      showmobile: false,
      showpassword: false,
      userCode: "",
      password: "",
      type: "",
      message: "",
      isChecked: false,
      checked: [],
      seePassword: true,
      formData: {
        ConfigHttpIP: uni.getStorageSync("ConfigHttpIP") ? uni.getStorageSync("ConfigHttpIP") : "",
      },
      showConfig: false,
    };
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  components: {
  },
  mounted() {
    uni.setStorageSync('policy', true)
    this.$store.commit("getSysInfo") //同意授权之后才获取设备信息
    if (!uni.getStorageSync('ConfigHttpIP')) {
      this.showConfig = true
      return
    }
  },
  methods: {

    changeValue1(newv, value) {
      this.$set(this.formData, value, newv)
    },
    onInput1(newv, value) {
      this.$set(this.formData, value, newv)
    },
    changePassword: function () {
      this.seePassword = !this.seePassword;
    },
    setLan(lan) {
      this.$i18n.locale = lan
      uni.setStorageSync('language', lan)
      uni.setLocale(lan)
    },
    toConfig() {
      this.showConfig = true
      this.formData.ConfigHttpIP = uni.getStorageSync("ConfigHttpIP") ? uni.getStorageSync("ConfigHttpIP") : ""
    },
    focusPassword() {
      this.showpassword = true
    },
    focusMobile() {
      this.showmobile = true
    },
    blurMobile() {
      let _self = this
      setTimeout(function () {
        _self.showmobile = false
      }, 500)
    },
    blurPassword() {
      let _self = this
      setTimeout(function () {
        _self.showpassword = false
      }, 500)
    },
    checkboxChange: function (e) {
      this.checked = e.detail.value
      if (this.checked.length > 0) {
        this.isChecked = true
      } else {
        this.isChecked = false
      }
    },

    toPolicy() {
      uni.navigateTo({
        url: "/pages/index/privacyPolicy"
      });
    },
    toAgreement() {
      uni.navigateTo({
        url: "/pages/index/agreement"
      });
    },
    async login() {
      if (!uni.getStorageSync('ConfigHttpIP')) {
        this.showConfig = true
        return
      }
      if (!this.isChecked) {
        return
      }
      if (!this.userCode) {
        this.type = "warn";
        this.message = this.$t("Notice.Login_UserCode");
        this.$refs.popup.open()
        return;
      } else if (!this.password) {
        this.type = "warn";
        this.message = this.$t("Notice.Login_Password");
        this.$refs.popup.open()
        return;
      }
      // await Vue.prototype.$onLaunched
      uni.showLoading({
        mask: true //显示透明蒙层，防止触摸穿透
      });
      let self = this
      this.$store.dispatch("login", [self.userCode, self.password]).then(e1 => {
        uni.hideLoading()
        self.type = "success";
        self.message = self.$t("Notice.Login_Success");
        self.$refs.popup.open()
        setTimeout(function () {
          uni.hideLoading()
          uni.reLaunch({
            url: '/pages/index/tabPage'
          });
        }, 800)
      }).catch(e => {
        console.log(e)
        uni.hideLoading();
        self.type = "error";
        var field = e;
        var str;
        try {
          str = self.i18n[e.split('.')[1]];
        } catch (e1) {
          str = e
        }
        self.message = str ? str : e;
        self.$refs.popup.open()
      })
    },
    saveEdit() {
      let doc = this
      if (!this.formData.ConfigHttpIP) {
        return
      }

      this.$refs.popupDialog.open()
      this.title = doc.$t("Notice.Modal_Title")
      this.content = doc.$t("Notice.Modal_Content_Save")
      this.cancelText = doc.$t("Notice.Modal_CancelText")
      this.confirmText = doc.$t("Notice.Modal_ConfirmText")
    },
    handleConfirm() {
      let doc = this
      uni.showLoading({
        mask: true
      })
      let defaultURL = doc.formData.ConfigHttpIP
      let defaultURL_Signalr = doc.formData.ConfigHttpIP
      // uni.request({
      // 	url: defaultURL + '/api/SystemMgmt/GetOrderNoCfgList',
      // 	method: "POST",
      // 	data: "[]",
      // 	header: {},
      // 	success: (e) => {
      uni.hideLoading()
      // 		if (e.data.success) {
      uni.setStorageSync("ConfigHttpIP", doc.formData.ConfigHttpIP);
      uni.setStorageSync("ConfigWebsocketIP", doc.formData.ConfigHttpIP);
      doc.$store.commit('setBaseURL', defaultURL)
      doc.$store.commit('setBaseURLSignalr', defaultURL_Signalr)
      doc.$store.commit('setHotUpdateUrls', defaultURL)
      uni.setStorageSync("signalUrl", defaultURL_Signalr);
      doc.type = 'success';
      doc.message = doc.$t("Notice.Success_Save");
      doc.$refs.popup.open();
      doc.showConfig = false
      // 		} else {
      // 			doc.type = 'error';
      // 			doc.message = "IP地址连接失败，请检查";
      // 			doc.$refs.popup.open();
      // 		}
      // 	},
      // 	fail: (res) => {
      // 		uni.hideLoading()
      // 		console.log("失败")
      // 		doc.type = 'error';
      // 		doc.message = "IP地址无效，请检查";
      // 		doc.$refs.popup.open();
      // 	}
      // })
    }
  }
};
</script>

<style scoped>
.out-index {
  background-color: #e9eef4;
  display: flex;
  /* align-items: center; */
  height: 100%;
  width: 100%;
  position: absolute;
  box-sizing: border-box;
  justify-content: center;
  min-height: 650px;
}

.operateDiv {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  margin: auto;
  padding: 20px 32px;
  width: 600px;
  height: 400px;
  background-color: #fff;
  box-sizing: border-box;
  border-radius: 5px;
}

.uni-input {
  height: 52px;
  padding-right: 30px;
}

.ims-icon-shanchu {
  position: absolute;
  width: 30px;
  height: 53px;
  right: 0;
  top: 0;
  font-size: 14px;
  color: #cecece;
  line-height: 53px;
  text-align: center;
  margin-right: 5px;
}

.icon-password {
  position: absolute;
  width: 30px;
  height: 53px;
  right: 0;
  top: 0;
  font-size: 14px;
  color: #cecece;
  line-height: 53px;
  text-align: center;
  margin-right: 5px;
}

.mybutton {
  margin-top: 25px;
  border-radius: 20px;
  background-color: var(--color-theme1);
  font-size: 14px;
  color: #fff;
}

.mybutton:after {
  border: none;
}

.mybutton-no {
  background: #ebebeb;
  color: #999999;
}

.tips {
  font-size: 12px;
  color: #666666;
  margin-top: 20px;
}

.tips span {
  color: #7388f8;
}

>>> uni-checkbox .uni-checkbox-input {
  width: 14px;
  height: 14px;
  margin-right: 5px;
}

>>> uni-checkbox .uni-checkbox-input.uni-checkbox-input-checked:before {
  font-size: 15px;
}

.config-out {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: rgba(222, 222, 222, 0.5);
  z-index: 10;
}

.config-back {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
}

.config-container {
  position: absolute;
  left: 0;
  right: 0;
  height: 190px;
  background-color: #fff;
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  padding: 40px;
  box-sizing: border-box;
}

.config-container .uni-input-placeholder {
  text-align: center;
}
</style>