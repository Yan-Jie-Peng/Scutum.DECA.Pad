<template>
	<view>
		<web-view src="../../static/agreement.html"></web-view>
	</view>

</template>

<script>
	export default {
		onReady() {
			uni.setNavigationBarTitle({
				title: this.$t('Bar.UserAggrement_Title')
			})
		},
	}
</script>