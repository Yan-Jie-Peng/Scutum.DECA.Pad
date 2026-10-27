import Vue from 'vue'
import ModuleFunctionJson from "./ModuleFunction"
import moment from '@/common/js/moment.js'
import store from 'store'
//获取系统字典接口数据

// 统一取业务响应体（$http 返回 res，uni.request 返回 e0）
export function getApiBody(res) {
	return res && res.data != null ? res.data : res
}

export function isApiSuccess(res) {
	const body = getApiBody(res)
	return body && body.Status == 200
}

export function getApiData(res) {
	const body = getApiBody(res)
	if (!body) return null
	const data = body.Data
	if (data == null || data === 'null') return null
	return data
}

export function getDictionary(url, returnType) { //returnType=1 ,返回原本的格式；returnType=2，返回value和text的格式，下拉框用；
	return new Promise((resolve, reject) => {
		Vue.prototype.$http.post(url).then(res => {
			if (Vue.prototype.$isApiSuccess(res)) {
				let result = Vue.prototype.$getApiData(res)
				if (returnType == 1) {
					resolve(result)
				} else if (returnType == 2) {
					let arr = []
					result.forEach(item => {
						arr.push({
							value: parseInt(item.EnumValue),
							text: item.DisplayName
						})
					})
					resolve(arr)
				}
			} else {
				reject(Vue.prototype.$getApiBody(res))
			}
		})
	})

}


//获取是否有按钮权限
export function hasBtn(data) {
	let btnList = uni.getStorageSync("btnList") ? uni.getStorageSync("btnList") : []
	if (btnList.indexOf(data) >= 0) {
		return true
	} else {
		return false
	}
}
//接口返回message
export function errorMsg(data) {
	const body = getApiBody(data)
	const exMsg = body.ExMsg
	const exInnerMsg = body.ExInnerMsg
	const str1 = exMsg && exMsg.indexOf('.') > -1 ? this.$t('Service')[exMsg.split('.')[1]] : null
	const str2 = exInnerMsg && exInnerMsg.indexOf('.') > -1 ? this.$t('Service')[exInnerMsg.split('.')[1]] : null
	return str1 || str2 || exMsg || exInnerMsg || body.Message || data
}

//获取文件路径(传入接口返回的文件Attachment)
export function getPathByFile(file) {
	if (!file) {
		return
	}
	let ServerPath = file.ServerPath
	if (!ServerPath) {
		return
	}
	let newPath = ""
	let FileName = file.ServerFileName ? file.ServerFileName : file.FileName
	let name = FileName + file.FileType
	if (ServerPath.indexOf(name) == -1 && FileName && file.FileType) {
		newPath = this.$getPathByServerPath(ServerPath) + name
	} else {
		newPath = this.$getPathByServerPath(ServerPath)
	}
	return newPath
}
//获取文件路径(传入接口返回的ServerPath)
export function getPathByServerPath(ServerPath) {
	let baseFileURL = uni.getStorageSync('ConfigHttpIP') + "/"
	if (!ServerPath) {
		return
	}
	return baseFileURL + ServerPath.replace("/Upload/Attachment", "Files")
}
/** 细码未命中时，可回退认的旧粗码（后端补客户库前过渡用；补齐后删除此表） */
const LEGACY_RIGHT_FALLBACK = {
	Add: ['Edit'],
	Delete: ['Edit'],
	Import: ['Edit'],
	Report: ['Edit', 'Audit'],
	Close: ['Edit', 'Audit'],
	Enable: ['Edit', 'Audit'],
	UnEnable: ['Edit', 'Audit'],
	Export: ['View', 'Audit'],
	UnAudit: ['Audit'],
	Release: ['Audit'],
	UnRelease: ['Audit'],
	Obsolete: ['Audit'],
	Start: ['Audit', 'Exec'],
	Complete: ['Audit', 'Exec'],
	Submit: ['Audit'],
	UnSubmit: ['Audit'],
	Review: ['Audit'],
	Judge: ['Audit'],
	UnJudge: ['Audit'],
	ApplyFirstArticle: ['Edit'],
	ExemptFirstArticle: ['Edit'],
}

function resolveAclKeys(str) {
	const mapped = ModuleFunctionJson[str] || str
	const keys = [mapped]
	if (mapped !== str) keys.push(str)
	const parts = String(mapped).split('.')
	if (parts.length >= 3) {
		const right = parts[parts.length - 1]
		const prefix = parts.slice(0, -1).join('.') + '.'
		const legacy = LEGACY_RIGHT_FALLBACK[right] || []
		legacy.forEach(r => keys.push(prefix + r))
	}
	return keys
}

//根据acl权限，来判断操作按钮是否diabled
export function DisabledBtn(str) {
	if (store.state.accountCodeAdmin == uni.getStorageSync('userNameRE')) { //管理员拥有所有权限
		return false
	}
	const AclPermission = store.state.AclPermission
	if (!AclPermission) {
		return true
	}
	const keys = resolveAclKeys(str)
	for (let i = 0; i < keys.length; i++) {
		if (AclPermission[keys[i]]) {
			return false
		}
	}
	return true
}

//验证ip地址格式
export function IsIp(data) {
	let reg =
		/^(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])\.(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])\.(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])\.(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])$/
	return reg.test(data)
}
//验证端口号
export function IsPort(data) {
	let reg = /^([0-9])*$/g
	return reg.test(data)
}
//秒转为日，时，分，秒
export function secondsToDHMS(seconds) {
	// 计算天数
	const days = Math.floor(seconds / (24 * 3600));
	// 计算剩余的秒数
	seconds %= 24 * 3600;
	// 计算小时数
	const hours = Math.floor(seconds / 3600);
	// 计算剩余的秒数
	seconds %= 3600;
	// 计算分钟数
	const minutes = Math.floor(seconds / 60);
	// 计算剩余的秒数
	const remainingSeconds = seconds % 60;
	// 将数值转换为两位数的字符串
	const formatTime = (num) => (num < 10 ? '0' + num : num);
	let str = ""
	if (days > 0) {
		str = str + days + "天 "
	}
	if (hours > 0) {
		str = str + hours + "时 "
	}
	if (minutes > 0) {
		str = str + minutes + "分 "
	}
	if (remainingSeconds > 0) {
		str = str + remainingSeconds + "秒 "
	}
	if (str == "") {
		str = "0秒"
	}
	// 组合为DD:HH:MM:SS格式
	return str
}
//获取两个日期直接所有的日期
export function getDaysBetween(startDate, endDate) {
	let daysList = [];
	let SDate = moment(startDate);
	let EDate = moment(endDate);
	let xt;
	daysList.push(SDate.format("YYYY-MM-DD"));
	while (SDate.add(1, "days").isBefore(EDate)) { // 注意这里add方法处理后SDate对象已经改变。      
		daysList.push(SDate.format("YYYY-MM-DD"));
	}
	daysList.push(EDate.format("YYYY-MM-DD"));
	return daysList
}
//将数组arr里面的属性值相同的合并到一个list里面
export function groupArr(arr, property) {
	const groups = arr.reduce((groups, item) => {
		const key = item[property];
		if (!groups[key]) {
			groups[key] = [];
		}
		groups[key].push(item);
		return groups;
	}, {})
	return groups
}