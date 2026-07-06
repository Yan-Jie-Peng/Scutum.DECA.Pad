<template>
	<view>
		<view class="loginPopOut" v-show="shows">
			<view style="position: relative;display: flex;align-items: center;width: 100%;height: 100%;">
				<view class='container' @click.stop="clickContainer">
					<view class="v-top">
						<image src="../common/images/updateimg.png" class='version1'></image>
						<!-- <image src="../common/images/version2.png" class='version2'></image> -->
					</view>
					<view style="color: #333333;font-weight: bold;font-size: 20px;text-align: center;">
						{{$t('Message.Version_VersionText')}}
					</view>
					<view style="color: #333333;font-size: 12px;text-align: center;margin-top: 8px;">{{$t('Message.Version_NO')}}{{strVersion}}
					</view>
					<view class="version-content" v-html="VersionInformation"></view>
					<view class='ljsj' @click="toLink">{{$t('Message.Version_UpgradeNow')}}</view>
					<view class='xczs' @click="shows=false" v-show="isCheckBool">{{$t('Message.Version_NextTime')}}</view>
				</view>
			</view>
		</view>
		<view class="loginPopOut" v-show="hot_shows">
			<view style="position: relative;display: flex;align-items: center;width: 100%;height: 100%;">
				<view class='container' @click.stop="clickContainer">
					<view class="v-top">
						<image src="../common/images/updateimg.png" class='version1'></image>
					</view>
					<view style="color: #333333;font-weight: bold;font-size: 20px;text-align: center;">
						{{$t('Message.Version_ApplicationText')}}
					</view>
					<view style="color: #333333;font-size: 12px;text-align: center;margin-top: 8px;">
					</view>
					<view class="version-content" v-html="HotVersionInformation"></view>
					<view class='ljsj' @click="toLinkHot">{{$t('Message.Version_UpgradeNow1')}}</view>
					<view class='xczs' @click="hot_shows=false" v-show="isCheckBool">{{$t('Message.Version_NextTime')}}</view>
				</view>
			</view>
		</view>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message" :duration='2000'></uni-popup-message>
		</uni-popup>
	</view>

</template>

