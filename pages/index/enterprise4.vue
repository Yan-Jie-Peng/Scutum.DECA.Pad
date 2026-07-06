<template>
  <!-- 您可以进入以下工厂 -->
  <view class="enterpris-out">
    <view class="scroll-out">
      <view class="enterpris-container enterpris-container1" style="margin-top:calc( var(--status-bar-height))">
        <view class="title" style="margin-bottom: 20px;">您可以进入以下工厂</view>
        <view class="enterpris-items" v-for="(item,index) in siteList" :key="index" @click="toHome(item)">
          <view class="enterpris-items-text">{{item.SiteName}}</view>
          <i class="hp-icon-jiantou hp-iconfont"></i>
        </view>

      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      checkBool: true,
      siteList: []
    }
  },

  mounted() {
    this.getSite()
  },
  methods: {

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
</style>