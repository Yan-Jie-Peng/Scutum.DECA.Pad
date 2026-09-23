<template>
	<view class="container form-container batch-page">
		<scroll-view scroll-x scroll-y class="batch-table-scroll form-container-has-btn" :style="{ height: scrollHeight + 'px' }">
			<view class="batch-table" v-if="rowList.length > 0">
				<view class="batch-table-head">
					<view class="col" style="flex:1.4;min-width:145px;text-align:left;padding-left:8px">生产中心</view>
					<view class="col" style="flex:1.6;min-width:140px;text-align:left;padding-left:8px">ERP工单号</view>
					<view class="col" style="flex:2.2;min-width:160px;text-align:left;padding-left:8px">产品编码</view>
					<view class="col" style="flex:0.8;min-width:62px">状态</view>
					<view class="col" style="flex:2.4;min-width:210px;padding-left:8px;padding-right:8px">进度</view>
					<view class="col col-edit-head" style="flex:1.8;min-width:150px">合格数量</view>
					<view class="col col-edit-head" style="flex:1.2;min-width:80px">不合格数量</view>
					<view class="col col-edit-head" style="flex:1.2;min-width:80px">报工人</view>
					<view class="col" style="flex:0 0 28px;min-width:28px;padding:4px 0"></view>
				</view>
				<view class="batch-table-row" v-for="(item, index) in rowList" :key="item.WorkOrderId"
					:class="{ 'row-disabled': item.submitStatus === 'success' }">
					<view class="col" style="flex:1.4;min-width:145px;text-align:left;padding-left:8px">{{ item.WorkCenterName || '-' }}</view>
					<view class="col" style="flex:1.6;min-width:140px;text-align:left;padding-left:8px">{{ item.MfgOrderNo || '-' }}</view>
					<view class="col" style="flex:2.2;min-width:160px;text-align:left;padding-left:8px">{{ item.ProductCode || '-' }}</view>
					<view class="col" style="flex:0.8;min-width:62px">
						<view class="state-item" :state="item.WorkOrderStatus">{{ getWorkOrderStatusText(item.WorkOrderStatus) }}</view>
					</view>
					<view class="col" style="flex:2.4;min-width:210px;padding-left:8px;padding-right:8px">
						<view class="progress-wrap">
							<progress class="progress-bar" :percent="getPercent(item.CpltQty, item.Qty)" stroke-width="8"
								:activeColor="getProgressColor(item.CpltQty, item.Qty)" backgroundColor="#e5e7eb" :show-info="false" />
							<text class="progress-text">{{ formatNumber(item.CpltQty) }} / {{ formatNumber(item.Qty) }}</text>
						</view>
					</view>
					<view class="col" style="flex:1.8;min-width:150px">
						<view class="qty-cell">
							<uni-easyinput type="number" v-model="item.inputQty" :disabled="item.submitStatus === 'success'"
								:placeholder="$t('Placeholder.WorkOrder_Qty')" :clearable="false" />
							<text v-if="item.submitStatus !== 'success'" class="auto-read-btn" @click="autoReadQty(item)">读取</text>
						</view>
					</view>
					<view class="col" style="flex:1.2;min-width:80px">
						<uni-easyinput type="number" v-model="item.inputBadQty" :disabled="item.submitStatus === 'success'"
							:placeholder="$t('Placeholder.WorkOrder_Qty')" :clearable="false" />
					</view>
					<view class="col" style="flex:1.2;min-width:80px">
						<uni-easyinput
							:class="item.submitStatus === 'success' ? '' : 'input-readonly input-readonly-suffix'"
							type="text" suffixIcon="search" @iconClick="openUserPop(index)"
							v-model="item.OpUserName" placeholder="请选择报工人" disabled />
					</view>
					<view class="col col-result" style="flex:0 0 28px;min-width:28px;padding:4px 0">
						<text v-if="item.submitStatus === 'success'" class="result-ok">✓</text>
						<text v-else-if="item.submitStatus === 'fail'" class="result-fail">×</text>
					</view>
				</view>
			</view>
			<view v-else class="noList">
				<no-data></no-data>
			</view>
		</scroll-view>

		<view class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button class="mybutton" :disabled="submitting" @click="onSubmit">提交</button>
		</view>

		<user-pop :showValue2.sync="showUserPop" @chooseUser="onUserChoose" :choosedUserList="choosedUserList"
			:IsSingle="true" :filterList="filterListUser"></user-pop>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message" :duration="3000"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import moment from '@/common/js/moment.js'

