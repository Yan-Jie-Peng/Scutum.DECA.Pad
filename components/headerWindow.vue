<template>
	<view class="header-app" :style="{height:$store.state.headerWindowHeight+'px'}"  v-if="$store.state.IsIpcRenderer" >
		<view class="header-app-right">
			<text class="header-app-scutumfont scutumfont scutum-delete" title="关闭" @click="closeWin"></text>
			<text :class=" 'header-app-scutumfont scutumfont '+$store.state.winMaxIcon " title="最大化" @click="maximizeWin"></text>
			<text class="header-app-scutumfont scutumfont scutum-zuixiaohua" title="最小化" @click="minimizeWin"></text>
		</view>
	</view>
</template>
<script>
	import Vue from 'vue'
	export default {
		data() {
			return {}
		},
		mounted() {

		},
		methods: {
			minimizeWin() {
				window.ipcRenderer.send('minimize')
			},
			maximizeWin() {
				let doc = this
				window.ipcRenderer.send('maximize')
				window.ipcRenderer.on('maximize-reply', (_event, arg) => {
					if (arg == "restore") {
						Vue.prototype.$store.commit("setWinMaxIcon", "scutum-maximize")
					} else {
						Vue.prototype.$store.commit("setWinMaxIcon", "scutum-zuidahua")
					}
				})
			},
			closeWin() {
				window.ipcRenderer.send('hide')
			},
		}
	}
</script>

<style lang="less">
	.header-app {
		position: fixed;
		z-index: 10;
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: right;
		top: var(--window-top);
		line-height: 26px;
		background-color: var(--color-theme2);
		-webkit-app-region: drag; //拖拽

		.header-app-right {
			float: right;
			-webkit-app-region: no-drag;
		}

		.scutum-delete:hover {
			background-color: #b6002e;
			color: #fff;
		}

		.scutum-maximize:hover,
		.scutum-zuixiaohua:hover {
			background-color: #dcdfe6;
		}
	}

	.header-app .header-app-scutumfont {
		font-size: 13px;
		float: right;
		padding: 0 6px;
		cursor: default;
		color: #fff;
	}
</style>