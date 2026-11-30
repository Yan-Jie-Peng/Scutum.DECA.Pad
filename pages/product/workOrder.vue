<template>
	<view class="container page-list-container">
		<view class="top-tit-container" v-if="!hideAreaTab">
			<view class="top-tit-item">
				<view class="top-tit-item-name">工单列表</view>
			</view>
		</view>
		<view class="my-tab-out" style="padding-top: 10px;" v-if="!hideAreaTab">
			<scroll-view class="my-tab-container workOrder-tab-container" scroll-x="true">
				<view class="my-tab-in" :style="{width:tabWidth+'px'}">
					<view
						:class="tabIndex==index?'my-tab-item-area my-tab-item my-current-tab-item':'my-tab-item-area my-tab-item'"
						v-for="(item,index) in AreaList" :key="item.AreaId" @click="clickTab(item,index)">
						<view class="my-tab-name">{{item.AreaName}}</view>
						<view class="my-tab-line"></view>
					</view>
				</view>
			</scroll-view>
		</view>
		<view class="handle-container">
			<view class="input-container" style="width: calc(100% - 30px);">
				<input type="text" class="input1" style="left: 10px;" placeholder="请输入生产中心名称"
					v-model="searchData0.WorkCenterName" confirm-type="search" @confirm="actionSend"
					@keyup.enter="actionSend">
			</view>
			<i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="getSearch"></i>
		</view>
		<scroll-view class="content-container" refresher-enabled :refresher-threshold="60"
			:refresher-triggered="trigger" @refresherrefresh="refresherrefresh" scroll-y="true"
			:scroll-top="scrollToTop1" :style="{height: scrollHeight+'px','margin-top':'10px'}"
			@scrolltolower="handleScrollToLower">

			<view class="main-list-out" ref='mainListOut' :style="{paddingTop:0+'px'}" >
				<view class="main-list0 data-container" style="padding: 0 10px;">
					<uni-swipe-action ref="swipeAction" v-if="cardList.length>0">
						<uni-list :border="false">
							<uni-swipe-action-item :class="'swipe-action-item swipe-action-item-'+item.WorkOrderStatus"
								style="margin-bottom:10px;border-radius: 12px;" v-for="(item,index) in cardList"
								:key="item.WorkOrderId" :right-options="item.btnList"
								@click="clickBtn($event,item,index)" :threshold="0">
								<uni-list-item :border="false">
									<template v-slot:body>
										<view style="width:100%" @click="clickList(item)" class='list-item'>
											<view class="text-row"
												style="justify-content: space-between;align-items: center;">
												<!--   <view class="eq-img" style="width: 40%;height: 60px;">
                          <image :src="getEqImg(item)" mode="aspectFit" style="width: 100%;height: 100%;"></image>
                        </view> -->
												<view class="text-title  text-title-head">
													{{item.WorkCenterName?item.WorkCenterName:'-'}}
												</view>
												<view class="state-item" :state="item.WorkOrderStatus">
													{{getWorkOrderStatusText(item.WorkOrderStatus)}}
												</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width:70px;">
													ERP工单号
												</view>
												<view class="text-normal  text-right"
													style="overflow: hidden;text-overflow: ellipsis;">
													{{item.MfgOrderNo}}
												</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width:70px;">
													工单号
												</view>
												<view class="text-normal  text-right"
													style="overflow: hidden;text-overflow: ellipsis;">
													{{item.WorkOrderNo}}
												</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width:70px;">
													产品编码
												</view>
												<view class="text-normal  text-right"
													style="overflow: hidden;text-overflow: ellipsis;">
													{{item.ProductCode}}
												</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width:70px;">
													产品名称
												</view>
												<view class="text-normal  text-right"
													style="overflow: hidden;text-overflow: ellipsis;">
													{{item.ProductName}}
												</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width:70px;">
													产品规格
												</view>
												<view class="text-normal  text-right"
													style="overflow: hidden;text-overflow: ellipsis;">
													{{item.ProductModelNo}}
												</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width:70px;">
													工序
												</view>
												<view class="text-normal  text-right"
													style="overflow: hidden;text-overflow: ellipsis;">
													{{item.OperationName}}
												</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width:70px;">
													计划开始
												</view>
												<view class="text-normal  text-right"
													style="overflow: hidden;text-overflow: ellipsis;">
													{{$moment(item.PlanStartAt).format("YYYY-MM-DD HH:mm")}}
												</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width:70px;">
													首检时间
												</view>
												<view class="text-normal  text-right"
													style="overflow: hidden;text-overflow: ellipsis;">
													<text v-if="isFirstArticleJudged(item)"
														:class="getFirstArticleInspClass(item)">{{formatFirstArticleJudgedAt(item)}}</text>
													<text v-else-if="isFirstArticleExempt(item)">-</text>
													<text v-else-if="isFirstArticleInspecting(item)" class="first-insp-doing">首检中</text>
													<text v-else class="first-insp-none">未首检</text>
												</view>
											</view>
											<view class="text-row">
												<view class="text-title" style="width:70px;">
													进度
												</view>
												<view class="text-normal  text-right"
													style="overflow: hidden;text-overflow: ellipsis;display: flex; align-items: center;width: calc(100% - 110px);">
													<progress :percent="getPercent(item.CpltQty,item.Qty)"
														stroke-width="7"
														:activeColor="getProgressColor(item.CpltQty, item.Qty)"
														backgroundColor="#e5e7eb" :show-info="false" />
													<text style="white-space: nowrap;">{{formatNumber(item.CpltQty)}} /
														{{formatNumber(item.Qty)}}</text>
												</view>
											</view>
											<!-- 	<view class="text-row" v-for="(item1,index1) in item.ProductionCompletionOrderPropItem" :key="index1+'-'">
											<view class="text-title" style="width:110px;">
												{{item1.ProductionCompletionOrderPropName}}
											</view>
											<view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
												<view style="display: flex; align-items: center;">
													{{item1.ProductionCompletionOrderPropValue}}
												</view>
											</view>
										</view> -->
											<!-- <view class="text-row">
                        <view class="text-title" style="width:110px;">
                          开始日期
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{$moment(item.StartDateTime).format("YYYY-MM-DD")}}
                          </view>
                        </view>
                      </view>
                      <view class="text-row">
                        <view class="text-title" style="width:110px;">
                          结束日期
                        </view>
                        <view class="text-normal  text-right" style="overflow: hidden;text-overflow: ellipsis;">
                          <view style="display: flex; align-items: center;">
                            {{$moment(item.EndDateTime).format("YYYY-MM-DD")}}
                          </view>
                        </view>
                      </view> -->
										</view>
									</template>
								</uni-list-item>
							</uni-swipe-action-item>
						</uni-list>
					</uni-swipe-action>
					<view v-else class="noList">
						<no-data></no-data>
					</view>
				</view>
			</view>

		</scroll-view>
		<view class="batch-cplt-bar" v-if="!DisabledBtn('WOM.WorkOrderMgmt.Report')">
			<view class="batch-cplt-bar-out">
				<view class="batch-cplt-item" @click="goBatchMfgCplt">
					<i class="scutumfont scutum-gongdan"></i>
					<view class="batch-cplt-item-text">批量报工</view>
				</view>
			</view>
		</view>
		<!-- 筛选的弹出层 -->
		<screenPopup ref="screenPopupSearch" :height="350" :screenPopupDataList.sync="screenPopupDataList"
			@reset="reset" @confirm="confirm" @changeSelect="changeSelect"></screenPopup>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
		<uni-popup ref="popupDialog" type="dialog">
			<uni-popup-dialog :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')"
				:confirmText="$t('Notice.Modal_ConfirmText')" @confirm="confirmPopupDialog">
				<view v-if="needMemoAction" class="action-memo-wrap">
					<view class="action-memo-tip">{{ content }}</view>
					<textarea v-model="actionMemo" class="action-memo-input" placeholder="请输入备注" />
				</view>
				<view v-else>
					<text>{{ content }}</text>
				</view>
			</uni-popup-dialog>
		</uni-popup>
	</view>
