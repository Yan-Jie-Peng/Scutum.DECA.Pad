<template>
	<view :class="showScan?'search-container-scan search-container':'search-container'">
		<view class="search-in-placeholder" v-show="show_placeholder" @click="showInput">
			<i class="iconfont ims-icon-sousuo" style="font-size: 18px;color: #cecece;line-height: 35px;"></i>
			<view class="sou-suo">{{placeholder}}</view>
		</view>
		<view v-show="!show_placeholder" :class="showScan?'search-in-input-scan search-in-input':'search-in-input'">

			<input type="text" confirm-type="search" class="input-" :focus="!show_placeholder" @confirm="inputConfirm"
				v-model="input_value" @input="inputChnage"/>
			<i class="iconfont ims-icon-shanchu" v-show="input_value!=''" @click="clear"></i>
		</view>
		<view class="scan_out" @click.stop="scan" v-if="showScan">
			<i class="m-iconfont m-icon-saoma"></i>
		</view>
	</view>

</template>

<script>
	export default {
		data() {
			return {
				show_placeholder: true,
				input_value: ""
			}
		},
		props: ["placeholder", "showScan", 'value'], //搜索的提示文字
		mounted() {
			// #ifdef APP-PLUS
			this.$mp.page.$getAppWebview().setStyle({
				softinputNavBar: 'none'
			})// #endif
			this.input_value = this.value
		},
		watch: {
			value(newv) {
				this.input_value = newv
			}
		},
		methods: {
			inputConfirm() {
				this.$emit('toSearch', this.input_value) //给父组件抛出一个toSearch，把输入框的值传给父组件用来进行搜索
			},
			clear() {
				let old = this.input_value
				this.input_value = ""
				this.show_placeholder = true
				if (old != "") {
					this.$emit('toSearch', this.input_value)
				}
			},
			showInput() {
				this.input_value = ""
				this.show_placeholder = false

			},
			scan() {
				this.$emit('scan') //调起父组件的扫码
			},
			inputChnage(){
				this.$emit("update:value",this.input_value)
			}
		}
	}
</script>

<style scoped>
	.search-container-scan{
		width: calc(100% - 40px);
	}
	.search-container {
		position: relative;
		width: 100%;
		height: 32px;
		background-color: #EFEDF1;
		/* box-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1); */
		border-radius: 16px;
	}

	.search-in-placeholder {
		position: relative;
		height: 100%;
		margin: auto;
		display: flex;
		/* justify-content: center; */
		align-items: center;
		padding-left: 14px;

	}

	.sou-suo {
		color: #cecece;
		line-height: 35px;
		font-size: 15px;
		margin-left: 3px;
	}

	.search-in-input {
		position: relative;
		height: 100%;
		width: 100%;
		padding: 0 15px;
		box-sizing: border-box;
	}

	.input- {
		position: relative;
		width: calc(100% - 35px);
		height: 100%;
		font-size: 14px;
		color: #333333;
		float: left;
	}

	.search-in-input-scan .input- {
		width: calc(100% - 60px);
	}

	.ims-icon-shanchu {
		position: relative;
		float: right;
		width: 30px;
		height: 32px;
		font-size: 18px;
		color: #cecece;
		line-height: 32px;
		text-align: center;
		margin-right: 5px;
	}

	.scan_out {
		position: absolute;
		float: right;
		width: 25px;
		height: 32px;
		z-index: 1;
		right: -36px;
		top: 0;
		box-sizing: border-box;
	}

	.m-icon-saoma {
		font-size: 28px;
		color: #666666;
		line-height: 35px;
	}
</style>