export default {
  data() {
    return {
      AreaId: '',
      AreaName: '',
      WorkOrderStatus: '',
      rowList: [],
      scrollHeight: 400,
      submitting: false,
      showUserPop: false,
      choosedUserList: [],
      filterListUser: [],
      editingUserIndex: -1,
      type: '',
      message: ''
    }
  },
  onLoad(option) {
    this.AreaId = (option && option.AreaId) || ''
    if (option && option.AreaName) {
      this.AreaName = decodeURIComponent(option.AreaName)
    }
    this.WorkOrderStatus = (option && option.WorkOrderStatus)
      ? decodeURIComponent(option.WorkOrderStatus)
      : ''
    uni.setNavigationBarTitle({
      title: this.AreaName ? (this.AreaName + ' - 批量报工') : '批量报工'
    })
    this.calcScrollHeight()
    this.loadList()
  },
  mounted() {
    uni.onWindowResize(() => this.calcScrollHeight())
  },
  methods: {
    calcScrollHeight() {
      uni.getSystemInfo({
        success: (res) => {
          const bottomBar = 80
          const safeBottom = (res.safeAreaInsets && res.safeAreaInsets.bottom) || 0
          this.scrollHeight = res.windowHeight - bottomBar - safeBottom
        }
      })
    },
    formatNumber(val) {
      if (val === null || val === undefined || val === '') return '-'
      const num = Number(val)
      if (isNaN(num)) return String(val)
      const parts = String(num).split('.')
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      return parts.join('.')
    },
    getPercent(num1, num2) {
      const n1 = Number(num1) || 0
      const n2 = Number(num2) || 0
      return n2 == 0 ? 0 : (n1 / n2) * 100
    },
    getProgressColor(cpltQty, qty) {
      const n1 = Number(cpltQty) || 0
      const n2 = Number(qty) || 0
      return n1 >= n2 ? '#f0001a' : '#32ce7b'
    },
    getWorkOrderStatusText(status) {
      if (status == 100) return '等待中'
      if (status == 200) return '待生产'
      if (status == 210) return '进行中'
      if (status == 220) return '已挂起'
      if (status == 300) return '已完工'
      if (status == 400) return '已关闭'
      return '-'
    },
    getDefaultUser() {
      return {
        OpUserId: '',
        OpUserName: ''
      }
    },
    fetchDeptUsers(deptId) {
      if (deptId == null || deptId === '') return Promise.resolve([])
      const sortFilter = {
        FilterConditions: [
          { FieldName: 'IsDelete', FieldValues: [false], Operator: 'Equals' },
          { FieldName: 'IsEnable', FieldValues: [true], Operator: 'Equals' },
          { FieldName: 'DeptId', FieldValues: [deptId], Operator: 'Equals' },
        ],
      }
      return this.$http.post('/api/SystemMgmt/GetUserList', JSON.stringify(sortFilter)).then((res) => {
        if (!this.$isApiSuccess(res)) return []
        return (this.$getApiData(res) || {}).Collection || []
      }).catch(() => [])
    },
    resolveRowDeptId(row) {
      if (!row) return Promise.resolve(row)
      if (row.DeptId != null && row.DeptId !== '') return Promise.resolve(row)
      if (!row.WorkOrderId) return Promise.resolve(row)
      return this.$http.get('/api/OrderMgmt/getWorkOrderById?id=' + row.WorkOrderId).then((res) => {
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res) || {}
          if (data.DeptId != null && data.DeptId !== '') {
            this.$set(row, 'DeptId', data.DeptId)
          }
        }
        return row
      }).catch(() => row)
    },
    pickDefaultReporter(list) {
      const preferredId = uni.getStorageSync('UserId')
      const matched = (list || []).find((u) => String(u.UserId) === String(preferredId))
      if (matched) {
        return { OpUserId: matched.UserId, OpUserName: matched.UserName || '' }
      }
      if (list && list.length === 1) {
        return { OpUserId: list[0].UserId, OpUserName: list[0].UserName || '' }
      }
      return { OpUserId: '', OpUserName: '' }
    },
    fillDefaultReporters(rowList) {
      const rows = rowList || []
      return Promise.all(rows.map((row) => this.resolveRowDeptId(row))).then(() => {
        const needFill = rows.filter((r) => !r.OpUserId)
        const deptIds = []
        needFill.forEach((r) => {
          if (r.DeptId != null && r.DeptId !== '' && deptIds.indexOf(r.DeptId) < 0) {
            deptIds.push(r.DeptId)
          }
        })
        return Promise.all(deptIds.map((deptId) => {
          return this.fetchDeptUsers(deptId).then((list) => {
            const picked = this.pickDefaultReporter(list)
            needFill.forEach((row) => {
              if (String(row.DeptId) !== String(deptId)) return
              if (row.OpUserId) return
              this.$set(row, 'OpUserId', picked.OpUserId)
              this.$set(row, 'OpUserName', picked.OpUserName)
            })
          })
        }))
      })
    },
    loadList(options = {}) {
      const preserve = !!options.preserve
      const silent = !!options.silent
      if (!this.AreaId) {
        this.rowList = []
        return Promise.resolve()
      }
      const prevMap = {}
      const prevSuccessRows = []
      if (preserve) {
        this.rowList.forEach(row => {
          prevMap[row.WorkOrderId] = {
            inputQty: row.inputQty,
            inputBadQty: row.inputBadQty,
            OpUserId: row.OpUserId,
            OpUserName: row.OpUserName,
            submitStatus: row.submitStatus
          }
          if (row.submitStatus === 'success') {
            prevSuccessRows.push(row)
          }
        })
      }
      if (!silent) {
        uni.showLoading({ mask: true })
      }
      const sortFilter = {
        SortConditions: [{
          FieldName: 'WorkCenterName',
          Operator: 'ASC'
        }],
        FilterConditions: [{
          FieldName: 'AreaId',
          FieldValues: [this.AreaId],
          Operator: 'Equals'
        }]
      }
      const allowedStatus = [210, 220, 300]
      const rawStatus = String(this.WorkOrderStatus || '').trim()
      let statusValues = allowedStatus.slice()
      if (rawStatus) {
        statusValues = rawStatus
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)
          .map(s => {
            const n = Number(s)
            return Number.isNaN(n) ? s : n
          })
          .filter(s => allowedStatus.indexOf(Number(s)) > -1 || allowedStatus.indexOf(s) > -1)
          .map(s => Number(s))
      }
      // 外面勾选了状态，但其中没有进行中/已挂起/已完工 → 不查
      if (!statusValues.length) {
        if (!silent) {
          uni.hideLoading()
        }
        this.rowList = preserve ? this.rowList.filter(r => r.submitStatus === 'success') : []
        return Promise.resolve()
      }
      sortFilter.FilterConditions.unshift({
        FieldName: 'WorkOrderStatus',
        FieldValues: statusValues,
        Operator: 'Or'
      })
      return this.$http.post('/api/OrderMgmt/GetWorkOrderList', JSON.stringify(sortFilter)).then(res => {
        if (!this.$isApiSuccess(res)) {
          if (!silent) {
            uni.hideLoading()
          }
          if (!preserve) {
            this.rowList = []
          }
          if (!silent) {
            this.type = 'error'
            this.message = this.$errorMsg(this.$getApiBody(res)) || '加载失败'
            this.$refs.popup.open()
          }
          return
        }
        const list = (this.$getApiData(res) || {}).Collection || []
        const defaultUser = this.getDefaultUser()
        const idSet = {}
        const rowList = list.map(item => {
          idSet[item.WorkOrderId] = true
          const prev = preserve ? prevMap[item.WorkOrderId] : null
          if (prev) {
            return Object.assign({}, item, prev)
          }
          return Object.assign({}, item, {
            inputQty: '',
            inputBadQty: '',
            OpUserId: defaultUser.OpUserId,
            OpUserName: defaultUser.OpUserName,
            submitStatus: ''
          })
        })
        // 报工成功后可能已不在「进行中」列表，保留行与打勾
        if (preserve) {
          prevSuccessRows.forEach(old => {
            if (!idSet[old.WorkOrderId]) {
              rowList.push(old)
            }
          })
        }
        this.rowList = rowList
        return this.fillDefaultReporters(rowList).finally(() => {
          if (!silent) {
            uni.hideLoading()
          }
        })
      }).catch(() => {
        if (!silent) {
          uni.hideLoading()
        }
        if (!preserve) {
          this.rowList = []
        }
      })
    },
    openUserPop(index) {
      const item = this.rowList[index]
      if (!item || item.submitStatus === 'success') return
      const openPop = () => {
        if (item.DeptId == null || item.DeptId === '') {
          this.type = 'warn'
          this.message = '该工单未设置部门'
          this.$refs.popup.open()
          return
        }
        this.editingUserIndex = index
        this.filterListUser = [{
          FieldName: 'DeptId',
          FieldValues: [item.DeptId],
          Operator: 'Equals'
        }]
        this.choosedUserList = item.OpUserId ? [{
          UserId: item.OpUserId,
          UserName: item.OpUserName
        }] : []
        this.showUserPop = true
      }
      if (item.DeptId == null || item.DeptId === '') {
        this.resolveRowDeptId(item).then(openPop)
        return
      }
      openPop()
    },
    onUserChoose(list) {
      if (!list || !list.length || this.editingUserIndex < 0) return
      const item = this.rowList[this.editingUserIndex]
      if (!item) return
      this.$set(item, 'OpUserId', list[0].UserId)
      this.$set(item, 'OpUserName', list[0].UserName)
      this.choosedUserList = list
      this.editingUserIndex = -1
    },
    autoReadQty(item) {
      if (!item || !item.WorkOrderId) return;
      this.$http.post('/api/OrderMgmt/GetWorkOrderAutoCpltQty', JSON.stringify([Number(item.WorkOrderId)])).then(res => {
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
            this.$set(item, 'inputQty', qty);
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
      const m = moment(val);
      return m && m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : String(val);
    },
    isSubmittable(item) {
      if (!item || item.submitStatus === 'success') return false
      const qty = parseFloat(item.inputQty)
      return qty > 0 && !!item.OpUserId
    },
    buildPayload(item) {
      return {
        WorkOrderId: item.WorkOrderId,
        WorkOrderNo: item.WorkOrderNo,
        WorkCenterId: item.WorkCenterId,
        WorkCenterName: item.WorkCenterName,
        ProductId: item.ProductId,
        ProductCode: item.ProductCode,
        ProductName: item.ProductName,
        ProductModelNo: item.ProductModelNo,
        WorkCpltOrderDate: moment().format('YYYY-MM-DD'),
        Qty: parseFloat(item.inputQty) || 0,
        BadQty: item.inputBadQty === '' || item.inputBadQty == null ? 0 : (parseFloat(item.inputBadQty) || 0),
        OpUserId: item.OpUserId,
        OpDateTime: moment().format('YYYY-MM-DD HH:mm:ss'),
        Memo: ''
      }
    },
    onSubmit() {
      if (this.submitting) return
      const targets = this.rowList.filter(item => this.isSubmittable(item))
      if (!targets.length) {
        uni.showModal({
          title: '提示',
          content: '没有可提交的报工记录',
          showCancel: false
        })
        return
      }
      targets.forEach(item => {
        if (item.submitStatus === 'fail') {
          this.$set(item, 'submitStatus', '')
        }
      })
      this.submitting = true
      uni.showLoading({ title: '提交中', mask: true })
      const failLabels = []
      const runNext = (i) => {
        if (i >= targets.length) {
          this.loadList({ preserve: true, silent: true }).finally(() => {
            uni.hideLoading()
            this.submitting = false
            this.showResultDialog(failLabels, targets.length)
          })
          return
        }
        const item = targets[i]
        const payload = this.buildPayload(item)
        this.$http.post('/api/OrderMgmt/CreateWorkCpltOrder', JSON.stringify(payload)).then(res => {
          if (this.$isApiSuccess(res)) {
            this.$set(item, 'submitStatus', 'success')
          } else {
            this.$set(item, 'submitStatus', 'fail')
            failLabels.push(item.MfgOrderNo || item.WorkOrderNo || item.WorkOrderId)
          }
          runNext(i + 1)
        }).catch(() => {
          this.$set(item, 'submitStatus', 'fail')
          failLabels.push(item.MfgOrderNo || item.WorkOrderNo || item.WorkOrderId)
          runNext(i + 1)
        })
      }
      runNext(0)
    },
    showResultDialog(failLabels, totalCount) {
      const failCount = failLabels.length
      const successCount = totalCount - failCount
      if (failCount === 0) {
        uni.showModal({
          title: '提示',
          content: '批量报工成功',
          showCancel: false,
          success: (res) => {
            if (res.confirm) {
              uni.$emit('refreshWorkOrder')
              uni.navigateBack({ delta: 1 })
            }
          }
        })
        return
      }
      let content = ''
      if (successCount === 0) {
        content = failLabels.join(',') + '报工失败'
      } else {
        content = failLabels.join(',') + '报工失败，其余报工成功'
      }
      uni.showModal({
        title: '提示',
        content: content,
        showCancel: false,
        success: () => {
          uni.$emit('refreshWorkOrder')
        }
      })
    }
  }
}
</script>

