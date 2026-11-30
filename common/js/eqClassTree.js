/** 设备分类扁平列表 → uni-data-picker 树（text/value/children） */

function normalizeParentId(item) {
  const pid = item && (item.ParentId != null ? item.ParentId : item.EqClassParentId)
  if (pid == null || pid === '' || pid === 0 || pid === '0') return 0
  return pid
}

/**
 * @param {Array} list GetEqClassList 返回集合
 * @param {number|string} parentId
 * @returns {Array<{text:string,value:*,children?:Array}>}
 */
export function buildEqClassPickerData(list, parentId = 0) {
  const data = Array.isArray(list) ? list : []
  const isRoot = parentId === 0 || parentId === '' || parentId == null
  const children = data.filter((a) => {
    const pid = normalizeParentId(a)
    return pid == parentId || (isRoot && pid === 0)
  })

  return children.map((item) => {
    const kids = buildEqClassPickerData(data, item.EqClassId)
    const name = item.EqClassName || ''
    const node = {
      text: kids.length ? `${name}（${kids.length}）` : name,
      value: item.EqClassId,
    }
    if (kids.length) node.children = kids
    return node
  })
}

export function findEqClassName(list, id) {
  if (id == null || id === '') return ''
  const hit = (list || []).find((c) => c.EqClassId == id)
  return hit ? hit.EqClassName : ''
}
