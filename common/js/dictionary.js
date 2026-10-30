/**
 * Pad 端字典读取（口径与 Web 端 src/utils/technicianDict.js 一致）
 *
 * 技术员字典按区域分开：字典分类 DictionaryIndex 中，每个区域各有一个技术员分类，
 * 编码形如 MS_Technician=冲压技术员、MP_Technician=五金加工技术员、PI_Technician=注塑技术员、
 * AP_Technician=自动组装技术员、ML_Technician=手工线技术员、SA_Technician=开关技术员、
 * TB_Technician=轨道端子技术员；
 * 技术员人名在 Dictionary 表，需先用该区域的 DictionaryIndexCode 找到分类，再取明细。
 */
import Vue from 'vue'

/** 区域 AreaCode → 该区域技术员字典分类编码（与 Web ipqcTemplateArea 的 AreaCode 对应） */
const AREA_TECHNICIAN_INDEX_CODE = {
	'35110100': 'MS_Technician', // 冲压
	'35110300': 'MP_Technician', // 五金加工
	'35110200': 'PI_Technician', // 注塑
	'35110001': 'AP_Technician', // 自动组装
	'35110000': 'ML_Technician', // 手工线
	'35110002': 'SA_Technician', // 开关
	'35110004': 'TB_Technician', // 轨道端子
}

const TECH_INDEX_RE = /technician$/i

const indexCache = {}
const itemCache = {}

function getHttp() {
	return Vue.prototype.$http
}

function pickList(res) {
	const body = Vue.prototype.$getApiBody ? Vue.prototype.$getApiBody(res) : (res && res.data)
	if (!body) return []
	const data = body.Data != null ? body.Data : body
	if (Array.isArray(data)) return data
	if (data && Array.isArray(data.Collection)) return data.Collection
	return []
}

function isSuccess(res) {
	return Vue.prototype.$isApiSuccess ? Vue.prototype.$isApiSuccess(res) : true
}

function normText(v) {
	return String(v == null ? '' : v).replace(/\s+/g, '')
}

function normAreaName(name) {
	return normText(name).replace(/(车间|区|部|组|中心|线体)$/g, '')
}

/** 加载字典分类（DictionaryIndex） */
function loadIndexList() {
	if (indexCache.list) return Promise.resolve(indexCache.list)
	if (indexCache.promise) return indexCache.promise
	indexCache.promise = Promise.resolve()
		.then(() => getHttp().get('/api/SystemMgmt/GetDictionaryIndexList'))
		.then((res) => {
			indexCache.list = isSuccess(res) ? pickList(res) : []
			indexCache.promise = null
			return indexCache.list
		})
		.catch(() => {
			indexCache.promise = null
			return []
		})
	return indexCache.promise
}

/** 加载某分类下的字典明细（Dictionary） */
function loadItems(indexId) {
	const key = String(indexId)
	if (itemCache[key]) return Promise.resolve(itemCache[key])
	// 字典项数量有限：不传分页，一次取全量
	return Promise.resolve()
		.then(() => getHttp().post('/api/SystemMgmt/GetDictionaryList', JSON.stringify({
			sortConditions: [{ FieldName: 'DictionaryCode', Operator: 'ASC' }],
			filterConditions: [
				{ FieldName: 'DictionaryIndexId', FieldValues: [indexId], Operator: 'Equals' },
			],
		})))
		.then((res) => {
			itemCache[key] = isSuccess(res) ? pickList(res) : []
			return itemCache[key]
		})
		.catch(() => [])
}

/** 在该区域找到对应的技术员字典分类：先按区域编码固定对应，再按区域名称比对 */
function findTechnicianIndex(indexes, areaCode, areaName) {
	const list = (indexes || []).filter((it) => {
		const code = it && it.DictionaryIndexCode != null ? String(it.DictionaryIndexCode).trim() : ''
		return !!code && TECH_INDEX_RE.test(code)
	})
	if (!list.length) return null
	const code = areaCode != null ? String(areaCode).trim() : ''
	const mapped = code ? AREA_TECHNICIAN_INDEX_CODE[code] : ''
	if (mapped) {
		const hit = list.find((it) => String(it.DictionaryIndexCode).trim().toUpperCase() === mapped.toUpperCase())
		if (hit) return hit
	}
	const name = normAreaName(areaName)
	if (name) {
		const hit = list.find((it) => {
			const base = normText(it.DictionaryIndexName).replace(/(技术员|技術員)$/g, '')
			return base && (base === name || base.indexOf(name) === 0 || name.indexOf(base) === 0)
		})
		if (hit) return hit
	}
	return list.length === 1 ? list[0] : null
}

/**
 * 取指定区域的技术员下拉数据（uni-data-select 用：{ value, text }）
 * value = DictionaryCode，text = DictionaryName
 * @param {{areaId?: string|number, areaCode?: string, areaName?: string}} area
 *   只传 areaId 时，会先查区域表拿到 AreaCode/AreaName 再定位技术员字典分类
 */
export function getTechnicianOptions(area) {
	const opts = area || {}
	const areaCode = opts.areaCode != null ? String(opts.areaCode).trim() : ''
	const areaName = opts.areaName != null ? String(opts.areaName).trim() : ''
	const areaId = opts.areaId != null ? String(opts.areaId).trim() : ''
	if (!areaCode && !areaName && areaId) {
		return loadAreaInfo(areaId).then((info) => getTechnicianOptions(info))
	}
	const cacheKey = areaCode + '|' + areaName
	if (itemCache['opt:' + cacheKey]) return Promise.resolve(itemCache['opt:' + cacheKey])
	return loadIndexList()
		.then((indexes) => {
			const index = findTechnicianIndex(indexes, areaCode, areaName)
			if (!index || index.DictionaryIndexId == null) return []
			return loadItems(index.DictionaryIndexId).then((items) => (items || []).map((it) => ({
				value: String(it.DictionaryCode == null ? '' : it.DictionaryCode).trim(),
				text: String(it.DictionaryName == null ? '' : it.DictionaryName).trim(),
			})).filter((it) => !!it.value))
		})
		.then((options) => {
			itemCache['opt:' + cacheKey] = options
			return options
		})
		.catch(() => [])
}

/** 区域 Id → { areaCode, areaName } */
export function loadAreaInfo(areaId) {
	const key = String(areaId == null ? '' : areaId)
	if (!key) return Promise.resolve({ areaCode: '', areaName: '' })
	if (itemCache['area:' + key]) return Promise.resolve(itemCache['area:' + key])
	return Promise.resolve()
		.then(() => getHttp().post('/api/FactoryModel/GetAreaList', JSON.stringify({
			FilterConditions: [
				{ FieldName: 'AreaId', FieldValues: [Number(key) || key], Operator: 'Equals' },
			],
		})))
		.then((res) => {
			const list = isSuccess(res) ? pickList(res) : []
			// 只认精确匹配：回退到 list[0] 可能拿到别的区域，导致技术员字典取错区域
			const hit = list.find((a) => String(a.AreaId) === key)
			const info = {
				areaCode: hit && hit.AreaCode != null ? String(hit.AreaCode).trim() : '',
				areaName: hit && hit.AreaName != null ? String(hit.AreaName).trim() : '',
			}
			itemCache['area:' + key] = info
			return info
		})
		.catch(() => ({ areaCode: '', areaName: '' }))
}
