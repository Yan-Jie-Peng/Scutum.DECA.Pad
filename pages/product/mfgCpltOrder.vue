<template>
  <view>
    <view>
      <view class="container form-container ">
        <uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="100px" label-align="right" class="form-container-has-btn" style="padding-top: 10px;">

          <uni-forms-item required label="报工时间" name="WorkCpltOrderDate">
            <uni-datetime-picker type="date" v-model="formData.WorkCpltOrderDate" placeholder=" " :disabled="pageDisabled" />
          </uni-forms-item>
          <uni-forms-item required label="生产工单" name="WorkOrderNo">
            <uni-easyinput :class="pageDisabled||WorkOrderId? '' : 'input-readonly input-readonly-suffix'" type="text" suffixIcon="search" @iconClick="openWorkOrderPop" v-model="formData.WorkOrderNo" placeholder="请选择生产工单" disabled />
          </uni-forms-item>
          <uni-forms-item label="生产中心" name="WorkCenterName">
            <uni-easyinput v-model="formData.WorkCenterName" :disabled="true" />
          </uni-forms-item>
          <uni-forms-item :label="$t('Message.Product_ProductCode')" name="ProductCode">
            <uni-easyinput v-model="formData.ProductCode" :disabled="true" />
          </uni-forms-item>
          <uni-forms-item :label="$t('Message.Product_ProductName')" name="ProductName">
            <uni-easyinput v-model="formData.ProductName" :disabled="true" />
          </uni-forms-item>
          <uni-forms-item label="产品规格" name="ProductModelNo">
            <uni-easyinput v-model="formData.ProductModelNo" :disabled="true" />
          </uni-forms-item>
          <!-- 	<uni-forms-item required :label="$t('Message.WorkOrder_WorkGroup')" name="WorkGroupId">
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

          <uni-forms-item required label="合格数量" name="Qty">
            <view class="qty-row">
              <uni-easyinput :disabled="pageDisabled" type="number" v-model="formData.Qty" :placeholder="$t('Placeholder.WorkOrder_Qty')" />
              <view v-if="!pageDisabled" class="auto-read-btn" @click="autoReadQty">读取</view>
            </view>
          </uni-forms-item>
          <uni-forms-item label="不合格数量" name="BadQty">
            <uni-easyinput :disabled="pageDisabled" type="number" v-model="formData.BadQty" :placeholder="$t('Placeholder.WorkOrder_Qty')" />
          </uni-forms-item>
          <uni-forms-item required label="报工人" name="OpUserName">
            <uni-easyinput :class="pageDisabled ? '' : 'input-readonly input-readonly-suffix'" type="text"
              suffixIcon="search" @iconClick="openUserPop" v-model="formData.OpUserName" placeholder="请选择报工人"
              disabled />
          </uni-forms-item>
          <uni-forms-item label="备注" name="Memo">
            <uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注" :disabled="pageDisabled" />
          </uni-forms-item>
        </uni-forms>
      <view class="button-out"  v-if="!pageDisabled"  style="padding-bottom: env(safe-area-inset-bottom)">
        <button @click="saveProduct" class="mybutton">{{$t('Message.Operator_Submit')}}</button>
      </view>
      </view>
    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message" :duration="3000"></uni-popup-message>
    </uni-popup>
    <mi-loading ref="Loading" :title="loadingText" :hasMask="true"></mi-loading>
    <!-- 选择关联产品 -->
    <!-- <product-pop :showValue2.sync="showValue0" :listData="OutPutInventory" :hasList="true" @chooseInventory="chooseInventory" :choosedInventoryList="choosedInventoryList"></product-pop> -->
    <work-order-pop :showValue2.sync="showWorkOrderPop" @chooseData="onWorkOrderChoose" :choosedDataList="choosedWorkOrderList"></work-order-pop>
    <user-pop :showValue2.sync="showUserPop" @chooseUser="onUserChoose" :choosedUserList="choosedUserList"
      :IsSingle="true" :filterList="userFilterList"></user-pop>

  </view>
</template>

