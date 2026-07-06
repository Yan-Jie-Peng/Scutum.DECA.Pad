<template>
  <view class="container">
    <view class="item-container">
      <view class="item1">CId</view>
      <view class="item2">{{formData.CustomerId}}</view>
    </view>
    <view class="item-container">
      <view class="item1">CPUId</view>
      <view class="item2">{{formData.CpuId}}</view>
    </view>
    <view class="item-container">
      <view class="item1">产品</view>
      <view class="item2">
        <span>{{formData.ProductName}}</span>
        <span style="margin: 0 3px;">/</span>
        <!-- //0 None;1 ESS ;2 STD; 3 Pro -->
        <span>{{formData.ProductEditionName}}</span>
        <span class="scutumfont scutum-shengji1" style="color:var(--color-theme1);font-size: 18px;margin-left: 15px;" @click="toUpdate"></span>
      </view>
    </view>
    <view class="item-container">
      <view class="item1">版本</view>
      <view class="item2">{{strVersion}}</view>
    </view>
    <view class="item-container">
      <view class="item1">限制机台</view>
      <view class="item2">{{formData.LimitedNumberOfMachines!=-1?formData.LimitedNumberOfMachines:"无限制"}}</view>
    </view>
    <view class="item-container">
      <view class="item1">限制客户端</view>
      <view class="item2">{{formData.LimitedNumberOfClients!=-1?formData.LimitedNumberOfClients:"无限制"}}</view>
    </view>
    <view class="item-container">
      <view class="item1">限制用户</view>
      <view class="item2">{{formData.LimitedNumberOfUsers!=-1?formData.LimitedNumberOfUsers:"无限制"}}</view>
    </view>
    <view class="item-container">
      <view class="item1">限制存储容量</view>
      <view class="item2">{{formData.LimitedAnnualDataVolume!=-1?formData.LimitedAnnualDataVolume:"无限制"}}</view>
    </view>
    <view class="item-container">
      <view class="item1">限制网络带宽</view>
      <view class="item2">{{formData.LimitedNetworkBandwidth!=-1?formData.LimitedNetworkBandwidth:"无限制"}}</view>
    </view>
    <view class="item-container">
      <view class="item1">签发日期</view>
      <view class="item2">{{$moment(formData.IssueDate).format("YYYY/MM/DD")}}</view>
    </view>
    <view class="item-container">
      <view class="item1">授权截止日期</view>
      <view class="item2">{{$moment(formData.ExpirationDate).format("YYYY/MM/DD")}}</view>
    </view>
    <uni-popup ref="popupDialog" type="dialog">
      <uni-popup-dialog ref="popupDialog" title="提示" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="handleConfirm">
        <view>
          <text>确定升级系统吗？</text>
        </view>
      </uni-popup-dialog>
    </uni-popup>
  </view>
</template>

<script>
export default {
  data() {
    return {
      formData: {},
      strVersion: "-"
    }
  },
  onReady() {
    uni.setNavigationBarTitle({
      title: "关于系统"
    })
  },
  mounted() {
    this.getLienceInfo()
    // 获取manifest.json文件里的版本号.
    //#ifdef APP-PLUS
    plus.runtime.getProperty(plus.runtime.appid, (wgtinfo) => { //当前版本号。等于manifest.json里面的版本号
      this.strVersion = wgtinfo.version

    })
    // #endif
  },
  methods: {
    getLienceInfo() {
      return new Promise(resolve => {
        this.$http.post("/api/Server/GetLicenseInfo").then(res => {
          if (this.$isApiSuccess(res)) {
            let result = this.$getApiData(res)
            this.formData = result
            resolve()
          } else {
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })
      })
    },
    toUpdate() {
      this.$refs.popupDialog.open()
    },
    handleConfirm() {

    }
  }
}
</script>

<style scoped>
.container {
  padding: 0 0 30px 0;
  font-size: 14px;
  line-height: 25px;
  box-sizing: border-box;
}

.item-container {
  position: relative;
  width: calc(100% - 30px);
  margin: auto;
  display: flex;
  font-size: 14px;
  margin-top: 10px;
}

.item1 {
  position: relative;
  width: 50%;
}

.item2 {
  position: relative;
  width: 50%;
}
</style>