<script>
	import store from "store"
	let versionJson;

	export default {
		data() {
			return {
				shows: false,
				type: "",
				message: "",
				ProductVersionNo: "",
				VersionInformation: "",
				ProductHotVersionNo: "",
				HotVersionInformation: "",
				strVersion: '',
				hot_shows: false,
				isCheckBool:false

			}
		},
		mounted() {
		
		},
		props: {
			isCheck: {
				type: Boolean,
				default: false
			},
		},
		methods: {
			getVersion(isCheck) { //isCheck 手动检查版本
			this.isCheckBool=isCheck
				let doc = this
				return new Promise((resolve, reject) => {
					//#ifndef APP-PLUS
					if (isCheck) {
						uni.showToast({
							title: doc.$t('Notice.Version_Latest'),
							duration: 2000,
							icon: 'none'
						});
					}
					resolve()
					return
					// #endif
					//#ifdef APP-PLUS
					if (!doc.$store.state.firstLoadVersion && !isCheck) {
						resolve()
						return
					}
					plus.runtime.getProperty(plus.runtime.appid, (wgtinfo) => { //当前版本号。等于manifest.json里面的版本号
						var sortFilter = {};
						sortFilter.SortConditions = [{
							FieldName: 'ProductVersionId',
							Operator: 'DESC'
						}]
						let filters = []
						let vendor = plus.device.vendor
						if (vendor.indexOf('Apple') > -1) { //IOS平台
							filters.push({
								FieldName: 'AppMarket',
								FieldValues: ["IOS"],
								Operator: 'equals'
							});
						} else { //安卓平台，先不区分具体哪个安卓平台
							filters.push({
								FieldName: 'AppMarket',
								FieldValues: ["IOS"],
								Operator: 'DoesNotEqual'
							});
						}
						sortFilter.FilterConditions = filters
						uni.request({
							url: doc.$store.state.baseCloudURL + "/api/ProductVersion/getList",
							method: 'POST',
							header: {},
							data: JSON.stringify(sortFilter),
							success: function(res) {
								let dataResult = (doc.$getApiData(res) || {}).Collection
								let result;
								if (dataResult.length > 0) {
									result = dataResult[0]
									// 获取manifest.json文件里的版本号.
									plus.runtime.getProperty(plus.runtime.appid, (wgtinfo) => { //当前版本号。等于manifest.json里面的版本号
										doc.ProductVersionNo = result.ProductVersionNo
										doc.ProductHotVersionNo = result.ProductHotVersionNo
										doc.strVersion = result.ProductVersionNo
										doc.VersionInformation = result.Description
										doc.HotVersionInformation = result.Description
										let currentVersion=wgtinfo.version
										if ((doc.compareVersion(currentVersion,doc.ProductVersionNo)==-1) && (doc.$store.state.firstLoadVersion || isCheck)) { //当前版本号小于应用市场版本号,去应用市场更新
											doc.shows = true
											uni.hideLoading()
											doc.$store.commit('resetVersionLoad', false)
										} else if (((doc.compareVersion(currentVersion,doc.ProductVersionNo)!=-1)) && (doc.compareVersion(currentVersion,doc.ProductHotVersionNo)==-1) && (doc.$store.state.firstLoadVersion || isCheck)) { //当前版本号大于等于应用市场版本号，小于热更新号，进行热更新下载
											doc.hot_shows = true
											uni.hideLoading()
											doc.$store.commit('resetVersionLoad', false)
										} else {
											doc.$store.commit('resetVersionLoad', false)
											if (isCheck) {
												uni.showToast({
													title: doc.$t('Notice.Version_Latest'),
													duration: 2000,
													icon: 'none'
												});
											}
											resolve()
										}
									})
								} else {
									doc.$store.commit('resetVersionLoad', false)
									if (isCheck) {
										uni.showToast({
											title: doc.$t('Notice.Version_Latest'),
											duration: 2000,
											icon: 'none'
										});
									}
									resolve()
								}
							},
							fail: function(err) {
								resolve()
							}
						})
					})
					// #endif

				})

			},
			 compareVersion(version1, version2) {//version1大于version2,返回1；version1等于version2，返回0；version1小于version2，返回-1
			  const v1 = version1.split(".");
			  const v2 = version2.split(".");
			  
			  for (let i = 0; i < Math.max(v1.length, v2.length); i++) {
			    const num1 = parseInt(v1[i] || 0);
			    const num2 = parseInt(v2[i] || 0);
			    
			    if (num1 > num2) {
			      return 1;
			    } else if (num1 < num2) {
			      return -1;
			    }
			  }
			  
			  return 0;
			},

			//热更新
			downloadWgt() {
				// #ifdef APP-PLUS
				var doc = this;
				// 更新文件 wgt 文件地址
				var WgtUrl = this.$store.state.WgtUrl;
				if (!WgtUrl) {
					plus.nativeUI.alert(doc.$t("Notice.Version_WgtFail"));
					this.hot_shows = false
					return
				}
				plus.nativeUI.showWaiting(doc.$t("Notice.Version_Loading"));
				plus.downloader.createDownload(WgtUrl, {
					filename: "_doc/update/"
				}, function(d, status) {
					if (status == 200) {
						doc.installWgt(d.filename); // 安装wgt方法
					} else {
						plus.nativeUI.alert(doc.$t("Notice.Version_WgtFail"));
					}
					plus.nativeUI.closeWaiting();
				}).start();
				// #endif
			},
			installWgt(path) {
				let doc=this
				// #ifdef APP-PLUS
				plus.nativeUI.showWaiting(doc.$t("Notice.Version_Install"));
				plus.runtime.install(path, {}, function() {
					plus.nativeUI.closeWaiting();
					plus.nativeUI.alert(doc.$t("Notice.Version_Updated"), function() {
						plus.runtime.restart();
					});
				}, function(e) {
					plus.nativeUI.closeWaiting();
					plus.nativeUI.alert(doc.$t("Notice.Version_InstallFail") + "[" + e.code + "]：" + e.message);
				});
				// #endif
			},

			//立即升级
			toLink() {
				let doc = this
				// #ifdef APP-PLUS
				let vendor = plus.device.vendor
				if (vendor.indexOf('Apple') > -1) { //苹果手机
					plus.runtime.launchApplication({
						action: doc.$store.state.iosURL
					}, function(e) {});
				} else {
					// plus.runtime.openURL(doc.$store.state.andriodURL)
					// return
					plus.nativeUI.showWaiting(doc.$t("Notice.Version_Download"));
					uni.downloadFile({
						url: doc.$store.state.andriodURL,
						success: (res) => {
							plus.nativeUI.closeWaiting();
							const filePath = res.tempFilePath;
							if (res.statusCode === 200) {} else {
								plus.nativeUI.alert(doc.$t("Notice.Version_DownloadFail"));
								return
							}
							uni.showModal({
								title: doc.$t("Notice.Modal_Title"),
								// content: doc.$t("Notice.Modal_Content_Saved") + filePath,
								content: doc.$t("Notice.Modal_Content_Saved1") ,
								cancelText: doc.$t("Notice.Modal_CancelText2"),
								confirmText: doc.$t("Notice.Modal_ConfirmText2"),
								success: (res2) => {
									if (res2.confirm) {
										uni.openDocument({
											filePath: filePath,
											success: (res) => {}
										})
									}
								}
							})
							// uni.saveFile({
							// 	tempFilePath: filePath,
							// 	success: (res1) => {
							// 		var saveFilePath = res1.savedFilePath;
							// 		uni.showModal({
							// 			title: doc.$t("Notice.Modal_Title"),
							// 			content: doc.$t("Notice.Modal_Content_Saved") + saveFilePath,
							// 			cancelText: doc.$t("Notice.Modal_CancelText1"),
							// 			confirmText: doc.$t("Notice.Modal_ConfirmText1"),
							// 			success: (res2) => {
							// 				if (res2.confirm) {
							// 					uni.openDocument({
							// 						filePath: saveFilePath,
							// 						success: (res) => {}
							// 					})
							// 				}
							// 			}
							// 		})
							// 	}
							// })
						},
						fail: res => {
							plus.nativeUI.closeWaiting();
							plus.nativeUI.alert(doc.$t("Notice.Version_DownloadFail"));
						}
					})

					// var Uri = plus.android.importClass("android.net.Uri");
					// var uri = Uri.parse("market://details?id=elms.app.android");
					// var Intent = plus.android.importClass('android.content.Intent');
					// var intent = new Intent(Intent.ACTION_VIEW, uri);
					// var main = plus.android.runtimeMainActivity();
					// main.startActivity(intent);

				}
				// #endif
			},
			//立即热更新
			toLinkHot() {
				// #ifdef APP-PLUS
				this.downloadWgt()
				// #endif

			},
			clickContainer() {

			},
			show() {
				this.shows = true
			},
			hidden() {
				this.shows = false
			}
		}
	}
