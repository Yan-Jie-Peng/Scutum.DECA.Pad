<template>
	<view style="height: 70%;">
		<editor id="editor" @input="changeValue" showImgSize showImgToolbar showImgResize @statuschange="onStatusChange"
			class="ql-container" :placeholder="placeholderText" @ready="onEditorReady" v-model="html"></editor>
		<view class="toolbar" @tap="format" v-if="!showPreview" v-show="keyboardHeight || !autoHideToolbar"
			:style="{bottom:bottom+'px'}">
			<block v-for="(t, i) in tools" :key="i">
				<view v-if="t == 'bold'" :class="formats.bold ? 'ql-active' : ''" class="iconfont icon-zitijiacu"
					data-name="bold" data-label="加粗"></view>
				<view v-if="t == 'italic'" :class="formats.italic ? 'ql-active' : ''" class="iconfont icon-zitixieti"
					data-name="italic" data-label="斜体"></view>
				<view v-if="t == 'underline'" :class="formats.underline ? 'ql-active' : ''"
					class="iconfont icon-zitixiahuaxian" data-name="underline" data-label="下滑线"></view>
				<view v-if="t == 'strike'" :class="formats.strike ? 'ql-active' : ''"
					class="iconfont icon-zitishanchuxian" data-name="strike" data-label="删除线"></view>
				<view v-if="t == 'align-left'" :class="formats.align === 'left' || !formats.align ? 'ql-active' : ''"
					class="iconfont icon-zuoduiqi" data-name="align" data-value="left" data-label="居左"></view>
				<view v-if="t == 'align-center'" :class="formats.align === 'center' ? 'ql-active' : ''"
					class="iconfont icon-juzhongduiqi" data-name="align" data-value="center" data-label="居中"></view>
				<view v-if="t == 'align-right'" :class="formats.align === 'right' ? 'ql-active' : ''"
					class="iconfont icon-youduiqi" data-name="align" data-value="right" data-label="居右"></view>
				<view v-if="t == 'align-justify'" :class="formats.align === 'justify' ? 'ql-active' : ''"
					class="iconfont icon-zuoyouduiqi" data-name="align" data-value="justify" data-label="平铺"></view>

				<view v-if="t == 'remove'" class="iconfont icon-clearedformat" @tap.stop="removeFormat"></view>
				<picker v-if="t == 'font'" class="iconfont" mode="selector" :range="fontSizeRange" @change="fontSize">
					<view class="icon-fontsize"></view>
				</picker>
				<view v-if="t == 'color'" :style="fontColor != '#FFFFFF' ? 'color:' + formats.color : ''"
					class="iconfont icon-text_color" data-name="color" @tap.stop="openColor"></view>
				<view v-if="t == 'backgroundColor'" :style="bgColor ? 'color:' + formats.backgroundColor : ''"
					class="iconfont icon-fontbgcolor" data-name="backgroundColor" @tap.stop="openColor"></view>
				<view v-if="t == 'image'" class="iconfont icon-charutupian" @tap.stop="insertImage0"></view>
				<view v-if="t == 'clear'" class="iconfont icon-shanchu" @tap.stop="clear"></view>
				<view v-if="t == 'date'" class="iconfont icon-date" @tap="insertDate"></view>
				<view v-if="t == 'list-check'" class="iconfont icon-checklist" data-name="list" data-value="check">
				</view>
				<view v-if="t == 'list-ordered'" :class="formats.list === 'ordered' ? 'ql-active' : ''"
					class="iconfont icon-youxupailie" data-name="list" data-value="ordered"></view>
				<view v-if="t == 'list-bullet'" :class="formats.list === 'bullet' ? 'ql-active' : ''"
					class="iconfont icon-wuxupailie" data-name="list" data-value="bullet"></view>
				<view v-if="t == 'undo'" class="iconfont icon-undo" @tap="undo"></view>
				<view v-if="t == 'redo'" class="iconfont icon-redo" @tap="redo"></view>
				<view v-if="t == 'outdent'" class="iconfont icon-outdent" data-name="indent" data-value="-1"></view>
				<view v-if="t == 'indent'" class="iconfont icon-indent" data-name="indent" data-value="+1"></view>
				<view v-if="t == 'divider'" class="iconfont icon-fengexian" @tap="insertDivider"></view>
				<view v-if="t == 'h1'" :class="formats.header === 1 ? 'ql-active' : ''"
					class="iconfont icon-format-header-1" data-name="header" :data-value="1"></view>
				<view v-if="t == 'h2'" :class="formats.header === 2 ? 'ql-active' : ''"
					class="iconfont icon-format-header-2" data-name="header" :data-value="2"></view>
				<view v-if="t == 'h3'" :class="formats.header === 3 ? 'ql-active' : ''"
					class="iconfont icon-format-header-3" data-name="header" :data-value="3"></view>
				<view v-if="t == 'h4'" :class="formats.header === 4 ? 'ql-active' : ''"
					class="iconfont icon-format-header-4" data-name="header" :data-value="4"></view>
				<view v-if="t == 'h5'" :class="formats.header === 5 ? 'ql-active' : ''"
					class="iconfont icon-format-header-5" data-name="header" :data-value="5"></view>
				<view v-if="t == 'h6'" :class="formats.header === 6 ? 'ql-active' : ''"
					class="iconfont icon-format-header-6" data-name="header" :data-value="6"></view>
				<view v-if="t == 'sub'" :class="formats.script === 'sub' ? 'ql-active' : ''"
					class="iconfont icon-zitixiabiao" data-name="script" data-value="sub"></view>
				<view v-if="t == 'super'" :class="formats.script === 'super' ? 'ql-active' : ''"
					class="iconfont icon-zitishangbiao" data-name="script" data-value="super"></view>
				<view v-if="t == 'rtl'" :class="formats.direction === 'rtl' ? 'ql-active' : ''"
					class="iconfont icon-direction-rtl" data-name="direction"
					:data-value="formats.direction === 'rtl' ? '' : 'rtl'"></view>
			</block>
		</view>
		<uni-popup type="bottom" ref="color">
			<robin-color-picker :color="color" @confirm="colorChanged"></robin-color-picker>
		</uni-popup>
		<helang-compress ref="helangCompress"></helang-compress>
	</view>
