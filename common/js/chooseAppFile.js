const FILE_FILTER = '.jpg,.jpeg,.png,.pdf,.mp4,.webm,.mov';

function isAndroid() {
  return typeof plus !== 'undefined' && plus.os && plus.os.name === 'Android' && plus.android;
}

function getNameFromPath(path) {
  const raw = String(path || '').split('?')[0];
  const name = raw.substring(raw.lastIndexOf('/') + 1);
  try {
    return decodeURIComponent(name) || `file_${Date.now()}`;
  } catch (e) {
    return name || `file_${Date.now()}`;
  }
}

function sanitizeFileName(name) {
  return String(name || `file_${Date.now()}`)
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, '_');
}

function copyContentUriToDoc(uriStr) {
  const main = plus.android.runtimeMainActivity();
  const Uri = plus.android.importClass('android.net.Uri');
  const OpenableColumns = plus.android.importClass('android.provider.OpenableColumns');
  const uri = Uri.parse(uriStr);
  const resolver = main.getContentResolver();
  plus.android.importClass(resolver);

  let name = '';
  const cursor = resolver.query(uri, null, null, null, null);
  plus.android.importClass(cursor);
  if (cursor != null) {
    if (cursor.moveToFirst()) {
      const idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
      if (idx >= 0) name = cursor.getString(idx);
    }
    cursor.close();
  }
  name = sanitizeFileName(name || `file_${Date.now()}`);

  const destUrl = plus.io.convertLocalFileSystemURL(`_doc/${name}`);
  const destPath = destUrl.replace(/^file:\/\//, '');

  const BufferedInputStream = plus.android.importClass('java.io.BufferedInputStream');
  const BufferedOutputStream = plus.android.importClass('java.io.BufferedOutputStream');
  const FileOutputStream = plus.android.importClass('java.io.FileOutputStream');

  let inputStream = null;
  let bis = null;
  let fos = null;
  let bos = null;
  let size = 0;
  try {
    inputStream = resolver.openInputStream(uri);
    if (!inputStream) throw new Error('open stream failed');
    plus.android.importClass(inputStream);
    bis = new BufferedInputStream(inputStream);
    fos = new FileOutputStream(destPath);
    bos = new BufferedOutputStream(fos);
    const buffer = plus.android.newObject('[B', 8192);
    let len = bis.read(buffer);
    while (len > -1) {
      bos.write(buffer, 0, len);
      size += len;
      len = bis.read(buffer);
    }
    bos.flush();
  } finally {
    try { if (bos) bos.close(); } catch (e) { /* ignore */ }
    try { if (bis) bis.close(); } catch (e) { /* ignore */ }
    try { if (fos) fos.close(); } catch (e) { /* ignore */ }
    try { if (inputStream) inputStream.close(); } catch (e) { /* ignore */ }
  }

  return { path: destUrl, name, size };
}

function normalizePickPath(raw) {
  const src = decodeURIComponent(String(raw || ''));
  if (!src) return Promise.resolve(null);
  if (isAndroid() && src.indexOf('content://') === 0) {
    return Promise.resolve(copyContentUriToDoc(src));
  }
  const path = src.indexOf('file://') === 0 ? src : `file://${src}`;
  return Promise.resolve({
    path,
    name: getNameFromPath(path),
    size: 0
  });
}

function chooseByPlusIo(count) {
  return new Promise((resolve, reject) => {
    plus.io.chooseFile({
      title: '选择文件',
      filter: FILE_FILTER,
      multiple: count > 1
    }, (e) => {
      const rawList = (e && e.files) ? (Array.isArray(e.files) ? e.files : [e.files]) : [];
      if (!rawList.length) {
        reject(new Error('cancel'));
        return;
      }
      Promise.all(rawList.slice(0, count).map(normalizePickPath))
        .then((list) => {
          const files = list.filter(Boolean);
          if (!files.length) {
            reject(new Error('empty'));
            return;
          }
          resolve(files);
        })
        .catch(reject);
    });
  });
}

function chooseByUni(count) {
  return new Promise((resolve, reject) => {
    uni.chooseFile({
      count,
      type: 'all',
      extension: ['.jpg', '.jpeg', '.png', '.pdf', '.mp4', '.webm', '.mov'],
      success: (res) => {
        const files = (res.tempFiles || []).map((f) => ({
          path: f.path,
          name: f.name || getNameFromPath(f.path),
          size: f.size || 0
        })).filter((f) => f.path);
        if (!files.length) {
          reject(new Error('empty'));
          return;
        }
        resolve(files);
      },
      fail: (err) => {
        const msg = String((err && err.errMsg) || '');
        if (msg.indexOf('cancel') > -1) {
          reject(new Error('cancel'));
          return;
        }
        reject(err);
      }
    });
  });
}

function chooseByWx(count) {
  return new Promise((resolve, reject) => {
    uni.chooseMessageFile({
      count,
      type: 'all',
      success: (res) => {
        const files = (res.tempFiles || []).map((f) => ({
          path: f.path,
          name: f.name || getNameFromPath(f.path),
          size: f.size || 0
        })).filter((f) => f.path);
        if (!files.length) {
          reject(new Error('empty'));
          return;
        }
        resolve(files);
      },
      fail: (err) => {
        const msg = String((err && err.errMsg) || '');
        if (msg.indexOf('cancel') > -1) {
          reject(new Error('cancel'));
          return;
        }
        reject(err);
      }
    });
  });
}

/** App 端优先 plus.io.chooseFile，支持图片/PDF/视频 */
export function chooseAppFiles(count = 1) {
  if (typeof plus !== 'undefined' && plus.io && typeof plus.io.chooseFile === 'function') {
    return chooseByPlusIo(count);
  }
  if (typeof uni.chooseFile === 'function') {
    return chooseByUni(count);
  }
  // #ifdef MP-WEIXIN
  if (typeof wx !== 'undefined' && typeof wx.chooseMessageFile === 'function') {
    return chooseByWx(count);
  }
  // #endif
  return Promise.reject(new Error('unsupported'));
}
