<template>
  <view>
    <view class="title">
      <i class="scutumfont scutum-line-084"></i>
      <text class="title-text">网络监测</text>
    </view>

    <view class="echart-container">
      <l-echart ref="chart_"></l-echart>
    </view>
    <view class="setting-item">
      <view class="setting-text">SSId：</view>
      <view class="setting-num-container">
        <view class="setting-num-text">{{formData.SSId}}</view>
      </view>
    </view>
    <view class="setting-item">
      <view class="setting-text">IPv4地址：</view>
      <view class="setting-num-container">
        <view class="setting-num-text">{{formData.IPv4}}</view>
      </view>
    </view>
    <view class="setting-item">
      <view class="setting-text">IPv6地址：</view>
      <view class="setting-num-container">
        <view class="setting-num-text">{{formData.IPv6}}</view>
      </view>
    </view>
    <view class="setting-item">
      <view class="setting-text">网络延迟：</view>
      <view class="setting-num-container">
        <view class="setting-num-text">{{time0>-1?time0:""}}ms</view>
      </view>
    </view>
    <view class="setting-item">
      <view class="setting-text">信号强度：</view>
      <view class="setting-num-container">
        <view class="setting-num-text" style="display: flex;width: 100%;max-width: 400px;align-items: center;">
          <view :class="time0>-1&&time0<=50?'dot dot-green':time0>50&&time0<=200?'dot dot-yellow':time0>200?'dot dot-red':'dot' " :dot1="time0>-1"></view>
          <view :class="time0>-1&&time0<=50?'dot dot-green':time0>50&&time0<=200?'dot dot-yellow':time0>200?'dot dot-red':'dot' " :dot1="time0<=500&&time0>-1"></view>
          <view :class="time0>-1&&time0<=50?'dot dot-green':time0>50&&time0<=200?'dot dot-yellow':time0>200?'dot dot-red':'dot' " :dot1="time0<=200&&time0>-1"></view>
          <view :class="time0>-1&&time0<=50?'dot dot-green':time0>50&&time0<=200?'dot dot-yellow':time0>200?'dot dot-red':'dot' " :dot1="time0<=100&&time0>-1"></view>
          <view :class="time0>-1&&time0<=50?'dot dot-green':time0>50&&time0<=200?'dot dot-yellow':time0>200?'dot dot-red':'dot' " :dot1="time0<=50&&time0>-1"></view>
          <view :class="time0>-1&&time0<=50?'dot dot-green':time0>50&&time0<=200?'dot dot-yellow':time0>200?'dot dot-red':'dot' " :dot1="time0<=30&&time0>-1"></view>
          <view style="font-size: 14px;margin-left: 10px;">{{time0>-1&&time0<=50?"良好":time0>50&&time0<=200?"一般":time0>200?"较弱":""}}</view>
        </view>
      </view>
    </view>
    <view class="title">
      <i class="scutumfont scutum-internet"></i>
      <text class="title-text">网络设置</text>
    </view>
    <view class="setting-item">
      <view class="setting-text">IP地址：</view>
      <view class="setting-num-container">
        <input type="number" class="set-num" v-model="numberList1[0]" @input="changeInput1(0)" :focus="isFocused1[0]">
        <input type="number" class="set-num" v-model="numberList1[1]" @input="changeInput1(1)" :focus="isFocused1[1]">
        <input type="number" class="set-num" v-model="numberList1[2]" @input="changeInput1(2)" :focus="isFocused1[2]">
        <input type="number" class="set-num" v-model="numberList1[3]" @input="changeInput1(3)" :focus="isFocused1[3]">
      </view>
    </view>
    <view class="setting-item">
      <view class="setting-text">子网掩码：</view>
      <view class="setting-num-container">
        <input type="number" class="set-num" v-model="numberList2[0]" @input="changeInput2(0)" :focus="isFocused2[0]">
        <input type="number" class="set-num" v-model="numberList2[1]" @input="changeInput2(1)" :focus="isFocused2[1]">
        <input type="number" class="set-num" v-model="numberList2[2]" @input="changeInput2(2)" :focus="isFocused2[2]">
        <input type="number" class="set-num" v-model="numberList2[3]" @input="changeInput2(3)" :focus="isFocused2[3]">
      </view>
    </view>
    <view class="setting-item">
      <view class="setting-text">网关：</view>
      <view class="setting-num-container">
        <input type="number" class="set-num" v-model="numberList3[0]" @input="changeInput3(0)" :focus="isFocused3[0]">
        <input type="number" class="set-num" v-model="numberList3[1]" @input="changeInput3(1)" :focus="isFocused3[1]">
        <input type="number" class="set-num" v-model="numberList3[2]" @input="changeInput3(2)" :focus="isFocused3[2]">
        <input type="number" class="set-num" v-model="numberList3[3]" @input="changeInput3(3)" :focus="isFocused3[3]">
      </view>
    </view>
    <view class="setting-item form-container" style="padding-bottom: 50px !important;">
      <view class="setting-text"></view>
      <view class="setting-num-container">
        <button @click="saveEdit" v-if="!DisabledBtn('SYS.NetWork.Edit')" class="mybutton">{{$t('Notice.Modal_ConfirmText')}}</button>
      </view>
    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
    <uni-popup ref="popupDialog" type="dialog">
      <uni-popup-dialog ref="popupDialog" :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="handleConfirm">
        <view>
          <text>{{ content }}</text>
        </view>
      </uni-popup-dialog>
    </uni-popup>
  </view>
