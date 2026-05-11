<template>
	<view class="con">
		<movable-area :class="$store.state.IsIpcRenderer?'area-ipcRenderer area':'area'" :style="{ height: areaHeight }"
			@mouseenter="mouseenter" @mouseleave="mouseleave" v-if="!disabled">
			<block v-for="(item, index) in imageList" :key="item.id">
				<movable-view class="view" :x="item.x?item.x:0" :y="item.y?item.y:0" direction="all" :damping="40"
					:disabled="item.disable" @change="onChange($event, item)" @touchstart="touchstart(item)"
					@mousedown="touchstart(item)" @touchend="touchend(item)" @mouseup="touchend(item)"
					:style="{ width: viewWidth + 'px', height:  viewHeight + 'px', 'z-index': item.zIndex, opacity: item.opacity }">
					<view class="area-con" :style="{ width: childWidth, transform: 'scale(' + item.scale + ')' }">
						<view class="area-con-in" @click="delImage(item, index)">
							<i
								:class="item.NavItemIcon?'pre-image scutumfont '+item.NavItemIcon:'pre-image scutumfont scutum-tupianjiazaishibai'">
								<!-- <i class="scutumfont scutum-Factory-1 pre-image"> -->
								<view class="del-con" v-if="!disabled&&!$store.state.IsIpcRenderer">
									<view class="del-wrap">
										<i class="hp-iconfont hp-icon-guanbi"
											style="font-size: 18px;color: var(--color-red);"></i>
									</view>
								</view>
							</i>
							<view class="img_text">{{item.NavItemName}}</view>
							<view class="del-con del-con1" v-if="!disabled&&$store.state.IsIpcRenderer">
								<view class="del-wrap">
									<i class="hp-iconfont hp-icon-guanbi"
										style="font-size: 18px;color:  var(--color-red);"></i>
								</view>
							</view>
						</view>

					</view>
				</movable-view>
			</block>
		</movable-area>
		<view v-else :class="$store.state.IsIpcRenderer?'area-ipcRenderer area':'area'" :style="{ height: 'auto' }">
			<view v-for="(item, index) in imageList" :key="item.id" class="view"
				:style="{ width: viewWidth + 'px', height:  viewHeight + 'px', 'z-index': item.zIndex, opacity: item.opacity ,display:'inline-block'}">
				<view class="area-con" :style="{ width: childWidth, transform: 'scale(' + item.scale + ')' }">
					<view class="area-con-in" @click="toNav(item, index)">
						<i
							:class="item.NavItemIcon?'pre-image scutumfont '+item.NavItemIcon:'pre-image scutumfont scutum-tupianjiazaishibai'">
							<!-- <i class="scutumfont scutum-Factory-1 pre-image"> -->
							<view class="del-con" v-if="!disabled&&!$store.state.IsIpcRenderer">
								<view class="del-wrap">
									<i class="hp-iconfont hp-icon-guanbi"
										style="font-size: 18px;color: var(--color-red);"></i>
								</view>
							</view>
							<view class="del-con" v-else-if="type=='add'&&!item.hiddenAdd&&!$store.state.IsIpcRenderer">
								<view class="del-wrap">
									<i class="hp-iconfont hp-icon-xianshi_tianjiatianchong"
										style="font-size: 18px;color: var(--color-green);"></i>
								</view>
							</view>
							<view class="std-text" v-show="item.SystemEdition==2&&ProductEdition<2">
								<i class="scutum-jiaobiao scutumfont"></i>
								<span class="std-text0">STD</span>
							</view>
						</i>
						<view class="img_text">{{item.NavItemName}}</view>
						<view class="del-con del-con1" v-if="!disabled&&$store.state.IsIpcRenderer">
							<view class="del-wrap">
								<i class="hp-iconfont hp-icon-guanbi"
									style="font-size: 18px;color:  var(--color-red);"></i>
							</view>
						</view>
						<view class="del-con del-con1"
							v-else-if="type=='add'&&!item.hiddenAdd&&$store.state.IsIpcRenderer">
							<view class="del-wrap">
								<i class="hp-iconfont hp-icon-xianshi_tianjiatianchong"
									style="font-size: 18px;color:  var(--color-green);"></i>
							</view>
						</view>
					</view>
				</view>
			</view>
			<!-- /////// -->
			<view class="view" v-if="visibleAdd"
				:style="{ width: viewWidth + 'px', height:  viewHeight + 'px', display:'inline-block'}" @click="toAdd">
				<view class="area-con" :style="{ width: childWidth}">
					<view class="area-con-in">
						<i class="hp-iconfont hp-icon-jia pre-image"></i>
						<view class="img_text">添加常用</view>
					</view>
				</view>
			</view>
		</view>

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="typePop" :message="messagePop"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
	let timerResize;
	export default {
		data() {
			return {
				typePop: "",
				messagePop: "",
				imageList: [],
				childHeight: "134px",
				width: 0,
				add: {
					x: 0,
					y: 0
				},
				colsValue: 0,
				viewWidth: 0,
				viewHeight: 0,
				viewHeight: 0,
				tempItem: null,
				timer: null,
				changeStatus: true,
				preStatus: true,
			}
		},
		props: {
			ProductEdition: {},
			// 返回排序后图片
			list: {
				type: Array,
				// default: function() {
				// 	return []
				// }
			},
			// 选择图片数量限制
			number: {
				type: Number,
				default: 8
			},
			// 图片父容器宽度（实际显示的图片宽度为 imageWidth / 1.1 ），单位 rpx
			imageWidth: {
				type: Number,
				default: 230
			},
			// 图片列数（cols > 0 则 imageWidth 无效）
			cols: {
				type: Number,
				default: 4
			},
			// 图片周围空白填充，单位 rpx
			padding: {
				type: Number,
				default: 0
			},
			// 拖动图片时放大倍数 [0, ∞)
			scale: {
				type: Number,
				default: 1.1
			},
			// 拖动图片时不透明度
			opacity: {
				type: Number,
				default: 0.7
			},
			// 自定义添加（需配合 @aaddImage 事件使用）
			custom: {
				type: Boolean,
				default: false
			},
			disabled: {
				type: Boolean,
				default: false
			},
			visibleAdd: {
				type: Boolean,
				default: true
			},
			type: {
				default: 'delete' // delete  add
			}
		},
		computed: {
			areaHeight() {
				let listLength = this.visibleAdd ? this.imageList.length + 1 : this.imageList.length
				return Math.ceil(listLength / this.colsValue) * this.viewHeight + 'px'
				this.$forceUpdate()
			},
			childWidth() {
				return this.viewWidth + 'px'
				this.$forceUpdate()
			},
		},
		mounted() {
			let doc = this

			this.setSize()
			// if (this.list > 0) {
			// 	this.list.forEach(item => {
			// 		this.addProperties(item)
			// 	})
			// }
		},
		watch: {
			list: { //监听的对象
				deep: true, //深度监听设置为 true
				handler: function(newV, oldV) {
					if (!newV) {
						return
					}
					this.imageList = []
					newV.forEach(item => {
						this.addProperties(item)
					})
				}
			}
		},
		methods: {
			refreshSize() {
				this.setSize()
			},
			setSize() {
				this.width = uni.getSystemInfoSync().windowWidth
				// this.viewWidth = this.rpx2px(this.imageWidth)
				this.viewWidth = this.width / this.cols
				// this.viewHeight = 134 
				this.viewHeight = this.$store.state.IsIpcRenderer ? 100 : 95
				this.$forceUpdate()
				const query = uni.createSelectorQuery().in(this)
				query.select('.area').boundingClientRect(data => {
					if (data.width == 0) {
						return
					}
					this.colsValue = Math.floor(data.width / this.viewWidth)
					if (this.cols > 0) {
						this.colsValue = this.cols
						this.viewWidth = data.width / this.cols
					}

				})
				query.exec()
				this.imageList = []
				if (!this.list) {
					return
				}
				if (this.list.length > 0) {
					this.list.forEach(item => {
						this.addProperties(item)
					})
				}
				this.$forceUpdate()

			},

			toAdd() {
				uni.navigateTo({
					url: "/pages/workSpace/workSpaceAdd"
				})
			},
			onChange(e, item) {
				if (!item) return
				item.oldX = e.detail.x
				item.oldY = e.detail.y
				if (e.detail.source === 'touch') {
					if (item.moveEnd) {
						item.offset = Math.sqrt(Math.pow(item.oldX - item.absX * this.viewWidth, 2) + Math.pow(item.oldY -
							item.absY *
							this.viewWidth, 2))
					}
					let x = Math.floor((e.detail.x + this.viewWidth / 2) / this.viewWidth)
					if (x >= this.colsValue) return
					let y = Math.floor((e.detail.y + this.viewHeight / 2) / this.viewHeight)
					let index = this.colsValue * y + x
					if (item.index != index && index < this.imageList.length) {
						this.changeStatus = false
						for (let obj of this.imageList) {
							if (item.index > index && obj.index >= index && obj.index < item.index) {
								this.change(obj, 1)
							} else if (item.index < index && obj.index <= index && obj.index > item.index) {
								this.change(obj, -1)
							} else if (obj.id != item.id) {
								obj.offset = 0
								obj.x = obj.oldX
								obj.y = obj.oldY
								setTimeout(() => {
									this.$nextTick(() => {
										obj.x = obj.absX * this.viewWidth
										obj.y = obj.absY * this.viewHeight
									})
								}, 0)
							}
						}
						item.index = index
						item.absX = x
						item.absY = y
						this.sortList()
					}
				}
			},
			change(obj, i) {
				obj.index += i
				obj.offset = 0
				obj.x = obj.oldX
				obj.y = obj.oldY
				obj.absX = obj.index % this.colsValue
				obj.absY = Math.floor(obj.index / this.colsValue)
				setTimeout(() => {
					this.$nextTick(() => {
						obj.x = obj.absX * this.viewWidth
						obj.y = obj.absY * this.viewHeight
					})
				}, 0)
			},
			touchstart(item) {
				this.imageList.forEach(v => {
					v.zIndex = v.index + 9
				})
				item.zIndex = 99
				item.moveEnd = true
				this.tempItem = item
				this.timer = setTimeout(() => {
					item.scale = this.scale
					item.opacity = this.opacity
					clearTimeout(this.timer)
					this.timer = null
				}, 200)
			},
			touchend(item) {
				this.previewImage(item)
				item.scale = 1
				item.opacity = 1
				item.x = item.oldX
				item.y = item.oldY
				item.offset = 0
				item.moveEnd = false
				setTimeout(() => {
					this.$nextTick(() => {
						item.x = item.absX * this.viewWidth
						item.y = item.absY * this.viewHeight
						this.tempItem = null
						this.changeStatus = true
					})
				}, 0)
				this.$emit("updateSave")
			},
			previewImage(item) {
				if (this.timer && this.preStatus && this.changeStatus && item.offset < 28.28) {
					clearTimeout(this.timer)
					this.timer = null
					let src = this.list.findIndex(v => v === item.src)
					uni.previewImage({
						urls: this.list,
						current: src,
						success: () => {
							this.preStatus = false
							setTimeout(() => {
								this.preStatus = true
							}, 600)
						}
					})
				} else if (this.timer) {
					clearTimeout(this.timer)
					this.timer = null
				}
			},
			mouseenter() {
				//#ifdef H5
				this.imageList.forEach(v => {
					v.disable = false
				})
				//#endif

			},
			mouseleave() {
				//#ifdef H5
				if (this.tempItem) {
					this.imageList.forEach(v => {
						v.disable = true
						v.zIndex = v.index + 9
						v.offset = 0
						v.moveEnd = false
						if (v.id == this.tempItem.id) {
							if (this.timer) {
								clearTimeout(this.timer)
								this.timer = null
							}
							v.scale = 1
							v.opacity = 1
							v.x = v.oldX
							v.y = v.oldY
							this.$nextTick(() => {
								v.x = v.absX * this.viewWidth
								v.y = v.absY * this.viewHeight
								this.tempItem = null
							})
						}
					})
					this.changeStatus = true
				}
				//#endif
			},
			delImage(item, index) {
				this.imageList.splice(index, 1)
				for (let obj of this.imageList) {
					if (obj.index > item.index) {
						obj.index -= 1
						obj.x = obj.oldX
						obj.y = obj.oldY
						obj.absX = obj.index % this.colsValue
						obj.absY = Math.floor(obj.index / this.colsValue)
						this.$nextTick(() => {
							obj.x = obj.absX * this.viewWidth
							obj.y = obj.absY * this.viewHeight
						})
					}
				}
				this.add.x = (this.imageList.length % this.colsValue) * this.viewWidth + 'px'
				this.add.y = Math.floor(this.imageList.length / this.colsValue) * this.viewHeight + 'px'
				this.sortList()
			},
			toNav(item) {
				if (this.type != 'add') {
					if (item.SystemEdition == 2 && this.ProductEdition < 2) {
						this.typePop = 'warn';
						this.messagePop = "当前版本不可使用此项功能";
						this.$refs.popup.open();
					} else {
						uni.navigateTo({
							url: item.NavItemAddress
						})
					}

				} else {
					this.$emit("toAdd", item)
				}
			},
			delImageMp(item, index) {
				//#ifdef MP
				this.delImage(item, index)
				//#endif
			},
			sortList() {
				let list = this.imageList.slice()
				list.sort((a, b) => {
					return a.index - b.index
				})
				this.$emit("updateList", list)
			},
			addProperties(item) {
				let absX = this.imageList.length % this.colsValue
				let absY = Math.floor(this.imageList.length / this.colsValue)
				let x = absX * this.viewWidth
				let y = absY * this.viewHeight
				this.imageList.push({
					NavItemId: item.NavItemId,
					NavItemName: item.NavItemName,
					NavItemAddress: item.NavItemAddress,
					SystemModule: item.SystemModule,
					userId: uni.getStorageSync("UserId"),
					SystemEdition: item.SystemEdition,
					NavItemIcon: item.NavItemIcon,
					x: x,
					y: y,
					oldX: x,
					oldY: y,
					absX: absX,
					absY: absY,
					scale: 1,
					zIndex: 9,
					opacity: 1,
					index: this.imageList.length,
					id: this.guid(),
					disable: false,
					offset: 0,
					moveEnd: false,
					hiddenAdd: item.hiddenAdd
				})

				this.add.x = (this.imageList.length % this.colsValue) * this.viewWidth + 'px'
				this.add.y = Math.floor(this.imageList.length / this.colsValue) * this.viewHeight + 'px'
				this.sortList()
				this.$forceUpdate()
			},
			nothing() {},
			rpx2px(v) {
				return this.width * v / 750
			},
			guid() {
				function S4() {
					return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
				}
				return (S4() + S4() + "-" + S4() + "-" + S4() + "-" + S4() + "-" + S4() + S4() + S4());
			}
		}
	}
