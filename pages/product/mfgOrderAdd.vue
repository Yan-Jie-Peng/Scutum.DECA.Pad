<template>
  <view class="container">
    <view class=" form-container">
      <uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="80px" label-align="right" class="form-container-has-btn" style="padding-bottom:calc(env(safe-area-inset-bottom) + 80px)">
        <uni-forms-item required label="单据号" name="MfgOrderNo">
          <uni-easyinput type="text" v-model="formData.MfgOrderNo" placeholder="请输入单据号" :disabled="pageDisabled" />
        </uni-forms-item>
        <uni-forms-item required label="订单类型" name="MfgOrderTypeId">
          <uni-data-select placeholder="请选择订单类型" :emptyTips="$t('Message.Select_NoData')" v-model="formData.MfgOrderTypeId" :localdata="OrderTypeList" :disabled="pageDisabled"></uni-data-select>
        </uni-forms-item>
        <uni-forms-item required label="车间" name="WorkCenterId">
          <uni-data-select placeholder="请选择车间" :emptyTips="$t('Message.Select_NoData')" v-model="formData.WorkCenterId" :localdata="WorkCenterList" :disabled="pageDisabled"></uni-data-select>
        </uni-forms-item>
        <uni-forms-item required :label="$t('Message.WorkOrder_Product')" name="ProductName">
          <uni-easyinput :class="pageDisabled?'':'input-readonly input-readonly-suffix'" type="text" suffixIcon="search" @iconClick="addProduct0" v-model="formData.ProductName" :placeholder="$t('Placeholder.WorkOrder_Product')" disabled />
        </uni-forms-item>
        <uni-forms-item required label="数量" name="Qty">
          <uni-easyinput type="number" v-model="formData.Qty" placeholder="请输入数量" :disabled="pageDisabled" />
        </uni-forms-item>
        <uni-forms-item required label="订单日期" name="MfgOrderDate">
          <uni-datetime-picker type="date" v-model="formData.MfgOrderDate" placeholder=" " :disabled="pageDisabled" />
        </uni-forms-item>
        <uni-forms-item required label="开始日期" name="StartDateTime">
          <uni-datetime-picker type="date" v-model="formData.StartDateTime" placeholder=" " :disabled="pageDisabled" />
        </uni-forms-item>
        <uni-forms-item required label="结束日期" name="EndDateTime">
          <uni-datetime-picker type="date" v-model="formData.EndDateTime" placeholder=" " :disabled="pageDisabled" />
        </uni-forms-item>
        <uni-forms-item label="备注" name="Memo">
          <uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注" :disabled="pageDisabled" />
        </uni-forms-item>

      </uni-forms>
      <view class="button-out" style="padding-bottom:env(safe-area-inset-bottom)">
        <button @click="saveEdit" class="mybutton" v-show="!pageDisabled">{{$t('Message.Operator_Submit')}}</button>
      </view>

    </view>
    <product-pop :hasList="false" :IsSingle="true" :showValue2.sync="showValue2" @chooseData="chooseInventory" :choosedDataList="choosedInventoryList"></product-pop>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
    <uni-popup ref="popupDialog" type="dialog">
      <uni-popup-dialog ref="popupDialog" :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="">
        <view>
          <text>{{ content }}</text>
        </view>
      </uni-popup-dialog>
    </uni-popup>
  </view>

</template>

