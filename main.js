import Vue from 'vue'
import App from './App'
import Request from '@/js_sdk/luch-request/index.js' // 接口请求 
import NoData from '@/components/NoData.vue'
import NoImg from '@/components/NoImg.vue'
import Loading1 from '@/components/Loading1.vue'
import headerWindow from '@/components/headerWindow.vue'
	import tabHeaderHome from '@/components/tabHeaderHome.vue'
	import tabBarHome from '@/components/tabBarHome.vue'
	import screenPopupBottom from '@/components/screenPopupBottom.vue'
	import screenPopupRight from '@/components/screenPopupRight.vue'
	import screenPopup from '@/components/screenPopup.vue'
	import userPop from '@/components/userPop.vue'
	import tagPop from '@/components/tagPop.vue' 
	import EquipmentPop from '@/components/EquipmentPop.vue'
	import AreaPop from '@/components/AreaPop.vue'
	import WorkUnitPop from '@/components/WorkUnitPop.vue'
	import WorkCenterPop from '@/components/WorkCenterPop.vue'
	import EquipmentClassPop from '@/components/EquipmentClassPop.vue'
	import EquipmentParamPop from '@/components/EquipmentParamPop.vue'
	import MoldPop from '@/components/MoldPop.vue'
	import MoldPositionPop from '@/components/MoldPositionPop.vue'
	import ProductPop from '@/components/ProductPop.vue'
	import itemPop from '@/components/itemPop.vue'
	import MfgOrderPop from '@/components/MfgOrderPop.vue'
	import EquipmentAuxiliaryPop from '@/components/EquipmentAuxiliaryPop.vue'
	import DeviceTagPop from '@/components/DeviceTagPop.vue'
	import SupplierPop from '@/components/SupplierPop.vue'
	import ParamChangeChart from '@/components/ParamChangeChart.vue'
	import ImagePop from '@/components/ImagePop.vue'
	import EnergyTemplatePop from '@/components/EnergyTemplatePop.vue'
	import UnscheduledMfgOrderPop from '@/components/UnscheduledMfgOrderPop.vue'
	import slideBar from '@/components/slideBar.vue'
