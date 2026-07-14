//引用Vuex
import Vue from 'vue'
import Vuex from 'vuex'
import Request from '@/js_sdk/luch-request/index.js' // 接口请求
let http = new Request()
import {
  hex_md5
} from '../common/js/md5.js';
import {
  isArray
} from '../js_sdk/luch-request/utils.js';
Vue.use(Vuex)
let safeAreaInsets_bottom = 0
let screenWidth = 375
let screenHeight = 667
let safeArea_height = 0
let pixelRatio = 1
let safeAreaTop = 0
let sysStatusBar = 0
let sysCustomBar = 0
let timer
let timer2
let times = 0
let times2 = 0
let timerLicense
let testNum = 0
const that = this
//实例store对象
const store = new Vuex.Store({
  state: {
    color_theme1: "#a72126",
    color_theme2: "rgba(29,32,37,1)",
    greenColor: "#32ce7b",
    blueColor: "#4472c4",
    redColor: "#f0001a",
    grayColor: "#787878",
    tabHeight: 37, //tab标签页的高度
    headerWindowHeight: 0, //桌面端顶部的高度 40
    IsIpcRenderer: false,
    winMaxIcon: "scutum-maximize", //窗口的最大化的图标
    platform: "", //windows  ios  android
    showHomeNotice: true, //是否显示首页底部的消息通知
    visibleKeyBoard: false, //软键盘弹出
    KeyBoardHeight: 0, //软键盘高度
    plainTextLength: 150, //plainText保存的最长的长度
    sysStatusBar: sysStatusBar,
    sysCustomBar: sysCustomBar,
    safeAreaInsets_bottom: safeAreaInsets_bottom, //移动端安全区域底部的空白距离
    screenWidth: screenWidth,
    screenHeight: screenHeight,
    safeArea_height: safeArea_height,
    keyBoardHeight: 0,
    pixelRatio: pixelRatio,
    safeAreaTop: safeAreaTop,
    ImageUploadUrl: "",
    baseURL: "",
    baseCloudURL: "https://api.scutum.cloud",
    centerUrl: "", //中间接口
    firstInTabPage: true, //首次打开app
    firstLoadVersion: true,
    pushMessage: {},
    SKIN: uni.getStorageSync('skin') ? uni.getStorageSync('skin') : 'default', //主题色
    iosURL: "https://apps.apple.com/cn/app/%E6%95%B0%E8%85%BE/id6753126756", //苹果应用市场地址
    andriodURL: "https://api.scutum.cloud/api/ProductVersion/DownloadApk?fileName=Scutum.apk", //安卓下载包地址
    WgtUrl: "", // 热更新 wgt：{ConfigHttpIP}/Packages/Update.wgt
    downLoadAppUrl: "https://scutum.cloud/#/downLoadApp", //下载app的地址(ios会跳转苹果应用市场；安卓会下载apk安装包)
    versionUrl: "", // 热更新版本：{ConfigHttpIP}/Packages/version.json
    findChecked: uni.getStorageSync('findChecked') ? uni.getStorageSync('findChecked') : 1, //是否开启tab页的发现,1显示，-1不显示
    IsTest: false, //演示还是正式数据。用来设置图表数据是从测试json读取还是从接口读取。true 测试数据，从测试json读取。false 调接口的真实数据
    signalURL: uni.getStorageSync('signalUrl') ? uni.getStorageSync('signalUrl') : '',
    allTagValueGoodObj: uni.getStorageSync('allTagValueGoodObj') ? uni.getStorageSync('allTagValueGoodObj') : {},
    findUrl: "",
    OwnerCode: uni.getStorageSync('OwnerCode') ? uni.getStorageSync('OwnerCode') : "", //所有者编码
    MsgNum: 0,
    // SystemSettingArgs: uni.getStorageSync('SystemSettingArgs') ? uni.getStorageSync('SystemSettingArgs') : {}, //系统设置项
    AclPermission: uni.getStorageSync('AclPermission') ? uni.getStorageSync('AclPermission') : {}, //功能权限
    // 生产数据域区域权限（与 Web orderMgmtAreaIds 对齐；Admin 为空数组表示不限制）
    orderMgmtAreaIds: (() => {
      try {
        const raw = uni.getStorageSync('OrderMgmtAreaIds')
        return raw ? JSON.parse(raw) : []
      } catch (e) {
        return []
      }
    })(),
    SheDingParentId: "Setting", //设定点位参数//20000000
    SheDingParentTypeId: "20000000",//设定点位参数
    GuanJianParentId: "Summary", //关键点位参数(概览)//10000000
    GuanJianParentTypeId: "10000000",//关键点位参数(概览) 10000000
    BaoJingParentId: "Alarming", //报警点位参数
    BaoJingParamTypeId: "40000000", //报警点位参数
    GongYiParentId: "Process", //工艺点位参数//30000000
    GongYiParentTypeId: "30000000", //工艺点位参数//30000000
    // TongJiParentId: "Statistics", //统计点位参数 生产//50000000
    // NengHaoParentId: "Energy", //能耗参数 
    // NengHaoParamTypeId: "60000000", //能耗参数 
    MeterParentId: "MeterParam", //仪表参数 
    MeterParamTypeId: "70000000", //仪表参数
    AndonParentId: "Andon", //安灯参数 
    AndonParamTypeId: "80000000", //安灯参数 
    defaultSiteId: uni.getStorageSync('defaultSiteId') ? uni.getStorageSync('defaultSiteId') : "", //默认已经进入的工厂ID
    defaultSiteName: uni.getStorageSync('defaultSiteName') ? uni.getStorageSync('defaultSiteName') : "",
    defaultSiteCode: uni.getStorageSync('defaultSiteCode') ? uni.getStorageSync('defaultSiteCode') : "",
    defaultPort: "", //默认端口号 正式发布的时候用10086
    accountCodeAdmin: "admin", //超级管理员的账号，拥有所有权限
    accountPasswordAdmin: "000000", //超级管理员的密码
    currentProductEdition: uni.getStorageSync('currentProductEdition') ? uni.getStorageSync('currentProductEdition') : "", //当前用户的版本 //0 None;1 ESS ;2 STD; 3 Pro
    showProductEdition: uni.getStorageSync('showProductEdition') ? uni.getStorageSync('showProductEdition') : 1, //1 显示所有功能菜单；-1 仅显示可用菜单
    showPerformanceEdition: uni.getStorageSync('showPerformanceEdition') ? uni.getStorageSync('showPerformanceEdition') : -1, //1 显示所有性能菜单；-1 仅显示可用菜单
    showDashboardEdition: uni.getStorageSync('showDashboardEdition') ? uni.getStorageSync('showDashboardEdition') : -1, //1 显示所有卡片；-1 仅显示可用菜单
  },
  mutations: {

    setMsgNum: (state, data) => {
      state.MsgNum = data
      uni.setStorageSync("MsgNum", data);
    },
    setWinMaxIcon(state, data) {
      state.winMaxIcon = data
    },
    setIpcRenderer(state, data) {
      // state.IsIpcRenderer = data
      // state.headerWindowHeight=data?40:0  /////
    },
    setPlatform(state, data) {
      state.platform = data
    },
    onLaunchSuccess() {
      // // #ifdef APP-PLUS
      // var pinf = plus.push.getClientInfo();
      // var cid = pinf.clientid; //客户端标识
      // const _self = this;
      // const _handlePush = function(message) {
      // 	/**
      // 	 * 通过 vuex 来同步页面的数据，仅做演示。
      // 	 * 实际开发中，这里可能是跳转到某个页面等操作，请根据自身业务需求编写。
      // 	 */
      // 	_self.updatePushMessage(message);
      // };
      // plus.push.addEventListener('click', function(message) {
      // 	uni.redirectTo({
      // 		url: "/pages/index/tabPage?bottomTab=myMessage"
      // 	})
      // });
      // plus.push.addEventListener('receive', function(message) {
      // 	// plus.nativeUI.toast('push receive');
      // 	_handlePush(message);
      // });
      // // #endif
      // const that = this
      // // await this.$onPolicy
      // uni.showLoading({
      // 	mask: true //显示透明蒙层，防止触摸穿透
      // });
      // Vue.prototype.$store.dispatch("getUrl").then(e => {
      // 	login() //每次打开app都会自动调登录
      // })

      Vue.prototype.$isResolve()
      if (!uni.getStorageSync('ConfigHttpIP') || !uni.getStorageSync('userNameRE')) {
        return
      }
      login()

      function login() {
        let userNameRE = uni.getStorageSync('userNameRE');
        let userPwdRE = uni.getStorageSync('userPwdRE');
        if (userNameRE && userPwdRE) {
          Vue.prototype.$store.dispatch("login", [userNameRE, userPwdRE]).then(e1 => {
            if (e1 == "noEnterPrise") {
              clearStorage()
            } else {
              Vue.prototype.$isResolve()
            }
          }).catch((err) => {
            clearStorage(err)
          })
        } else {
          clearStorage()
        }
      }

      //本地保存的账号密码登录后，账号无效，清空相关信息
      function clearStorage(err) {
        Vue.prototype.$isResolve()
        uni.hideLoading()
        Vue.prototype.$store.commit("clearLogin")
        if (isArray(err) && err[1] == "showPop") {
          uni.showModal({
            title: '提示',
            showCancel: false,
            content: err[0],
            success: function (res) {
              if (res.confirm) {
                uni.reLaunch({
                  url: '/pages/index/init'
                })
              }
            }
          });
        } else {
          uni.reLaunch({
            url: '/pages/index/init'
          })
        }

      }

    },
    ////演示还是正式数据。用来设置图表数据是从测试json读取还是从接口读取。true 测试数据，从测试json读取。false 调接口的真实数据
    setIsTest: (state, data) => {
      state.IsTest = data
    },
    //首页底部的消息通知
    setShowHomeNotice: (state, showHomeNotice) => {
      state.showHomeNotice = showHomeNotice
    },
    // 按访问地址拼装本地 Packages 热更新 URL（对齐 Burley）
    setHotUpdateUrls: (state, baseUrl) => {
      const base = String(baseUrl || '').replace(/\/+$/, '')
      if (!base) {
        state.WgtUrl = ''
        state.versionUrl = ''
        return
      }
      state.WgtUrl = base + '/Pad/Update.wgt'
      state.versionUrl = base + '/Pad/version.json'
    },
    //热更新地址
    setWgtUrl: (state, WgtUrl) => {
      state.WgtUrl = WgtUrl
    },
    //ios地址
    setiosURL: (state, url) => {
      state.iosURL = url
    },
    //安卓地址
    setandriodURL: (state, url) => {
      state.andriodURL = url
    },
    //下载app的地址
    setDownLoadAppUrl: (state, url) => {
      state.downLoadAppUrl = url
    },
    //版本更新的文件地址
    setVersionUrl: (state, url) => {
      state.versionUrl = url
    },
    //发现
    seFindUrl: (state, url) => {
      state.findUrl = url
    },
    //是否开启tab页的发现
    setFindChecked: (state, data) => {
      state.findChecked = data
      uni.setStorageSync("findChecked", data);
    },
    //OwnerCode
    setOwnerCode: (state, data) => {
      state.OwnerCode = data
      uni.setStorageSync("OwnerCode", data);
    },
    //系统设置项
    // setSystemSetting(state, data) {
    // 	state.SystemSettingArgs = data
    // 	uni.setStorageSync('SystemSettingArgs', data)
    // },
    //功能权限
    setAclPermission(state, data) {
      state.AclPermission = data
      uni.setStorageSync('AclPermission', data)
    },
    // 生产数据域区域权限
    setDataAreaPermission(state, data) {
      const orderMgmtAreaIds = (data && data.orderMgmtAreaIds) || []
      state.orderMgmtAreaIds = orderMgmtAreaIds
      uni.setStorageSync('OrderMgmtAreaIds', JSON.stringify(orderMgmtAreaIds))
    },
    getSysInfo() {
      uni.getSystemInfo({
        success: function (res) {
          let statusBar = 0
          let customBar = 0
          // #ifdef MP
          statusBar = res.statusBarHeight
          customBar = res.statusBarHeight + 45
          if (res.platform === 'android') {
            customBar = res.statusBarHeight + 50
          }
          // #endif

          // #ifdef MP-WEIXIN
          statusBar = res.statusBarHeight
          // @ts-ignore
          const custom = wx.getMenuButtonBoundingClientRect()
          customBar = custom.bottom + custom.top - res.statusBarHeight
          // #endif

          // #ifdef MP-ALIPAY
          statusBar = res.statusBarHeight
          customBar = res.statusBarHeight + res.titleBarHeight
          // #endif

          // #ifdef APP-PLUS
          statusBar = res.statusBarHeight
          customBar = res.statusBarHeight + 45
          // #endif

          // #ifdef H5
          statusBar = 0
          customBar = res.statusBarHeight + 44
          // #endif
          safeAreaInsets_bottom = res.safeAreaInsets.bottom ? res.safeAreaInsets.bottom : 0,
            screenWidth = res.screenWidth
          screenHeight = res.screenHeight
          safeArea_height = res.safeArea.height
          pixelRatio = res.pixelRatio
          safeAreaTop = res.safeArea.top
          sysStatusBar = statusBar //状态栏高度
          sysCustomBar = customBar //状态栏高度+ 导航栏高度
          let windowHeight = res.windowHeight
          Vue.prototype.$store.state.safeAreaInsets_bottom = safeAreaInsets_bottom
          Vue.prototype.$store.state.screenWidth = screenWidth
          Vue.prototype.$store.state.screenHeight = screenHeight
          Vue.prototype.$store.state.safeArea_height = safeArea_height
          Vue.prototype.$store.state.pixelRatio = pixelRatio
          Vue.prototype.$store.state.safeAreaTop = safeAreaTop
          Vue.prototype.$store.state.sysStatusBar = sysStatusBar
          Vue.prototype.$store.state.sysCustomBar = sysCustomBar
          uni.onWindowResize(res1 => {
            // console.log(res.windowHeight)
            // console.log(res1.size.windowHeight)
            // #ifdef APP-PLUS
            if (windowHeight - res1.size.windowHeight > 100) { //键盘弹出
              Vue.prototype.$store.state.visibleKeyBoard = true
              Vue.prototype.$store.state.KeyBoardHeight = windowHeight - res1.size.windowHeight
            } else { //键盘收回
              Vue.prototype.$store.state.visibleKeyBoard = false
              Vue.prototype.$store.state.KeyBoardHeight = 0
            }
            // #endif
          })
        }
      });
    },
    resetVersionLoad: (state, value) => {
      state.firstLoadVersion = value
    },
    //重新获取系统信息
    resetSystemInfo: (state) => {
      uni.getSystemInfo({
        success: function (res) {
          state.safeAreaInsets_bottom = res.safeAreaInsets.bottom ? res.safeAreaInsets
            .bottom : 0,
            state.screenWidth = res.screenWidth
          state.safeArea_height = res.safeArea.height
          state.pixelRatio = res.pixelRatio
          state.safeAreaTop = res.safeArea.top
        }
      });
    },

    //接口地址
    setBaseURL: (state, baseURL) => {
      state.baseURL = baseURL
      Vue.prototype.$http.setConfig((config) => {
        config.baseURL = baseURL
        return config
      })
    },
    setBaseURLSignalr: (state, baseURL) => {
      state.signalURL = baseURL
      Vue.prototype.$httpS.setConfig((config) => {
        config.baseURL = baseURL
        return config
      })
    },
    setallTagValueGoodObj: (state, allTagValueGoodObj) => {
      state.allTagValueGoodObj = allTagValueGoodObj
    },
    setFirstInTabPage: (state, firstInTabPage) => {
      state.firstInTabPage = firstInTabPage
    },
    setCurrentProductEdition: (state, data) => {
      state.currentProductEdition = data
      uni.setStorageSync("currentProductEdition", data)
    },
    setShowProductEdition: (state, data) => {
      state.showProductEdition = data
      uni.setStorageSync("showProductEdition", data)
    },
    setShowPerformanceEdition: (state, data) => {
      state.showPerformanceEdition = data
      uni.setStorageSync("showPerformanceEdition", data)
    },
    setShowDashboardEdition: (state, data) => {
      state.showDashboardEdition = data
      uni.setStorageSync("showDashboardEdition", data)
    },
    setDefaultSite: (state, data) => {
      state.defaultSiteName = data['SiteName']
      uni.setStorageSync("defaultSiteName", data['SiteName'])
      state.defaultSiteId = data['SiteId']
      uni.setStorageSync("defaultSiteId", data['SiteId'])
      state.defaultSiteCode = data['SiteCode']
      uni.setStorageSync("defaultSiteCode", data['SiteCode'])
      Vue.prototype.$http.setConfig((config) => {
        /* config 为默认全局配置*/
        let objIMS = {
          Site: data['SiteId']
        }
        config.header = Object.assign({},
          config.header, objIMS)

        return config
      })
    },
    //中间接口
    setCenterUrl: (state, centerUrl) => {
      state.centerUrl = centerUrl
    },
    updatePushMessage(state, message) {
      /**
       * 注意：这里为了方便预览查看效果，始终对 payload 做了序列化的处理。
       * 实际开发期中，请自行调整代码并注意发送的 payload 消息格式。
       */
      let payload = message.payload;
      if (typeof payload !== 'string') {
        message.payload = JSON.stringify(payload);
      }
      state.pushMessage = message || {};
    },
    //退出登录的时候清空用户信息
    clearLogin(state) {
      // uni.setStorageSync("defaultSiteName", null);
      // uni.setStorageSync("defaultSiteId", null);
      // uni.setStorageSync("defaultSiteCode", null);
      uni.setStorageSync("IsActivate", null);
      uni.setStorageSync("UserId", null);
      uni.setStorageSync("UserCode", null);
      uni.setStorageSync("UserName", null);
      uni.setStorageSync("RoleName", null);
      uni.setStorageSync("token", null);
      uni.setStorageSync('userNameRE', null);
      uni.setStorageSync('userPwdRE', null);
      uni.setStorageSync('IsUsed', null);
      uni.setStorageSync('CloudUserId', null);
      uni.setStorageSync('CloudUserName', null);
      uni.setStorageSync("CloudNickName", null);
      uni.setStorageSync('Cloudtoken', null);
      uni.setStorageSync('CloudHeadPortrait', null);
      uni.setStorageSync("btnList", null)
      uni.setStorageSync("DfProductID", null)
      uni.setStorageSync("IsFreeVersionCreator", null);
      uni.setStorageSync('InvitationCode', null);
      uni.setStorageSync("AccountCode", null);
      uni.setStorageSync("guide", null);
      uni.setStorageSync("OwnerCode", null);
      uni.setStorageSync('OrderMgmtAreaIds', '[]');
      if (state) {
        state.orderMgmtAreaIds = []
      }
    },

  },
  actions: {
    //登录
    login(context, account) {
      let self = this
      let accountCode = account[0]
      let accoundPassword = account[1]
      return new Promise(function (resolve, reject) {
        uni.request({
          url: Vue.prototype.$http.config.baseURL + '/Api/SystemMgmt/Login',
          method: "GET",
          data: {
            userCode: accountCode,
            password: hex_md5(accoundPassword)
          },
          header: {
            Identifier: accountCode,
          },
          success: (e0) => {
            if (e0 && Vue.prototype.$isApiSuccess(e0)) {
              let result0 = Vue.prototype.$getApiData(e0)
              uni.setStorageSync("UserId", result0.UserId);
              uni.setStorageSync("UserCode", result0.UserCode);
              uni.setStorageSync("UserName", result0.UserName);
              uni.setStorageSync("Password", result0.Password);
              uni.setStorageSync('userNameRE', accountCode);
              uni.setStorageSync('userPwdRE', accoundPassword);
              uni.setStorageSync("RoleName", result0.RoleName);
              uni.setStorageSync("token", result0.token);
              Vue.prototype.$http.setConfig((config) => {
                /* config 为默认全局配置*/
                let objIMS = {
                  Identifier: result0.UserCode,
                  Authorization: "Bearer " +
                    result0.token,
                  Site: uni.getStorageSync('defaultSiteId')
                }
                config.header = Object.assign({},
                  config.header, objIMS)

                return config
              })
              context.dispatch("getOwner")
                .then(res1 => {
                  if (res1) {
                    context.dispatch("getAcl")
                    context.dispatch("getDataPermission")
                      .then(() => resolve())
                      .catch(() => resolve())
                  } else {
                    resolve("noEnterPrise")
                  }
                }).catch(err => {
                  reject(err)
                })

            } else {
              Vue.prototype.$store.commit("clearLogin")
              let err = e0.data ? Vue.prototype.$errorMsg(Vue.prototype.$getApiBody(e0)) : "登录失败"
              reject(err)
            }
          },
          fail: (res) => {
            Vue.prototype.$store.commit("clearLogin")
            reject(Vue.prototype.$t('Notice.Login_Fail'))
          }
        })

      })
    },
    //获取按钮权限
    getBtns(context, UserId) { //获取按钮权限
      Vue.prototype.$http
        .get('/Api/Acl/GetFunctionItem', {
          params: {
            'visitorId': UserId
          }
        })
        .then(res => {
          if (Vue.prototype.$isApiSuccess(res)) {
            var result = Vue.prototype.$getApiData(res);
            uni.setStorageSync("btnList", result)
          } else {
            let message = Vue.prototype.$errorMsg(Vue.prototype.$getApiBody(res))
          }
        })
        .catch(err => { });

    },
    //文件的写入操作传入要写入文件名，base64  
    lzFileWriter(context, [base64, fileName]) {
      return new Promise((result, reject) => {
        // PRIVATE_WWW：本地文件系统常量，Number类型，固定值1。应用运行资源目录，仅本应用可访问。 为了确保应用资源的安全性，此目录只可读。  
        // PRIVATE_DOC 本地文件系统常量，Number类型，固定值2。应用私有文档目录，仅本应用可读写。  
        plus.io.requestFileSystem(plus.io.PRIVATE_DOC, function (fs) {
          /*  
          fs.root是根目录操作对象DirectoryEntry  
          getFile(path,flag,succesCB,errorCB)创建或打开文件  
              path: ( DOMString ) 必选 要操作文件相对于当前目录的地址  
              flag: ( Flags ) 可选 要操作文件或目录的参数 create: (Boolean 类型 )是否创建对象标记 指示如果文件或目录不存在时是否进行创建，默认值为false  
              succesCB: ( EntrySuccessCallback ) 可选 创建或打开文件成功的回调函数  
              errorCB: ( FileErrorCallback ) 可选 创建或打开文件失败的回调函数  
          */
          // 创建或打开文件  
          fs.root.getFile(fileName, {
            create: true
          }, function (fileEntry) {
            // 获得平台绝对路径     
            var fullPath = fileEntry.fullPath;
            console.log('平台绝对路径', fullPath);

            if (plus.os.name == "Android") {
              // 引入安卓原生类  
              var FileOutputStream = plus.android.importClass("java.io.FileOutputStream");
              //如果文件不存在则创建文件，如果文件存在则删除文件后重新创建文件  
              var out = new FileOutputStream(fullPath);
              /**  
               * 此处需要把base64前缀去除，在写入字节流数组  
               * 去除头部data:image/jpg;base64,留下base64编码后的字符串  
               **/
              //base64解密得到字节流bytes；    
              var bytes = Base64.decode(base64, 0);
              try {
                console.log(bytes);
                out.write(bytes); // byte 数组写入此文件输出流中。  
                out.flush(); //刷新写入文件中去。  
                out.close(); //关闭此文件输出流并释放与此流有关的所有系统资源。  
                result(fullPath)
              } catch (e) {
                console.log(e.message);
                reject(e.message)
              }
            } else {
              var NSData = plus.ios.importClass('NSData');
              var nsData = new NSData()
              nsData = nsData.initWithBase64EncodedStringoptions(base64, 0)
              if (nsData) {
                nsData.plusCallMethod({
                  writeToFile: fullPath,
                  atomically: true
                })
                plus.ios.deleteObject(nsData)
                result(fullPath)
              }
            }
          });
        });
      })
    },
    //获取owner信息
    getOwner() {
      return new Promise((resolve, reject) => {
        Vue.prototype.$http
          .get('/Api/FactoryModel/GetEnterprise', {})
          .then(res => {
            if (Vue.prototype.$isApiSuccess(res)) {
              var result = Vue.prototype.$getApiData(res) != null ? Vue.prototype.$getApiData(res) : {
                EnterpriseCode: ""
              };
              Vue.prototype.$store.commit("setOwnerCode", result.EnterpriseCode)
              resolve(result.EnterpriseId)
            } else {
              reject()
            }
          })
          .catch(err => {
            reject()
            // console.log(err)
          });
      })
    },
    //获取系统设置项
    // getSystemSetting() {
    // 	Vue.prototype.$http
    // 		.get('/Api/SystemSetting/getNamingArgs')
    // 		.then(res => {
    // 			if (Vue.prototype.$isApiSuccess(res)) {
    // 				var result = Vue.prototype.$getApiData(res);
    // 				Vue.prototype.$store.commit("setSystemSetting", result)
    // 			}
    // 		})
    // 		.catch(err => {
    // 			// console.log(err)
    // 		});
    // },
    //获取功能权限
    getAcl() {
      Vue.prototype.$http
        .get("/Api/SystemMgmt/getSystemFunctionPermission?visitorType=User&&visitorId=" + uni.getStorageSync("UserId"))
        .then(res => {
          if (Vue.prototype.$isApiSuccess(res)) {
            var result = Vue.prototype.$getApiData(res);
            let obj = {}
            result.forEach(item => {
              obj[item.SystemModuleCode + "." + item.SystemFunctionCode + "." + item.SystemFunctionRightCode] = true
            })
            Vue.prototype.$store.commit("setAclPermission", obj)
          }
        })
        .catch(err => {
          // console.log(err)
        });

    },
    // 获取生产数据域区域权限（对齐 Web GetDataPermissionByUserId）
    getDataPermission() {
      const DATA_SCOPE_TYPE_AREA = 1
      const DATA_ENTITY_ORDER = 0
      return new Promise((resolve, reject) => {
        const userCode = uni.getStorageSync('UserCode') || ''
        const accountCodeAdmin = Vue.prototype.$store.state.accountCodeAdmin || 'admin'
        if (userCode === accountCodeAdmin || userCode.toUpperCase() === String(accountCodeAdmin).toUpperCase()) {
          Vue.prototype.$store.commit('setDataAreaPermission', { orderMgmtAreaIds: [] })
          resolve()
          return
        }
        const userId = uni.getStorageSync('UserId')
        Vue.prototype.$http
          .post('/api/SystemMgmt/GetDataPermissionByUserId?userId=' + userId, '{}')
          .then(res => {
            if (Vue.prototype.$isApiSuccess(res)) {
              const data = Vue.prototype.$getApiData(res)
              const rights = Array.isArray(data) ? data : []
              const areaRights = rights.filter(r => r.DataScopeType === DATA_SCOPE_TYPE_AREA)
              const orderMgmtAreaIds = [...new Set(
                areaRights
                  .filter(r => r.DataEntityType === DATA_ENTITY_ORDER)
                  .map(r => r.DataScopeId)
              )]
              Vue.prototype.$store.commit('setDataAreaPermission', { orderMgmtAreaIds })
              resolve()
            } else {
              reject(res)
            }
          })
          .catch(err => {
            reject(err)
          })
      })
    }
  }
})

//导出store对象
export default store