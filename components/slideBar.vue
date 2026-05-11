<template>
	<view class="slide-bar-container">
		<view class="slide-bar-out" :style="{'background-color':backColor,'width':backWidth+'px'}">
			<view class="slide-in" :style="{'background-color':inColor,'left':left+'%','width':width+'%'}"></view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {}
		},
		props: {
			backWidth: {//默认背景条宽度
				default: "40"
			},
			backColor: {//默认背景条颜色
				default: "#dcdcdc"
			},
			inColor: {//默认滑动块颜色
				default: "var(--color-tab-choosed)"
			},
			left: {//滑动块左边距，百分比数值，由父组件传入
				default: 0
			},
			width: {//滑动块宽度，百分比数值，由父组件传入
				default: 0
			},
		}
	}
</script>

<style scoped>
	.slide-bar-container {
		position: absolute;
		bottom: 5px;
		left: 0;
		width: 100%;
		height: 4px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.slide-bar-out {
		position: relative;
		height: 100%;
		border-radius: 12px;
		overflow: hidden;
	}

	.slide-in {
		position: absolute;
		height: 100%;
		max-width: 100%;
		border-radius: 12px;
		top: 0;
	}
</style>