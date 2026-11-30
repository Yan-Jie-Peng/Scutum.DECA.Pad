/** 设备单据列表：状态/部门共用逻辑（对齐 Web） */

export const INSP_STATUS_LIST = [
  { value: '100', label: '等待' },
  { value: '200', label: '作业中' },
  { value: '300', label: '待审核' },
  { value: '400', label: '已审核' },
]

export const MAINT_STATUS_LIST = [
  { value: '100', label: '等待' },
  { value: '200', label: '作业中' },
  { value: '300', label: '待审核' },
  { value: '400', label: '已审核' },
]

/** 故障登记列表投影状态 */
export const REPAIR_REQ_STATUS_LIST = [
  { value: '100', label: '待审核' },
  { value: '200', label: '已审核' },
  { value: '210', label: '处理中' },
  { value: '220', label: '待确认' },
  { value: '300', label: '已结案' },
]

/** 维修单五态 */
export const REPAIR_ORDER_STATUS_LIST = [
  { value: '100', label: '待审核' },
  { value: '150', label: '已审核' },
  { value: '200', label: '维修中' },
  { value: '300', label: '待确认' },
  { value: '400', label: '已完成' },
]

export function statusLabelOf(list, status) {
  const hit = (list || []).find((s) => s.value === String(status))
  return hit ? hit.label : '--'
}

export function statusBadgeClass(status) {
  const s = String(status)
  if (s === '100') return 'state-item-orange'
  if (s === '150' || s === '200') return 'state-item-purple'
  if (s === '210' || s === '220' || s === '300') return 'state-item-blue'
  if (s === '400') return 'state-item-green'
  return 'state-item-grey'
}

export function statusBorderClass(status) {
  const s = String(status)
  if (s === '100') return 'quality-card-border swipe-action-item-orange'
  if (s === '150' || s === '200') return 'quality-card-border swipe-action-item-purple'
  if (s === '210' || s === '220' || s === '300') return 'quality-card-border swipe-action-item-blue'
  if (s === '400') return 'quality-card-border swipe-action-item-green'
  return 'quality-card-border swipe-action-item-grey'
}

/** 维修单状态色：150 已审核用 purple，200 维修中 blue，300 待确认可用 purple 偏 cyan——Pad 用 blue/green 区分 */
export function repairOrderBadgeClass(status) {
  const s = String(status)
  if (s === '100') return 'state-item-orange'
  if (s === '150') return 'state-item-purple'
  if (s === '200') return 'state-item-blue'
  if (s === '300') return 'state-item-purple'
  if (s === '400') return 'state-item-green'
  return 'state-item-grey'
}

export function repairOrderBorderClass(status) {
  const s = String(status)
  if (s === '100') return 'quality-card-border swipe-action-item-orange'
  if (s === '150') return 'quality-card-border swipe-action-item-purple'
  if (s === '200') return 'quality-card-border swipe-action-item-blue'
  if (s === '300') return 'quality-card-border swipe-action-item-purple'
  if (s === '400') return 'quality-card-border swipe-action-item-green'
  return 'quality-card-border swipe-action-item-grey'
}

export function repairReqBadgeClass(status) {
  const s = String(status)
  if (s === '100') return 'state-item-orange'
  if (s === '200') return 'state-item-purple'
  if (s === '210') return 'state-item-blue'
  if (s === '220') return 'state-item-purple'
  if (s === '300') return 'state-item-grey'
  return 'state-item-grey'
}

export function repairReqBorderClass(status) {
  const s = String(status)
  if (s === '100') return 'quality-card-border swipe-action-item-orange'
  if (s === '200') return 'quality-card-border swipe-action-item-purple'
  if (s === '210') return 'quality-card-border swipe-action-item-blue'
  if (s === '220') return 'quality-card-border swipe-action-item-purple'
  if (s === '300') return 'quality-card-border swipe-action-item-grey'
  return 'quality-card-border swipe-action-item-grey'
}

/**
 * 拉取部门列表（无分页）
 * @param {object} vm vue 实例（需 $http / $isApiSuccess / $getApiData）
 */
export function fetchDepartmentList(vm) {
  return vm.$http.post('/api/MasterData/GetDepartmentList', JSON.stringify({})).then((res) => {
    if (!vm.$isApiSuccess(res)) return []
    const data = vm.$getApiData(res) || {}
    return Array.isArray(data) ? data : (data.Collection || [])
  }).catch(() => [])
}

/**
 * 无分页拉列表后按状态字段汇总条数
 * @param {object} vm
 * @param {string} apiPath
 * @param {Array} baseFilters 不含状态
 * @param {string} statusField
 * @param {Array<{value:string}>} statusList
 */
export function loadStatusCountsByList(vm, apiPath, baseFilters, statusField, statusList) {
  const body = {
    sortConditions: [],
    filterConditions: baseFilters || [],
  }
  return vm.$http.post(apiPath, JSON.stringify(body)).then((res) => {
    const map = { __all__: 0 }
    ;(statusList || []).forEach((s) => { map[s.value] = 0 })
    if (!vm.$isApiSuccess(res)) {
      vm.statusCountMap = map
      return map
    }
    const data = vm.$getApiData(res) || {}
    const list = Array.isArray(data) ? data : (data.Collection || [])
    list.forEach((row) => {
      const key = String(row[statusField])
      if (Object.prototype.hasOwnProperty.call(map, key)) map[key] += 1
    })
    map.__all__ = (statusList || []).reduce((sum, s) => sum + (map[s.value] || 0), 0)
    vm.statusCountMap = map
    return map
  }).catch(() => {
    const map = { __all__: 0 }
    ;(statusList || []).forEach((s) => { map[s.value] = 0 })
    vm.statusCountMap = map
    return map
  })
}
