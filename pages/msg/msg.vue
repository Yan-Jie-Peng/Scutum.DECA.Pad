<template>
	<view class="page-list-container">
		<view class="fix-pop" v-show="visiblePop" :style="{top:barHeight+28+'px',transform:'translateX('+topTranslateX+'px)'}">
			<view class="fix-top-item" @click="readAll">
				<text class="scutum-biaoyidu scutumfont"></text>
				<text class="fix-top-item-text">全标已读</text>
			</view>
			<view class="fix-top-line"></view>
			<view class="fix-top-item" @click="chooseMsg" v-if="!showSelect">
				<text class="scutum-zu4786 scutumfont"></text>
				<text class="fix-top-item-text">选择消息</text>
			</view>
			<view class="fix-top-item" @click="notChooseMsg" v-if="showSelect">
				<text class="scutum-quxiaoxuanze scutumfont"></text>
				<text class="fix-top-item-text">取消选择</text>
			</view>
		</view>
		<view class="my-tab-out" style="display: flex;">
			<text :class="tabIndex==0?'tab0 tab1':'tab0'" @click="clickTab(0)">未读</text>
			<text class="scutum-kaiguanclose scutumfont" :state="tabIndex" @click="clickTab(-1)"></text>
			<text :class="tabIndex==1?'tab0 tab2':'tab0'" @click="clickTab(1)">已读</text>
			<view class="fixed-icon-right" v-if="tabIndex==0">
				<i class="scutumfont scutum-shanchu2" @click="toDeleteItems" style="margin-right: 15px;" v-if="showSelect"></i>
				<i class="scutumfont scutum-biaoyidu" @click="toReadItems" style="margin-right: 15px;" v-if="showSelect"></i>
				<i class="scutumfont scutum-yuandiancaidan" @click="toMore"></i>
			</view>
		</view>
		<view class="handle-container">
			<view class="input-container">
				<input type="text" class="input1" style="left: 10px;" placeholder="请输入查找内容" v-model="searchData0.MsgContent" confirm-type="search" @confirm="actionSend" @keyup.enter="actionSend">
			</view>
			<i class="scutum-chaxuntiaojiankuang scutumfont icon1" @click="getSearch" ></i>
		</view>
		<scroll-view class="content-container" :scroll-top="scrollToTop1" scroll-y="true" :style="{height: scrollHeight+'px',background:'var(--back-gray)','padding':'10px 0'}" @scrolltolower="handleScrollToLower">
			<view id="data-container">
				<uni-swipe-action v-if="DataList.length>0">
					<uni-swipe-action-item v-for="(item,index) in DataList" :key="item.MsgId" class="swipe-item" style="padding: 12px 0;" >
						<view class="item-container" style="padding: 0 15px;" @click="toDetail(item)">
							<view class="item-radio-container" v-if="showSelect">
								<text class="scutum-gouxuan scutumfont" @click.stop="selectItem(item)" v-if="choosedIds.indexOf(item.MsgId)==-1"></text>
								<text class="scutum-shixingouxuan scutumfont" @click.stop="notSelectItem(item)" v-else></text>
							</view>
							<view class="item-content">
								<view class="text-row">
									<view class="text-title text-title-head" @click.stop>
										<text>{{item.MsgTitle}}</text>
									</view>
									<view class="scutum-zhongyao scutumfont" style="color: red;" v-if="item.MsgGrade==1020"></view>
								</view>
								<view class="item-line"></view>
								<view class="item-text"><text class="text-left" style="white-space: pre-wrap;">{{item.MsgContent}}</text></view>
								<view class="item-line"></view>
								<view class="item-text"><text class="text-left">{{moment1(item.ReceiveDateTime)}}</text>
									<text class="text-right">{{item.SenderUserName}}</text>
								</view>
								<!-- <view class="item-text" style="justify-content: right;">
									<view class="text-right" style="margin-right: 15px;display: flex;align-items: center;" @click="replayInfo(item)">
										<i class="scutum-huifu scutumfont" style="display: inline-block;font-size: 18px;line-height: 25px;margin-right: 3px;"></i>
										<text style="font-weight: bold;display: inline-block;line-height: 25px;">回复</text>
									</view>
									<view class="text-right" style="display: flex;" @click="toForward(item)">
										<i class="scutum-fenxiang2 scutumfont" style="display: inline-block;font-size: 18px;line-height: 25px;margin-right: 3px"></i>
										<text style="font-weight: bold;display: inline-block;line-height: 25px">转发</text>
									</view>
								</view> -->
							</view>
						</view>
						<template v-slot:right>
							<view style="display: flex;">
								<view class="action-items" @click="replayInfo(item)" style="background-color: var(--color-blue);">
									<view class="action-items-in">
										<view class="scutum-huifu scutumfont" style="font-weight: bold;font-size: 18px;"></view>
										<view class="action-items-text">回复</view>
									</view>
								</view>
								<view class="action-items" @click="toForward(item)" style="background-color: var(--color-yellow);">
									<view class="action-items-in">
										<view class="scutum-fenxiang2 scutumfont" style="font-weight: bold;font-size: 18px;"></view>
										<view class="action-items-text">转发</view>
									</view>
								</view>
								<view class="action-items" @click="toDelete(item)" style="background-color: var(--color-red);">
									<view class="action-items-in">
										<view class="scutum-shanchu2 scutumfont"></view>
										<view class="action-items-text">删除</view>
									</view>
								</view>
							</view>
						</template>
					</uni-swipe-action-item>
				</uni-swipe-action>
			<no-data v-else-if="!loadingData"></no-data>
			</view>

		</scroll-view>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
		<screenPopupBottom ref="screenPopupBottom" title="回复消息" :height="300" @save="setParam">
			<template v-slot>
				<uni-forms style="padding:0 20px" :modelValue="formData" ref="form" :rules="rules" label-width="80px" label-align="right" class="form-container-has-btn">
					<uni-forms-item required label="标题" name="ReplyTitle">
						<uni-easyinput placeholder="" v-model="formData.ReplyTitle"></uni-easyinput>
					</uni-forms-item>
					<uni-forms-item required label="内容" name="ReplyContent">
						<uni-easyinput type="textarea" autoHeight placeholder="" v-model="formData.ReplyContent"></uni-easyinput>
					</uni-forms-item>

				</uni-forms>
			</template>
		</screenPopupBottom>
		<!-- 筛选的弹出层 -->
		<screenPopup ref="screenPopupSearch" :height="200" :screenPopupDataList.sync="screenPopupDataList" @reset="reset" @confirm="confirm"></screenPopup>

		<user-pop :showValue2.sync="showValue0" @chooseUser="chooseUser0" :choosedUserList="choosedUserList0" :filterList="filterListUser"></user-pop>
		<uni-popup ref="popupDialog" type="dialog">
			<uni-popup-dialog ref="popupDialog" :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="handleConfirm">
				<view>
					<text>{{ content }}</text>
				</view>
			</uni-popup-dialog>
		</uni-popup>
	</view>
