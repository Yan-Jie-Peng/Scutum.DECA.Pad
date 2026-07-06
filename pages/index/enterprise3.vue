<template>
  <!-- 继续添加、进入系统 -->
  <view class="enterpris-out" style="top: var(--window-top)">
    <view class="scroll-out" :style="{bottom:$store.state.safeAreaInsets_bottom+10+'px'}">
      <view class="enterpris-container">
        <view class="title">企业信息</view>
        <image class="logo-img" mode="heightFix" :src="EnterpriseInfo.OwnerLogo" v-if="EnterpriseInfo.OwnerLogo"></image>
        <view class="enterpris-text" style="margin-top: 10px;">全称：{{EnterpriseInfo.EnterpriseName}}</view>
        <view class="enterpris-text">简称：{{EnterpriseInfo.EnterpriseShortName}}</view>
        <view class="enterpris-text">标语：{{EnterpriseInfo.EnterpriseSlogan}}</view>
      </view>
      <!-- 创建工厂之前已经有工厂了 -->
      <view class="enterpris-container" style="margin-top:16px;">
        <view class="title">工厂信息</view>
        <view class="enterpris-items" v-for="(item,index) in siteList" :key="index" @click="toHome(item)">
          <view class="enterpris-items-text">{{item.SiteName}}</view>
          <i class="hp-icon-jiantou hp-iconfont"></i>
        </view>
        <button @click="add" class="mybutton2" v-if="UserCode==$store.state.accountCodeAdmin">+</button>
      </view>
    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
    <!-- <button @click="next" class="mybutton" :style="{bottom:$store.state.safeAreaInsets_bottom+20+'px'}">进入系统</button> -->
  </view>
</template>

<script>
export default {
  data() {
    return {
      type: "",
      message: "",
      checkBool: true,
      // logoImg: require("../../common/images/zhusuyun.png"), //zhusuyun logoWhite
      formData: {
        name: "",
        shortName: ""
      },
      UserCode: "",
      EnterpriseInfo: {},
      siteList: []
    }
  },

  mounted() {
    this.UserCode = uni.getStorageSync("UserCode")
    this.getEnterprise()
    this.getSite()
  },
  methods: {
    //获取公司
    getEnterprise() {
      this.$http.get("/Api/FactoryModel/GetEnterprise").then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          let OwnerLogo = result.EnterpriseLogo ? this.$getPathByServerPath(result.EnterpriseLogo) : ""
          result.OwnerLogo = OwnerLogo
          this.EnterpriseInfo = result
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    //获取工厂
    getSite() {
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
            this.siteList = result
          } else {
            uni.hideLoading()
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })
    },
    add() {
      uni.redirectTo({
        url: "/pages/index/enterprise2"
      })
    },
    toHome(item) {
      let obj = {
        SiteId: item.SiteId,
        SiteCode: item.SiteCode,
        SiteName: item.SiteName,
      }
      this.$store.commit('setDefaultSite', obj)
      uni.reLaunch({
        url: '/pages/index/tabPage?first=true'
      });
    }
  }
}
</script>

<style scoped>
@import "@/common/css/enterPrise.css";
.mybutton2 {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  box-sizing: border-box;
  margin-top: 8px;
  width: 100%;
  height: 50px;
  background-color: #fff;
  border-radius: 3px;
  color: #494949;
}
.mybutton2:after {
  border: none;
}
uni-page-head .uni-page-head {
  z-index: 0;
}
</style>