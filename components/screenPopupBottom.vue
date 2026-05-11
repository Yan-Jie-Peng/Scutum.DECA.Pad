<template>
	<view class="s-p-r-container" v-show="shows">
		<view class="s-p-r-back" @click="shows=false"></view>
		<view class="s-p-r-content" :style="{height:height+'px'}">
			<view class="s-p-r-header">
				<i class="scutum-fanhui1 scutumfont"  @click="shows=false"></i>
				<view class="title">{{title}}</view>
				
			</view>
			<view class="center-content" :style="{bottom:showButton?'80px':'10px'}">
				<slot></slot>
			</view>
			<view class="button-out" style="padding-bottom:env(safe-area-inset-bottom)" v-if="showButton">
				<button @click="saveEdit" class="mybutton" >{{$t('Message.Operator_Submit')}}</button>
			</view>
		</view>
	</view>
</template>

<script>
	export default{
		data(){
			return{
				shows:false
			}
		},
		props:{
			showButton:{
				default:true
			},
			height: {
				type: [Number],
				default: 200
			},
			title:{
				default:""
			}
		},
		methods:{
			show(){
				this.shows=true
			},
			hidden(){
				this.shows=false
			},
			saveEdit(){
				this.$emit("save")
			}
		}
	}
</script>

<style scoped>
	.s-p-r-container{
		position: fixed;
		box-sizing: border-box;
		width: 100%;
		bottom:env(safe-area-inset-bottom);
		top: calc(var(--window-top) + var(--status-bar-height));
		left: 0;
		background-color: rgba(255,255,255,0.6);
		z-index: 10;
	}
	.s-p-r-back{
		position: absolute;
		left: 0;
		right: 0;
		top:0;
		bottom:0;
	}
	.s-p-r-content{
		position: absolute;
		width: 100%;
		left: 0;
		bottom:0;
		background-color: #fff;
		box-shadow: 1px -1px 2px rgba(0,0,0,0.1);
	}
	.s-p-r-header{
		position: relative;
		width: 100%;
		height: 50px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.scutum-fanhui1{
		position: absolute;
		left: 20px;
		height: 50px;
		line-height: 50px;
	}
	.title{
		font-size: 16px;
		line-height: 50px;
		font-weight: bold;
	}
	.center-content{
		position: absolute;
		top:50px;
		bottom:80px;
		left: 0;
		right: 0;
	}
	.button-out {
	        position: fixed;
	        width: 100%;
	        bottom: 0;
	        background-color: #ffffff;
	        z-index: 5;
	}
	    .mybutton {
	        margin: 20px 16px 20px 16px;
	        font-size: 14px;
	        background: var(--color-theme1);
	        color: #ffffff;
	        height: 40px;
	        line-height: 40px;
			}

</style>