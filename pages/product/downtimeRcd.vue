<template>
	<view class="container page-list-container">
		<view class="my-tab-row">
			<view class="my-tab-scroll-wrap">
				<scroll-view class="my-tab-container workOrder-tab-container" scroll-x="true" :show-scrollbar="false">
					<view class="my-tab-in" :style="{ width: tabWidth ? (tabWidth + 'px') : 'auto' }">
						<view
							:class="tabIndex == index ? 'my-tab-item-area my-tab-item my-current-tab-item' : 'my-tab-item-area my-tab-item'"
							v-for="(item, index) in AreaList" :key="item.AreaId" @click="clickTab(item, index)">
							<view class="my-tab-name">{{ item.AreaName }}</view>
							<view class="my-tab-line"></view>
						</view>
					</view>
				</scroll-view>
			</view>
			<view v-if="!showHistory" class="history-entry" @click="openHistory">
				<i class="scutumfont scutum-a-lishijilubiaodanjishi history-entry-icon"></i>
				<text>历史记录</text>
			</view>
			<view v-else class="history-back" @click="closeHistory">
				<uni-icons type="left" size="16" color="#333"></uni-icons>
				<text>返回</text>
			</view>
		</view>

		<!-- 看板 -->
		<scroll-view v-if="!showHistory" class="wc-scroll" scroll-y="true" refresher-enabled :refresher-threshold="60"
			:refresher-triggered="trigger" @refresherrefresh="refresherrefresh"
			:style="{ height: scrollHeight + 'px' }">
			<view class="wc-grid">
				<view class="wc-card" v-for="item in cardList" :key="item.WorkCenterId"
					:class="item.isDown ? 'wc-card-down' : 'wc-card-normal'">
					<view class="wc-card-body">
						<view class="wc-card-img-wrap">
							<image v-if="item.imageUrl" class="wc-card-img" :src="item.imageUrl" mode="aspectFit"></image>
							<view v-else class="wc-card-img-empty">
								<no-img></no-img>
							</view>
						</view>
						<view class="wc-card-right">
							<view class="wc-card-name">{{ item.WorkCenterName || '-' }}</view>
							<view class="wc-card-divider"></view>
							<view class="wc-card-footer">
								<view class="wc-card-status">
									<template v-if="item.isDown">
										<view v-if="item.durationOverDay" class="duration-multi">
											<text>{{ item.durationDayText }}</text>
											<text>{{ item.durationTimeText }}</text>
										</view>
										<text v-else>{{ item.durationText }}</text>
									</template>
									<text v-else>正常</text>
								</view>
								<view class="wc-switch" :class="item.isDown ? 'wc-switch-down' : 'wc-switch-normal'"
									@click.stop="onSwitchTap(item)">
									<view class="wc-switch-dot"></view>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view v-if="cardList.length === 0 && !loading" class="noList">
				<no-data></no-data>
			</view>
		</scroll-view>

		<!-- 历史记录 -->
		<template v-else>
			<view class="handle-container history-search">
				<view class="input-container" style="width: calc(100% - 30px);">
					<input type="text" class="input1" style="left: 10px;" placeholder="请输入生产中心名称"
						v-model="historySearch.WorkCenterName" confirm-type="search" @confirm="loadHistoryList">
				</view>
				<i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="openHistorySearch"></i>
			</view>
			<scroll-view class="his-scroll" scroll-y="true" refresher-enabled :refresher-threshold="60"
				:refresher-triggered="historyTrigger" @refresherrefresh="refresherrefreshHistory"
				:style="{ height: historyScrollHeight + 'px' }">
				<view class="his-table" v-if="historyList.length > 0">
					<view class="his-head">
						<view class="his-col his-col-center">生产中心</view>
						<view class="his-col his-col-status">停线状态</view>
						<view class="his-col his-col-reason">停线原因</view>
						<view class="his-col his-col-time">停线时间</view>
						<view class="his-col his-col-duration">停线时长</view>
					</view>
					<view class="his-row" v-for="item in historyList" :key="item.Id">
						<view class="his-col his-col-center">{{ item.WorkCenterName || '-' }}</view>
						<view class="his-col his-col-status">
							<text class="his-tag" :class="item.isOpen ? 'his-tag-open' : 'his-tag-closed'">
								{{ item.isOpen ? '停线中' : '已结束' }}
							</text>
						</view>
						<view class="his-col his-col-reason">{{ item.DowntimeReason || '-' }}</view>
						<view class="his-col his-col-time">
							<view class="his-time-wrap">
								<text>{{ item.beginTimeText }}</text>
								<text v-if="item.isOpen">~</text>
								<text v-else>{{ item.endTimeText }}</text>
							</view>
						</view>
						<view class="his-col his-col-duration">{{ item.durationMinutesText }}</view>
					</view>
				</view>
				<view v-if="historyList.length === 0 && !historyLoading" class="noList">
					<no-data></no-data>
				</view>
			</scroll-view>
			<screenPopup ref="historyScreenPopup" :height="170" :labelWidth="90"
				:screenPopupDataList.sync="historyScreenPopupDataList" @reset="resetHistorySearch"
				@confirm="confirmHistorySearch"></screenPopup>
		</template>

		<!-- 开始停线 -->
		<uni-popup ref="startPopup" type="center" class="shift-popup-layer">
			<view class="shift-dialog start-dialog">
				<view class="start-dialog-title">开始停线</view>
				<view class="shift-dialog-subtitle">{{ currentCard.WorkCenterName }}</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>开始时间</view>
					<view class="shift-form-control">
						<uni-datetime-picker type="datetime" v-model="startForm.BeginAt" placeholder="请选择" />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>开始停线记录人</view>
					<view class="shift-form-control">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openStartUserPop" v-model="startForm.CreateUserName" placeholder="请选择"
							disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>计划内/外</view>
					<view class="shift-form-control">
						<radio-group class="schedule-radio-row" @change="onScheduledRadioChange">
							<label class="schedule-radio-label">
								<radio value="1" :checked="startForm.IsScheduled === true" color="#e43d33" />
								<text>计划内</text>
							</label>
							<label class="schedule-radio-label">
								<radio value="0" :checked="startForm.IsScheduled === false" color="#e43d33" />
								<text>计划外</text>
							</label>
						</radio-group>
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>停线原因</view>
					<view class="shift-form-control">
						<uni-easyinput v-model="startForm.DowntimeReason" placeholder="请输入停线原因" />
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
					<view class="shift-dialog-btn shift-dialog-btn-confirm" @click="confirmStart">确定</view>
				</view>
			</view>
		</uni-popup>
		<user-pop :showValue2.sync="showStartUserPop" @chooseUser="onStartUserChoose"
			:choosedUserList="choosedStartUserList" :IsSingle="true" :zIndex="110"></user-pop>

		<!-- 结束停线 -->
		<uni-popup ref="endPopup" type="center" class="shift-popup-layer">
			<view class="shift-dialog start-dialog">
				<view class="start-dialog-title">结束停线</view>
				<view class="shift-dialog-subtitle">{{ currentCard.WorkCenterName }}</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>开始时间</view>
					<view class="shift-form-control">
						<uni-datetime-picker type="datetime" v-model="endForm.BeginAt" placeholder="请选择" disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>开始停线记录人</view>
					<view class="shift-form-control">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							v-model="endForm.CreateUserName" placeholder="请选择" disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>计划内/外</view>
					<view class="shift-form-control">
						<radio-group class="schedule-radio-row">
							<label class="schedule-radio-label">
								<radio value="1" :checked="endForm.IsScheduled === true" color="#e43d33" disabled />
								<text>计划内</text>
							</label>
							<label class="schedule-radio-label">
								<radio value="0" :checked="endForm.IsScheduled === false" color="#e43d33" disabled />
								<text>计划外</text>
							</label>
						</radio-group>
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>停线原因</view>
					<view class="shift-form-control">
						<uni-easyinput v-model="endForm.DowntimeReason" placeholder="请输入停线原因" />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>结束时间</view>
					<view class="shift-form-control">
						<uni-datetime-picker type="datetime" v-model="endForm.EndAt" placeholder="请选择" />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label"><text class="is-required">*</text>结束停线记录人</view>
					<view class="shift-form-control">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openEndUserPop" v-model="endForm.CloseUserName" placeholder="请选择"
							disabled />
					</view>
				</view>
				<view class="shift-form-row">
					<view class="shift-form-label">备注</view>
					<view class="shift-form-control">
						<uni-easyinput v-model="endForm.Memo" placeholder="" disabled />
					</view>
				</view>
				<view class="shift-dialog-actions">
					<view class="shift-dialog-btn shift-dialog-btn-cancel" @click="closeEndPopup">取消</view>
					<view class="shift-dialog-btn shift-dialog-btn-confirm" @click="confirmEnd">确定</view>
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
import screenPopup from '@/components/screenPopup.vue'

