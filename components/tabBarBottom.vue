<!-- 底部tab -->
<template>
	<view class="tabBar"  v-if="NavigationListIn.length>0">
		<view :class="hiddenSplit?'tabBar_out hiddenSplit':'tabBar_out'">
			<view :class="index==0?'tabBar_item tabBar_item_first':'tabBar_item'" :style="{width:bar_item_width}" v-for="(item,index) in NavigationListIn"
			 @click="clickItem(item)" :key="index">
				<i :class="item.iconfont"></i>
				<view class='tabBar_item_text'>{{item.name}}</view>
			</view>
		</view>
		<view class="moreContainer" :style="{width:moreWidth,height:moreHeight,bottom:$store.state.safeAreaInsets_bottom+51+'px'}">
			<view class="more_item" v-for="(item,index) in moreList" :key="index" @click="clickItem(item)">{{item.name}}</view>
		</view>

	</view>
</template>

<script>
	export default {
		data() {
			return {
				maxNum: 6, //底部最多显示的个数
				bar_item_width: "0%",
				NavigationListIn: [],
				moreList: [],
				moreWidth: 0,
				moreHeight: 0,
				moreHeightAll: 0,
			}
		},

		//NavigationList格式{name:"",icon:"",type:"",path:""}  type有两种情况：1、type:"action" ,type如果是action(此时不需要传path)，则不跳转路由，而是抛出一个事件barClick给父组件用于点击事件操作,barClick传的参数就是当前bar的信息 2、type不传，则需要传path:路由地址,点击按钮则跳转到path的地址。
		//hiddenSplit为true则隐藏中间的分隔线,不传的话默认有分隔线
		props: ["NavigationList", "hiddenSplit"],
		watch: {
			NavigationList: {
				handler(newv) {
					this.NavigationListIn = JSON.parse(JSON.stringify(newv))
					this.initiate()
				},
				deep: true
			}

		},
		mounted() {
			let allWidth = this.$store.state.screenWidth
			if (allWidth < 600) {
				this.maxNum = 6
			} else if (allWidth >= 600) {
				this.maxNum = 9
			}
			this.NavigationListIn = JSON.parse(JSON.stringify(this.NavigationList))
			this.initiate()
		},
		methods: {
			initiate() {
				if (this.NavigationListIn.length > 0 && this.NavigationListIn.length <= this.maxNum) {
					let num = 100 / this.NavigationListIn.length
					this.bar_item_width = num + "%"
					this.NavigationListIn.forEach(item => {
						this.$set(item, 'iconfont', "iconfont " + item.icon)
					})
				} else if (this.NavigationListIn.length > this.maxNum) {
					let obj = {
						name: '更多',
						icon: 'ims-icon-tubiao-',
						type: 'action'
					}
					let newArr1 = this.NavigationListIn.slice(0, this.maxNum - 1)
					let newArr2 = this.NavigationListIn.slice(this.maxNum - 1, this.NavigationListIn.length)
					newArr1.push(obj)
					this.NavigationListIn = newArr1
					this.moreList = newArr2
					let num = 100 / this.maxNum
					this.bar_item_width = num + "%"
					this.moreWidth = (this.$store.state.screenWidth) * num / 100 + "px"
					this.moreHeightAll = newArr2.length * 40 + "px"
					this.NavigationListIn.forEach(item => {
						this.$set(item, 'iconfont', "iconfont " + item.icon)
					})
				}
				this.$forceUpdate()
			},
			// 点击事件
			clickItem(item) {
				if (item.type == "action") { //点击不跳转路由地址，而是抛出事件给父组件进行事件操作
					if (item.name == "更多") {
						this.moreHeight = this.moreHeight == 0 ? this.moreHeightAll : 0
					} else {
						this.$emit('barClick', item)
						this.moreHeight = 0
					}
				} else if (item.type == "scan") {
					this.$emit("scan", item)
				} else { //点击跳转新的路由地址
					if (item.loginCloud&&!uni.getStorageSync("CloudUserId")) { //验证需要登录了cloud才能操作点击
						this.$refs.loginPop.show()
					} else {
						this.moreHeight = 0
						uni.navigateTo({
							url: item.path
						});
					}


				}
			}
		}
	}
</script>

<style scoped>
	.tabBar {
		position: fixed;
		width: 100%;
		height: 50px;
		left: 0;
		bottom: 0;
		border-top: 1px solid #cccccc;
		background-color: #ffffff;
		z-index: 1;
		/* 苹果手机距离底部的安全距离 */
		 padding-bottom:env(safe-area-inset-bottom);
	}

	.tabBar_out {
		position: relative;
		width: 100%;
		height: 100%;
		/* 	display: flex;
		align-items: center;
		justify-content: space-evenly; */

	}

	.tabBar_item {
		position: relative;
		float: left;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		padding: 10px 0;
		box-sizing: border-box;
	}

	.tabBar_item .iconfont {
		width: 100%;
		text-align: center;
		font-size: 22px;
		line-height: 24px;
		color: #3a3a3a;
	}

	.tabBar_item .tabBar_item_text {
		width: 100%;
		text-align: center;
		font-size: 12px;
		line-height: 12px;
		white-space: nowrap;
		color: #3a3a3a;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.tabBar_item:before {
		position: absolute;
		width: 1px;
		height: 50px;
		content: '';
		background-color: #cccccc;
		left: 0;
		top: 0;
	}

	.tabBar_item_first:before,
	.hiddenSplit .tabBar_item:before {
		display: none;
	}

	.deliver_line {
		position: relative;
		width: 1px;
		height: 50px;
		background-color: #cccccc;
	}

	.moreContainer {
		position: absolute;
		right: 0;
		border-left: 1px solid #cccccc;
		background-color: #FFFFFF;
		border-top-left-radius: 2px;
		transition: all ease-out 0.2s;
		overflow: hidden;
		box-sizing: border-box;
	}

	.more_item {
		height: 40px;
		text-align: center;
		line-height: 40px;
		border-top: 1px solid #cccccc;
		font-size: 12px;
	}

	.more_item:last-child {}
	
</style>
