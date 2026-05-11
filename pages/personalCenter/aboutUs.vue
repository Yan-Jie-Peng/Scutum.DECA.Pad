<template>
	<view class="container">
		<image src="../../common/images/company1.png" class="logo" :style="{height:imgHeight+'px'}"></image>
		<!-- <view class="version">V{{version}}</view> -->
		<view style="font-size: 16px;line-height: 30px;padding: 0 30px;">
			Scutum <text style="font-size:10px;display: inline-block;transform: translateY(-6px);">TM</text>：数腾端云一体解决方案
		</view>
		<view style="text-align: justify;text-indent: 2em;padding: 0 30px">
			数腾是一款轻量级的生产管理软件，它以“将工厂装进口袋”为设计理念，系统设计简练、功能精悍、易于使用，具有电脑、手机、平板、电视机的多端应用，可以帮助客户建立工厂的基本应用模型、管理生产过程中的核心问题、建立完善的数据采集机制、培养用户的系统使用习惯。
		</view>
		<view style="text-align: justify;text-indent: 2em;padding: 0 30px">
			数腾既可以作为企业导入完整MES系统的前置应用，也可以在企业导入MES系统后或迁移到云端时作为企业边缘侧的数据采集服务器。数腾是一款端云一体的软件，它即可以本地部署，也可以云端部署，客户可以根据自身的数据安全要求，选择将数据存储于本地，或者是云端。
		</view>
		<!-- 	<view class="yszc">
			<span  @click="toPolicy" style="margin-right: 10px;">隐私政策</span>
		</view>
		<view class="copyright">Copyright © 2021 fdware Inc. <br>All Rights Reserved</view> -->
	</view>
</template>

<script>
	export default {
		data() {
			return {
				version: "",
				imgHeight: ""
			}
		},
		onReady() {
			uni.setNavigationBarTitle({
				title: this.$t('Bar.AboutScutum_Title')
			})
		},
		mounted() {
			let doc = this
			this.version = this.$store.state.version
			uni.getSystemInfo({
				success: function(res) {
					let screenWidth = res.screenWidth
					let height = screenWidth / 1920 * 935
					doc.imgHeight = height
				},
			})
		},
		methods: {
			toPolicy() {
				uni.navigateTo({
					url: "/pages/index/privacyPolicy"
				});
			},
			//版本更新
			toVersion() {
				// 获取客户端应用版本号/
				//#ifdef APP-PLUS  
				plus.runtime.getProperty(plus.runtime.appid, (wgtinfo) => {
					console.log(JSON.stringify(wgtinfo)); //客户端详情数据
					console.log(wgtinfo.version); //应用版本号
				})
				// 跳转应用市场 前提 已在应用市场上架/
				if (plus.os.name == "Android") {
					let appurl = "market://details?id=自己打包用的包名"; //这个是通用应用市场，如果想指定某个应用商店，需要单独查这个应用商店的包名或scheme及参数
					plus.runtime.openURL(appurl);
				} else {
					plus.runtime.launchApplication({
						action: `https://itunes.apple.com/cn/app/xxx-xxx-xx-xx/idxxxxxxxxxx?mt=8`
						//地址：action: `itms-apps://itunes.apple.com/cn/app/id${appleId}?mt=8`
						//地址：https://apps.apple.com/cn/app/%E6%9C%9B%E6%B5%B7%E4%BA%BA/id1514736394
					}, function(e) {
						console.log('Open system default browser failed: ' + e.message);
					});

				}
				//#endif  
			}
		}
	}
</script>

<style scoped>
	.container {
		padding: 0 0 30px 0;
		font-size: 14px;
		line-height: 25px;
		box-sizing: border-box;
	}

	.logo {
		position: relative;
		display: block;
		width: 100%;
		/* height: 150px; */
		margin: auto;
		margin-bottom: 20px
	}

	.version {
		text-align: center;
		font-size: 16px;
		margin-bottom: 40px;
		margin-top: 5px;
	}

	.yszc {
		position: absolute;
		width: 130px;
		margin: auto;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 12px;
		color: #007AFF;
		bottom: 65px;
	}

	.copyright {
		position: fixed;
		left: 0;
		bottom: 20px;
		font-size: 10px;
		color: #ababab;
		width: 100%;
		text-align: center;
	}
</style>