import LangEn from './en.js'
import LangChs from './zh.js'
import Vue from 'vue'
import VueI18n from './vue-i18n'
Vue.use(VueI18n)
// const system_info = uni.getStorageSync('system_info')
// if (!system_info) {
// 	// 获取设备信息
// 	uni.getSystemInfo({
// 		success: function (res) {
// 			uni.setStorageSync('system_info', res);
// 		}
// 	})
// }
	// const cur_lang = system_info.language = 'zh-CN'
	 // const cur_lang ='zh-CN'
	const cur_lang = uni.getStorageSync('language')?uni.getStorageSync('language'):'zh-CN'
	const i18n = new VueI18n({
		locale: cur_lang || 'zh-CN',  // 默认选择的语言
		messages: {  
				'en': LangEn,
				'zh-CN': LangChs,
				'zh_CN': LangChs
			}
	})
	export default i18n