// import Signalr from 'pages/Signalr.vue'
import moment from './common/js/moment.js'
import i18n from './common/lang/index'
import xsInput from "@/components/xsInput.vue"
import {
	errorMsg,
	getApiBody,
	isApiSuccess,
	getApiData,
	getPathByFile,
	getPathByServerPath,
	DisabledBtn,
	secondsToDHMS,
	getDaysBetween,
	getDictionary,
	groupArr
} from "@/common/js/tools.js";
// Vue.component('Signalr', Signalr)//Signalr推送组件
Vue.component('screenPopupBottom', screenPopupBottom)
Vue.component('screenPopupRight', screenPopupRight)
Vue.component('screenPopup', screenPopup)
Vue.component('userPop', userPop)
Vue.component('tagPop', tagPop)
Vue.component('EquipmentParamPop', EquipmentParamPop)
Vue.component('AreaPop', AreaPop)
Vue.component('EquipmentPop', EquipmentPop)
Vue.component('WorkUnitPop', WorkUnitPop)
Vue.component('WorkCenterPop', WorkCenterPop)
Vue.component('EquipmentClassPop', EquipmentClassPop)
Vue.component('MoldPop', MoldPop)
Vue.component('MoldPositionPop', MoldPositionPop)
Vue.component('ProductPop', ProductPop)
Vue.component('SupplierPop', SupplierPop)
Vue.component('ImagePop', ImagePop)
Vue.component('headerWindow', headerWindow)
Vue.component('tabHeaderHome', tabHeaderHome)
Vue.component('tabBarHome', tabBarHome)
Vue.component('NoData', NoData)
Vue.component('NoImg', NoImg)
Vue.component('Loading1', Loading1)
Vue.component('xsInput', xsInput)
Vue.component('itemPop', itemPop)
Vue.component('MfgOrderPop', MfgOrderPop)
Vue.component('DeviceTagPop', DeviceTagPop)
Vue.component('EquipmentAuxiliaryPop', EquipmentAuxiliaryPop)
Vue.component('EnergyTemplatePop', EnergyTemplatePop)
Vue.component('UnscheduledMfgOrderPop', UnscheduledMfgOrderPop)
Vue.component('ParamChangeChart', ParamChangeChart)
Vue.component('slideBar', slideBar)
import store from './store/index.js'  
Vue.prototype.$secondsToDHMS = secondsToDHMS
Vue.prototype.$getDaysBetween = getDaysBetween
Vue.prototype.$getDictionary = getDictionary
Vue.prototype.$groupArr = groupArr
Vue.prototype.$store = store
Vue.prototype.$moment = moment
Vue.config.productionTip = false
Vue.prototype.$http = new Request()
Vue.prototype.$httpS = new Request()
Vue.prototype._i18n = i18n
Vue.prototype.$errorMsg = errorMsg
// Web 侧方法名 resMessage，迁移代码沿用；实现与 $errorMsg 相同
Vue.prototype.resMessage = errorMsg
Vue.prototype.$getApiBody = getApiBody
Vue.prototype.$isApiSuccess = isApiSuccess
Vue.prototype.$getApiData = getApiData
Vue.prototype.$getPathByFile = getPathByFile
Vue.prototype.$getPathByServerPath = getPathByServerPath
Vue.prototype.DisabledBtn = DisabledBtn
// store.commit('setWgtUrl', "http://119.3.155.50:10099/Hot/Update.wgt") //热更新wgt文件地址
// store.commit('setiosURL', "https://itunes.apple.com/cn/app/id6464556351") //苹果应用市场地址
// store.commit('setandriodURL', "http://119.3.155.50:10099/Download/Scutum.apk") //安卓下载地址 
// store.commit("setDownLoadAppUrl", "http://119.3.155.50:10099/H5/#/pages/downLoadApp") //二维码里面下载app的页面
// store.commit("setVersionUrl", "http://119.3.155.50:10099/H5/static/version.json") //版本管理的地址
// store.commit("seFindUrl", "http://119.3.155.50:10099/H5/#/pages/find") //发现

var UserCode = uni.getStorageSync('UserCode')
var token = uni.getStorageSync('token')
let defaultURL;
let defaultURL_Signalr;
if (uni.getStorageSync("ConfigHttpIP")) {
	defaultURL = uni.getStorageSync('ConfigHttpIP') 
} 
if (uni.getStorageSync("ConfigWebsocketIP")) {
	defaultURL_Signalr = uni.getStorageSync('ConfigWebsocketIP') 
}
store.commit('setBaseURL', defaultURL)
if (defaultURL) {
	store.commit('setHotUpdateUrls', defaultURL)
}
store.commit('setIsTest', false) //演示还是正式数据。用来设置图表数据是从测试json读取还是从接口读取。true 测试数据，从测试json读取。false 调接口的真实数据
Vue.prototype.$onLaunched = new Promise(resolve => {
	Vue.prototype.$isResolve = resolve
})
Vue.prototype.$http.setConfig((config) => {
	/* config 为默认全局配置*/
	let objIMS = {
		Identifier: UserCode,
		Authorization: "Bearer " + token
	}
	config.header = Object.assign({}, config.header, objIMS)
	config.baseURL = defaultURL
	return config
})
Vue.prototype.$httpS.setConfig((config) => { //signalr的接口
	/* config 为默认全局配置*/
	let objIMS = {
		Identifier: UserCode,
		Authorization: "Bearer " + token
	}
	config.header = Object.assign({}, config.header, objIMS)
	config.baseURL = defaultURL_Signalr
	return config
})

import {
	interceptors
} from "@/js_sdk/luch-request/core/interceptors.js"
interceptors()

App.mpType = 'app'

const app = new Vue({
	i18n,
	...App,
})
app.$mount()