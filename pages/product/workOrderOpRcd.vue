<template>
  <view>
    <view>
      <view class="container form-container">
        <uni-forms :modelValue="formData" ref="form" label-width="100px" label-align="right" class="form-container-has-btn" style="padding-top: 10px;">
          <!-- 	<uni-forms-item required label="报工类型" name="WoOutputTypeId">
						<uni-data-select :disabled="pageDisabled" placeholder="请选择报工类型" :emptyTips="$t('Message.Select_NoData')"
							v-model="formData.WoOutputTypeId" :localdata="WoOutputTypeList"
							@change="changeWoOutputType('')"></uni-data-select>
					</uni-forms-item>
					<uni-forms-item required :label="$t('Message.Product_ProductCode')" name="ProductCode">
						<uni-easyinput   v-model="formData.ProductCode" :disabled="true" />
					</uni-forms-item>
					<uni-forms-item required :label="$t('Message.Product_ProductName')" name="ProductName">
						<uni-easyinput    v-model="formData.ProductName" :disabled="true" />
					</uni-forms-item>
					<uni-forms-item required :label="$t('Message.WorkOrder_WorkGroup')" name="WorkGroupId">
						<uni-data-select :disabled="pageDisabled" :placeholder="$t('Placeholder.WorkOrder_WorkGroup')"
							:emptyTips="$t('Message.Select_NoData')" v-model="formData.WorkGroupId"
							:localdata="WorkGroupRange"></uni-data-select>
					</uni-forms-item>
					<uni-forms-item required :label="$t('Message.WorkOrder_WorkShift')" name="WorkShiftId">
						<uni-data-select :disabled="pageDisabled" :placeholder="$t('Placeholder.WorkOrder_WorkShift')"
							:emptyTips="$t('Message.Select_NoData')" v-model="formData.WorkShiftId"
							:localdata="WorkShiftRange"></uni-data-select>
					</uni-forms-item> -->
          <!-- 	<uni-forms-item :label="$t('Message.WorkOrder_LotNO')" name="LotNO">
						<uni-easyinput :disabled="pageDisabled" type="text" v-model="formData.LotNO"
							:placeholder="!pageDisabled?$t('Placeholder.WorkOrder_LotNO'):''" />
					</uni-forms-item> -->
          <!-- 	<uni-forms-item required :label="$t('Message.WorkOrder_QualifiedQty')" name="QualifiedQty">
						<uni-easyinput :disabled="pageDisabled" type="number" v-model="formData.QualifiedQty"
							:placeholder="$t('Placeholder.WorkOrder_QualifiedQty')" />
					</uni-forms-item>
					<uni-forms-item required :label="$t('Message.WorkOrder_UnQualifiedQty')" name="UnQualifiedQty">
						<uni-easyinput :disabled="pageDisabled" type="number" v-model="formData.UnQualifiedQty"
							:placeholder="$t('Placeholder.WorkOrder_UnQualifiedQty')" />
					</uni-forms-item> -->
          <!-- <uni-forms-item :required="item.IsKey" v-for="(item,index) in WoOutputPropItem" :key="index"
						:label="item.WoOutputPropName" :name="item.WoOutputPropName">
						<uni-data-select :disabled="pageDisabled" v-if="item.DataSourceType=='SelectItem'"
							:placeholder="'请选择'+item.WoOutputPropName" emptyTips="无数据" v-model="item.WoOutputPropValue"
							:localdata="item.WoOutputPropDictsArr"></uni-data-select>
						<checkbox-group :disabled="pageDisabled" @change="(val)=>changeCheck(val, item) " v-else-if="item.ValueType==1210">
							<checkbox value="1" />
						</checkbox-group>
						<uni-easyinput :disabled="pageDisabled" v-else type="text" v-model="item.WoOutputPropValue"
							:placeholder="'请输入'+item.WoOutputPropName" />

					</uni-forms-item> -->
          <uni-forms-item required label="合格数量" name="Qty">
            <uni-easyinput :disabled="pageDisabled" type="number" v-model="formData.Qty" :placeholder="$t('Placeholder.WorkOrder_Qty')" />
          </uni-forms-item>
          <uni-forms-item label="不合格数量" name="BadQty">
            <uni-easyinput :disabled="pageDisabled" type="number" v-model="formData.BadQty" :placeholder="$t('Placeholder.WorkOrder_Qty')" />
          </uni-forms-item>
          <uni-forms-item required label="日期" name="MfgCpltOrderDate">
            <uni-datetime-picker type="date" v-model="formData.MfgCpltOrderDate" placeholder=" " :disabled="pageDisabled" />
          </uni-forms-item>
          <uni-forms-item label="备注" name="Memo">
            <uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注" :disabled="pageDisabled" />
          </uni-forms-item>
        </uni-forms>
        <!-- 关联产品 -->
        <view v-if="($store.state.SystemSettingArgs&&$store.state.SystemSettingArgs.EnableProcessManagement==true)">
          <view class="item-title" v-if="OutPutInventory.length>0">{{$t('Message.WorkOrder_OutPutDetail')}}
            <view style="position: absolute;right: 17px;line-height: 55px;font-size: 16px;font-weight: bold;top:0" @click="addInventory" v-if="operation == '添加'">{{$t('Message.Operator_Add')}}</view>
          </view>
          <view class='table-out'>
            <view v-for="(item1,index1) in choosedInventoryList" :key="index1" style="border-bottom: 5px solid #f9f9f9;padding: 5px;">
              <view class="table-inventory">
                <view style="display: flex;justify-content:space-between;width: calc(100% - 30px);">
                  <view>{{$t('Message.WorkOrder_ProductName')}}</view>
                  <view style="font-weight: normal;">{{item1.InventoryName}}</view>
                </view>
                <view><text class="hp-icon-shanchu1 hp-iconfont" style="color:#999" @click="deleteItem(index1)" v-if="operation == '添加'"></text></view>
              </view>
              <view class="text-row-head" style="display: flex;">
                <view class="text-title" style="text-align: center;width:50%">
                  {{$t('Message.WorkOrder_QualifiedQty')}}
                </view>
                <view class="text-title" style="text-align: center;width:50%">
                  {{$t('Message.WorkOrder_UnQualifiedQty')}}
                </view>

              </view>
              <view class="text-row-table" style="display: flex;">
                <view class="text-title" :span="8" style="text-align: center;width:50%">
                  <input type="number" @blur="item1.QualifiedQty=parseInt(item1.QualifiedQty)" v-model="item1.QualifiedQty" class="table-input">
                </view>
                <view class="text-title" :span="8" style="text-align: center;width:50%">
                  <input type="number" @blur="item1.UnQualifiedQty=parseInt(item1.UnQualifiedQty)" v-model="item1.UnQualifiedQty" class="table-input">
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="button-out" :style="{paddingBottom:0}" v-if="!pageDisabled">
        <button @click="saveProduct" class="mybutton">{{$t('Message.Operator_Save')}}</button>
      </view>
    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message" :duration="3000"></uni-popup-message>
    </uni-popup>
    <mi-loading ref="Loading" :title="loadingText" :hasMask="true"></mi-loading>
    <!-- 选择关联产品 -->
    <product-pop :showValue2.sync="showValue0" :listData="OutPutInventory" :hasList="true" @chooseInventory="chooseInventory" :choosedInventoryList="choosedInventoryList"></product-pop>

  </view>
