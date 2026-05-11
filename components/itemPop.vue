<template>
	<view class="pop-item-out" v-show="shows">
		<view class="pop-item-back" @click.stop="hidden"></view>
		<view :class="'pop-item-container pop-item-container'+uid" ref="pop-item-container" @click.stop :style="{left:popLeft+'px',top:popTop+'px'}">
			<view class="pop-item-container-in">
				<view class="pop-items" v-for="(item,index) in datas" :key="index" @click.stop="clickPop(item)">{{item}}</view>
			</view>
		</view>
	</view>

</template>


<script>
	export default {
		data() {
			return {
				shows: false,
				popLeft: 0,
				popTop: 0,
				systemInfo: {},
				uid:""
			}
		},
		props: {
			datas: {
				type: Array,
				default: []
			},
			divClient: { //点击的那个元素的位置信息
				type: Object,
				default: {}
			},
			showType: { //显示的位置
				default: 'left-bottom' //默认显示在左下
			}
		},
		mounted() {
			this.uid=this.guid()
		},
		methods: {
			show() {
				this.shows = true
					this.$nextTick(async () => {
						const systemInfo = await uni.getSystemInfoSync()
						uni.createSelectorQuery().select(".pop-item-container"+this.uid).boundingClientRect(data => {
							if (this.showType == "left-bottom") { //显示在 左下
								this.popLeft = this.divClient.left - data.width - 6 < 5 ? 5 : this.divClient.left - data.width - 6
								this.popTop = this.divClient.top + this.divClient.height < systemInfo.windowHeight - data.height ? this.divClient.top + this.divClient.height : systemInfo.windowHeight - data.height
							} else if (this.showType == "right-bottom") { //显示在 右下
								this.popLeft = this.divClient.left + this.divClient.width + 6 < systemInfo.screenWidth - data.width - 5 ? this.divClient.left + this.divClient.width + 6 : systemInfo.screenWidth - data.width - 5
								this.popTop = this.divClient.top + this.divClient.height < systemInfo.windowHeight - data.height ? this.divClient.top + this.divClient.height : systemInfo.windowHeight - data.height
							} else if (this.showType == "left-top") { //显示在 左上
								this.popLeft = this.divClient.left - data.width - 6 < 5 ? 5 : this.divClient.left - data.width - 6
								this.popTop = this.divClient.top - data.height - 6 < 5 ? 5 : this.divClient.top - data.height - 6
							} else if (this.showType == "right-top") { //显示在 右上
								this.popLeft = this.divClient.left + this.divClient.width + 6 < systemInfo.screenWidth - data.width - 5 ? this.divClient.left + this.divClient.width + 6 : systemInfo.screenWidth - data.width - 5
								this.popTop = this.divClient.top - data.height - 6 < 5 ? 5 : this.divClient.top - data.height - 6
							} else if (this.showType == "top") { //显示在正上方
								this.popLeft = this.divClient.left + ((this.divClient.width - data.width) / 2) < systemInfo.screenWidth - data.width - 5 ? this.divClient.left + ((this.divClient.width - data.width) / 2) : systemInfo.screenWidth - data.width - 5
								this.popTop = this.divClient.top - data.height - 6 < 5 ? 5 : this.divClient.top - data.height - 6
							} else if (this.showType == "bottom") { //显示在正下方
								this.popLeft = this.divClient.left + ((this.divClient.width - data.width) / 2) < systemInfo.screenWidth - data.width - 5 ? this.divClient.left + ((this.divClient.width - data.width) / 2) : systemInfo.screenWidth - data.width - 5
								this.popTop = this.divClient.top + this.divClient.height + 6 < systemInfo.windowHeight - data.height ? this.divClient.top + this.divClient.height + 6 : systemInfo.windowHeight - data.height
							} else if (this.showType == "left") { //显示在左方
								this.popLeft = this.divClient.left - data.width - 6 < 5 ? 5 : this.divClient.left - data.width - 6
								this.popTop = this.divClient.top + (this.divClient.height - data.height) / 2 < 5 ? 5 : this.divClient.top + (this.divClient.height - data.height) / 2
							} else if (this.showType == "right") { //显示在右方
								let l = this.divClient.left + this.divClient.width + 6 < systemInfo.screenWidth - data.width - 5 ? this.divClient.left + this.divClient.width + 6 : systemInfo.screenWidth - data.width - 5
								this.popLeft = l >= this.divClient.left + this.divClient.width + 6 ? l : this.divClient.left - data.width - 6
								this.popTop = this.divClient.top + (this.divClient.height - data.height) / 2 < 5 ? 5 : this.divClient.top + (this.divClient.height - data.height) / 2
							}
							this.popTop = this.popTop + systemInfo.windowTop
						}).exec()
					})
			
			},
			guid() {
				return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
					var r = Math.random() * 16 | 0,
						v = c == 'x' ? r : (r & 0x3 | 0x8);
					return v.toString(16);
				});
			},
			hidden() {
				this.shows = false
				this.$forceUpdate()
			},
			changeVisible() {
				if (!this.shows) {
					this.show()
				} else {
					this.hidden()
				}
			},
			clickPop(item) {
				this.$emit("clickPop", item)
			}
		}
	}
</script>

<style scoped>
	.pop-item-out {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 10;
	}

	.pop-item-back {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
	}

	.pop-item-container {
		position: fixed;
		z-index: 10;
		background-color: #fff;
		border-radius: 4px;
	}

	.pop-item-container-in {
		position: relative;
		box-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1), -1px -1px 2px rgba(0, 0, 0, 0.1);
		padding: 6px 15px;
		min-width: 90px;
		box-sizing: border-box;
	}

	.pop-items {
		font-size: 13px;
		padding: 4px 2px;
		text-align: center;
		border-top: 1px solid rgba(0, 0, 0, 0.1);
    white-space: nowrap;
	}

	.pop-item-container-in .pop-items:nth-child(1) {
		border-top: none;
	}
</style>