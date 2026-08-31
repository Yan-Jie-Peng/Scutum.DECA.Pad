<template>
	<view class="knowledge-fab-root">
		<!-- 展开遮罩 -->
		<view v-if="expanded && !detailVisible" class="knowledge-mask" @tap="collapse" @touchmove.stop.prevent></view>

		<!-- 悬浮按钮 -->
		<view
			v-show="!expanded"
			class="knowledge-fab"
			:style="fabStyle"
			@touchstart.stop="onTouchStart"
			@touchmove.stop.prevent="onTouchMove"
			@touchend.stop="onTouchEnd"
			@touchcancel.stop="onTouchEnd"
		>
			<i class="scutumfont scutum-jiqiren fab-icon"></i>
		</view>

		<!-- 搜索面板 -->
		<view v-show="expanded && !detailVisible" class="knowledge-panel" :style="panelStyle">
			<view class="search-block">
				<view
					v-if="suggestUp && showSuggest && (suggestions.length || !searching)"
					class="suggest-list suggest-up"
				>
					<view v-if="!searching && !suggestions.length" class="suggest-empty">暂无匹配问题</view>
					<view
						v-for="item in suggestions"
						:key="item.QuestionId"
						class="suggest-item"
						@tap="openDetail(item)"
					>
						<i class="scutumfont scutum-sousuo suggest-icon"></i>
						<rich-text class="suggest-text" :nodes="highlightText(item.QuestionDescription)"></rich-text>
					</view>
				</view>

				<view class="search-bar">
					<input
						class="search-input"
						v-model="keyword"
						placeholder="搜索问题内容"
						confirm-type="search"
						@input="onKeywordInput"
						@confirm="onSend"
						@focus="onFocus"
					/>
					<view
						class="send-btn"
						:class="{ active: !!keyword.trim() }"
						@tap="onSend"
					>
						<i class="scutumfont scutum-xiangshang2"></i>
					</view>
				</view>

				<view
					v-if="!suggestUp && showSuggest && (suggestions.length || !searching)"
					class="suggest-list suggest-down"
				>
					<view v-if="!searching && !suggestions.length" class="suggest-empty">暂无匹配问题</view>
					<view
						v-for="item in suggestions"
						:key="'d-' + item.QuestionId"
						class="suggest-item"
						@tap="openDetail(item)"
					>
						<i class="scutumfont scutum-sousuo suggest-icon"></i>
						<rich-text class="suggest-text" :nodes="highlightText(item.QuestionDescription)"></rich-text>
					</view>
				</view>
			</view>
		</view>

		<!-- 详情弹层 -->
		<view v-if="detailVisible" class="detail-overlay" @tap="closeDetail" @touchmove.stop.prevent>
			<view class="detail-dialog" @tap.stop @touchmove.stop>
				<view class="detail-header">
					<i class="scutumfont scutum-delete detail-close" @tap="closeDetail"></i>
				</view>
				<view class="detail-scroll" :style="{ maxHeight: detailScrollHeight + 'px' }">
					<view v-if="detailLoading" class="detail-loading">加载中...</view>
					<template v-else-if="detail">
						<view class="detail-question">问题：{{ detail.QuestionDescription }}</view>
						<view class="detail-meta">
							<text>{{ detail.CreateUserName }}</text>
							<text class="meta-sep">·</text>
							<text>发布于 {{ formatDateTime(detail.CreateAt) }}</text>
							<view class="like-stat" :class="{ liked }" @tap="onToggleLike">
								<i class="scutumfont scutum-xihuan foot-icon"></i>
								<text class="like-num">{{ likeCount }}</text>
							</view>
						</view>
						<view v-if="questionImages.length" class="question-image-grid">
							<image
								v-for="(url, idx) in questionImages"
								:key="idx"
								:src="url"
								mode="aspectFill"
								class="question-thumb"
								@tap="previewImage(idx)"
							></image>
						</view>

						<view class="reply-panel">
							<view v-if="featuredAnswer" class="featured-answer">
								<view class="answer-meta">
									<text class="answer-author">{{ featuredAnswer.CreateUserName }}</text>
									<text class="meta-sep">·</text>
									<text>{{ formatDateTime(featuredAnswer.CreateAt) }}</text>
								</view>
								<view v-if="answerText(featuredAnswer)" class="answer-content">
									{{ answerText(featuredAnswer) }}
								</view>
								<view v-if="(featuredAnswer.Attachment || []).length" class="attach-list">
									<button
										v-for="(file, idx) in featuredAnswer.Attachment"
										:key="idx"
										class="attach-link-btn"
										plain
										hover-class="attach-link-hover"
										@tap.stop="openAttachment(file)"
									>{{ displayFileName(file) }}</button>
								</view>
							</view>
							<view v-else class="featured-empty">尚未形成精选回复，期待您的发表</view>

							<view class="reply-footer">
								<view class="reply-label">回复：</view>
								<textarea
									class="reply-textarea"
									v-model="replyContent"
									placeholder="请输入回复内容"
									maxlength="2000"
									:auto-height="true"
								></textarea>
								<view class="composer-upload">
									<view class="attach-upload-row">
										<view class="attach-upload-main">
											<button
												class="upload-attach-btn"
												:disabled="attachRemain <= 0 || attachUploading"
												:loading="attachUploading"
												@tap="chooseAttach"
											>上传附件</button>
											<view v-if="replyAttachments.length" class="attach-file-list">
												<view class="attach-file-item" v-for="(file, idx) in replyAttachments" :key="idx">
													<text class="attach-file-name">{{ file.FileName }}{{ file.FileType }}</text>
													<i class="scutumfont scutum-delete attach-file-del" @tap="removeAttachment(idx)"></i>
												</view>
											</view>
										</view>
										<view class="attach-upload-actions">
											<button
												class="mybutton reply-submit-btn"
												:loading="replySubmitting"
												:disabled="replySubmitting"
												@tap="submitReply"
											>发表回复</button>
										</view>
									</view>
									<text class="attach-tip">最多上传9个附件，支持图片/PDF/视频（图片≤10MB，PDF≤20MB，视频≤200MB）</text>
								</view>
							</view>
						</view>
					</template>
				</view>
			</view>
		</view>

		<uni-popup ref="msgPopup" type="message" class="knowledge-msg-popup">
			<uni-popup-message :type="msgType" :message="msgText"></uni-popup-message>
		</uni-popup>

		<view class="attach-video-mask" v-if="showAttachVideo" @tap="closeAttachVideo">
			<view class="attach-video-box" @tap.stop>
				<view class="attach-video-close" @tap="closeAttachVideo">×</view>
				<video class="attach-video" :src="attachVideoUrl" controls autoplay object-fit="contain"></video>
			</view>
		</view>
	</view>