</template>

<script>
import miLoading from "../../js_sdk/mi-loading/mi-loading.vue"
import xsInput from "../../components/xsInput.vue"
import moment from '@/common/js/moment.js';
let timer;
export default {
  data() {
    return {
      OutPutInventory: [],
      showValue0: false,
      ProductionCompletionOrderId: "",
      loadingText: "",
      saveChoosedList: [],
      canEdit: true,
      loadingIn: false,
      formData: {},
      pageType: 1, //1 显示产品列表选择页，2 显示添加页
      choosedList: [],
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
      OrderNO: "",
      WorkGroupList: [],
      WorkShiftList: [],
      WorkGroupRange: [],
      WorkShiftRange: [],
      operation: "",
      WorkOrderId: "",
      choosedInventoryList: [],
      WorkOrderOpRcdId: "",
      WoOutputTypeList: [],
      WoOutputPropItem: [],
      pageDisabled: false,
    }
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  components: {
    xsInput,
    miLoading,
  },
  props: {
    loading: {
      type: Boolean,
      default: false
    },

  },

  onLoad(option) {
    this.option = option
    this.WorkOrderOpRcdId = option.WorkOrderOpRcdId
    // if (!this.option.ProductId) {
    // 	return
    // }
    // var sortFilter = {
    // 	sortConditions: [{
    // 		FieldName: "BomId",
    // 		Operator: "ASC"
    // 	}],
    // };
    // var filters = [];
    // filters.push({
    // 	FieldName: "ProductId",
    // 	FieldValues: [this.option.ProductId],
    // 	Operator: "Equals"
    // });
    // filters.push({
    // 	FieldName: 'BomStatus',
    // 	FieldValues: [300],
    // 	Operator: 'Or'
    // })
    // sortFilter.filterConditions = filters;
    // this.$http
    // 	.post("/api/ProcessMgmt/GetList", JSON.stringify(sortFilter))
    // 	.then(res => {
    // 		if (this.$isApiSuccess(res)) {
    // 			let result = (this.$getApiData(res) || {}).Collection;
    // 			let arr = []
    // 			let arrIDs = []
    // 			result.forEach(a => {
    // 				a.BomRelatedItem.forEach(b => {
    // 					if (b.IsCoproduct && arrIDs.indexOf(b.ProductId) == -1) { //联产品
    // 						b.InventoryId = b.ProductId
    // 						b.InventoryName = b.ProductName
    // 						b.InventoryCode = b.ProductCode
    // 						arr.push(b)
    // 						arrIDs.push(b.ProductId)
    // 					}
    // 				})
    // 			})
    // 			this.OutPutInventory = arr
    // 		}
    // 	})
  },
  watch: {

  },
  mounted() {
    // #ifdef H5
    this.barHeight = this.$store.state.sysCustomBar
    // #endif
    // this.getWorkGroup()
    // this.getWorkShift()
    if (this.option.type == '修改') {
      this.pageDisabled = false;
      this.operation = "修改";
      uni.setNavigationBarTitle({
        title: this.$t('Message.Title_Edit')
      })
      this.getById()

    } else if (this.option.type == '查看') {
      this.pageDisabled = true;
      this.operation = "查看";
      uni.setNavigationBarTitle({
        title: "查看"
      })
      this.getById()

    } else {
      this.pageDisabled = false;
      uni.setNavigationBarTitle({
        title: this.$t('Bar.WorkOrderAdd_Title')
      })
      this.operation = "添加";
      this.formData = {
        WorkOrderId: this.option.WorkOrderId,
        // ProductId: this.option.ProductId,
        // ProductName: this.option.ProductName,
        // ProductCode: this.option.ProductCode,
        Memo: "",

      }

    }
    // this.getWoOutputType()
  },
  methods: {
    changeCheck(e, item) {
      if (e.detail.value.length > 0) {
        this.$set(item, "WoOutputPropValue", 1)
      } else {
        this.$set(item, "WoOutputPropValue", 0)
      }
    },
    changeWoOutputType(n) {
      if (this.formData.WoOutputTypeId) {
        this.$http.post("/api/WoOutputProp/GetPropTmplByTypeId?id=" + this.formData
          .WoOutputTypeId).then(res => {
            if (this.$isApiSuccess(res)) {
              let result = this.$getApiData(res)
              if (n != -1) { //新增选择的时候
                result.forEach(item => {
                  this.$set(item, "WoOutputPropValue", "")
                })
                this.WoOutputPropItem = result
              } else { //编辑和查看的时候
                this.formData.WoOutputPropItem.forEach(a => {
                  let obj = result.find(b => {
                    return b.WoOutputPropId == a
                      .WoOutputPropId
                  })
                  if (obj) {
                    this.$set(a, "DataSourceType", obj.DataSourceType)
                    this.$set(a, "IsKey", obj.IsKey)
                    this.$set(a, "WoOutputPropDicts", obj.WoOutputPropDicts)
                    this.$set(a, "ValueType", obj.ValueType)
                  }
                })
                this.WoOutputPropItem = this.formData.WoOutputPropItem
              }
              this.WoOutputPropItem.forEach(a => {
                if (a.WoOutputPropDicts && a.DataSourceType ==
                  'SelectItem') {
                  let arr = []
                  a.WoOutputPropDicts.forEach(item => {
                    arr.push({
                      value: (item
                        .WoOutputPropDictValue),
                      text: item
                        .WoOutputPropDictValue
                    })
                  })
                  this.$set(a, "WoOutputPropDictsArr", arr)
                }
              })
            } else {
              this.$message.error(this.resMessage(res.message));
            }
          })
      } else {
        this.WoOutputPropItem = []
      }
    },
    getWoOutputType() {
      return new Promise(resolve => {
        this.$http.post("/api/WoOutputProp/GetTypeList").then(res => {
          if (this.$isApiSuccess(res)) {
            let result = this.$getApiData(res)
            let arr = []
            result.forEach(item => {
              arr.push({
                value: parseInt(item.WoOutputTypeId),
                text: item.WoOutputTypeName
              })
            })
            this.WoOutputTypeList = arr
            if (!this.WorkOrderOpRcdId && this.WoOutputTypeList.length == 1) { //新增
              this.$set(this.formData, "WoOutputTypeId", this.WoOutputTypeList[0].value)
              this.changeWoOutputType()
            }
            resolve()
          } else {
            this.type = "error";
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })
      })
    },
    getById() {

      this.$http.get("/api/workorderOpRcd/getbyid?id=" + this.WorkOrderOpRcdId).then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          this.formData = result
          // this.formData.WoOutputTypeId=1/////
          this.changeWoOutputType(-1)
          this.WoOutputPropItem = []
        }
      })
    },
    deleteItem(index) {
      let doc = this
      uni.showModal({
        title: '提示',
        content: '确定删除吗？',
        success: function (res) {
          if (res.confirm) {

            doc.$set(doc.choosedInventoryList[index], "Quantity", 0)
            doc.choosedInventoryList.splice(index, 1)
          } else if (res.cancel) { }
        }
      });
    },
    addInventory() {
      this.showValue0 = true

    },
    chooseInventory(list) {
      let arr = JSON.parse(JSON.stringify(list))
      arr.forEach((item, index) => {
        this.$set(item, "QualifiedQty", "")
        this.$set(item, "UnQualifiedQty", "")
      })
      this.choosedInventoryList = JSON.parse(JSON.stringify(arr))
    },
    getWorkGroup() {
      this.$http.post("/api/WorkGroup/GetList", "{}").then(res => {
        if (this.$isApiSuccess(res)) {
          this.WorkGroupList = (this.$getApiData(res) || {}).Collection
          let arr = []
          this.WorkGroupList.forEach(item => {
            arr.push(item.WorkGroupName)
          })
          this.WorkGroupRange = this.WorkGroupList.map(function (item) {
            return {
              text: item.WorkGroupName,
              value: item.WorkGroupId
            }
          })
          if (this.WorkGroupList.length == 0) {
            this.type = 'warn';
            this.message = this.$t("Notice.WorkOrder_NoWorkGroup");
            this.$refs.popup.open();
            return
          }
        }
      })
    },
    getWorkShift() {
      this.$http.post("/api/MasterData/GetWorkshiftList", "{}").then(res => {
        if (this.$isApiSuccess(res)) {
          this.WorkShiftList = (this.$getApiData(res) || {}).Collection
          this.WorkShiftRange = this.WorkShiftList.map(function (item) {
            return {
              text: item.WorkShiftName,
              value: item.WorkShiftId
            }
          })
          let arr = []
          this.WorkShiftList.forEach(item => {
            let current = moment().format("HH:mm:ss")
            let StartTime = item.StartTime
            let EndTime = item.EndTime

            if (!item.IsCrossDay) {
              let is1 = this.compareTime(current, StartTime)
              let is2 = this.compareTime(EndTime, current)
              if (is1 == 1 && is2 == 1 && !this.WorkOrderOpRcdId) {
                this.$set(this.formData, 'WorkShiftId', item.WorkShiftId)
                // this.$set(this.formData, 'WorkShiftName', item.WorkShiftName)
                // this.changeValue1(item.WorkShiftName, "WorkShiftName")
              }
            } else if (item.IsCrossDay) {
              let is1 = this.compareTime(EndTime, current)
              let is2 = this.compareTime(current, StartTime)
              if (is1 == 1 || is2 == 1 && !this.WorkOrderOpRcdId) {
                this.$set(this.formData, 'WorkShiftId', item.WorkShiftId)
                // this.$set(this.formData, 'WorkShiftName', item.WorkShiftName)
                // this.changeValue1(item.WorkShiftName, "WorkShiftName")
                // this.$set(this.formData, 'WorkShiftId', item.WorkShiftId)
              }
            }
            arr.push(item.WorkShiftName)
          })

          if (this.WorkShiftList.length == 0) {
            this.type = 'warn';
            this.message = this.$t("Notice.WorkOrder_NoWorkShift");
            this.$refs.popup.open();
            return
          }
        }
      })
    },
    compareTime(time1, time2) {
      const t1 = time1.split(':');
      const t2 = time2.split(':');

      const seconds1 = t1[0] * 3600 + t1[1] * 60 + t1[2] * 1;
      const seconds2 = t2[0] * 3600 + t2[1] * 60 + t2[2] * 1;

      if (seconds1 < seconds2) {
        return -1;
      } else if (seconds1 >= seconds2) {
        return 1;
      }
    },
    changeValue1(newv, value) {
      this.$set(this.formData, value, newv)
      if (value == "WorkGroupName") {
        let changed = false
        this.WorkGroupList.forEach(item => {
          if (item.WorkGroupName == newv) {
            this.$set(this.formData, "WorkGroupId", item.WorkGroupId)
          }
        })
      }
      if (value == "WorkShiftName") {
        let changed = false
        this.WorkShiftList.forEach(item => {
          if (item.WorkShiftName == newv) {
            this.$set(this.formData, "WorkShiftId", item.WorkShiftId)
          }
        })
      }
    },
    WorkGroupChange(e) {
      console.log(e)
    },
    clickContainer() { },

    saveProduct() {
      // if (!this.formData.WoOutputTypeId) {
      // 	this.type = "warn";
      // 	this.message = "请选择报工类型"
      // 	this.$refs.popup.open()
      // 	return
      // }
      // if (!this.formData.WorkGroupId) {
      // 	this.type = 'warn';
      // 	this.message = this.$t("Placeholder.WorkOrder_WorkGroup")
      // 	this.$refs.popup.open()
      // 	return
      // }
      // if (!this.formData.WorkShiftId) {
      // 	this.type = 'warn';
      // 	this.message = this.$t("Placeholder.WorkOrder_WorkShift")
      // 	this.$refs.popup.open()
      // 	return
      // }
      if (!this.formData.Qty) {
        this.type = 'warn';
        this.message = this.$t("Placeholder.WorkOrder_Qty")
        this.$refs.popup.open()
        return
      }
      if (!this.formData.MfgCpltOrderDate) {
        this.type = 'warn';
        this.message = this.$t("Placeholder.WorkOrder_DateTime")
        this.$refs.popup.open()
        return
      }
      for (let i = 0; i < this.WoOutputPropItem.length; i++) {
        if (this.WoOutputPropItem[i].IsKey && !this.WoOutputPropItem[i].WoOutputPropValue) {
          this.type = "warn";
          this.message = "请填写" + this.WoOutputPropItem[i].WoOutputPropName
          this.$refs.popup.open()
          return
        }
      }
      for (let i = 0; i < this.choosedInventoryList.length; i++) {
        if (!this.choosedInventoryList[i].QualifiedQty || this.choosedInventoryList[i].QualifiedQty == 0) {
          this.type = 'warn';
          this.message = this.$t("Notice.WorkOrder_The") + (i + 1) + this.$t(
            "Notice.WorkOrder_QualifiedQty");
          this.$refs.popup.open();
          return
        }
      }
      if (!this.canEdit) {
        return
      }
      this.formData.Qty = this.formData.Qty ? parseFloat(this.formData.Qty) : 0
      this.formData.BadQty = this.formData.BadQty ? parseFloat(this.formData.BadQty) : 0
      // this.formData.UnQualifiedQty = this.formData.UnQualifiedQty ? parseFloat(this.formData.UnQualifiedQty) : 0
      // this.formData.QualifiedQty = this.formData.QualifiedQty ? parseFloat(this.formData.QualifiedQty) : 0
      // this.formData.Quantity = parseFloat(this.formData.UnQualifiedQty) + parseFloat(this.formData.QualifiedQty)
      // this.formData.OperateUserId = uni.getStorageSync("UserId")
      // this.formData.OperateDateTime = moment().format("YYYY-MM-DD HH:mm:ss")
      // this.formData.WoOutputPropItem = this.WoOutputPropItem
      let arr = []
      arr.push(this.formData)
      this.choosedInventoryList.forEach(a => {
        let obj = JSON.parse(JSON.stringify(this.formData))
        obj.ProductId = a.ProductId
        obj.ProductCode = a.ProductCode
        obj.ProductName = a.ProductName
        obj.QualifiedQty = a.QualifiedQty
        obj.UnQualifiedQty = a.UnQualifiedQty ? a.UnQualifiedQty : 0
        arr.push(obj)
      })
      this.canEdit = false
      let url = this.WorkOrderOpRcdId ? "/api/workorderOpRcd/Update" : "/api/workorderOpRcd/Create"
      this.$http.post(url, JSON.stringify(this.formData)).then(res => {
        if (this.$isApiSuccess(res)) {
          this.canEdit = true
          this.type = 'success';
          this.message = this.$t("Notice.Success_Save");
          this.$refs.popup.open();
          uni.$emit("refreshOutPut")
          uni.$emit("refreshCompletion")
          uni.$emit("refreshWorkOrder")
          setTimeout(function () {
            uni.navigateBack({
              delta: 1
            });
          }, 800)

        } else {
          this.canEdit = true
          this.type = 'error';
          this.message = ""
          this.$refs.popup.open()
        }
      })
    }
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
  border-radius: 16px;
}

