<template>
  <view class="inventory-out" :style="{top:barHeight+'px'}" @click="hidden(0)" v-show="showValueIn" @touchmove.prevent>
    <view class="inventory-container" :style="{top:pageType==1?inventoryTop +'px':inventoryTop+'px'}" @click.stop="clickContainer">
      <!-- 选择产品 -->
      <template v-if="pageType==1">
        <view class='tabs-container'>
          <view class="tabs-item tabs-item-current">{{$t('Message.Product_SelectProduct')}}
            <view class="swiperIcon"></view>
          </view>
          <i class="scutum-shezhi1 scutumfont setting-icon" @click="doItem" v-if="!DisabledBtn('BAS.Inventory.Add')"></i>
        </view>
      </template>
      <!-- 选择产品 -->
      <view v-if="pageType==1">
        <view class="handle-container" style="margin-top:0" v-if="!hasList">
          <view class="input-container" style="width:calc(100% - 30px)">
            <input type="text" class="input1" placeholder="请输入产品名称" v-model="searchRoleInputIn" confirm-type="search" @confirm="searchRole" @keyup.enter="searchRole">
          </view>
          <i class="scutum-chaxuntiaojiankuang scutumfont icon2" @click="searchRole"></i>
        </view>
        <view class="list-container" :style="{top:listTop +'px',bottom:IsSingle?'10px':'80px'}" @touchmove.stop>
          <view v-if="InventoryListIn.length>0">
            <view class="list-item" v-for="(item,index) in sortInventory(InventoryListIn)" :key="index" v-show="!loadingIn" @click="adduser(item)">
              <view class="list-code" style="display: flex;flex-wrap: wrap;">
                <view style="width: 50%;display: flex;align-items: center;">
                  <text class="text1">产品编码：</text> <text class="text0">{{item.InventoryCode}}</text>
                </view>
                <view style="width: 50%;display: flex;align-items: center;">
                  <text class="text1">产品名称：</text> <text class="text0">{{item.InventoryName}}</text>
                </view>
                <view style="width: 100%;display: flex;align-items: center;">
                  <text class="text1">产品规格：</text> <text class="text0">{{ item.InventoryModelNo }}</text>
                </view>
                <view style="width: 100%;display: flex;align-items: center;">
                  <text class="text1">属性：</text> <text class="text0">{{getProp(item)}}</text>
                </view>
              </view>
              <!-- <view :class="choosedIDList.indexOf(item.InventoryId)>-1?'list-btn ':'list-btn list-btn-no'" @click="adduser(item)">选择</view> -->
              <view class="list-btn-check">
                <i v-show="choosedIDList.indexOf(item.InventoryId)>-1" class="hp-icon-xuanze_xuanzhong hp-iconfont"></i>
                <i v-show="choosedIDList.indexOf(item.InventoryId)==-1" class="hp-icon-xuanze hp-iconfont"></i>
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
    <!-- 管理产品 -->
    <screenPopupRight ref="screenPopupRight" :title="titlePopRight" class="page-list-container" @backTo="backTo">
      <view v-if="operation=='list'">
        <scroll-view class="content-container" scroll-y="true" :style="{height: scrollHeightPopRight+'px','margin-top':0}">
          <uni-swipe-action>
            <uni-swipe-action-item v-for="(item,index) in dataListAll" :key="item.InventoryId" class="swipe-item swipe-item-class" :style="{'margin-left':'auto','margin-right':'auto','float':'none','margin-bottom':index==dataListAll.length-1?0:'10px',width:'calc(100% - 20px)','padding':'0 !important'}">
              <view class="item-container">
                <view class="item-content" style="width: 100%;">
                  <view class="item-text" style="line-height: 50px;font-size: 15px;width: 100%;margin-bottom: 0px;">{{item.InventoryName}}</view>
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
          <uni-forms-item required label="产品编码" name="InventoryCode">
            <uni-easyinput placeholder="" v-model="formDataPopRight.InventoryCode"></uni-easyinput>
          </uni-forms-item>
          <uni-forms-item required label="产品名称" name="InventoryName">
            <uni-easyinput placeholder="" v-model="formDataPopRight.InventoryName"></uni-easyinput>
          </uni-forms-item>
          <uni-forms-item label="产品规格" name="InventoryModelNo">
            <uni-easyinput placeholder="" v-model="formDataPopRight.InventoryModelNo"></uni-easyinput>
          </uni-forms-item>
          <uni-forms-item required label="单位" name="MainUnitId">
            <uni-data-select placeholder="请选择单位" v-model="formDataPopRight.MainUnitId" :localdata="UnitList"></uni-data-select>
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
      loadingData: false,
      formData: {},
      pageType: 1, //1 显示产品列表选择页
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
      allUnitList: [],
      InventoryClass: [],
      InventoryType: [],
      titlePopRight: '',
      scrollHeightPopRight: 0,
      operation: 'list',
      formDataPopRight: {},
      content: '',
      title: '',
      dataListAll: [],
      actionItem: {},
      actionType: '',
      loadingSubmit: false,
      showDrawer: 0,
      rulesPopRight: {
        InventoryCode: {
          rules: [{
            required: true,
            errorMessage: '请输入产品编码',
          }],
        },
        InventoryName: {
          rules: [{
            required: true,
            errorMessage: '请输入产品名称',
          }],
        },
        // InventoryModelNo: {
        //   rules: [{
        //     required: true,
        //     errorMessage: '请输入产品规格',
        //   }],
        // },
        MainUnitId: {
          rules: [{
            required: true,
            errorMessage: '请选择单位',
          }],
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
        this.getInventory()
        setTimeout(function () {
          self.showValueIn = true
          self.inventoryTop = 160
          self.choosedList = JSON.parse(JSON.stringify(self.choosedDataList))
          let arr = []
          self.choosedDataList.forEach(item => {
            arr.push(item.InventoryId)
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
    this.getUnit()
    this.InventoryListIn = []
    this.PageCount = 1
    this.PageIndex = 1
    this.loadingIn = true
    this.getInventoryClass();
    this.getInventoryType();
    this.listTop = !this.hasList ? 90 : 90 - 32
  },
  methods: {
    doItem() {
      this.getInventoryAll();
      this.operation = 'list';
      this.titlePopRight = '产品';
      this.$refs.screenPopupRight.show();
    },
    backTo() {
      if (this.operation == 'list') {
        this.$refs.screenPopupRight.hidden();
      }
      if (this.operation == 'add' || this.operation == 'edit') {
        this.titlePopRight = '产品';
        this.operation = 'list';
      }
    },
    toDelete1(item) {
      this.actionItem = item;
      this.$refs.popupDialog.open();
      this.actionType = 'delete';
      this.title = this.$t('Notice.Modal_Title');
      this.content = this.$t('Notice.Sure_Delete');
    },
    handleDelete() {
      if (this.actionType == 'delete') {
        this.$http.get('/api/MasterData/DeleteInventoryById?id=' + this.actionItem.InventoryId).then(res => {
          if (this.$isApiSuccess(res)) {
            this.getInventoryAll();
            this.searchRole();
            this.doDelete(this.actionItem.InventoryId);
          } else {
            this.type = 'error';
            this.message = this.$errorMsg(this.$getApiBody(res));
            this.$refs.popup.open();
          }
        });
      }
    },
    doDelete(id) {
      const index = this.choosedIDList.indexOf(id);
      if (index > -1) {
        this.choosedList.splice(index, 1);
        this.choosedIDList.splice(index, 1);
        this.$emit('chooseData', this.choosedList);
      }
    },
    addItem() {
      this.titlePopRight = '产品 - 新增';
      this.operation = 'add';
      this.formDataPopRight = {
        InventoryCode: '',
        InventoryName: '',
        InventoryModelNo: '',
        MainUnitId: null
      };
      if (this.UnitList.length == 1) {
        this.$set(this.formDataPopRight, 'MainUnitId', this.UnitList[0].value);
      }
    },
    toEdit1(item) {
      this.titlePopRight = '产品 - 编辑';
      this.operation = 'edit';
      this.formDataPopRight = JSON.parse(JSON.stringify(item));
    },
    saveEdit() {
      const doc = this;
      this.$refs.formPopRight.validate().then(() => {
        if (doc.loadingSubmit) {
          return;
        }
        doc.loadingSubmit = true;
        if (doc.operation == 'add') {
          const payload = Object.assign({}, doc.formDataPopRight);
          if (!doc.applyInventoryCreateDefaults(payload)) {
            doc.loadingSubmit = false;
            return;
          }
          doc.$http.post('/api/MasterData/CreateInventory', JSON.stringify(payload)).then(res => {
            doc.loadingSubmit = false;
            if (this.$isApiSuccess(res)) {
              doc.getInventoryAll();
              doc.backTo();
              doc.searchRole();
            } else {
              doc.type = 'error';
              doc.message = doc.$errorMsg(doc.$getApiBody(res));
              doc.$refs.popup.open();
            }
          }).catch(() => {
            doc.loadingSubmit = false;
          });
        } else if (doc.operation == 'edit') {
          doc.$http.post('/api/MasterData/UpdateInventory', JSON.stringify(doc.formDataPopRight)).then(res => {
            doc.loadingSubmit = false;
            if (this.$isApiSuccess(res)) {
              doc.getInventoryAll();
              doc.backTo();
              doc.searchRole();
            } else {
              doc.type = 'error';
              doc.message = doc.$errorMsg(doc.$getApiBody(res));
              doc.$refs.popup.open();
            }
          }).catch(() => {
            doc.loadingSubmit = false;
          });
        }
      }).catch(() => {
        doc.loadingSubmit = false;
      });
    },
    applyInventoryCreateDefaults(payload) {
      if (!this.InventoryClass || !this.InventoryClass.length) {
        let formData = {
          InventoryClassName: '默认分类',
          InventoryClassCode: 'DEFAULT_CLASS',
          Memo: '',
        };
        this.$http.post('/api/MasterData/CreateInventoryClass', JSON.stringify(formData)).then(res => {
          if (this.$isApiSuccess(res)) {
            this.getInventoryClass().then(() => {
             this.applyInventoryCreateDefaults(payload);
            });
          } else {
            this.type = 'error';
            this.message = this.$errorMsg(this.$getApiBody(res));
            this.$refs.popup.open();
            return false;
          }
        });
        return false;
      }
      if (!this.InventoryType || !this.InventoryType.length) {
        this.type = 'error';
        this.message = '未获取到存货类型，请稍后重试';
        this.$refs.popup.open();
        return false;
      }
      this.$set(payload, 'InventoryClassId', this.InventoryClass[0].InventoryClassId);
      this.$set(payload, 'InventoryTypeId', this.InventoryType[0].InventoryTypeId);
      this.$set(payload, 'InventoryExtCode', '');
      this.$set(payload, 'InventoryBrand', '');
      this.$set(payload, 'InventoryOrigin', '');
      this.$set(payload, 'UnitGroupId', this.allUnitList.find(a => a.UnitId == payload.MainUnitId).UnitGroupId);
      this.$set(payload, 'StockUnitId', payload.MainUnitId);
      this.$set(payload, 'StartDate', moment().format('YYYY-MM-DD'));
      this.$set(payload, 'EndDate', moment().format('YYYY-MM-DD'));
      this.$set(payload, 'HasBatch', 0);
      this.$set(payload, 'BatchMode', 0);
      this.$set(payload, 'HasSN', 0);
      this.$set(payload, 'HasGtin', 0);
      this.$set(payload, 'HasPackSpec', 0);
      this.$set(payload, 'HasShelfLife', 0);
      this.$set(payload, 'ShelfLifeDays', 0);
      this.$set(payload, 'IsSelf', 1);
      this.$set(payload, 'IsPurchase', 0);
      this.$set(payload, 'IsOutsourcing', 0);
      this.$set(payload, 'IsSale', 0);
      this.$set(payload, 'IsParts', 0);
      this.$set(payload, 'Memo', '');
      return true;
    },
    getInventoryAll() {
      const sortFilter = {};
      sortFilter.SortConditions = [{
        FieldName: 'InventoryId',
        Operator: 'ASC'
      }];
      sortFilter.FilterConditions = [];
      sortFilter.PageCondition = {
        PageSize: 9999,
        PageIndex: 1
      };
      this.$http.post('/api/MasterData/GetInventoryList', JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          const result = (this.$getApiData(res) || {}).Collection;
          this.dataListAll = result;
          this.setScrollHeightPopRight();
        } else {
          this.loadingData = false;
          uni.hideLoading();
          this.type = 'error';
          this.message = this.$errorMsg(this.$getApiBody(res));
          this.$refs.popup.open();
        }
      });
    },
    setScrollHeightPopRight() {
      uni.getSystemInfo({
        success: (res) => {
          let height = res.safeArea.height - res.windowTop;
          let hh = 56 * this.dataListAll.length - 10;
          this.scrollHeightPopRight = height - 110 <= hh ? height - 110 : hh > 0 ? hh : 0;
        }
      });
    },
    getProp(item) {
      if (item.InventoryPropItem && item.InventoryPropItem.length > 0) {
        let arr = item.InventoryPropItem.map(a => { return a.InventoryPropName + '：' + a.InventoryPropValue })
        return arr.join('，')
      } else {
        return "-"
      }
    },
    sortInventory(list) {
      let arr = JSON.parse(JSON.stringify(this.InventoryListIn))
      let arr0 = []
      arr.forEach(a => {
        arr0.push(a.InventoryId)
      })
      list.forEach(a => {
        if (arr0.indexOf(a.InventoryId) == -1) {
          arr.push(a)
        }
      })
      return arr
    },
    getInventoryClass() {
      return new Promise(resolve => {
        this.$http
          .post('/api/MasterData/GetInventoryClassList', JSON.stringify({}))
          .then(res => {
            if (this.$isApiSuccess(res)) {
              let result = (this.$getApiData(res) || {}).Collection;
              this.InventoryClass = result
              resolve()
            } else {
              this.type = 'error';
              this.message = this.$errorMsg(this.$getApiBody(res))
                this.$refs.popup.open()
              }
            })
      })
    },
    getInventoryType() {
      this.$http.post('/api/MasterData/GetInventoryTypeList', JSON.stringify({})).then(res => {
        if (this.$isApiSuccess(res)) {
          let result = (this.$getApiData(res) || {}).Collection;
          this.InventoryType = result
        } else {
          this.type = 'error';
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    searchRole() {
      let self = this
      self.InventoryListIn = []
      self.PageCount = 1
      self.PageIndex = 1
      this.loadingIn = true
      self.getInventory()

    },
    getNext() {
      this.PageIndex = this.PageIndex + 1
      this.getInventory()
    },
    getInventory() {
      var doc = this;
      this.listTop = !this.hasList ? 90 : 90 - 32
      return new Promise(resolve => {
        if (this.hasList) {
          this.loadingIn = false
          this.choosedList = JSON.parse(JSON.stringify(this.choosedDataList))
          let arr = []
          this.choosedDataList.forEach(item => {
            arr.push(item.InventoryId)
          })
          this.choosedIDList = arr
          doc.InventoryListIn = this.listData;
          resolve()
        } else {
          var sortFilter = {};
          sortFilter.SortConditions = [{
            FieldName: 'InventoryId',
            Operator: 'ASC'
          }]
          var filter = [];
          if (this.searchRoleInputIn) {
            filter.push({
              FieldName: 'InventoryName',
              FieldValues: [this.searchRoleInputIn],
              Operator: 'Contains'
            })
          }
          sortFilter.FilterConditions = filter;
          sortFilter.PageCondition = {
            PageSize: this.PageSize,
            PageIndex: this.PageIndex
          }
          let url = "/api/MasterData/GetInventoryList"
          // let url = '/api/MasterData/GetProducts?PageIndex=' + this.PageIndex + "&PageSize=" + this.PageSize + "&info=" + this.searchRoleInputIn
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
                  arr.push(item.InventoryId)
                })
                this.choosedIDList = arr
                let result = (this.$getApiData(res) || {}).Collection
                doc.InventoryListIn = doc.InventoryListIn.concat(result)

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
    getUnit() {
      var doc = this;
      doc.$http
        .post('/api/MasterData/getUnitList', JSON.stringify({}))
        .then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            this.allUnitList = result
            this.UnitList = result.map(a => {
              return {
                value: a.UnitId,
                text: a.UnitName
              }
            })
          } else {
            doc.type = 'error';
            doc.message = doc.$errorMsg(doc.$getApiBody(res))
            doc.$refs.popup.open()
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
        return a.InventoryId == item.InventoryId
      })
      if (obj && obj.fixed) { //不能取消的选择
        return
      }
      if (!this.IsSingle) {
        let index = this.choosedIDList.indexOf(item.InventoryId)
        if (index > -1) {
          this.choosedList.splice(index, 1)
          this.choosedIDList.splice(index, 1)
        } else {
          this.choosedList.push(item)
          this.choosedIDList.push(item.InventoryId)
        }
      } else {
        this.choosedList = [item]
        this.choosedIDList = [item.InventoryId]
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
  border-radius: 5px;
  box-sizing: border-box;
  background-color: #ededed;
}

.icon2 {
  font-size: 19px;
  position: absolute;
  right: 10px;
  top: 0;
  color: #333;
  height: 30px;
  line-height: 30px;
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
>>> .uni-select__selector {
  z-index: 6;
}
</style>