<style scoped>
.batch-page {
	width: 100%;
	height: 100%;
	background: #fff;
	box-sizing: border-box;
	padding: 0;
}

.batch-table-scroll {
	width: 100%;
	box-sizing: border-box;
	padding: 0;
}

.batch-table {
	width: 100%;
	min-width: 985px;
	background: #fff;
}

.batch-table-head,
.batch-table-row {
	display: flex;
	align-items: center;
	border-bottom: 1px solid #eee;
	width: 100%;
	min-width: 985px;
	box-sizing: border-box;
}

.batch-table-head {
	background: #1e3a5f;
	color: #fff;
	font-weight: 600;
	font-size: 14px;
	position: sticky;
	top: 0;
	z-index: 2;
}

.batch-table-row {
	font-size: 14px;
	color: #333;
	background: #fff;
	min-height: 52px;
}

.batch-table-row.row-disabled {
	background: #f5f5f5;
	color: #999;
}

.col {
	padding: 8px 4px;
	box-sizing: border-box;
	text-align: center;
	word-break: break-all;
	font-size: 14px;
	min-width: 0;
}

.col-edit-head {
	background: #c45c5c;
	color: #fff;
}

.qty-cell {
	display: flex;
	align-items: center;
	width: 100%;
}

.qty-cell /deep/ .uni-easyinput {
	flex: 1;
	min-width: 0;
}

