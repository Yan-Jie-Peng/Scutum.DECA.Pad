<template>
  <view class="out-index">
    <view>
      <i class="scutum-shezhi2 scutumfont" id="shezhi1" @click="doItem"></i>
      <item-pop ref="itemPop" :datas="[$t('Message.Login_Access')]" :divClient="divClient" @clickPop="clickPop" showType="bottom"></item-pop>
    </view>
    <view class="operateDiv">
      <view style="font-size: 36px;font-weight: bold;">{{$t('Message.Login_Title')}}</view>
      <!-- Hypaspist -->
      <view style="font-size: 24px;margin-top:10px;font-weight: bold;margin-bottom: 40px;">
        {{$t('Message.Login_Title_')}}
      </view>
      <view style="position:relative;border-bottom: 1px solid #f6f6f8;">
        <input v-model="userCode" class="uni-input" :placeholder="$t('Placeholder.Login_UserCode')" @confirm="login" @click="focusMobile" @blur="blurMobile" />
        <i class="hp-iconfont hp-icon-fork ims-icon-shanchu" @click="userCode=''" v-show="showmobile&&userCode"></i>
      </view>
      <view style="position:relative;border-bottom: 1px solid #f6f6f8;;">
        <input v-model="password" class="uni-input" :password="seePassword" type="text" :placeholder="$t('Placeholder.Login_Password')" @confirm="login" @click="focusPassword" @blur="blurPassword" />
        <i :class="!seePassword?'hp-iconfont hp-icon-chakanmima icon-password':'hp-iconfont hp-icon-chakanmimaclose icon-password'" @click="changePassword" v-show="password"></i>
      </view>
      <button type="primary" @click="login" :class="userCode&&password&&isChecked?'mybutton ':'mybutton mybutton-no'">{{$t('Message.Login_Login')}}</button>
      <view class="tips">
        <checkbox-group @change="checkboxChange">
          <checkbox class="radio_" value="1" :checked="isChecked" />
          {{$t('Message.Login_ReadAndAgree')}}<span @click="toAgreement">《{{$t('Message.Login_UserAggrement')}}》</span>、<span @click="toPolicy">《{{$t('Message.Login_PrivacyPolicy')}}》</span>
        </checkbox-group>

      </view>
    </view>
    <!-- 切换中英文-先隐藏 -->
    <!-- 	<view style="position: absolute;bottom:100px;width: 100%;text-align: center;font-size: 12px;color: #999;">
			<span :style="{color:$i18n.locale=='zh-CN'?'#333':'#999',padding: '0 16px'}" @click="setLan('zh-CN')">简体中文</span>|<span :style="{color:$i18n.locale=='en'?'#333':'#999',padding: '0 16px'}" @click="setLan('en')">English</span>
		</view> -->
    <!-- 访问设置 -->
    <!-- <view style="position: absolute;bottom:60px;width: 100%;text-align: center;font-size: 12px;color: #383553;" @click="toConfig">{{$t('Message.Login_Access')}}</view> -->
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
import {
  IsIp
} from '@/common/js/tools.js';
import {
  isArray
} from '../../../../js_sdk/luch-request/utils';
export default {
  data() {
    return {
      errorContent: "",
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
        ConfigHttpIP: "",
      },
      showConfig: false,
      divClient: {},
    };
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  components: {},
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
      if (uni.getStorageSync("IsIpConfigHttpIP") == 1 && uni.getStorageSync("ConfigHttpIP")) {
        let arr0 = uni.getStorageSync("ConfigHttpIP").split("http://")
        let arr1 = arr0[1].split(":")
        let ip = arr1[0]
        this.formData.ConfigHttpIP = ip
      } else if (uni.getStorageSync("ConfigHttpIP")) {
        this.formData.ConfigHttpIP = uni.getStorageSync("ConfigHttpIP")
      } else {
        this.formData.ConfigHttpIP = ""
      }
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
      this.$store.dispatch("login", [self.userCode, self.password, 1]).then(e1 => {
        this.getEnterPrise()
      }).catch((e) => {
        uni.hideLoading();
        if (isArray(e)) { //处理授权到期的提示
          if (e[0] == 0) { //弹出框提示
            uni.showModal({
              title: '提示',
              showCancel: false,
              content: e[1],
              success: function (res) {
                if (res.confirm) {

                }
              }
            });
          }
          if (e[0] == 1) { //弹出框提示，确认下载lic
            uni.showModal({
              title: '提示',
              content: e[1],
              success: function (res) {
                if (res.confirm) {
                  self.$store.dispatch("DownloadAndUploadLicense", e[2]).then(() => {

                    self.type = "success";
                    self.message = "上传成功"
                    self.$refs.popup.open()
                  }).catch(err => {
                    self.type = "error";
                    self.message = err
                    self.$refs.popup.open()
                  })
                }
              }
            });
          }
        } else {
          if (e == "OwnerNull") {
            this.getEnterPrise()
          } else {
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
          }
        }

      })
    },
    //获取公司信息
    getEnterPrise() {
      this.$http.get("/Api/FactoryModel/GetEnterprise").then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          if (!result && this.userCode == this.$store.state.accountCodeAdmin) { //admin账号，并且没有建过公司，进入创建公司页面
            uni.hideLoading()
            uni.navigateTo({
              url: "/pages/index/enterprise1"
            })
          } else if (!result && this.userCode != this.$store.state.accountCodeAdmin) { //非admin账号，并且没有公司，进入提示页面
            uni.hideLoading()
            uni.navigateTo({
              url: "/pages/index/enterprise5?type=1"
            })
          } else if (result) {
            this.getSite(result.EnterpriseCId)
          }
        } else {
          uni.hideLoading()
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })

    },
    //获取工厂信息
    getSite(EnterpriseCId) {
      var sortFilter = {};
      var filters = [];
      // filters.push({
      // 	FieldName: 'EnterpriseCId',
      // 	FieldValues: [EnterpriseCId],
      // 	Operator: 'equals'
      // });
      sortFilter.FilterConditions = filters;
      this.$http
        .post('/Api/FactoryModel/GetSiteList', JSON.stringify(sortFilter))
        .then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            if (result.length == 0 && this.userCode == this.$store.state.accountCodeAdmin) { //admin账号，并且没有建过工厂，进入创建工厂
              uni.hideLoading()
              uni.navigateTo({
                url: "/pages/index/enterprise3"
              })
            } else if (result.length == 0 && this.userCode != this.$store.state.accountCodeAdmin) { //非admin账号，并且没有公司，进入提示页面
              uni.hideLoading()
              uni.navigateTo({
                url: "/pages/index/enterprise5?type=2"
              })
            } else if (result.length == 1) { //有工厂且只有一个，进入首页
              uni.hideLoading()
              let obj = {
                SiteId: result[0].SiteId,
                SiteCode: result[0].SiteCode,
                SiteName: result[0].SiteName,
              }
              this.$store.commit('setDefaultSite', obj)
              uni.reLaunch({
                url: '/pages/index/tabPage?first=true'
              });
            } else if (uni.getStorageSync('defaultSiteId') && result.length > 1) {
              uni.hideLoading()
              let obj = result.find(a => {
                return a.SiteId == uni.getStorageSync('defaultSiteId')
              })
              if (obj) { //之前进过工厂，且这个工厂现在还在
                uni.reLaunch({
                  url: '/pages/index/tabPage?first=true'
                });
              } else { //之前进过工厂，这个工厂现在不在了
                uni.navigateTo({
                  url: "/pages/index/enterprise4"
                })
              }
            } else if (result.length > 1) { //有大于1个的工厂，进入工厂选择页面
              uni.hideLoading()
              uni.navigateTo({
                url: "/pages/index/enterprise4"
              })
            }
          } else {
            uni.hideLoading()
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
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
      let ConfigHttpIP;
      let IsIpConfigHttpIP;
      if (IsIp(doc.formData.ConfigHttpIP)) { //是IP格式的
        ConfigHttpIP = "http://" + doc.formData.ConfigHttpIP + ":" + this.$store.state.defaultPort
        IsIpConfigHttpIP = 1
      } else {
        ConfigHttpIP = doc.formData.ConfigHttpIP
        let arr0 = doc.formData.ConfigHttpIP.split(":")
        if (arr0.length == 3) {
          let str3 = arr0[2]
          let arr1 = str3.split("/")
          if (arr1.length == 2 && arr1[1] == "") { //输入的地址最后加了/的，去掉/保存
            let str4 = arr0[0] + ":" + arr0[1] + ":" + arr1[0]
            ConfigHttpIP = str4
          }
        }
        IsIpConfigHttpIP = -1
      }
      let defaultURL = ConfigHttpIP
      let defaultURL_Signalr = ConfigHttpIP
      uni.setStorageSync("ConfigHttpIP", ConfigHttpIP);
      uni.setStorageSync("ConfigWebsocketIP", ConfigHttpIP);
      uni.setStorageSync("IsIpConfigHttpIP", IsIpConfigHttpIP);
      doc.$store.commit('setBaseURL', defaultURL)
      doc.$store.commit('setBaseURLSignalr', defaultURL_Signalr)
      doc.$store.commit('setHotUpdateUrls', defaultURL)
      uni.setStorageSync("signalUrl", defaultURL_Signalr);
      uni.hideLoading()
      doc.type = 'success';
      doc.message = doc.$t("Notice.Success_Save");
      doc.$refs.popup.open();
      doc.showConfig = false
      // doc.$store.dispatch("getLicense").then(res => {
      // 	uni.hideLoading()
      // 	doc.type = 'success';
      // 	doc.message = doc.$t("Notice.Success_Save");
      // 	doc.$refs.popup.open();
      // 	doc.showConfig = false
      // }).catch(e => {
      // 	uni.hideLoading()
      // 	if (e.length > 0 && e[0] == 1) {
      // 		uni.showModal({
      // 			title: '提示',
      // 			content: e[1],
      // 			success: function(res) {
      // 				if (res.confirm) {
      // 					doc.$store.dispatch("DownloadAndUploadLicense","").then(() => {//EnterpriseId取不到

      // 						doc.type = "success";
      // 						doc.message = "上传成功"
      // 						doc.$refs.popup.open()
      // 					}).catch(err => {
      // 						this.type = "error";
      // 						this.message = this.$errorMsg(err)
      // 						this.$refs.popup.open()
      // 					})
      // 				}
      // 			}
      // 		});
      // 	}
      // 	if (e.length > 0 && e[0] == 0) {
      // 		uni.showModal({
      // 			title: '提示',
      // 			showCancel: false,
      // 			content: e[1],
      // 			success: function(res) {
      // 				if (res.confirm) {

      // 				}
      // 			}
      // 		});
      // 	}

      // })

    },

    doItem() {

      uni.createSelectorQuery().select("#shezhi1").boundingClientRect(data => {
        this.$refs.itemPop.changeVisible()
        this.divClient = data
      }).exec()
    },
    clickPop(item) {
      this.$refs.itemPop.changeVisible()
      if (item == this.$t('Message.Login_Access')) { //访问设置
        this.toConfig()
      } else if (item == "授权信息") { }
    },
  }
};
</script>

<style scoped>
.out-index {
  display: flex;
  /* align-items: center; */
  height: 100%;
  width: 100%;
  position: absolute;
  padding-top: 133px;
  box-sizing: border-box;
  justify-content: center;
  min-height: 650px;
}

.operateDiv {
  padding: 0px 32px;
  width: 100%;
  box-sizing: border-box;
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
  width: 15px;
  height: 15px;
  margin-right: 5px;
  margin-top: -2px;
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

.scutum-shezhi2 {
  position: absolute;
  right: 20px;
  top: calc(20px + var(--status-bar-height));
  font-size: 20px;
  color: #383553;
}
</style>