<script>
export default {
  components: {

  },

  data() {
    return {
      choosedDataList0: [],
      loadingSubmit: false,
      content: "",
      title: "",
      pageDisabled: false,
      rules: {
        WorkCenterId: {
          rules: [{
            required: true,
            errorMessage: '请选择车间',
          },],
        },
        MfgOrderNo: {
          rules: [{
            required: true,
            errorMessage: '请输入单据号',
          },],
        },
        MfgOrderTypeId: {
          rules: [{
            required: true,
            errorMessage: '请选择订单类型',
          },],
        },
        ProductName: {
          rules: [{
            required: true,
            errorMessage: '请选择产品',
          },],
        },
        Qty: {
          rules: [{
            required: true,
            errorMessage: '请输入数量',
          },],
        },

        MfgOrderDate: {
          rules: [{
            required: true,
            errorMessage: '请输入订单日期',
          },],
        },
        StartDateTime: {
          rules: [{
            required: true,
            errorMessage: '请输入开始日期',
          },],
        },
        EndDateTime: {
          rules: [{
            required: true,
            errorMessage: '请输入结束日期',
          },],
        }
      },
      type: "",
      message: "",
      loadingText: "",
      formData: {

      },
      WorkCenterList: [],

      OrderTypeList: [],

      choosedInventoryList: [],
      showValue2: false
    }
  },
  onReady() {
    uni.hideLoading();
  },
  onLoad(option) {

    if (option.type == '编辑') {
      this.GetDetail(option.id);
      this.operation = "编辑";
      this.pageDisabled = false;
      this.$nextTick(function () {
        uni.setNavigationBarTitle({
          title: "编辑"
        });
      })
    } else if (option.type == '查看') {
      this.GetDetail(option.id);
      this.operation = "查看";
      uni.setNavigationBarTitle({
        title: "查看"
      })
      this.pageDisabled = true;

    } else {
      this.getOrderNO()
      this.operation = "添加";
      this.pageDisabled = false;
      this.$set(this.formData, "MfgOrderDate", this.$moment().format("YYYY-MM-DD"))
      this.$nextTick(function () {
        uni.setNavigationBarTitle({
          title: "添加"
        })
      })
    }
  },
  mounted() {
    this.InitOrderType();
    this.getWorkCenter()
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },

  methods: {
    getOrderNO() {
      let doc = this
      var url = "/api/SystemMgmt/GetOrderNo?orderType=MfgOrder";
      this.$http.get(url).then(res => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.formData, 'MfgOrderNo', this.$getApiData(res))
        }
      });
    },
    chooseInventory(list) {
      if (list.length > 0) {
        let obj = list[0]
        this.$set(this.formData, "ProductId", obj.InventoryId)
        this.$set(this.formData, "ProductName", obj.InventoryName)
      }
    },
    addProduct0() {
      if (this.pageDisabled) {
        return
      }
      this.showValue2 = true
      if (this.formData.ProductId) {
        this.choosedInventoryList = [{
          InventoryId: this.formData.ProductId,
        }]
      }
    },
    getWorkCenter(type) {
      let sortFilter = {
        FilterConditions: [{
          FieldName: 'SiteId',
          FieldValues: [uni.getStorageSync('defaultSiteId')],
          Operator: 'equals'
        }, {
          FieldName: 'HasWorkCenter',
          FieldValues: [true],
          Operator: 'Equals'
        }],
        SortConditions: [{
          FieldName: 'SortNo',
          Operator: 'ASC'
        }]
      }
      this.$http.post("/Api/FactoryModel/GetAreaList", JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          let result = (this.$getApiData(res) || {}).Collection
          let arr = result.map(item => {
            return item.AreaId
          })
          if (result.length > 0) {
            this.AreaId = arr[0]
            let sortFilter1 = {
              FilterConditions: [{
                FieldName: 'AreaId',
                FieldValues: [arr[0]],
                Operator: 'equals'
              }]
            }
            this.$http.post("/Api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter1)).then(res => {
              if (this.$isApiSuccess(res)) {
                let result = (this.$getApiData(res) || {}).Collection
                let arr = []
                result.forEach(item => {
                  arr.push({
                    value: item.WorkCenterId,
                    text: item.WorkCenterName
                  })
                })
                this.WorkCenterList = arr

              } else {
                this.type = "error";
                this.message = this.$errorMsg(this.$getApiBody(res))
                this.$refs.popup.open()
              }
            })
          }
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })

    },

    //设备详情
    GetDetail(id, type) {
      uni.showLoading({

      })
      this.$http.get("/api/OrderMgmt/getById?id=" + id).then(res => {
        uni.hideLoading()
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          this.formData = result
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    saveEdit() {
      let doc = this;
      this.$refs.form.validate().then(res => {
        this.formData.MfgOrderStatus = 100 ////
        this.formData.RcdStatus = 0 ////
        this.formData.RcdTimestamp = this.$moment().format("YYYY-MM-DD HH:mm:ss") ////
        this.formData.MfgOrderPropItem = [] ////
        this.formData.Memo = this.formData.Memo ? this.formData.Memo : ""
        this.formData.ParentOrderId = 0
        if (this.formData.Qty < 0) {
          doc.type = 'warn';
          doc.message = "数量不能小于0";
          doc.$refs.popup.open();
          return
        }
        if (this.$moment(this.formData.StartDateTime).isAfter(this.$moment(this.formData.EndDateTime))) {
          doc.type = 'warn';
          doc.message = "开始日期不能大于结束日期";
          doc.$refs.popup.open();
          return
        }
        let url;
        if (doc.operation == "添加") {
          url = '/api/OrderMgmt/create'
          this.formData.CreatedDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
        }
        if (doc.operation == "编辑") {
          url = '/api/OrderMgmt/Update'
        }

        if (this.loadingSubmit) {
          return
        }
        this.loadingSubmit = true
        doc.$http.post(url, JSON.stringify(doc
          .formData)).then(res => {
            if (this.$isApiSuccess(res)) {
              doc.type = 'success';
              doc.message = "保存成功";
              doc.$refs.popup.open();
              if (doc.operation == "添加") {
                uni.$emit("refreshMfgOrder")
              } else if (doc.operation == "编辑") {
                uni.$emit("refreshMfgOrder", doc.formData.MfgOrderId)
              }
              setTimeout(function () {
                doc.loadingSubmit = false
                uni.navigateBack({});
              }, 800)
            } else {
              doc.loadingSubmit = false
              doc.type = "error";
              doc.message = doc.$errorMsg(doc.$getApiBody(res))
              doc.$refs.popup.open()
            }
          })
      }).catch(err => { })

    },
    InitOrderType() {
      var doc = this;
      var filter = {};
      doc.$http
        .post('/api/mfgOrderType/getList', JSON.stringify(filter))
        .then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection;
            let arr = []
            result.forEach(item => {
              arr.push({
                value: item.MfgOrderTypeId,
                text: item.MfgOrderTypeName
              })
            })
            this.OrderTypeList = arr
          } else {
            doc.type = 'error';
            doc.message = doc.$errorMsg(doc.$getApiBody(res))
            doc.$refs.popup.open()
          }
        })
    },
  }
}
</script>

<style scoped>
.container {
  background-color: #ffffff;
  position: absolute;
  width: 100%;
  height: 100%;
}
</style>