</template>

<script>
import EchartsEl from '@/js_sdk/echarts/echarts-el.vue'
import * as echarts from 'echarts'
let timer_network;
let chart;
let showChartNum = 30 //曲线图显示几个
export default {
  components: {},
  data() {
    return {
      loadingSubmit: false,
      formData: {},
      message: "",
      type: "",
      title: "",
      content: "",
      numberList1: ["", "", "", ""],
      isFocused1: [false, false, false, false],
      numberList2: ["", "", "", ""],
      isFocused2: [false, false, false, false],
      numberList3: ["", "", "", ""],
      isFocused3: [false, false, false, false],
      time0: -1,
      list0: [],
      timesList: [],
      isFirst: true,
      option1: {
        animation: false,
        color: ['#3398DB'],
        tooltip: {
          show: false
        },
        grid: {
          left: 10,
          right: 10,
          bottom: 10,
          top: 10,
          containLabel: true
        },
        xAxis: [{
          type: 'category',
          data: [],
          axisTick: {
            alignWithLabel: true
          },
          axisLabel: {
            show: false,
            formatter: '{value}', //设置单位为百分比
            textStyle: {
              fontSize: 11
            }
          },
        }],
        yAxis: [{
          type: 'value',
          axisLabel: {
            textStyle: {
              fontSize: 11
            }
          },
          splitLine: {
            //分割线配置
            show: true,
            lineStyle: {
              color: "rgba(219,225,255,0.3)",
            },
          },
        }],
        series: [{
          name: '',
          type: 'line',
          // smooth: true,
          symbol: 'none',
          itemStyle: {
            /*设置折线颜色*/
            normal: {
              color: 'rgba(218,71,103,0.3)'
            }
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
              offset: 0,
              color: 'rgba(218,71,103,0.3)'
            },
            {
              offset: 1,
              color: 'rgba(218,71,103,0)'
            }
            ])
          },
          data: []
        }]
      },
    }
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  onReady() {
    uni.setNavigationBarTitle({
      title: this.$t('Bar.NetWork_Title')
    })
  },
  onUnload() {
    if (timer_network) {
      clearTimeout(timer_network)
    }
  },
  beforeDestroy() {
    if (timer_network) {
      clearTimeout(timer_network)
    }
  },
  async mounted() {
    this.$refs.chart_.init(echarts, chart0 => {
      chart = chart0
      chart.setOption(this.option1);
    });
    setTimeout(() => {
      this.getNetWork()
    }, 1000)
    this.getNetWorkInfo()
  },
  methods: {
    changeInput1(n) {
      if (this.numberList1[n].length == 3 & n < 3) {
        this.isFocused1.forEach(a => {
          a = false
        })
        this.isFocused1[0] = false
        this.isFocused1[1] = false
        this.isFocused1[2] = false
        this.isFocused1[3] = false
        this.isFocused1[n + 1] = true
      }
    },
    changeInput2(n) {
      if (this.numberList2[n].length == 3 & n < 3) {
        this.isFocused2.forEach(a => {
          a = false
        })
        this.isFocused2[0] = false
        this.isFocused2[1] = false
        this.isFocused2[2] = false
        this.isFocused2[3] = false
        this.isFocused2[n + 1] = true
      }
    },
    changeInput3(n) {
      if (this.numberList3[n].length == 3 & n < 3) {
        this.isFocused3.forEach(a => {
          a = false
        })
        this.isFocused3[0] = false
        this.isFocused3[1] = false
        this.isFocused3[2] = false
        this.isFocused3[3] = false
        this.isFocused3[n + 1] = true
      }
    },
    saveEdit() {
      for (let i = 0; i < this.numberList1.length; i++) {
        if (!this.numberList1[i]) {
          this.type = "warn"
          this.message = "请填写IP地址"
          this.$refs.popup.open()
          return
        }
      }
      for (let i = 0; i < this.numberList2.length; i++) {
        if (!this.numberList2[i]) {
          this.type = "warn"
          this.message = "请填写子网掩码"
          this.$refs.popup.open()
          return
        }
      }
      // for (let i = 0; i < this.numberList3.length; i++) {
      // 	if (!this.numberList3[i]) {
      // 		this.type = "warn"
      // 		this.message = "请填写网关"
      // 		this.$refs.popup.open()
      // 		return
      // 	}
      // }
      this.$refs.popupDialog.open()
      this.title = this.$t("Notice.Modal_Title")
      this.content = "修改网络将重启服务，请确认"
    },
    handleConfirm() {
      let IPAddress = this.numberList1.join(".")
      let SubNetMask = this.numberList2.join(".")
      let Gateway = this.numberList3.join(".")
      let obj = {
        IPAddress: IPAddress != "..." ? IPAddress : "",
        SubNetMask: SubNetMask != "..." ? SubNetMask : "",
        Gateway: Gateway != "..." ? Gateway : "",
      }
      uni.showLoading({

      })
      if (this.loadingSubmit) {
        return
      }
      this.loadingSubmit = true
      this.$http.post("/api/Server/SaveNetWorkInfo", JSON.stringify(obj)).then(res => {
        uni.hideLoading()
        if (this.$isApiSuccess(res)) {
          let ConfigHttpIP = "http://" + IPAddress + ":" + this.$store.state.defaultPort
          uni.setStorageSync("ConfigHttpIP", ConfigHttpIP);
          uni.setStorageSync("ConfigWebsocketIP", ConfigHttpIP);
          uni.setStorageSync("IsIpConfigHttpIP", -1);
          this.$store.commit('setBaseURL', ConfigHttpIP)
          this.$store.commit('setBaseURLSignalr', ConfigHttpIP)
          this.$store.commit('setHotUpdateUrls', ConfigHttpIP)
          uni.setStorageSync("signalUrl", ConfigHttpIP);

          this.type = "success";
          this.message = "保存成功，请重新登录"
          this.$refs.popup.open()
          setTimeout(() => {
            this.loadingSubmit = false
            this.$store.commit("clearLogin")
            uni.reLaunch({
              url: '/pages/index/index'
            });
          }, 1000)
        } else {
          this.loadingSubmit = false
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      }).catch(e => {
        this.loadingSubmit = false
        this.type = "error";
        this.message = "保存失败"
        this.$refs.popup.open()
        uni.hideLoading()
      })
    },
    getNetWork() {
      let time1 = new Date().getTime()
      uni.request({
        url: this.$store.state.baseURL + '/api/Server/getNow',
        method: "POST",

        header: {
          Authorization: "Bearer " + uni.getStorageSync("token")
        },
        success: (e) => {
          if (e.statusCode == 200) {
            let time2 = new Date().getTime();
            this.timesList.push(time2 - time1)
            this.list0.push(time2 - time1)
            if (this.timesList.length > showChartNum) {
              this.timesList = this.timesList.slice(-showChartNum)
            }
            this.setChart()
            if (timer_network) {
              clearTimeout(timer_network)
            }
            let duration = time2 > 2000 ? 2000 : 2000 - time2
            timer_network = setTimeout(() => {
              this.getNetWork()
            }, duration)
          } else {
            this.type = "error"
            this.message = "网络连接失败"
            this.$refs.popup.open()
          }

        },
        fail() {
          this.type = "error"
          this.message = "网络连接失败"
          this.$refs.popup.open()
        }
      })

    },
    getNetWorkInfo() {
      this.$http.post("/api/Server/GetNetWorkInfo").then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res) != null ? this.$getApiData(res) : {}
          this.formData = result
          if (result.IPAddress) { //IP地址
            let IPAddressList = result.IPAddress.split(".")
            if (IPAddressList[0]) {
              this.numberList1[0] = IPAddressList[0]
            }
            if (IPAddressList[1]) {
              this.numberList1[1] = IPAddressList[1]
            }
            if (IPAddressList[2]) {
              this.numberList1[2] = IPAddressList[2]
            }
            if (IPAddressList[3]) {
              this.numberList1[3] = IPAddressList[3]
            }
          }
          if (result.SubNetMask) { //子网掩码
            let SubNetMaskList = result.SubNetMask.split(".")
            if (SubNetMaskList[0]) {
              this.numberList2[0] = SubNetMaskList[0]
            }
            if (SubNetMaskList[1]) {
              this.numberList2[1] = SubNetMaskList[1]
            }
            if (SubNetMaskList[2]) {
              this.numberList2[2] = SubNetMaskList[2]
            }
            if (SubNetMaskList[3]) {
              this.numberList2[3] = SubNetMaskList[3]
            }
          }
          if (result.Gateway) { //网关
            let GatewayList = result.Gateway.split(".")
            if (GatewayList[0]) {
              this.numberList3[0] = GatewayList[0]
            }
            if (GatewayList[1]) {
              this.numberList3[1] = GatewayList[1]
            }
            if (GatewayList[2]) {
              this.numberList3[2] = GatewayList[2]
            }
            if (GatewayList[3]) {
              this.numberList3[3] = GatewayList[3]
            }
          }
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    setChart() {
      let arrX = []
      let arrY = []
      // let nums=[]
      for (let index = 0; index < showChartNum; index++) {

        arrX.push(index)
        let num = this.timesList.length - (showChartNum - index)
        arrY.push(this.timesList[num] ? this.timesList[num] : 0)
        // if(this.timesList[num]){
        // nums.push(this.timesList[num])
        // }
      }
      this.time0 = this.timesList[this.timesList.length - 1]
      this.option1.xAxis[0].data = arrX
      this.option1.series[0].data = arrY
      // this.$refs.chart_.init(echarts, chart => {
      // 	chart.setOption(this.option1);
      // });
      chart.setOption(this.option1);
    }
  }
}
</script>

