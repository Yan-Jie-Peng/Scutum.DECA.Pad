<template>
  <view class="inventory-out" :style="{top:barHeight+'px'}" @click="hidden(0)" v-show="showValueIn" @touchmove.prevent>
    <view class="inventory-container" :style="{top:pageType==1?inventoryTop +'px':inventoryTop+'px'}" @click.stop="clickContainer">
      <!-- 选择产品 -->
      <template v-if="pageType==1">
        <!-- <view style="position: absolute;left:18px;top:10px;font-size: 13px;color: #999;z-index: 1;" @click="hidden(0)">关闭</view> -->
        <!-- <view style="position: absolute;right:18px;top:10px;font-size: 13px;color: #DC3040;z-index: 1;" @click="addProduct">{{$t('Message.Product_AddNewProduct')}}</view> -->
        <view class='tabs-container'>
          <view class="tabs-item tabs-item-current">生产工单
            <view class="swiperIcon"></view>
          </view>
        </view>
      </template>
      <!-- 选择产品 -->
      <view class="form-container" v-if="pageType==1">
        <uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="80px" label-align="right" class="form-container-has-btn" style="padding-bottom:calc(env(safe-area-inset-bottom) + 80px)">
          <!-- <uni-forms-item required label="单据号" name="WorkOrderNo">
            <uni-easyinput type="text" v-model="formData.WorkOrderNo" placeholder="请输入单据号"  />
          </uni-forms-item> -->
          <uni-forms-item required label="产品名称" name="ProductName">
            <uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search" @iconClick="addProduct" v-model="formData.ProductName" placeholder="请选择产品" disabled />
          </uni-forms-item>
          <uni-forms-item required label="产品规格" name="ProductModelNo">
            <uni-easyinput type="text" v-model="formData.ProductModelNo" placeholder="" disabled />
          </uni-forms-item>
          <uni-forms-item required label="数量" name="Qty">
            <uni-easyinput type="number" v-model="formData.Qty" placeholder="请输入数量" />
          </uni-forms-item>
          <uni-forms-item required label="穴数" name="CavityQty">
            <uni-easyinput type="number" v-model="formData.CavityQty" placeholder="请输入穴数" @change="changeCavityQty" />
          </uni-forms-item>
        </uni-forms>
      </view>

      <view class="button-out" :style="{paddingBottom:0}">
        <button @click="sure" class="mybutton" v-show="!loadingIn">{{$t('Message.Operator_Confirm')}}</button>
      </view>
    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message" :duration="3000"></uni-popup-message>
    </uni-popup>
    <product-pop :showValue2.sync="showValue3" :IsSingle="true" @chooseData="chooseProduct" :choosedDataList="choosedDataList"></product-pop>
  </view>
</template>

