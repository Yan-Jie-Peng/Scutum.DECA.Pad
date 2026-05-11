<template>
	<view style="width: 100%;">
		<view :class="hiddenLine?'input-item input-item-hidden-line':'input-item'">
			<view class="red-required" v-if="required">*</view>
			<view class="input-name" :style="{width:labelWidth?(labelWidth):'70px'}">{{name}}</view>
			<view class="input-input" :style="{width:labelWidth?('calc(100% - 0px - '+labelWidth):'calc(100% - 70px - 0px)'}">
				<view v-if="type=='number'">
					<!-- 数字输入框 -->
					<input type="number" @confirm="confirm" @blur="blur" @click="focusIn" :placeholder="placeholder" v-model="valueIn" :disabled="disabled?true:false" />
				</view>
				<view v-else-if="type=='numberInt'">
					<!-- 数字输入框-只能输入整数 -->
					<input type="number" @blur="blur" @confirm="confirm" @click="focusIn" :placeholder="placeholder" v-model="valueIn" :disabled="disabled?true:false" />
				</view>
				<view v-else-if="type=='date'">
					<!-- 日期输入框 -->
					<picker class="picker_" :disabled="disabled?true:false" mode="date" :value="valueIn" :start="startDate" :end="endDate" @change="bindDateChange">
						<input type="text" @click="focusIn" :disabled="isH5?false:true" class="input-in" v-model="valueIn" :placeholder="placeholder" />
					</picker>
				</view>
				<view v-else-if="type=='time'">
					<!-- 时间输入框 -->
					<picker class="picker_" :disabled="disabled?true:false" mode="time" :value="valueIn" @change="bindTimeChange">
						<input type="text" @click="focusIn" :disabled="isH5?false:true" class="input-in" v-model="valueIn" :placeholder="placeholder" />
					</picker>
				</view>
				<view v-else-if="type=='datetime'">
					<!-- 日期时间输入框  -->
					<input type="text" :placeholder="placeholder" v-model="valueIn" @click="showPickerDateTime" :disabled="isH5?false:true" />
				</view>
				<view v-else-if="type=='selector'">
					<!-- 普通选择器 -->
					<picker :disabled="disabled?true:false" class="picker_" mode="selector" :value="valueInIndex" :range="range" @change="bindSelectorChange">
						<input type="text" @click="focusIn" :disabled="isH5?false:true" class="input-in" v-model="valueIn" :placeholder="placeholder" />
					</picker>
				</view>
				<view v-else-if="type=='multiSelector'">
					<!-- 多项选择器 -->
					<picker :disabled="disabled?true:false" class="picker_" mode="multiSelector" :value="valueIn" :range="rangeIn" @change="bindMultiSelectorChange" @columnchange="multiColumnchange">
						<input type="text" @click="focusIn" :disabled="isH5&&!disabled?false:true" class="input-in" v-model="valueIn" :placeholder="placeholder" />
					</picker>
				</view>
				<view v-else-if="type=='textarea'">
					<!-- 多行文本输入框 -->
					<textarea class="textarea_" @change="changeInput" :adjust-position="false" @blur="blur" @confirm="confirm" @click="focusIn" :placeholder="placeholder" v-model="valueIn"
						:disabled="disabled?true:false" />
				</view>
				<view v-else-if="type=='numberinput'">
					<!-- 数字键盘 -->
					<input @confirm="confirm" :placeholder="placeholder" v-model="valueIn" @click="showKeyboard" />
					<!-- 普通文本框 -->
				</view>
				<view v-else-if="type=='switch'">
					<!-- switch -->
					<switch :checked="valueIn" :disabled="disabled?true:false" @change="switchChange" />
				</view>
				<view v-else-if="type=='popverSelector'">
					<!-- 弹框选择 -->
					<input :disabled="isH5?false:true" :placeholder="placeholder" v-model="valueIn" @click="showPopver" />
					<!-- 普通文本框 -->
				</view>
				<view v-else>
					<input type="text" @blur="blur" @input="onInput" @confirm="confirm" @click="focusIn" :placeholder="placeholder" v-model="valueIn" :disabled="disabled?true:false" />
				</view>
			</view>
			<view v-if="!disabled&&isFocus&&valueIn!=''" :class="showScan&&showReference?'close2':(showScan||showReference)?'close1':'close'" @click.stop="closeValue">
				<i class="hp-iconfont hp-icon-fork" style="font-size: 16px;color: #dedcdc;display: inline-block;"></i>
			</view>
			<view class="scan_out">
				<i class="hp-iconfont hp-icon-saoma" @click.stop="scan" v-if="showScan"></i>
				<i class="iconfont ims-icon-yinyong1" @click.stop="reference" v-if="showReference"></i>
				<i class="iconfont ims-icon-yinyong" v-if="showReferenceIcon"></i>
			</view>
		</view>

		<view>
			<!-- 数字键盘 -->
			<digitKeyboard v-if="isShowKeyboardWindow" :inputVal="inputVal" :label="label" @cancel="isShowKeyboardWindow = false" @confirm="keyboardConfirm" />
		</view>
		<!-- <w-picker :visible.sync="showPicker" mode="date" :current="true" fields="minute" @confirm="onConfirm($event,'date')"
		 @cancel="onCancel" :disabled-after="false" ref="date"></w-picker> -->
		<mx-date-picker v-if="type=='datetime'" :show="showPicker" type="datetime" :value="valueIn" :show-tips="true" @confirm="onSelected" @cancel="onSelected" />
		<!-- :show-seconds="true" -->
	</view>

