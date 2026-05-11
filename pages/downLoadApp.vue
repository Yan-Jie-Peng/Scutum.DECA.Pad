<template>
	<view>
		<mi-loading ref="Loading" :title="loadingText" :hasMask="true"></mi-loading>
	</view>
</template>

<script>
	import miLoading from "../js_sdk/mi-loading/mi-loading.vue"

	export default {
		data() {
			return {
				loadingText: "",
				vendor: "",
			}
		},
		components: {
			miLoading,
		},

		onReady() {
			uni.setNavigationBarTitle({
				title: this.$t('Bar.DownLoadApp_Title')
			})
		},
		mounted() {
			let doc = this
			// #ifdef H5
			uni.getSystemInfo({
				success: function(res) {
					if (res.model.indexOf('iPhone') > -1) { //>-1
						window.location.href =doc.$store.state.iosURL 
					} else {
						 var ua = window.navigator.userAgent.toLowerCase();
						    if (ua.match(/MicroMessenger/i) == 'micromessenger') {//在微信浏览器
						       uni.showModal({
						       	title: '提示',
						       	content: '请点击右上角选择在浏览器打开网页下载安卓安装包',
						       	success: function(res) {
						       		if (res.confirm) {
						       			console.log('用户点击确定');
						       		} else if (res.cancel) {
						       			console.log('用户点击取消');
						       		}
						       	}
						       });
							    window.location.href = doc.$store.state.andriodURL 
						    } else {
						      window.location.href = doc.$store.state.andriodURL // 普通浏览器中打开
						    }
						

						// doc.$refs.Loading.show()
						// doc.loadingText = "正在下载安装包文件...";
					}
				}
			})
			// #endif

		}
	}
</script>

<style scoped>


</style>