</template>

<script>
import screenPopup from '../../components/screenPopup.vue';
import searchInput from '../../components/searchInput.vue';
import moment from '@/common/js/moment.js';
// let dataStart = moment().add(-7, "days").format("YYYY-MM-DD");
// let dataEnd = moment().add(1, "months").format("YYYY-MM-DD");
let dataStart = "";
let dataEnd = "";
import {
  hasBtn
} from "@/common/js/tools.js";
export default {
  data() {
    return {
      currentRadio: "1",
      actionMemo: "",
      actionType: "",
      actionItem: "",
      title: "",
      content: "",
      trigger: false,
      loadingData: true,
      scrollToTop1: 0,
      scrollHeight: 0,
      currentItem: "100",
      clickSwipe: false,
      safeAreaInsets_bottom: "",
      PageIndex: 1,
      PageSize: 20, //一页加载20条
      TotalCount0: 1, //总页数
      message: "",
      type: '',
      cardList: [], //列表的值
      hideAreaTab: false,
      fixedAreaId: '',
      fixedAreaName: '',
      searchData0: {
        WorkOrderStatus: "200,210,220"
      },
      showCardList: false,
      CreateNum: "",
      CheckNum: "",
      WarehouseList: [],
      screenPopupDataList: [],
      showDrawer: 0,
      CreateNum: 0,
      WaitingNum: 0,
      RunningNum: 0,
      SuspendNum: 0,
      FinishNum: 0,
      tabWidth: 0,
      tabIndex: 0,
      AreaList: [],
      inspWhiteSettings: [],
      selectWorkCenterName: {},
      screenPopupData: [{
        key: 'WorkOrderStatus',
        value: '200,210,220',
        name: "工单状态",
        type: 'checkbox',
        array: [{
          value: 200,
          text: "待生产"
        }, {
          value: 210,
          text: "进行中"
        }, {
          value: 220,
          text: "已挂起"
        }, {
          value: 300,
          text: "已完工"
          // }, {
          //   value: 400,
          //   text: "已关闭"
        }],
      }, {
        key: 'WorkCenterName',
        value: '',
        name: "生产中心",
        type: 'input',
        // type: 'select',
        // array: [],
      }, {
        key: 'ProductCode',
        value: '',
        name: "产品编码",
        type: 'input',
      }, {
        key: 'ProductName',
        value: '',
        name: "产品名称",
        type: 'input',
      }, {
        key: 'MfgOrderNo',
        value: '',
        name: "ERP工单号",
        type: 'input',
      }, {
        key: 'WorkOrderNo',
        value: '',
        name: "工单号",
        type: 'input',
      }, {
        key: 'StartDateTime',
        value: dataStart,
        name: "工单日期开始",
        type: 'date'
      }, {
        key: 'EndDateTime',
        value: dataEnd,
        name: "工单日期结束",
        type: 'date'
      },],
    };
  },
  components: {
    searchInput,
    screenPopup
  },
  onReady() {
    const title = this.fixedAreaName ? (this.fixedAreaName + ' - 工单') : '生产工单'
    uni.setNavigationBarTitle({
      title: title
    })
  },
  onLoad(option) {
    if (option && option.AreaId) {
      this.fixedAreaId = option.AreaId
    }
    if (option && option.AreaName) {
      this.fixedAreaName = decodeURIComponent(option.AreaName)
    }
    if (option && (option.hideAreaTab == '1' || option.hideAreaTab === 'true')) {
      this.hideAreaTab = true
    }
    this.$nextTick(() => {
      this.calcScrollHeight()
    })
  },
  onUnload() {
    if (this.hideAreaTab) {
      uni.$emit('refreshWorkOrderArea')
    }
  },
  computed: {
    i18n() {
      return this.$t('Service')
    },
    needMemoAction() {
      return ['启动', '挂起', '恢复', '完工'].indexOf(this.actionType) > -1
    }
  },
  onResize() {
    this.$store.commit('resetSystemInfo'); //修改store里的系统信息（屏幕的宽高）
    this.showCardList = false;
    this.$nextTick(function () {
      this.showCardList = true;
    });
  },

  async mounted() {
    this.safeAreaInsets_bottom = this.$store.state.safeAreaInsets_bottom
    this.calcScrollHeight()
    uni.onWindowResize(() => {
      this.calcScrollHeight()
    });

    this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
    this.loadInspWhiteSettings()
    if (this.hideAreaTab && this.fixedAreaId) {
      this.loadData();
    } else {
      await this.getArea()
      if (this.AreaList.length == 0) {
        return
      }
      this.loadData();
    }
    uni.$on("refreshWorkOrder", (id) => {
      if (!id) {
        this.PageIndex = 1
        this.cardList = []
        this.loadData()
      } else { //编辑以后刷新列表
        this.$http.get("/api/OrderMgmt/getWorkOrderbyid?id=" + id).then(res => {
          if (this.$isApiSuccess(res)) {
            let result = this.$getApiData(res)
            let index_;
            this.cardList.forEach((a, index) => {
              if (a.WorkOrderId == id) {
                for (let n in a) {
                  if (result[n] || result[n] == 0) {
                    a[n] = result[n]
                  }
                }
                // 取消免检后为 null，需显式覆盖，否则会残留旧标记
                a.WorkOrderNonFai = result.WorkOrderNonFai || null
              }
            })
            this.$forceUpdate()
          }
        })
      }
    })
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
    /** 已判定(110)/已审核(200) */
    isFirstArticleJudged(item) {
      const insp = item && item.FirstArticleInspOrder
      if (!insp) return false
      const status = Number(insp.InspOrderStatus)
      return status === 110 || status === 200
    },
    /** 判定时间；优先 JudgedAt，其次 ReviewedAt */
    getFirstArticleJudgedAt(item) {
      if (!this.isFirstArticleJudged(item)) return ''
      const insp = item.FirstArticleInspOrder
      return insp.JudgedAt || insp.ReviewedAt || ''
    },
    formatFirstArticleJudgedAt(item) {
      const judgedAt = this.getFirstArticleJudgedAt(item)
      if (!judgedAt) return '-'
      const m = this.$moment(judgedAt)
      return m && m.isValid() ? m.format('YYYY-MM-DD HH:mm') : String(judgedAt)
    },
    getFirstArticleInspClass(item) {
      const insp = item && item.FirstArticleInspOrder
      const result = insp ? Number(insp.InspResult) : NaN
      return result === 1 ? 'first-insp-ok' : 'first-insp-ng'
    },
    /** 待检(0)/检验中(100) → 首检中 */
    isFirstArticleInspecting(item) {
      const insp = item && item.FirstArticleInspOrder
      if (!insp) return false
      const status = Number(insp.InspOrderStatus)
      return status === 0 || status === 100 || !Number.isFinite(status)
    },
    loadInspWhiteSettings() {
      const sortFilter = {
        FilterConditions: [
          { FieldName: 'ControlPlanStage', FieldValues: [2000], Operator: 'Equals' },
          { FieldName: 'InspType', FieldValues: [1000], Operator: 'Equals' },
        ],
      }
      this.$http.post('/api/QualityMgmt/GetInspWhiteSettingList', JSON.stringify(sortFilter)).then((res) => {
        if (!this.$isApiSuccess(res)) {
          this.inspWhiteSettings = []
          return
        }
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        this.inspWhiteSettings = (list || []).slice().sort((a, b) => {
          return String(b.ProductStartWith || '').length - String(a.ProductStartWith || '').length
        })
      }).catch(() => {
        this.inspWhiteSettings = []
      })
    },
    /** 手动免检(WorkOrderNonFai) 或 白名单(最长前缀优先；命中且 Qty <= MinQty) */
    isFirstArticleExempt(item) {
      const nonFai = item && item.WorkOrderNonFai
      if (nonFai && (nonFai.Id || nonFai.WorkOrderId)) return true
      const code = String((item && item.ProductCode) || '')
      if (!code) return false
      const qty = Number(item && item.Qty)
      const rules = this.inspWhiteSettings || []
      for (let i = 0; i < rules.length; i++) {
        const prefix = String(rules[i].ProductStartWith || '')
        if (!prefix) continue
        if (code.indexOf(prefix) === 0) {
          return Number.isFinite(qty) && qty <= Number(rules[i].MinQty)
        }
      }
      return false
    },
    calcScrollHeight() {
      uni.getSystemInfo({
        success: (res) => {
          const searchHeight = 30
          const margin = 10
          const batchBar = 65
          if (this.hideAreaTab) {
            this.scrollHeight = res.windowHeight - searchHeight - margin - batchBar
          } else {
            this.scrollHeight = res.windowHeight - res.statusBarHeight - 52 - 65 - searchHeight - margin - batchBar
          }
        }
      });
    },
    goBatchMfgCplt() {
      if (this.DisabledBtn('WOM.WorkOrderMgmt.Report')) return
      const areaId = this.getActiveAreaId()
      if (!areaId) {
        this.type = 'warn'
        this.message = '请先选择区域'
        this.$refs.popup.open()
        return
      }
      let url = '/pages/product/batchMfgCpltOrder?AreaId=' + areaId
      const areaName = this.hideAreaTab ? this.fixedAreaName : ((this.AreaList[this.tabIndex] || {}).AreaName || '')
      if (areaName) {
        url += '&AreaName=' + encodeURIComponent(areaName)
      }
      const status = (this.searchData0 && this.searchData0.WorkOrderStatus) || ''
      if (status) {
        url += '&WorkOrderStatus=' + encodeURIComponent(status)
      }
      uni.navigateTo({ url })
    },
    getActiveAreaId() {
      if (this.hideAreaTab && this.fixedAreaId) {
        return this.fixedAreaId
      }
      if (this.AreaList[this.tabIndex] && this.AreaList[this.tabIndex].AreaId) {
        return this.AreaList[this.tabIndex].AreaId
      }
      return ''
    },
    getPercent(num1, num2) {
      let n = num2 == 0 ? 0 : (num1 / num2) * 100
      return n
    },
    getProgressColor(cpltQty, qty) {
      const n1 = Number(cpltQty) || 0
      const n2 = Number(qty) || 0
      return n1 >= n2 ? '#f0001a' : '#32ce7b'
    },
    getEqImg(item) {
      // if (item.EqImage) {
      //   return this.$getPathByServerPath(item.EqImage)
      // }
      return this.$getPathByServerPath("/Upload/Attachment/2026-04-08/1134627.png")
    },
    clickTab(item, index) {
      this.getWorkCenterList(item)
      this.$set(this.searchData0, 'WorkCenterName', '')
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1
      this.tabIndex = index
      this.PageIndex = 1
      this.cardList = [];
      this.loadData()
    },
    radioChange(evt) {
      this.currentRadio = evt.detail.value
    },
    getArea() {
      return new Promise(resolve => {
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
            this.AreaList = result
            if (this.AreaList.length > 0) {
              this.getWorkCenterList(this.AreaList[0])
            }
            this.setTabWidth()
            resolve()
          }
        })
      })
    },
    getWorkCenterList(item) {
      return
      let sortFilter1 = {
        FilterConditions: [{
          FieldName: 'AreaId',
          FieldValues: [item.AreaId],
          Operator: 'equals'
        }]
      }
      this.$http.post("/Api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter1))
        .then(res => {
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            // this.screenPopupData[1].array = result.map(a => {
            // 	return a.WorkCenterName
            // })
            // this.screenPopupDataList[1].array = result.map(a => {
            // 	return a.WorkCenterName
            // })
          }
        })
    },
    setTabWidth() {
      this.$nextTick(async function () { //tabWidth
        let w = 0
        const query = uni.createSelectorQuery();
        // 选择所有具有指定类名的元素
        await query.selectAll('.my-tab-item-area').boundingClientRect(function (rects) {
          // 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
          rects.forEach(a => {
            w = w + a.width
          })
        }).exec();
        this.tabWidth = w
      })
    },
    changeSelect(value) {
      //  if (value.name == "区域") {
      //    let sortFilter1 = {
      //      FilterConditions: [{
      //        FieldName: 'AreaName',
      //        FieldValues: [value.value],
      //        Operator: 'equals'
      //      }]
      //    }
      //    this.$http.post("/Api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter1))
      //      .then(res => {
      //        if (this.$isApiSuccess(res)) {
      //          let result = (this.$getApiData(res) || {}).Collection
      // console.log(result)
      //          this.screenPopupData[1].array = result.map(a => {
      //            return a.WorkCenterName
      //          })
      //          this.screenPopupDataList[1].array = result.map(a => {
      //            return a.WorkCenterName
      //          })
      //        }
      //      })
      //  }
    },
    actionSend() {
      this.search0()
    },
    //筛选重置
    reset() {
      this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
      this.screenPopupDataList.forEach(item => {
        this.$set(this.searchData0, item.key, item.value);
      });
    },
    //筛选确定
    confirm() {
      this.screenPopupDataList.forEach(item => {
        this.$set(this.searchData0, item.key, item.value);
      });
      this.refresh()
    },
    clickState(state) {
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1
      this.currentItem = state
      this.PageIndex = 1
      this.cardList = [];
      this.loadData()
    },
    hasBtn(n) {
      return hasBtn(n)
    },
    search0() {
      this.PageIndex = 1
      this.cardList = [];
      this.loadData();
    },
    clear0() {
      this.PageIndex = 1
      this.cardList = [];
      this.$nextTick(() => {
        this.loadData();
      })
    },
    refresh() {
      this.PageIndex = 1
      this.cardList = [];
      this.loadData();
    },
    getWorkOrderStatusText(status) {
      if (status == 100) return '等待中'
      if (status == 200) return '待生产'
      if (status == 210) return '进行中'
      if (status == 220) return '已挂起'
      if (status == 300) return '已完工'
      if (status == 400) return '已关闭'
      return ''
    },
    buildWorkOrderBtnList(item) {
      const btnList = [];
      if (item.WorkOrderStatus == '100') {
        btnList.push({
          text: '编辑',
          style: {
            backgroundColor: this.DisabledBtn('WOM.WorkOrderMgmt.Edit') ?
              'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
          },
        });
        btnList.push({
          text: '审核',
          style: {
            backgroundColor: this.DisabledBtn('WOM.WorkOrderMgmt.Audit') ?
              'rgba(170,118,227,0.5)' : 'rgba(170,118,227,1)',
          },
        });
        btnList.push({
          text: '删除',
          style: {
            backgroundColor: this.DisabledBtn('WOM.WorkOrderMgmt.Delete') ?
              'rgba(247, 81, 74,0.5)' : '#F7514A',
          },
        });
      }
      if (item.WorkOrderStatus == '200') {
        btnList.push({
          text: '撤审',
          style: {
            backgroundColor: this.DisabledBtn('WOM.WorkOrderMgmt.UnAudit') ?
              'rgba(239, 138, 34,0.5)' : 'rgba(239, 138, 34,1)',
          },
        });
        if (item.WorkCenterId) {
          btnList.push({
            text: '启动',
            style: {
              backgroundColor: this.DisabledBtn('WOM.WorkOrderMgmt.Start') ?
                'rgba(50, 206, 123,0.5)' : 'rgba(50, 206, 123,1)',
            },
          });
        }
      }
      if (item.WorkOrderStatus == '210') {
        btnList.push({
          text: '挂起',
          style: {
            backgroundColor: this.DisabledBtn('WOM.WorkOrderMgmt.Suspend') ?
              'rgba(239, 211, 37,0.5)' : 'rgba(239, 211, 37,1)',
          },
        });
        btnList.push({
          text: '完工',
          style: {
            backgroundColor: this.DisabledBtn('WOM.WorkOrderMgmt.Complete') ?
              'rgba(140, 140,140,0.5)' : 'rgba(140, 140, 140,1)',
          },
        });
      }
      if (item.WorkOrderStatus == '220') {
        btnList.push({
          text: '恢复',
          style: {
            backgroundColor: this.DisabledBtn('WOM.WorkOrderMgmt.Resume') ?
              'rgba(50, 206, 123,0.5)' : 'rgba(50, 206, 123,1)',
          },
        });
        btnList.push({
          text: '完工',
          style: {
            backgroundColor: this.DisabledBtn('WOM.WorkOrderMgmt.Complete') ?
              'rgba(140, 140,140,0.5)' : 'rgba(140, 140, 140,1)',
          },
        });
      }
      return btnList;
    },
    //改变状态后刷新
    refreshState(WorkOrderId, actionType) {
      let index = this.cardList.findIndex(a => {
        return a.WorkOrderId == WorkOrderId
      })
      if (index > -1) {
        if (actionType == "删除") {
          this.cardList.splice(index, 1)
        } else {
          this.cardList[index].WorkOrderStatus = actionType == "审核" ? 200 : actionType == "撤审" ? 100 :
            actionType == "启动" ? 210 : actionType == "挂起" ? 220 : actionType == "恢复" ? 210 :
              actionType == "完工" ? 300 : ""
          this.cardList.forEach(item => {
            this.$set(item, 'btnList', this.buildWorkOrderBtnList(item));
          });
        }
        this.checkHeightAuto()
      }
    },
    getSearch() {
      this.$refs.screenPopupSearch.show()
    },
    addData() {
      uni.navigateTo({
        url: "/pages/product/workOrderAdd"
      })
    },

    handleScrollToLower() {
      this.loadDataNext()
    },
    //滚动到底部
    loadDataNext() {
      let totalPage = Math.ceil(this.TotalCount0 / this.PageSize) //总页数
      if (this.PageIndex >= totalPage) {
        return
      } else {
        this.PageIndex = this.PageIndex + 1
        this.loadData()
      }
    },
    //下拉刷新
    refresherrefresh() {
      this.trigger = true;
      this.refresh()
      setTimeout(() => {
        this.trigger = false;
      }, 500)
    },
    loadData() {
      uni.showLoading({
        mask: true //显示透明蒙层，防止触摸穿透
      });
      var doc = this;
      var sortFilter = {};
      sortFilter.PageCondition = {
        PageSize: this.PageSize,
        PageIndex: this.PageIndex
      }
      sortFilter.SortConditions = [{
        FieldName: 'WorkCenterName',
        Operator: 'ASC'
      }]
      var filters = [];

      if (this.searchData0.WorkCenterName) {
        filters.push({
          FieldName: 'WorkCenterName',
          FieldValues: [this.searchData0.WorkCenterName],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.ProductCode) {
        filters.push({
          FieldName: 'ProductCode',
          FieldValues: [this.searchData0.ProductCode],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.ProductName) {
        filters.push({
          FieldName: 'ProductName',
          FieldValues: [this.searchData0.ProductName],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.MfgOrderNo) {
        filters.push({
          FieldName: 'MfgOrderNo',
          FieldValues: [this.searchData0.MfgOrderNo],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.WorkOrderNo) {
        filters.push({
          FieldName: 'WorkOrderNo',
          FieldValues: [this.searchData0.WorkOrderNo],
          Operator: 'Contains'
        });
      }
      if (this.searchData0.StartDateTime) {
        filters.push({
          FieldName: 'WorkOrderDate',
          FieldValues: [this.searchData0.StartDateTime],
          Operator: 'IsGreaterThanOrEqaulTo'
        });
      }

      if (this.searchData0.EndDateTime) {
        filters.push({
          FieldName: 'WorkOrderDate',
          FieldValues: [moment(this.searchData0.EndDateTime).add(1, "days").format("YYYY-MM-DD")],
          Operator: 'IsLessThan'
        });
      }
      if (this.searchData0.WorkOrderStatus && this.searchData0.WorkOrderStatus != '') {
        filters.push({
          FieldName: 'WorkOrderStatus',
          FieldValues: this.searchData0.WorkOrderStatus.split(","),
          Operator: 'or'
        });
      }
      // filters.push({
      //   FieldName: 'WorkOrderStatus',
      //   FieldValues: [100, 200, 210, 220, 300],
      //   Operator: 'Or'
      // });
      if (!this.getActiveAreaId()) {
        uni.hideLoading();
        return;
      }
      filters.push({
        FieldName: 'AreaId',
        FieldValues: [this.getActiveAreaId()],
        Operator: 'Equals'
      });
      sortFilter.FilterConditions = filters;
      this.$http
        .post('/api/OrderMgmt/GetWorkOrderList', JSON.stringify(sortFilter))
        .then(res => {
          this.showCardList = true
          uni.hideLoading();
          uni.stopPullDownRefresh();
          if (this.$isApiSuccess(res)) {
            // console.log((this.$getApiData(res) || {}).Collection)
            this.TotalCount0 = (this.$getApiData(res) || {}).TotalCount
            this.PageIndex = (this.$getApiData(res) || {}).PageNumber
            this.cardList = this.cardList.concat((this.$getApiData(res) || {}).Collection)
            this.cardList.forEach(item => {
              this.$set(item, 'btnList', this.buildWorkOrderBtnList(item));
            });
            this.checkHeightAuto()
          } else {
            doc.type = 'error';
            doc.message = doc.$errorMsg(doc.$getApiBody(res))
            doc.$refs.popup.open()
          }
        })
        .catch(err => { });
    },
    //用于翻页加载的列表。检验内容高度跟滚动区域的高度，判断是否要继续加载下一页
    checkHeightAuto() {
      let doc = this
      this.$nextTick(function () {
        // 获取元素高度
        uni.createSelectorQuery().select('.data-container').boundingClientRect(function (rect) {
          if (!rect) {
            return
          }
          if (rect.height <= doc.scrollHeight) {
            doc.handleScrollToLower()
          }
        }).exec();

      })
    },
    //点击列表每一行
    clickList(item) {
      if (this.clickSwipe) {
        return
      }
      uni.navigateTo({
        url: '/pages/product/workOrderDetail?id=' + item.WorkOrderId
      });
    },
    //点击右侧滑出的按钮
    clickBtn(item1, item, index) {
      this.clickSwipe = true //防止误点进入详情页
      setTimeout(() => {
        this.clickSwipe = false
      }, 500)
      //item是列表的每一项，item1是按钮的每一项
      var doc = this;
      if (item1.content.text == "编辑" && !this.DisabledBtn('WOM.WorkOrderMgmt.Edit')) {
        setTimeout(() => {
          uni.navigateTo({
            url: '/pages/product/workOrderAdd?id=' + item.WorkOrderId + '&type=编辑'
          });
        }, 100)
        return;
      }
      if (item1.content.text == "报工" && !this.DisabledBtn('WOM.WorkOrderMgmt.Report')) {
        uni.navigateTo({
          url: '/pages/product/workOrderOpRcd?WorkOrderId=' + item.WorkOrderId
        });
        return;
      }
      let content;
      if (item1.content.text == "删除" && !this.DisabledBtn('WOM.WorkOrderMgmt.Delete')) {
        content = "删除"
      } else if (item1.content.text == "审核" && !this.DisabledBtn('WOM.WorkOrderMgmt.Audit')) {
        content = "审核"
      } else if (item1.content.text == "撤审" && !this.DisabledBtn('WOM.WorkOrderMgmt.UnAudit')) {
        content = "撤审"
      } else if (item1.content.text == "启动" && !this.DisabledBtn('WOM.WorkOrderMgmt.Start')) {
        content = "启动"
      } else if (item1.content.text == "挂起" && !this.DisabledBtn('WOM.WorkOrderMgmt.Suspend')) {
        content = "挂起"
      } else if (item1.content.text == "恢复" && !this.DisabledBtn('WOM.WorkOrderMgmt.Resume')) {
        content = "恢复"
      } else if (item1.content.text == "完工" && !this.DisabledBtn('WOM.WorkOrderMgmt.Complete')) {
        content = "完工"
      }
      if (!content) {
        return;
      }
      this.actionMemo = ''
      this.$refs.popupDialog.open()
      this.title = "提示"
      this.content = "确定" + content + "吗？"
      this.actionType = content
      this.actionItem = item
      this.actionIndex = index
      /* uni.showModal({
        title: doc.$t("Notice.Modal_Title"),
        content: "确定" + content + "吗？",
        success: function(res) {
          if (res.confirm) {
            doc.$http
              .get(url)
              .then(res => {
                if (this.$isApiSuccess(res)) {
                  doc.type = "success";
                  doc.message = content + doc.$t("Notice.Success");
                  doc.$refs.popup.open();
                  doc.refreshState(item.WorkOrderId)
                } else {
                  doc.type = 'error';
                  doc.message = doc.$errorMsg(doc.$getApiBody(res))
                  doc.$refs.popup.open()
                }
              })
              .catch(err => {});

          } else if (res.cancel) {}
        }
      }); */
    },
    confirmPopupDialog() {
      let url;
      const userId = uni.getStorageSync("UserId");
      const memoParam = this.actionMemo ? '&memo=' + encodeURIComponent(this.actionMemo) : '';
      if (this.actionType == "删除") {
        url = '/api/OrderMgmt/DeleteWorkOrderById?id=' + this.actionItem.WorkOrderId
      } else if (this.actionType == "审核") {
        url = '/api/OrderMgmt/CheckWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + userId;
      } else if (this.actionType == "撤审") {
        url = '/api/OrderMgmt/unCheckWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + userId;
      } else if (this.actionType == "启动") {
        url = '/api/OrderMgmt/StartWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + userId + memoParam;
      } else if (this.actionType == "挂起") {
        url = '/api/OrderMgmt/SuspendWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + userId + memoParam;
      } else if (this.actionType == "恢复") {
        url = '/api/OrderMgmt/ResumeWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + userId + memoParam;
      } else if (this.actionType == "完工") {
        url = '/api/OrderMgmt/CpltWorkOrder?id=' + this.actionItem.WorkOrderId + "&userId=" + userId + memoParam;
      }
      if (!url) {
        return;
      }
      this.$http
        .get(url)
        .then(res => {
          if (this.$isApiSuccess(res)) {
            this.type = "success";
            this.message = this.actionType + this.$t("Notice.Success");
            this.$refs.popup.open();
            this.refresh()
            // this.$refs.swipeAction.closeAll()
            // this.refreshState(this.actionItem.WorkOrderId, this.actionType)
          } else {
            this.type = 'error';
            this.message = this.$errorMsg(this.$getApiBody(res))
            this.$refs.popup.open()
          }
        })
        .catch(err => { });
    }
  }
};
</script>

<style>
	.container {
		position: relative;
		width: 100%;
		/* height: 100%; */
		overflow: auto;
		background: #f5f6f8;
	}

	.top-tit-container,
	.my-tab-out,
	.handle-container {
		background: #fff;
	}

	.action-memo-wrap {
		width: 260px;
		box-sizing: border-box;
	}

	.action-memo-tip {
		margin-bottom: 12px;
		font-size: 14px;
		color: #6C6C6C;
		line-height: 1.5;
		word-break: break-all;
	}

	.action-memo-input {
		display: block;
		width: 100%;
		height: 120px;
		border: 1px solid #ddd;
		padding: 10px;
		box-sizing: border-box;
		font-size: 14px;
		line-height: 1.5;
		border-radius: 4px;
		background-color: #fff;
	}

	.item-line {
		width: 100%;
		height: 1px;
		background-color: #f3f3f3;
		margin: 15px 0;
	}

	.text-title {
		font-size: 14px;
		padding: 2px 0;
		color: #999999;
	}

	.text-title-head {
		font-size: 15px;
		color: #333;
		font-weight: bold;
	}

	.text-normal {
		font-size: 14px;
		padding: 2px 0;
	}

	.text-right {
		text-align: right;
		color: #333333;
		white-space: nowrap;
    width: calc(100% - 80px);
	}

	.first-insp-none {
		color: #f0001a;
		font-weight: bold;
	}

	.first-insp-doing {
		color: #e6a23c;
		font-weight: bold;
	}

	.first-insp-ok {
		color: #32ce7b;
	}

	.first-insp-ng {
		color: #f0001a;
	}

	.text-row {
		position: relative;
		display: flex;
		justify-content: space-between;
	}

	.list-item {
		position: relative;
	}

	>>>.uni-list-cell-left,
	>>>.uni-label-pointer {
		width: 100px !important;
	}

	.my-tab-in {
		display: flex;
		justify-content: center;
	}

	.my-tab-name {
		white-space: nowrap;
	}

	.swipe-action-item {
		width: calc(50% - 5px);
		box-sizing: border-box;
		background: #fff;
		overflow: hidden;
		border-radius: 12px;
		border: 1px solid #e8e8e8;
		border-left: 4px solid var(--color-status-orange);
	}

	.swipe-action-item:nth-child(2n-1) {
		margin-right: 10px;
	}

	/* //新建 */
	.swipe-action-item-100 {
		border-left-color: var(--color-status-orange);
	}

	/* //等待 */
	.swipe-action-item-200 {
		border-left-color: var(--color-status-purple);
	}

	/* //执行 */
	.swipe-action-item-210 {
		border-left-color: var(--color-status-green);
	}

	/* //暂停 */
	.swipe-action-item-220 {
		border-left-color: var(--color-status-yellow);
	}

	/* //完成 */
	.swipe-action-item-300 {
		border-left-color: var(--color-status-blue);
	}

	/* //已关闭 */
	.swipe-action-item-400 {
		border-left-color: var(--color-status-gray);
	}

	.state-item {
		position: relative;
		background-color: #fff;
		border-radius: var(--border-radius1);
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff;
		width: auto;
		margin-left: 10px;
		padding: 0 8px;
		font-size: 15px;
	}

	/* //新建 */
	.state-item[state|="100"],
	.state-item-orange {
		background-color: var(--color-status-orange);
	}

	/* //等待 */
	.state-item[state|="200"] {
		background-color: var(--color-status-purple);
	}

	/* //执行 */
	.state-item[state|="210"],
	.state-item-green {
		background-color: var(--color-status-green);
	}

	/* //暂停 */
	.state-item[state|="220"] {
		background-color: var(--color-status-yellow);
	}

	/* //完成 */
	.state-item[state|="300"] {
		background-color: var(--color-status-blue);
	}

	/* //已关闭 */
	.top-state[state|="400"],
	.state-item-gray {
		background-color: var(--color-status-gray);
	}

	.state-item-red {
		background-color: var(--color-status-red);
	}

	>>>.uni-progress {
		width: 100%;
		padding-right: 5px;
	}

	>>>.uni-progress-info {
		font-size: 14px;
	}

	>>>.uni-progress-bar {
		background-color: #e5e7eb;
		border-radius: 8px;
		overflow: hidden;
	}

	>>>.uni-progress-inner-bar {
		border-radius: 8px;
	}

	.batch-cplt-bar {
		position: fixed;
		left: 0;
		bottom: 0;
		width: 100%;
		height: 65px;
		padding-bottom: env(safe-area-inset-bottom);
		background-color: #fff;
		border-top: 1px solid var(--line-gray);
		z-index: 20;
		box-sizing: content-box;
	}

	.batch-cplt-bar-out {
		position: relative;
		width: 100%;
		height: 100%;
		display: flex;
		justify-content: space-around;
		align-items: center;
	}

	.batch-cplt-item {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		padding: 10px 0;
		box-sizing: border-box;
		min-width: 80px;
	}

	.batch-cplt-item .scutumfont {
		font-size: 25px;
		color: #000;
		width: 100%;
		text-align: center;
		line-height: 1;
	}

	.batch-cplt-item-text {
		width: 100%;
		text-align: center;
		font-size: 13px;
		line-height: 24px;
		white-space: nowrap;
		color: #000;
	}
</style>