</template>

<script>
	import digitKeyboard from '@/js_sdk/digitKeyboard/digitKeyboard.vue'
	import MxDatePicker from "@/js_sdk/mx-datepicker/mx-datepicker.vue";
	// import wPicker from "@/js_sdk/w-picker/w-picker.vue";
	export default {
		data() {
			return {
				isFocus: false,
				showPicker: false,
				valueIn: "",
				valueInIndex: 0,
				rangeIn: [],
				rangeInId: [], //多项选择器用来存第二列的id值
				inputVal: '',
				label: '数量',
				isShowKeyboardWindow: false,
				isH5: true,

			}
		},
		components: {
			MxDatePicker,
			// wPicker,
			digitKeyboard
		},
		//placeholder是提示文字
		//type类型包含input,number,date,time,datetime,selector,multiSelector
		//range是选择器的值.普通选择器(selector)range例如 ["a", "b"]  ,多项选择器(multiSelector)range例如 [["a", "b"],["c", "d"]]
		//type=date时，可传入startDate和endDate
		//有required时为必填，有红色*
		//有disabled时为不可编辑
		//当name太长时可以传入labelWidth，如labelWidth="100px",设置name 文字的长度，默认不传是70px
		//multiSelectorRangeAll多项选择器所有的数据，数据格式如 multiSelectorRangeAll:[{column1:"a",column2:{value:["a1","a2","a3"],id:[1,2,3]}},{column1:"b",column2:{value:["b1","b2","b3"],id:[11,22,33]}}]
		//多项选择器时传入rangeId，指第二列的id值,如[1,2,3]
		//showScan 显示扫码框
		//hiddenLine隐藏下面的横线
		//showReference 显示引入的按钮
		//showReferenceIcon 显示引入的图标
		props: ["value", "name", "type", "placeholder", "range", "required", "labelWidth", "startDate", "endDate",
			"multiSelectorRangeAll", "rangeId", "disabled", "showScan", "hiddenLine", "keyname", "showReference", "showReferenceIcon"
		],
		mounted() {
			if (this.range) {
				this.rangeIn = this.range
			}
			this.valueIn = this.value
			if (this.type == 'selector') {
				this.valueInIndex = this.rangeIn.indexOf(this.valueIn)
			}

			this.rangeInId = this.rangeId
			//#ifdef APP-PLUS
			this.isH5 = false
			//#endif
		},
		watch: {
			valueIn: {
				handler(newv) {
					// this.$emit("changeValue", newv)
					if (this.type == 'selector') {
						this.valueInIndex = this.rangeIn.indexOf(this.valueIn)
					}
				},
				deep: true
			},
			rangeId(newv) {
				this.rangeInId = newv
			},
			range: {
				handler(newv) {
					this.rangeIn = newv
					if (this.type == 'selector') {
						this.valueInIndex = this.rangeIn.indexOf(this.valueIn)
					}
				},
				deep: true
			},
			value(newv) {
				this.valueIn = newv
			},

		},
		methods: {
			changeInput() {
				this.$emit("changeInput", this.valueIn)
				this.$emit("changeValue", this.valueIn)
			},
			//清空
			closeValue() {
				this.valueIn = ""
				this.changeInput()
				this.$forceUpdate()
			},
			//点击输入框
			focusIn() {
				this.isFocus = true
				this.$emit("focusInput", this.name, this.valueIn)
			},
			//点击键盘的enter
			confirm() {
				this.$emit("confirmInput", this.name, this.valueIn)
			},
			onInput() {
				this.$emit("onInput", this.valueIn)
			},
			//失去焦点
			blur() {
				let _self = this
				if (this.type == 'numberInt') {
					this.valueIn = parseInt(this.valueIn)
				}
				this.changeInput()
				setTimeout(function() {
					_self.$emit("blurInput", _self.name, _self.valueIn)
					_self.isFocus = false
				}, 500)
			},
			// switch修改
			switchChange(e) {
				this.valueIn = e.target.value;
				this.changeInput()
			},
			showPopver() {
				this.$emit("focusInput", this.name, this.valueIn)
				this.$emit('showPopver', this.name)
			},
			// 显示键盘
			showKeyboard: function() {
				this.focusIn()
				if (this.disabled) {
					return
				} else {
					uni.hideKeyboard()
					this.isShowKeyboardWindow = true;
				}
			},
			// 确认键盘
			keyboardConfirm(val) {
				this.valueIn = val;
				this.isShowKeyboardWindow = false
				this.changeInput()
			},
			//修改日期
			bindDateChange: function(e) {
				this.valueIn = e.target.value
				this.changeInput()
			},
			//修改时间
			bindTimeChange: function(e) {
				this.valueIn = e.target.value
				this.changeInput()
			},
			//修改普通选择器
			bindSelectorChange: function(e) {
				if (!isNaN(e.target.value)) {
					this.valueIn = this.range[e.target.value]
					this.valueInIndex = e.target.value
					this.changeInput()
				}
			},
			//修改多项选择器
			bindMultiSelectorChange: function(e) {
				this.valueIn = this.rangeIn[1][e.target.value[e.target.value.length - 1]] ? this.rangeIn[0][e.target.value[0]] + '/' + this.rangeIn[1][e.target.value[e.target.value.length - 1]] :
					this.rangeIn[0][e.target.value[0]]
				this.$emit('changeId', this.rangeIn[0][e.target.value[0]], this.rangeInId[e.target.value[e.target.value.length - 1]]) //获取选择的ID值
				this.changeInput()
			},
			//多项选择器的某一列发生了改变
			multiColumnchange: function(e) {
				if (e.target.column == 0) {
					this.rangeIn[1] = []
					let str = this.range[0][e.target.value]
					this.multiSelectorRangeAll.forEach(item1 => {
						if (str == item1.column1) {
							item1.column2.value.forEach(item2 => {
								this.rangeIn[1].push(item2)
								this.$forceUpdate()
							})
							this.rangeInId = item1.column2.id
						}
					})
				}

			},
			//显示日期时间控件
			showPickerDateTime() {
				if (this.disabled) {
					return
				} else {
					this.showPicker = true
				}
			},
			onConfirm(val1, val2) {
				this.valueIn = val1.result
				this.changeInput()
			},
			onSelected(e) {
				this.showPicker = false;
				if (e) {
					this.valueIn = e.value.replace(new RegExp("/", "gm"), "-")
					this.changeInput()
				}
			},
			onCancel() {

			},
			onShowDatePicker(type) { //显示
				this.showPicker = true;
			},
			scan() {
				this.$emit("focusInput", this.name, this.valueIn)
				this.$emit('scan', this.name) //调起父组件的扫码
			},
			//引用
			reference() {
				this.$emit("focusInput", this.name, this.valueIn)
				this.$emit('reference', this.name) //调起父组件的扫码
			}

		}
	}
