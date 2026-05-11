<template>
	<view class="parentBox" :style="{background:background}">
		<view class="loadBox">
			<view class="loaderContantBox" :style="{fontSize:size+'px',width:size+'px',height:size+'px',color:loadingColor}"></view>
		</view>
	</view>
</template>

<script>
	export default {
		props:{
			size:{
				default:16,//转圈的大小
			},
			background:{//背景色
				default:'rgba(31, 31, 31, 0.6)',
			},
			loadingColor:{//转动的颜色
				default:'rgba(255, 255, 255, 0.8)',
			}
		}
		}
</script>

<style lang="less">
	.parentBox {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 1;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;

		.loadBox .loaderContantBox {
			// color: #333;
			overflow: hidden;
			// font-size: 16px;
			// width: 16px;
			// height: 16px;
			border-radius: 50%;
			transform: translateZ(0);
			/* animation：规定完成动画所花费的时间，该属性必须规定，否则动画时长为0，无法播放 */
			animation: loadBox 1.2s infinite ease, round 1.2s infinite ease;
		}

		@keyframes loadBox {
			0% {
				box-shadow: 0 -0.83em 0 -0.4em, 0 -0.83em 0 -0.42em, 0 -0.83em 0 -0.44em,
					0 -0.83em 0 -0.46em, 0 -0.83em 0 -0.477em;
			}

			5%,
			95% {
				box-shadow: 0 -0.83em 0 -0.4em, 0 -0.83em 0 -0.42em, 0 -0.83em 0 -0.44em,
					0 -0.83em 0 -0.46em, 0 -0.83em 0 -0.477em;
			}

			10%,
			59% {
				box-shadow: 0 -0.83em 0 -0.4em, -0.087em -0.825em 0 -0.42em,
					-0.173em -0.812em 0 -0.44em, -0.256em -0.789em 0 -0.46em,
					-0.297em -0.775em 0 -0.477em;
			}

			20% {
				box-shadow: 0 -0.83em 0 -0.4em, -0.338em -0.758em 0 -0.42em,
					-0.555em -0.617em 0 -0.44em, -0.671em -0.488em 0 -0.46em,
					-0.749em -0.34em 0 -0.477em;
			}

			38% {
				box-shadow: 0 -0.83em 0 -0.4em, -0.377em -0.74em 0 -0.42em,
					-0.645em -0.522em 0 -0.44em, -0.775em -0.297em 0 -0.46em,
					-0.82em -0.09em 0 -0.477em;
			}

			100% {
				box-shadow: 0 -0.83em 0 -0.4em, 0 -0.83em 0 -0.42em, 0 -0.83em 0 -0.44em,
					0 -0.83em 0 -0.46em, 0 -0.83em 0 -0.477em;
			}
		}

		@keyframes round {
			0% {
				transform: rotate(0deg);
				/* 开始旋转 div 元素 */
			}

			100% {
				transform: rotate(360deg);
				/* 结束旋转 div 元素 */
			}
		}
	}
</style>