<template>
  <view class="container">
    <view class=" form-container">
      <uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="80px" label-align="right" class="form-container-has-btn" style="padding-bottom:calc(env(safe-area-inset-bottom) + 80px)">
        <uni-forms-item required label="单据号" name="WorkOrderNo">
          <uni-easyinput type="text" v-model="formData.WorkOrderNo" placeholder="请输入单据号" :disabled="pageDisabled" />
        </uni-forms-item>
        <uni-forms-item required label="工单类型" name="WorkOrderTypeId">
          <uni-data-select placeholder="请选择工单类型" :emptyTips="$t('Message.Select_NoData')" v-model="formData.WorkOrderTypeId" :localdata="OrderTypeList" :disabled="pageDisabled"></uni-data-select>
        </uni-forms-item>
        <uni-forms-item required label="区域" name="AreaId">
          <uni-data-select placeholder="请选择区域" :emptyTips="$t('Message.Select_NoData')" v-model="formData.AreaId" :localdata="AreaList" :disabled="pageDisabled" @change="changeArea"></uni-data-select>
        </uni-forms-item>
        <uni-forms-item required label="工单日期" name="WorkOrderDate">
          <uni-datetime-picker type="date" v-model="formData.WorkOrderDate" placeholder=" " :disabled="pageDisabled" />
        </uni-forms-item>
        <uni-forms-item required label="生产中心" name="WorkCenterId">
          <uni-data-select placeholder="请选择生产中心" :emptyTips="$t('Message.Select_NoData')" v-model="formData.WorkCenterId" :localdata="WorkCenterList" :disabled="pageDisabled"></uni-data-select>
        </uni-forms-item>
        <uni-forms-item required label="生产订单" name="MfgOrderNo">
          <uni-easyinput :class="pageDisabled?'':'input-readonly input-readonly-suffix'" type="text" suffixIcon="search" @iconClick="addMfgOrder" v-model="formData.MfgOrderNo" placeholder="请选择订单" disabled />
        </uni-forms-item>
        <uni-forms-item required label="产品名称" name="ProductName">
          <uni-easyinput type="text" v-model="formData.ProductName" placeholder="" disabled />
        </uni-forms-item>
        <uni-forms-item required label="产品规格" name="ProductModelNo">
          <uni-easyinput type="text" v-model="formData.ProductModelNo" placeholder="" disabled />
        </uni-forms-item>
        <uni-forms-item required label="工序" name="OperationName">
          <uni-easyinput type="text" v-model="formData.OperationName" placeholder="" disabled />
        </uni-forms-item>
        <uni-forms-item required label="数量" name="Qty">
          <uni-easyinput type="number" v-model="formData.Qty" placeholder="请输入数量" :disabled="pageDisabled" />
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
    <unscheduled-mfgOrder-pop :hasList="false" :IsSingle="true" :showValue2.sync="showValue2" @chooseData="chooseInventory" :choosedDataList="choosedInventoryList"></unscheduled-mfgOrder-pop>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
    <uni-popup ref="popupDialog" type="dialog">
      <uni-popup-dialog :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="">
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
        AreaId: {
          rules: [{
            required: true,
            errorMessage: '请选择区域',
          },],
        },
        WorkCenterId: {
          rules: [{
            required: true,
            errorMessage: '请选择生产中心',
          },],
        },
        WorkOrderNo: {
          rules: [{
            required: true,
            errorMessage: '请输入单据号',
          },],
        },
        WorkOrderTypeId: {
          rules: [{
            required: true,
            errorMessage: '请选择工单类型',
          },],
        },
        MfgOrderNo: {
          rules: [{
            required: true,
            errorMessage: '请选择生产订单',
          },],
        },
        Qty: {
          rules: [{
            required: true,
            errorMessage: '请输入数量',
          },],
        },

        WorkOrderDate: {
          rules: [{
            required: true,
            errorMessage: '请输入工单日期',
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
        AreaId: "",
        WorkCenterId: ""
      },
      WorkCenterList: [],
      AreaList: [],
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
      this.$set(this.formData, "WorkOrderDate", this.$moment().format("YYYY-MM-DD"))
      this.$nextTick(function () {
        uni.setNavigationBarTitle({
          title: "添加"
        })
      })
    }
  },
  mounted() {
    this.InitOrderType();
    this.getArea()
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },

  methods: {
    getOrderNO() {
      let doc = this
      var url = "/api/SystemMgmt/GetOrderNo?orderType=1020";
      this.$http.get(url).then(res => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.formData, 'WorkOrderNo', this.$getApiData(res))
        }
      });
    },
    chooseInventory(list) {
      if (list.length > 0) {
        let obj = list[0]
        console.log(obj)
        this.$set(this.formData, "MfgOrderId", obj.MfgOrderId)
        this.$set(this.formData, "MfgOrderNo", obj.MfgOrderNo)
        this.$set(this.formData, "ProductId", obj.ProductId)
        this.$set(this.formData, "ProductName", obj.ProductName)
        this.$set(this.formData, "ProductModelNo", obj.ProductModelNo)
        this.$set(this.formData, "OperationName", obj.OperationName)
        this.$set(this.formData, "OperationId", obj.OperationId)
        if (!this.formData.Qty) {
          this.$set(this.formData, "Qty", obj.UnscheduledQty)
        }
      }
    },
    addMfgOrder() {
      if (this.pageDisabled) {
        return
      }
      this.showValue2 = true
      if (this.formData.ProductId) {
        this.choosedInventoryList = [{
          MfgOrderId: this.formData.MfgOrderId,
          ProductId: this.formData.ProductId,
          OperationId: this.formData.OperationId
        }]
      }
    },
    getArea() {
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
          this.AreaList = result.map(a => {
            return {
              value: a.AreaId,
              text: a.AreaName
            }
          })
          if (this.AreaList.length == 1 && this.operation == "添加") {
            this.formData.AreaId = this.AreaList[0].value
            this.changeArea()
          }
        }
      })
    },
    changeArea() {
      this.WorkCenterList = []
      this.formData.WorkCenterId = ""
      if (this.formData.AreaId) {
        this.getWorkCenter()
      }
    },
    getWorkCenter() {
      let sortFilter1 = {
        FilterConditions: [{
          FieldName: 'AreaId',
          FieldValues: [this.formData.AreaId],
          Operator: 'equals'
        }]
      }
      this.$http.post("/Api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter1))
        .then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            this.WorkCenterList = result.map(a => {
              return {
                value: a.WorkCenterId,
                text: a.WorkCenterName
              }
            })
            if (this.WorkCenterList.length == 1 && this.operation == "添加") {
              this.formData.WorkCenterId = this.WorkCenterList[0].value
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
      this.$http.get("/api/OrderMgmt/getWorkOrderById?id=" + id).then(res => {
        uni.hideLoading()
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          this.formData = result
          if (this.formData.AreaId) {
            this.getWorkCenter()
          }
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
        this.formData.WorkOrderPropItem = [] ////
        this.formData.Memo = this.formData.Memo ? this.formData.Memo : ""
        this.formData.MfgOrderId = this.formData.MfgOrderId ? this.formData.MfgOrderId : 0
        if (this.formData.Qty < 0) {
          doc.type = 'warn';
          doc.message = "数量不能小于0";
          doc.$refs.popup.open();
          return
        }
        if (this.$moment(this.formData.StartDateTime).isAfter(this.$moment(this.formData
          .EndDateTime))) {
          doc.type = 'warn';
          doc.message = "开始日期不能大于结束日期";
          doc.$refs.popup.open();
          return
        }
        let url;
        if (doc.operation == "添加") {
          url = '/api/OrderMgmt/createWorkOrder'
          this.formData.OpDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
          this.formData.OpUserId = uni.getStorageSync(
            "UserId")
        }
        if (doc.operation == "编辑") {
          url = '/api/OrderMgmt/UpdateWorkOrder'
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
                uni.$emit("refreshWorkOrder")
              } else if (doc.operation == "编辑") {
                uni.$emit("refreshWorkOrder", doc.formData.WorkOrderId)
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
        .post('/api/OrderMgmt/GetWorkOrderTypeList', JSON.stringify(filter))
        .then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection;
            let arr = []
            result.forEach(item => {
              arr.push({
                value: item.WorkOrderTypeId,
                text: item.WorkOrderTypeName
              })
            })
            this.OrderTypeList = arr
            if (this.OrderTypeList.length == 1 && this.operation == "添加") {
              this.$set(this.formData, "WorkOrderTypeId", this.OrderTypeList[0].value)
            }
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