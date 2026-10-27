<template>
	<view class="container page-list-container">
		<scroll-view class="area-scroll" scroll-y="true" refresher-enabled :refresher-threshold="60"
			:refresher-triggered="trigger" @refresherrefresh="refresherrefresh"
			:style="{ height: scrollHeight + 'px' }">
			<view class="area-grid">
				<view class="area-card" v-for="(item, index) in areaCards" :key="item.AreaId">
					<view class="area-card-title" @click.stop="goWorkOrderList(item)">{{ item.AreaName }}</view>
					<view class="area-card-field-wrap">
						<uni-datetime-picker type="date" v-model="item.scheduleDate" placeholder="当前日期"
							@change="onCardDateChange(index)" :clear-icon="false"/>
					</view>
					<view class="area-card-field-wrap area-card-shift-wrap">
						<uni-data-checkbox mode="button" :multiple="false" v-model="item.workShiftId"
							:localdata="workShiftOptions" selectedColor="#000000" selectedTextColor="#000000"
							@change="onCardShiftCheckboxChange(index, $event)" />
					</view>
					<view class="area-card-footer">
						<view class="area-card-stats">
							<template v-if="isShiftStarted(item)">
								<view class="area-card-stat">
									<view class="area-card-icon">
										<image class="area-card-icon-img" :src="personIcon" mode="aspectFit"></image>
									</view>
									<text class="area-card-stat-num">{{ item.staffCountDisplay }}</text>
								</view>
								<view class="area-card-stat" @click.stop="goWorkOrderList(item)">
									<view class="area-card-icon">
										<image class="area-card-icon-img" :src="orderIcon" mode="aspectFit"></image>
									</view>
									<text class="area-card-stat-num">{{ item.workOrderCount }}</text>
								</view>
							</template>
							<text v-else-if="getStatsTipText(item)" class="area-card-stat-tip">{{ getStatsTipText(item) }}</text>
						</view>
						<view class="area-card-btn" :class="getActionBtnClass(item)"
							v-if="canManageShift"
							@click="onCardAction(item)">
							{{ getActionBtnText(item) }}
						</view>
					</view>
				</view>
			</view>
			<view v-if="areaCards.length === 0 && !loading" class="noList">
				<no-data></no-data>
			</view>
		</scroll-view>

		<!-- 开班 -->
		<uni-popup ref="startPopup" type="center" class="shift-popup-layer">
			<view class="shift-dialog start-dialog">
				<view class="start-dialog-title">开班</view>
				<view class="shift-dialog-subtitle">{{ currentCard.AreaName }}</view>
				<view class="shift-form-row">
					<view class="shift-form-label">排班日期</view>
					<view class="shift-form-control">
						<uni-easyinput v-model="startForm.scheduleDate" disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label">班次</view>
					<view class="shift-form-control">
						<uni-easyinput v-model="startForm.workShiftName" disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>开班线长</view>
					<view class="shift-form-control">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openStartUserPop" v-model="startForm.leaderName" placeholder="请选择"
							disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>开班时间</view>
					<view class="shift-form-control">
						<uni-datetime-picker type="datetime" v-model="startForm.StartAt" placeholder="请选择" />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label">备注</view>
					<view class="shift-form-control">
						<uni-easyinput v-model="startForm.Memo" placeholder="" />
					</view>
				</view>
				<view class="shift-dialog-actions">
					<view class="shift-dialog-btn shift-dialog-btn-cancel" @click="closeStartPopup">取消</view>
					<view class="shift-dialog-btn shift-dialog-btn-confirm" @click="confirmStartShift">确定</view>
				</view>
			</view>
		</uni-popup>
		<user-pop :showValue2.sync="showStartUserPop" @chooseUser="onStartUserChoose"
			:choosedUserList="choosedStartUserList" :IsSingle="true" :zIndex="110"></user-pop>

		<!-- 结班 -->
		<uni-popup ref="endPopup" type="center" class="shift-popup-layer">
			<view class="end-dialog">
				<view class="end-dialog-header">
					<view class="end-dialog-title-main">结班</view>
					<view class="shift-dialog-subtitle end-dialog-subtitle">{{ currentCard.AreaName }}</view>
				</view>
				<scroll-view scroll-y="true" class="end-dialog-scroll" :style="{ height: endDialogScrollHeight + 'px' }">
					<view class="shift-form-row">
						<view class="shift-form-label">开班线长</view>
						<view class="shift-form-control">
							<uni-easyinput v-model="endForm.startLeaderName" disabled />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label">开班时间</view>
						<view class="shift-form-control">
							<uni-easyinput v-model="endForm.startAtDisplay" disabled />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label"><text class="is-required">*</text>结班线长</view>
						<view class="shift-form-control">
							<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
								@iconClick="openEndUserPop" v-model="endForm.endLeaderName" placeholder="请选择"
								disabled />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label"><text class="is-required">*</text>结班时间</view>
						<view class="shift-form-control">
							<uni-datetime-picker type="datetime" v-model="endForm.EndAt" placeholder="请选择" />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label">班次总结</view>
						<view class="shift-form-control">
							<uni-easyinput v-model="endForm.ShiftSummary" placeholder="" />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label">问题记录</view>
						<view class="shift-form-control">
							<uni-easyinput v-model="endForm.IssueNotes" placeholder="" />
						</view>
					</view>
					<view class="shift-form-row">
						<view class="shift-form-label">备注</view>
						<view class="shift-form-control">
							<uni-easyinput v-model="endForm.Memo" placeholder="" />
						</view>
					</view>
					<view class="end-table-title">完工概览</view>
					<view class="end-table-wrap">
						<view class="end-table-head">
							<text class="end-col end-col-sn">序号</text>
							<text class="end-col end-col-erp">ERP工单号</text>
							<text class="end-col end-col-code">产品编号</text>
							<text class="end-col end-col-qty">合格品数/不合格品数</text>
							<text class="end-col end-col-unit">单位</text>
						</view>
						<view class="end-table-row" v-for="(row, idx) in endWorkOrders" :key="row.WorkOrderId || idx">
							<text class="end-col end-col-sn">{{ idx + 1 }}</text>
							<text class="end-col end-col-erp">{{ row.MfgOrderNo || '-' }}</text>
							<text class="end-col end-col-code">{{ row.ProductCode || '-' }}</text>
							<view class="end-col end-col-qty">
								<text class="qty-good">{{ formatNumber(row.CpltQty || 0) }}</text>
								<text> / </text>
								<text class="qty-bad">{{ formatNumber(row.CpltBadQty || 0) }}</text>
							</view>
							<text class="end-col end-col-unit">{{ row.UnitName || 'Pcs' }}</text>
						</view>
						<view v-if="endWorkOrders.length === 0" class="end-table-empty">暂无工单</view>
					</view>
				</scroll-view>
				<view class="end-dialog-actions">
					<view class="end-dialog-btn end-dialog-btn-cancel" @click="closeEndPopup">取消</view>
					<view class="end-dialog-btn end-dialog-btn-confirm" @click="confirmEndShift">确定</view>
				</view>
			</view>
		</uni-popup>
		<user-pop :showValue2.sync="showEndUserPop" @chooseUser="onEndUserChoose"
			:choosedUserList="choosedEndUserList" :IsSingle="true" :zIndex="110"></user-pop>

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import moment from '@/common/js/moment.js'
import {
  resolveCurrentShift,
  pickRow,
  getShiftRunStatus
} from '@/common/js/workShiftUtil.js'