</script>

<style lang="scss" scoped>
	.img_text {
		text-align: center;
		font-size: 13px;
		margin-top: 5px;
		color: #333;
		width: 100%;
		white-space: nowrap;
		overflow: hidden;
	}

	.con {
		padding: 0px 30rpx 0 30rpx;
		padding-bottom: 0;
		background-color: #FFFFFF;
		// margin-bottom: 10px;

		.area {
			width: 100%;

			.view {
				justify-content: center;
				align-items: center;

				.area-con-in {
					position: relative;
					width: 100px;
					display: flex;
					align-items: center;
					flex-wrap: wrap
				}

				.area-con {
					position: relative;
					padding-top: 14px;
					padding-bottom: 14px;
					box-sizing: border-box;
					// border: 1px solid #f9f3f3;
					display: flex;
					flex-wrap: wrap;
					justify-content: center;
					// border: 1px solid #000000;

					.pre-image {
						position: relative;
						// width: 100%;
						// height: 100%;
						// width: 25px;
						// height: 25px;
						// margin-left: calc((100% - 25px) / 2);
						font-size: 27px;
						margin: auto;
						width: 27px;
						height: 27px;
						background-repeat: no-repeat;
						border: 1px solid #777;
						padding: 10px;
						border-radius: 4px;
						color: #333;
					}

					.std-text {
						position: absolute;
						color: red;
						right: -7px;
						top: -18px;
					}

					.std-text .scutumfont {
						font-size: 36px;
						line-height: 36px;
						color: var(--color-theme1);
					}

					.std-text0 {
						position: absolute;
						transform: scale(0.9);
						right: 6px;
						top: -3px;
						
						/* #ifndef H5 */
							top: 0px;
						/* #endif */
						font-size: 10px;
						line-height: 36px;
						color: #fff;
					}

					.del-con {
						position: absolute;
						top: -9px;
						right: -9px;

						.del-wrap {
							// width: 36rpx;
							// height: 36rpx;
							display: flex;
							justify-content: center;
							align-items: center;

							.hp-icon-guanbi,
							.hp-icon-xianshi_tianjiatianchong {
								background-color: #fff;
								border-radius: 50px;
							}

							.del-image {
								width: 20rpx;
								height: 20rpx;
							}
						}
					}
				}
			}

			.add {
				position: absolute;
				display: flex;
				justify-content: center;
				align-items: center;

				.add-wrap {
					display: flex;
					justify-content: center;
					align-items: center;
					background-color: #eeeeee;
				}
			}
		}

		.area-ipcRenderer {
			.area-con-in {
				flex-wrap: nowrap !important;
				width: 170px !important;
				padding: 15px;
				border: 1px solid #d5d5d5;
				border-radius: 8px;
			}

			.img_text {
				text-align: left !important;
				padding-left: 5px;
				margin-top: 0;
			}

			.del-con {
				top: -26px !important;
				right: -145px !important;
			}

			.del-con1 {
				top: -9px !important;
				right: -9px !important;
			}

			.hp-icon-guanbi,
			.hp-icon-xianshi_tianjiatianchong {
				font-size: 21px !important;
			}
		}
	}
</style>