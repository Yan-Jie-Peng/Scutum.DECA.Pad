<template>
	<view>
		<view class="imgParent">
			<view class="imgParent-in">
				<view class="user_container">
					<view class="user_name">当前账号</view>
				</view>
				<view class="user_RoleName">{{UserName}}</view>
				<!-- 	<view class="icon" @click="toPath('/pages/personalCenter/myAccount')" v-if="Cloudtoken">
					<i class="iconfont ims-icon-jiantou"></i>
				</view> -->
			</view>
		</view>
		<!-- 	<view class="imgParent" @click="showSafe()">
			<view class="user_container">
				<view class="user_name">{{OwnerName}}</view>
			</view>
			<view class="user_RoleName">{{UserName}}</view>
			<view class="icon">
				<i class="iconfont ims-icon-jiantou"></i>
			</view>
		</view> -->
		<!-- <view class="items" style="margin-top: 8px;" @click="thanks()">
			<view class="items-title">
				贡献者
			</view>
			<view class="items-icon">
				<i class="iconfont ims-icon-jiantou"></i>
			</view>
		</view> -->
		<view class="items" @click="aboutUs()">
			<view class="items-title">
				关于泛盾租赁云
			</view>
			<view class="items-icon">
				<i class="iconfont ims-icon-jiantou"></i>
			</view>
		</view>
		<view class="items" @click="policy()">
			<view class="items-title">
				隐私政策
			</view>
			<view class="items-icon">
				<i class="iconfont ims-icon-jiantou"></i>
			</view>
		</view>
		<view class="items" @click="agreement()">
			<view class="items-title">
				用户协议
			</view>
			<view class="items-icon">
				<i class="iconfont ims-icon-jiantou"></i>
			</view>
		</view>
		<!-- <view class="items" @click="check()">
			<view class="items-title">
				检查更新
			</view>
			<view class="items-icon">
				<i class="iconfont ims-icon-jiantou"></i>
			</view>
		</view> -->
		<view class="items" @click="accountSave()">
			<view class="items-title">
				账户与安全
			</view>
			<view class="items-icon">
				<i class="iconfont ims-icon-jiantou"></i>
			</view>
		</view>
		<view class="items" @click="reply()">
			<view class="items-title">
				帮助与反馈
			</view>
			<view class="items-icon">
				<i class="iconfont ims-icon-jiantou"></i>
			</view>
		</view>
		<view class="list_button" @click="cancelUser()" style="border-bottom:none">注销账号</view>
		<view class="list_button" @click="changeAcount()" style="border-bottom:none">切换账号</view>
		<view class="list_button" @click="logoff()" style="border-bottom:none;color: #EE2222;">退出登录</view>
		<!-- <version ref='version' :isCheck='true'></version> -->
	</view>
</template>

<script>
	// import version from "../../components/version.vue"
	export default {
		data() {
			return {
				ImageUploadUrl: '',
				OriginalImage: '',
				OwnerName: "",
				UserName: "",
				successCompany: false,
				Cloudtoken: "",
			};
		},
		mounted() {
			this.UserName = uni.getStorageSync("UserName")
			this.UserCode = uni.getStorageSync("UserCode");
			this.RoleName = uni.getStorageSync("RoleName");
			this.Cloudtoken = uni.getStorageSync('Cloudtoken')
			// this.InitCompany();
			this.ImageUploadUrl = this.$store.state.ImageUploadUrl;

		},
		components: {
			// version
		},
		computed: {
			i18n() {
				return this.$t('Service')
			}
		},
		methods: {
			//切换账号
			changeAcount() {
				let self = this
				let cancelText = '取消'
				let confirmText = '确定'
				let isAndroid
				if(this.$store.state.platform=='android'){
					cancelText = '确定'
					confirmText = '取消'
					isAndroid = true
				}else{
					isAndroid = false
				}
				uni.showModal({
					title: '提示',
					content: '确定切换账号吗?',
					cancelText: cancelText,
					confirmText: confirmText,
					success: function(res) {
						if ((!isAndroid&&res.confirm)||(isAndroid&&res.cancel)) {
							self.$store.commit("clearLogin")
							uni.reLaunch({
								url: '/pages/index/index'
							});
						} else if ((isAndroid&&res.confirm)||(!isAndroid&&res.cancel)) {
							return;
						}
					}
				})
			},
			//退出账号
			logoff() {
				this.$store.commit("clearLogin")
				// uni.$emit('homeTabToPath', 'home') //跳回首页时候
				uni.reLaunch({
					url: '/pages/index/index'
				});
			},
			//检查更新
			check() {
				this.$refs.version.check()
			},
			//关于注塑云
			aboutUs() {
				uni.navigateTo({
					url: "/pages/index/aboutUs"
				});
			},
			//特别鸣谢
			thanks() {
				uni.navigateTo({
					url: "/pages/index/thanks"
				});
			},
			//隐私政策
			policy() {
				uni.navigateTo({
					url: "/pages/index/privacyPolicy"
				});
			},
			agreement() {
				uni.navigateTo({
					url: "/pages/index/agreement"
				});
			},
			// 获取公司
			InitCompany() {
				this.$http
					.post('/Api/Company/GetOwnerList', "[]")
					.then(res => {
						this.successCompany = true
						this.hiddenLoad()
						if (this.$isApiSuccess(res)) {
							var result = this.$getApiData(res);
							if (result.length > 0) {
								this.OwnerName = result[0].OwnerName;
								this.OriginalImage = result[0].OperationImageContent
							}
						} else {
							this.type = "error";
							var _selft = this;
						this.message = this.$errorMsg(this.$getApiBody(res))
							_selft.$refs.popup.open()
						}
					})
					.catch(err => {
						this.successCompany = true
						this.hiddenLoad()
					});
			},
			hiddenLoad() {
				if (this.successCompany && this.successNav && this.successMOO && this.successMO && this.successOEE && this
					.successPro &&
					this.successSam && this.successLoad) {
					uni.hideLoading()
					uni.stopPullDownRefresh();
				}
			},
			cancelUser() {
				let self = this
				let cancelText = '取消'
				let confirmText = '确定'
				let isAndroid
				if(this.$store.state.platform=='android'){
					cancelText = '确定'
					confirmText = '取消'
					isAndroid = true
				}else{
					isAndroid = false
				}
				uni.showModal({
					title: '提示',
					content: '确定注销账号吗？',
					cancelText: cancelText,
					confirmText: confirmText,
					success: function(res) {
						if ((!isAndroid&&res.confirm)||(isAndroid&&res.cancel)) {
							uni.showLoading({
								mask: true //显示透明蒙层，防止触摸穿透
							})

							if (uni.getStorageSync("UserId")) { //注销ims
								self.$http
									.get('/Api/User/Cancel', {
										params: {
											id: uni.getStorageSync("UserId")
										}
									})
									.then(res1 => {
										uni.hideLoading()
										if (self.$isApiSuccess(res1)) {
											uni.showToast({
												title: "注销成功！",
												icon: "none",
												duration: 2000
											});
											self.$store.commit("clearLogin")
											setTimeout(function() {
												uni.reLaunch({
													url: '/pages/index/index'
												});
											}, 1000)
										} else {
											self.type = "error";
						self.message = self.$errorMsg(self.$getApiBody(res1))
											self.$refs.popup.open()
										}
									})
									.catch(err => {});
							}

						} else if ((isAndroid&&res.confirm)||(!isAndroid&&res.cancel)) {
							console.log('用户点击取消');
						}
					}
				});

			},

			//账号与安全
			accountSave() {
				uni.navigateTo({
					url: "/pages/index/changepwd"
				});
			},
			//帮助与反馈
			reply() {
				uni.navigateTo({
					url: "/pages/index/help"
				});
			}
		},
	}
