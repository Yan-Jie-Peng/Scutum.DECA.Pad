<template>
	<view class="board-list-out">
		<view class="time-out-2">
			<view class="time-item-2" @click="chooseDate(1)">
				<view class="time-item1">{{$t('Message.Equipment_StartDate')}}</view>
				<view class="time-item2">{{moment1(StartDateTime)}}<i class="hp-iconfont hp-icon-jiantou data-icon"></i></view>
			</view>
			<view class="time-item-2" @click="chooseDate(2)">
				<view class="time-item1">{{$t('Message.Equipment_EndDate')}}</view>
				<view class="time-item2">{{moment1(EndDateTime)}}<i class="hp-iconfont hp-icon-jiantou data-icon"></i></view>
			</view>
		</view>
		<view v-if="listBoard.length>0" style="overflow: scroll;height: calc(100% - 56px)">
			<view class="board-out" v-for="(item0,index0) in listBoard" :key="index0" @click="toDetail(item0)">
				<view :class="item1.line?'board-item-line':item1.single?'board-item-single board-item':'board-item'" v-for="(item1,index1) in item0" :key="index1" v-if="!item1.hide">
					<span v-if="!item1.nameHidden">{{item1.name}}</span>
					<span>{{item1.value}}</span>
				</view>
			</view>
		</view>
		<view v-else style="text-align: center;font-size: 14px;">暂无数据</view>
		<w-picker :visible.sync="showPicker" mode="date" fields="day" @confirm="onConfirm($event)" @cancel="onCancel" :disabled-after="false" ref="date" :value="valueIn"></w-picker>
	</view>
</template>

<script>
	import wPicker from "@/js_sdk/w-picker/w-picker.vue";
	import moment from '@/common/js/moment.js'
	export default {
		data() {
			return {
				listBoard: [
					// [{
					// 	name: "aaaa",
					// 	value: 1111,
					// 	nameHidden: true,//不显示name
					// 	single: true//内容多的话加这个，700以下的屏幕单行显示，700以上的屏幕宽度33.3%
					//line:true,//无论大小屏都是单行显示
					// }]
				],
				StartDateTime: "",
				EndDateTime: "",
				currentChooseDate: "",
				valueIn: "",
				showPicker: false,
			}
		},
		components: {
			wPicker,
		},
		props: ["list", "start", "end"],
		watch: {
			list: {
				handler(newName, oldName) {
					if (newName) {
						this.listBoard = newName
					}
				},
				deep: true
			},
			start: {
				handler(newName, oldName) {
					if (newName) {
						this.StartDateTime = newName
					}
				},
				deep: true
			},
			end: {
				handler(newName, oldName) {
					if (newName) {
						this.EndDateTime = newName
					}
				},
				deep: true
			}
		},
		mounted() {
			this.listBoard = this.list
			this.StartDateTime = this.start
			this.EndDateTime = this.end
		},
		methods: {
			moment1(val) {
				return moment(val).format('YYYY-MM-DD')
			},
			moment2(val) {
				return moment(val).format('YYYY-MM-DD HH:mm')
			},
			chooseDate(index) {
				this.currentChooseDate = index
				if (index == 1) {
					this.valueIn = this.StartDateTime
				}
				if (index == 2) {
					this.valueIn = this.EndDateTime
				}
				this.showPicker = true;
			},
			onConfirm(e) {
				this.showPicker = false;
				if (this.currentChooseDate == 1) {
					if (e.value <= this.EndDateTime) {
						this.StartDateTime = e.value
					} else {
						this.valueIn = this.EndDateTime
					}
				}
				if (this.currentChooseDate == 2) {
					if (e.value >= this.StartDateTime) {
						this.EndDateTime = e.value
					} else {
						this.valueIn = this.StartDateTime
					}
				}
				this.$emit("dateConfirm", this.StartDateTime, this.EndDateTime)
			},
			onCancel() {
				this.showPicker = false;
			},
			toDetail(item0) {
				this.$emit("toDetail", item0)
			}
		}
	}
</script>

<style scoped>
	.board-list-out {
		position: relative;
		height: 100%
	}

	.time-out-2 {
		position: relative;
		width: calc(100% - 20px);
		margin: 10px;
		border-radius: 4px;
		min-height: 42px;
		overflow: auto;
		background-color: #fff;
	}

	.time-item-2 {
		position: relative;
		width: 50%;
		min-height: 40px;
		float: left;
	}

	.time-item-2:nth-child(1) {
		border-top-left-radius: 4px;
		border-bottom-left-radius: 4px;
	}

	.time-item-2:nth-child(1):after {
		position: absolute;
		content: "";
		width: 1px;
		right: 0;
		top: 8px;
		bottom: 8px;
		background-color: #eaeaea;
	}

	.time-item-2:last-child {
		border-top-right-radius: 4px;
		border-bottom-right-radius: 4px;
	}

	.time {
		position: absolute;
		line-height: 24px;
		top: 8px;
		left: calc((100% - 64px) / 2 - 15px);
		color: #b3b2b2;
	}

	.time .iconfont {
		font-size: 16px;
	}

	.time-item1,
	.time-item2 {
		color: #333333;
		line-height: 14px;
		font-size: 14px;
		width: 100%;
		text-align: center;
		word-break: break-all;
	}

	.time-item1 {
		margin-top: 8px;
		color: #a5a5a5;
	}

	.time-item2 {
		line-height: 20px;
		font-size: 13px;
	}

	.data-icon {
		font-size: 12px;
		padding-top: 4px;
		transform: rotateZ(90deg);
		display: inline-block;
		margin-left: 8px;
		color: #a5a5a5;
	}

	.board-out {
		position: relative;
		background-color: #FFFFFF;
		border-radius: 4px;
		overflow: auto;
		margin: auto;
		margin: 0 10px 10px;
		box-sizing: border-box;
	}

	.board-out {
		padding: 10px;
		color: #666666;
		font-size: 14px;
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
	}

	.board-item {
		display: flex;
		justify-content: space-between;
		width: calc(50% - 15px);
		line-height: 26px;
	}

	.board-item-single {
		line-height: 26px;
		width: 100%;
	}

	.board-item-line {
		width: 100%;
		line-height: 20px;
		padding: 3px 0;
	}

	/* 700px以上的屏幕 */
	@media screen and (min-width: 700px) {
		.board-item {
			line-height: 26px;
			width: 33.3%;
		}

		.board-out {
			justify-content: left;
		}
	}
</style>