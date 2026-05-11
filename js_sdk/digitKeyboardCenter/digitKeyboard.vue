<!-- 数字键盘 -->
<template>
	<view  class="digit-keyboard">
		<view class="digit-keyboard_bg" ></view>
		<view class="digit-keyboard_area">
			<view class="input-area">
				<view class="item">{{label}}：</view>
				<view class="item">
					<input  v-model="val" class="input" disabled />
				</view>
				<view class="item">
					<button type="primary" size="mini" @click="confirm" style="font-size: 15px;">确定</button>
				</view>
			</view>
			<view class="number-area">
				<view class="item" @click="modifyNum(1)">1</view>
				<view class="item" @click="modifyNum(2)">2</view>
				<view class="item" @click="modifyNum(3)">3</view>
				<view class="item" @click="modifyNum('del')">
					<icon type="cancel" size="20" />
				</view>
				<view class="item" @click="modifyNum(4)">4</view>
				<view class="item" @click="modifyNum(5)">5</view>
				<view class="item" @click="modifyNum(6)">6</view>
				<view class="item" @click="modifyNum('add01')">加0.1</view>
				<view class="item" @click="modifyNum(7)">7</view>
				<view class="item" @click="modifyNum(8)">8</view>
				<view class="item" @click="modifyNum(9)">9</view>
				<view class="item" @click="modifyNum('add1')">加1</view>
				<view class="item" @click="modifyNum('clear')">清除</view>
				<view class="item" @click="modifyNum(0)">0</view>
				<view class="item" @click="modifyNum('.')">.</view>
				<view class="item" @click="hide" style="background-color: #7d7c7b;color: #ffffff;">关闭</view>
			</view>
		</view>
	</view>
</template>

<script>
	import NP from 'js_sdk/digitKeyboard/numberPrecision.js'
	export default {
		props: {
			inputVal: {
				type: [String],
				default: ''
			},
			label:{
				type:String,
				default:'数值'
			},
		},
		data() {
			return {
				val: ''
			};
		},
		
		created() {
			this.val=this.inputVal
		},
		methods: {
			//隐藏
			hide(){
				this.$emit('cancel');
			},
			confirm(){
				let val =this.val;
				let valNew = val.slice(-1);
				if(valNew == '.'){
					val= val.slice(0,-1);
				}
				this.$emit('confirm',val);
			},
			modifyNum(sign) {
			
				//删除
				if (sign == 'del') {
					if (this.val.length > 0) {
						let valNew = this.val.slice(0, -1);
						if (valNew.length == 0) {
							this.val = '';
						} else {
							this.val = valNew;
						}
					}
				} else if (sign == 'add01') { //加0.1
					this.val = NP.plus(Number(this.val), 0.1) + '';
				}else if (sign == 'add1') { //加1
					this.val = NP.plus(Number(this.val), 1) + '';
				}else if (sign == 'add10') { //加10
					this.val = NP.plus(Number(this.val), 10) + '';
				} else if (sign == 'add100') { //加100
					this.val = NP.plus(Number(this.val), 100) + '';
				} else if (sign == 'add1000') { //加1000
					this.val = NP.plus(Number(this.val), 1000) + '';
				} else if (sign == 'clear') { //清除
					this.val = '';
				} else if (sign == '-') { //代表负数
					if (this.val.indexOf('-') == -1) {
						this.val = '-' + this.val;
					}
				} else if (sign == '.') { //点符号
					if (this.val.indexOf('.') == -1 && this.val.length > 0) {
						this.val = this.val + '.';
					}
				} else {
					if ((this.val == '0' && sign == '0') || (this.val == '-0' && sign == '0') || (this.val == '0' && sign != '.') || (this.val == '-0' && sign != '.')) {
						return;
					}
					this.val = this.val + sign;
				}
				//小数点大于3位不赋值
				let arr = this.val.split('.');
				if (arr.length == 2 && arr[1].length > 3) {
					// return;
				}
				this.$emit('setNewV',this.val)
			}
		}
	}
</script>


<style lang="scss" scoped>
	.digit-keyboard {
		position: fixed;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		z-index: 999;
	}

	.digit-keyboard_bg {
		width: 100%;
		height: 100%;
		background: rgba($color: #000000, $alpha: 0.5);
	}

	.digit-keyboard_area {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		margin: auto;
		width: 400px;
		height: 210px;
		top: 0;
		background: #efefef;
		padding-bottom:10px;
	}

	.input-area {
		display: flex;
		align-items: center;
		padding:5px;
		background: #FFFFFF;

		.item {
			font-size: 14px;

			&:nth-of-type(2) {
				flex: 1 0 auto;
				padding-right: 5px;
			}

			&:nth-of-type(3) {
				font-size: 0;
			}
		}

		.input {
			background: #eeeeee;
			text-indent: 5px;
			font-size: 14px;
			height: 30px;
		}
	}

	.number-area {
		display: flex;
		justify-content: space-around;
		flex-wrap: wrap;
		text-align: center;

		.item {
			margin-top: 10px;
			flex: 0 0 22%;
			background: #FFFFFF;
			font-size: 16px;
			line-height: 30px;
			font-weight: bold;
		}
	}
</style>
