<template>
	<uni-popup ref="popup" type="bottom" background-color="transparent" @maskClick="close">
		<view class="tech-sheet">
			<view class="tech-sheet-handle"></view>
			<view class="tech-sheet-head">
				<view class="tech-sheet-head-main">
					<text class="tech-sheet-title">{{ title }}</text>
					<text v-if="subtitle" class="tech-sheet-sub">{{ subtitle }}</text>
				</view>
				<view class="tech-sheet-close" @click="close">
					<text class="tech-sheet-close-icon">×</text>
				</view>
			</view>

			<scroll-view scroll-y class="tech-sheet-body">
				<view
					v-for="item in options"
					:key="item.value"
					class="tech-row"
					:class="{ 'is-active': item.value === selected }"
					@click="select(item)"
				>
					<view class="tech-row-main">
						<text class="tech-row-name">{{ item.text || item.value }}</text>
						<text v-if="item.value && item.text && item.value !== item.text" class="tech-row-code">{{ item.value }}</text>
					</view>
					<view class="tech-row-check" :class="{ 'is-on': item.value === selected }">
						<text v-if="item.value === selected" class="tech-row-check-icon">✓</text>
					</view>
				</view>
				<view v-if="!options.length" class="tech-empty">{{ emptyText }}</view>
			</scroll-view>

			<view class="tech-sheet-foot">
				<view class="tech-btn tech-btn-cancel" @click="close">取消</view>
				<view class="tech-btn tech-btn-ok" :class="{ 'is-disabled': saving }" @click="confirm">
					{{ confirmText }}
				</view>
			</view>
		</view>
	</uni-popup>
</template>

<script>
export default {
  name: 'TechnicianSelectPopup',
  props: {
    title: { type: String, default: '选择技术员' },
    confirmText: { type: String, default: '确定' },
    emptyText: { type: String, default: '该区域暂未配置技术员' }
  },
  data() {
    return {
      options: [],
      subtitle: '',
      selected: '',
      saving: false
    };
  },
  methods: {
    /**
     * 打开选择弹层
     * @param {{ options?: Array<{value:string,text:string}>, subtitle?: string, value?: string, saving?: boolean }} payload
     */
    open(payload) {
      const opts = payload || {};
      this.options = Array.isArray(opts.options) ? opts.options : [];
      this.subtitle = opts.subtitle || '';
      this.selected = opts.value || '';
      this.saving = !!opts.saving;
      // 只有一个可选时默认选中，少点一次
      if (!this.selected && this.options.length === 1) this.selected = this.options[0].value;
      this.$refs.popup && this.$refs.popup.open();
    },
    close() {
      this.$refs.popup && this.$refs.popup.close();
      this.$emit('cancel');
    },
    select(item) {
      if (!item) return;
      this.selected = item.value === this.selected ? '' : item.value;
    },
    confirm() {
      if (this.saving) return;
      const hit = this.options.find((o) => o.value === this.selected);
      this.$refs.popup && this.$refs.popup.close();
      this.$emit('confirm', this.selected || '', hit || null);
    }
  }
};
</script>

<style scoped>
.tech-sheet {
	background-color: #ffffff;
	border-top-left-radius: 16px;
	border-top-right-radius: 16px;
	box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.08);
	display: flex;
	flex-direction: column;
	max-height: 70vh;
}

.tech-sheet-handle {
	width: 36px;
	height: 4px;
	border-radius: 2px;
	background-color: #e0e3e8;
	margin: 8px auto 4px;
	flex-shrink: 0;
}

.tech-sheet-head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	padding: 8px 16px 12px;
	border-bottom: 1px solid #f0f1f3;
	flex-shrink: 0;
}

.tech-sheet-head-main {
	display: flex;
	flex-direction: column;
	min-width: 0;
}

.tech-sheet-title {
	font-size: 17px;
	font-weight: bold;
	color: #1f2329;
	line-height: 24px;
}

.tech-sheet-sub {
	margin-top: 2px;
	font-size: 12px;
	color: #8a9099;
	line-height: 18px;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.tech-sheet-close {
	width: 32px;
	height: 32px;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.tech-sheet-close-icon {
	font-size: 22px;
	line-height: 22px;
	color: #a8adb5;
}

.tech-sheet-body {
	flex: 1;
	min-height: 0;
	max-height: 46vh;
	padding: 4px 16px;
	box-sizing: border-box;
}

.tech-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 14px 12px;
	margin: 6px 0;
	border: 1px solid #eceef1;
	border-radius: 10px;
	background-color: #fafbfc;
}

.tech-row.is-active {
	border-color: var(--color-theme1, #a72126);
	background-color: rgba(167, 33, 38, 0.06);
}

.tech-row-main {
	display: flex;
	flex-direction: column;
	min-width: 0;
	flex: 1;
}

.tech-row-name {
	font-size: 16px;
	color: #1f2329;
	line-height: 22px;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.tech-row.is-active .tech-row-name {
	font-weight: bold;
	color: var(--color-theme1, #a72126);
}

.tech-row-code {
	margin-top: 2px;
	font-size: 12px;
	color: #9aa0a8;
	line-height: 16px;
}

.tech-row-check {
	width: 22px;
	height: 22px;
	border-radius: 50%;
	border: 1px solid #d3d7de;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	margin-left: 12px;
	background-color: #ffffff;
}

.tech-row-check.is-on {
	border-color: var(--color-theme1, #a72126);
	background-color: var(--color-theme1, #a72126);
}

.tech-row-check-icon {
	color: #ffffff;
	font-size: 14px;
	line-height: 14px;
}

.tech-empty {
	padding: 28px 0;
	text-align: center;
	font-size: 14px;
	color: #9aa0a8;
}

.tech-sheet-foot {
	display: flex;
	gap: 10px;
	padding: 12px 16px 16px;
	border-top: 1px solid #f0f1f3;
	flex-shrink: 0;
}

.tech-btn {
	flex: 1;
	height: 44px;
	line-height: 44px;
	text-align: center;
	border-radius: 22px;
	font-size: 16px;
}

.tech-btn-cancel {
	background-color: #f1f3f5;
	color: #4e5969;
}

.tech-btn-ok {
	background-color: var(--color-theme1, #a72126);
	color: #ffffff;
}

.tech-btn-ok.is-disabled {
	opacity: 0.6;
}
</style>
