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

/** 已审核单据 Result → 合格/不合格；其它状态 → 待检验 */
export function getInspOrderResultText(item) {
  if (!item) return '待检验';
  if (Number(item.InspOrderStatus) !== 200) return '待检验';
  const r = Number(item.Result);
  if (r === 1) return '合格';
  if (r === -1) return '不合格';
  if (item.ResultName) return item.ResultName;
  if (item.ResultDisplayName) return item.ResultDisplayName;
  return r > 0 ? '合格' : (r < 0 ? '不合格' : '--');
}

export function formatDefectOption(d) {
  if (!d) return '';
  return [d.DefectClass, d.DefectName].filter(Boolean).join(' / ') || (d.DefectName || '');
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
  const rows = allRows.filter((d) => d.DefectId);
  if (rows.length) {
    const defectQty = rows.reduce((sum, d) => sum + (Number(d.Quantity) || 0), 0);
    if (defectQty <= 0) return '请填写缺陷数量';
    if (defectQty !== u) return '缺陷数量须等于不合格数量';
  }
  return null;
}