<style scoped>
.title {
  display: flex;
  align-items: center;
  font-size: 16px;
  padding-left: 10px;
  padding-top: 10px;
  margin-bottom: 10px;
}

.title-text {
  font-weight: bold;
}

.title .scutumfont {
  font-size: 19px;
  margin-right: 5px;
  color: #555555;
}

.setting-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px;
  margin-bottom: 12px;
}

.setting-text {
  position: relative;
  font-size: 14px;
  width: 80px;
  font-weight: bold;
}

.setting-num-container {
  position: relative;
  display: flex;
  width: calc(100% - 80px);
  justify-content: space-between;
}

.set-num {
  margin: 0 4px;
  height: 30px;
  line-height: 30px;
}

.set-num >>> .uni-input-input {
  border: 1px solid #333;
  box-sizing: border-box;
  padding: 0 2px;
  height: 30px;
  line-height: 30px;
  text-align: center;
  font-size: 14px;
}

.setting-num-text {
  font-size: 14px;
}

.mybutton {
  margin: 0 4px;
  width: 100%;
  margin-top: 5px;
}

.echart-container {
  position: relative;
  height: 200px;
  margin-bottom: 10px;
}

.dot {
  margin: 0 2px;
  height: 10px;
  border: 1px solid #333;
  width: 18px;
  box-sizing: border-box;
}

.dot-green[dot1] {
  background-color: var(--color-green);
  border: none;
}

.dot-yellow[dot1] {
  background-color: #d3b521;
  border: none;
}

.dot-red[dot1] {
  background-color: #ba0505;
  border: none;
}
</style>