<template>
	<scroll-view class="content-container" scroll-y="true" :style="{height: scrollHeight+'px',background:'var(--back-gray)','padding':'10px 0','box-sizing':'border-box'}">
		<view style="background: var(--back-gray);" class="page-list-container">
			<view class="swipe-item">
				<view class="item-container" style="padding: 0 15px;">
					<view class="item-content">
						<view class="text-row">
							<view class="text-title text-title-head" @click.stop>
								<text>{{formData.MsgTitle}}</text>
							</view>
							<view class="scutum-zhongyao scutumfont" style="color: red;" v-if="formData.MsgGrade==1020"></view>
						</view>
						<view class="item-line"></view>
						<view class="item-text"><text class="text-left" style="white-space: pre-wrap;">{{formData.MsgContent}}</text></view>
						<view class="item-line"></view>
						<view class="item-text"><text class="text-left">{{moment1(formData.ReceiveDateTime)}}</text>
							<text class="text-right">{{formData.SenderUserName}}</text>
						</view>
						<view class="item-text" style="justify-content: right;margin-top: 10px;">
							<view class="text-right" style="margin-right: 15px;display: flex;align-items: center;" @click="replayInfo(formData)">
								<i class="scutum-huifu scutumfont" style="display: inline-block;font-size: 18px;line-height: 25px;margin-right: 3px;"></i>
								<text style="font-weight: bold;display: inline-block;line-height: 25px;">回复</text>
							</view>
							<view class="text-right" style="display: flex;" @click="toForward(formData)">
								<i class="scutum-fenxiang2 scutumfont" style="display: inline-block;font-size: 18px;line-height: 25px;margin-right: 3px"></i>
								<text style="font-weight: bold;display: inline-block;line-height: 25px">转发</text>
							</view>
						</view>
					</view>
				</view>

			</view>

		<!-- 	<view class="swipe-item">
				<view class="item-container" style="padding: 0 15px;">
					<view class="item-content">
						<view class="text-row">
							<view class="text-title text-title-head">
								<text>全部回复（5）</text>
							</view>
						</view>
						<view class="item-line"></view>
						<view v-for="item in 6" :key="item">
							<view class="item-text"><text class="text-left">张三</text>
								<text class="text-right">2025-06-06 10:00:00</text>
							</view>
							<view class="item-text"><text class="text-left" style="white-space: pre-wrap;">xxxxxxxx</text></view>
							<view class="item-line"></view>
						</view>
					
					</view>
				</view>
			</view> -->
			<user-pop :showValue2.sync="showValue0" @chooseUser="chooseUser0" :choosedUserList="choosedUserList0" :filterList="filterListUser"></user-pop>
			
			<uni-popup ref="popup" type="message">
				<uni-popup-message :type="type" :message="message"></uni-popup-message>
			</uni-popup>
		</view>
	</scroll-view>

</template>

<script>
	import moment from '@/common/js/moment.js'
	export default {
		data() {
			return {
				loadingSubmit:false,
				MsgId: "",
				message: "",
				type: "",
				formData: {},
				scrollHeight: 0,
				filterListUser: [],
				showValue0: false,
				choosedUserList0: [],
			}
		},
		onLoad(option) {
			let title = "消息详情"
			uni.setNavigationBarTitle({
				title: title
			})
			this.MsgId = option.id
			this.getById()

		},
		mounted() {
			uni.getSystemInfo({
				success: (res) => {
					let height = res.safeArea.height - res.windowTop
					this.scrollHeight = height
				}
			});
		},
		methods: {

			moment1(val) {
				return moment(val).format('YYYY/MM/DD HH:mm:ss')
			},
			getById() {
				uni.showLoading({
					
				})
				this.$http.post("/api/msg/getById?id=" + this.MsgId).then(res => {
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
			
			//回复
			replayInfo(item) {
				uni.navigateTo({
					url: "/pages/msg/msgReply?MsgId=" + this.MsgId
				})
			
			},
			//转发
			toForward(item) {
				this.filterListUser = [{
					FieldName: 'UserId',
					FieldValues: [uni.getStorageSync("UserId")],
					Operator: 'DoesNotEqual'
				}]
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
				this.$http.post("/api/msg/forward?msgId=" + this.MsgId + "&currentUserId=" + uni.getStorageSync("UserId"), JSON.stringify(arr)).then(res => {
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
</style>