<template>
	<uni-data-picker
		class="eq-class-picker"
		:localdata="treeData"
		:placeholder="placeholder"
		:popup-title="popupTitle"
		:readonly="disabled"
		:clear-icon="!disabled"
		:border="true"
		:ellipsis="false"
		:modelValue="value"
		@update:modelValue="onInput"
		@change="onChange"
	/>
</template>

<script>
import { buildEqClassPickerData } from '@/common/js/eqClassTree.js'

export default {
  name: 'EqClassPicker',
  props: {
    value: {
      type: [Number, String],
      default: '',
    },
    classList: {
      type: Array,
      default() {
        return []
      },
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    placeholder: {
      type: String,
      default: '请选择设备分类',
    },
    popupTitle: {
      type: String,
      default: '请选择设备分类',
    },
  },
  computed: {
    treeData() {
      return buildEqClassPickerData(this.classList)
    },
  },
  methods: {
    onInput(val) {
      this.$emit('input', val)
      this.$emit('update:value', val)
    },
    onChange(e) {
      const selected = (e && e.detail && e.detail.value) || []
      const leaf = selected.length ? selected[selected.length - 1] : null
      // 清空时不要回退到旧 value，否则 × 清除会被立刻写回
      const id = leaf ? leaf.value : ''
      const name = leaf ? leaf.text : ''
      this.$emit('change', id, name, leaf || null)
    },
  },
}
</script>

<style scoped>
.eq-class-picker {
	width: 100%;
}
/* 对齐 uni-easyinput 边框；右侧预留叉/箭头位置 */
.eq-class-picker >>> .input-value,
.eq-class-picker /deep/ .input-value {
	position: relative;
	min-height: 35px;
	padding: 0 34px 0 10px;
	background-color: #fff;
	border: 1px solid #e5e5e5 !important;
	border-radius: 4px;
	box-sizing: border-box;
}
.eq-class-picker >>> .selected-area,
.eq-class-picker >>> .placeholder,
.eq-class-picker >>> .text-color,
.eq-class-picker /deep/ .selected-area,
.eq-class-picker /deep/ .placeholder,
.eq-class-picker /deep/ .text-color {
	font-size: 14px;
	line-height: 35px;
}
/* 清除叉固定贴右，与 easyinput 一致 */
.eq-class-picker >>> .input-value .icon-clear,
.eq-class-picker /deep/ .input-value .icon-clear,
.eq-class-picker >>> .input-value .arrow-area,
.eq-class-picker /deep/ .input-value .arrow-area {
	position: absolute;
	right: 5px;
	top: 0;
	bottom: 0;
	display: flex;
	align-items: center;
	margin: 0;
	padding: 0;
}
/* 弹层顶部路径：禁止被挤窄后从中间断行（生产制造 → 生产/制造） */
.eq-class-picker >>> .selected-item,
.eq-class-picker /deep/ .selected-item {
	flex-shrink: 0 !important;
	white-space: nowrap !important;
}
.eq-class-picker >>> .selected-item text,
.eq-class-picker /deep/ .selected-item text {
	white-space: nowrap !important;
	word-break: keep-all !important;
}
.eq-class-picker >>> .selected-item-text-overflow,
.eq-class-picker /deep/ .selected-item-text-overflow {
	width: auto !important;
	max-width: none !important;
}
</style>
