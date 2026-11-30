<template>
  <view class="inventory-out" :style="{top:barHeight+'px'}" @click="hidden(0)" v-show="showValueIn" @touchmove.prevent>
    <view class="inventory-container" :style="{top:pageType==1?inventoryTop +'px':inventoryTop+'px'}" @click.stop="clickContainer">
      <!-- 选择产品 -->
      <template v-if="pageType==1">
        <view class='tabs-container'>
          <view class="tabs-item tabs-item-current">选择设备
            <view class="swiperIcon"></view>
          </view>
        </view>
      </template>

      <!-- 选择 -->
      <view v-if="pageType==1">
        <view class="handle-container" style="margin-top:0">
          <view class="input-container" style="width:calc(100% - 30px)">
            <i class="scutum-saoma scutumfont icon0" @click='toScan'></i>
            <text class="line0">|</text>
            <input type="text" class="input1" placeholder="请输入设备编码" v-model="searchRoleInputIn" confirm-type="search" @confirm="searchRole" @keyup.enter="searchRole">
          </view>
          <i class="scutum-chaxuntiaojiankuang scutumfont icon2" @click="searchRole"></i>
        </view>
        <!-- 	<view class="search-input-container">
					<view class="search-input">
						<input placeholder="用户名" v-model="searchRoleInputIn" @focus="showClear=true" />
					</view>
					<text class="search-btn" @click='searchRole'>搜索</text>
					<i class="hp-iconfont hp-icon-fork input-clear" v-show="showClear&&searchRoleInputIn.length>0" @click="searchRoleInputIn='';"></i>
				</view> -->
        <view class="list-container" :style="{top:listTop +'px',bottom:IsSingle?'10px':'80px'}" @touchmove.stop>
          <view v-if="dataListIn.length>0">
            <view class="check-container">
              <view class="check-item" :ischeck="choosedIDList.indexOf(item.EqId)>-1?1:-1" v-for="(item,index) in sortInventory(dataListIn)" :key="index" v-show="!loadingIn" @click="adduser(item)">
                <view class="check-item-in">
                  <view class="check-btn-check">
                    <i v-show="choosedIDList.indexOf(item.EqId)>-1" class="hp-icon-Check hp-iconfont"></i>
                    <i v-show="choosedIDList.indexOf(item.EqId)==-1" class="hp-icon-check05 hp-iconfont"></i>
                  </view>
                  <view class="check-item-name">{{item.EqName}}</view>
                </view>
              </view>
            </view>
            <view style="font-size: 13px;color: #666;text-align: center;line-height: 30px;" v-if="PageIndex<PageCount" @click="getNext">查看更多</view>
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
      PageSize: 100, //一页加载100条（与用户选择弹框一致）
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
      listTop: 80,
      inventoryTop: 600,
      barHeight: 0,
      showClear: false,
      dataListIn: [],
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

    choosedEquipmentList: {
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

    IsSingle: { //是否是单选，默认多选
      type: Boolean,
      default: false
    },
    WorkCenterId: {},
    EqClassId: {
      type: [Number, String],
      default: ''
    },
    /** 按设备部门过滤（与 Web EqSelect DeptId 一致） */
    DeptId: {
      type: [Number, String],
      default: ''
    }
  },
  watch: {
    showValue2(newv) {
      this.searchRoleInputIn = ""
      let self = this
      if (newv) {
        this.dataListIn = []
        this.PageCount = 1
        this.PageIndex = 1
        this.loadingIn = true
        this.getUser()
        setTimeout(function () {
          self.showValueIn = true
          self.inventoryTop = 160
          self.choosedList = JSON.parse(JSON.stringify(self.choosedEquipmentList))
          let arr = []
          self.choosedEquipmentList.forEach(item => {
            arr.push(item.EqId)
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
    this.dataListIn = []
    this.PageCount = 1
    this.PageIndex = 1
    this.loadingIn = true
    // this.getUser();
    this.listTop = 90

  },
  methods: {
    sortInventory(list) {
      let arr = JSON.parse(JSON.stringify(this.dataListIn))
      let arr0 = []
      arr.forEach(a => {
        arr0.push(a.EqId)
      })
      list.forEach(a => {
        if (arr0.indexOf(a.EqId) == -1) {
          arr.push(a)
        }
      })
      return arr
    },
    toScan() {

      let doc = this
      // 允许从相机和相册扫码
      uni.hideLoading();
      this.loadingData = false
      uni.scanCode({
        success: function (res) {
          console.log('条码类型：' + res.scanType);
          console.log('条码内容：' + res.result);
          doc.searchRoleInputIn = res.result
          doc.searchRole();

        }
      });
    },
    searchRole() {
      let self = this
      self.dataListIn = []
      self.PageCount = 1
      self.PageIndex = 1
      this.loadingIn = true
      self.getUser()

    },
    getNext() {
      this.PageIndex = this.PageIndex + 1
      this.getUser()
    },
    getUser() {
      var doc = this;
      return new Promise(resolve => {

        var sortFilter = {};
        sortFilter.SortConditions = [{
          FieldName: 'EqCode',
          Operator: 'ASC'
        }]
        var filter = [

        ];
        filter.push({
          FieldName: 'IsEnable',
          FieldValues: [true],
          Operator: 'Equals'
        })
        if (this.EqClassId) {
          filter.push({
            FieldName: 'EqClassId',
            FieldValues: [this.EqClassId],
            Operator: 'Equals'
          })
        }
        if (this.DeptId) {
          filter.push({
            FieldName: 'DeptId',
            FieldValues: [this.DeptId],
            Operator: 'Equals'
          })
        }
        if (this.searchRoleInputIn) {
          filter.push({
            FieldName: 'EqCode',
            FieldValues: [this.searchRoleInputIn],
            Operator: 'Contains'
          })
        }
        // if(this.WorkCenterId){
        // 	filter.push({
        // 		FieldName: 'PhysicalModelType',
        // 		FieldValues: [1002],
        // 		Operator: 'Equals'
        // 	})
        // 	filter.push({
        // 		FieldName: 'PhysicalModelId',
        // 		FieldValues: [this.WorkCenterId],
        // 		Operator: 'Equals'
        // 	})
        // }
        sortFilter.FilterConditions = filter;
        sortFilter.PageCondition = {
          PageSize: this.PageSize,
          PageIndex: this.PageIndex
        }
        let url = '/api/FactoryModel/getEqList'
        doc.$http
          .post(url, JSON.stringify(sortFilter))
          .then(res => {
            this.loadingIn = false
            if (this.$isApiSuccess(res)) {
              const apiData = this.$getApiData(res) || {}
              const total = apiData.TotalCount != null ? Number(apiData.TotalCount) : 0
              const pageSize = this.PageSize || 20
              this.PageCount = apiData.PageCount != null
                ? Number(apiData.PageCount)
                : (total > 0 ? Math.ceil(total / pageSize) : 1)
              this.PageIndex = apiData.PageNumber != null ? Number(apiData.PageNumber) : this.PageIndex
              this.choosedList = JSON.parse(JSON.stringify(this.choosedEquipmentList))
              let arr = []
              this.choosedEquipmentList.forEach(item => {
                arr.push(item.EqId)
              })
              this.choosedIDList = arr
              let result = apiData.Collection || []
              doc.dataListIn = doc.dataListIn.concat(result)

              resolve()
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
      let obj = this.choosedEquipmentList.find(a => {
        return a.EqId == item.EqId
      })
      if (obj && obj.fixed) { //不能取消的选择
        return
      }
      if (!this.IsSingle) {
        let index = this.choosedIDList.indexOf(item.EqId)
        if (index > -1) {
          this.choosedList.splice(index, 1)
          this.choosedIDList.splice(index, 1)
        } else {
          this.choosedList.push(item)
          this.choosedIDList.push(item.EqId)
        }
      } else {
        this.choosedList = [item]
        this.choosedIDList = [item.EqId]
        this.sure()
      }

    },
    sure() {
      let self = this;
      setTimeout(function () {
        self.$emit("update:showValue2", false)
        self.$emit("chooseEquipment", self.choosedList)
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
  color: var(--color-theme1);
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
  font-size: 13px;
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
  height: 40px;
  border-bottom: 1px solid #e9e8e8;
}

.list-code {
  font-size: 14px;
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
  line-height: 40px;
  text-align: center;
}

.list-btn-check .hp-icon-xuanze {
  color: #9494a0;
  font-size: 20px;
}

.list-btn-check .hp-icon-xuanze_xuanzhong {
  color: var(--color-theme1);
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
  background: var(--color-theme1);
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

.handle-container {
  position: relative;
  width: 100%;
  height: 30px;
  padding: 0 10px;
  box-sizing: border-box;
}

.input-container {
  position: relative;
  width: calc(100% - 60px);
  height: 100%;
  // border: 1px solid var(--border-color2);
  border-radius: 5px;
  box-sizing: border-box;
  background-color: #ededed;
}

.icon1,
.icon2 {
  font-size: 19px;
  position: absolute;
  top: 0;
  color: #333;
  height: 30px;
  line-height: 30px;
}

.icon1 {
  right: 40px;
}

.icon2 {
  right: 10px;
}

.icon0 {
  position: absolute;
  font-size: 23px;
  left: 6px;
  top: 3px;
  color: #333;
}

.line0 {
  position: absolute;
  left: 34px;
  font-size: 12px;
  top: 4px;
  color: #333;
}

.input1 {
  position: absolute;
  left: 44px;
  right: 10px;
  height: 100%;
  padding: 0 5px 2px 0;
  box-sizing: border-box;
  top: 0;
  font-size: 13px;
  line-height: 26px;
}
</style>