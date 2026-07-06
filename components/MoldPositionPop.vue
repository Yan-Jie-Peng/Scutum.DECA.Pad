<template>
  <view class="inventory-out" :style="{top:barHeight+'px'}" @click="hidden(0)" v-show="showValueIn" @touchmove.prevent>
    <view class="inventory-container" :style="{top:pageType==1?inventoryTop +'px':inventoryTop+'px'}" @click.stop="clickContainer">
      <!-- 选择 -->
      <template v-if="pageType==1">
        <view class='tabs-container'>
          <view class="tabs-item tabs-item-current">选择位置
            <view class="swiperIcon"></view>
          </view>
        </view>
      </template>

      <!-- 选择 -->
      <view v-if="pageType==1">
        <view class="list-container" :style="{top:listTop +'px',bottom:IsSingle?'10px':'80px'}" @touchmove.stop>
          <view v-if="dataListIn1.length>0||dataListIn2.length>0">
            <view class="list-item" v-for="(item,index) in dataListIn1" :key="index" v-show="!loadingIn">
              <view class="list-code">
                <view style="line-height: 40px;overflow: hidden;white-space: nowrap;text-overflow: ellipsis;padding-right: 30px">
                  {{item.StorageUnitName}}
                </view>
              </view>
              <view class="check-container">
                <view class="check-item" :ischeck="choosedIDList1.indexOf(item1.StorageCellId)>-1?1:-1" v-for="(item1,index1) in item.StorageCell" :key="index1+'-'" v-show="!loadingIn" @click="adduser(item1)">
                  <view class="check-item-in">
                    <view class="check-btn-check">
                      <i v-show="choosedIDList1.indexOf(item1.StorageCellId)>-1" class="hp-icon-Check hp-iconfont"></i>
                      <i v-show="choosedIDList1.indexOf(item1.StorageCellId)==-1" class="hp-icon-check05 hp-iconfont"></i>
                    </view>
                    <view class="check-item-name">{{item1.StorageCellName}}</view>
                  </view>
                </view>
              </view>

            </view>
            <view class="list-item" v-show="!loadingIn">
              <view class="list-code">
                <view style="line-height: 40px;overflow: hidden;white-space: nowrap;text-overflow: ellipsis;padding-right: 30px">
                  存储区
                </view>
              </view>
              <view class="check-container">
                <view class="check-item" :ischeck="choosedIDList2.indexOf(item1.StorageZoneId)>-1?1:-1" v-for="(item1,index1) in dataListIn2" :key="index1+'-'" v-show="!loadingIn" @click="adduser2(item1)">
                  <view class="check-item-in">
                    <view class="check-btn-check">
                      <i v-show="choosedIDList2.indexOf(item1.StorageZoneId)>-1" class="hp-icon-Check hp-iconfont"></i>
                      <i v-show="choosedIDList2.indexOf(item1.StorageZoneId)==-1" class="hp-icon-check05 hp-iconfont"></i>
                    </view>
                    <view class="check-item-name">{{item1.StorageZoneName}}</view>
                  </view>
                </view>
              </view>

            </view>
          </view>
          <view v-else style="text-align: center;color: #999999;padding-top: 20px;" v-show="!loadingIn">{{$t('Message.Product_NoData')}}
          </view>
          <view v-show="loadingIn" style="text-align: center;color: #999999;padding-top: 20px;">{{$t('Message.Product_Loading')}}</view>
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
      choosedList1: [],
      choosedList2: [],
      choosedIDList1: [],
      choosedIDList2: [],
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
      dataListIn1: [],
      dataListIn2: [],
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
  components: {},
  props: {
    loading: {
      type: Boolean,
      default: false
    },
    showValue2: {
      type: Boolean,
      default: false
    },

    choosedDataList1: {
      type: Array,
      default: function () {
        return []
      }
    },
    choosedDataList2: {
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
        this.dataListIn1 = []
        this.dataListIn2 = []
        this.PageCount = 1
        this.PageIndex = 1
        this.loadingIn = true
        this.getData()
        setTimeout(function () {
          self.showValueIn = true
          self.inventoryTop = 160
          self.choosedList1 = JSON.parse(JSON.stringify(self.choosedDataList1))
          let arr1 = []
          self.choosedDataList1.forEach(item => {
            arr1.push(item.StorageCellId)
          })
          self.choosedIDList1 = arr1
          self.choosedList2 = JSON.parse(JSON.stringify(self.choosedDataList2))
          let arr2 = []
          self.choosedDataList2.forEach(item => {
            arr2.push(item.StorageZoneId)
          })
          self.choosedIDList2 = arr2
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
    this.dataListIn1 = []
    this.dataListIn2 = []
    this.PageCount = 1
    this.PageIndex = 1
    this.loadingIn = true

  },
  methods: {

    getData() {
      var doc = this;
      this.listTop = 90 - 32
      Promise.all([this.getStorageZone(), this.getStorageUnit()]).then(([result1, result2]) => {
        let ids1 = result1.map(a => {
          return a.StorageZoneId
        })
        let arrUnit = result2.filter(a => {
          return ids1.indexOf(a.StorageZoneId) == -1
        })
        doc.dataListIn1 = arrUnit
        doc.dataListIn2 = result1
      })

    },
    getStorageUnit() {
      var doc = this;
      return new Promise(resolve => {
        var sortFilter = {};
        sortFilter.SortConditions = [{
          FieldName: 'StorageZoneId',
          Operator: 'ASC'
        }]
        var filter = [];

        sortFilter.FilterConditions = filter;

        let url = '/api/FactoryModel/getStorageUnitList'
        doc.$http
          .post(url, JSON.stringify(sortFilter))
          .then(res => {
            this.loadingIn = false
            if (this.$isApiSuccess(res)) {
              this.choosedList1 = JSON.parse(JSON.stringify(this.choosedDataList1))
              let arr = []
              this.choosedDataList1.forEach(item => {
                arr.push(item.StorageCellId)
              })
              this.choosedIDList1 = arr
              let result = (this.$getApiData(res) || {}).Collection
              resolve(result)
            } else {
              doc.type = 'error';
              doc.message = doc.$errorMsg(doc.$getApiBody(res))
              doc.$refs.popup.open()
            }
          })

      })
    },
    getStorageZone() {
      var doc = this;
      return new Promise(resolve => {
        var sortFilter = {};
        sortFilter.SortConditions = [{
          FieldName: 'StorageZoneId',
          Operator: 'ASC'
        }]
        var filter = [];
        filter.push({
          FieldName: 'HasStorageUnit',
          FieldValues: [false],
          Operator: 'Equals'
        })
        sortFilter.FilterConditions = filter;

        let url = '/Api/FactoryModel/GetStorageZoneList'
        doc.$http
          .post(url, JSON.stringify(sortFilter))
          .then(res => {
            this.loadingIn = false
            if (this.$isApiSuccess(res)) {

              this.choosedList2 = JSON.parse(JSON.stringify(this.choosedDataList2))
              let arr = []
              this.choosedDataList2.forEach(item => {
                arr.push(item.StorageZoneId)
              })
              this.choosedIDList2 = arr
              let result = (this.$getApiData(res) || {}).Collection
              resolve(result)
            } else {
              doc.type = 'error';
              doc.message = doc.$errorMsg(doc.$getApiBody(res))
              doc.$refs.popup.open()
            }
          })

      })
    },
    hidden(n) {
      this.inventoryTop = 600
      let self = this
      setTimeout(function () {
        self.$emit("update:showValue2", false)
      }, 200)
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
      let obj = this.choosedDataList1.find(a => {
        return a.StorageCellId == item.StorageCellId
      })

      if (!this.IsSingle) {
        let index = this.choosedIDList1.indexOf(item.StorageCellId)
        if (index > -1) {
          this.choosedList1.splice(index, 1)
          this.choosedIDList1.splice(index, 1)
        } else {
          this.choosedList1.push(item)
          this.choosedIDList1.push(item.StorageCellId)
        }
      } else {
        this.choosedList1 = [item]
        this.choosedIDList1 = [item.StorageCellId]
        this.sure()
      }

    },
    adduser2(item) {
      let obj = this.choosedDataList2.find(a => {
        return a.StorageZoneId == item.StorageZoneId
      })

      if (!this.IsSingle) {
        let index = this.choosedIDList2.indexOf(item.StorageZoneId)
        if (index > -1) {
          this.choosedList2.splice(index, 1)
          this.choosedIDList2.splice(index, 1)
        } else {
          this.choosedList2.push(item)
          this.choosedIDList2.push(item.StorageZoneId)
        }
      } else {
        this.choosedList2 = [item]
        this.choosedIDList2 = [item.StorageZoneId]
        this.sure2()
      }
    },
    sure() {
      let self = this;
      setTimeout(function () {
        self.$emit("update:showValue2", false)
        self.$emit("chooseDataCell", self.choosedList1)
      }, 200)
    },
    sure2() {
      let self = this;
      setTimeout(function () {
        self.$emit("update:showValue2", false)
        self.$emit("chooseDataZone", self.choosedList2)
      }, 200)
    },
  }
}
</script>

<style scoped>
@import "@/common/css/choosePop1.css";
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
  /* height: 52px; */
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
</style>