export default {
  data() {
    return {
      loading: false,
      trigger: false,
      scrollHeight: 0,
      endDialogScrollHeight: 360,
      areaCards: [],
      workShiftList: [],
      userList: [],
      showStartUserPop: false,
      choosedStartUserList: [],
      showEndUserPop: false,
      choosedEndUserList: [],
      currentCard: {},
      currentSchedule: null,
      startForm: {},
      endForm: {},
      endWorkOrders: [],
      type: '',
      message: '',
      personIcon: require('@/common/images/user.png'),
      orderIcon: require('@/common/images/order.png'),
      startSubmitting: false,
      endSubmitting: false
    }
  },
  computed: {
    workShiftOptions() {
      return (this.workShiftList || []).map(a => ({
        value: a.WorkShiftId,
        text: a.WorkShiftName
      }))
    },
    canManageShift() {
      return !this.DisabledBtn('WOM.LaborManagement.Edit')
    }
  },
  mounted() {
    this.initScrollHeight()
    uni.onWindowResize(() => this.initScrollHeight())
    this.initPage()
    uni.$on('refreshWorkOrderArea', () => {
      this.refreshCards()
    })
  },
  beforeDestroy() {
    uni.$off('refreshWorkOrderArea')
  },
  methods: {
    formatNumber(val) {
      if (val === null || val === undefined || val === '') return '-'
      const num = Number(val)
      if (isNaN(num)) return String(val)
      const parts = String(num).split('.')
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      return parts.join('.')
    },
    initScrollHeight() {
      uni.getSystemInfo({
        success: (res) => {
          // 独立页面：原生导航栏已占位，不再扣除底部 tabBar
          this.scrollHeight = res.windowHeight
          this.updateEndDialogScrollHeight(res)
        }
      })
    },
    updateEndDialogScrollHeight(res) {
      const windowHeight = (res && res.windowHeight) || uni.getSystemInfoSync().windowHeight
      const maxHeight = Math.floor(windowHeight * 0.88 - 150)
      const formHeight = 7 * 47
      const tableTitle = 34
      const tableHead = 29
      const rowH = 29
      const rows = this.endWorkOrders.length
      const tableBody = rows > 0 ? rows * rowH : 48
      const contentHeight = formHeight + tableTitle + tableHead + tableBody
      this.endDialogScrollHeight = Math.min(maxHeight, Math.max(160, contentHeight))
    },
    async initPage() {
      this.loading = true
      await Promise.all([
        this.loadWorkShiftList(),
        this.loadUserList()
      ])
      await this.loadAreaCards()
      this.loading = false
    },
    refresherrefresh() {
      this.trigger = true
      this.refreshCards().finally(() => {
        setTimeout(() => {
          this.trigger = false
        }, 500)
      })
    },
    async refreshCards() {
      await this.loadAreaCards()
    },
    loadWorkShiftList() {
      return this.$http.post('/api/MasterData/GetWorkshiftList', '{}').then(res => {
        if (this.$isApiSuccess(res)) {
          this.workShiftList = (this.$getApiData(res) || {}).Collection || []
        }
      }).catch(() => { })
    },
    loadUserList() {
      return this.$http.post('/api/SystemMgmt/GetUserList', JSON.stringify({})).then(res => {
        if (this.$isApiSuccess(res)) {
          this.userList = (this.$getApiData(res) || {}).Collection || this.$getApiData(res) || []
        }
      }).catch(() => { })
    },
    getDefaultShiftContext() {
      return resolveCurrentShift(this.workShiftList)
    },
    findWorkShiftIndex(workShiftId) {
      const idx = this.workShiftList.findIndex(a => a.WorkShiftId == workShiftId)
      return idx > -1 ? idx : 0
    },
    async loadAreaCards() {
      uni.showLoading({ title: '加载中', mask: true })
      try {
        const sortFilter = {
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
        const res = await this.$http.post('/Api/FactoryModel/GetAreaList', JSON.stringify(sortFilter))
        if (!this.$isApiSuccess(res)) {
          this.areaCards = []
          return
        }
        const areas = (this.$getApiData(res) || {}).Collection || []
        const defaults = this.getDefaultShiftContext()
        const cards = []
        for (let i = 0; i < areas.length; i++) {
          const area = areas[i]
          const card = {
            AreaId: area.AreaId,
            AreaName: area.AreaName,
            scheduleDate: defaults.scheduleDate,
            workShiftId: defaults.workShiftId,
            workShiftName: defaults.workShiftName,
            workShiftIndex: this.findWorkShiftIndex(defaults.workShiftId),
            scheduleRow: null,
            shiftRunStatus: 0,
            workOrderCount: 0,
            staffCountDisplay: 0
          }
          await this.enrichAreaCard(card)
          cards.push(card)
        }
        this.areaCards = cards
      } finally {
        uni.hideLoading()
      }
    },
    async enrichAreaCard(card) {
      if (!card.AreaId || !card.scheduleDate || !card.workShiftId) {
        card.scheduleRow = null
        card.shiftRunStatus = 0
        card.workOrderCount = 0
        card.staffCountDisplay = 0
        return
      }
      const scheduleRow = await this.fetchSchedule(card.AreaId, card.scheduleDate, card.workShiftId)
      card.scheduleRow = scheduleRow
      card.shiftRunStatus = scheduleRow ? getShiftRunStatus(scheduleRow) : 0
      card.workGroupName = scheduleRow ? (pickRow(scheduleRow, 'WorkGroupName', 'workGroupName') || '') : ''
      if (card.shiftRunStatus === 100) {
        card.staffCountDisplay = scheduleRow ? (pickRow(scheduleRow, 'LaborCount', 'laborCount') || 0) : 0
        card.workOrderCount = await this.fetchWorkOrderCount(card.AreaId)
      } else {
        card.staffCountDisplay = 0
        card.workOrderCount = 0
      }
    },
    fetchSchedule(areaId, scheduleDate, workShiftId) {
      const sortFilter = {
        FilterConditions: [{
          FieldName: 'AreaId',
          FieldValues: [areaId],
          Operator: 'Equals'
        }, {
          FieldName: 'ScheduleDate',
          FieldValues: [scheduleDate],
          Operator: 'Equals'
        }, {
          FieldName: 'WorkShiftId',
          FieldValues: [workShiftId],
          Operator: 'Equals'
        }],
        PageCondition: {
          PageIndex: 1,
          PageSize: 1
        }
      }
      return this.$http.post('/api/LaborMgmt/GetLineShiftScheduleList', JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          const list = (this.$getApiData(res) || {}).Collection || []
          return list.length > 0 ? list[0] : null
        }
        return null
      }).catch(() => null)
    },
    fetchWorkOrderCount(areaId) {
      const sortFilter = {
        PageCondition: {
          PageIndex: 1,
          PageSize: 1
        },
        FilterConditions: [{
          FieldName: 'AreaId',
          FieldValues: [areaId],
          Operator: 'Equals'
        }, {
          FieldName: 'WorkOrderStatus',
          FieldValues: ['200', '210', '220'],
          Operator: 'Or'
        }]
      }
      return this.$http.post('/api/OrderMgmt/GetWorkOrderList', JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          return (this.$getApiData(res) || {}).TotalCount || 0
        }
        return 0
      }).catch(() => 0)
    },
    fetchWorkOrdersForEnd(areaId) {
      const sortFilter = {
        SortConditions: [{
          FieldName: 'WorkCenterName',
          Operator: 'ASC'
        }],
        FilterConditions: [{
          FieldName: 'AreaId',
          FieldValues: [areaId],
          Operator: 'Equals'
        }, {
          FieldName: 'WorkOrderStatus',
          FieldValues: ['200', '210', '220'],
          Operator: 'Or'
        }]
      }
      return this.$http.post('/api/OrderMgmt/GetWorkOrderList', JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          return (this.$getApiData(res) || {}).Collection || []
        }
        return []
      }).catch(() => [])
    },
    onCardDateChange(index) {
      const card = this.areaCards[index]
      if (!card) return
      this.enrichAreaCard(card).then(() => {
        this.$set(this.areaCards, index, card)
      })
    },
    onCardShiftSelect(index, workShiftId) {
      const card = this.areaCards[index]
      if (!card) return
      const shift = this.workShiftList.find(a => a.WorkShiftId == workShiftId)
      if (shift) {
        card.workShiftId = shift.WorkShiftId
        card.workShiftName = shift.WorkShiftName
      }
      this.enrichAreaCard(card).then(() => {
        this.$set(this.areaCards, index, card)
      })
    },
    onCardShiftCheckboxChange(index, e) {
      const workShiftId = e && e.detail ? e.detail.value : e
      this.onCardShiftSelect(index, workShiftId)
    },
    getActionBtnText(item) {
      if (!item.scheduleRow) return '开班'
      if (item.shiftRunStatus === 100) return '结班'
      if (item.shiftRunStatus === 200) return '开班'
      return '开班'
    },
    getActionBtnClass(item) {
      if (!item.scheduleRow || item.shiftRunStatus === 200) {
        return 'area-card-btn-disabled'
      }
      if (item.shiftRunStatus === 100) {
        return 'area-card-btn-end'
      }
      if (item.shiftRunStatus === 0) {
        return 'area-card-btn-start'
      }
      return 'area-card-btn-disabled'
    },
    isActionEnabled(item) {
      if (!item.scheduleRow) return false
      return item.shiftRunStatus === 0 || item.shiftRunStatus === 100
    },
    showToast(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    onCardAction(item) {
      if (!this.canManageShift) return
      if (!item.scheduleRow) {
        this.showToast('warn', '暂无排班，请在 Web 端排班')
        return
      }
      if (item.shiftRunStatus === 200) {
        this.showToast('warn', '当前班次已结班')
        return
      }
      if (item.shiftRunStatus === 0) {
        this.openStartDialog(item)
        return
      }
      if (item.shiftRunStatus === 100) {
        this.openEndDialog(item)
      }
    },
    isShiftStarted(item) {
      return item.shiftRunStatus === 100
    },
    getStatsTipText(item) {
      if (item.shiftRunStatus === 200) return '已结班'
      if (!item.scheduleRow) return '未查询到排班信息'
      return ''
    },
    goWorkOrderList(item) {
      if (!this.isShiftStarted(item)) return
      uni.navigateTo({
        url: '/pages/product/workOrder?AreaId=' + item.AreaId + '&hideAreaTab=1&AreaName=' +
          encodeURIComponent(item.AreaName || '')
      })
    },
    formatDateTime(val) {
      if (!val) return '-'
      const m = moment(val)
      return m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : val
    },
    openStartDialog(item) {
      this.currentCard = item
      const now = moment().format('YYYY-MM-DD HH:mm:ss')
      const userId = uni.getStorageSync('UserId')
      const user = (this.userList || []).find(a => a.UserId == userId)
      const leaderName = user ? user.UserName : (uni.getStorageSync('UserName') || '')
      this.startForm = {
        scheduleDate: item.scheduleDate,
        workShiftId: item.workShiftId,
        workShiftName: item.workShiftName || '-',
        LeaderUserId: userId || '',
        leaderName: leaderName,
        StartAt: now,
        Memo: ''
      }
      this.choosedStartUserList = userId ? [{
        UserId: userId,
        UserName: leaderName
      }] : []
      this.currentSchedule = item.scheduleRow
      if (this.$refs.startPopup) this.$refs.startPopup.open()
    },
    closeStartPopup() {
      if (this.$refs.startPopup) this.$refs.startPopup.close()
    },
    openStartUserPop() {
      this.showStartUserPop = true
    },
    onStartUserChoose(list) {
      if (!list || list.length === 0) return
      this.startForm.LeaderUserId = list[0].UserId
      this.startForm.leaderName = list[0].UserName
      this.choosedStartUserList = list
    },
    confirmStartShift() {
      if (this.startSubmitting) return
      if (!this.currentSchedule) {
        this.showToast('error', '暂无排班，请在 Web 端排班')
        return
      }
      if (getShiftRunStatus(this.currentSchedule) !== 0) {
        this.showToast('error', '当前排班不可开班')
        return
      }
      if (!this.startForm.LeaderUserId) {
        this.showToast('error', '请选择开班线长')
        return
      }
      if (!this.startForm.StartAt) {
        this.showToast('error', '请选择开班时间')
        return
      }
      this.startSubmitting = true
      const scheduleId = pickRow(this.currentSchedule, 'Id', 'id')
      const payload = {
        ScheduleId: scheduleId,
        AreaId: this.currentCard.AreaId,
        WorkShiftId: this.currentCard.workShiftId,
        LeaderUserId: this.startForm.LeaderUserId,
        StartAt: this.startForm.StartAt,
        IsStaffConfirmed: true,
        IsEquipmentOk: true,
        IsMaterialReady: true,
        Memo: this.startForm.Memo || '',
        CreatedAt: moment().format('YYYY-MM-DD HH:mm:ss')
      }
      this.$http.post('/api/LaborMgmt/CreateLineStartRecord', JSON.stringify(payload)).then(res => {
        this.startSubmitting = false
        if (this.$isApiSuccess(res)) {
          this.closeStartPopup()
          this.showToast('success', '开班成功')
          this.refreshCards()
        } else {
          this.showToast('error', (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '开班失败')
        }
      }).catch(() => {
        this.startSubmitting = false
      })
    },
    openEndDialog(item) {
      this.currentCard = item
      this.currentSchedule = item.scheduleRow
      const userId = uni.getStorageSync('UserId')
      const user = (this.userList || []).find(a => a.UserId == userId)
      const endLeaderName = user ? user.UserName : (uni.getStorageSync('UserName') || '')
      this.endForm = {
        startLeaderName: pickRow(item.scheduleRow, 'StartLeaderUserName', 'startLeaderUserName') || '-',
        startAtDisplay: this.formatDateTime(pickRow(item.scheduleRow, 'StartAt', 'startAt')),
        LeaderUserId: userId || '',
        endLeaderName: endLeaderName,
        EndAt: moment().format('YYYY-MM-DD HH:mm:ss'),
        ShiftSummary: '',
        IssueNotes: '',
        Memo: ''
      }
      this.choosedEndUserList = userId ? [{
        UserId: userId,
        UserName: endLeaderName
      }] : []
      this.endWorkOrders = []
      this.updateEndDialogScrollHeight()
      if (this.$refs.endPopup) this.$refs.endPopup.open()
      this.fetchWorkOrdersForEnd(item.AreaId).then(list => {
        this.endWorkOrders = list
        this.$nextTick(() => {
          this.updateEndDialogScrollHeight()
        })
      })
    },
    closeEndPopup() {
      if (this.$refs.endPopup) this.$refs.endPopup.close()
    },
    openEndUserPop() {
      this.showEndUserPop = true
    },
    onEndUserChoose(list) {
      if (!list || list.length === 0) return
      this.endForm.LeaderUserId = list[0].UserId
      this.endForm.endLeaderName = list[0].UserName
      this.choosedEndUserList = list
    },
    confirmEndShift() {
      if (this.endSubmitting) return
      if (!this.currentSchedule || getShiftRunStatus(this.currentSchedule) !== 100) {
        this.showToast('error', '当前排班不可结班')
        return
      }
      const startRecordId = pickRow(this.currentSchedule, 'StartRecordId', 'startRecordId')
      if (!startRecordId) {
        this.showToast('error', '未找到开班记录')
        return
      }
      if (!this.endForm.LeaderUserId) {
        this.showToast('error', '请选择结班线长')
        return
      }
      if (!this.endForm.EndAt) {
        this.showToast('error', '请选择结班时间')
        return
      }
      this.endSubmitting = true
      const payload = {
        StartRecordId: startRecordId,
        AreaId: this.currentCard.AreaId,
        WorkShiftId: this.currentCard.workShiftId,
        LeaderUserId: this.endForm.LeaderUserId,
        EndAt: this.endForm.EndAt,
        ShiftSummary: this.endForm.ShiftSummary || '',
        IssueNotes: this.endForm.IssueNotes || '',
        Memo: this.endForm.Memo || '',
        CreatedAt: moment().format('YYYY-MM-DD HH:mm:ss')
      }
      this.$http.post('/api/LaborMgmt/CreateLineEndRecord', JSON.stringify(payload)).then(res => {
        this.endSubmitting = false
        if (this.$isApiSuccess(res)) {
          this.showToast('success', '结班成功')
          this.closeEndPopup()
          this.refreshCards()
        } else {
          this.showToast('error', (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '结班失败')
        }
      }).catch(() => {
        this.endSubmitting = false
      })
    }
  }
}
</script>

<style>
	.shift-popup-layer.uni-popup {
		z-index: 100 !important;
	}

	.area-scroll {
		padding: 10px 10px 0;
		box-sizing: border-box;
	}

	.area-grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-start;
	}

	.area-card {
		width: calc(33.333% - 8px);
		margin-right: 12px;
		margin-bottom: 12px;
		background: #fff;
		border: 1px solid #000;
		border-radius: 12px;
		padding: 12px 10px 10px;
		box-sizing: border-box;
	}

	.area-card:nth-child(3n) {
		margin-right: 0;
	}

	.area-card-title {
		text-align: center;
		font-size: 14px;
		font-weight: bold;
		color: #333;
		margin-bottom: 10px;
		height: 40px;
		line-height: 20px;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
		word-break: break-all;
	}

	.area-card-field-wrap {
		margin-bottom: 8px;
	}

	.area-card-field-wrap .uni-date-editor--x {
		border: 1px solid #6eb6ff !important;
		border-radius: 8px;
		min-height: 36px;
	}

	.area-card-shift-wrap {
		width: 100%;
	}

	>>>.area-card-shift-wrap .uni-data-checklist {
		width: 100%;
	}

	>>>.area-card-shift-wrap .checklist-group {
		display: flex;
		width: 100%;
		flex-wrap: nowrap;
		gap: 6px;
	}

	>>>.area-card-shift-wrap .checklist-box.is--button {
		flex: 1;
		min-width: 0;
		margin: 0 !important;
		padding: 6px 4px;
		min-height: 32px;
		border: 1px solid #e5e5e5 !important;
		border-radius: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		background-color: #fff;
	}

	>>>.area-card-shift-wrap .checklist-box.is--button.is-checked {
		border-color: #000 !important;
	}

	>>>.area-card-shift-wrap .checklist-box.is--button.is-checked .checklist-text {
		color: #000 !important;
	}

	>>>.area-card-shift-wrap .checklist-text {
		font-size: 13px;
		text-align: center;
		margin: 0;
	}

	.shift-dialog-field-wrap {
		margin-bottom: 8px;
	}

	.shift-dialog-field-wrap .uni-date-editor--x,
	.shift-dialog-field-wrap .uni-select {
		border: 1px solid #6eb6ff !important;
		border-radius: 8px;
		min-height: 36px;
	}

	.area-card-field {
		border: 1px solid #6eb6ff;
		border-radius: 8px;
		padding: 10px 8px;
		margin-bottom: 8px;
		text-align: center;
		font-size: 14px;
		color: #333;
		background: #fff;
	}

	.area-card-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 6px;
		gap: 6px;
	}

	.area-card-stats {
		display: flex;
		align-items: center;
		flex: 1;
		min-width: 0;
		gap: 10px;
	}

	.area-card-stat {
		display: flex;
		flex-direction: row;
		align-items: center;
		font-size: 13px;
		color: #333;
		gap: 4px;
	}

	.area-card-stat-num {
		line-height: 1;
		white-space: nowrap;
		width: 30px;
	}

	.area-card-stat-tip {
		flex: 1;
		font-size: 12px;
		color: #999;
		line-height: 1.4;
		word-break: break-all;
	}

	.area-card-icon {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background: #eef5ff;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		overflow: hidden;
	}

	.area-card-icon-img {
		width: 16px;
		height: 16px;
	}

	.area-card-btn {
		min-width: 30px;
		height: 30px;
		border-radius: 10px;
		color: #fff;
		font-size: 14px;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 8px;
		text-align: center;
	}

	.area-card-btn-start {
		background: var(--color-status-green, #32ce7b);
	}

	.area-card-btn-end {
		background: var(--color-status-orange, #ef8a22);
	}

	.area-card-btn-disabled {
		background: #d8d8d8;
		color: #999;
	}

	.shift-dialog {
		width: 70vw;
		max-width: 94vw;
		background: #fff;
		border-radius: 12px;
		padding: 16px;
		box-sizing: border-box;
	}

	.end-dialog {
		width: 70vw;
		max-width: 94vw;
		max-height: 88vh;
		background: #fff;
		border-radius: 12px;
		padding: 16px;
		box-sizing: border-box;
	}

	.end-dialog-subtitle {
		margin-bottom: 8px;
	}

	.end-dialog-scroll {
		width: 100%;
	}

	.end-dialog-textarea {
		height: 56px;
		margin-bottom: 0;
	}

	.start-dialog-title,
	.end-dialog-title-main {
		text-align: center;
		font-size: 16px;
		font-weight: bold;
		color: #e43d33;
		margin-bottom: 6px;
	}

	.shift-dialog-subtitle {
		text-align: center;
		font-size: 14px;
		font-weight: bold;
		margin-bottom: 12px;
		color: #333;
	}

	.shift-form-row {
		display: flex;
		align-items: center;
		margin-bottom: 10px;
	}

	.shift-form-row-top {
		align-items: flex-start;
	}

	.shift-form-label {
		width: 100px;
		flex-shrink: 0;
		font-size: 14px;
		color: #333;
		text-align: right;
		padding-right: 10px;
		box-sizing: border-box;
		white-space: nowrap;
	}

	.shift-form-label .is-required {
		color: #dd524d;
		font-weight: bold;
		margin-right: 2px;
	}

	.shift-form-row-top .shift-form-label {
		padding-top: 8px;
	}

	.shift-form-control {
		flex: 1;
		min-width: 0;
	}

	.shift-dialog-actions {
		display: flex;
		justify-content: space-between;
		margin-top: 12px;
		gap: 12px;
	}

	.shift-dialog-btn {
		flex: 1;
		height: 40px;
		line-height: 40px;
		text-align: center;
		border-radius: 8px;
		font-size: 15px;
	}

	.shift-dialog-btn-cancel {
		background: #f5f5f5;
		color: #666;
	}

	.shift-dialog-btn-confirm {
		background: #007aff;
		color: #fff;
	}

	.shift-dialog-field {
		border: 1px solid #6eb6ff;
		border-radius: 8px;
		padding: 10px;
		margin-bottom: 8px;
		text-align: center;
		font-size: 14px;
	}

	.shift-dialog-readonly {
		font-size: 13px;
		color: #666;
		margin-bottom: 8px;
		line-height: 1.5;
	}

	.shift-dialog-textarea {
		width: 100%;
		height: 70px;
		border: 1px solid #ddd;
		border-radius: 6px;
		padding: 8px;
		box-sizing: border-box;
		font-size: 14px;
		margin-bottom: 8px;
	}

	.end-table-title {
		font-size: 14px;
		font-weight: bold;
		margin: 8px 0;
	}

	.end-table-wrap {
		border: 1px solid #eee;
		border-radius: 6px;
		overflow: hidden;
		margin-bottom: 4px;
	}

	.end-table-head,
	.end-table-row {
		display: flex;
		align-items: center;
		padding: 6px 4px;
		font-size: 12px;
	}

	.end-table-head {
		background: #eef5ff;
		font-weight: bold;
	}

	.end-table-row:nth-child(even) {
		background: #f9fbff;
	}

	.end-col {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.end-col-sn {
		width: 28px;
		flex-shrink: 0;
	}

	.end-col-erp {
		flex: 1.2;
		min-width: 0;
	}

	.end-col-code {
		flex: 1.2;
		min-width: 0;
	}

	.end-col-qty {
		flex: 1.2;
		text-align: center;
	}

	.end-col-unit {
		width: 36px;
		flex-shrink: 0;
		text-align: center;
	}

	.qty-good {
		color: #32ce7b;
	}

	.qty-bad {
		color: #f7514a;
	}

	.end-table-empty {
		text-align: center;
		color: #999;
		padding: 16px 0;
		font-size: 13px;
	}

	.end-dialog-actions {
		display: flex;
		justify-content: center;
		gap: 16px;
		margin-top: 12px;
		flex-shrink: 0;
	}

	.end-dialog-btn {
		min-width: 80px;
		padding: 8px 16px;
		border-radius: 8px;
		text-align: center;
		color: #fff;
		font-size: 14px;
	}

	.end-dialog-btn-cancel {
		background: #999;
	}

	.end-dialog-btn-confirm {
		background: var(--color-status-green, #32ce7b);
	}
</style>
