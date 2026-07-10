import moment from '@/common/js/moment.js'

export function compareTime(time1, time2) {
	const t1 = (time1 || '00:00:00').split(':')
	const t2 = (time2 || '00:00:00').split(':')
	const seconds1 = t1[0] * 3600 + t1[1] * 60 + (t1[2] || 0) * 1
	const seconds2 = t2[0] * 3600 + t2[1] * 60 + (t2[2] || 0) * 1
	if (seconds1 < seconds2) return -1
	return 1
}

/**
 * 按当前时间匹配班次；跨天夜班且在 EndTime 之前时，排班日期为昨天。
 */
export function resolveCurrentShift(workShiftList, nowMoment) {
	const now = nowMoment || moment()
	const current = now.format('HH:mm:ss')
	let matched = null
	let scheduleDate = now.format('YYYY-MM-DD')

	for (let i = 0; i < (workShiftList || []).length; i++) {
		const item = workShiftList[i]
		const StartTime = item.StartTime
		const EndTime = item.EndTime
		if (!item.IsCrossDay) {
			const is1 = compareTime(current, StartTime)
			const is2 = compareTime(EndTime, current)
			if (is1 >= 1 && is2 >= 1) {
				matched = item
				break
			}
		} else {
			const inMorning = compareTime(EndTime, current) >= 1
			const inEvening = compareTime(current, StartTime) >= 1
			if (inMorning || inEvening) {
				matched = item
				if (inMorning) {
					scheduleDate = now.clone().subtract(1, 'days').format('YYYY-MM-DD')
				}
				break
			}
		}
	}

	return {
		workShift: matched,
		scheduleDate: scheduleDate,
		workShiftId: matched ? matched.WorkShiftId : null,
		workShiftName: matched ? matched.WorkShiftName : ''
	}
}

export function pickRow(row, pascalKey, camelKey) {
	if (!row) return undefined
	if (row[pascalKey] !== undefined && row[pascalKey] !== null && row[pascalKey] !== '') {
		return row[pascalKey]
	}
	return row[camelKey]
}

export function getShiftRunStatus(row) {
	const val = pickRow(row, 'ShiftRunStatus', 'shiftRunStatus')
	return val === undefined || val === null ? 0 : Number(val)
}