.auto-read-btn {
	flex-shrink: 0;
	margin-left: 6px;
	height: 30px;
	line-height: 30px;
	padding: 0 10px;
	font-size: 12px;
	color: #dc3040;
	border: 1px solid #dc3040;
	border-radius: 4px;
	background: #fff;
	white-space: nowrap;
}

.progress-wrap {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	width: 100%;
}

.progress-bar {
	width: 60px !important;
	flex-shrink: 0;
}

.progress-text {
	margin-left: 6px;
	white-space: nowrap;
	text-align: right;
	font-size: 14px;
	line-height: 1.2;
	flex: 1;
}

.col-result {
	font-size: 16px;
	font-weight: bold;
}

.result-ok {
	color: var(--color-status-green);
}

.result-fail {
	color: var(--color-status-red);
}

.state-item {
	display: inline-block;
	padding: 2px 6px;
	border-radius: 10px;
	color: #fff;
	font-size: 12px;
}

.state-item[state|="210"] {
	background-color: var(--color-status-green);
}

.state-item[state|="220"] {
	background-color: var(--color-status-yellow, #efd325);
}

.state-item[state|="300"] {
	background-color: var(--color-status-blue);
}

.noList {
	padding: 40px 0;
	width: 100%;
}

.batch-page >>> .uni-easyinput {
	width: 100%;
}

.batch-page >>> .uni-easyinput__content {
	min-height: 36px;
}

.batch-page >>> .uni-easyinput__content-input {
	font-size: 14px !important;
	height: 36px !important;
}

.batch-page >>> .progress-bar,
.batch-page >>> .uni-progress {
	width: 60px !important;
	flex-shrink: 0;
}

.batch-page >>> .uni-progress-bar {
	width: 60px !important;
	border-radius: 8px;
	overflow: hidden;
}

.batch-page >>> .uni-progress-inner-bar {
	border-radius: 8px;
}
</style>