</script>

<style scoped>
	.imgParent {
		position: relative;
		padding-top: 80px;
		width: 100%;
		height: 160px;
		background-color: #ffffff;
		color: #000000;
		box-sizing: border-box;
	}

	.imgParent-in {
		overflow: auto;
		height: 50px;
		width: 100%;
		position: relative;
	}

	
	.user_container {
		position: absolute;
		left: 25px;
		top: 0px;
	
	}

	.user_name {
		font-size: 20px;
		float: left;
		line-height: 20px;
		font-weight: 800;
	}

	* {
		font-family: '微软雅黑';
	}

	.logo_out {
		position: absolute;
		width: 60px;
		height: 60px;
		left: 25px;
		top: 30px;
		/* padding: 5px; */
		box-sizing: border-box;
		/* background-color: #fff; */
		border-radius: 8px;
		border: 1px solid #b3b3b3;
	}

	.logo {
		width: 60px;
		height: 60px;
		/* background-image: url(../../common/images/logo.png); */
		background-repeat: no-repeat;
		background-position: center;
		background-size: cover;

	}


	.list_button {
		/* width: 100%; */
		height: 51px;
		line-height: 51px;
		text-align: center;
		border-bottom: 1px solid #e0e0e0;
		background-color: #fff;
		margin-top: 5px;
	}


	.user_RoleName {
		position: absolute;
		left: 25px;
		top: 30px;
		font-size: 12px;
		color: #666666;
	}

	.icon {
		position: absolute;
		right: 10px;
		top: 50px;

		font-size: 16px;
	}

	.sign {
		width: 100%;
		font-size: 20px;
		color: #212121;
		height: 50px;
		line-height: 50px;
		vertical-align: middle;
		color: #FFFFFF;
	}

	.sleft {
		padding-left: 25%;
		padding-top: 50px;
	}

	.sright {
		padding-left: 40%;
	}

	.items {
		position: relative;
		background-color: #ffffff;
		margin-bottom: 1px;
		padding: 15px 10px 15px 25px;
		overflow: auto;
		vertical-align: middle;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.head {
		position: relative;
		float: left;
		width: 55px;
		height: 55px;
		border-radius: 4px;
		vertical-align: middle;
	}

	.more-item {
		position: relative;
		float: right;
		width: calc(100% - 65px);
		height: auto;
		overflow: auto;
	}

	.name {
		font-size: 12px;
		color: #585858;
		line-height: 25px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid #f0f0f0;
	}

	.content {
		font-size: 14px;
		color: #212121;
		line-height: 20px;
		margin-top: 5px;
	}

	.content-item {
		width: 92%;
	}

	/* 320px以下的屏幕 */
	@media screen and (max-width: 320px) {
		.imgParent {
			width: 100%;
			height: 140px;
		}
	}

	/* 414px以上的屏幕 */
	@media screen and (min-width: 414px) {
		.imgParent {
			width: 100%;
			height: 140px;
		}
	}

	/* 540px以上的屏幕 */
	@media screen and (min-width: 540px) {
		.imgParent {
			width: 100%;
			height: 140px;
		}
	}

	/* 760px以上的屏幕 */
	@media screen and (min-width: 760px) {
		.imgParent {
			width: 100%;
			height: 140px;
		}
	}

	/* 1024以上的屏幕 */
	@media screen and (min-width: 1024px) {
		.imgParent {
			width: 100%;
			height: 140px;
		}
	}
</style>