<script>
import WorkOrderPop from '@/components/WorkOrderPop.vue';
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
      formData: {
        Memo: "",
        WorkCpltOrderDate: ""
      },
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
      WorkCpltOrderId: "",
      WoOutputTypeList: [],
      WoOutputPropItem: [],
      pageDisabled: false,
      showWorkOrderPop: false,
      choosedWorkOrderList: [],
      showUserPop: false,
      choosedUserList: [],
      rules: {
        WorkOrderNo: {
          rules: [{
            required: true,
            errorMessage: '请选择生产工单',
          },],
        },
        Qty: {
          rules: [{
            required: true,
            errorMessage: '请填写合格数',
          },],
        },
        WorkCpltOrderDate: {
          rules: [{
            required: true,
            errorMessage: '请填写报工时间',
          },],
        },
        OpUserName: {
          rules: [{
            required: true,
            errorMessage: '请选择报工人',
          },],
        },
      }

    }
  },
  computed: {
    i18n() {
      return this.$t('Service')
    },
    userFilterList() {
      const deptId = this.formData && this.formData.DeptId
      if (deptId == null || deptId === '') return []
      return [{
        FieldName: 'DeptId',
        FieldValues: [deptId],
        Operator: 'Equals'
      }]
    }
  },
  components: {
    WorkOrderPop,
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
    this.WorkCpltOrderId = option.id
    if (this.option.type == '编辑') {
      this.pageDisabled = false;
      this.operation = "编辑";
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
        title: "添加"
      })
      this.operation = "添加";
      if (option.WorkOrderId) {
        this.WorkOrderId = option.WorkOrderId
        this.loadWorkOrderInfo(option.WorkOrderId);
      }
      this.$set(this.formData, "WorkCpltOrderDate", this.$moment().format("YYYY-MM-DD"))
    }
  },
  watch: {

  },
  mounted() {
    // #ifdef H5
    this.barHeight = this.$store.state.sysCustomBar
    // #endif
    // this.getWorkGroup()
    // this.getWorkShift()

    // this.getWoOutputType()
  },
  methods: {
    openUserPop() {
      if (this.pageDisabled) return
      const deptId = this.formData && this.formData.DeptId
      if (deptId == null || deptId === '') {
        this.type = 'warn'
        this.message = '该工单未设置部门'
        this.$refs.popup.open()
        return
      }
      this.choosedUserList = this.formData.OpUserId ? [{
        UserId: this.formData.OpUserId,
        UserName: this.formData.OpUserName
      }] : []
      this.showUserPop = true
    },
    onUserChoose(list) {
      if (!list || list.length === 0) return
      this.$set(this.formData, 'OpUserId', list[0].UserId)
      this.$set(this.formData, 'OpUserName', list[0].UserName)
      this.choosedUserList = list
    },
    applyDefaultReporter(deptId) {
      if (deptId == null || deptId === '') return Promise.resolve()
      const preferredId = uni.getStorageSync('UserId')
      const sortFilter = {
        FilterConditions: [
          { FieldName: 'IsDelete', FieldValues: [false], Operator: 'Equals' },
          { FieldName: 'IsEnable', FieldValues: [true], Operator: 'Equals' },
          { FieldName: 'DeptId', FieldValues: [deptId], Operator: 'Equals' },
        ],
      }
      return this.$http.post('/api/SystemMgmt/GetUserList', JSON.stringify(sortFilter)).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const list = (this.$getApiData(res) || {}).Collection || []
        const matched = list.find((u) => String(u.UserId) === String(preferredId))
        if (matched) {
          this.$set(this.formData, 'OpUserId', matched.UserId)
          this.$set(this.formData, 'OpUserName', matched.UserName || '')
          this.choosedUserList = [matched]
        } else if (list.length === 1) {
          this.$set(this.formData, 'OpUserId', list[0].UserId)
          this.$set(this.formData, 'OpUserName', list[0].UserName || '')
          this.choosedUserList = [list[0]]
        }
      }).catch(() => { })
    },
    resolveAndApplyReporter(workOrderId, knownDeptId) {
      const apply = (deptId) => {
        if (deptId != null && deptId !== '') {
          this.$set(this.formData, 'DeptId', deptId)
          return this.applyDefaultReporter(deptId)
        }
        return Promise.resolve()
      }
      if (knownDeptId != null && knownDeptId !== '') {
        return apply(knownDeptId)
      }
      if (!workOrderId) return Promise.resolve()
      return this.$http.get('/api/OrderMgmt/getWorkOrderById?id=' + workOrderId).then((res) => {
        if (this.$isApiSuccess(res)) {
          const row = this.$getApiData(res) || {}
          return apply(row.DeptId)
        }
      }).catch(() => { })
    },
    autoReadQty() {
      const workOrderId = this.formData.WorkOrderId || this.WorkOrderId;
      if (!workOrderId) {
        this.type = 'warn';
        this.message = '请先选择生产工单';
        this.$refs.popup.open();
        return;
      }
      this.$http.post('/api/OrderMgmt/GetWorkOrderAutoCpltQty', JSON.stringify([Number(workOrderId)])).then(res => {
        if (this.$isApiSuccess(res)) {
          const list = this.$getApiData(res) || [];
          const dto = list[0];
          if (!dto || dto.CurrentCpltQty == null || dto.CurrentCpltQty === '') {
            this.type = 'warn';
            this.message = '未获取到报工数量';
            this.$refs.popup.open();
            return;
          }
          this.showAutoCpltConfirm(dto, (qty) => {
            this.$set(this.formData, 'Qty', qty);
          });
        } else {
          this.type = 'error';
          this.message = this.$errorMsg(this.$getApiBody(res)) || '读取失败';
          this.$refs.popup.open();
        }
      }).catch((e) => {
        this.type = 'error';
        this.message = (this.$errorMsg && this.$errorMsg(this.$getApiBody(e))) || '读取失败';
        this.$refs.popup.open();
      });
    },
    showAutoCpltConfirm(dto, onConfirm) {
      const content = '开始生产时间：' + this.formatAutoTime(dto.LastestProductDateTime) + '\n' +
        '最新报工时间：' + this.formatAutoTime(dto.LastestCpltDateTime) + '\n' +
        '自动采集数量：' + dto.CurrentCpltQty;
      uni.showModal({
        title: '读取报工数量',
        content: content,
        success: (res) => {
          if (res.confirm && onConfirm) {
            onConfirm(dto.CurrentCpltQty);
          }
        }
      });
    },
    formatAutoTime(val) {
      if (val == null || val === '') return '--';
      const m = this.$moment(val);
      return m && m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : String(val);
    },
    loadWorkOrderInfo(workOrderId) {
      if (!workOrderId) return;
      this.$http.get('/api/OrderMgmt/getWorkOrderById?id=' + workOrderId).then(res => {
        if (this.$isApiSuccess(res)) {
          let row = this.$getApiData(res) || {};
          this.$set(this.formData, 'WorkOrderId', row.WorkOrderId);
          this.$set(this.formData, 'WorkOrderNo', row.WorkOrderNo);
          this.$set(this.formData, 'WorkCenterId', row.WorkCenterId);
          this.$set(this.formData, 'WorkCenterName', row.WorkCenterName);
          this.$set(this.formData, 'ProductId', row.ProductId);
          this.$set(this.formData, 'ProductCode', row.ProductCode);
          this.$set(this.formData, 'ProductName', row.ProductName);
          this.$set(this.formData, 'ProductModelNo', row.ProductModelNo);
          this.$set(this.formData, 'DeptId', row.DeptId);
          this.applyDefaultReporter(row.DeptId)
        }
      }).catch(() => { });
    },
    openWorkOrderPop() {
      if (this.pageDisabled || this.WorkOrderId) return;
      this.choosedWorkOrderList = this.formData.WorkOrderId ? [{
        WorkOrderId: this.formData.WorkOrderId,
        WorkOrderNo: this.formData.OrderNo
      }] : [];
      this.showWorkOrderPop = true;
    },
    onWorkOrderChoose(list) {
      if (!list || list.length === 0) return;
      const row = list[0];
      this.$set(this.formData, 'WorkOrderId', row.WorkOrderId);
      this.$set(this.formData, 'WorkOrderNo', row.WorkOrderNo);
      this.$set(this.formData, 'ProductCode', row.ProductCode);
      this.$set(this.formData, 'ProductId', row.ProductId);
      this.$set(this.formData, 'ProductName', row.ProductName);
      this.$set(this.formData, 'ProductModelNo', row.ProductModelNo);
      this.$set(this.formData, 'WorkCenterId', row.WorkCenterId);
      this.$set(this.formData, 'WorkCenterName', row.WorkCenterName);
      this.$set(this.formData, 'DeptId', row.DeptId);
      this.$set(this.formData, 'OpUserId', null);
      this.$set(this.formData, 'OpUserName', '');
      this.choosedUserList = [];
      this.choosedWorkOrderList = list;
      this.resolveAndApplyReporter(row.WorkOrderId, row.DeptId)
    },

    getById() {
      this.$http.get("/api/OrderMgmt/GetWorkCpltOrderById?id=" + this.WorkCpltOrderId).then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          this.formData = result
          if (result.OpUserId) {
            this.choosedUserList = [{
              UserId: result.OpUserId,
              UserName: result.OpUserName || ''
            }]
          }
          if ((result.DeptId == null || result.DeptId === '') && result.WorkOrderId) {
            this.loadWorkOrderDeptId(result.WorkOrderId)
          }
        }
      })
    },
    loadWorkOrderDeptId(workOrderId) {
      if (!workOrderId) return
      this.$http.get('/api/OrderMgmt/getWorkOrderById?id=' + workOrderId).then(res => {
        if (this.$isApiSuccess(res)) {
          const row = this.$getApiData(res) || {}
          this.$set(this.formData, 'DeptId', row.DeptId)
        }
      }).catch(() => { })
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
    // getWorkGroup() {
    // 	this.$http.post("/api/WorkGroup/GetList", "{}").then(res => {
    // 		if (this.$isApiSuccess(res)) {
    // 			this.WorkGroupList = (this.$getApiData(res) || {}).Collection
    // 			let arr = []
    // 			this.WorkGroupList.forEach(item => {
    // 				arr.push(item.WorkGroupName)
    // 			})
    // 			this.WorkGroupRange = this.WorkGroupList.map(function(item) {
    // 				return {
    // 					text: item.WorkGroupName,
    // 					value: item.WorkGroupId
    // 				}
    // 			})
    // 			if (this.WorkGroupList.length == 0) {
    // 				this.type = 'warn';
    // 				this.message = this.$t("Notice.WorkOrder_NoWorkGroup");
    // 				this.$refs.popup.open();
    // 				return
    // 			}
    // 		}
    // 	})
    // },
    // getWorkShift() {
    // 	this.$http.post("/api/MasterData/GetWorkshiftList", "{}").then(res => {
    // 		if (this.$isApiSuccess(res)) {
    // 			this.WorkShiftList = (this.$getApiData(res) || {}).Collection
    // 			this.WorkShiftRange = this.WorkShiftList.map(function(item) {
    // 				return {
    // 					text: item.WorkShiftName,
    // 					value: item.WorkShiftId
    // 				}
    // 			})
    // 			let arr = []
    // 			this.WorkShiftList.forEach(item => {
    // 				let current = moment().format("HH:mm:ss")
    // 				let StartTime = item.StartTime
    // 				let EndTime = item.EndTime

    // 				if (!item.IsCrossDay) {
    // 					let is1 = this.compareTime(current, StartTime)
    // 					let is2 = this.compareTime(EndTime, current)
    // 					if (is1 == 1 && is2 == 1 && !this.WorkCpltOrderId) {
    // 						this.$set(this.formData, 'WorkShiftId', item.WorkShiftId)
    // 						// this.$set(this.formData, 'WorkShiftName', item.WorkShiftName)
    // 						// this.changeValue1(item.WorkShiftName, "WorkShiftName")
    // 					}
    // 				} else if (item.IsCrossDay) {
    // 					let is1 = this.compareTime(EndTime, current)
    // 					let is2 = this.compareTime(current, StartTime)
    // 					if (is1 == 1 || is2 == 1 && !this.WorkCpltOrderId) {
    // 						this.$set(this.formData, 'WorkShiftId', item.WorkShiftId)
    // 						// this.$set(this.formData, 'WorkShiftName', item.WorkShiftName)
    // 						// this.changeValue1(item.WorkShiftName, "WorkShiftName")
    // 						// this.$set(this.formData, 'WorkShiftId', item.WorkShiftId)
    // 					}
    // 				}
    // 				arr.push(item.WorkShiftName)
    // 			})

    // 			if (this.WorkShiftList.length == 0) {
    // 				this.type = 'warn';
    // 				this.message = this.$t("Notice.WorkOrder_NoWorkShift");
    // 				this.$refs.popup.open();
    // 				return
    // 			}
    // 		}
    // 	})
    // },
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
      if (!this.canEdit) {
        return
      }

      this.$refs.form.validate().then(res => {
        this.formData.Qty = this.formData.Qty ? parseFloat(this.formData.Qty) : 0
        this.formData.BadQty = this.formData.BadQty ? parseFloat(this.formData.BadQty) : 0
        if (!this.formData.OpUserId) {
          this.type = 'warn'
          this.message = '请选择报工人'
          this.$refs.popup.open()
          return
        }
        this.formData.OpDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")

        this.canEdit = false
        let url = this.WorkCpltOrderId ? "/api/OrderMgmt/UpdateWorkCpltOrder" :
          "/api/OrderMgmt/CreateWorkCpltOrder"
        this.$http.post(url, JSON.stringify(this.formData)).then(res => {
          if (this.$isApiSuccess(res)) {
            this.canEdit = true
            this.type = 'success';
            this.message = this.$t("Notice.Success_Save");
            this.$refs.popup.open();
            uni.$emit("refreshWorkCpltOrder")
            const workOrderId = this.formData.WorkOrderId || this.WorkOrderId
            if (workOrderId) {
              uni.$emit('refreshWorkOrder', workOrderId)
            }
            this.afterSaveCheckFinish(workOrderId)
          } else {
            this.canEdit = true
            this.type = 'error';
            this.message = ""
            this.$refs.popup.open()
          }
        })
      })


    },
    navigateBackSoon() {
      setTimeout(() => {
        uni.navigateBack({
          delta: 1
        })
      }, 800)
    },
    callCpltWorkOrder(workOrderId) {
      const userId = uni.getStorageSync('UserId')
      const url = '/api/OrderMgmt/CpltWorkOrder?id=' + workOrderId + '&userId=' + userId
      return this.$http.get(url).then(res => {
        if (this.$isApiSuccess(res)) {
          this.type = 'success'
          this.message = '完工成功'
          this.$refs.popup.open()
          uni.$emit("refreshWorkCpltOrder")
          uni.$emit('refreshWorkOrder', workOrderId)
        } else {
          this.type = 'error'
          this.message = this.$errorMsg(this.$getApiBody(res)) || '完工失败'
          this.$refs.popup.open()
        }
      }).catch(() => {
        this.type = 'error'
        this.message = '完工失败'
        this.$refs.popup.open()
      })
    },
    afterSaveCheckFinish(workOrderId) {
      if (!workOrderId) {
        this.navigateBackSoon()
        return
      }
      this.$http.get('/api/OrderMgmt/getWorkOrderById?id=' + workOrderId).then(res => {
        if (!this.$isApiSuccess(res)) {
          this.navigateBackSoon()
          return
        }
        const row = this.$getApiData(res) || {}
        const status = Number(row.WorkOrderStatus)
        const cpltQty = Number(row.CpltQty) || 0
        const qty = Number(row.Qty) || 0
        if (status === 300 || cpltQty < qty) {
          this.navigateBackSoon()
          return
        }
        uni.showModal({
          title: '提示',
          content: '工单数量已达标，是否完工',
          success: (modalRes) => {
            if (modalRes.confirm) {
              this.callCpltWorkOrder(workOrderId).finally(() => {
                this.navigateBackSoon()
              })
            } else {
              this.navigateBackSoon()
            }
          }
        })
      }).catch(() => {
        this.navigateBackSoon()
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

.qty-row {
  display: flex;
  align-items: center;
  width: 100%;
}

.qty-row /deep/ .uni-easyinput {
  flex: 1;
  min-width: 0;
}

.auto-read-btn {
  flex-shrink: 0;
  margin-left: 8px;
  height: 36px;
  line-height: 36px;
  padding: 0 12px;
  font-size: 13px;
  color: #dc3040;
  border: 1px solid #dc3040;
  border-radius: 4px;
  background: #fff;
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