</template>

<script>
import {
  getQuestionList,
  getQuestionById,
  createAnswer,
  formatDateTime,
  toggleQuestionAttend,
  isAttended,
  uploadAttachment,
  resolveFileExtension
} from '@/common/js/qaQuestionApi.js';
import { chooseAppFiles } from '@/common/js/chooseAppFile.js';

const STORAGE_KEY = 'qa-knowledge-fab-top';
const FAB_SIZE = 52;
const EDGE = 24;
const TAB_BAR = 80;
const DEBOUNCE_MS = 300;
const MAX_ATTACH = 9;

export default {
  name: 'KnowledgeFab',
  data() {
    return {
      top: null,
      windowHeight: 600,
      safeBottom: 0,
      dragging: false,
      moved: false,
      startY: 0,
      startTop: 0,
      expanded: false,
      keyword: '',
      suggestions: [],
      searching: false,
      showSuggest: false,
      suggestUp: false,
      searchTimer: null,
      searchSeq: 0,
      detailVisible: false,
      detailLoading: false,
      detail: null,
      replyContent: '',
      replyAttachments: [],
      replySubmitting: false,
      likeLoading: false,
      attachUploading: false,
      showAttachVideo: false,
      attachVideoUrl: '',
      msgType: '',
      msgText: '',
      detailScrollHeight: 480
    };
  },
  computed: {
    fabStyle() {
      const t = this.top != null ? this.top : this.defaultTop;
      return {
        top: t + 'px',
        right: EDGE + 'px'
      };
    },
    panelStyle() {
      const t = this.top != null ? this.top : this.defaultTop;
      return {
        top: t + 'px',
        right: EDGE + 'px'
      };
    },
    defaultTop() {
      const max = this.windowHeight - FAB_SIZE - TAB_BAR - this.safeBottom - EDGE;
      return Math.max(EDGE, max);
    },
    featuredAnswer() {
      const list = (this.detail && this.detail.Answer) || [];
      return list.find((a) => a && a.IsStandardAnswer) || null;
    },
    questionImages() {
      return ((this.detail && this.detail.Attachment) || [])
        .map((a) => this.resolveFileUrl(a))
        .filter(Boolean);
    },
    likeCount() {
      return ((this.detail && this.detail.QuestionAttention) || []).length;
    },
    liked() {
      return isAttended(this.detail, uni.getStorageSync('UserId'));
    },
    attachRemain() {
      return Math.max(0, MAX_ATTACH - this.replyAttachments.length);
    }
  },
  mounted() {
    this.initLayout();
    this.restoreTop();
    // #ifdef H5
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this.onResize);
    }
    // #endif
  },
  beforeDestroy() {
    this.clearSearchTimer();
    // #ifdef H5
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.onResize);
    }
    // #endif
  },
  methods: {
    formatDateTime,
    initLayout() {
      const sys = uni.getSystemInfoSync();
      this.windowHeight = sys.windowHeight || sys.screenHeight || 600;
      this.safeBottom = (sys.safeAreaInsets && sys.safeAreaInsets.bottom) || 0;
      this.detailScrollHeight = Math.floor(this.windowHeight * 0.72);
    },
    getUserId() {
      return Number(uni.getStorageSync('UserId')) || 0;
    },
    answerText(ans) {
      return (ans && ans.AnswerContent) || '';
    },
    displayFileName(file) {
      if (!file) return '附件';
      const name = file.FileName || '';
      const type = file.FileType || '';
      if (name && type && name.indexOf('.') === -1) return name + type;
      return name || '附件';
    },
    resolveUrl(url) {
      if (!url) return '';
      if (
        url.indexOf('blob:') === 0 ||
        url.indexOf('http://') === 0 ||
        url.indexOf('https://') === 0 ||
        url.indexOf('data:') === 0
      ) {
        return url;
      }
      return this.$getPathByServerPath(url);
    },
    resolveFileUrl(file) {
      if (!file) return '';
      if (file.ServerPath) {
        const byServerPath = this.resolveUrl(file.ServerPath);
        if (byServerPath) return byServerPath;
      }
      if (this.$getPathByFile) {
        return this.$getPathByFile(file) || '';
      }
      return '';
    },
    getAttachmentKind(file) {
      const fullName = `${file.FileName || ''}${file.FileType || ''}`;
      return this.detectFileKind(fullName)
        || this.detectFileKind(file.FileType || '')
        || this.detectFileKind(file.ServerPath || '')
        || this.detectFileKind(file.ServerFileName || '');
    },
    clampTop(top) {
      const min = EDGE;
      const max = Math.max(min, this.windowHeight - FAB_SIZE - TAB_BAR - this.safeBottom - EDGE);
      return Math.min(Math.max(min, top), max);
    },
    restoreTop() {
      const saved = uni.getStorageSync(STORAGE_KEY);
      if (saved != null && saved !== '') {
        const n = Number(saved);
        if (!Number.isNaN(n)) {
          this.top = this.clampTop(n);
          return;
        }
      }
      this.top = this.defaultTop;
    },
    onResize() {
      this.initLayout();
      this.top = this.clampTop(this.top != null ? this.top : this.defaultTop);
      uni.setStorageSync(STORAGE_KEY, String(this.top));
      this.updateSuggestDirection();
    },
    onTouchStart(e) {
      if (this.expanded) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      this.dragging = true;
      this.moved = false;
      this.startY = touch.clientY;
      this.startTop = this.top != null ? this.top : this.defaultTop;
    },
    onTouchMove(e) {
      if (!this.dragging) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      const dy = touch.clientY - this.startY;
      if (Math.abs(dy) > 4) this.moved = true;
      this.top = this.clampTop(this.startTop + dy);
    },
    onTouchEnd() {
      if (!this.dragging) return;
      this.dragging = false;
      if (this.moved) {
        if (this.top != null) uni.setStorageSync(STORAGE_KEY, String(this.top));
        return;
      }
      this.onFabClick();
    },
    onFabClick() {
      this.resetSearch();
      this.expanded = true;
      this.$nextTick(() => this.updateSuggestDirection());
    },
    collapse() {
      this.expanded = false;
      this.resetSearch();
    },
    resetSearch() {
      this.clearSearchTimer();
      this.keyword = '';
      this.suggestions = [];
      this.showSuggest = false;
      this.searching = false;
      this.searchSeq += 1;
    },
    updateSuggestDirection() {
      const fabTop = this.top != null ? this.top : this.defaultTop;
      this.suggestUp = fabTop > this.windowHeight * 0.55;
    },
    onFocus() {
      this.updateSuggestDirection();
      if ((this.keyword || '').trim()) this.showSuggest = true;
    },
    onKeywordInput() {
      this.clearSearchTimer();
      const text = (this.keyword || '').trim();
      if (!text) {
        this.suggestions = [];
        this.showSuggest = false;
        this.searching = false;
        return;
      }
      this.showSuggest = true;
      this.updateSuggestDirection();
      this.searchTimer = setTimeout(() => {
        this.fetchSuggestions(text);
      }, DEBOUNCE_MS);
    },
    clearSearchTimer() {
      if (this.searchTimer) {
        clearTimeout(this.searchTimer);
        this.searchTimer = null;
      }
    },
    fetchSuggestions(keyword) {
      const seq = ++this.searchSeq;
      this.searching = true;
      getQuestionList(this, {
        PageIndex: 1,
        PageSize: 10,
        Keyword: keyword
      }).then((res) => {
        if (seq !== this.searchSeq) return;
        this.searching = false;
        if (this.$isApiSuccess(res)) {
          this.suggestions = (this.$getApiData(res) || {}).Collection || [];
        } else {
          this.suggestions = [];
        }
      }).catch(() => {
        if (seq !== this.searchSeq) return;
        this.searching = false;
        this.suggestions = [];
      });
    },
    onSend() {
      const text = (this.keyword || '').trim();
      if (!text) return;
      this.showSuggest = true;
      this.updateSuggestDirection();
      this.fetchSuggestions(text);
    },
    escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    },
    highlightText(text) {
      const raw = text || '';
      const kw = (this.keyword || '').trim();
      if (!kw) return this.escapeHtml(raw);
      const escaped = this.escapeHtml(raw);
      const kwEsc = this.escapeHtml(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try {
        return escaped.replace(new RegExp(`(${kwEsc})`, 'gi'), '<span style="color:#a72126;">$1</span>');
      } catch (e) {
        return escaped;
      }
    },
    openDetail(item) {
      if (!item || !item.QuestionId) return;
      this.collapse();
      this.detailVisible = true;
      this.detail = null;
      this.detailLoading = true;
      this.replySubmitting = false;
      this.resetReplyForm();
      getQuestionById(this, item.QuestionId).then((res) => {
        this.detailLoading = false;
        if (this.$isApiSuccess(res)) {
          this.detail = this.$getApiData(res) || item;
        } else {
          this.detail = item;
          this.showToast('error', '加载失败');
        }
      }).catch(() => {
        this.detailLoading = false;
        this.detail = item;
        this.showToast('error', '加载失败');
      });
    },
    closeDetail() {
      uni.hideLoading();
      this.attachUploading = false;
      this.detailVisible = false;
      this.onDetailClosed();
    },
    onDetailClosed() {
      this.detail = null;
      this.replySubmitting = false;
      this.resetReplyForm();
    },
    resetReplyForm() {
      this.replyContent = '';
      this.replyAttachments = [];
      this.attachUploading = false;
    },
    chooseAttach() {
      if (this.attachRemain <= 0 || this.attachUploading) return;
      chooseAppFiles(this.attachRemain).then((files) => {
        files.forEach((file) => {
          const kind = this.detectFileKind(file.name);
          if (!kind) {
            uni.showToast({ title: '不支持的附件格式', icon: 'none' });
            return;
          }
          if (!this.validateAttachment(file.name, file.size, kind)) return;
          this.uploadOneAttachment(file.path, file.name, kind);
        });
      }).catch((err) => {
        const msg = String((err && err.message) || (err && err.errMsg) || '');
        if (msg === 'cancel' || msg.indexOf('cancel') > -1) return;
        uni.showToast({ title: '选择文件失败', icon: 'none' });
      });
    },
    previewImage(index) {
      if (!this.questionImages.length) return;
      uni.previewImage({
        current: index,
        urls: this.questionImages
      });
    },
    openAttachment(file) {
      if (!file) return;
      const url = this.resolveFileUrl(file);
      if (!url) {
        uni.showToast({ title: '无法打开附件', icon: 'none' });
        return;
      }
      const kind = this.getAttachmentKind(file);
      if (kind === 'video') {
        this.openAttachVideo(url);
        return;
      }
      // #ifdef H5
      window.open(url, '_blank');
      return;
      // #endif
      // #ifndef H5
      this.openFileOnDevice(url, file, kind);
      // #endif
    },
    openAttachVideo(url) {
      if (!url) {
        uni.showToast({ title: '未找到视频地址', icon: 'none' });
        return;
      }
      this.attachVideoUrl = url;
      this.showAttachVideo = true;
    },
    closeAttachVideo() {
      this.showAttachVideo = false;
      this.attachVideoUrl = '';
    },
    openFileOnDevice(url, file, kind) {
      if (kind === 'image') {
        uni.previewImage({
          urls: [url],
          current: url,
          fail: () => this.downloadAndOpenFile(url, file, kind)
        });
        return;
      }
      // #ifdef APP-PLUS
      plus.runtime.openFile(url, {}, (err) => {
        if (err) this.downloadAndOpenFile(url, file, kind);
      });
      // #endif
      // #ifndef APP-PLUS
      this.downloadAndOpenFile(url, file, kind);
      // #endif
    },
    downloadAndOpenFile(url, file, kind) {
      uni.showLoading({ title: '打开中...', mask: true });
      const header = {};
      const token = uni.getStorageSync('token');
      if (token) header.Authorization = 'Bearer ' + token;
      uni.downloadFile({
        url,
        header,
        success: (res) => {
          uni.hideLoading();
          if (res.statusCode !== 200 || !res.tempFilePath) {
            uni.showToast({ title: '下载失败', icon: 'none' });
            return;
          }
          const localPath = res.tempFilePath;
          if (kind === 'image') {
            uni.previewImage({ urls: [localPath], current: localPath });
            return;
          }
          const ext = String((file && file.FileType) || '').replace(/^\./, '').toLowerCase();
          // #ifdef APP-PLUS
          plus.runtime.openFile(localPath, {}, (err) => {
            if (!err) return;
            uni.openDocument({
              filePath: localPath,
              fileType: ext || undefined,
              showMenu: true,
              fail: () => uni.showToast({ title: '无法打开该文件', icon: 'none' })
            });
          });
          // #endif
          // #ifndef APP-PLUS
          uni.openDocument({
            filePath: localPath,
            fileType: ext || undefined,
            showMenu: true,
            fail: () => uni.showToast({ title: '无法打开该文件', icon: 'none' })
          });
          // #endif
        },
        fail: () => {
          uni.hideLoading();
          uni.showToast({ title: '下载失败', icon: 'none' });
        }
      });
    },
    onToggleLike() {
      if (!this.detail || this.likeLoading) return;
      this.likeLoading = true;
      toggleQuestionAttend(this, this.detail).then((res) => {
        this.likeLoading = false;
        if (!this.$isApiSuccess(res)) {
          this.showToast('error', '操作失败');
        }
      }).catch(() => {
        this.likeLoading = false;
        this.showToast('error', '操作失败');
      });
    },
    showToast(type, message) {
      this.msgType = type === 'warning' ? 'warn' : type;
      this.msgText = message;
      if (this.$refs.msgPopup) this.$refs.msgPopup.open();
    },
    detectFileKind(fileName) {
      const lower = String(fileName || '').toLowerCase();
      if (/\.(jpe?g|png)$/.test(lower)) return 'image';
      if (/\.pdf$/.test(lower)) return 'pdf';
      if (/\.(mp4|webm|mov|avi|wmv|m4v)$/.test(lower)) return 'video';
      return '';
    },
    validateAttachment(fileName, fileSize, fallbackKind = '') {
      const kind = this.detectFileKind(fileName) || fallbackKind || '';
      if (!kind) {
        uni.showToast({ title: '不支持的附件格式', icon: 'none' });
        return false;
      }
      if (!fileSize) return true;
      const sizeMb = fileSize / 1024 / 1024;
      if (kind === 'image' && sizeMb > 10) {
        uni.showToast({ title: '图片大小不能超过10M', icon: 'none' });
        return false;
      }
      if (kind === 'pdf' && sizeMb > 20) {
        uni.showToast({ title: 'PDF大小不能超过20M', icon: 'none' });
        return false;
      }
      if (kind === 'video' && sizeMb > 200) {
        uni.showToast({ title: '视频大小不能超过200M', icon: 'none' });
        return false;
      }
      return true;
    },
    uploadOneAttachment(filePath, fileName, kind) {
      if (this.replyAttachments.length >= MAX_ATTACH) return;
      this.attachUploading = true;
      uni.showLoading({ mask: true, title: '上传中' });
      uploadAttachment(filePath, fileName).then((serverPath) => {
        uni.hideLoading();
        this.attachUploading = false;
        this.replyAttachments.push({
          FileName: fileName.replace(/\.[^.]+$/, '') || '附件',
          ServerPath: serverPath,
          FileType: resolveFileExtension(fileName, kind)
        });
        uni.showToast({ title: '上传成功', icon: 'success' });
      }).catch(() => {
        uni.hideLoading();
        this.attachUploading = false;
        uni.showToast({ title: '上传失败，请重新上传', icon: 'none' });
      });
    },
    removeAttachment(index) {
      this.replyAttachments.splice(index, 1);
    },
    submitReply() {
      if (!this.detail || !this.detail.QuestionId) return;
      const text = (this.replyContent || '').trim();
      if (!text) {
        this.showToast('warning', '请填写回复内容');
        return;
      }
      if (this.replyAttachments.length > MAX_ATTACH) {
        this.showToast('warning', '附件最多9个');
        return;
      }
      this.replySubmitting = true;
      createAnswer(this, {
        QuestionId: this.detail.QuestionId,
        AnswerContent: text,
        Attachment: this.replyAttachments.map((a) => ({ ...a }))
      }).then((res) => {
        this.replySubmitting = false;
        if (this.$isApiSuccess(res)) {
          this.closeDetail();
          this.$nextTick(() => {
            this.showToast('success', '回复已收到，等待管理员审核');
          });
        } else {
          this.showToast('error', '操作失败');
        }
      }).catch(() => {
        this.replySubmitting = false;
        this.showToast('error', '操作失败');
      });
    }
  }
};
</script>

