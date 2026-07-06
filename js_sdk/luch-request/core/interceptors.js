import Request from '@/js_sdk/luch-request/index.js' // 下载的插件
import Vue from 'vue'
export function interceptors() {
	Vue.prototype.$http.interceptors.request.use((config) => { // 可使用async await 做异步操作
		var UserCode = uni.getStorageSync('UserCode');
		var token = uni.getStorageSync('token');
		let obj1 = {
			Identifier: UserCode,
			Authorization: "Bearer " + token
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
