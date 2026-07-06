<template>
  <view class="inventory-out" :style="{top:barHeight+'px'}" @click="hidden(0)" v-show="showValueIn" @touchmove.prevent>
    <view class="inventory-container" :style="{top:pageType==1?inventoryTop +'px':inventoryTop+'px'}" @click.stop="clickContainer">
      <!-- 选择产品 -->
      <template v-if="pageType==1">
        <!-- <view style="position: absolute;left:18px;top:10px;font-size: 13px;color: #999;z-index: 1;" @click="hidden(0)">关闭</view> -->
        <!-- <view style="position: absolute;right:18px;top:10px;font-size: 13px;color: #DC3040;z-index: 1;" @click="addProduct">{{$t('Message.Product_AddNewProduct')}}</view> -->
        <view class='tabs-container'>
          <view class="tabs-item tabs-item-current">选择订单
            <view class="swiperIcon"></view>
          </view>
        </view>
      </template>

      <!-- 选择产品 -->
      <view v-if="pageType==1">
        <view class="search-input-container" v-if="!hasList">
          <view class="search-input">
            <input placeholder="产品" v-model="searchRoleInputIn" @focus="showClear=true" />
          </view>
          <text class="search-btn" @click='searchRole'>搜索</text>
          <i class="hp-iconfont hp-icon-fork input-clear" v-show="showClear&&searchRoleInputIn.length>0" @click="searchRoleInputIn='';"></i>
        </view>
        <view class="list-container" :style="{top:listTop +'px',bottom:IsSingle?'10px':'80px'}" @touchmove.stop>
          <view v-if="InventoryListIn.length>0">
            <view class="list-item" v-for="(item,index) in sortInventory(InventoryListIn)" :key="index" v-show="!loadingIn" @click="adduser(item)">
              <view class="list-code" style="display: flex;flex-wrap: wrap;">

                <view style="width: 50%;display: flex;align-items: center;"> <text class="text1">订单号：</text> <text class="text0">{{item.MfgOrderNo}}</text></view>
                <view style="width: 50%;display: flex;align-items: center;"><text class="text1">订单日期：</text> <text class="text0">{{$moment(item.MfgOrderDate).format("YYYY-MM-DD")}}</text></view>

                <view style="width: 50%;display: flex;align-items: center;">
                  <text class="text1">工序：</text> <text class="text0">{{item.OperationName}}</text>
                </view>
                <view style="width: 50%;display: flex;align-items: center;">
                  <text class="text1">数量：</text> <text class="text0">{{item.UnscheduledQty}}</text>
                </view>
                <view style="width: 100%;display: flex;align-items: center;">
                  <text class="text1">产品：</text> <text class="text0">{{item.ProductName}}</text>
                </view>
                <view style="width: 100%;display: flex;align-items: center;">
                  <text class="text1">规格：</text> <text class="text0">{{item.ProductModelNo}}</text>
                </view>
              </view>
              <!-- <view :class="choosedIDList.indexOf(item.MfgOrderId)>-1?'list-btn ':'list-btn list-btn-no'" @click="adduser(item)">选择</view> -->
              <view class="list-btn-check">
                <i v-show="choosedIDList.indexOf(item.MfgOrderId+'-'+item.ProductId+'-'+item.OperationId)>-1" class="hp-icon-xuanze_xuanzhong hp-iconfont"></i>
                <i v-show="choosedIDList.indexOf(item.MfgOrderId+'-'+item.ProductId+'-'+item.OperationId)==-1" class="hp-icon-xuanze hp-iconfont"></i>
              </view>
            </view>
          </view>
          <view v-else style="text-align: center;color: #999999;padding-top: 20px;" v-show="!loadingIn">
            {{$t('Message.Product_NoData')}}
          </view>
          <view v-show="loadingIn" style="text-align: center;color: #999999;padding-top: 20px;">
            {{$t('Message.Product_Loading')}}
          </view>
        </view>

        <view class="button-out" :style="{paddingBottom:0}" v-if="!IsSingle">
          <button @click="sure" class="mybutton" v-show="!loadingIn">{{$t('Message.Operator_Confirm')}}</button>
        </view>
      </view>

    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message" :duration="3000"></uni-popup-message>
    </uni-popup>
  </view>
</template>

