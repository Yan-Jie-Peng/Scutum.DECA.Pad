<template>
	<view>
		<web-view src="../../static/privacyPolicy.html"></web-view>
	</view>
</template>

<script>
	export default {
		onReady() {
			uni.setNavigationBarTitle({
				title: this.$t('Bar.PrivacyPolicy_Title')
			})
		},
	}
</script>