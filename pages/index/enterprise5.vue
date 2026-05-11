<template>
	<view  class="enterpris-out">
		<view class="scroll-out">
		<view class="enterpris-container enterpris-container1" style="margin-top:16px;">
			<view class="enterpris-items">
				<view class="enterpris-items-text" style="text-align: center;">{{text}}</view>
			</view>
		</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				text:""
			}
		},

		mounted() {},
		methods: {
			
			onLoad(option) {
				if(option.type==1){
					this.text="未创建公司"
				}
				if(option.type==2){
					this.text="未创建工厂"
				}
			}
		}
	}
</script>

<style scoped>
	@import '@/common/css/enterPrise.css';
	.title1{
		text-align: center;
		padding-top: 100px;
	}
</style>