</script>

<style scoped>
	.input-item {
		position: relative;
		width: 100%;
		min-height: 44px;
		padding: 0 12px;
		padding-right: 40px;
		box-sizing: border-box;
		background-color: #FFFFFF;
		overflow: auto;
	}

	.close,
	.close1,
	.close2 {
		position: absolute;
		right: 20px;
		height: 44px;
		padding-top: 11px;
		top: 0;
		box-sizing: border-box;
	}

	.close1 {
		right: 45px;
	}

	.close2 {
		right: 60px;
	}

	.input-item:after {
		position: absolute;
		content: "";
		left: 8px;
		right: 8px;
		height: 1px;
		background-color: #f3f3f3;
		bottom: 0;
	}

	.input-item-hidden-line:after {
		display: none;
	}

	.red-required {
		position: absolute;
		left: 4px;
		line-height: 44px;
		color: red;
	}

	.input-name {
		height: 44px;
		line-height: 44px;
		float: left;
		color: #333333;
		font-size: 14px;
		/* width: 70px; */
	}

	.input-input {
		min-height: 44px;
		overflow: auto;
		line-height: 44px;
		float: left;
		color: #333333;
		font-size: 14px !important;
		width: calc(100% - 70px);
	}

	.input-input>>>uni-input {
		font-size: 14px;
	}

	.input-in {
		position: relative;
		width: 100%;
		height: 44px !important;
		line-height: 44px;
	}

	.input-input input {
		width: 100%;
		height: 100%;
	}

	>>>.uni-input-input {
		height: 44px;
		line-height: 44px;
	}

	.textarea_ {
		width: 100%;
		height: 88px;
		line-height: 20px;
		padding-top: 15px;
		box-sizing: border-box;
	}

	.scan_out {
		position: absolute;
		/* width: 44px; */
		height: 44px;
		z-index: 1;
		right: 0;
		top: 0;
		padding-left: 4px;
		box-sizing: border-box;
	}

	.hp-icon-saoma,
	.ims-icon-yinyong1 {
		font-size: 25px;
		color: #666666;
		line-height: 44px;
	}

	.ims-icon-yinyong1 {
		margin-left: 4px
	}

	.ims-icon-yinyong {
		line-height: 44px;
		color: #666666;
	}

	.picker_ {
		width: 100%;
		height: 100%;
	}

	>>>.w-picker-header uni-text:nth-of-type(1) {
		color: #888888 !important;
	}

	>>>.w-picker-header uni-text:nth-of-type(2) {
		color: #007aff !important;
	}
	>>>uni-switch .uni-switch-input.uni-switch-input-checked{
		border-color: #8076a3;
		    background-color: #8076a3;
	}
</style>