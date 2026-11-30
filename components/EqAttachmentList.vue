<template>
	<view class="eq-attach-grid">
		<view
			v-for="(file, idx) in fileList"
			:key="'eq-img-' + idx + '-' + (file.ServerPath || file.url || idx)"
			class="eq-attach-item"
		>
			<image class="eq-attach-thumb" mode="aspectFill" :src="getUrl(file)" @tap="preview(idx)" />
			<view v-if="!disabled" class="eq-attach-del" @tap.stop="remove(idx)">×</view>
		</view>
		<view v-if="!disabled && remain > 0" class="eq-attach-add" @tap="choose">
			<text class="eq-attach-add-icon">+</text>
			<text class="eq-attach-add-text">上传</text>
		</view>
		<view v-if="disabled && !fileList.length" class="eq-attach-empty">暂无拍照信息</view>
	</view>
</template>

<script>
import { chooseAndUploadImages, resolveAttachmentUrl } from '@/common/js/eqAttachment.js'

export default {
  name: 'EqAttachmentList',
  props: {
    value: {
      type: Array,
      default() {
        return []
      },
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    sourceType: {
      type: String,
      default: '',
    },
    sourceId: {
      type: [Number, String],
      default: 0,
    },
    maxCount: {
      type: Number,
      default: 9,
    },
  },
  data() {
    return {
      uploading: false,
    }
  },
  computed: {
    fileList() {
      return Array.isArray(this.value) ? this.value : []
    },
    remain() {
      return Math.max(this.maxCount - this.fileList.length, 0)
    },
  },
  methods: {
    emitList(list) {
      this.$emit('input', list)
      this.$emit('change', list)
    },
    getUrl(file) {
      return resolveAttachmentUrl(this, file)
    },
    preview(index) {
      const urls = this.fileList.map((f) => this.getUrl(f)).filter(Boolean)
      if (!urls.length) return
      uni.previewImage({
        urls,
        current: urls[index] || urls[0],
      })
    },
    remove(index) {
      if (this.disabled) return
      const list = this.fileList.slice()
      if (index < 0 || index >= list.length) return
      list.splice(index, 1)
      this.emitList(list)
    },
    choose() {
      if (this.disabled || this.uploading || this.remain <= 0) return
      this.uploading = true
      chooseAndUploadImages({
        remain: this.remain,
        sourceType: this.sourceType,
        sourceId: this.sourceId,
        existing: this.fileList,
      }).then((list) => {
        const prevLen = this.fileList.length
        this.uploading = false
        if (list.length !== prevLen) {
          this.emitList(list)
        }
        if (list.length > prevLen) {
          uni.showToast({ title: '上传成功', icon: 'success' })
        }
      }).catch(() => {
        this.uploading = false
        uni.showToast({ title: '上传失败，请重新上传', icon: 'none' })
      })
    },
  },
}
</script>

<style scoped>
.eq-attach-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 10px;
	padding: 4px 0;
}

.eq-attach-item,
.eq-attach-add {
	position: relative;
	width: 88px;
	height: 88px;
	border-radius: 6px;
	overflow: hidden;
	box-sizing: border-box;
}

.eq-attach-thumb {
	width: 100%;
	height: 100%;
	background: #f5f5f5;
}

.eq-attach-del {
	position: absolute;
	top: 0;
	right: 0;
	width: 22px;
	height: 22px;
	line-height: 20px;
	text-align: center;
	background: rgba(0, 0, 0, 0.55);
	color: #fff;
	font-size: 16px;
	border-bottom-left-radius: 6px;
}

.eq-attach-add {
	border: 1px dashed #c0c4cc;
	background: #fafafa;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	color: #909399;
}

.eq-attach-add-icon {
	font-size: 28px;
	line-height: 1;
	margin-bottom: 2px;
}

.eq-attach-add-text {
	font-size: 12px;
	line-height: 1.2;
}

.eq-attach-empty {
	font-size: 13px;
	color: #999;
	line-height: 88px;
}
</style>
