<template>
  <view class="inventory-out" :style="{top:barHeight+'px'}" @click="hidden(0)" v-show="showValueIn" @touchmove.prevent>
    <view class="inventory-container" :style="{top:pageType==1?inventoryTop +'px':inventoryTop+'px'}" @click.stop="clickContainer">
      <!-- 选择产品 -->
      <template v-if="pageType==1">
        <view class='tabs-container'>
          <view class="tabs-item tabs-item-current">选择供应商
            <view class="swiperIcon"></view>
          </view>
          <i class="scutum-shezhi1 scutumfont setting-icon" @click="doItem" v-if="!DisabledBtn('BAS.Supplier.Add')"></i>
        </view>
      </template>

      <!-- 选择 -->
      <view v-if="pageType==1">
        <view class="handle-container" style="margin-top:0">
          <view class="input-container" style="width:calc(100% - 30px)">
            <input type="text" class="input1" placeholder="请输入供应商名称" v-model="searchRoleInputIn" confirm-type="search" @confirm="searchRole" @keyup.enter="searchRole">
          </view>
          <i class="scutum-chaxuntiaojiankuang scutumfont icon2" @click="searchRole"></i>
        </view>
        <view class="list-container" :style="{top:listTop +'px',bottom:IsSingle?'10px':'80px'}" @touchmove.stop>
          <view v-if="dataListIn.length>0">
            <view class="list-item" v-for="(item,index) in sortInventory(dataListIn)" :key="index" v-show="!loadingIn" @click="adduser(item)">
              <view class="list-code">
                <view style="line-height: 40px;overflow: hidden;white-space: nowrap;text-overflow: ellipsis;padding-right: 30px">{{item.SupplierName}}
                </view>
              </view>
              <view class="list-btn-check">
                <i v-show="choosedIDList.indexOf(item.SupplierId)>-1" class="hp-icon-xuanze_xuanzhong hp-iconfont"></i>
                <i v-show="choosedIDList.indexOf(item.SupplierId)==-1" class="hp-icon-xuanze hp-iconfont"></i>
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
    <!-- 管理供应商 -->
    <screenPopupRight ref="screenPopupRight" :title="titlePopRight" class="page-list-container" @backTo="backTo">
      <view v-if="operation=='list'">
        <scroll-view class="content-container" scroll-y="true" :style="{height: scrollHeightPopRight+'px','margin-top':0}">
          <uni-swipe-action>
            <uni-swipe-action-item v-for="(item,index) in dataListAll" :key="item.SupplierId" class="swipe-item swipe-item-class" :style="{'margin-left':'auto','margin-right':'auto','float':'none','margin-bottom':index==dataListAll.length-1?0:'10px',width:'calc(100% - 20px)','padding':'0 !important'}">
              <view class="item-container">
                <view class="item-content" style="width: 100%;">
                  <view class="item-text" style="line-height: 50px;font-size: 15px;width: 100%;margin-bottom: 0px;">{{item.SupplierName}}</view>
                </view>
              </view>
              <template v-slot:right>
                <view style="display: flex;">
                  <view class="action-items" @click.stop="toEdit1(item)" style="background-color: var(--color-blue)">
                    <view class="action-items-in">
                      <view class="scutum-bianji5 scutumfont"></view>
                      <view class="action-items-text">编辑</view>
                    </view>
                  </view>
                  <view class="action-items" @click.stop="toDelete1(item)" style="background-color: var(--color-red)">
                    <view class="action-items-in">
                      <view class="scutum-shanchu2 scutumfont"></view>
                      <view class="action-items-text">删除</view>
                    </view>
                  </view>
                </view>
              </template>
            </uni-swipe-action-item>
          </uni-swipe-action>
        </scroll-view>
        <view class="pop-add-icon" @click.stop="addItem">
          +
        </view>
      </view>
      <view v-if="operation=='add'||operation=='edit'" class="form-container">
        <uni-forms :modelValue="formDataPopRight" ref="formPopRight" :rules="rulesPopRight" label-width="100px" label-align="right" class="form-container-has-btn" style="padding:0 10px;box-sizing: border-box;">
          <uni-forms-item required label="供应商编码" name="SupplierCode">
            <uni-easyinput placeholder="" v-model="formDataPopRight.SupplierCode"></uni-easyinput>
          </uni-forms-item>
          <uni-forms-item required label="供应商名称" name="SupplierName">
            <uni-easyinput placeholder="" v-model="formDataPopRight.SupplierName"></uni-easyinput>
          </uni-forms-item>
          <uni-forms-item required label="供应商简称" name="SupplierShortName">
            <uni-easyinput placeholder="" v-model="formDataPopRight.SupplierShortName"></uni-easyinput>
          </uni-forms-item>
          <uni-forms-item label="备注" name="Memo">
            <uni-easyinput type="textarea" v-model="formDataPopRight.Memo" placeholder="" />
          </uni-forms-item>
        </uni-forms>
        <view class="button-out" style="position: relative;">
          <button @click.stop="saveEdit" class="mybutton" style="margin:20px 30px 20px 30px">{{$t('Message.Operator_Submit')}}</button>
        </view>
      </view>
    </screenPopupRight>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message" :duration="3000"></uni-popup-message>
    </uni-popup>
    <uni-popup ref="popupDialog" type="dialog">
      <uni-popup-dialog ref="popupDialog" :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="handleDelete">
        <view>
          <text>{{ content }}</text>
        </view>
      </uni-popup-dialog>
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
      pageType: 1, //1 显示列表选择页，2 显示编辑页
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
      InventoryClass: [],
      showDrawer: 0,
      titlePopRight: "",
      scrollHeightPopRight: 0,
      operation: "list",
      formDataPopRight: {},
      content: "",
      title: "",
      dataListAll: [],
      actionItem: {},
      loadingSubmit: false,
      rulesPopRight: {
        SupplierCode: {
          rules: [{
            required: true,
            errorMessage: '请输入供应商编码',
          }],
        },
        SupplierName: {
          rules: [{
            required: true,
            errorMessage: '请输入供应商名称',
          },],
        },
        SupplierShortName: {
          rules: [{
            required: true,
            errorMessage: '请输入供应商简称',
          },],
        },
      },
    }
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  components: {},
  props: {
    SupplierType: {},//0,Other;1,Common;2,Energy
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
        this.dataListIn = []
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
            arr.push(item.SupplierId)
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
    // this.getData();
    this.listTop = 90

  },
  methods: {
    sortInventory(list) {
      let arr = JSON.parse(JSON.stringify(this.dataListIn))
      let arr0 = []
      arr.forEach(a => {
        arr0.push(a.SupplierId)
      })
      list.forEach(a => {
        if (arr0.indexOf(a.SupplierId) == -1) {
          arr.push(a)
        }
      })
      return arr
    },
    searchRole() {
      let self = this
      self.dataListIn = []
      self.PageCount = 1
      self.PageIndex = 1
      this.loadingIn = true
      self.getData()

    },
    getNext() {
      this.PageIndex = this.PageIndex + 1
      this.getData()
    },
    getData() {
      var doc = this;
      return new Promise(resolve => {
        var sortFilter = {};
        sortFilter.SortConditions = [{
          FieldName: 'SupplierId',
          Operator: 'ASC'
        }]
        var filter = [

        ];
        if (this.SupplierType) {
          filter.push({
            FieldName: 'SupplierType',
            FieldValues: [this.SupplierType],
            Operator: 'Equals'
          })
        }
        if (this.searchRoleInputIn) {
          filter.push({
            FieldName: 'SupplierName',
            FieldValues: [this.searchRoleInputIn],
            Operator: 'Contains'
          })
        }
        sortFilter.FilterConditions = filter;
        sortFilter.PageCondition = {
          PageSize: this.PageSize,
          PageIndex: this.PageIndex
        }
        let url = '/api/MasterData/getSupplierlist'
        doc.$http
          .post(url, JSON.stringify(sortFilter))
          .then(res => {
            this.loadingIn = false
            if (this.$isApiSuccess(res)) {
              this.PageCount = (this.$getApiData(res) || {}).PageCount
              this.PageIndex = (this.$getApiData(res) || {}).PageNumber
              this.choosedList = JSON.parse(JSON.stringify(this.choosedDataList))
              let arr = []
              this.choosedDataList.forEach(item => {
                arr.push(item.SupplierId)
              })
              this.choosedIDList = arr
              let result = (this.$getApiData(res) || {}).Collection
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
    //删除以后的处理
    doDelete(id) {
      let index = this.choosedIDList.indexOf(id)
      if (index > -1) {
        this.choosedList.splice(index, 1)
        this.choosedIDList.splice(index, 1)
        this.$emit("chooseData", this.choosedList)
      }
    },
    adduser(item) {
      let obj = this.choosedDataList.find(a => {
        return a.SupplierId == item.SupplierId
      })
      if (obj && obj.fixed) { //不能取消的选择
        return
      }
      if (!this.IsSingle) {
        let index = this.choosedIDList.indexOf(item.SupplierId)
        if (index > -1) {
          this.choosedList.splice(index, 1)
          this.choosedIDList.splice(index, 1)
        } else {
          this.choosedList.push(item)
          this.choosedIDList.push(item.SupplierId)
        }
      } else {
        this.choosedList = [item]
        this.choosedIDList = [item.SupplierId]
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
    doItem() {
      this.getDataAll()
      this.operation = 'list'
      this.titlePopRight = "供应商"
      this.$refs.screenPopupRight.show()
    },
    backTo() {
      if (this.operation == 'list') {
        this.$refs.screenPopupRight.hidden()
      }
      if (this.operation == 'add' || this.operation == "edit") {
        this.titlePopRight = "供应商"
        this.operation = 'list'
      }
    },
    toDelete1(item) {
      this.actionItem = item
      this.$refs.popupDialog.open()
      this.actionType = "delete"
      this.title = this.$t("Notice.Modal_Title")
      this.content = this.$t("Notice.Sure_Delete")
    },

    handleDelete() {
      if (this.actionType == "delete") {
        this.$http.get("/api/MasterData/deleteSupplierById?id=" + this.actionItem.SupplierId).then(res => {
          if (this.$isApiSuccess(res)) {
            this.getDataAll()
            this.searchRole()
            this.doDelete(this.actionItem.SupplierId)
          } else {
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })
      }

    },
    addItem() {
      this.titlePopRight = "供应商 - 新增"
      this.operation = "add"
      this.formDataPopRight = {
        SupplierShortName: ""
      }
    },
    toEdit1(item) {
      this.titlePopRight = "供应商 - 编辑"
      this.operation = "edit"
      this.formDataPopRight = JSON.parse(JSON.stringify(item))
    },
    saveEdit() {
      let doc = this;
      this.$refs.formPopRight.validate().then(res => {
        this.formDataPopRight.Memo = this.formDataPopRight.Memo ? this.formDataPopRight.Memo : ""
        if (this.SupplierType) {
          this.formDataPopRight.SupplierType = this.SupplierType
        }
        let url;
        if (doc.operation == "add") {
          url = '/api/MasterData/createSupplier'
        }
        if (doc.operation == "edit") {
          url = '/api/MasterData/updateSupplier'
        }
        if (this.loadingSubmit) {
          return
        }
        this.loadingSubmit = true
        doc.$http.post(url, JSON.stringify(doc
          .formDataPopRight)).then(res => {
            this.loadingSubmit = false
            if (this.$isApiSuccess(res)) {
              this.getDataAll()
              this.backTo()
              this.searchRole()
            } else {
              doc.type = "error";
              doc.message = doc.$errorMsg(doc.$getApiBody(res))
              doc.$refs.popup.open()
            }
          })
      }).catch(err => { })

    },
    getDataAll() {
      var sortFilter = {};
      sortFilter.SortConditions = [{
        FieldName: 'SupplierId',
        Operator: 'ASC'
      }]
      var filter = [

      ];
      if (this.SupplierType) {
        filter.push({
          FieldName: 'SupplierType',
          FieldValues: [this.SupplierType],
          Operator: 'Equals'
        })
      }
      sortFilter.FilterConditions = filter;
      if (this.SupplierType) {
        filter.push({
          FieldName: 'SupplierType',
          FieldValues: [this.SupplierType],
          Operator: 'Equals'
        })
      }
      this.$http.post("/api/MasterData/getSupplierlist", JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          let result = (this.$getApiData(res) || {}).Collection
          this.dataListAll = result
          this.setScrollHeightPopRight()

        } else {
          this.loadingData = false
          uni.hideLoading()
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    setScrollHeightPopRight() {
      uni.getSystemInfo({
        success: (res) => {
          let height = res.safeArea.height - res.windowTop
          let hh = 56 * this.dataListAll.length - 10 //列表的实际高度
          this.scrollHeightPopRight = height - 110 <= hh ? height - 110 : hh > 0 ? hh : 0
        }
      });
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
  width: 100%;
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
  left: 10px;
  right: 10px;
  height: 100%;
  padding: 0 5px 2px 0;
  box-sizing: border-box;
  top: 0;
  font-size: 13px;
  line-height: 26px;
}

.setting-icon {
  position: absolute;
  right: 10px;
  top: 0;
  line-height: 40px;
  font-size: 18px;
}
</style>