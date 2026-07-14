import Request from '@/js_sdk/luch-request/index.js' // 下载的插件
import Vue from 'vue'

const CLOUD_API_HOST = 'api.scutum.cloud'
const PRODUCTION_AREA_API_PREFIXES = [
	'/api/ordermgmt/',
	'/api/aps/',
	'/api/factorymodel/',
]

function isCloudApi(url = '') {
	return String(url).includes(CLOUD_API_HOST)
}

function isAdminUser() {
	const userCode = uni.getStorageSync('UserCode') || ''
	const accountCodeAdmin = (Vue.prototype.$store && Vue.prototype.$store.state.accountCodeAdmin) || 'admin'
	return userCode === accountCodeAdmin
		|| userCode.toUpperCase() === String(accountCodeAdmin).toUpperCase()
}

function shouldAttachProductionAreaHeader(url = '') {
	const lower = String(url).toLowerCase()
	return PRODUCTION_AREA_API_PREFIXES.some(prefix => lower.includes(prefix))
}

function buildAreaHeader(areaIds = []) {
	const ids = (areaIds || []).filter(id => id > 0)
	return ids.length > 0 ? ids.join(',') : '0'
}

export function interceptors() {
	Vue.prototype.$http.interceptors.request.use((config) => { // 可使用async await 做异步操作
		var UserCode = uni.getStorageSync('UserCode');
		var token = uni.getStorageSync('token');
		let obj1 = {
			Identifier: UserCode,
			Authorization: "Bearer " + token
		}
		const requestUrl = (config && (config.url || (config.config && config.config.url))) || ''
		if (!isCloudApi(requestUrl) && !isAdminUser() && shouldAttachProductionAreaHeader(requestUrl)) {
			const areaIds = (Vue.prototype.$store && Vue.prototype.$store.state.orderMgmtAreaIds) || []
			obj1.Area = buildAreaHeader(areaIds)
		}
		config.header = Object.assign({}, obj1, config.header)
		return config
	}, config => { // 可使用async await 做异步操作
		return Promise.reject(config)
	})

	Vue.prototype.$http.interceptors.response.use((response) => {
		/* 对响应成功做点什么 可使用async await 做异步操作*/
		if (response.header && response.header.authorization) { //生成新的token
			let token = response.header.authorization
			uni.setStorageSync('token', token);
		}
		return response
	}, (response) => {
		/*  对响应错误做点什么 （statusCode !== 200）*/
		return Promise.reject(response)
	})
}