<style scoped>
.knowledge-fab-root {
	position: relative;
	z-index: 999;
}

.knowledge-mask {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 998;
	background: rgba(0, 0, 0, 0.08);
}

.knowledge-fab {
	position: fixed;
	z-index: 999;
	width: 52px;
	height: 52px;
	border-radius: 14px;
	background: #fff;
	box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
	display: flex;
	align-items: center;
	justify-content: center;
}

.fab-icon {
	font-size: 28px;
	color: var(--color-blue2, #5895ff);
	line-height: 1;
}

.knowledge-panel {
	position: fixed;
	z-index: 999;
	width: 320px;
	box-sizing: border-box;
	padding: 12px 14px;
	border-radius: 18px;
	background: #fff;
	box-shadow: 0 8px 28px rgba(0, 0, 0, 0.12);
}

.search-block {
	position: relative;
}

.search-bar {
	display: flex;
	align-items: center;
	gap: 8px;
	border: 1px solid #e4e7ed;
	border-radius: 24px;
	background: #fff;
	padding: 4px 6px 4px 14px;
	position: relative;
	z-index: 1;
}

.search-input {
	flex: 1;
	min-width: 0;
	height: 32px;
	line-height: 32px;
	font-size: 14px;
}

.send-btn {
	flex-shrink: 0;
	width: 28px;
	height: 28px;
	border-radius: 50%;
	background: #c0c4cc;
	color: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
}

.send-btn.active {
	background: #909399;
}

.send-btn i {
	font-size: 14px;
	line-height: 1;
}

.suggest-list {
	position: absolute;
	left: 0;
	right: 0;
	z-index: 10;
	background: #fff;
	border: 1px solid #ebeef5;
	border-radius: 10px;
	box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
	max-height: 280px;
	overflow-y: auto;
}

.suggest-up {
	bottom: calc(100% + 8px);
	top: auto;
}

.suggest-down {
	top: calc(100% + 8px);
	bottom: auto;
}

.suggest-item {
	display: flex;
	align-items: flex-start;
	gap: 8px;
	padding: 8px 12px;
	font-size: 13px;
	color: #303133;
	line-height: 1.4;
}

.suggest-icon {
	flex-shrink: 0;
	margin-top: 2px;
	font-size: 14px;
	color: #c0c4cc;
}

.suggest-text {
	flex: 1;
	word-break: break-word;
}

.suggest-empty {
	padding: 12px;
	text-align: center;
	color: #909399;
	font-size: 13px;
}

.detail-overlay {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 1000;
	background: rgba(0, 0, 0, 0.45);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 16px;
	box-sizing: border-box;
}

.detail-dialog {
	width: 100%;
	max-width: 640px;
	background: #fff;
	border-radius: 8px;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	max-height: 90vh;
}

.detail-header {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	padding: 12px 16px;
	border-bottom: 1px solid #f0f0f0;
}

.detail-close {
	font-size: 18px;
	color: #999;
	padding: 4px;
}

.detail-scroll {
	flex: 1;
	min-height: 0;
	padding: 12px 16px 16px;
	box-sizing: border-box;
	overflow-y: auto;
	-webkit-overflow-scrolling: touch;
}

.detail-loading {
	padding: 24px;
	text-align: center;
	color: #909399;
}

.detail-question {
	font-size: 16px;
	font-weight: 600;
	color: #303133;
	line-height: 1.6;
	white-space: pre-wrap;
	word-break: break-word;
}

.detail-meta {
	margin-top: 8px;
	font-size: 13px;
	color: #909399;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
}

.meta-sep {
	margin: 0 4px;
}

.like-stat {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	margin-left: 16px;
	color: #909399;
}

.like-stat.liked .foot-icon {
	color: var(--color-theme1, #a72126);
}

.foot-icon {
	font-size: 15px;
	line-height: 1;
}

.question-image-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
	margin-top: 10px;
}

.question-thumb {
	width: 96px;
	height: 96px;
	border-radius: 8px;
}

.reply-panel {
	margin-top: 16px;
	padding: 12px;
	background: #fafafa;
	border-radius: 4px;
}

.featured-empty {
	padding: 16px 0;
	text-align: center;
	color: #909399;
	font-size: 13px;
}

.answer-meta {
	font-size: 13px;
	color: #909399;
	margin-bottom: 4px;
}

.answer-author {
	color: #606266;
}

.answer-content {
	font-size: 14px;
	color: #303133;
	line-height: 1.6;
	white-space: pre-wrap;
	word-break: break-word;
}

.attach-list {
	display: flex;
	flex-direction: column;
	gap: 4px;
	margin-top: 8px;
}

.attach-link-btn {
	display: block;
	width: 100%;
	margin: 0;
	padding: 6px 0;
	border: none;
	background: transparent;
	color: #303133;
	font-size: 13px;
	text-align: left;
	line-height: 1.5;
	word-break: break-all;
	text-decoration: underline;
}

.attach-link-btn::after {
	border: none;
}

.attach-link-hover {
	opacity: 0.7;
}

.reply-footer {
	margin-top: 12px;
	padding-top: 10px;
	border-top: 1px dashed #dcdfe6;
}

.reply-label {
	font-size: 13px;
	color: #606266;
	margin-bottom: 8px;
}

.reply-textarea {
	width: 100%;
	min-height: 88px;
	padding: 8px 10px;
	border: 1px solid #dcdfe6;
	border-radius: 4px;
	font-size: 14px;
	box-sizing: border-box;
	background: #fff;
}

.composer-upload {
	margin-top: 12px;
}

.attach-upload-row {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 12px;
}

.attach-upload-main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
}

