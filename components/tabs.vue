<template>
	<view class="tabs-out">
		<view :class="currentTabsIndexIn==index?'tabs-item tabs-item-current':'tabs-item'" v-for="(item,index) in tabListIn"
		 :key="index" @click="setCurrent(index)">{{item}}</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				tabListIn: [],
				currentTabsIndexIn: 0
			}
		},
		props: ["tabList", "currentTabsIndex"],
		mounted() {
			this.tabListIn = this.tabList
			this.currentTabsIndexIn = this.currentTabsIndex
		},
		watch: {
			tabList: {
				handler(newName, oldName) {
					if (newName) {
						this.tabListIn = newName
					}
				},
				deep: true
			},
			currentTabsIndex: {
				handler(newName, oldName) {
					if (newName || newName == 0) {
						this.currentTabsIndexIn = newName
					}
				},
			}
		},
		methods: {
			setCurrent(index) {
				this.currentTabsIndexIn = index
				this.$emit('changeIndex',index)

			}
		}
	}
</script>

<style scoped>
	.tabs-out {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-around;
		background-color: #FFFFFF;
	}

	.tabs-item {
		position: relative;
		color: #999999;
		font-size: 13px;
		height: 40px;
		line-height: 40px;
		text-align: center;
	}

	.tabs-item-current {
		color: #333333;
		font-size: 15px;
	}

	.tabs-item-current:after {
		position: absolute;
		width: 100%;
		height: 2px;
		content: '';
		left: 0;
		bottom: 0;
		background-color: #007AFF;
	}
</style>