<script>
import ProductPop from "@/components/ProductPop.vue"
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
      InventoryClass: [],
      showValue3: false,
      choosedDataList: [],
      rules: {
        ProductName: {
          rules: [{
            required: true,
            errorMessage: '请选择产品',
          },],
        },
        ProductModelNo: {
          rules: [{
            required: true,
            errorMessage: '请选择产品规格',
          },],
        },
        Qty: {
          rules: [{
            required: true,
            errorMessage: '请输入数量',
          },],
        },
        CavityQty: {
          rules: [{
            required: true,
            errorMessage: '请输入穴数',
          },],
        }
      },
      formData: {
        ProductName: '',
        ProductModelNo: '',
        Qty: '',
        CavityQty: '',
      },
      WorkOrderType: []
    }
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  components: {
    xsInput,
    ProductPop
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
    WorkCenterId: {
      type: String,
      default: ''
    }
  },
  watch: {
    showValue2(newv) {
      let self = this
      if (newv) {
        self.formData = {
          ProductName: '',
          ProductModelNo: '',
          Qty: '',
          CavityQty: '',
        }
        self.showValueIn = true
        self.inventoryTop = 160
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
    // this.getWorkOrderType()
  },
  methods: {
    getWorkOrderType() {
      this.$http.post("/api/OrderMgmt/GetWorkOrderTypeList", JSON.stringify({})).then(res => {
        if (this.$isApiSuccess(res)) {
          this.WorkOrderType = (this.$getApiData(res) || {}).Collection
        } else {
          this.type = 'error';
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    addProduct() {
      this.showValue3 = true
      if (this.formData.ProductId) {
        this.choosedDataList = [{
          ProductId: this.formData.ProductId,
        }]
      }
    },
    chooseProduct(list) {
      if (list.length > 0) {
        let obj = list[0]
        console.log(obj)
        this.$set(this.formData, "ProductId", obj.InventoryId)
        this.$set(this.formData, "ProductCode", obj.InventoryCode)
        this.$set(this.formData, "ProductName", obj.InventoryName)
        this.$set(this.formData, "ProductModelNo", obj.InventoryModelNo)
        this.getToolingList(obj.InventoryCode).then(res => {
          if (res && res.length > 0) {
            this.$set(this.formData, "CavityQty", res[0].CavityQty)
          }
        })
      }
    },
    changeCavityQty() {
      this.getToolingList(this.formData.ProductCode).then(res => {
        if (res && res.length > 0) {
          res[0].CavityQty = this.formData.CavityQty
          this.$http.post("/api/ToolingMgmt/UpdateTooling", JSON.stringify(res[0])).then(res => {
          })
        }
      })
    },
    getToolingList(code) {
      return new Promise((resolve, reject) => {
        this.$http.post("/api/ToolingMgmt/GetToolingList", JSON.stringify({
          FilterConditions: [{
            FieldName: "ToolingCode",
            FieldValues: [code],
            Operator: "Equals"
          }]
        })).then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            resolve(result)
          } else {
            reject()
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
      // if (n == 1) {
      // 	this.$emit("addnoeqp", this.inventoryList, this.inventoryListId)
      // }
    },
    clickContainer() { },
    getWorkOrderNo() {
      let doc = this
      var url = "/api/SystemMgmt/GetOrderNo?orderType=1020";
      return new Promise((resolve, reject) => {
        this.$http.get(url).then(res => {
          if (this.$isApiSuccess(res)) {
            resolve(this.$getApiData(res))
          } else {
            reject(this.$errorMsg(this.$getApiBody(res)))
          }
        })
      })
    },
    sure() {
      let self = this
      self.$refs.form.validate().then(res => {
        // if (!this.WorkOrderType || !this.WorkOrderType.length) {
        //   this.type = 'error';
        //   this.message = '未获取到工单类型，请稍后重试';
        //   this.$refs.popup.open();
        //   return false;
        // }
        this.getWorkOrderNo().then(res => {
          if (res) {
            this.formData.WorkOrderNo = res
            this.formData.WorkCenterId = this.WorkCenterId
            this.formData.SiteId = uni.getStorageSync("defaultSiteId")
            // this.formData.WorkOrderTypeId = this.WorkOrderType[0].WorkOrderTypeId
            this.formData.WorkOrderDate = this.$moment().format("YYYY-MM-DD")
            this.formData.StartDateTime = this.$moment().format("YYYY-MM-DD")
            this.formData.EndDateTime = this.$moment().format("YYYY-MM-DD")
            this.formData.OpUserId = uni.getStorageSync("UserId")
            this.formData.OpDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
            this.formData.Memo = ""
            this.$http.post("/api/OrderMgmt/CreateSimpleWorkOrderForApp", JSON.stringify(this.formData)).then(res => {
              if (this.$isApiSuccess(res)) {
                this.type = 'success';
                this.message = "保存成功";
                this.$refs.popup.open();
                setTimeout(function () {
                  self.$emit("update:showValue2", false)
                  self.$emit("refreshWorkOrder")
                }, 200)
              } else {
                this.type = 'error';
                this.message = this.$errorMsg(this.$getApiBody(res))
                this.$refs.popup.open()
              }
            })
          } else {
            this.type = 'error';
            this.message = res
            this.$refs.popup.open()
          }
        })
      })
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
  height: 52px;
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