</template>

<script>
	import moment from '@/common/js/moment.js'
	export default {
		data() {
			return {
				showSelect: false,
				topTranslateX: 30,
				visiblePop: false,
				barHeight: 0,
				loadingSubmit: false,
				filterListUser: [],
				showValue0: false,
				choosedUserList0: [],
				pageUrl: uni.getStorageSync('ConfigHttpIP') + "/DefaultImage/",
				rules: {
					ReplyTitle: {
						rules: [{
							required: true,
							errorMessage: '请输入回复标题',
						}, ],
					},
					ReplyContent: {
						rules: [{
							required: true,
							errorMessage: '请输入回复内容',
						}, ],
					},
				},
				searchData0: {
					MsgContent: ""
				},
				screenPopupData: [{
					key: 'MsgTitle',
					value: '',
					name: '报警标题',
					type: 'input'
				}, {
					key: 'MsgContent',
					value: '',
					name: '报警内容',
					type: 'input'
				}],
				screenPopupDataList: [],
				showDrawer: 0,
				titlePopRight: "",
				operation: "list",
				formDataPopRight: {},
				actionItem: {},

				formData: {},
				content: "",
				title: "",
				showTab: false,
				WorkCenterId: "",
				WorkCenterName: "",
				tabWidth: 0,
				tabIndex: 0,
				message: "",
				type: "",
				searchInput: "",
				DataList: [],
				scrollHeight: 0,
				actionItem: {},
				lang: uni.getStorageSync('language') ? uni.getStorageSync('language') : "zh-CN",
				DeviceTagList: [],
				actionType: "",
				scrollToTop1: 0,
				loadingData: true,
				PageSize: 20, //一页加载20条
				PageIndex0: 1,
				TotalCount0: 1, //总页数
				ForwardMsgId: "",
				choosedIds: []
			}
		},
		components: {},
		onLoad(option) {
			let title = "消息中心"
			uni.setNavigationBarTitle({
				title: title
			})
		},
		mounted() {
			// #ifdef H5
			this.barHeight = this.$store.state.sysCustomBar
			// #endif
			this.clickTab(0)
			this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))

			uni.getSystemInfo({
				success: (res) => {
					let height = res.safeArea.height - res.windowTop
					this.scrollHeight = height - this.$store.state.tabHeight - 36
				}
			});
			uni.onWindowResize(() => {
				uni.getSystemInfo({
					success: (res) => {
						let height = res.safeArea.height - res.windowTop
						this.scrollHeight = height - this.$store.state.tabHeight - 36

					}
				});
			});
			uni.$on("refreshUser", () => {
				this.getData()
			})
			uni.showLoading({
				mask: true
			})
			this.setTabWidth()
		},
		//点击导航栏的
		onNavigationBarButtonTap() {
			uni.navigateTo({
				url: "/pages/msg/msgRecycle"
			})
		},
		methods: {
			selectItem(item) {
				this.choosedIds.push(item.MsgId)
			},
			notSelectItem(item) {
				let index = this.choosedIds.indexOf(item.MsgId)
				if (index > -1) {
					this.choosedIds.splice(index, 1)
				}
			},
			toDetail(item){
				if(this.showSelect){
					return
				}
				uni.navigateTo({
					url:"/pages/msg/msgDetail?id="+item.MsgId
				})
			},
			readAll() {
				this.visiblePop = false
				this.actionType = "readAll"
				this.$refs.popupDialog.open()
				this.title = this.$t("Notice.Modal_Title")
				this.content = "确定全部标已读吗？"
			},
			chooseMsg() {
				this.visiblePop = false
				this.choosedIds = []
				this.showSelect = true
			},
			notChooseMsg() {
				this.visiblePop = false
				this.choosedIds = []
				this.showSelect = false
			},
			toMore() {
				this.visiblePop = !this.visiblePop
				setTimeout(() => {
					if (this.visiblePop) {
						this.topTranslateX = 0
					} else {
						this.topTranslateX = 30
					}
				}, 10)

			},
			toDeleteItems() {
				if (this.choosedIds.length == 0) {
					return
				}
				this.actionType = "deleteItems"
				this.$refs.popupDialog.open()
				this.title = this.$t("Notice.Modal_Title")
				this.content = "确定删除吗？"
			},
			toReadItems() {
				if (this.choosedIds.length == 0) {
					return
				}
				this.actionType = "readItems"
				this.$refs.popupDialog.open()
				this.title = this.$t("Notice.Modal_Title")
				this.content = "确定标已读吗？"
			},
			//回复
			replayInfo(item) {
				uni.navigateTo({
					url: "/pages/msg/msgReply?MsgId=" + item.MsgId
				})
				// this.formData = {
				// 	OriginalMsgId: item.MsgId,
				// }
				// this.$refs.screenPopupBottom.show()
			},
			//转发
			toForward(item) {
				this.filterListUser = [{
					FieldName: 'UserId',
					FieldValues: [uni.getStorageSync("UserId")],
					Operator: 'DoesNotEqual'
				}]
				this.ForwardMsgId = item.MsgId
				this.showValue0 = true
			},
			chooseUser0(list) {
				let doc = this
				if (list.length == 0) {
					return
				}
				let arr = list.map(a => {
					return a.UserId
				})
				if (this.loadingSubmit) {
					return
				}
				this.loadingSubmit = true
				this.$http.post("/api/msg/forward?msgId=" + this.ForwardMsgId + "&currentUserId=" + uni.getStorageSync("UserId"), JSON.stringify(arr)).then(res => {
					this.loadingSubmit = false
					if (this.$isApiSuccess(res)) {
						doc.type = "success";
						doc.message ="转发成功"
						doc.$refs.popup.open()
						this.showValue0 = false
					} else {
						doc.type = "error";
						doc.message = this.$errorMsg(this.$getApiBody(res))
						doc.$refs.popup.open()
					}
				})
			},
			setParam() {
				let doc = this
				this.$refs.form.validate().then(res => {
					let doc = this;
					let url1 = "/api/Msg/Reply "
					this.formData.ReplyDateTime = moment().format("YYYY-MM-DD HH:mm:ss")
					this.formData.ReplyUserId = uni.getStorageSync("UserId")
					this.$http.post(url1, JSON.stringify(this.formData)).then(res => {
						if (this.$isApiSuccess(res)) {
							doc.type = "success";
							doc.message = doc.$t("Notice.Success_Save")
							doc.$refs.popup.open()
							this.$refs.screenPopupBottom.hidden()
						} else {
							doc.type = "error";
							doc.message = this.$errorMsg(this.$getApiBody(res))
							doc.$refs.popup.open()
						}
					});
				});
			},
			moment1(val) {
				return moment(val).format('YYYY/MM/DD HH:mm:ss')
			},
			getTotalDuration(num) {
				let data = this.$secondsToDHMS(num)
				return data
			},
			//筛选重置
			reset() {
				this.screenPopupDataList = JSON.parse(JSON.stringify(this.screenPopupData))
				this.screenPopupDataList.forEach(item => {
					this.$set(this.searchData0, item.key, item.value);
				});
				// this.refresh();
			},
			//筛选确定
			confirm() {
				this.screenPopupDataList.forEach(item => {
					this.$set(this.searchData0, item.key, item.value);
				});
				this.refresh()
			},
			getSearch() {
				this.$refs.screenPopupSearch.show()
			},
			refresh() {
				this.PageIndex0 = 1
				this.DataList = [];
				this.getData();
			},

			handleConfirm() {

				let url;
				let bodys = ""
				if (this.actionType == 'delete') { //单个删除
					url = "/api/msg/delete?id=" + this.actionItem.MsgId + "&userId=" + uni.getStorageSync("UserId")
				} else if (this.actionType == "readAll") { //全部标已读
					url = "/api/msg/readAll?userId=" + uni.getStorageSync("UserId")
				} else if (this.actionType == "deleteItems") { //批量删除
					url = "/api/msg/deleteBatch?userId=" + uni.getStorageSync("UserId")
					bodys = JSON.stringify(this.choosedIds)
				} else if (this.actionType == "readItems") { //批量已读
					url = "/api/msg/readBatch?userId=" + uni.getStorageSync("UserId")
					bodys = JSON.stringify(this.choosedIds)
				}
				this.$http.post(url, bodys).then(res => {
					if (this.$isApiSuccess(res)) {
						if (this.actionType == 'delete') { //单个删除
							let deleteIndex = -1
							this.DataList.forEach((item, index) => {
								if (item.MsgId == this.actionItem.MsgId) {
									deleteIndex = index
								}
							})
							if (deleteIndex > -1) {
								this.DataList.splice(deleteIndex, 1)
								this.checkHeightAuto()
							}
						} else if (this.actionType == "readAll") { //全部标已读
							this.refresh()
						} else if (this.actionType == "deleteItems") { //批量删除
							// let newArr = this.DataList.filter(a => {
							// 	return this.choosedIds.indexOf(a.MsgId) < 0
							// })
							// this.DataList = JSON.parse(JSON.stringify(newArr))
							// this.checkHeightAuto()
							// this.$nextTick(function(){
							// 	this.showSelect=false
							// 	this.choosedIds=[]
							// })
							this.refresh()
						}else if (this.actionType == "readItems") { //批量已读
							this.refresh()
						}

					} else {
						this.type = "error";
						this.message = this.$errorMsg(this.$getApiBody(res))
						this.$refs.popup.open()
					}
				})
			},
			setTabWidth() {
				this.$nextTick(function() {
					this.$nextTick(async function() { //tabWidth
						let w = 0
						const query = uni.createSelectorQuery();
						// 选择所有具有指定类名的元素
						await query.selectAll('.my-tab-item').boundingClientRect(function(rects) {
							// 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
							rects.forEach(a => {
								w = w + a.width
							})
						}).exec();
						this.tabWidth = w
						this.showTab = true
					})
				})
			},
			clickTab(index) {
				this.scrollToTop1 = this.scrollToTop1 ? 0 : 1
				if (index == -1) {
					this.tabIndex = this.tabIndex == 1 ? 0 : 1
				} else {
					this.tabIndex = index
					this.showSelect=false
					this.visiblePop=false
				}
				this.refresh()
			},

			handleScrollToLower() {
				this.loadDataNext()
			},
			//滚动到底部
			loadDataNext() {
				let totalPage = Math.ceil(this.TotalCount0 / this.PageSize) //总页数
				if (this.PageIndex0 >= totalPage) {
					return
				} else {
					this.PageIndex0 = this.PageIndex0 + 1
					this.getData()
				}
			},
			getData() {
				this.getData1()
			},
			//参数列表
			getData1() {
				this.loadingData = true
				uni.showLoading({
					mask: true
				})
				var doc = this;
				var sortFilter = {};
				var filters = [];
				filters.push({
					FieldName: 'HasDelete',
					FieldValues: [false],
					Operator: 'Equals'
				});
				filters.push({
					FieldName: 'ReceiveUserId',
					FieldValues: [uni.getStorageSync('UserId')],
					Operator: 'Equals'
				});
				if (this.tabIndex == 0) {
					filters.push({
						FieldName: 'HasRead',
						FieldValues: [false],
						Operator: 'Equals'
					});
				} else if (this.tabIndex == 1) {
					filters.push({
						FieldName: 'HasRead',
						FieldValues: [true],
						Operator: 'Equals'
					});
				}
				if (this.searchData0.MsgTitle) {
					filters.push({
						FieldName: 'MsgTitle',
						FieldValues: [this.searchData0.MsgTitle],
						Operator: 'Contains'
					});
				}
				if (this.searchData0.MsgContent) {
					filters.push({
						FieldName: 'MsgContent',
						FieldValues: [this.searchData0.MsgContent],
						Operator: 'Contains'
					});
				}
				sortFilter.FilterConditions = filters;
				sortFilter.PageCondition = {
					PageSize: this.PageSize,
					PageIndex: this.PageIndex0
				}

				sortFilter.SortConditions = [{
					FieldName: 'ReceiveDateTime',
					Operator: 'DESC'
				}]
				this.$http
					.post('/Api/msg/GetReceiveMsgList', JSON.stringify(sortFilter))
					.then(res => {
						uni.hideLoading()
						this.loadingData = false
						if (this.$isApiSuccess(res)) {
							let result = (this.$getApiData(res) || {}).Collection
							this.TotalCount0 = (this.$getApiData(res) || {}).TotalCount
							this.PageIndex0 = (this.$getApiData(res) || {}).PageNumber
							this.DataList = this.DataList.concat((this.$getApiData(res) || {}).Collection)
							this.checkHeightAuto()
						} else {
							this.type = "error";
							this.message = this.$errorMsg(this.$getApiBody(res))
							this.$refs.popup.open()
						}
					})
			},
			//用于翻页加载的列表。检验内容高度跟滚动区域的高度，判断是否要继续加载下一页
			checkHeightAuto() {
				let doc = this
				this.$nextTick(function() {
					// 获取元素高度
					uni.createSelectorQuery().select('#data-container').boundingClientRect(function(rect) {
						if (!rect) {
							return
						}
						if (rect.height <= doc.scrollHeight) {
							doc.handleScrollToLower()
						}
					}).exec();

				})
			},
			actionSend() {
				this.refresh()
			},

			toDelete(item) {
				this.actionType = "delete"
				this.actionItem = item
				this.$refs.popupDialog.open()
				this.title = this.$t("Notice.Modal_Title")
				this.content = this.$t("Notice.Sure_Delete")
			},
			toEdit(item) {
				// uni.navigateTo({
				// 	url: "/pages/alarm/setParamAlarm?id=" + item.AlarmSourceId +
				// 		"&type=编辑"
				// })
			},

		}
	}
