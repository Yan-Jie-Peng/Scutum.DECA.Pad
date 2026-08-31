<template>
  <view catchtouchmove="true" :style="{'padding-top':statusBarHeight+'px'}">
    <tabHeaderHome ref="tabHeaderHome" v-if="showHeader"></tabHeaderHome>
    <view class="content content-tab" :style="{'padding-left':0,'padding-top':statusBarHeight+'px'}">
      <view v-show="currentTab=='workOrder'" :style="{'padding-bottom':'65px'}">
        <workOrderArea ref="workOrderArea" v-if="tabLists.indexOf('workOrder')>-1"></workOrderArea>
      </view>
      <view v-show="currentTab=='downtime'" :style="{'padding-bottom':'65px'}">
        <downtimeRcd ref="downtimeRcd" v-if="tabLists.indexOf('downtime')>-1"></downtimeRcd>
      </view>
      <view v-show="currentTab=='materialPick'" :style="{'padding-bottom':'65px'}">
        <materialMgmt ref="materialPick" v-if="tabLists.indexOf('materialPick')>-1"></materialMgmt>
      </view>
      <view v-show="currentTab=='quality'" :style="{'padding-bottom':'65px'}">
        <quality ref="quality" v-if="tabLists.indexOf('quality')>-1" :qualityType="qualityType"></quality>
      </view>
     <!-- <view v-show="currentTab=='sop'" :style="{'padding-bottom':'65px'}">
      </view> -->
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
let timer0;
let timer1;
import version from "@/components/version.vue"
import workOrderArea from "@/pages/product/workOrderArea.vue"
import downtimeRcd from "@/pages/product/downtimeRcd.vue"
import materialMgmt from "@/pages/product/materialMgmt.vue"
import quality from "@/pages/quality/index.vue"
// import find from "./find.vue"
import personalCenter from "../personalCenter/mySetting.vue"
import KnowledgeFab from "@/components/KnowledgeFab.vue"
export default {
  data() {
    return {
      tabLists: ['workOrder'],
      statusBarHeight: 0,
      loadTrue: false,
      swiperShow: true,
      boolScrollY: false,
      refresherBoolScrollY: false,
      triggered: true,
      // _freshing: false,
      swiperIconContainerLeft: "16px",
      tagMoveX: 0,
      swiperIconLeft: -84,
      lastSwiperIconLeft: -84,
      // swiperIconLeftList: [40, 118, 182, 242, 315],
      // swiperIconLeftList: [24, 102, 166, 226, 299],
      // swiperIconLeftList: [8, 84, 146, 204, 275],
      swiperIconLeftList: [8, 102, 176],
      hasSwiperList: [], //2
      tabScrollInto: "",
      swiperIndex: -1, //2
      currentTabNum: -1, //2
      showTop: true,
      type: "",
      message: "",
      currentTab: "",
      swiperHeight: '',
      safeAreaInsets_bottom: 0,
      IsUsed: "",
      token: "",
      TenantId: 0,
      Cloudtoken: "",
      DfProductId: "",
      NavigationList: [],
      UserCode: '',
      showEquip: false,
      inPage: "",
      onShow: true,
      MsgNum: 0,
      showHeader: false,
      qualityType: ''
    }
  },
  components: {
    version,
    workOrderArea,
    downtimeRcd,
    materialMgmt,
    quality,
    // find,
    personalCenter,
    KnowledgeFab
  },
  watch: {
    currentTab(newv) {
      // #ifdef APP-PLUS
      // const pages = getCurrentPages();
      // const page = pages[pages.length - 1];
      // const currentWebview = page.$getAppWebview();

      // this.$nextTick(function() {
      // 	let canPull;
      // 	if (newv == "home") {
      // 		plus.navigator.setStatusBarBackground("#DC3040") //设置顶部状态栏颜色
      // 	} else {
      // 		plus.navigator.setStatusBarBackground("#ffffff") //设置顶部状态栏颜色
      // 	}
      // 	if (newv == "find" || newv == "personal") {
      // 		canPull = false
      // 	} else {
      // 		canPull = true
      // 	}
      // 	currentWebview.setStyle({
      // 		pullToRefresh: { //设置是否能下拉刷新
      // 			support: canPull,
      // 			style: plus.os.name === 'Android' ? 'circle' : 'default'
      // 		}
      // 	});
      // })

      // #endif
    },
    NavigationList(newv) {
      let _self = this
      this.$nextTick(function () {

      })
    }
  },

  onLoad() {
    // #ifdef APP-PLUS
    // plus.screen.lockOrientation('portrait-primary'); //锁死屏幕方向为竖屏
    // #endif
  },
  async mounted(params) {
    if (!uni.getStorageSync('ConfigHttpIP') || !uni.getStorageSync('userNameRE') || !uni.getStorageSync('userPwdRE')) {
      uni.redirectTo({
        url: '/pages/index/index'
      })
    }
    this.checkLogin()
    uni.setStorageSync('policy', true) //暂时不用自己写的提示，用uni-app自带的提示
    uni.getSystemInfo({
      success: (res) => {
        this.statusBarHeight = res.statusBarHeight
      }
    });
    await this.$onLaunched //手机同意连接网络再调接口
    // uni.setStorageSync('OBSCouldUrl', 'https://ims-cloud.obs.cn-east-3.myhuaweicloud.com/');
    let system = uni.getSystemInfoSync();
    this.safeAreaInsets_bottom = this.$store.state.safeAreaInsets_bottom
    this.swiperHeight = system.windowHeight - 56 - 80;
    // #ifdef APP-PLUS
    //是否能下拉刷新
    // const pages = getCurrentPages();
    // const page = pages[pages.length - 1];
    // const currentWebview = page.$getAppWebview();

    // #endif
    // #ifdef APP-PLUS
    plus.navigator.setStatusBarBackground("#1d2025") //设置顶部状态栏颜色
    // #endif
    // this.loadTrue = true
    this.$nextTick(() => {
      if (this.$refs.version) {
        this.$refs.version.getVersion(false)
      }
    })
    this.currentTab = "workOrder"
    this.showHeader = false
    let self = this
    self.UserCode = uni.getStorageSync('UserCode')
  },
  onShow() {
    this.onShow = true
    // this.$refs.tabHeaderHome.getMsg()
    // #ifdef APP-PLUS
    // plus.screen.lockOrientation('portrait-primary'); //锁死屏幕方向为竖屏
    // plus.navigator.setStatusBarBackground("#F6F6F8") //设置顶部状态栏颜色
    // #endif

    // #ifdef APP-PLUS
    // this.$nextTick(function() {
    // 	if (this.currentTab == "home") {
    // 		plus.navigator.setStatusBarBackground("#DC3040") //设置顶部状态栏颜色
    // 	} else {
    // 		plus.navigator.setStatusBarBackground("#ffffff") //设置顶部状态栏颜色
    // 	}
    // })

    // #endif

  },

  onHide() {
    this.onShow = false
    // #ifdef APP-PLUS
    this.$nextTick(function () {
      plus.navigator.setStatusBarBackground("#ffffff") //设置顶部状态栏颜色
    })
    // #endif
  },
  onReachBottom() {
    // if (this.currentTab == 'equipment') {
    // 	this.$refs.equipment.loadDataNext()
    // }
    // if (this.currentTab == 'workOrder') {
    // 	this.$refs.workOrder.loadDataNext()
    // }
  },
  beforeRouteLeave() {
    this.onShow = false
  },
  beforeDestroy() {
    this.onShow = false
  },
  methods: {

    // setMsgNum(num){
    // 	this.MsgNum=num
    // },
    tabToPath(path, flag, type) {
      if(path=='quality'){
        this.qualityType = type
      }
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
        var str = self.$t('Notice.Login_Invalid')
        self.message = str
        self.$refs.popup.open()
        setTimeout(() => {
          uni.redirectTo({
            url: '/pages/index/index'
          })
        }, 800)
      })
    },

    //获取公司信息
    getEnterPrise() {
      this.$http.get("/Api/FactoryModel/GetEnterprise").then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          if (!result) { //没有建过公司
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
            if (result.length == 0) { //admin账号，并且没有建过工厂
              uni.hideLoading()
              uni.redirectTo({
                url: "/pages/index/index"
              })
            } else if (uni.getStorageSync('defaultSiteId') && result.length > 0) {
              uni.hideLoading()
              let obj = result.find(a => {
                return a.SiteId == uni.getStorageSync('defaultSiteId')
              })
              if (obj) { //之前进过工厂，且这个工厂现在还在
                return
              } else { //之前进过工厂，这个工厂现在不在了
                uni.redirectTo({
                  url: "/pages/index/enterprise4"
                })
              }
            } else if (result.length > 0) { //有大于1个的工厂，进入工厂选择页面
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
    },
    scrollTo(len) {
      uni.pageScrollTo({
        scrollTop: len,
        duration: 0
      })
    },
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
.content-tab {
  /* padding-bottom:env(safe-area-inset-bottom); */
}
.swiperIcon {
  position: absolute;
  height: 4px;
  width: 16px;
  top: 0;
  z-index: 1;
  margin: auto;
  background-color: var(--color-theme1);
  border-radius: 5px;
}

.childPageView {
  position: absolute;
  width: 100%;
  top: 80px;
  display: flex;
  flex-direction: column;
  background-color: #f6f6f8;
}

.childPageViewItem {
  position: relative;
  flex: 1;
  flex-direction: column;
}

.image-out {
  position: fixed;
  z-index: 2;
  width: 100%;
  height: 100vh;
  top: 0;
  background-color: #000000;
}

.image-out uni-image {
  width: 100%;
  height: 100%;
}

.swiperIconContainer0 {
  position: fixed;
  top: 72px;
  z-index: 1;
  right: 16px;
  left: 16px;
  height: 4px;
  overflow: hidden;
}

.swiperIconContainer {
  position: absolute;
  top: 0;
  right: 0;
  height: 4px;
  /* width: 100%; */
  overflow: hidden;
}

*,
.scroll-view-class {
  overflow-anchor: [auto | none];
}
</style>