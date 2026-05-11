<template>
	<view class="out" :prop="url" :change:prop="codejs.onChange" v-show="shows">
		<view style="position: fixed;width: 100%;height: 100%;left: 0;top: 0" @click="hiddens">
			<view class="code-out0" id="outCode">
				<view class="code-out1">
					<view class="code-out2">
						<view>
							<view style="width:180px;height:180px" id="qrcode" ref="qrcode"></view>
						</view>
					</view>
				</view>
			<!-- 	<view style="font-size: 15px;color: #333;width: 100%;text-align: center;padding-bottom: 20px;">
					{{$t('Message.QRCode_Text')}}</view> -->
			</view>
			<view class="bottom-btn-out" :style="{paddingBottom:$store.state.safeAreaInsets_bottom+'px'}">
				<view class="bottom-btn1" @click="saveBaseImgFile">{{$t('Message.QRCode_SaveImg')}}</view>
				<!-- <view class="bottom-btn2" @click="toShare">分享</view> -->
			</view>
		</view>
	

	</view>
</template>

<script module="codejs" lang="renderjs">
	import QRCode from 'qrcodejs2'
	import html2canvas from 'html2canvas'
	export default {
		data() {
			return {
				qrcode: "",
			};
		},
		mounted() {},
		methods: {
			onChange(newv, oldv) {
				let doc = this
				if (!newv) {
					return
				}
				this.qrcode = new QRCode(document.getElementById("qrcode"), {
					text: newv,
					width: 180,
					height: 180,
					colorDark: "#000000",
					colorLight: "#ffffff",
					correctLevel: QRCode.CorrectLevel.H,
				})
				this.$nextTick(function() {
					// let img = new Image();
					// img.src = imgurl // logo图片的路径
					// img.onload = function() {
					// 	var canvas = document.getElementById("qrcode").getElementsByTagName('canvas')[0]
					// 	canvas.style.display="block"
					// 	var ctx = canvas.getContext("2d");
					// 	var logoWidth = 48; // 设置logo的宽度
					// 	var logoHeight = 48; // 设置logo的高度
					// 	var xPos = (canvas.width - logoWidth) / 2; // logo的横向位置居中
					// 	var yPos = (canvas.height - logoHeight) / 2; // logo的纵向位置居中

					// 	ctx.drawImage(img, xPos, yPos, logoWidth, logoHeight);
					// 		document.getElementById("qrcode").getElementsByTagName('img')[0].style.visibility="hidden"
					// };
					html2canvas(document.querySelector('#outCode'), {
						useCORS: true, // 【重要】开启跨域配置
						// scale: 2,
						allowTaint: true, // 允许跨域图片
					}).then((canvas) => {
						// let ctx = canvas.getContext("2d")
						// let img = document.querySelector('.logo')
						// ctx.drawImage(img, 0, 0)
						// let img = new Image();
						// img.src = imgurl // logo图片的路径
						// console.log(img)
						// img.onload = function() {
						// 	var ctx = canvas.getContext("2d");
						// 	var logoWidth = 48; // 设置logo的宽度
						// 	var logoHeight = 48; // 设置logo的高度
						// 	var xPos = (canvas.width - logoWidth) / 2; // logo的横向位置居中
						// 	var yPos = (canvas.height - logoHeight) / 2; // logo的纵向位置居中

						// 	// ctx.drawImage(img, xPos, yPos, logoWidth, logoHeight);

						// 	let imgData = canvas.toDataURL('image/jpeg', 1.0);
						// 	console.log(imgData)
						// 	doc.$ownerInstance.callMethod('test1', imgData)
						// };
						let imgData = canvas.toDataURL('image/jpeg', 1.0);
						doc.$ownerInstance.callMethod('test1', imgData)
					});
				})

			}
		}
	}
</script>
<script>
	export default {
		data() {
			return {
				urlQRBase64: "",
				shows:false,
			}
		},
		mounted() {
			// this.url = this.$store.state.downLoadAppUrl
		},
		props:['url'],
		methods: {
			toShow(){
				this.shows=true
			},
			hiddens(){
					this.shows=false
			},
			test1(res) {
				this.urlQRBase64 = res
			},
			// 将base64 图片保存到本地系统相册
			saveBaseImgFile() {
				//#ifdef APP-PLUS
				let base64 = this.urlQRBase64
				const bitmap = new plus.nativeObj.Bitmap('base64')
				bitmap.loadBase64Data(base64, () => {
						const url = '_doc/' + new Date().getTime() + '.png'
						bitmap.save(
							url, {
								overwrite: true // 是否覆盖
								// quality: 'quality'  // 图片清晰度
							},
							(i) => {
								uni.saveImageToPhotosAlbum({
									filePath: url,
									success: () => {
										uni.showToast({
											title: '图片保存成功',
											duration: 2000,
											icon: 'none'
										});
										bitmap.clear()
									}
								})
							},
							(e) => {
								uni.showToast({
									title: '图片保存失败',
									duration: 2000,
									icon: 'none'
								});
								bitmap.clear()
							}
						)
					},
					(e) => {
						console.log(e)
						uni.showToast({
							title: '图片保存失败',
							duration: 2000,
							icon: 'none'
						});
						bitmap.clear()
					}
				)
				// #endif
				this.hiddens()
			},
			toShare() {

				// uni.navigateTo({
				// 	url: "/pages/downLoadApp"
				// });
			}

		},
	}
</script>
<style scoped>
	.out {
		position: fixed;
		box-sizing: border-box;
		width: 100%;
		top:0;
		bottom: 0;
	/* 	bottom:env(safe-area-inset-bottom);
		top: calc(var(--window-top) + var(--status-bar-height)); */
		left: 0;
		background-color: rgba(0,0,0,0.7);
	}

	.code-out0 {
		position: absolute;
		width: 220px;
		height: 220px;
		top: 120px;
		left: calc((100% - 220px) / 2);
		box-sizing: border-box;
		background-color: #F3F3F3;
		border-radius: 20px;
		display: flex;
		justify-content: center;
		flex-wrap: wrap;

	}

	.code-out1 {
		position: relative;
		width: 150px;
		height: 150px;
		margin-top: 35px;
		border-radius: 10px;
		background-color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.code-out2 {
		position: relative;
		width: 180px;
		height: 180px;
		background-color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.bottom-btn-out {
		position: absolute;
		width: 100%;
		bottom: 50px;
		display: flex;
		justify-content: space-around;
	}

	.bottom-btn1 {
		width: 50%;
		margin: 0 5px 0 16px;
		font-size: 14px;
		border-radius: 20px;
		color: #fff;
		background-color:var(--color-theme1);
		height: 40px;
		line-height: 40px;
		text-align: center;
	}

	.bottom-btn2 {
		width: 50%;
		margin: 0 16px 0 5px;
		font-size: 14px;
		background:var(--color-theme1);
		border-radius: 20px;
		color: #ffffff;
		height: 40px;
		line-height: 40px;
		text-align: center;
	}
</style>