</script>

<style scoped>
	.item-text {
		display: flex;
		width: 100% !important;
		justify-content: space-between;
		padding-left: 0 !important;
	}

	.text-left,
	.text-right {
		display: inline-block;
	}

	.text-left {
		text-align: left;
	}

	.text-right {
		text-align: left;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.text-row {
		position: relative;
		display: flex;
		justify-content: space-between;
	}

	.text-title {
		font-size: 14px;
		padding: 2px 0;
		overflow: hidden;
		text-overflow: ellipsis;
		color: #999999;
	}

	.text-title-head {
		font-size: 13px;
		color: #333;
		font-weight: bold;
	}

	.item-line {
		width: 100%;
		height: 1px;
		background-color: #f3f3f3;
		margin: 5px 0;
		clear: both;
	}

	.tab0 {
		font-size: 14px;
	}

	.tab1,
	.tab2 {
		font-weight: bold;
		display: inline-block;
	}

	.scutum-kaiguanclose {
		font-size: 24px;
		margin-right: 5px;
		display: inline-block;
		color: #12c412;
		margin: 0 5px;
	}

	.scutum-kaiguanclose[state='1'] {
		transform: rotateZ(180deg);
	}

	.fixed-icon-right {
		position: absolute;
		right: 10px;
		height: 24px;
		top: 0;
		display: flex;
		align-items: center;
	}

	.fixed-icon-right .scutumfont {
		font-size: 18px;
	}

	.fixed-icon-right .scutum-yuandiancaidan {
		font-size: 22px;
		transform: rotateZ(90deg);
	}

	.fix-pop {
		position: fixed;
		background-color: #fff;
		width: 100px;
		/* height: 180px; */
		border: 1px solid rgba(0, 0, 0, 0.1);
		box-shadow: 1px 1px 4px rgba(0, 0, 0, 0.2);
		right: 10px;
		top: 0;
		z-index: 1;
		transition: all ease-out .1s;
	}

	.fix-top-item {
		position: relative;
		width: 100%;
		padding: 10px 10px;
		box-sizing: border-box;
		display: flex;
		align-items: center;
	}

	.fix-top-item .scutumfont {
		font-size: 16px;
		line-height: 20px;
	}

	.fix-top-item-text {
		color: #000;
		font-size: 13px;
		margin-left: 8px;
		line-height: 20px;
	}

	.fix-top-line {
		width: calc(100% - 10px);
		height: 1px;
		background-color: #f2f2f2;
		margin: auto;
	}

	.item-radio-container {
		position: relative;
		height: 100%;
		width: 30px;
	}

	.scutum-shixingouxuan {
		color: var(--color-theme1);
	}
</style>