</template>

<script>
	import helangCompress from '../../components/helang-compress/helang-compress';
	import robinColorPicker from "./robin-color-picker"
	import {
		pathToBase64,
		base64ToPath
	} from '../../js_sdk/mmmm-image-tools/index.js'
	export default {
		data() {
			return {
				bottom: 0,
				html: "",
				formats: {},
				tools: [
					'bold',
					'italic',
					'underline',
					'strike',
					'align-left',
					'align-center',
					'align-right',
					'remove',
					'font',
					'color',
					'backgroundColor',
					'image',
					'clear',
					'preview'
				],
				color: '',
				fontSizeRange: [10, 12, 14, 16, 18, 24, 32],
				fontColor: '#000000',
				showPreview: false,
				htmlData: '',
				html: '',
				keyboardHeight: 0,
				editorHeight: 0,
				isIOS: false,
				autoHideToolbar: false,
				bgColor: ""
			}
		},
		components: {
			robinColorPicker,
			helangCompress
		},

		props: {
			placeholderText: {
				type: String
			},
			value: {
				type: String,
				default: ""
			},
			initValue: { //初始值
				type: String,
				default: ""
			},
			bottomOut: { //初始值
				type: Number,
				default: 0
			}
		},
		watch: {
			initValue(newv) {
				if (this.editorCtx) {
					this.editorCtx.setContents({
						html: this.initValue
					});
				}
			},
			bottomOut: { //监听的对象
				deep: true, //深度监听设置为 true
				handler: function(newv, oldv) {
					if (newv || newv == 0) {
						this.bottom = newv
					}
				},
				immediate:true
			}
		},
		mounted() {
			// this.bottom = this.$store.state.safeAreaInsets_bottom
			let keyboardHeight = this.$store.state.safeAreaInsets_bottom;
			let self = this
			uni.onKeyboardHeightChange(res => { //监听键盘高度变化
				if (res.height === keyboardHeight) return;
				const duration = res.height > 0 ? res.duration * 1000 : 0;
				keyboardHeight = res.height;
				setTimeout(() => {
					uni.pageScrollTo({
						scrollTop: 0,
						success: () => {
							self.bottom = keyboardHeight != 0 ? keyboardHeight : self.$store
								.state.safeAreaInsets_bottom
							this.editorCtx && this.editorCtx.scrollIntoView();
						}
					});
				}, duration);
			});
		},
		methods: {
			changeValue(val) {
				if (this.editorCtx) {
					this.editorCtx.getContents({
						success: res => {
							this.$emit('input', val.detail.html, val.detail.text);
						}
					});
				}
			},
			format(e) {
				let {
					name,
					value,
					label
				} = e.target.dataset;
				if (!name) return;
				this._format(name, value, label);
			},
			_format(name, value, label) {
				if (this.editorCtx) {
					this.editorCtx.format(name, value);
					if (value == undefined) {
						let bool = this.formats[name] ? false : true
						this.$set(this.formats, name, bool)
					} else {
						this.$set(this.formats, name, value)
					}
				}

			},
			onStatusChange(e) {
				// const formats = e.detail;
				// this.formats = formats;
			},
			toast(label) {
				uni.showToast({
					duration: 600,
					icon: 'none',
					title: label
				});
			},
			openColor(e) {
				var name = e.currentTarget.dataset.name;
				var color = this.formats[name];
				this.colorPickerName = name;
				if (name == 'backgroundColor' && !color) {
					color = '#FFFFFF';
				}
				if (name == 'color' && !color) {
					color = '#000000';
				}
				this.color = color;
				this.$refs.color.open(color);
			},
			colorChanged(e) {
				let label = '';
				switch (this.colorPickerName) {
					case 'backgroundColor':
						if (e.color == '#FFFFFF') {
							e.color = '';
						}
						this.bgColor = e.color;
						label = '背景色';
						break;
					case 'color':
						this.fontColor = e.color;
						label = '颜色';
						break;
				}
				this._format(this.colorPickerName, e.color, label + e.color);
			},
			insertDivider() {
				this.editorCtx.insertDivider({
					success: function() {
						this.toast('插入分割线');
					}
				});
			},
			clear() {
				this.editorCtx.clear({
					success: res => {
						this.toast('清空');
					}
				});
			},
			removeFormat() {
				this.editorCtx.removeFormat();
				this.formats = {}
				this.toast('清除格式');
			},
			insertDate() {
				const date = new Date();
				const formatDate = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
				this.editorCtx.insertText({
					text: formatDate
				});
				this.toast('插入日期');
			},
			insertImage0() {
				let self = this
				uni.chooseImage({
					sizeType: ['original'],
					// sourceType: ['camera'],  
					success: function(res) {
						// self.$refs.helangCompress.compress({
						//     src: res.tempFilePaths[0],
						//     maxSize:10800,
						//     fileType:'jpg',
						//     quality:1,
						//     minSize:10 //最小压缩尺寸，图片尺寸小于该时值不压缩，非H5平台有效。若需要忽略该设置，可设置为一个极小的值，比如负数。
						// }).then((e)=>{
						// 	console.log(e)
						// 	self.editorCtx.insertImage({
						// 		src: e,
						// 		alt: '图像'
						// 	});
						//     // 压缩成功回调
						// }).catch((err)=>{
						//     // 压缩失败回调
						// })
						//#ifdef H5
						self.getBase64(res.tempFiles[0])
						//#endif  
						//#ifdef APP-PLUS  
						uni.compressImage({
							src: res.tempFilePaths[0],
							quality: 80,
							success: res1 => {
								pathToBase64(res1.tempFilePath)
									.then(base64 => {
										self.editorCtx.insertImage({
											src: base64,
											alt: '图像'
										});
									})
									.catch(error => {
										console.error(error)
									})
							}
						})
						//#endif  
					},
				})
			},

			// // 获取图片转base64
			getBase64(file) {
				let self = this
				return new Promise(function(resolve, reject) {
					const reader = new FileReader()
					let imgResult = ''
					reader.readAsDataURL(file)
					reader.onload = function() {
						// self.dealImage(reader.result, "", function(e) {
						// 	self.editorCtx.insertImage({
						// 		src: e,
						// 		alt: '图像'
						// 	});
						// })
						self.editorCtx.insertImage({
							src: reader.result,
							alt: '图像'
						});
					}
					reader.onloadend = function() {
						resolve(imgResult)
					}
				})
			},
			//h5端可用的压缩
			dealImage(base64, w, callback) {
				var newImage = new Image();
				var quality = 0.2; //压缩系数0-1之间
				newImage.src = base64;
				newImage.setAttribute("crossOrigin", 'Anonymous'); //url为外域时需要
				var imgWidth, imgHeight;
				newImage.onload = function() {
					imgWidth = this.width;
					imgHeight = this.height;
					var canvas = document.createElement("canvas");
					var ctx = canvas.getContext("2d");
					// if (Math.max(imgWidth, imgHeight) > w) {
					//     if (imgWidth > imgHeight) {
					//         canvas.width = w;
					//         canvas.height = w * imgHeight / imgWidth;
					//     } else {
					//         canvas.height = w;
					//         canvas.width = w * imgWidth / imgHeight;
					//     }
					// } else {
					//     canvas.width = imgWidth;
					//     canvas.height = imgHeight;
					//     quality = 0.6;
					// }
					ctx.clearRect(0, 0, canvas.width, canvas.height);
					ctx.drawImage(this, 0, 0, canvas.width, canvas.height);
					var base64 = canvas.toDataURL("image/jpeg", quality); //压缩语句
					// 如想确保图片压缩到自己想要的尺寸,如要求在1-30kb之间，请加以下语句，quality初始值根据情况自定
					while (base64.length / 1024 > 30) {
						quality -= 0.01;
						base64 = canvas.toDataURL("image/jpeg", quality);
					}
					// 防止最后一次压缩低于最低尺寸，只要quality递减合理，无需考虑
					while (base64.length / 1024 < 1) {
						quality += 0.001;
						base64 = canvas.toDataURL("image/jpeg", quality);
					}
					callback(base64); //必须通过回调函数返回，否则无法及时拿到该值
				}
			},
			imageUploader: function(img, callback) {
				//上传图片逻辑,将图片链接传给回调函数
				callback(img)
			},
			fontSize(e) {
				const index = e.detail.value;
				const fz = this.fontSizeRange[index] + 'px';
				this._format('fontSize', fz, '字体大小:' + fz);
			},
			cancel() {
				this.$emit('cancel');
			},

			onEditorReady() {
				uni.createSelectorQuery()
					.in(this)
					.select('#editor')
					.context(res => {
						this.editorCtx = res.context;
						if (this.initValue) {
							this.editorCtx.setContents({
								html: this.initValue
							});
						}
					})
					.exec();
				// // #ifdef MP-BAIDU
				// this.editorCtx = requireDynamicLib('editorLib').createEditorContext('editorId');
				// // #endif

				// // #ifdef APP-PLUS || H5 ||MP-WEIXIN
				// uni.createSelectorQuery().select('#editor').context((res) => {
				// 	this.editorCtx = res.context
				// }).exec()
				// // #endif
			}
		}
	}
</script>

<style scoped lang="scss">
	@import './editor-icon.css';

	.toolbar {
		position: fixed;
		width: 100%;
		left: 0;
		bottom: 0;
		box-sizing: border-box;
		font-family: 'Helvetica Neue', 'Helvetica', 'Arial', sans-serif;
		background-color: #fff;
		border-top: 1px solid #eee;
		line-height: 25px;

		.iconfont {
			display: inline-block;
			padding: 5px 0;
			width: calc(100% / 13);
			// width: 25px;
			text-align: center;
			font-size: 20px;
			box-sizing: border-box;
		}
	}

	.ql-editor .ql-blank:before {
		font-style: normal
	}

	.ql-active {
		color: #06c;
	}

	#editor {
		padding: 0 15px;
	}

	.ql-container {
		height: 100%;
	}
</style>
<style>
</style>
