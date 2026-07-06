<template>
	<!-- 继续添加、进入系统 -->
	<view class="enterpris-out " style="top: var(--window-top)">
		<view class="scroll-out" :style="{bottom:$store.state.safeAreaInsets_bottom+10+'px'}">
			<view class="enterpris-container" @click="toEditEnterprise">
				<view class="title">企业信息</view>
				<image class="logo-img" mode="heightFix" :src="EnterpriseInfo.OwnerLogo"
					v-if="EnterpriseInfo.OwnerLogo"></image>
				<view class="enterpris-text" style="margin-top: 10px;">全称：{{EnterpriseInfo.EnterpriseName}}</view>
				<view class="enterpris-text">简称：{{EnterpriseInfo.EnterpriseShortName}}</view>
				<view class="enterpris-text">标语：{{EnterpriseInfo.EnterpriseSlogan}}</view>
				<!-- 	<i class="scutum-bianji scutumfont" style="position: absolute;right: 20px;
			top:10px;font-size: 25px;color: var(--color-blue)" @click="toEditEnterprise"></i> -->
			</view>
			<!-- 创建工厂之前已经有工厂了 -->
			<view class="enterpris-container page-list-container" style="margin-top:16px;">
				<view class="title" style="margin-bottom: 8px;">工厂信息</view>
				<uni-swipe-action>
					<uni-swipe-action-item v-for="(item,index) in siteList" :key="item.SiteId" class="swipe-item"
						style="padding: 0;border:0;width: 100%;">
						<view class="enterpris-items" style="height: 58px;margin-top: 0;padding-right: 0;"
							@click="toHome(item)">
							<view class="enterpris-items-text" style="text-align: center;">{{item.SiteName}}</view>
							<view v-if="defaultSiteId==item.SiteId" class="scutum-dangqian scutumfont"
								style="position: absolute;left:0;top:0;font-size: 35px;color:var(--color-blue)"></view>
							<view v-else class="scutum-qiehuan scutumfont"
								style="position: absolute;left:20px;top:0;font-size: 25px;color:var(--color-blue);height: 100%;line-height: 58px;">
							</view>
						</view>
						<template v-slot:right>
							<view style="display: flex;">
								<view class="action-items" v-if="!DisabledBtn('BAS.Site.Edit')"
									@click.stop="toEdit(item)" style="background-color: var(--color-blue)">
									<view class="action-items-in">
										<view class="scutum-bianji5 scutumfont"></view>
										<view class="action-items-text">编辑</view>
									</view>
								</view>
								<view class="action-items"
									v-if="defaultSiteId!=item.SiteId&&!DisabledBtn('BAS.Site.Delete')"
									@click.stop="toDelete(item)" style="background-color: var(--color-red)">

									<view class="action-items-in">
										<view class="scutum-shanchu2 scutumfont"></view>
										<view class="action-items-text">删除</view>
									</view>
								</view>
							</view>
						</template>
					</uni-swipe-action-item>
				</uni-swipe-action>

				<button class="mybutton2" @click="addSite" v-if="!DisabledBtn('BAS.Site.Add')">+</button>
			</view>
		</view>
		<!--编辑工厂 -->
		<screenPopupRight ref="screenPopupRight" title="编辑工厂" class="page-list-container" @backTo="backTo" :width='320'>
			<view v-if="operation=='add'||operation=='edit'" class="form-container">
				<uni-forms :modelValue="formDataRight" ref="formDataRight" :rules="rulesformDataRight"
					label-width="50px" label-align="right" class="form-container-has-btn"
					style="padding:0 10px;box-sizing: border-box;">
					<uni-forms-item required label="编码" name="SiteCode" >
						<uni-easyinput placeholder="" v-model="formDataRight.SiteCode"></uni-easyinput>
					</uni-forms-item>
					<uni-forms-item required label="名称" name="SiteName">
						<uni-easyinput placeholder="" v-model="formDataRight.SiteName"></uni-easyinput>
					</uni-forms-item>
					<uni-forms-item  label="" label-width="0">
						<text style="display: inline-block;width: 50px;text-align: right;padding-right: 12px;box-sizing: border-box;">位置</text>
						<uni-tooltip content="软件通过位置信息获取天气情况" placement="left">
						 <i class="scutum-guzhangzhuangtai scutumfont" style="color: #f6d609;font-size: 17px;"></i>
						</uni-tooltip>
						<text style="position: absolute;right: 0;" @click="getLocation">刷新</text>
					</uni-forms-item>
					<uni-forms-item  label="经度" name="Longitude">
						<uni-easyinput placeholder="" v-model="formDataRight.Longitude"></uni-easyinput>
					<!-- 	<view style="width:30px;color:var(--color-theme1)" @click="getLocation"> <i class="scutum-dibiao scutumfont"
								style="margin-left: 10px;"></i></view> -->
					</uni-forms-item>
					<uni-forms-item  label="纬度" name="Latitude">
						<uni-easyinput placeholder="" v-model="formDataRight.Latitude"></uni-easyinput>
					</uni-forms-item>
					<view >
					
					</view>
				</uni-forms>
				<view class="button-out" style="position: relative;">
					<button @click="saveEdit" class="mybutton"
						style="margin:20px 20px 20px 40px">{{$t('Message.Operator_Submit')}}</button>
				</view>
			</view>
		</screenPopupRight>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
		<uni-popup ref="popupDialog" type="dialog">
			<uni-popup-dialog ref="popupDialog" :title="title" :content="content"
				:cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')"
				@confirm="handleDelete">
				<view>
					<text>{{ content }}</text>
				</view>
			</uni-popup-dialog>
		</uni-popup>
		<!-- <button @click="next" class="mybutton" :style="{bottom:$store.state.safeAreaInsets_bottom+20+'px'}">进入系统</button> -->
	</view>