.attach-upload-actions {
	flex-shrink: 0;
}

.upload-attach-btn {
	display: inline-block;
	width: auto;
	margin: 0;
	padding: 0 15px;
	height: 36px;
	line-height: 36px;
	font-size: 14px;
	color: #606266;
	background: #fff;
	border: 1px solid #dcdfe6;
	border-radius: 4px;
	box-sizing: border-box;
}

.upload-attach-btn[disabled] {
	opacity: 0.6;
}

.upload-attach-btn::after {
	border: none;
}

.attach-tip {
	display: block;
	margin-top: 6px;
	font-size: 12px;
	color: #909399;
	line-height: 1.5;
}

.attach-file-list {
	margin-top: 8px;
}

.attach-file-item {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	padding: 4px 0;
	font-size: 13px;
	color: #606266;
}

.attach-file-name {
	flex: 1;
	min-width: 0;
	word-break: break-all;
	line-height: 1.5;
	padding-right: 8px;
}

.attach-file-del {
	font-size: 14px;
	color: #999;
	padding: 4px;
}

.reply-submit-btn {
	margin: 0;
	width: auto;
	min-width: 96px;
	padding: 0 16px;
	background-color: var(--color-theme1, #a72126);
	color: #fff;
	border: none;
	border-radius: var(--border-radius1, 3px);
	height: 36px;
	line-height: 36px;
	font-size: 14px;
	box-sizing: border-box;
}

.attach-video-mask {
	position: fixed;
	left: 0;
	right: 0;
	top: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.72);
	z-index: 1001;
	display: flex;
	align-items: center;
	justify-content: center;
}

.attach-video-box {
	position: relative;
	width: 86%;
	max-width: 900px;
}

.attach-video {
	width: 100%;
	height: 420px;
	background: #000;
}

.attach-video-close {
	position: absolute;
	right: 0;
	top: -36px;
	width: 32px;
	height: 32px;
	line-height: 30px;
	text-align: center;
	color: #fff;
	font-size: 28px;
}

::v-deep .knowledge-msg-popup.uni-popup {
	z-index: 1002 !important;
}
</style>
