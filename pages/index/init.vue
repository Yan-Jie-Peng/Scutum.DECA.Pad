<template>
	<view class="container">
	</view>
</template>

<script>
	let timer0;
	export default {
		data() {
			return {};
		},
		async onLoad() {
			// #ifdef APP-PLUS
			// plus.screen.lockOrientation('portrait-primary'); //锁死屏幕方向为竖屏
			// #endif
			await this.$onLaunched //手机同意连接网络再调接口
			let self = this

			const userName = uni.getStorageSync('userNameRE');
			const userPsw = uni.getStorageSync('userPwdRE');
			uni.setStorageSync('policy', true) //暂时不用自己写的提示，用uni-app自带的提示
			if (!uni.getStorageSync('ConfigHttpIP') || !userName || !userPsw) {
				uni.redirectTo({
					url: '/pages/index/index'
				})
			} else if (userName && userPsw) {
				uni.redirectTo({
					url: '/pages/index/tabPage?first=true'
				})
			} else {
				uni.redirectTo({
					url: '/pages/index/index'
				})
			}
		},
		mounted() {},
		methods: {}
	};
</script>

<style scoped>
	.container {
		background-color: #FFFFFF;
		width: 100%;
		height: 100vh;
	}

	.slogan {
		position: absolute;
		top: 40%;
		left: 50%;
		-webkit-transform: translate(-50%, -50%);
		-moz-transform: translate(-50%, -50%);
		-ms-transform: translate(-50%, -50%);
		-o-transform: translate(-50%, -50%);
		transform: translate(-50%, -50%);
	}

	.logoview {
		position: absolute;
		bottom: 83rpx;
		left: 50%;
		-webkit-transform: translate(-50%, -50%);
		-moz-transform: translate(-50%, -50%);
		-ms-transform: translate(-50%, -50%);
		-o-transform: translate(-50%, -50%);
		transform: translate(-50%, -50%);
	}

	.logo {
		width: 620rpx;
		height: 129rpx;
		background-repeat: no-repeat;
		background-position: center;
		background-size: cover;
	}

	.sloganpic {
		width: 450rpx;
		height: 173rpx;
		background-repeat: no-repeat;
		background-position: center;
		background-size: cover;
	}
</style>