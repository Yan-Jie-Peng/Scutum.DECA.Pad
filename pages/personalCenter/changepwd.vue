<template>
	<view class="container form-container">
		<uni-forms :modelValue="PwdForm" ref="form" :rules="rules" label-width="100px" label-align="right" class="form-container-has-btn" style="padding-bottom:calc(env(safe-area-inset-bottom) + 80px)">
			<uni-forms-item required label="账号" name="UserCode">
				<uni-easyinput type="text" v-model="PwdForm.UserName" placeholder=" " :disabled="true" />
			</uni-forms-item>
			<input type="text" style="height: 0;width: 0;position: absolute;" />
			<input type="password" style="height: 0;width: 0;position: absolute;" />
			<uni-forms-item required :label="$t('Message.ChangePwd_OldPwd')" name="oldPwd">
				<uni-easyinput type="password" v-model="PwdForm.oldPwd" :placeholder="$t('Placeholder.ChangePwd_OldPwd')" :disabled="pageDisabled" />
			</uni-forms-item>
			<uni-forms-item required :label="$t('Message.ChangePwd_NewPwd')" name="newPwd">
				<uni-easyinput type="password" v-model="PwdForm.newPwd" :placeholder="$t('Placeholder.ChangePwd_NewPwd')" :disabled="pageDisabled" />
			</uni-forms-item>
			<uni-forms-item required :label="$t('Message.ChangePwd_ConNewPwd')" name="newPwdAg">
				<uni-easyinput type="password" v-model="PwdForm.newPwdAg" :placeholder="$t('Placeholder.ChangePwd_ConNewPwd')" :disabled="pageDisabled" />
			</uni-forms-item>

			<!-- <view class="item-content">
			<view class="item-content">
				<view class="item-content-title"><span class="red-required">*</span>{{$t('Message.ChangePwd_NewPwd')}}</view>
				<xsInput :value="PwdForm.newPwd" name="" labelWidth="5px" placeholder="" :placeholder="$t('Placeholder.ChangePwd_NewPwd')" type="input"
					@changeValue="(newv)=>{changeValue1(newv,'newPwd')}" ></xsInput>
			</view>
		</view>
		<view class="item-content">
			<view class="item-content">
				<view class="item-content-title"><span class="red-required">*</span>{{$t('Message.ChangePwd_ConNewPwd')}}</view>
				<xsInput :value="PwdForm.newPwdAg" name="" labelWidth="5px" placeholder="" :placeholder="$t('Placeholder.ChangePwd_ConNewPwd')" type="input"
					@changeValue="(newv)=>{changeValue1(newv,'newPwdAg')}" ></xsInput>
			</view>
		</view> -->
		</uni-forms>
		<view class="button-out" :style="{paddingBottom:barHeight+'px'}">
			<button @click="saveEdit" class="mybutton">{{$t('Message.Operator_Submit')}}</button>
		</view>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
	import xsInput from "../../components/xsInput.vue"
	import {
		hex_md5
	} from '../../common/js/md5.js';
	export default {
		components: {
			xsInput,
		},
		data() {
			return {
				pageDisabled: false,
				barHeight: 0,
				user: [],
				UserName: '',
				UserId: '',
				type: "",
				message: "",
				PwdForm: {},
			}
		},
		computed: {
			i18n() {
				return this.$t('Service')
			}
		},
		onReady() {
			uni.setNavigationBarTitle({
				title: this.$t('Bar.ChangePassWord_Title')
			})
		},
		mounted() {
			this.barHeight = this.$store.state.safeAreaInsets_bottom
			this.safeAreaInsets_bottom = this.$store.state.safeAreaInsets_bottom
			this.UserName = uni.getStorageSync("userNameRE")
			this.UserId = uni.getStorageSync("UserId");
			this.PwdForm = {
				oldPwd: '',
				newPwd: '',
				newPwdAg: '',
				UserName: this.UserName
			}
		},
		methods: {
			//组件赋值
			changeValue1(newv, value) {
				this.$set(this.PwdForm, value, newv)
			},
			//修改密码
			saveEdit() {
				if (this.PwdForm.oldPwd == "" || this.PwdForm.newPwd == "" || this.PwdForm.newPwdAg == "") {
					this.type = "warn";
					this.message = this.$t("Notice.ChangePwd_Password");
					this.$refs.popup.open()
					return;
				}
				if (this.PwdForm.newPwd != this.PwdForm.newPwdAg) {
					this.type = "warn";
					this.message = this.$t("Notice.ChangePwd_NoSame");
					this.$refs.popup.open()
					return;
				}
				let self = this
				uni.showLoading({
					mask: true //显示透明蒙层，防止触摸穿透
				});
				let obj = {
					id: uni.getStorageSync("UserId"),
					oldPwd: hex_md5(this.PwdForm.oldPwd),
					newPwd: hex_md5(this.PwdForm.newPwd)
				}
				self.$http
					.get('/Api/SystemMgmt/ChangePassword', {
						params: obj
					})
					.then(res => {
						uni.hideLoading()
						if (this.$isApiSuccess(res)) {
							self.type = "success";
							self.message = self.$t("Notice.ChangePwd_SaveSucess");
							self.$refs.popup.open()
							this.$store.commit("clearLogin")
							setTimeout(function() {
								uni.reLaunch({
									url: '/pages/index/index'
								});
							}, 1000)
						} else {
							self.type = "error";
							self.message = self.$errorMsg(self.$getApiBody(res))
							self.$refs.popup.open()
						}
					})
					.catch(err => {
						uni.hideLoading()
					});
			},
		}
	}
</script>


<style scoped>
	.container {
		background-color: #FFFFFF;
		position: absolute;
		width: 100%;
		height: 100%;
	}

	.item-content {
		padding: 5px;
		background-color: #FFFFFF;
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

	.button-out {
		position: fixed;
		width: 100%;
		bottom: 0;
		background-color: #ffffff;
	}

	.mybutton {
		margin: 20px 16px 20px 16px;
		font-size: 14px;
		background: var(--color-theme1);
		border-radius: 20px;
		color: #ffffff;
		height: 40px;
		line-height: 40px;
	}

	.mybutton:after {
		border: none;
	}
</style>