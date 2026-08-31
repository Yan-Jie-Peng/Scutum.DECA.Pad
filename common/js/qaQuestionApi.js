const API = '/api/SystemMgmt';

function getUserId() {
  return uni.getStorageSync('UserId');
}

function getUserName() {
  return uni.getStorageSync('UserName') || '';
}

function getUserCode() {
  return uni.getStorageSync('UserCode') || '';
}

export function isAttended(question, userId) {
  const uid = userId != null ? userId : getUserId();
  const list = (question && question.QuestionAttention) || [];
  return list.some((a) => String(a.UserId) === String(uid));
}

export function formatDateTime(val) {
  if (!val) return '';
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(val)) {
    return val.replace('T', ' ').slice(0, 19);
  }
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function getQuestionList(vm, params) {
  const queryCondition = {
    sortConditions: [{ FieldName: 'CreateAt', Operator: 'DESC' }],
    pageCondition: {
      PageIndex: params.PageIndex || 1,
      PageSize: params.PageSize || 20
    },
    filterConditions: []
  };
  const keyword = (params.Keyword || '').trim();
  if (keyword) {
    queryCondition.filterConditions.push({
      FieldName: 'QuestionDescription',
      FieldValues: [keyword],
      Operator: 'Contains'
    });
  }
  return vm.$http.post(`${API}/GetQuestionList`, JSON.stringify(queryCondition));
}

export function getQuestionById(vm, id) {
  return vm.$http.get(`${API}/GetQuestionById?id=${id}`);
}

export function createAnswer(vm, payload) {
  return vm.$http.post(
    `${API}/CreateAnswer`,
    JSON.stringify({
      QuestionId: payload.QuestionId,
      AnswerContent: payload.AnswerContent || '',
      CreateBy: getUserId(),
      Memo: payload.Memo || '',
      Attachment: payload.Attachment || []
    })
  );
}

export function toggleQuestionAttend(vm, question) {
  const userId = getUserId();
  const liked = isAttended(question, userId);

  const applyLocal = () => {
    const list = Array.isArray(question.QuestionAttention)
      ? [...question.QuestionAttention]
      : [];
    if (liked) {
      question.QuestionAttention = list.filter((a) => String(a.UserId) !== String(userId));
    } else {
      list.push({
        QuestionId: question.QuestionId,
        UserId: userId,
        UserName: getUserName(),
        UserCode: getUserCode()
      });
      question.QuestionAttention = list;
    }
  };

  const base = liked ? `${API}/CancelAttendQuestion` : `${API}/AttendQuestion`;
  const url = `${base}?questionId=${question.QuestionId}&userId=${userId}`;
  return vm.$http.get(url).then((res) => {
    if (vm.$isApiSuccess(res)) applyLocal();
    return res;
  });
}

export function uploadAttachment(filePath, fileName) {
  const baseUrl = uni.getStorageSync('ConfigHttpIP') || '';
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: baseUrl + '/api/Server/Upload',
      name: 'file',
      filePath,
      header: {
        Authorization: 'Bearer ' + uni.getStorageSync('token')
      },
      success: (res) => {
        try {
          const body = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
          if (body && body.Status == 200) {
            const path = String(body.Data || '').replace(/^"|"$/g, '');
            resolve(path);
          } else {
            reject(new Error('upload failed'));
          }
        } catch (e) {
          reject(e);
        }
      },
      fail: reject
    });
  });
}

export function resolveFileExtension(raw, kind) {
  const name = typeof raw === 'string' ? raw : ((raw && raw.name) || '');
  const extMatch = name.match(/(\.[a-z0-9]+)$/i);
  if (extMatch) return extMatch[1].toLowerCase();
  if (kind === 'pdf') return '.pdf';
  if (kind === 'video') return '.mp4';
  if (kind === 'image') return '.png';
  return '';
}
