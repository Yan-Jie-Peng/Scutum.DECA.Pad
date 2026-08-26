<!-- 筛选的弹出层 -->
<template>
	<view class="s-p-s-container" v-if="shows">
		<view class="s-p-s-back" @click="shows=false"></view>
		<view class="s-p-b-content" :style="{height:height+'px'}">
			<view class="word-btn" hover-class="word-btn--hover" :hover-start-time="20" :hover-stay-time="70">
				<view class="filterflex" v-for="(item,index) in screenPopupDataList" :key='index'>
					<view v-if="item.type=='input'" class="uni-list-cell">
						<label :style="{width:labelWidth+'px'}">{{item.name}}：</label><input v-model="item.value" />
					</view>
					<view class="uni-list-cell" v-else-if="item.type=='date'">
						<view class="uni-list-cell-left" :style="{width:labelWidth+'px'}">
							{{item.name}}：
						</view>
						<view class="uni-list-cell-db">
							<uni-datetime-picker type="date" :placeholder="$t('Placeholder.Select_Time')"
								v-model="item.value" @change="(item0)=>{bindSDateChange(item0,item)}" />

							<!-- 	<picker mode="date" :value="item.value" @change="(item0)=>{bindSDateChange(item0,item)}">
								<view class="uni-input">{{item.value?item.value:$t("Placeholder.Select_Time")}}</view>
							</picker> -->
						</view>
					</view>
					<view class="uni-list-cell" v-else-if="item.type=='time'">
						<view class="uni-list-cell-left" :style="{width:labelWidth+'px'}">
							{{item.name}}：
						</view>
						<view class="uni-list-cell-db">
							<uni-datetime-picker type="datetime" :placeholder="$t('Placeholder.Select_Time')"
								v-model="item.value" @change="(item0)=>{bindSDateChange(item0,item)}" />

							<!-- 	<picker mode="time" :value="item.value" @change="(item0)=>{bindSDateChange(item0,item)}">
								<view class="uni-input">{{item.value?item.value:$t("Placeholder.Select_Time")}}</view>
							</picker> -->
						</view>
					</view>
					<view class="uni-list-cell" v-else-if="item.type=='select'">
						<view class="uni-list-cell-left" :style="{width:labelWidth+'px'}">
							{{item.name}}：
						</view>
						<view class="uni-list-cell-db" v-if="item.array">
							<uni-data-select v-model="item.value" :localdata="getArrayData(item.array)"
								@change="(item0)=>{bindPickerChange(item0,item)}"
								:placeholder="$t('Placeholder.Select')" placement="top"></uni-data-select>

							<!-- 	<picker @change="(item0)=>{bindPickerChange(item0,item)}" :value="item.value" :range="item.array">
								<view class="uni-input">{{item.array[item.index]?item.array[item.index]:$t("Placeholder.Select")}}</view>
							</picker> -->
						</view>
					</view>
					<view class="uni-list-cell" v-else-if="item.type=='checkbox'">
						<view class="uni-list-cell-left" :style="{width:labelWidth+'px'}">
							{{item.name}}：
						</view>
						<view class="uni-list-cell-db" v-if="item.array">
							<checkbox-group @change="(e)=>{checkboxChange1(e,item)}">
								<label for="" v-for="(item1,index1) in getCheckArrayData(item.array)" :key="index1+'-'">
									<checkbox :value="item1.value+''" :checked="getChecked(item,item1)" />
									<text class="check-box-pop">{{item1.text}}</text>
								</label>
							</checkbox-group>
						</view>
					</view>
				</view>

				<view class="tabBar" :style="{height:safeAreaInsets_bottom+40+'px'}">
					<view class="tabbar_item resetbtn" @click="Reset"
						:style="{paddingBottom:safeAreaInsets_bottom+'px'}">
						<i class="icon iconfont ims-icon-reset"></i>
						<view class="text">{{$t("Notice.Modal_Content_Reset")}}</view>
					</view>
					<view class="tabbar_item confirmbtn" @click="Confirm"
						:style="{paddingBottom:safeAreaInsets_bottom+'px'}">
						<i class="icon iconfont ims-icon-conform"></i>
						<view class="text">{{$t("Notice.Modal_ConfirmText")}}</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				safeAreaInsets_bottom: 0,
				shows: false
			}
		},
		components: {},
		props: {
			height: {
				type: [Number],
				default: 300
			},
			labelWidth: {
				type: [Number],
				default: 80
			},
			title: {
				default: ""
			},
			screenPopupDataList: {}
		},
		//screenPopupDataList传参数例如[{
		// {
		// 		key: "OrderNO",
		// 		value: "",
		// 		name: "工单号",
		// 		type: "input",//input输入框
		// 	},
		// 	{
		// 		key: "StartOrderDate",
		// 		value: moment().subtract(1, 'months').format("YYYY-MM-DD"),//默认传入当前日期
		// 		name: "开始日期",
		// 		type: "date",//日期控件
		// 	}
		// }]
		watch: {
			showDrawer(newv) {
				this.$refs.showRight.open()
			}
		},
		onLoad() {},
		mounted() {
			this.safeAreaInsets_bottom = this.$store.state.safeAreaInsets_bottom
		},
		methods: {
			getChecked(item,item1){
				let arr=item.value.split(",")
				if(arr.indexOf(item1.value+'')>-1){
					return true
				}
			},
			getArrayData(arr) {
				let arr1 = []
				;(arr || []).forEach(item => {
					if (item && typeof item === 'object' && item.text != null) {
						arr1.push({
							text: item.text,
							value: item.value
						})
					} else {
						arr1.push({
							text: item,
							value: item
						})
					}
				})
				return arr1
			},
			getCheckArrayData(arr) {
				return arr
			},
			checkboxChange1(e, item) {
				this.$set(item, 'value', e.detail.value.join(","))
			},
			show() {
				this.shows = true
			},
			hidden() {
				this.shows = false
			},
			bindSDateChange: function(e, item) {
				item.value = e
				// item.value = e.detail.value
			},
			bindPickerChange: function(e, item) {
				item.value = e
				this.$emit("changeSelect", item)
				// if (!isNaN(e.target.value)) {
				// 	item.index = e.target.value
				// 	item.value = item.array[item.index]
				// }
			},
			//重置
			Reset() {
				this.$emit("reset")
				// this.hidden()
			},
			//确定
			Confirm() {
				this.$emit("confirm")
				this.hidden()
			}
		}
	}
