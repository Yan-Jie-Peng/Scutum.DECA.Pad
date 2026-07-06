<template>
  <view class="param-chart-container" v-show="shows">
    <view class="param-chart-out">
      <view class="param-chart">
        <view class="card-chart" style="height: 270px;position: relative;">
          <l-echart ref="chartParam" v-show="dataList.length>0" style="height:100%"></l-echart>
        </view>
        <view v-show="dataList.length==0&&!loading" class="noList" style="position:absolute;left:0;right:0;top:120px;bottom:0;text-align: center;">
          <no-data></no-data>
        </view>
        <view class="chart-date">
          <view :class="date==1?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(1)">10s</view>
          <view :class="date==2?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(2)">30s</view>
          <view :class="date==3?'chart-date-item chart-date-item-current':'chart-date-item'" @click="changeDate(3)">60s</view>
        </view>
      </view>
      <view class="param-chart-close" @click="close_">关闭</view>
    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
  </view>
</template>

<script>
import * as echarts from 'echarts'
export default {
  data() {
    return {
      loading: false,
      type: "",
      message: "",
      shows: false,
      ParamId: "",
      EqId: "",
      StartDateTime: "",
      EndDateTime: "",
      dataList: [],
      date: 1,
      option: {
        animation: false,
        color: ['#3398DB'],
        tooltip: {
          trigger: 'axis',
          axisPointer: { // 坐标轴指示器，坐标轴触发有效
            type: 'shadow' // 默认为直线，可选为：'line' | 'shadow'
          },
          formatter: function (param) {
            return param[0].value
          }
        },
        grid: {
          left: 10,
          right: 10,
          bottom: 10,
          top: 20,
          containLabel: true
        },
        xAxis: [{
          type: 'category',
          data: [],
          axisLabel: {
            show: false
          },
          axisTick: {
            alignWithLabel: true
          }
        }],
        yAxis: [{
          type: 'value',
          splitLine: {
            //分割线配置
            show: true,
            lineStyle: {
              color: "rgba(219,225,255,0.3)",
            },
          },
        }],
        dataZoom: [{
          type: 'inside',
          start: 0,
          end: 100
        },
        {
          start: 0,
          end: 100
        }
        ],
        series: [{
          name: '',
          type: 'line',
          smooth: true,
          symbolSize: 8,
          symbol: 'circle',
          lineStyle: {
            width: 0
          },
          itemStyle: {
            /*设置折线颜色*/
            normal: {
              // color:"#"
              color: 'rgba(58,77,233,0.8)'
            }
          },
          // areaStyle: {
          // 	color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
          // 			offset: 0,
          // 			color: 'rgba(58,77,233,0.3)'
          // 		},
          // 		{
          // 			offset: 1,
          // 			color: 'rgba(58,77,233,0)'
          // 		}
          // 	])
          // },
          data: []
        }]
      }
    }
  },

  props: {

  },
  mounted() { },
  methods: {
    close_() {
      this.shows = false
      this.$emit("close")
    },
    show(ParamId, EqId) {
      this.ParamId = ParamId
      this.EqId = EqId
      this.shows = true
      this.changeDate(1)
    },
    hidden() {
      this.shows = false
    },
    setChart() {
      let arrX = []
      let arrValue = []
      this.dataList.forEach(item => {
        arrX.push(this.$moment(item.timestamp).format("HH:mm:ss"))
        arrValue.push(item.tagvalue)
      })
      let percent = this.dataList.length == 0 ? 100 : (30 / this.dataList.length * 100)
      percent = percent > 100 ? 100 : percent
      let option = this.option
      option.dataZoom = [{
        type: 'inside',
        start: 0,
        end: percent
      },
      {
        start: 0,
        end: percent
      }
      ]
      this.$nextTick(() => {
        option.xAxis[0].data = arrX
        option.series[0].data = arrValue
        this.$refs.chartParam.init(echarts, chart => {
          chart.setOption(option);
        });
      })
    },
    changeDate(n) {
      this.date = n
      if (n == 1) {
        this.StartDateTime = this.$moment().subtract(10, "seconds").format("YYYY-MM-DD HH:mm:ss")
        this.EndDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
      }
      if (n == 2) {
        this.StartDateTime = this.$moment().subtract(30, "seconds").format("YYYY-MM-DD HH:mm:ss")
        this.EndDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
      }
      if (n == 3) {
        this.StartDateTime = this.$moment().subtract(60, "seconds").format("YYYY-MM-DD HH:mm:ss")
        this.EndDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
      }
      this.getData()
    },
    getData() {
      this.loading = true
      this.$http.post("/api/FactoryModel/GetEqParamTimeSeriesData?ParamId=" + this.ParamId + "&EqId=" + this.EqId + "&beginDateTime=" + this.StartDateTime + "&endDateTime=" + this.EndDateTime).then(res => {
        this.loading = false
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          if (result.length > 2000) {
            this.dataList = result.slice(-2000)
          } else {
            this.dataList = result
          }
          if (this.dataList.length > 0) {
            this.setChart()
          }
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    }
  }
}
</script>

<style scoped>
.param-chart-container {
  position: fixed;
  box-sizing: border-box;
  width: 100%;
  bottom: env(safe-area-inset-bottom);
  top: calc(var(--status-bar-height));
  left: 0;
  background-color: rgba(201, 201, 201, 0.8);
  z-index: 10;
}

.param-chart-out {
  position: absolute;
  width: 90%;
  height: 400px;
  margin: auto;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  border-radius: 10px;
}

.param-chart {
  position: relative;
  width: 100%;
  height: 320px;
  margin-bottom: 20px;
  border-bottom: 1px solid #f3f3f3;
  padding-bottom: 14px;
}

.param-chart-close {
  position: absolute;
  width: 100px;
  margin: auto;
  bottom: 14px;
  left: 0;
  right: 0;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: var(--color-theme1);
  border-radius: 5px !important;
  color: #ffffff;
  height: 35px;
  line-height: 35px;
}

.chart-date {
  display: flex;
  width: 100%;
  padding: 0 20px;
  box-sizing: border-box;
  margin-top: 10px;
}

.chart-date-item {
  position: relative;
  width: 100%;
  font-size: 14px;
  line-height: 30px;
  color: #666;
  text-align: center;
}

.chart-date-item-current {
  color: #000;
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 20px;
}

.card-type {
  position: absolute;
  right: 10px;
  top: 0;
}

.card-type .chart-date-item {
  width: 62px;
}

.card-type .chart-date {
  margin-top: 0;
}
</style>