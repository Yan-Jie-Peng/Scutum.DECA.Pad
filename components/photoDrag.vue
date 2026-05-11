<template>
	<view class="con">
		<movable-area class="area" :style="{ height: areaHeight }" @mouseenter="mouseenter" @mouseleave="mouseleave">
			<block  v-for="(item, index) in imageList" :key="item.id">
				<movable-view   class="view" :x="item.x?item.x:0" :y="item.y?item.y:0" direction="all" :damping="40" :disabled="item.disable" @change="onChange($event, item)"
				 @touchstart="touchstart(item)" @mousedown="touchstart(item)" @touchend="touchend(item)" @mouseup="touchend(item)"
				 :style="{ width: viewWidth + 'px', height:  viewHeight + 'px', 'z-index': item.zIndex, opacity: item.opacity }">
					<view class="area-con":style="{ width: childWidth, height: childHeight, transform: 'scale(' + item.scale + ')' }">
						<image
							:style="{width:viewWidth-4+'px', height:viewWidth-4+'px',backgroundColor:'#ffffff',boxSizing:'border-box'} "
							mode="aspectFit" :src="item.NewOriginalImage"
							@click.stop="previewImage(item.NewOriginalImage)"></image><!-- ,borderBottom:'1px solid #e0dede' -->
						<!-- <view class="img_text">{{item.UserViewName}}</view> -->
						<view class="del-con" @click="delImage(item, index)" v-if="showDelIn">
							<view class="del-wrap">
								<i class="iconfont ims-icon-shanchu" style="font-size: 16px;color: #b5b5b5;"></i>
							</view>
						</view>
					</view>
				</movable-view>
			</block>

		</movable-area>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				imageList: [],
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
				showDelIn:true
			}
		},
		props: {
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
				default: 5
			},
			// 图片周围空白填充，单位 rpx
			padding: {
				type: Number,
				default: 0
			},
			// 拖动图片时放大倍数 [0, ∞)
			scale: {
				type: Number,
				default: 1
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
			//显示删除按钮
			showDel:{
				type: Boolean,
				default: true
			}
		},
		computed: {
			areaHeight() {
				// if (this.imageList.length < this.number) {
				// 	return Math.ceil((this.imageList.length + 1) / this.colsValue) * this.viewHeight + 'px'
				// } else {
				// 	return Math.ceil(this.imageList.length / this.colsValue) * this.viewHeight + 'px'
				// }
				if (this.imageList.length > 0) {
					return Math.ceil(this.imageList.length / this.colsValue) * this.viewHeight + 'px'
					this.$forceUpdate()
				}
			},
			childWidth() {
				return this.viewWidth + 'px'
				this.$forceUpdate()
			},
			childHeight() {
				return this.viewHeight + 'px'
				this.$forceUpdate()
			},
		},
		mounted() {
			this.width = uni.getSystemInfoSync().windowWidth
			// this.viewWidth = this.rpx2px(this.imageWidth)
			this.viewWidth = this.width / this.cols
			this.viewHeight = this.width / this.cols + 40
			this.showDelIn = this.showDel
			this.$forceUpdate()
			const query = uni.createSelectorQuery().in(this)
			query.select('.area').boundingClientRect(data => {
				this.colsValue = Math.floor(data.width / this.viewWidth)
				if (this.cols > 0) {
					this.colsValue = this.cols
					this.viewWidth = data.width / this.cols
				}

			})
			query.exec()	
			this.$forceUpdate()		
				if(this.list>0){
					this.list.forEach(item => {
						this.addProperties(item)
					})
				}
			
		},
		watch: {
			list: { //监听的对象
				deep: true, //深度监听设置为 true
				handler: function(newV, oldV) {
					this.imageList = []
					newV.forEach(item => {
						this.addProperties(item)
					})

				}
			},
			showDel(newv){
				this.showDelIn=newv
			}
		},
		methods: {
			onChange(e, item) {
				if (!item) return
				item.oldX = e.detail.x
				item.oldY = e.detail.y
				if (e.detail.source === 'touch') {
					if (item.moveEnd) {
						item.offset = Math.sqrt(Math.pow(item.oldX - item.absX * this.viewWidth, 2) + Math.pow(item.oldY - item.absY *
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
				// this.previewImage(item)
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
			},
			previewImage(item) {
				if (this.timer && this.preStatus && this.changeStatus ) {//&& item.offset < 28.28
					clearTimeout(this.timer)
					this.timer = null
					let src = this.list.findIndex(v => v.NewOriginalImage === item)
					let list = this.list.map(item1 => {
						return item1.NewOriginalImage;
					});
					uni.previewImage({
						urls: list,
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
						NewOriginalImage:item.NewOriginalImage,
						OriginalImage: item.OriginalImage,
						Tag: item.Tag,
						// UserViewType: item.UserViewType,
						// UserViewGrade: item.UserViewGrade,
						// UserViewSN: item.UserViewSN,
						// UserViewName: item.UserViewName,
						// ClassType: item.ClassType,
						// Params: item.Params,
						// userId: uni.getStorageSync("UserId"),
						// src: item.src,
						x:x,
						y:y,
						oldX: x,
						oldY: y,
						absX:absX,
						absY:absY,
						scale: 1,
						zIndex: 9,
						opacity: 1,
						index: this.imageList.length,
						id: this.guid(),
						disable: false,
						offset: 0,
						moveEnd: false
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
	}

	.con {
		padding: 30rpx;
		// background-color: #FFFFFF;
		margin-bottom: 10px;

		.area {
			width: 100%;

			.view {
				justify-content: center;
				align-items: center;

				.area-con {
					position: relative;
					padding-top: 40px;
					box-sizing: border-box;
					border: 1px solid #f9f3f3;
					// border: 1px solid #000000;
    
					.pre-image {
						// width: 100%;
						// height: 100%;
						width: 25px;
						height: 25px;
						margin-left: calc((100% - 25px) / 2);
					}

					.del-con {
						position: absolute;
						top: 6px;
						right: 6px;
						padding: 0 0 20rpx 20rpx;

						.del-wrap {
							width: 36rpx;
							height: 36rpx;
							display: flex;
							justify-content: center;
							align-items: center;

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
	}
</style>
