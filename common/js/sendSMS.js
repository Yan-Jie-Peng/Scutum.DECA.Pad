// 发送短信验证码
var url = require('url'); //引入url模块
var https = require('https'); //引入https模块
var querystring = require('querystring'); // 引入querystring模块
//必填,请参考"开发准备"获取如下数据,替换为实际值
var realUrl = 'https://rtcsms.cn-north-1.myhuaweicloud.com:10743/sms/batchSendSms/v1'; //APP接入地址+接口访问URI
var appKey = 'kyjIGy6CxSnR4oHfJClSiAFjYFeZ'; //APP_Key
var appSecret = '6l1PPaeLrjT09R4P8I246N5wZM9G'; //APP_Secret
var sender = '8821032306988'; //国内短信签名通道号或国际/港澳台短信通道号
var templateId = '87d2b781a9264954a0f92c2225c7ddc4'; //模板ID

//条件必填,国内短信关注,当templateId指定的模板类型为通用模板时生效且必填,必须是已审核通过的,与模板类型一致的签名名称
//国际/港澳台短信不用关注该参数
var signature = "华为云短信测试"; //签名名称
function randomNum() {
	var Range = 999999 - 100000;
	var Rand = Math.random();
	var num = 100000 + Math.round(Rand * Range); //四舍五入
	return num;
}

function buildWsseHeader(appKey, appSecret) {
	var crypto = require('crypto');
	var util = require('util');
	var time = new Date(Date.now()).toISOString().replace(/.[0-9]+\Z/, 'Z'); //Created
	var nonce = crypto.randomBytes(64).toString('hex'); //Nonce
	var passwordDigestBase64Str = crypto.createHash('sha256').update(nonce + time + appSecret).digest(
		'base64'); //PasswordDigest

	return util.format('UsernameToken Username="%s",PasswordDigest="%s",Nonce="%s",Created="%s"', appKey,
		passwordDigestBase64Str, nonce, time);
}
export function sendSMS(mobilePhone) {
	return new Promise(function(resolve, reject) {
		let num = randomNum().toString()
		let templatePara = "['" + num + "']"
		let receiver = mobilePhone
		uni.request({
			url: realUrl,
			method: "POST",
			data: {
				from: sender,
				to: receiver,
				templateId: templateId,
				templateParas: templatePara,
				statusCallback: "",
				signature: signature
			},
			header: {
				'Content-Type': 'application/x-www-form-urlencoded',
				'Authorization': 'WSSE realm="SDP",profile="UsernameToken",type="Appkey"',
				'X-WSSE': buildWsseHeader(appKey, appSecret)
			},
			success: (res) => {
				resolve(num)
			},
			fail: () => {
				reject('fail')

			}
		});
	})

}