</template>

<script>
	export default {
		data() {
			return {
				rulesformDataRight: {
					SiteName: {
						rules: [{
							required: true,
							errorMessage: '请输入名称',
						}]
					},
					SiteCode: {
						rules: [{
							required: true,
							errorMessage: '请输入编码',
						}]
					},
				},
				formDataRight: {},
				operation: "edit",
				content: "",
				title: "",
				type: "",
				message: "",
				checkBool: true,
				// logoImg: require("../../common/images/zhusuyun.png"), //zhusuyun logoWhite
				formData: {
					name: "",
					shortName: ""
				},
				UserCode: "",
				EnterpriseInfo: {},
				siteList: [],
				defaultSiteId: uni.getStorageSync("defaultSiteId")
			}
		},

		mounted() {
			this.UserCode = uni.getStorageSync("UserCode")
			this.getEnterprise()
			this.getSite()
			uni.$on("refreshSite", () => {
				this.getSite()
			})
		},
		methods: {
			getLocation() {
				/** H5 端浏览器定位仅支持 WGS84；App/小程序可用 gcj02。非 HTTPS（非 localhost）时浏览器会拒绝定位。 */
				let locType = 'wgs84'
				// #ifdef H5
				locType = 'wgs84'
				// #endif
				uni.getLocation({
					type: locType,
					altitude: false,
					geocode: false,
					success: (res) => {
						const latitude = res.latitude
						const longitude = res.longitude
						this.$set(this.formDataRight,'Longitude',longitude)
						this.$set(this.formDataRight,'Latitude',latitude)
					},
					fail: (err) => {
						console.error('定位失败', err)
						let msg = '定位失败，请检查权限'
						// #ifdef H5
						if (typeof location !== 'undefined' && location.protocol === 'http:' && location
							.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
							msg = 'H5 需 HTTPS 才能定位（localhost 除外）'
						}
						// #endif
						this.type = "error";
						this.message = msg
						this.$refs.popup.open()
					}
				})
			},
			toEdit(item) {
				this.$refs.screenPopupRight.show()
				this.formDataRight = JSON.parse(JSON.stringify(item))
			},

			saveEdit() {
				let doc = this;
				this.$refs.formDataRight.validate().then(res => {
					this.formDataRight.Memo = this.formDataRight.Memo ? this.formDataRight.Memo : ""
					let formDataRight=JSON.parse(JSON.stringify(this.formDataRight))
					formDataRight.Longitude=formDataRight.Longitude?formDataRight.Longitude:0
					formDataRight.Latitude=formDataRight.Latitude?formDataRight.Latitude:0
					let url;
					url = '/Api/FactoryModel/UpdateSite'
					doc.$http.post(url, JSON.stringify(formDataRight)).then(res => {
						if (this.$isApiSuccess(res)) {
							this.getSite()
							if(this.formDataRight.SiteId== uni.getStorageSync("defaultSiteId")){
								uni.$emit("refreshCurrentSite")
							}
							this.backTo()
						} else {
							doc.type = "error";
							doc.message = doc.$errorMsg(doc.$getApiBody(res))
							doc.$refs.popup.open()
						}
					})
				}).catch(err => {})

			},
			backTo() {
				this.$refs.screenPopupRight.hidden()
			},
			toDelete(item) {
				this.actionItem = item
				this.$refs.popupDialog.open()
				this.title = this.$t("Notice.Modal_Title")
				this.content = this.$t("Notice.Sure_Delete")
			},
			handleDelete() {
				this.$http.get("/Api/FactoryModel/DeleteSiteById?id=" + this.actionItem.SiteId).then(res => {
					if (this.$isApiSuccess(res)) {
						this.getSite()
					} else {
						this.type = "error";
						this.message = this.$errorMsg(this.$getApiBody(res))
						this.$refs.popup.open()
					}
				})

			},
			toEditEnterprise() {
				uni.navigateTo({
					url: "/pages/index/enterprise1?EnterpriseId=" + this.EnterpriseInfo.EnterpriseId
				})
			},
			addSite() {
				uni.navigateTo({
					url: "/pages/index/enterprise2"
				})
			},
			//获取公司
			getEnterprise() {
				this.$http.get("/Api/FactoryModel/GetEnterprise").then(res => {
					if (this.$isApiSuccess(res)) {
						let result = this.$getApiData(res)
						let OwnerLogo = result.EnterpriseLogo ? this.$getPathByServerPath(result.EnterpriseLogo) :
							""
						result.OwnerLogo = OwnerLogo
						this.EnterpriseInfo = result
					} else {
						this.type = "error";
						this.message = this.$errorMsg(this.$getApiBody(res))
						this.$refs.popup.open()
					}
				})
			},
			//获取工厂
			getSite() {
				var sortFilter = {};
				var filters = [];
				// filters.push({
				// 	FieldName: 'EnterpriseCId',
				// 	FieldValues: [EnterpriseCId],
				// 	Operator: 'equals'
				// });
				this.siteList = []
				sortFilter.FilterConditions = filters;
				this.$http
					.post('/Api/FactoryModel/GetSiteList', JSON.stringify(sortFilter))
					.then(res => {
						if (this.$isApiSuccess(res)) {
							let result = (this.$getApiData(res) || {}).Collection
							this.siteList = result
						} else {
							uni.hideLoading()
							this.type = "error";
							this.message = this.$errorMsg(this.$getApiBody(res))
							this.$refs.popup.open()
						}
					})
			},
			toHome(item) {
				let obj = {
					SiteId: item.SiteId,
					SiteCode: item.SiteCode,
					SiteName: item.SiteName,
				}
				this.$store.commit('setDefaultSite', obj)
				uni.reLaunch({
					url: '/pages/index/tabPage?first=true'
				});
			}
		}
	}
</script>

<style scoped>
	@import "@/common/css/enterPrise.css";

	.mybutton2 {
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 32px;
		box-sizing: border-box;
		margin-top: 8px;
		width: 100%;
		height: 50px;
		background-color: #fff;
		border-radius: 3px;
		color: #494949;
	}

	.mybutton2:after {
		border: none;
	}

	uni-page-head .uni-page-head {
		z-index: 0;
	}
	>>>.uni-tooltip-popup{
		white-space: nowrap;
	}
</style>