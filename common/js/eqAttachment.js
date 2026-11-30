import { uploadAttachment, resolveFileExtension } from '@/common/js/qaQuestionApi.js'

export function prepareEqAttachments(list, sourceType, sourceId) {
  return (list || [])
    .filter((f) => f && f.ServerPath)
    .map((f) => ({
      AttachmentId: f.AttachmentId || 0,
      SourceType: sourceType,
      SourceId: sourceId || 0,
      ServerPath: f.ServerPath,
      FileName: f.FileName || '',
      FileType: f.FileType || '',
      ServerFileName: f.ServerFileName || '',
      Memo: f.Memo || '',
    }))
}

export function resolveAttachmentUrl(vm, file) {
  if (!file) return ''
  if (file.url) return file.url
  if (file.ServerPath && vm && vm.$getPathByServerPath) {
    return vm.$getPathByServerPath(file.ServerPath) || ''
  }
  return file.ServerPath || ''
}

export function chooseAndUploadImages(options) {
  const {
    remain,
    sourceType,
    sourceId,
    existing = [],
    maxSizeMb = 10,
  } = options || {}
  if (!remain || remain <= 0) {
    return Promise.resolve(existing.slice())
  }
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const paths = res.tempFilePaths || []
        const files = res.tempFiles || []
        if (!paths.length) {
          resolve(existing.slice())
          return
        }
        uni.showLoading({ title: '上传中', mask: true })
        let list = existing.slice()
        let chain = Promise.resolve()
        paths.forEach((filePath, idx) => {
          chain = chain.then(() => {
            if (list.length >= (existing.length + remain)) return
            const fileMeta = files[idx] || null
            const size = fileMeta && fileMeta.size != null ? fileMeta.size : 0
            if (size && size / 1024 / 1024 > maxSizeMb) {
              uni.showToast({ title: `图片大小不能超过${maxSizeMb}M`, icon: 'none' })
              return
            }
            const rawName = (fileMeta && (fileMeta.name || fileMeta.path)) || filePath || ''
            const baseName = String(rawName).split(/[/\\]/).pop() || (`image_${Date.now()}.jpg`)
            return uploadAttachment(filePath, baseName).then((serverPath) => {
              list.push({
                AttachmentId: 0,
                SourceType: sourceType,
                SourceId: sourceId || 0,
                ServerPath: serverPath,
                FileName: baseName.replace(/\.[^.]+$/, '') || '图片',
                FileType: resolveFileExtension(baseName, 'image'),
                ServerFileName: '',
                Memo: '',
                url: filePath,
              })
            })
          })
        })
        chain.then(() => {
          uni.hideLoading()
          resolve(list)
        }).catch((err) => {
          uni.hideLoading()
          reject(err)
        })
      },
      fail: (err) => {
        const msg = String((err && (err.errMsg || err.message)) || '')
        // 用户取消选图，不当作上传失败
        if (/cancel/i.test(msg)) {
          resolve(existing.slice())
          return
        }
        reject(err)
      },
    })
  })
}
