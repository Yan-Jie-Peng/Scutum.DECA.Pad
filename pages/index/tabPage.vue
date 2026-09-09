<template>
  <view catchtouchmove="true" :style="{'padding-top':statusBarHeight+'px'}">
    <view class="content content-tab" :style="{'padding-left':0,'padding-top':statusBarHeight+'px'}">
      <view v-show="currentTab=='menu'" :style="{'padding-bottom':'65px'}">
        <menu-panel v-if="tabLists.indexOf('menu')>-1"></menu-panel>
      </view>
      <view v-show="currentTab=='my'" :style="{'padding-bottom':'65px'}">
        <personalCenter ref="my" v-if="tabLists.indexOf('my')>-1" :MsgNum="MsgNum"></personalCenter>
      </view>
    </view>
    <tabBarHome @changeTab="tabToPath" :currentTab="currentTab" :onShow="onShow"></tabBarHome>
    <KnowledgeFab />
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
    <version ref="version"></version>
  </view>
</template>

<script>
import version from "@/components/version.vue"
import menuPanel from "@/components/menuPanel.vue"
import personalCenter from "../personalCenter/mySetting.vue"
import KnowledgeFab from "@/components/KnowledgeFab.vue"
export default {
  data() {
    return {
      tabLists: ['menu'],
      statusBarHeight: 0,
      type: "",
      message: "",
      currentTab: "menu",
      onShow: true,
      MsgNum: 0
    }
  },
  components: {
    version,
    menuPanel,
    personalCenter,
    KnowledgeFab
  },
  async mounted() {
    if (!uni.getStorageSync('ConfigHttpIP') || !uni.getStorageSync('userNameRE') || !uni.getStorageSync('userPwdRE')) {
      uni.redirectTo({
        url: '/pages/index/index'
      })
    }
    this.checkLogin()
    uni.setStorageSync('policy', true)
    uni.getSystemInfo({
      success: (res) => {
        this.statusBarHeight = res.statusBarHeight
      }
    });
    await this.$onLaunched
    // #ifdef APP-PLUS
    plus.navigator.setStatusBarBackground("#1d2025")
    // #endif
    this.$nextTick(() => {
      if (this.$refs.version) {
        this.$refs.version.getVersion(false)
      }
    })
    this.currentTab = "menu"
  },
  onShow() {
    this.onShow = true
  },
  onHide() {
    this.onShow = false
    // #ifdef APP-PLUS
    this.$nextTick(function () {
      plus.navigator.setStatusBarBackground("#ffffff")
    })
    // #endif
  },
  beforeRouteLeave() {
    this.onShow = false
  },
  beforeDestroy() {
    this.onShow = false
  },
  methods: {
    tabToPath(path) {
      this.currentTab = path
      if (this.tabLists.indexOf(path) < 0) {
        this.tabLists.push(path)
      }
      uni.hideLoading();
    },
    checkLogin() {
      const userName = uni.getStorageSync('userNameRE');
      const userPsw = uni.getStorageSync('userPwdRE');
      let self = this
      this.$store.dispatch("login", [userName, userPsw]).then(e1 => {
        this.getEnterPrise()
      }).catch(e => {
        self.type = "error";
        self.message = self.$t('Notice.Login_Invalid')
        self.$refs.popup.open()
        setTimeout(() => {
          uni.redirectTo({
            url: '/pages/index/index'
          })
        }, 800)
      })
    },
    getEnterPrise() {
      this.$http.get("/Api/FactoryModel/GetEnterprise").then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          if (!result) {
            uni.hideLoading()
            uni.redirectTo({
              url: "/pages/index/index"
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
    getSite(EnterpriseCId) {
      var sortFilter = {};
      var filters = [];
      sortFilter.FilterConditions = filters;
      this.$http
        .post('/Api/FactoryModel/GetSiteList', JSON.stringify(sortFilter))
        .then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            if (result.length == 0) {
              uni.hideLoading()
              uni.redirectTo({
                url: "/pages/index/index"
              })
            } else if (uni.getStorageSync('defaultSiteId') && result.length > 0) {
              uni.hideLoading()
              let obj = result.find(a => {
                return a.SiteId == uni.getStorageSync('defaultSiteId')
              })
              if (obj) {
                return
              } else {
                uni.redirectTo({
                  url: "/pages/index/enterprise4"
                })
              }
            } else if (result.length > 0) {
              uni.hideLoading()
              uni.redirectTo({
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
    }
  }
}
</script>

<style>
body {
  background-color: #fff;
}
</style>
<style scoped>
.content {
  position: absolute;
  width: 100%;
  height: 100%;
  left: 0;
  top: 0;
  box-sizing: border-box;
}
</style>