</script>

<style scoped>
	.s-p-s-container {
		position: fixed;
		box-sizing: border-box;
		width: 100%;
		bottom: env(safe-area-inset-bottom);
		/* top: calc(var(--window-top) + var(--status-bar-height)); */
		top: 0;
		left: 0;
		background-color: rgba(255, 255, 255, 0.6);
		z-index: 998;
	}

	.s-p-s-back {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
	}

	.s-p-b-content {
		position: absolute;
		bottom: 0;
		right: 0;
		left: 0;
		background-color: #fff;
		box-shadow: 1px -1px 2px rgba(0, 0, 0, 0.1);
		overflow: visible;
		z-index: 1;
	}

	.uni-list-cell {
		display: -webkit-box;
		font-size: 14px;
		width: 100%;
		position: relative;
	}

	.uni-list-cell-db {
		position: relative;
		width:calc( 100% - 100px);
		height: auto;
		/* height: 1.4em; */
		line-height: 1.4em;
		overflow: visible;
	}

	.uni-list-cell-db uni-picker {
		height: 1.4em;
		line-height: 1.4em;
	}

	.filterflex {
		display: flex;
		padding: 7px 0;
		border-bottom: 1px solid #f1f1f1;
	}

	uni-label {
		font-size: 14px;
		line-height: 24px;
		text-align: right;
		display: inline-block;
		white-space: nowrap;
	}

	.uni-input,
	>>>.uni-input-input {
		color: #666;
		font-size: 15px;
	}

	.word-btn {
		padding-left: 10px;
		overflow: visible;
	}

	.tabBar {
		width: 100%;
		height: 60px;
		position: fixed;
		bottom: 0px;
		left: 0;
		right: 0;
		margin: 0 auto;
		z-index: 998;
		border-top: 1px solid #DDDDDD;
		display: flex;
		overflow: hidden;
	}

	.tabbar_item {
		width: 50%;
		font-size: 13px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		border-right: 1px solid #DDDDDD;
	}

	.tabbar_item:last-child {
		border-right: none;
	}

	.tabbar_item i {
		font-size: 24px;
	}

	.resetbtn {
		color: #000;
		background: #fff;
	}

	.confirmbtn {
		color: #fff;
		background: var(--color-theme1);
	}

	.uni-list-cell-left {
		text-align: right;
	}

	>>>.uni-date-x--border {
		border: none !important;
	}

	>>>.uni-date__x-input {
		height: 20px !important;
		line-height: 20px !important;
	}

	>>>.uni-date-x .icon-calendar {
		font-size: 20px !important;
	}

	>>>.uni-calendar--fixed {
		bottom: 0 !important;
		z-index: 1001 !important;
	}

	>>>.uni-calendar__mask {
		z-index: 1000 !important;
	}

	>>>.uni-select {
		border: none !important;
		height: 20px !important;
	}

	>>>.uni-select__input-box {
		height: 20px !important;
	}

	>>>.uni-select__selector {
		width: auto;
	}

	.check-box-pop {
		margin-right: 15px
	}

	/* PC/Pad 浮层：向上弹出，避免被筛选面板裁切 */
	>>>.uni-date-picker__container {
		overflow: visible !important;
		z-index: 1001 !important;
	}

	>>>.uni-date-single--x,
	>>>.uni-date-range--x {
		top: auto !important;
		bottom: calc(100% + 8px) !important;
		transform: none !important;
		z-index: 1001 !important;
	}

	>>>.uni-date-mask--pc {
		z-index: 1000 !important;
	}
</style>