<template>
	<view class="container form-container">
		<uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="80px" label-align="right" class="form-container-has-btn" style="padding-bottom:calc(env(safe-area-inset-bottom) + 80px)">
			<uni-forms-item label="发送:" style="margin-bottom: 4px !important;">
				<view>{{formData.UserName}}</view>
			</uni-forms-item>
			<uni-forms-item label="收件:" style="margin-bottom: 4px !important;">
				<view class="user-container">
					<text class="user-name" v-for="(item1,index1) in ReplyUserList">{{item1.UserName}}
						<view class="clear-user scutum-delete scutumfont" @click="deleteReplyUser(index1)"></view>
					</text>
				</view>
				<view class="add-btn" @click="addReplyUser">
					<text>+</text>
				</view>
			</uni-forms-item>
			<uni-forms-item label="抄送:" style="margin-bottom: 4px !important;">
				<view class="user-container">
					<text class="user-name" v-for="(item1,index1) in CopyUserList">{{item1.UserName}}
						<view class="clear-user scutum-delete scutumfont" @click="deleteCopyUser(index1)"></view>
					</text>
				</view>
				<view class="add-btn" @click="addCopyUser">
					<text>+</text>
				</view>
			</uni-forms-item>
		<!-- 	<uni-forms-item label="回复:" style="margin-bottom: 4px !important;">
				<view>{{MsgTitle}}</view>
			</uni-forms-item> -->
			<uni-forms-item label="标题:">
				<uni-easyinput type="text" v-model="formData.replyTitle" placeholder="" />
			</uni-forms-item>
			<uni-forms-item label="内容:">
				<uni-easyinput type="textarea" :focus="true" v-model="formData.replyContent" placeholder="" />
			</uni-forms-item>
		</uni-forms>
		<view class="button-out" style="padding-bottom:env(safe-area-inset-bottom)">
			<button @click="saveEdit" class="mybutton" >{{$t('Message.Operator_Submit')}}</button>
		</view>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
		<user-pop :showValue2.sync="showValue0" @chooseUser="chooseUser0" :choosedUserList="choosedUserList0"></user-pop>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				loadingSubmit: false,
				type: "",
				message: "",
				showValue0: false,
				UserAdd: "", //1  收件人；2 抄送人
				ReplyUserList: [], //收件人
				CopyUserList: [], //抄送人
				choosedUserList0: [],
				MsgId: "",
				formData: {
					replyTitle:"",
					UserName: uni.getStorageSync('userNameRE')
				},
				rules: {},
				MsgTitle: ""
			}
		},
		onReady() {
			uni.setNavigationBarTitle({
				title: "消息回复"
			})
		},
		onLoad(option) {
			this.MsgId = option.MsgId
			this.formData.OriginalMsgId = this.MsgId
			this.getById()
		},
		mounted() {},
		methods: {
			getById() {
				if (!this.MsgId) {
					return
				}
				this.$http.post("/api/msg/getById?id=" + this.MsgId).then(res => {
					if (this.$isApiSuccess(res)) {
						let result = this.$getApiData(res)
						this.MsgTitle = result.MsgTitle
						this.formData.replyTitle="回复："+this.MsgTitle
						this.ReplyUserList=[{UserId:result.SenderUserId,UserName:result.SenderUserName}]
						console.log(result)
					} else {
						this.type = 'error';
						this.message = this.$errorMsg(this.$getApiBody(res))
						this.$refs.popup.open()
					}
				})
			},
			//添加收件人
			addReplyUser() {
				this.UserAdd = 1
				this.showValue0 = true
				this.choosedUserList0 = this.ReplyUserList
			},
			//删除收件人
			deleteReplyUser(index) {
				this.ReplyUserList.splice(index, 1)
			},
			//添加抄送人
			addCopyUser() {
				this.UserAdd = 2
				this.showValue0 = true
				this.choosedUserList0 = this.CopyUserList
			},
			//删除抄送人
			deleteCopyUser(index) {
				this.CopyUserList.splice(index, 1)
			},
			chooseUser0(list) {
				let list0 = []
				list.forEach(a => {
					list0.push({
						UserId: a.UserId,
						UserName: a.UserName,
						UserCode: a.UserCode,
					})
				})
				if (this.UserAdd == 1) { //收件人
					this.ReplyUserList = list0
				} else if (this.UserAdd == 2) { //抄送人
					this.CopyUserList = list0
				}
			},
			//点击导航栏的发送
			saveEdit() {
				if (this.ReplyUserList.length == 0) {
					this.type = 'warn';
					this.message = "请选择收件人"
					this.$refs.popup.open()
					return
				}
				if (!this.formData.replyTitle) {
					this.type = 'warn';
					this.message = "请填写回复标题"
					this.$refs.popup.open()
					return
				}
				if (!this.formData.replyContent) {
					this.type = 'warn';
					this.message = "请填写回复内容"
					this.$refs.popup.open()
					return
				}

				let url1 = "/api/Msg/Reply "
				this.formData.ReplyDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
				this.formData.ReplyUserId = uni.getStorageSync("UserId")
				if (this.loadingSubmit) {
					return
				}
				this.loadingSubmit = true
				this.$http.post(url1, JSON.stringify(this.formData)).then(res => {
					if (this.$isApiSuccess(res)) {
						this.type = "success";
						this.message = this.$t("Notice.Success_Save")
						this.$refs.popup.open()
						setTimeout(() => {
							this.loadingSubmit = false
							uni.navigateBack()
						}, 500)
					} else {
						this.loadingSubmit = false
						this.type = "error";
						this.message = this.$errorMsg(this.$getApiBody(res))
						this.$refs.popup.open()
					}
				});
			},
		},
	}
</script>

<style scoped>
	.add-btn {
		width: 50px;
		height: 35px;
		line-height: 35px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 4px;
		background: #fff;
		border-radius: 5px !important;
		color: #000;
		font-size: 22px;
		border: 1px solid #dcdfe6;
		box-sizing: border-box;
		position: absolute;
		right: 0;
		top: 0;
	}

	.user-container {
		position: relative;
		width: calc(100% - 60px);
		min-height: 41px;
	}

	.user-name {
		position: relative;
		font-size: 13px;
		line-height: 35px;
		padding: 0px 20px 0 6px;
		margin-right: 5px;
		background-color: rgba(167, 33, 38, 0.1);
		color: #000;
		border: 1px solid rgba(167, 33, 38, 0.2);
		border-radius: 3px;
		margin-bottom: 4px;
		display: inline-block;
		box-sizing: border-box;
	}

	.clear-user {
		position: absolute;
		font-size: 10px;
		color: var(--color-theme1);
		right: 0px;
		top: 0px;
		padding: 0 6px;
	}
</style>