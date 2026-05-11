<template>
	<view style="position: relative;width: 100%;min-height:50px ;display: flex;align-items: center;
	justify-content: center;flex-wrap:wrap">
		<image mode="aspectFit" :src="noDataImg" style="width: 50px;height: 50px;display: block;opacity: 0.6;"></image>
	</view>
</template>

<script>
	import noDataImg from "@/common/images/noData.png"
	export default {
		data() {
			return {
				noDataImg:noDataImg
			}
		},
		props:{
			imgW: {
				default: 50
			},
			imgH: {
				default: 50
			},
		}
	}
</script>

<style scoped>
	.no-data-img-text{
		font-size:12px;
		color:#666;
		text-align:center;
		width: 100%;
	}
</style>