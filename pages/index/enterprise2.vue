<template>
	<!-- 创建工厂 -->
	<view class="enterpris-out" style="position: absolute;">
		<view class="scroll-out" style="top:0">
			<view class="enterpris-container">
				<view class="title">企业信息</view>
				<image class="logo-img" mode="heightFix" :src="EnterpriseInfo.OwnerLogo"
					v-if="EnterpriseInfo.OwnerLogo"></image>
				<view class="enterpris-text" style="margin-top: 10px;">全称：{{EnterpriseInfo.EnterpriseName}}</view>
				<view class="enterpris-text">简称：{{EnterpriseInfo.EnterpriseShortName}}</view>
				<view class="enterpris-text">标语：{{EnterpriseInfo.EnterpriseSlogan}}</view>
			</view>
			<!-- 创建工厂之前已经有工厂了 -->
			<view class="enterpris-container" style="margin-top:10px;" v-if="siteList.length>0">
				<view class="title">工厂信息</view>
				<view class="enterpris-items" v-for="(item,index) in siteList" :key="index" @click="toHome(item)">
					<view class="enterpris-items-text">{{item.SiteName}}</view>
					<i class="hp-icon-jiantou hp-iconfont"></i>
				</view>
			</view>
			<view class=" enterpris-container enterpris-container1">
				<view class="title">创建工厂</view>
				<view style="font-size: 14px;color:grey;margin:10px 0 10px 0;display: flex;">
					<checkbox-group @change="checkboxChange">
						<checkbox class="checkbox-" :checked="checkBool" value="1"></checkbox>
					</checkbox-group>
					是否根据企业信息自动创建工厂信息
				</view>
				<view class="input-container">
					<view style="width: 70px;display: flex;align-items: center;">
						<view class="red" style="line-height: 44px;">*</view>
						<view style="font-size: 14px;margin-left: 2px;">编码：</view>
					</view>
					<xsInput :value="formData.SiteCode" :disabled="checkBool" name="" labelWidth="0px"
						placeholder="请输入工厂编码" type="input" @changeValue="(newv)=>{changeValue1(newv,'SiteCode')}">
					</xsInput>
				
				</view>
				<view class="input-container">
					<view style="width: 70px;display: flex;align-items: center;">
						<view class="red" style="line-height: 44px;">*</view>
						<view style="font-size: 14px;margin-left: 2px;">名称：</view>
					</view>
					<xsInput :value="formData.SiteName" :disabled="checkBool" name="" labelWidth="0px"
						placeholder="请输入工厂名称" type="input" @changeValue="(newv)=>{changeValue1(newv,'SiteName')}">
					</xsInput>
					
				</view>
				<view class="input-container" style="padding: 6px 0;">
					<text style="display: inline-block;width: 50px;text-align: right;padding-right: 12px;font-weight: bold;box-sizing: border-box;font-size: 14px;">位置</text>
					<uni-tooltip content="软件通过位置信息获取天气情况" placement="left" >
					 <i class="scutum-guzhangzhuangtai scutumfont" style="color: #f6d609;font-size: 17px;padding-left: 20px;"></i>
					</uni-tooltip>
					<text style="position: absolute;right: 0;font-size: 14px;" @click="getLocation">刷新</text>
				</view>
				<view class="input-container">
					<view style="width: 70px;display: flex;align-items: center;">
						<view style="font-size: 14px;margin-left: 2px;">经度：</view>
					</view>
					<xsInput :value="formData.Longitude" name="" labelWidth="0px" placeholder="请输入经度" type="input"
						@changeValue="(newv)=>{changeValue1(newv,'Longitude')}"></xsInput>
				
				</view>
				<view class="input-container">
					<view style="width: 70px;display: flex;align-items: center;">
						<view style="font-size: 14px;margin-left: 2px;">纬度：</view>
					</view>
					<xsInput :value="formData.Latitude" name="" labelWidth="0px" placeholder="请输入纬度" type="input"
						@changeValue="(newv)=>{changeValue1(newv,'Latitude')}"></xsInput>
					
				</view>
				<!-- <view class="input-container" >
					<view @click="getLocation" style="display: flex;justify-content: center;align-items: center;font-size: 14px;margin:10px auto 6px auto;color:#333">
						<i class="scutum-dingwei scutumfont" style="margin-right: 4px;"></i>
						<text>重新获取定位</text>
					</view>
				</view> -->
			</view>
		</view>
		<button @click="next" :class="formData.name||formData.shortName?'mybutton ':'mybutton'"
			:style="{bottom:$store.state.safeAreaInsets_bottom+20+'px'}">下一步</button>

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				type: "",
				message: "",
				checkBool: true,
				// logoImg: require("../../common/images/zhusuyun.png"), //zhusuyun logoWhite
				formData: {
					SiteCode: "",
					SiteName: "",
					Longitude: "",
					Latitude: ""
				},
				EnterpriseInfo: {},
				siteList: [],
				loadingSubmit: false
			}
		},
		onLoad(option) {},
		mounted() {
			this.getEnterprise()
			this.getSite()
			this.getLocation()
		},
		methods: {
			//获取公司
			getEnterprise() {
				this.$http.get("/Api/FactoryModel/GetEnterprise").then(res => {
					if (this.$isApiSuccess(res)) {
						let result = this.$getApiData(res)
						let OwnerLogo = result.EnterpriseLogo ? this.$getPathByServerPath(result.EnterpriseLogo) :
							""
						result.OwnerLogo = OwnerLogo
						this.EnterpriseInfo = result
						this.formData.EnterpriseId = result.EnterpriseId
						this.formData.SiteCode = this.EnterpriseInfo.EnterpriseCode
						this.formData.SiteName = this.EnterpriseInfo.EnterpriseName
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
				// 	FieldName: 'EnterpriseId',
				// 	FieldValues: [EnterpriseId],
				// 	Operator: 'equals'
				// });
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
						this.formData.Longitude = longitude
						this.formData.Latitude = latitude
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
			changeValue1(newv, value) {
				this.$set(this.formData, value, newv)
			},
			checkboxChange(e) {
				if (e.detail.value.length > 0) {
					this.checkBool = true
					this.formData.SiteCode = this.EnterpriseInfo.EnterpriseCode
					this.formData.SiteName = this.EnterpriseInfo.EnterpriseName
				} else {
					this.checkBool = false
				}
			},

			next() {
				if (!this.formData.SiteName || !this.formData.SiteCode) {
					this.type = "warn";
					this.message = "请填写工厂编码和名称";
					this.$refs.popup.open()
					return;
				}
				let doc = this
				uni.showLoading({
					mask: true
				})
				if (this.loadingSubmit) {
					return
				}
				this.loadingSubmit = true
				let formData=JSON.parse(JSON.stringify(this.formData))
				formData.Longitude=formData.Longitude?formData.Longitude:0
				formData.Latitude=formData.Latitude?formData.Latitude:0
				this.$http.post("/Api/FactoryModel/CreateSite", JSON.stringify(formData)).then(res => {
					uni.hideLoading()
					if (this.$isApiSuccess(res)) {
						this.loadingSubmit = false
						this.formData.SiteId = this.$getApiData(res)
						uni.$emit("refreshSite")
						uni.redirectTo({
							url: "/pages/index/enterprise3"
						})
						// this.createArea()
					} else {
						this.loadingSubmit = false
						this.type = "error";
						this.message = this.$errorMsg(this.$getApiBody(res))
						this.$refs.popup.open()
					}
				})

			},
			createArea() {
				let obj = {
					AreaCode: "ProductArea",
					AreaName: "生产区域",
					SiteId: this.formData.SiteId
				}
				this.$http.post("/api/FactoryModel/CreateArea", JSON.stringify(obj)).then(res => {
					uni.hideLoading()
					if (this.$isApiSuccess(res)) {
						uni.redirectTo({
							url: "/pages/index/enterprise3"
						})
					} else {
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

	uni-page-head .uni-page-head {
		z-index: 0;
	}
	>>>.uni-tooltip-popup{
		white-space: nowrap;
	}
</style>