</script>

<style scoped>
	.loginPopOut {
		position: fixed;
		top: 0;
		bottom: 0;
		left: 0;
		right: 0;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 10;
	}

	.container {
		position: relative;
		padding-bottom: 20px;
		width: 282px;
		height: auto;
		/* height: 350px; */
		color: #333333;
		background-color: #FFFFFF;
		margin: auto;
		top: 0;
		bottom: 0;
		left: 0;
		right: 0;
		border-radius: 12px;
	}

	.v-top {
		position: relative;
		width: 100%;
		height: 110px;
		/* overflow: hidden; */
		/* background-color: rgba(164, 206, 254, 0.3) */
	}

	.version1 {
		position: absolute;
		width: 282px;
		height: 182px;
		/* right: 40px; */
		top: -70%;
		/* z-index: 1; */
	}

	.version2 {
		position: absolute;
		width: 100%;
		height: 150px;
		top: -30px;
		left: 50px;
	}

	.version-content {
		padding: 0 30px;
		color: #333333;
		font-size: 12px;
		padding-bottom: 50px;
		margin-top: 8px;
		/* text-align: center; */
	}

	.ljsj {
		position: relative;
		width: 165px;
		height: 40px;
		line-height: 40px;
		border-radius: 20px;
		background-color: var(--color-theme1);
		margin: auto;
		margin-top: 30px;
		color: #FFFFFF;
		font-size: 14px;
		text-align: center;
	}

	.xczs {
		margin: auto;
		color: #999999;
		font-size: 12px;
		text-align: center;
		margin-top: 15px;
	}
</style>