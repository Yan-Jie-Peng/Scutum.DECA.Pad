<template>
	<view>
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
						{{$t('Message.Version_NO')}}{{ strVersion }}
					</view>
					<view class="version-content" v-html="HotVersionInformation"></view>
					<view class='ljsj' @click="toLinkHot">{{$t('Message.Version_UpgradeNow1')}}</view>
					<view class='xczs' @click="hot_shows=false">{{$t('Message.Version_NextTime')}}</view>
				</view>
			</view>
		</view>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message" :duration='2000'></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
import store from 'store'

let versionJson

function parseVersionCode(versionName) {
	return parseInt(String(versionName || '').replace(/\./g, ''), 10) || 0
}

function formatVersionCode(code) {
	var text = String(code || '')
	if (!text) return ''
	var result = text.charAt(0)
	for (var i = 1; i < text.length; i++) {
		result += '.' + text.charAt(i)
	}
	return result
}

export default {
	props: {
		isCheck: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			type: '',
			message: '',
			HotVersionNumber: '',
			HotVersionInformation: '',
			strVersion: '',
			hot_shows: false
		}
	},
	mounted() {
		// 设置页挂载时不做自动检查；入口页由调用方触发 getVersion
		if (this.isCheck) return
		if (!store.state.versionUrl) {
			const base = uni.getStorageSync('ConfigHttpIP')
			if (base) {
				this.$store.commit('setHotUpdateUrls', base)
			}
		}
		if (store.state.versionUrl) {
			this.getVersion(false)
		}
	},
	methods: {
		/** 手动检查（我的 / 头像菜单） */
		check() {
			this.getVersion(true)
		},
		/**
		 * 检查热更新
		 * @param {Boolean} isCheck 手动检查：无更新时 toast；自动检查：仅 firstLoadVersion 时弹窗
		 */
		latestVersionTip(version) {
			const ver = version ? String(version) : ''
			return this.$t('Notice.Version_Latest') + (ver ? ' ' + ver : '')
		},
		getVersion(isCheck) {
			const manual = !!isCheck
			// #ifndef APP-PLUS
			if (manual) {
				const sys = uni.getSystemInfoSync() || {}
				uni.showToast({
					title: this.latestVersionTip(sys.appWgtVersion || sys.appVersion),
					duration: 2000,
					icon: 'none'
				})
			}
			return Promise.resolve()
			// #endif
			// #ifdef APP-PLUS
			if (!manual && !this.$store.state.firstLoadVersion) {
				return Promise.resolve()
			}
			if (!this.$store.state.versionUrl) {
				const base = uni.getStorageSync('ConfigHttpIP')
				if (base) {
					this.$store.commit('setHotUpdateUrls', base)
				}
			}
			if (!this.$store.state.versionUrl) {
				if (manual) {
					uni.showToast({
						title: this.$t('Notice.Version_NoInfo'),
						duration: 2000,
						icon: 'none'
					})
				}
				return Promise.resolve()
			}
			return this.fetchVersionJson().then((result) => {
				if (!result) {
					if (manual) {
						uni.showToast({
							title: this.$t('Notice.Version_NoInfo'),
							duration: 2000,
							icon: 'none'
						})
					}
					return
				}
				versionJson = result
				this.applyVersionJson(result)
				return new Promise((resolve) => {
					plus.runtime.getProperty(plus.runtime.appid, (wgtinfo) => {
						const currentVersion = parseVersionCode(wgtinfo.version)
						if (this.shouldHotUpdate(currentVersion, result)) {
							if (manual || this.$store.state.firstLoadVersion) {
								this.$store.commit('resetVersionLoad', false)
								this.hot_shows = true
							}
						} else if (manual) {
							uni.showToast({
								title: this.latestVersionTip(wgtinfo.version),
								duration: 2000,
								icon: 'none'
							})
						} else {
							this.$store.commit('resetVersionLoad', false)
						}
						resolve()
					})
				})
			}).catch(() => {
				if (manual) {
					uni.showToast({
						title: this.$t('Notice.Version_NoInfo'),
						duration: 2000,
						icon: 'none'
					})
				}
			})
			// #endif
		},
		fetchVersionJson() {
			return new Promise((resolve, reject) => {
				uni.request({
					url: this.$store.state.versionUrl + '?t_=' + Date.now(),
					method: 'GET',
					success: (res) => {
						const data = res && res.data
						if (data && typeof data === 'object') {
							resolve(data)
						} else {
							resolve(null)
						}
					},
					fail: () => reject()
				})
			})
		},
		applyVersionJson(result) {
			this.HotVersionNumber = result.HotVersionNumber
			this.HotVersionInformation = result.HotVersionInformation || ''
			this.strVersion = formatVersionCode(result.HotVersionNumber)
		},
		shouldHotUpdate(currentVersion, result) {
			if (!result || !result.HotVersionNumber) return false
			if (result.IsAndroidPublish === false) return false
			return currentVersion < parseInt(result.HotVersionNumber, 10)
		},
		downloadWgt() {
			// #ifdef APP-PLUS
			var that = this
			var wgtUrl = this.$store.state.WgtUrl
			if (!wgtUrl) {
				plus.nativeUI.alert(this.$t('Notice.Version_Wgt'))
				this.hot_shows = false
				return
			}
			plus.nativeUI.showWaiting(this.$t('Notice.Version_Loading'))
			plus.downloader.createDownload(wgtUrl, {
				filename: '_doc/update/'
			}, function (d, status) {
				if (status == 200) {
					that.installWgt(d.filename)
				} else {
					plus.nativeUI.alert(that.$t('Notice.Version_Wgt'))
				}
				plus.nativeUI.closeWaiting()
			}).start()
			// #endif
		},
		installWgt(path) {
			// #ifdef APP-PLUS
			var doc = this
			plus.nativeUI.showWaiting(doc.$t('Notice.Version_Install'))
			plus.runtime.install(path, {}, function () {
				plus.nativeUI.closeWaiting()
				plus.nativeUI.alert(doc.$t('Notice.Version_Updated'), function () {
					plus.runtime.restart()
				})
			}, function (e) {
				plus.nativeUI.closeWaiting()
				plus.nativeUI.alert(doc.$t('Notice.Version_InstallFail') + '[' + e.code + ']：' + e.message)
			})
			// #endif
		},
		toLinkHot() {
			// #ifdef APP-PLUS
			this.downloadWgt()
			// #endif
		},
		clickContainer() { }
	}
}
</script>

<style scoped>
	.loginPopOut {
		position: fixed;
		top: 0;
		left: 0;
		width: 100vw;
		height: 100vh;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 99999;
	}

	.container {
		position: relative;
		padding-bottom: 20px;
		width: 282px;
		height: auto;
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
	}

	.version1 {
		position: absolute;
		width: 282px;
		height: 182px;
		top: -70%;
	}

	.version-content {
		padding: 0 30px;
		color: #333333;
		font-size: 12px;
		padding-bottom: 50px;
		margin-top: 8px;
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
