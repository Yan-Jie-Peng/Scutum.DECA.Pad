import Request from '@/js_sdk/luch-request/index.js' // 下载的插件
import Vue from 'vue'
export function interceptors() {
	Vue.prototype.$http.interceptors.request.use((config) => { // 可使用async await 做异步操作
		// var UserCode = uni.getStorageSync('UserCode');
		var token = uni.getStorageSync('token');
		config.header.Authorization = "Bearer " + token
		// 演示custom 用处
		// if (config.custom.auth) {
		//   config.header.token = 'token'
		// }
		// if (config.custom.loading) {
		//  uni.showLoading()
		// }
		/**
		 /* 演示
		 if (!token) { // 如果token不存在，return Promise.reject(config) 会取消本次请求
		    return Promise.reject(config)
		  }
		 **/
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
		//  if (response.data.code !== 200) { // 服务端返回的状态码不等于200，则reject()
		//    return Promise.reject(response) // return Promise.reject 可使promise状态进入catch
		// if (response.config.custom.verification) { // 演示自定义参数的作用
		//   return response.data
		// }
		return response
	}, (response) => {
		/*  对响应错误做点什么 （statusCode !== 200）*/
		// uni.showToast({
		//     title: response.data.message,
		//     duration: 2000
		// });
		return response
		// return Promise.reject(response)
	})
}