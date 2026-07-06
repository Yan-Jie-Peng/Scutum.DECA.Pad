<template>
  <!-- 创建企业 -->
  <view>
    <view class="scroll-out">
      <view class="enterpris-container enterpris-container1">
        <!-- <view class="title">创建企业</view> -->
        <view class="input-container">
          <text class="red">*</text>
          <xsInput :value="formData.EnterpriseId" name="" labelWidth="0px" placeholder="请输入企业ID" type="input" @changeValue="(newv)=>{changeValue1(newv,'EnterpriseId')}"></xsInput>
        </view>

        <view class="input-container">
          <text class="red">*</text>
          <xsInput :value="formData.EnterpriseName" name="" labelWidth="0px" placeholder="请输入企业名称" type="input" @changeValue="(newv)=>{changeValue1(newv,'EnterpriseName')}"></xsInput>
        </view>
        <view class="input-container">
          <text class="red">*</text>
          <xsInput :value="formData.EnterpriseShortName" name="" labelWidth="0px" placeholder="请输入企业简称" type="input" @changeValue="(newv)=>{changeValue1(newv,'EnterpriseShortName')}"></xsInput>
        </view>
        <view class="input-container">
          <text class="red"></text>
          <xsInput :value="formData.EnterpriseSlogan" name="" labelWidth="0px" placeholder="请输入企业标语" type="input" @changeValue="(newv)=>{changeValue1(newv,'EnterpriseSlogan')}"></xsInput>
        </view>
        <view class="input-container no-border">
          <text class="red"></text>
          <xsInput :value="formData.name" name="" labelWidth="0px" placeholder="请选择企业LOGO" type="input" :disabled="true"></xsInput>
        </view>
        <uni-file-picker ref="filePicker" disable-preview :del-icon="true" return-type="object" v-model="imageValue" fileMediatype="image" @select="select" @delete="delete_"><i class="hp-iconfont hp-icon-jia" style="font-size: 20px;color: #b5b5b5;"></i></uni-file-picker>
        <!-- <view class="plus-img">+</view> -->
      </view>
    </view>
    <button @click="next(1)" v-if="actionType==1" :class="formData.EnterpriseName&&formData.EnterpriseShortName?'mybutton ':'mybutton '" :style="{bottom:$store.state.safeAreaInsets_bottom+20+'px'}">下一步</button>
    <button @click="next(2)" v-if="actionType==2" :class="formData.EnterpriseName&&formData.EnterpriseShortName?'mybutton ':'mybutton '" :style="{bottom:$store.state.safeAreaInsets_bottom+20+'px'}">保存</button>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message"></uni-popup-message>
    </uni-popup>
  </view>
</template>