const historyScreenPopupData = [{
  key: 'WorkCenterName',
  value: '',
  name: '生产中心',
  type: 'input'
}, {
  key: 'DowntimeReason',
  value: '',
  name: '停线原因',
  type: 'input'
}, {
  key: 'IsScheduled',
  value: '',
  name: '计划内/外',
  type: 'checkbox',
  array: [{
    value: 'true',
    text: '计划内'
  }, {
    value: 'false',
    text: '计划外'
  }]
}]

export default {
  components: {
    screenPopup
  },
  data() {
    return {
      AreaList: [],
      tabIndex: 0,
      tabWidth: 0,
      cardList: [],
      scrollHeight: 400,
      historyScrollHeight: 400,
      trigger: false,
      historyTrigger: false,
      loading: false,
      historyLoading: false,
      showHistory: false,
      historyList: [],
      historySearch: {
        WorkCenterName: '',
        DowntimeReason: '',
        IsScheduled: ''
      },
      historyScreenPopupDataList: JSON.parse(JSON.stringify(historyScreenPopupData)),
      historyScreenPopupData: historyScreenPopupData,
      currentCard: {},
      openRcd: null,
      startForm: {
        BeginAt: '',
        CreatedBy: '',
        CreateUserName: '',
        IsScheduled: false,
        DowntimeReason: '',
        Memo: ''
      },
      endForm: {
        BeginAt: '',
        CreatedBy: '',
        CreateUserName: '',
        IsScheduled: false,
        DowntimeReason: '',
        Memo: '',
        EndAt: '',
        ClosedBy: '',
        CloseUserName: ''
      },
      showStartUserPop: false,
      showEndUserPop: false,
      choosedStartUserList: [],
      choosedEndUserList: [],
      type: '',
      message: ''
    }
  },
  mounted() {
    this.calcScrollHeight()
    uni.onWindowResize(() => this.calcScrollHeight())
    this.getArea()
  },
  methods: {
    calcScrollHeight() {
      uni.getSystemInfo({
        success: (res) => {
          // 独立页面：不再扣除底部 tabBar
          const bottomBar = 0
          const safeBottom = (res.safeAreaInsets && res.safeAreaInsets.bottom) || 0
          this.scrollHeight = res.windowHeight - bottomBar - safeBottom - 56
          this.historyScrollHeight = res.windowHeight - bottomBar - safeBottom - 116
        }
      })
    },
    formatHistoryBeginTime(beginAt) {
      const begin = beginAt ? moment(beginAt) : null
      return begin && begin.isValid() ? begin.format('YYYY-MM-DD HH:mm') : '-'
    },
    formatHistoryEndTime(endAt) {
      if (!endAt) return ''
      const end = moment(endAt)
      return end.isValid() ? end.format('YYYY-MM-DD HH:mm') : ''
    },
    formatHistoryDuration(beginAt, endAt) {
      const begin = moment(beginAt)
      if (!begin.isValid()) return '-'
      const end = endAt ? moment(endAt) : moment()
      if (!end.isValid()) return '-'
      const minutes = Math.max(0, Math.floor(end.diff(begin) / 60000))
      return minutes + '分钟'
    },
    isDowntimeOpen(rcd) {
      return !!(rcd && (rcd.ClosedBy == null || rcd.ClosedBy === '') && !rcd.EndAt)
    },
    showToast(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    buildDurationInfo(beginAt) {
      const begin = moment(beginAt)
      const now = moment()
      if (!begin.isValid()) {
        return { overDay: false, text: '-', dayText: '', timeText: '' }
      }
      const ms = Math.max(0, now.diff(begin))
      const totalSec = Math.floor(ms / 1000)
      const days = Math.floor(totalSec / 86400)
      const remain = totalSec % 86400
      const hh = String(Math.floor(remain / 3600)).padStart(2, '0')
      const mm = String(Math.floor((remain % 3600) / 60)).padStart(2, '0')
      const ss = String(remain % 60).padStart(2, '0')
      const timeText = hh + '时' + mm + '分' + ss + '秒'
      if (days >= 1) {
        return {
          overDay: true,
          text: days + '天 ' + timeText,
          dayText: days + '天',
          timeText: timeText
        }
      }
      return { overDay: false, text: timeText, dayText: '', timeText: timeText }
    },
    getCurrentUser() {
      const userId = uni.getStorageSync('UserId')
      const userName = uni.getStorageSync('UserName') || ''
      return { userId: userId || '', userName }
    },
    getArea() {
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
      this.$http.post('/Api/FactoryModel/GetAreaList', JSON.stringify(sortFilter)).then(res => {
        if (!this.$isApiSuccess(res)) {
          this.AreaList = []
          return
        }
        this.AreaList = (this.$getApiData(res) || {}).Collection || []
        this.tabIndex = 0
        this.setTabWidth()
        if (this.AreaList.length > 0) {
          this.loadCards()
        } else {
          this.cardList = []
        }
      }).catch(() => {
        this.AreaList = []
        this.cardList = []
      })
    },
    setTabWidth() {
      this.$nextTick(async function () {
        let w = 0
        const query = uni.createSelectorQuery()
        await query.selectAll('.my-tab-item-area').boundingClientRect(function (rects) {
          (rects || []).forEach(a => {
            w = w + a.width
          })
        }).exec()
        this.tabWidth = w
      })
    },
    clickTab(item, index) {
      this.tabIndex = index
      if (this.showHistory) {
        this.loadHistoryList()
      } else {
        this.loadCards()
      }
    },
    refresherrefresh() {
      this.trigger = true
      this.loadCards().finally(() => {
        setTimeout(() => {
          this.trigger = false
        }, 400)
      })
    },
    refresherrefreshHistory() {
      this.historyTrigger = true
      this.loadHistoryList().finally(() => {
        setTimeout(() => {
          this.historyTrigger = false
        }, 400)
      })
    },
    openHistory() {
      this.showHistory = true
      this.loadHistoryList()
    },
    closeHistory() {
      this.showHistory = false
      this.loadCards()
    },
    openHistorySearch() {
      this.historyScreenPopupDataList.forEach(item => {
        if (Object.prototype.hasOwnProperty.call(this.historySearch, item.key)) {
          item.value = this.historySearch[item.key]
        }
      })
      if (this.$refs.historyScreenPopup) this.$refs.historyScreenPopup.show()
    },
    resetHistorySearch() {
      this.historyScreenPopupDataList = JSON.parse(JSON.stringify(this.historyScreenPopupData))
      this.historyScreenPopupDataList.forEach(item => {
        this.$set(this.historySearch, item.key, item.value)
      })
    },
    confirmHistorySearch() {
      this.historyScreenPopupDataList.forEach(item => {
        this.$set(this.historySearch, item.key, item.value)
      })
      this.loadHistoryList()
    },
    buildHistoryFilters(areaId) {
      const filters = [{
        FieldName: 'AreaId',
        FieldValues: [String(areaId)],
        Operator: 'Equals'
      }]
      if (this.historySearch.WorkCenterName) {
        filters.push({
          FieldName: 'WorkCenterName',
          FieldValues: [this.historySearch.WorkCenterName],
          Operator: 'Contains'
        })
      }
      if (this.historySearch.DowntimeReason) {
        filters.push({
          FieldName: 'DowntimeReason',
          FieldValues: [this.historySearch.DowntimeReason],
          Operator: 'Contains'
        })
      }
      const scheduled = this.historySearch.IsScheduled
      if (scheduled) {
        const parts = String(scheduled).split(',').map(s => s.trim()).filter(Boolean)
        if (parts.length === 1) {
          filters.push({
            FieldName: 'IsScheduled',
            FieldValues: [parts[0]],
            Operator: 'Equals'
          })
        }
      }
      return filters
    },
    loadHistoryList() {
      const areaId = this.getCurrentAreaId()
      if (!areaId) {
        this.historyList = []
        return Promise.resolve()
      }
      this.historyLoading = true
      uni.showLoading({ mask: true })
      const filter = {
        FilterConditions: this.buildHistoryFilters(areaId),
        SortConditions: [{
          FieldName: 'BeginAt',
          Operator: 'DESC'
        }]
      }
      return this.$http.post('/api/OrderMgmt/GetDowntimeRcdList', JSON.stringify(filter)).then(res => {
        uni.hideLoading()
        this.historyLoading = false
        if (!this.$isApiSuccess(res)) {
          this.historyList = []
          this.showToast('error', this.$errorMsg(this.$getApiBody(res)) || '加载历史记录失败')
          return
        }
        const list = (this.$getApiData(res) || {}).Collection || []
        this.historyList = list.map(item => {
          const isOpen = this.isDowntimeOpen(item)
          return {
            ...item,
            isOpen,
            beginTimeText: this.formatHistoryBeginTime(item.BeginAt),
            endTimeText: this.formatHistoryEndTime(item.EndAt),
            durationMinutesText: this.formatHistoryDuration(item.BeginAt, item.EndAt)
          }
        })
      }).catch(() => {
        uni.hideLoading()
        this.historyLoading = false
        this.historyList = []
      })
    },
    getCurrentAreaId() {
      const area = this.AreaList[this.tabIndex]
      return area ? area.AreaId : ''
    },
    loadCards() {
      const areaId = this.getCurrentAreaId()
      if (!areaId) {
        this.cardList = []
        return Promise.resolve()
      }
      this.loading = true
      uni.showLoading({ mask: true })
      const wcFilter = {
        FilterConditions: [{
          FieldName: 'AreaId',
          FieldValues: [areaId],
          Operator: 'Equals'
        }],
        SortConditions: [{
          FieldName: 'WorkCenterName',
          Operator: 'ASC'
        }]
      }
      const latestFilter = [{
        FieldName: 'AreaId',
        FieldValues: [areaId],
        Operator: 'Equals'
      }]
      return Promise.all([
        this.$http.post('/Api/FactoryModel/GetWorkCenterList', JSON.stringify(wcFilter)),
        this.$http.post('/api/OrderMgmt/GetWorkCenterLastestDownTimeRcd', JSON.stringify(latestFilter))
      ]).then(([wcRes, downRes]) => {
        uni.hideLoading()
        this.loading = false
        if (!this.$isApiSuccess(wcRes)) {
          this.cardList = []
          this.showToast('error', this.$errorMsg(this.$getApiBody(wcRes)) || '加载生产中心失败')
          return
        }
        const centers = (this.$getApiData(wcRes) || {}).Collection || []
        let downList = []
        if (this.$isApiSuccess(downRes)) {
          const data = this.$getApiData(downRes)
          downList = Array.isArray(data) ? data : ((data && data.Collection) || [])
        }
        const latestMap = {}
        downList.forEach(r => {
          if (r && r.WorkCenterId != null) {
            latestMap[r.WorkCenterId] = r
          }
        })
        this.cardList = centers.map(c => {
          const latest = latestMap[c.WorkCenterId] || null
          const isOpen = !!(latest && (latest.ClosedBy == null || latest.ClosedBy === '') && !latest.EndAt)
          const open = isOpen ? latest : null
          const isDown = !!open
          const duration = isDown ? this.buildDurationInfo(open.BeginAt) : {
            overDay: false,
            text: '',
            dayText: '',
            timeText: ''
          }
          return {
            WorkCenterId: c.WorkCenterId,
            WorkCenterCode: c.WorkCenterCode,
            WorkCenterName: c.WorkCenterName,
            isDown,
            openRcd: open,
            BeginAt: open ? open.BeginAt : null,
            durationOverDay: duration.overDay,
            durationText: duration.text,
            durationDayText: duration.dayText,
            durationTimeText: duration.timeText,
            imageUrl: ''
          }
        }).sort((a, b) => {
          // 停线优先；同状态：非中文名在前、中文名在后，再按名称
          if (a.isDown !== b.isDown) return a.isDown ? -1 : 1
          const aCn = /^[\u4e00-\u9fff]/.test(String(a.WorkCenterName || ''))
          const bCn = /^[\u4e00-\u9fff]/.test(String(b.WorkCenterName || ''))
          if (aCn !== bCn) return aCn ? 1 : -1
          return String(a.WorkCenterName || '').localeCompare(String(b.WorkCenterName || ''), 'zh-CN')
        })
        this.fillWorkCenterImages(this.cardList)
      }).catch(() => {
        uni.hideLoading()
        this.loading = false
        this.cardList = []
      })
    },
    resolveEqImageUrl(eq) {
      if (!eq || !eq.EqImage || !eq.EqImage.length) return ''
      const file = eq.EqImage[0]
      if (this.$getPathByFile) {
        return this.$getPathByFile(file) || ''
      }
      if (file && file.ServerPath && this.$getPathByServerPath) {
        return this.$getPathByServerPath(file.ServerPath) || ''
      }
      return (file && file.ServerPath) || ''
    },
    fillWorkCenterImages(cards) {
      const list = cards || []
      const workCenterIds = list.map(c => c.WorkCenterId).filter(Boolean)
      if (!workCenterIds.length) return
      const requestToken = Date.now()
      this._imageRequestToken = requestToken
      const unitFilter = {
        FilterConditions: [{
          FieldName: 'WorkCenterId',
          FieldValues: workCenterIds.map(String),
          Operator: 'Or'
        }]
      }
      this.$http.post('/api/FactoryModel/GetWorkUnitList', JSON.stringify(unitFilter)).then(res => {
        if (this._imageRequestToken !== requestToken || !this.$isApiSuccess(res)) return
        const units = (this.$getApiData(res) || {}).Collection || []
        const unitByCenter = {}
        units.forEach(u => {
          const wcId = u.WorkCenterId
          if (wcId == null) return
          const prev = unitByCenter[wcId]
          if (!prev || String(u.WorkUnitCode || '').localeCompare(String(prev.WorkUnitCode || '')) > 0) {
            unitByCenter[wcId] = u
          }
        })
        const selectedUnits = Object.keys(unitByCenter).map(k => unitByCenter[k])
        const workUnitIds = selectedUnits.map(u => u.WorkUnitId).filter(Boolean)
        if (!workUnitIds.length) return
        const unitToCenter = {}
        selectedUnits.forEach(u => {
          unitToCenter[u.WorkUnitId] = u.WorkCenterId
        })
        const eqFilter = {
          FilterConditions: [{
            FieldName: 'WorkUnitId',
            FieldValues: workUnitIds.map(String),
            Operator: 'Or'
          }]
        }
        return this.$http.post('/api/FactoryModel/GetEqList', JSON.stringify(eqFilter)).then(res2 => {
          if (this._imageRequestToken !== requestToken || !this.$isApiSuccess(res2)) return
          const eqs = (this.$getApiData(res2) || {}).Collection || []
          const eqByUnit = {}
          eqs.forEach(eq => {
            const wuId = eq.WorkUnitId
            if (!wuId) return
            const prev = eqByUnit[wuId]
            if (!prev) {
              eqByUnit[wuId] = eq
              return
            }
            if (eq.IsHost && !prev.IsHost) {
              eqByUnit[wuId] = eq
            }
          })
          Object.keys(eqByUnit).forEach(wuId => {
            const workCenterId = unitToCenter[wuId]
            const url = this.resolveEqImageUrl(eqByUnit[wuId])
            if (!url || workCenterId == null) return
            const current = this.cardList.find(c => c.WorkCenterId === workCenterId)
            if (current) {
              this.$set(current, 'imageUrl', url)
            }
          })
        })
      }).catch(() => { })
    },
    onSwitchTap(item) {
      if (!item) return
      if (item.isDown) {
        if (this.DisabledBtn('WOM.LineStopRecord.Edit')) return
        this.openEndDialog(item)
      } else {
        if (this.DisabledBtn('WOM.LineStopRecord.Add')) return
        this.openStartDialog(item)
      }
    },
    openStartDialog(item) {
      this.currentCard = item
      this.openRcd = null
      const user = this.getCurrentUser()
      const now = moment().format('YYYY-MM-DD HH:mm:ss')
      this.startForm = {
        BeginAt: now,
        CreatedBy: user.userId,
        CreateUserName: user.userName,
        IsScheduled: false,
        DowntimeReason: '',
        Memo: ''
      }
      this.choosedStartUserList = user.userId ? [{
        UserId: user.userId,
        UserName: user.userName
      }] : []
      if (this.$refs.startPopup) this.$refs.startPopup.open()
    },
    closeStartPopup() {
      if (this.$refs.startPopup) this.$refs.startPopup.close()
    },
    openStartUserPop() {
      this.showStartUserPop = true
    },
    onStartUserChoose(list) {
      if (!list || !list.length) return
      this.startForm.CreatedBy = list[0].UserId
      this.startForm.CreateUserName = list[0].UserName
      this.choosedStartUserList = list
    },
    onScheduledRadioChange(e) {
      this.startForm.IsScheduled = String(e && e.detail && e.detail.value) === '1'
    },
    confirmStart() {
      if (!this.startForm.BeginAt) {
        this.showToast('warn', '请选择开始时间')
        return
      }
      if (!this.startForm.CreatedBy) {
        this.showToast('warn', '请选择开始停线记录人')
        return
      }
      if (!this.startForm.DowntimeReason || !String(this.startForm.DowntimeReason).trim()) {
        this.showToast('warn', '请输入停线原因')
        return
      }
      const payload = {
        Id: 0,
        WorkCenterId: this.currentCard.WorkCenterId,
        WorkCenterCode: this.currentCard.WorkCenterCode || '',
        WorkCenterName: this.currentCard.WorkCenterName || '',
        BeginAt: this.startForm.BeginAt,
        CreatedBy: this.startForm.CreatedBy,
        CreateUserName: this.startForm.CreateUserName || '',
        EndAt: null,
        ClosedBy: null,
        CloseUserName: null,
        IsScheduled: !!this.startForm.IsScheduled,
        DowntimeReason: String(this.startForm.DowntimeReason).trim(),
        Memo: this.startForm.Memo || ''
      }
      uni.showLoading({ mask: true })
      this.$http.post('/api/OrderMgmt/CreateDowntimeRcd', JSON.stringify(payload)).then(res => {
        uni.hideLoading()
        if (this.$isApiSuccess(res)) {
          this.closeStartPopup()
          this.showToast('success', '开始停线成功')
          this.loadCards()
        } else {
          this.showToast('error', this.$errorMsg(this.$getApiBody(res)) || '开始停线失败')
        }
      }).catch(() => {
        uni.hideLoading()
        this.showToast('error', '开始停线失败')
      })
    },
    openEndDialog(item) {
      if (!item.openRcd) {
        this.showToast('warn', '未找到停线记录')
        return
      }
      this.currentCard = item
      this.openRcd = item.openRcd
      const user = this.getCurrentUser()
      const now = moment().format('YYYY-MM-DD HH:mm:ss')
      const beginAt = this.openRcd.BeginAt
        ? moment(this.openRcd.BeginAt).format('YYYY-MM-DD HH:mm:ss')
        : ''
      this.endForm = {
        BeginAt: beginAt,
        CreatedBy: this.openRcd.CreatedBy,
        CreateUserName: this.openRcd.CreateUserName || '',
        IsScheduled: !!this.openRcd.IsScheduled,
        DowntimeReason: this.openRcd.DowntimeReason || '',
        Memo: this.openRcd.Memo || '',
        EndAt: now,
        ClosedBy: user.userId,
        CloseUserName: user.userName
      }
      this.choosedEndUserList = user.userId ? [{
        UserId: user.userId,
        UserName: user.userName
      }] : []
      if (this.$refs.endPopup) this.$refs.endPopup.open()
    },
    closeEndPopup() {
      if (this.$refs.endPopup) this.$refs.endPopup.close()
    },
    openEndUserPop() {
      this.showEndUserPop = true
    },
    onEndUserChoose(list) {
      if (!list || !list.length) return
      this.endForm.ClosedBy = list[0].UserId
      this.endForm.CloseUserName = list[0].UserName
      this.choosedEndUserList = list
    },
    confirmEnd() {
      if (!this.openRcd) {
        this.showToast('warn', '未找到停线记录')
        return
      }
      if (!this.endForm.DowntimeReason || !String(this.endForm.DowntimeReason).trim()) {
        this.showToast('warn', '请输入停线原因')
        return
      }
      if (!this.endForm.EndAt) {
        this.showToast('warn', '请选择结束时间')
        return
      }
      if (!this.endForm.ClosedBy) {
        this.showToast('warn', '请选择结束停线记录人')
        return
      }
      const payload = {
        Id: this.openRcd.Id,
        WorkCenterId: this.currentCard.WorkCenterId || this.openRcd.WorkCenterId,
        WorkCenterCode: this.openRcd.WorkCenterCode || this.currentCard.WorkCenterCode || '',
        WorkCenterName: this.openRcd.WorkCenterName || this.currentCard.WorkCenterName || '',
        BeginAt: this.openRcd.BeginAt,
        CreatedBy: this.openRcd.CreatedBy,
        CreateUserName: this.openRcd.CreateUserName || '',
        EndAt: this.endForm.EndAt,
        ClosedBy: this.endForm.ClosedBy,
        CloseUserName: this.endForm.CloseUserName || '',
        IsScheduled: !!this.openRcd.IsScheduled,
        DowntimeReason: String(this.endForm.DowntimeReason).trim(),
        Memo: this.openRcd.Memo || ''
      }
      uni.showLoading({ mask: true })
      this.$http.post('/api/OrderMgmt/CloseDowntimeRcd', JSON.stringify(payload)).then(res => {
        uni.hideLoading()
        if (this.$isApiSuccess(res)) {
          this.closeEndPopup()
          this.showToast('success', '结束停线成功')
          this.loadCards()
        } else {
          this.showToast('error', this.$errorMsg(this.$getApiBody(res)) || '结束停线失败')
        }
      }).catch(() => {
        uni.hideLoading()
        this.showToast('error', '结束停线失败')
      })
    }
  }
}
</script>


<style>
.shift-popup-layer.uni-popup {
	z-index: 100 !important;
}

.my-tab-row {
	display: flex;
	align-items: flex-start;
	padding: 10px 10px 5px;
	box-sizing: border-box;
	width: 100%;
}

/* flex 子项 + scroll-view：用 width:0 限制宽度，平板才能横向滑动 */
.my-tab-scroll-wrap {
	flex: 1;
	width: 0;
	min-width: 0;
	overflow: hidden;
}

.my-tab-row .my-tab-container {
	width: 100%;
	white-space: nowrap;
	padding-top: 0 !important;
}

.my-tab-in {
	display: inline-flex;
	flex-direction: row;
	flex-wrap: nowrap;
	justify-content: flex-start;
	vertical-align: top;
}

.my-tab-in .my-tab-item {
	float: none;
	flex-shrink: 0;
}

.history-entry,
.history-back {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	height: 26px;
	margin-left: 8px;
	padding: 0 6px;
	color: #333;
	font-size: 14px;
	line-height: 26px;
}

.history-entry-icon {
	font-size: 16px;
	margin-right: 4px;
	color: #666;
	line-height: 26px;
}

.history-back text {
	margin-left: 2px;
}

.history-search {
	margin-top: 8px;
	margin-bottom: 0;
}

.his-scroll {
	padding: 12px 10px 0;
	box-sizing: border-box;
}

.his-table {
	width: 100%;
	background: #fff;
}

.his-head,
.his-row {
	display: flex;
	align-items: center;
	border-bottom: 1px solid #eee;
	width: 100%;
	box-sizing: border-box;
}

.his-head {
	background: #1e3a5f;
	color: #fff;
	font-size: 14px;
	font-weight: 600;
}

.his-row {
	background: #fff;
	font-size: 14px;
	color: #333;
	min-height: 52px;
}

.his-col {
	padding: 8px 4px;
	display: flex;
	align-items: center;
	justify-content: center;
	text-align: center;
	word-break: break-all;
	box-sizing: border-box;
	min-width: 0;
}

.his-col-center {
	flex: 1.1;
	min-width: 72px;
}

.his-col-status {
	flex: 1;
	min-width: 70px;
}

.his-col-reason {
	flex: 1.4;
	min-width: 90px;
}

.his-col-time {
	flex: 1.8;
	min-width: 130px;
}

.his-col-duration {
	flex: 1;
	min-width: 70px;
}

.his-time-wrap {
	display: flex;
	flex-direction: column;
	align-items: center;
	line-height: 1.35;
	width: 100%;
}

.his-tag {
	display: inline-block;
	padding: 2px 10px;
	border-radius: 12px;
	font-size: 12px;
	color: #fff;
	line-height: 1.4;
}

.his-tag-open {
	background: #f0001a;
}

.his-tag-closed {
	background: #9e9e9e;
}

.wc-scroll {
	padding: 10px 10px 0;
	box-sizing: border-box;
}

.wc-grid {
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-start;
}

.wc-card {
	width: calc(50% - 6px);
	margin-right: 12px;
	margin-bottom: 12px;
	background: #fff;
	border-radius: 12px;
	padding: 12px 10px;
	box-sizing: border-box;
	border: 2px solid #32ce7b;
}

.wc-card:nth-child(2n) {
	margin-right: 0;
}

.wc-card-normal {
	border-color: #32ce7b;
}

.wc-card-down {
	border-color: #f0001a;
}

.wc-card-body {
	display: flex;
	align-items: stretch;
}

.wc-card-img-wrap {
	width: 130px;
	height: 72px;
	flex-shrink: 0;
	margin-right: 10px;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #f5f5f5;
	border-radius: 8px;
	overflow: hidden;
}

.wc-card-img {
	width: 100%;
	height: 100%;
	display: block;
}

.wc-card-img-empty {
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.wc-card-right {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.wc-card-name {
	font-size: 15px;
	font-weight: bold;
	color: #000;
	line-height: 1.3;
	word-break: break-all;
	text-align: center;
}

.wc-card-divider {
	height: 1px;
	background: #eee;
	margin: 8px 0;
}

.wc-card-footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: auto;
}

.wc-card-status {
	font-size: 14px;
	font-weight: 600;
	flex: 1;
	min-width: 0;
	padding-right: 6px;
	color: #000;
}

.wc-switch {
	width: 44px;
	height: 24px;
	border-radius: 12px;
	position: relative;
	flex-shrink: 0;
	transition: background-color 0.2s;
}

.wc-switch-normal {
	background-color: #32ce7b;
}

.wc-switch-down {
	background-color: #f0001a;
}

.wc-switch-dot {
	position: absolute;
	top: 2px;
	width: 20px;
	height: 20px;
	border-radius: 50%;
	background: #fff;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
	transition: left 0.2s;
}

.wc-switch-normal .wc-switch-dot {
	left: 2px;
}

.wc-switch-down .wc-switch-dot {
	left: 22px;
}

.duration-multi {
	display: flex;
	flex-direction: column;
	line-height: 1.25;
	color: #000;
}

.noList {
	padding: 40px 0;
}

.shift-dialog {
	width: 70vw;
	max-width: 94vw;
	background: #fff;
	border-radius: 12px;
	padding: 16px;
	box-sizing: border-box;
}

.start-dialog-title {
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

.shift-form-label {
	width: 130px;
	flex-shrink: 0;
	font-size: 14px;
	color: #333;
	text-align: right;
	padding-right: 10px;
	box-sizing: border-box;
	white-space: nowrap;
}

.shift-form-label .is-required {
	color: #e43d33;
	margin-right: 2px;
}

.shift-form-control {
	flex: 1;
	min-width: 0;
}

.schedule-radio-row {
	display: flex;
	align-items: center;
	gap: 20px;
}

.schedule-radio-label {
	display: flex;
	align-items: center;
	font-size: 14px;
	color: #333;
}

.schedule-radio-label text {
	margin-left: 4px;
}

.shift-dialog-actions {
	display: flex;
	justify-content: space-between;
	margin-top: 16px;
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
	background: #f0f0f0;
	color: #666;
}

.shift-dialog-btn-confirm {
	background: #e43d33;
	color: #fff;
}

.my-tab-name {
	white-space: nowrap;
}
</style>