<script>
import xsInput from "@/components/xsInput.vue"
import moment from '@/common/js/moment.js';
let timer;
export default {
  data() {
    return {
      PageSize: 20, //一页加载20条
      PageIndex: 1,
      PageCount: 1, //总页数
      searchData: {

      },
      canEdit: true,
      loadingIn: false,
      formData: {},
      pageType: 1, //1 显示产品列表选择页，2 显示添加页
      choosedList: [],
      choosedIDList: [],
      showValueIn: false,
      first: true,
      dataList: [],
      searchInputIn: '',
      searchRoleInputIn: '',
      role: '',
      user: '',
      type: "",
      message: "",
      listTop: 90,
      inventoryTop: 600,
      barHeight: 0,
      showClear: false,
      InventoryListIn: [],
      UnitList: [],
      UnitRange: [],
      InventoryClass: []
    }
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  components: {
    xsInput,
  },
  props: {
    loading: {
      type: Boolean,
      default: false
    },
    showValue2: {
      type: Boolean,
      default: false
    },

    choosedDataList: {
      type: Array,
      default: function () {
        return []
      }
    },
    listData: { //用父组件传进来的产品列表
      type: Array,
      default: function () {
        return []
      }
    },
    hasList: { //true的时候，组件内部不调用产品接口，用父组件传进来的产品列表
      type: Boolean,
      default: false
    },
    IsSingle: { //是否是单选，默认多选
      type: Boolean,
      default: false
    },
  },
  watch: {
    showValue2(newv) {
      this.searchRoleInputIn = ""
      let self = this
      if (newv) {
        this.InventoryListIn = []
        this.PageCount = 1
        this.PageIndex = 1
        this.loadingIn = true
        this.getData()
        setTimeout(function () {
          self.showValueIn = true
          self.inventoryTop = 160
          self.choosedList = JSON.parse(JSON.stringify(self.choosedDataList))
          let arr = []
          self.choosedDataList.forEach(item => {
            arr.push(item.MfgOrderId + "-" + item.ProductId + "-" + item.OperationId)
          })
          self.choosedIDList = arr
        }, 100)
        this.first = true
      } else {
        self.showValueIn = false
        this.inventoryTop = 600
      }
    },
  },
  mounted() {
    // #ifdef H5
    this.barHeight = this.$store.state.sysCustomBar
    // #endif
    this.InventoryListIn = []
    this.PageCount = 1
    this.PageIndex = 1
    this.loadingIn = true
    this.listTop = !this.hasList ? 90 : 90 - 32
  },
  methods: {
    getProp(item) {
      if (item.InventoryPropItem && item.InventoryPropItem.length > 0) {
        let arr = item.InventoryPropItem.map(a => {
          return a.InventoryPropName + '：' + a.InventoryPropValue
        })
        return arr.join('，')
      } else {
        return "-"
      }
    },
    sortInventory(list) {
      let arr = JSON.parse(JSON.stringify(this.InventoryListIn))
      let arr0 = []
      arr.forEach(a => {
        arr0.push(a.MfgOrderId + "-" + a.ProductId + "-" + a.OperationId)
      })
      list.forEach(a => {
        if (arr0.indexOf(a.MfgOrderId + "-" + a.ProductId + "-" + a.OperationId) == -1) {
          arr.push(a)
        }
      })
      return arr
    },
    searchRole() {
      let self = this
      self.InventoryListIn = []
      self.PageCount = 1
      self.PageIndex = 1
      this.loadingIn = true
      self.getData()

    },
    getData() {
      var doc = this;
      this.listTop = !this.hasList ? 90 : 90 - 32
      return new Promise(resolve => {
        if (this.hasList) {
          this.loadingIn = false
          this.choosedList = JSON.parse(JSON.stringify(this.choosedDataList))
          let arr = []
          this.choosedDataList.forEach(item => {
            arr.push(item.MfgOrderId + "-" + item.ProductId + "-" + item.OperationId)
          })
          this.choosedIDList = arr
          doc.InventoryListIn = this.listData;
          resolve()
        } else {
          var sortFilter = {};
          sortFilter.SortConditions = [{
            FieldName: 'MfgOrderId',
            Operator: 'ASC'
          }]
          var filter = [];
          if (this.searchRoleInputIn) {
            filter.push({
              FieldName: 'ProductName',
              FieldValues: [this.searchRoleInputIn],
              Operator: 'Contains'
            })
          }
          sortFilter.FilterConditions = filter;
          let url = "/api/Aps/GetUnscheduledMfgOrder"
          doc.$http
            .post(url, JSON.stringify(sortFilter))
            .then(res => {
              this.loadingIn = false
              if (this.$isApiSuccess(res)) {
                this.choosedList = JSON.parse(JSON.stringify(this.choosedDataList))
                let arr0 = []
                this.choosedDataList.forEach(item => {
                  arr0.push(item.MfgOrderId + "-" + item.ProductId + "-" + item
                    .OperationId)
                })
                this.choosedIDList = arr0
                let result = this.$getApiData(res)
                let arr = []
                result.forEach(item1 => {
                  item1.WorkOrderUnscheduledList = item1.WorkOrderUnscheduledList
                    .filter(a => {
                      return a.UnscheduledQty > 0
                    })
                  item1.WorkOrderUnscheduledList.forEach(item2 => {
                    let obj = {
                      MfgOrderId: item1.MfgOrderId,
                      MfgOrderDate: item1.MfgOrderDate,
                      MfgOrderNo: item1.MfgOrderNo,
                      MfgOrderTypeName: item1.MfgOrderTypeName,
                      RoutingId: item1.RoutingId,
                      StartDateTime: item1.StartDateTime,
                      EndDateTime: item1.EndDateTime,
                      MfgOrderDate: item1.MfgOrderDate,
                      MfgOrderStatus: item1.MfgOrderStatus,
                      ProductId: item2.ProductId,
                      ProductName: item2.ProductName,
                      ProductCode: item2.ProductCode,
                      ProductId: item2.ProductId,
                      OperationId: item2.OperationId,
                      OperationName: item2.OperationName,
                      OperationSn: item2.OperationSn,
                      ProductModelNo: item2.ProductModelNo,
                      UnscheduledQty: item2.UnscheduledQty
                    }
                    arr.push(obj)
                  })
                })
                this.InventoryListIn = arr
                resolve()
              } else {
                doc.type = 'error';
                doc.message = doc.$errorMsg(doc.$getApiBody(res))
                doc.$refs.popup.open()
              }
            })
        }

      })

    },
    hidden(n) {
      this.inventoryTop = 600
      let self = this
      setTimeout(function () {
        self.$emit("update:showValue2", false)
      }, 200)
      // if (n == 1) {
      // 	this.$emit("addnoeqp", this.inventoryList, this.inventoryListId)
      // }
    },
    addrole(item, item1) {
      let self = this;
      setTimeout(function () {
        self.$emit("update:showValue2", false)
        self.$emit("addrole", item, item1)
      }, 200)
    },
    search() {
      let self = this
      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(function () {
        self.searchList()
      }, 800)

    },
    clickContainer() { },
    adduser(item) {
      let obj = this.choosedDataList.find(a => {
        return a.MfgOrderId == item.MfgOrderId && a.OperationId == item.OperationId && a.ProductId ==
          item.ProductId
      })
      if (obj && obj.fixed) { //不能取消的选择
        return
      }
      if (!this.IsSingle) {
        let index = this.choosedIDList.indexOf(item.MfgOrderId + "-" + item.ProductId + "-" + item.OperationId)
        if (index > -1) {
          this.choosedList.splice(index, 1)
          this.choosedIDList.splice(index, 1)
        } else {
          this.choosedList.push(item)
          this.choosedIDList.push(item.MfgOrderId + "-" + item.ProductId + "-" + item.OperationId)
        }
      } else {
        this.choosedList = [item]
        this.choosedIDList = [item.MfgOrderId + "-" + item.ProductId + "-" + item.OperationId]
        this.sure()
      }

    },
    sure() {
      let self = this;
      setTimeout(function () {
        self.$emit("update:showValue2", false)
        self.$emit("chooseData", self.choosedList)
      }, 200)
    },
  }
}
</script>

<style scoped>
.inventory-out {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: rgba(0, 0, 0, 0.4);
  z-index: 10;
}

.tabs-container {
  position: relative;
  width: 85%;
  height: 40px;
  margin: auto;
  display: flex;
  background-color: #ffffff;
  margin-bottom: 10px;
  /* box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.1), -1px -1px 5px rgba(0, 0, 0, 0.1); */
}

.tabs-item {
  width: 100%;
  height: 100%;
  text-align: center;
  line-height: 40px;
  color: #333333;
  font-size: 14px;
}

.tabs-item-current {
  /* background-color: #4cabce; */
  color: #000000;
  font-weight: bold;
  font-size: 16px;
}

.swiperIcon {
  height: 4px;
  width: 16px;
  z-index: 1;
  margin: auto;
  background-color: #dc3040;
  border-radius: 2px;
}

.inventory-container {
  position: absolute;
  width: 100%;
  bottom: 0;
  background-color: #ffffff;
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  transition: all ease-out 0.3s;
}

.title {
  position: relative;
  width: 100%;
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  color: #000000;
  height: 55px;
  line-height: 55px;
}

.finish {
  position: absolute;
  color: #007aff;
  right: 16px;
  line-height: 30px;
  height: 30px;
  top: 0;
  font-size: 13px;
  font-weight: normal;
}

.search-input-container {
  position: relative;
  height: 32px;
  margin-top: 10px;
  width: calc(100% - 32px);
  margin: auto;
  background-color: #efedf1;
  border-radius: 4px;
}

.search-input {
  position: absolute;
  height: 100%;
  line-height: 32px;
  left: 16px;
  right: 72px;
  top: 0;
}

.search-input uni-input {
  height: 32px;
  line-height: 32px;
}

.search-input >>> .uni-input-input,
.search-input >>> .uni-input-placeholder {
  font-size: 13px !important;
}

.search-btn {
  position: absolute;
  display: block;
  right: 0px;
  top: 3px;
  height: 26px;
  line-height: 26px;
  font-size: 14px;
  color: #dc3040;
  width: 50px;
  text-align: center;
  border-radius: 4px;
  font-weight: bold;
}

.search-btn:before {
  position: absolute;
  content: "";
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 1px;
  background-color: #bababa;
}

/* .ims-icon-sousuo {
		line-height: 32px;
		margin-right: 15px;
		color: #999999;
		float: right;
	} */
.input-clear {
  position: relative;
  float: right;
  margin-right: 54px;
  color: #dadada;
  font-size: 14px;
  line-height: 32px;
}

.input-sousuo {
  position: relative;
  float: right;
  color: #999999;
  font-size: 16px;
  line-height: 32px;
  margin-right: 15px;
}

.input-placeholder {
  color: #999;
  font-size: 14px;
}

.num-text {
  position: relative;
  color: #999999;
  font-size: 13px;
  padding-left: 10px;
  margin-top: 10px;
}

.list-container {
  position: absolute;
  bottom: 80px;
  width: 100%;
  left: 0;
  overflow: auto;
}

.list-item {
  position: relative;
  margin-bottom: 10px;
  padding-right: 40px;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: calc(100% - 32px);
  margin: auto;
  border-bottom: 1px solid #e9e8e8;
  padding: 6px 0;
}

.list-code {
  font-size: 14px;
  font-weight: bold;
  color: #333333;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.list-name {
  font-size: 10px;
  color: #666666;
}

/* .list-btn {
		position: absolute;
		right: 0px;
		top: 6px;
		height: 24px;
		width: 60px;
		line-height: 24px;
		font-size: 12px;
		text-align: center;
		background-color: #DC3040;
		border-radius: 4px;
		color: #FFFFFF;
		font-weight: bold;
	} */

.list-btn-no {
  background-color: #f1f1f1;
  color: #333333;
}

.list-btn-check {
  position: absolute;
  right: 0px;
  top: 0px;
  height: 100%;
  line-height: 52px;
  text-align: center;
}

.list-btn-check .hp-icon-xuanze {
  color: #9494a0;
  font-size: 20px;
}

.list-btn-check .hp-icon-xuanze_xuanzhong {
  color: #dc3040;
  font-size: 20px;
}

.inventorys-select {
  position: relative;
  overflow: auto;
  margin-top: 10px;
  margin-bottom: 10px;
  clear: both;
}

.inventorys {
  color: #007aff;
  font-size: 12px;
  padding: 4px 14px;
  border-radius: 10px;
  background-color: rgba(0, 122, 255, 0.2);
  float: left;
  margin-left: 10px;
  margin-bottom: 4px;
}

.button-out {
  position: fixed;
  width: 100%;
  bottom: 0;
  background-color: #ffffff;
}

.mybutton {
  margin: 20px 16px 20px 16px;
  font-size: 14px;
  background: #dc3040;
  border-radius: 20px;
  color: #ffffff;
  height: 40px;
  line-height: 40px;
}

.mybutton:after {
  border: none;
}

.item-content {
  padding: 5px;
  background-color: #ffffff;
  width: 100%;
  box-sizing: border-box;
}

.item-content-title {
  font-size: 14px;
  color: #333333;
  padding-left: 12px;
  padding-top: 8px;
}

.red-required {
  color: red;
}

.text1 {
  display: inline-block;
}

.text0 {
  font-weight: normal;
  width: calc(100% - 75px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
}
</style>