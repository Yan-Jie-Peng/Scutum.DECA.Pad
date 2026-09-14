/** 质检类型展示名（菜单 / 列表 / 详情标题） */
export const QUALITY_TYPE_LABELS = {
  1000: 'IPQC-首件检',
  1100: 'IPQC-巡检',
  1200: 'FQC-最终检'
};

/** FQC 业务常量（与 Web Order.vue 一致） */
export const STAGE_IPQC = 2000;
export const STAGE_FQC = 3000;
export const INSP_TYPE_FIRST = 1000;
export const INSP_TYPE_PATROL = 1100;
/** 菜单入口 qualityType，对应 FQC-最终检 */
export const MENU_TYPE_FQC = 1200;
/** FQC 创建单据使用的检验类型：全检 */
export const INSP_TYPE_FULL = 1300;
export const ORDER_TYPE_INSP = 1040;
/** FQC 质检单单号规则 */
export const ORDER_TYPE_FQC_INSP = 1048;
export const ORDER_TYPE_PROD_CPLT = 1011;

export function getQualityTypeLabel(inspType) {
  const key = Number(inspType);
  return QUALITY_TYPE_LABELS[key] || '';
}

export function getQualityListTitle(inspType) {
  const label = getQualityTypeLabel(inspType);
  return label ;
}

export function isFqcMenuType(qualityType) {
  return String(qualityType) === String(MENU_TYPE_FQC);
}

/** 首件检 */
export function isFirstArticleType(inspType) {
  return String(inspType) === String(INSP_TYPE_FIRST);
}

/** 巡检 */
export function isPatrolType(inspType) {
  return String(inspType) === String(INSP_TYPE_PATROL);
}

/** 首件检 / 巡检（同一套工单检验逻辑） */
export function isIpqcWorkOrderType(inspType) {
  return isFirstArticleType(inspType) || isPatrolType(inspType);
}

/** 当天批次号 YYYYMMDD */
export function defaultBatchNo(momentFn) {
  if (momentFn) return momentFn().format('YYYYMMDD');
  const d = new Date();
  const y = d.getFullYear();
  const m = ('0' + (d.getMonth() + 1)).slice(-2);
  const day = ('0' + d.getDate()).slice(-2);
  return '' + y + m + day;
}

/**
 * 质检规程完整显示名，对齐 Web：过程检(IPQC)-首件检-S2-1.0
 * @param {string} inspTypeText 检验类型 DisplayName
 * @param {object} sip SIP 对象或含 SipName/Version 的简对象
 */
export function formatSipDisplayName(inspTypeText, sip) {
  if (!sip) return inspTypeText || '';
  if (sip.DisplayName) return sip.DisplayName;
  if (sip.SipFullName) return sip.SipFullName;
  const name = sip.SipName || sip.Name || '';
  const ver = sip.Version || sip.SipVersion || sip.VersionNo || sip.Rev || '';
  if (inspTypeText && name && name.indexOf(inspTypeText) === 0) {
    if (ver && name.indexOf(String(ver)) < 0) return name + '-' + ver;
    return name;
  }
  const parts = [];
  if (inspTypeText) parts.push(inspTypeText);
  if (name) parts.push(name);
  if (ver) parts.push(ver);
  return parts.join('-');
}

/**
 * 工单 IPQC 结果展示：
 * 已审核 → 合格/不合格；状态 0 → 待检；其它未审核 → 检验中
 */
export function resolveInspOrderResultValue(item) {
  if (!item) return null;
  if (item.Result != null && item.Result !== '') return item.Result;
  if (item.InspResult != null && item.InspResult !== '') return item.InspResult;
  return null;
}

export function getInspOrderResultText(item) {
  if (!item) return '待检';
  const status = Number(item.InspOrderStatus);
  if (status === 200) {
    const raw = resolveInspOrderResultValue(item);
    const r = Number(raw);
    if (r === 1) return '合格';
    if (r === -1) return '不合格';
    if (item.ResultName) return item.ResultName;
    if (item.ResultDisplayName) return item.ResultDisplayName;
    if (item.InspResultName) return item.InspResultName;
    if (!Number.isNaN(r) && raw !== null && raw !== '') {
      return r > 0 ? '合格' : (r < 0 ? '不合格' : '--');
    }
    return '--';
  }
  if (status === 0) return '待检';
  return '检验中';
}

