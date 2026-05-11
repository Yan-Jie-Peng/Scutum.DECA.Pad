<template>
	<view class="s-p-b-container" :topstatus="topStatus?1:0" v-if="shows"   @touchmove.prevent @click.stop>
		<view class="s-p-b-back" @click.stop="shows=false"></view>
		<view class="s-p-b-content" :style="{width:width+'px'}">
			<view class="s-p-b-header">
				<i class="scutum-fanhui1 scutumfont" @click.stop="backTo"></i>
				<view class="title">{{title}}</view>

			</view>
			<view class="center-content">
				<slot></slot>
			</view>

		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				shows: false
			}
		},
		props: {
			topStatus: { //父组件的顶部是否减去了状态栏status-bar的高度
				default: false
			},
			width: {
				type: [Number],
				default: 302
			},
			title: {
				default: ""
			}
		},
		methods: {
			show() {
				this.shows = true
			},
			hidden() {
				this.shows = false
			},
			backTo() {
				this.$emit("backTo")
			}
		}
	}
</script>

<style scoped>
	.s-p-b-container {
		position: fixed;
		box-sizing: border-box;
		width: 100%;
		bottom: env(safe-area-inset-bottom);
		/* top: calc(var(--window-top) + var(--status-bar-height) ); */
		top: 0;
		left: 0;
		background-color: rgba(255, 255, 255, 0.6);
		z-index: 998;
		padding-top: 10px;
	}

	.s-p-b-container[topstatus=1] {
		top: var(--status-bar-height));
	}

	.s-p-b-container[topstatus=0] {
		top: 0;
	}

	.s-p-b-back {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
	}

	.s-p-b-content {
		position: absolute;
		height: 100%;
		right: 0;
		bottom: 0;
		background-color: #fff;
		box-shadow: -1px 1px 2px rgba(0, 0, 0, 0.1);
	}

	.s-p-b-header {
		position: relative;
		width: 100%;
		height: 50px;
		display: flex;
		justify-content: left;
		padding-left: 50px;
		box-sizing: border-box;
		padding-top: 5px;
	}

	.scutum-fanhui1 {
		position: absolute;
		left: 20px;
		height: 50px;
		line-height: 50px;
	}

	.title {
		font-size: 16px;
		line-height: 50px;
		font-weight: bold;
	}

	.center-content {
		position: absolute;
		top: 65px;
		bottom: 80px;
		left: 0;
		right: 0;
	}
	>>>.content-container{
		margin-top: 0;
	}
>>>.item-container,>>>.item-content{
	background-color: #ededed !important;
}
>>>.item-content{
	padding:  0 !important;
}
	>>>.swipe-item-class {
		/* border: 1px solid var(--border-color2) !important; */
		width: calc(100% - 50px) !important;
		border-radius: 4px !important;
	}

	>>>.swipe-item-class .item-text {
		line-height: 44px !important;
		font-size: 13px !important;
		display: block !important;
	}

	>>>.pop-add-icon {
		position: relative;
		bottom: 0;
		background-color: var(--color-theme1);
		line-height: 40px;
		margin: auto;
		margin-top: 10px;
		text-align: center;
		color: #fff;
		width: calc(100% - 50px) !important;
		border-radius: 4px;
		border: none;
		font-size: 26px;
	}

	>>>.action-items .scutumfont {
		font-size: 12px !important;
	}

	>>>.action-items-text {
		font-size: 12px !important;
	}
</style>