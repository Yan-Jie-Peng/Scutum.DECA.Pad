<template>
	<view class="out-index">
		<!-- <headerWindow></headerWindow> -->
		<!-- <loginElectron v-if="$store.state.IsIpcRenderer"></loginElectron> -->
		<loginApp ref="loginApp"></loginApp>
		<version ref="version" ></version>
		
	</view>
</template>

<script>
	import loginApp from "./components/app/login.vue"
	import loginElectron from "./components/electron/login.vue"
	
	import version from "@/components/version.vue"
	import Vue from 'vue'
	export default {
		data() {
			return {
			
			};
		},
		computed: {
			i18n() {
				return this.$t('Service')
			}
		},
		components: {
			version,
			loginApp,
			loginElectron
		},
		onShow() {

		},
		onHide() {
			// // #ifdef APP-PLUS
			// plus.navigator.setStatusBarBackground("#ffffff") //设置顶部状态栏颜色
			// // #endif
		},
		onLoad(option) {
			// #ifdef APP-PLUS
			// plus.screen.lockOrientation('portrait-primary'); //锁死屏幕方向为竖屏
			plus.navigator.setStatusBarBackground("#F6F6F8") //设置顶部状态栏颜色
			// #endif
		},
		mounted() {
			// this.$refs.version.getVersion()
			uni.setStorageSync('policy', true)
			this.$store.commit("getSysInfo") //同意授权之后才获取设备信息
			
		},
		methods: {
		}
	};
</script>

<style scoped>
</style>