/** 待检紫 / 检验中橙 / 合格绿 / 不合格红 */
export function getInspOrderResultClass(item) {
  if (!item) return 'state-item-purple';
  const status = Number(item.InspOrderStatus);
  if (status === 200) {
    const text = getInspOrderResultText(item);
    if (text === '不合格' || String(text).indexOf('不合格') >= 0) return 'state-item-red';
    if (text === '合格' || String(text).indexOf('合格') >= 0) return 'state-item-green';
    const r = Number(resolveInspOrderResultValue(item));
    if (r === 1 || r > 0) return 'state-item-green';
    if (r === -1 || r < 0) return 'state-item-red';
    return 'state-item-gray';
  }
  if (status === 0) return 'state-item-purple';
  return 'state-item-orange';
}

/** 已审核卡片印章：有明确合格/不合格结果时返回文案，否则空 */
export function getInspOrderResultStampText(item) {
  if (!item || Number(item.InspOrderStatus) !== 200) return '';
  const text = getInspOrderResultText(item);
  if (!text || text === '--' || text === '待检' || text === '检验中') return '';
  return text;
}

export function getInspOrderResultStampClass(item) {
  const text = getInspOrderResultStampText(item);
  if (!text) return '';
  if (String(text).indexOf('合格') >= 0) return 'insp-result-stamp-ok';
  return 'insp-result-stamp-ng';
}

/** 从判定结果字典构建 RawValue -> DisplayName 映射（4 种判定结果） */
export function buildResultTextMap(resultList) {
  const map = {};
  (resultList || []).forEach((x) => {
    const v = x.RawValue != null ? x.RawValue : x.EnumValue;
    const text = x.DisplayName != null ? x.DisplayName : x.DisplayText;
    if (v != null && text) map[String(v)] = text;
  });
  return map;
}

/**
 * FQC 检测结果文本：
 * 未判定（0/100）显示 '-'；已判定（110）/已审核（200）显示判定结果（4 种）
 */
export function getFqcResultText(item, resultTextMap) {
  if (!item) return '-';
  const status = Number(item.InspOrderStatus);
  if (status !== 110 && status !== 200) return '-';
  const raw = resolveInspOrderResultValue(item);
  if (raw == null || raw === '') return '-';
  if (resultTextMap && resultTextMap[String(raw)]) return resultTextMap[String(raw)];
  const r = Number(raw);
  if (r === 1) return '合格';
  if (r === -1) return '不合格';
  if (item.ResultName) return item.ResultName;
  if (item.ResultDisplayName) return item.ResultDisplayName;
  if (item.InspResultName) return item.InspResultName;
  return String(raw);
}

/** 判定结果是否合格（合格绿，其余红） */
export function isQualifiedResult(item, resultTextMap) {
  const raw = resolveInspOrderResultValue(item);
  if (raw == null || raw === '') return false;
  if (resultTextMap && resultTextMap[String(raw)] === '合格') return true;
  return Number(raw) === 1;
}

/** FQC 已审核印章文案：仅已审核且结果非空 */
export function getFqcResultStampText(item, resultTextMap) {
  if (!item || Number(item.InspOrderStatus) !== 200) return '';
  const text = getFqcResultText(item, resultTextMap);
  if (!text || text === '-') return '';
  return text;
}

/** FQC 印章颜色：合格绿，其余红 */
export function getFqcResultStampClass(item, resultTextMap) {
  const text = getFqcResultStampText(item, resultTextMap);
  if (!text) return '';
  return isQualifiedResult(item, resultTextMap) ? 'insp-result-stamp-ok' : 'insp-result-stamp-ng';
}

export function formatDefectOption(d) {
  if (!d) return '';
  return [d.DefectClass, d.DefectCode, d.DefectName].filter(Boolean).join(' / ') || (d.DefectName || '');
}

export function buildFqcDefectPayload(rows) {
  return (rows || [])
    .filter((d) => d.DefectId)
    .map((d) => ({
      InspOrderDefectDetailId: d.InspOrderDefectDetailId || 0,
      DefectId: d.DefectId,
      Quantity: Number(d.Quantity) || 0
    }));
}

/**
 * @returns {string|null} 错误文案；null 表示通过
 */
export function validateFqcQtyAndDefects(qualified, unqualified, defectRows) {
  const q = Number(qualified) || 0;
  const u = Number(unqualified) || 0;
  if (q + u <= 0) return '请填写检测数量';
  const allRows = defectRows || [];
  if (allRows.some((d) => !d.DefectId)) return '请选择不良原因';
  for (let i = 0; i < allRows.length; i++) {
    const qty = Number(allRows[i].Quantity);
    if (!qty || qty <= 0) return (i + 1) + '行，缺陷数量不能为空或为0';
    if (qty > u) return (i + 1) + '行，缺陷数量不能大于不合格数量';
  }
  return null;
}