.search-input {
  position: absolute;
  height: 100%;
  line-height: 32px;
  left: 16px;
  right: 10px;
  top: 0;
}

.search-input uni-input {
  height: 32px;
  line-height: 32px;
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
  margin-right: 10px;
  color: #dadada;
  font-size: 16px;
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
  height: 40px;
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
  height: 40px;
  line-height: 40px;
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

.text-row-head {
  display: flex;
}

.text-row-head .text-title {
  color: #333;
  font-size: 14px;
  font-weight: bold;
  padding: 8px 10px;
}

.text-row-table {
  display: flex;
}

.text-row-table .text-title {
  color: #333;
  font-size: 14px;
  padding: 3px 16px !important;
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-inventory {
  position: relative;
  padding: 10px 18px 8px 18px;
  font-weight: bold;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
}

.table-inventory:after {
  position: absolute;
  bottom: 0;
  left: 14px;
  right: 14px;
  content: "";
  height: 1px;
  border-top: 1px solid #f3f3f3;
}

.table-input {
  border: 1px solid #d2d2d2;
  border-radius: 5px;
  height: 30px;
  text-align: center;
  font-size: 14px;
  width: 80%;
}

.item-title {
  position: relative;
  height: 55px;
  line-height: 55px;
  font-size: 16px;
  font-weight: bold;
  color: #000;
  padding-left: 17px;
}

.item-title:after {
  position: absolute;
  left: 17px;
  right: 17px;
  bottom: 0;
  content: "";
  border-bottom: 1px solid #f3f3f3;
}

>>> .uni-table-td,
>>> .uni-table-th {
  border-bottom: 1px solid #f3f3f3;
}

>>> .uni-table-th {
  color: #333;
}

.table-input {
  border: 1px solid #d2d2d2;
  border-radius: 5px;
  height: 30px;
  text-align: center;
  font-size: 14px;
}

.text-row-head .text-title {
  color: #333;
  font-size: 14px;
  font-weight: bold;
  padding: 8px 10px;
}

.text-row-table .text-title {
  color: #333;
  font-size: 14px;
  font-weight: bold;
  padding: 3px 16px !important;
}

.table-inventory {
  position: relative;
  padding: 10px 18px 8px 18px;
  font-weight: bold;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
}

.table-inventory:after {
  position: absolute;
  bottom: 0;
  left: 14px;
  right: 14px;
  content: "";
  height: 1px;
  border-top: 1px solid #f3f3f3;
}

.class0 {
  position: relative;
  height: 44px;
  line-height: 44px;
  padding: 0 12px;
  font-size: 14px;
}

.class0:after {
  position: absolute;
  content: "";
  left: 8px;
  right: 8px;
  height: 1px;
  background-color: #f3f3f3;
  bottom: 0;
}

.class2 {
  color: grey;
}

.container {
  background-color: #ffffff;
  position: absolute;
  width: 100%;
  height: 100%;
  padding-bottom: 80px;
  overflow: auto;
  box-sizing: border-box;
}
</style>