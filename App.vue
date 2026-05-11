<script>
	import Vue from 'vue'
	export default {
		data() {
			return {
				SystemName: "",
			}
		},
		mounted() {},
		onLaunch: function() {
			Vue.prototype.$store.commit("onLaunchSuccess") //同意授权之后才调接口。每次打开app自动走一遍登录
			Vue.prototype.$store.commit("getSysInfo") //同意授权之后才获取设备信息
			if (window && window.ipcRenderer) { //桌面端才有这个是true
				Vue.prototype.$store.commit("setIpcRenderer", true)
			} else {
				Vue.prototype.$store.commit("setIpcRenderer", false)
			}
			let platform = uni.getSystemInfoSync().platform
			Vue.prototype.$store.commit("setPlatform", platform)

		},
		onShow: function() {},
		onHide: function() {},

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
<style>
	/*每个页面公共css */
	@import '@/common/font/font_4185225/iconfont.css';
	@import '@/common/font/font_4812565/iconfont.css';
	@import url("https://at.alicdn.com/t/c/font_4812565_gcuqp4izeyr.css");
	/* // 主题色 */
	@import '@/common/css/public.css';
	@import '@/common/css/skin-default.css';
</style>
<style >
	.header-app {
		position: fixed;
		z-index: 1;
		width: 100%;
		height: 26px;
		line-height: 26px;
		background-color: #fff;
		-webkit-app-region: drag; //拖拽

	}

		.header-app .header-app-right {
			float: right;
			-webkit-app-region: no-drag;
		}

		.header-app .scutum-delete:hover {
			background-color: #b6002e;
			color: #fff;
		}

		.header-app .scutum-maximize:hover,
		.header-app .scutum-zuixiaohua:hover {
			background-color: #dcdfe6;
		}
	.header-app .header-app-scutumfont {
		font-size: 13px;
		float: right;
		padding: 0 6px;
		cursor: default;
	}
</style>
