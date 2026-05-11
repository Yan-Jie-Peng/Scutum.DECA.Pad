<template>
	<view style="position: relative;width: 100%;min-height:50px ;display: flex;align-items: center;
	justify-content: center;flex-wrap:wrap">
		<image mode="aspectFit" :src="noDataImg" style="width: 80px;height: 80px;display: block;"></image>
		<view class="no-data-img-text">{{text?text:this.$t('Message.List_NoData')}}</view>
	</view>
</template>

<script>
	import noDataImg from "@/common/images/noData1.png"
	export default {
		data() {
			return {
				noDataImg:noDataImg
			}
		},
		props:{
			text:{
			},
			imgW: {
				default: 80
			},
			imgH: {
				default: 80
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