<script>
export default {
  data() {
    return {
      imageValue: [],
      type: "",
      message: "",
      formData: {
        EnterpriseName: "",
        EnterpriseShortName: "",
        EnterpriseSlogan: "",
        EnterpriseLogo: ""
      },
      filePath: "",
      loadingSubmit: false,
      actionType: 1
    }
  },
  onLoad(option) {
    if (option.EnterpriseId) {
      this.$set(this.formData, "EnterpriseId", option.EnterpriseId)
      this.getEnterprise(option.EnterpriseId)
      uni.setNavigationBarTitle({
        title: "编辑企业"
      })
      this.actionType = 2
    } else {
      uni.setNavigationBarTitle({
        title: "创建企业"
      })
      this.actionType = 1
    }
  },
  mounted() { },
  methods: {
    getEnterprise(EnterpriseId) {
      this.$http.get("/Api/FactoryModel/GetEnterprise").then(res => {
        if (this.$isApiSuccess(res)) {
          let result = this.$getApiData(res)
          this.formData = result
          if (result.EnterpriseLogo) {
            this.imageValue = [{
              "url": this.$getPathByServerPath(result.EnterpriseLogo)
            }]
          }
        } else {
          this.type = "error";
          this.message = this.$errorMsg(this.$getApiBody(res))
          this.$refs.popup.open()
        }
      })
    },
    changeValue1(newv, value) {
      this.$set(this.formData, value, newv)
    },
    select(e) {
      this.filePath = e.tempFilePaths[0]
    },
    delete_(e) {
      this.filePath = ""
      this.formData.EnterpriseLogo = ""
    },
    next(actionType) {
      if (!this.formData.EnterpriseId) {
        this.type = "warn";
        this.message = "请填写公司ID";
        this.$refs.popup.open()
        return;
      }
      if (!this.formData.EnterpriseName || !this.formData.EnterpriseShortName) {
        this.type = "warn";
        this.message = "请填写公司名称和简称";
        this.$refs.popup.open()
        return;
      }
      let doc = this
      uni.showLoading({
        mask: true
      })
      if (this.loadingSubmit) {
        return
      }
      this.loadingSubmit = true
      if (actionType == 1) {
        this.$store.dispatch("getDownloadFile", this.formData.EnterpriseId).then(resfile => {
          saveEnterprise(resfile)
        }).catch(err => {
          doc.loadingSubmit = false
          uni.hideLoading()
          doc.type = "error";
          doc.message = err
          doc.$refs.popup.open()
        })
      } else {
        saveEnterprise()
      }

      function saveEnterprise(resfile) {

        if (doc.filePath) {
          uni.uploadFile({ //上传图片
            url: uni.getStorageSync('ConfigHttpIP') + "/api/Server/Upload",
            name: "file",
            filePath: doc.filePath,
            header: {
              'Authorization': "Bearer " + uni.getStorageSync("token")
            },
            success: (uploadFileRes) => {
              let res1 = JSON.parse(uploadFileRes.data)
              if (res1.Status == 200) {
                let message = res1.Data
                doc.formData.EnterpriseLogo = message.replace(/^\"|\"$/g, '')
                submit(resfile)
              } else {
                doc.loadingSubmit = false
                uni.hideLoading()
                doc.formData.EnterpriseLogo = ""
                doc.type = "error";
                doc.message = doc.$t("Notice.Upload_ImageFail");
                doc.$refs.popup.open()
              }
            },
            fail: (err) => {
              doc.loadingSubmit = false
              uni.hideLoading()
              doc.$refs.filePicker.clearFiles()
              doc.type = "error";
              doc.message = err
              doc.$refs.popup.open()
            }
          })
        } else {
          submit(resfile)
        }

        function submit(resfile) {
          doc.formData.EnterpriseCode = doc.formData.EnterpriseName
          doc.$http.post("/Api/FactoryModel/SetEnterprise", JSON.stringify(doc.formData)).then(res => {
            uni.hideLoading()
            if (this.$isApiSuccess(res)) {
              doc.loadingSubmit = false
              if (actionType == 1) {
                doc.$store.dispatch("uploadLicenseFile", [resfile, doc.formData.EnterpriseId]).then(e1 => {
                  doc.$store.dispatch("getLicense", doc.formData.EnterpriseId).then(e1 => {
                    uni.redirectTo({
                      url: "/pages/index/enterprise2"
                    })
                  }).catch(err => {
                    uni.showModal({
                      title: '提示',
                      showCancel: false,
                      content: err[1],
                      success: function (res) {
                        if (res.confirm) {
                          this.$store.commit("clearLogin")
                          uni.reLaunch({
                            url: '/pages/index/init'
                          })
                        }
                      }
                    });
                  })
                }).catch(err => {
                  doc.loadingSubmit = false
                  doc.type = "error";
                  doc.message = err
                  doc.$refs.popup.open()
                })
              } else {
                uni.redirectTo({
                  url: "/pages/index/enterpriseEdit"
                })
              }
            } else {
              doc.loadingSubmit = false
              doc.type = "error";
              doc.message = doc.$errorMsg(doc.$getApiBody(res))
              doc.$refs.popup.open()
            }
          })
        }
      }
    },

  }
}
</script>

<style scoped>
@import "@/common/css/enterPrise.css";
</style>