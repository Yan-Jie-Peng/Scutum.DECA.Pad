<template>
  <view class="inventory-out" :style="{top:0+'px'}" @click="hidden(0)" v-show="showValueIn" @touchmove.prevent>
    <view class="inventory-container" :style="{top:pageType==1?inventoryTop +'px':inventoryTop+'px'}" @click.stop="clickContainer">
      <!-- 选择点位 -->
      <template v-if="pageType==1">
        <view class='tabs-container'>
          <view class="tabs-item tabs-item-current">选择点位
            <view class="swiperIcon"></view>
          </view>
        </view>
      </template>

      <view v-if="pageType==1" class="page-list-container">
        <view class="my-tab-out" :style="{paddingLeft:'10px',paddingRight:'10px',}">
          <scroll-view class="my-tab-container" scroll-x="true" style="padding: 0px 0 10px 0;">
            <view class="my-tab-in" :style="{width:tabWidth+'px'}">
              <view :class="tabIndex==index?'my-tab-item my-current-tab-item':'my-tab-item'" v-for="(item,index) in TagTypeList" :key="index" @click="clickTab(item,index)">
                <view class="my-tab-name">{{(item.DisplayName)}}</view>
                <view class="my-tab-line"></view>
              </view>
            </view>
          </scroll-view>
        </view>
        <view class="search-input-container" v-if="!hasList">
          <view class="search-input">
            <input placeholder="点位名称" v-model="searchRoleInputIn" @focus="showClear=true" />
          </view>
          <text class="search-btn" @click='searchRole'>搜索</text>
          <i class="hp-iconfont hp-icon-fork input-clear" v-show="showClear&&searchRoleInputIn.length>0" @click="searchRoleInputIn='';"></i>
        </view>
        <view class="list-container" :style="{top:listTop +'px',bottom:IsSingle?'10px':'80px'}" @touchmove.stop>
          <view v-if="tagList.length>0">
            <view class="list-item" v-for="(item,index) in tagList" :key="index" v-show="!loadingIn" @click="adduser(item)">
              <view class="list-code" style="display: flex;height: 100%;justify-content: space-between;align-items: center;padding-right: 35px;">
                <view style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;padding-right: 30px">
                  {{item.TagName}}
                </view>
                <view>{{item.Memo}}</view>
              </view>
              <view class="list-btn-check">
                <i v-show="choosedIDList.indexOf(item.TagId)>-1" class="hp-icon-xuanze_xuanzhong hp-iconfont"></i>
                <i v-show="choosedIDList.indexOf(item.TagId)==-1" class="hp-icon-xuanze hp-iconfont"></i>
              </view>
            </view>
          </view>
          <view v-else style="text-align: center;color: #999999;padding-top: 20px;" v-show="!loadingIn">
            {{$t('Message.Product_NoData')}}
          </view>
          <view v-show="loadingIn" style="text-align: center;color: #999999;padding-top: 20px;">
            {{$t('Message.Product_Loading')}}</view>
        </view>

        <view class="button-out" :style="{paddingBottom:0}" v-if="!IsSingle">
          <button @click="sure" class="mybutton" v-show="!loadingIn">{{$t('Message.Operator_Confirm')}}</button>
        </view>
      </view>

    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message" :duration="3000"></uni-popup-message>
    </uni-popup>
  </view>
</template>

<script>
import xsInput from "@/components/xsInput.vue"
import moment from '@/common/js/moment.js';
let timer;
export default {
  data() {
    return {

      TagTypeList: [],
      tagList: [],
      PointList2: [],
      tabWidth: 0,
      tabIndex: 0,
      PageSize: 20, //一页加载20条
      PageIndex: 1,
      PageCount: 1, //总页数
      searchData: {

      },
      canEdit: true,
      loadingIn: false,
      formData: {},
      pageType: 1, //1 显示产品列表选择页，2 显示添加页
      choosedList: [],
      choosedIDList: [],
      showValueIn: false,
      first: true,
      dataList: [],
      searchInputIn: '',
      searchRoleInputIn: '',
      role: '',
      user: '',
      type: "",
      message: "",
      listTop: 130,
      inventoryTop: 0,
      barHeight: 0,
      showClear: false,
      UnitList: [],
      UnitRange: [],
      InventoryClass: []
    }
  },
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  components: {
    xsInput,
  },
  props: {
    DeviceId: {},
    loading: {
      type: Boolean,
      default: false
    },
    showValue2: {
      type: Boolean,
      default: false
    },

    choosedDataList: {
      type: Array,
      default: function () {
        return []
      }
    },
    listData: { //用父组件传进来的产品列表
      type: Array,
      default: function () {
        return []
      }
    },
    hasList: { //true的时候，组件内部不调用产品接口，用父组件传进来的产品列表
      type: Boolean,
      default: false
    },
    IsSingle: { //是否是单选，默认多选
      type: Boolean,
      default: false
    },
  },
  watch: {
    showValue2(newv) {
      this.searchRoleInputIn = ""
      let self = this
      if (newv) {
        this.PointList2 = []
        this.tagList = []
        this.PageCount = 1
        this.PageIndex = 1
        this.loadingIn = true
        this.$getDictionary("/api/Iot/getTagTypeList", 1).then(result => {
          this.TagTypeList = result
          this.setTabWidth()
          this.getDeviceTagList()
        })

        setTimeout(function () {
          self.showValueIn = true
          self.inventoryTop = 70
          self.choosedList = JSON.parse(JSON.stringify(self.choosedDataList))
          let arr = []
          self.choosedDataList.forEach(item => {
            arr.push(item.TagId)
          })
          self.choosedIDList = arr
        }, 100)
        this.first = true
      } else {
        self.showValueIn = false
        this.inventoryTop = 600
      }
    },
  },
  mounted() {
    // #ifdef H5
    this.barHeight = this.$store.state.sysCustomBar
    // #endif
    this.PointList2 = []
    this.PageCount = 1
    this.PageIndex = 1
    this.loadingIn = true
    this.listTop = 130
  },
  methods: {

    hidden(n) {
      this.inventoryTop = 600
      let self = this
      setTimeout(function () {
        self.$emit("update:showValue2", false)
      }, 200)
    },
    getLabel(item) {
      if (item.Value == "System") {
        return "系统"
      } else if (item.Value == "User") {
        return "用户"
      } else if (item.Value == "Calculate") {
        return "计算"
      } else if (item.Value == "Virtual") {
        return "虚拟"
      } else {
        return item.Value
      }
    },


    getDeviceTagList() {
      let doc = this
      this.PointList2 = []
      var sortFilter = {}
      let filters = []
      // if (this.DeviceTagType) {
      // 	filters.push({
      // 		fieldName: 'TagType',
      // 		operator: 'equals',
      // 		FieldValues: [this.DeviceTagType]
      // 	})
      // }
      if (this.DeviceId) {
        filters.push({
          fieldName: 'DeviceId',
          operator: 'equals',
          FieldValues: [this.DeviceId]
        })
      }
      if (this.searchRoleInputIn) {
        filters.push({
          fieldName: 'TagName',
          operator: 'contains',
          FieldValues: [this.searchRoleInputIn]
        })
      }
      sortFilter.filterConditions = filters;
      let url = '/api/Iot/GetTagList'
      return new Promise(resolve => {

        doc.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          uni.hideLoading()
          this.loadingIn = false
          if (this.$isApiSuccess(res)) {
            let result = (this.$getApiData(res) || {}).Collection
            let arr0 = []
            doc.TagTypeList.forEach(a => {
              let obj = {}
              doc.$set(obj, "TagType", a.EnumValue)
              let arr = result.filter(b => {
                return b.TagType.toString() == a.EnumValue
              })
              doc.$set(obj, "List", arr)
              arr0.push(obj)
            })
            doc.PointList2 = arr0
            if (this.TagTypeList.length > 0) {
              this.clickTab(this.TagTypeList[0], 0)
            }
            resolve()
          } else {
            doc.type = "error";
            doc.message = doc.$errorMsg(doc.$getApiBody(res))
            doc.$refs.popup.open()
          }
        })
      })

    },
    clickTab(item, index) {
      this.tabIndex = index
      this.scrollToTop1 = this.scrollToTop1 ? 0 : 1
      this.DeviceTagType = this.TagTypeList[index].EnumValue
      let obj = this.PointList2.find(a => {
        return a.TagType == item.EnumValue
      })
      if (obj) {
        this.tagList = obj.List
      } else {
        this.tagList = []
      }
      this.$forceUpdate()
    },
    setTabWidth() {
      this.$nextTick(function () {
        this.$nextTick(async function () { //tabWidth
          let w = 0
          const query = uni.createSelectorQuery();
          // 选择所有具有指定类名的元素
          await query.selectAll('.my-tab-item').boundingClientRect(function (rects) {
            // 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
            rects.forEach(a => {
              w = w + a.width
            })
          }).exec();
          this.tabWidth = w
        })
      })
    },
    searchRole() {
      let self = this
      self.PointList2 = []
      this.tagList - []
      self.PageCount = 1
      self.PageIndex = 1
      this.loadingIn = true
      this.getDeviceTagList()

    },

    search() {
      let self = this
      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(function () {
        self.searchList()
      }, 800)

    },
    clickContainer() { },
    adduser(item) {
      let obj = this.choosedDataList.find(a => {
        return a.TagId == item.TagId
      })
      if (obj && obj.fixed) { //不能取消的选择
        return
      }
      if (!this.IsSingle) {
        let index = this.choosedIDList.indexOf(item.TagId)
        if (index > -1) {
          this.choosedList.splice(index, 1)
          this.choosedIDList.splice(index, 1)
        } else {
          this.choosedList.push(item)
          this.choosedIDList.push(item.TagId)
        }
      } else {
        this.choosedList = [item]
        this.choosedIDList = [item.TagId]
        this.sure()
      }

    },
    sure() {
      let self = this;
      setTimeout(function () {
        self.$emit("update:showValue2", false)
        self.$emit("chooseData", self.choosedList)
      }, 200)
    },

  }
}
</script>

<style scoped>
.my-tab-in {
  display: flex;
  justify-content: space-around;
}

.inventory-out {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: rgba(0, 0, 0, 0.4);
  z-index: 10;
}

.tabs-container {
  position: relative;
  width: 85%;
  height: 40px;
  margin: auto;
  display: flex;
  background-color: #ffffff;
  margin-bottom: 10px;
  /* box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.1), -1px -1px 5px rgba(0, 0, 0, 0.1); */
}

.tabs-item {
  width: 100%;
  height: 100%;
  text-align: center;
  line-height: 40px;
  color: #333333;
  font-size: 14px;
}

.tabs-item-current {
  /* background-color: #4cabce; */
  color: #000000;
  font-weight: bold;
  font-size: 16px;
}

.swiperIcon {
  height: 4px;
  width: 16px;
  z-index: 1;
  margin: auto;
  background-color: #dc3040;
  border-radius: 2px;
}

.inventory-container {
  position: absolute;
  width: 100%;
  bottom: 0;
  background-color: #ffffff;
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  transition: all ease-out 0.3s;
}

.title {
  position: relative;
  width: 100%;
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  color: #000000;
  height: 55px;
  line-height: 55px;
}

.finish {
  position: absolute;
  color: #007aff;
  right: 16px;
  line-height: 30px;
  height: 30px;
  top: 0;
  font-size: 13px;
  font-weight: normal;
}

.search-input-container {
  position: relative;
  height: 32px;
  margin-top: 10px;
  width: calc(100% - 32px);
  margin: auto;
  background-color: #efedf1;
  border-radius: 4px;
}

.search-input {
  position: absolute;
  height: 100%;
  line-height: 32px;
  left: 16px;
  right: 72px;
  top: 0;
}

.search-input uni-input {
  height: 32px;
  line-height: 32px;
}

.search-input >>> .uni-input-input,
.search-input >>> .uni-input-placeholder {
  font-size: 13px !important;
}

.search-btn {
  position: absolute;
  display: block;
  right: 0px;
  top: 3px;
  height: 26px;
  line-height: 26px;
  font-size: 14px;
  color: #dc3040;
  width: 50px;
  text-align: center;
  border-radius: 4px;
  font-weight: bold;
}

.search-btn:before {
  position: absolute;
  content: "";
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 1px;
  background-color: #bababa;
}

/* .ims-icon-sousuo {
		line-height: 32px;
		margin-right: 15px;
		color: #999999;
		float: right;
	} */
.input-clear {
  position: relative;
  float: right;
  margin-right: 54px;
  color: #dadada;
  font-size: 14px;
  line-height: 32px;
}

.input-sousuo {
  position: relative;
  float: right;
  color: #999999;
  font-size: 16px;
  line-height: 32px;
  margin-right: 15px;
}

.input-placeholder {
  color: #999;
  font-size: 14px;
}

.num-text {
  position: relative;
  color: #999999;
  font-size: 13px;
  padding-left: 10px;
  margin-top: 10px;
}

.list-container {
  position: absolute;
  bottom: 80px;
  width: 100%;
  left: 0;
  overflow: auto;
}

.list-item {
  position: relative;
  margin-bottom: 10px;
  padding-right: 40px;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: calc(100% - 32px);
  margin: auto;
  height: 52px;
  border-bottom: 1px solid #e9e8e8;
  padding: 6px 0;
}

.list-code {
  font-size: 14px;
  font-weight: bold;
  color: #333333;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.list-name {
  font-size: 10px;
  color: #666666;
}

/* .list-btn {
		position: absolute;
		right: 0px;
		top: 6px;
		height: 24px;
		width: 60px;
		line-height: 24px;
		font-size: 12px;
		text-align: center;
		background-color: #DC3040;
		border-radius: 4px;
		color: #FFFFFF;
		font-weight: bold;
	} */

.list-btn-no {
  background-color: #f1f1f1;
  color: #333333;
}

.list-btn-check {
  position: absolute;
  right: 0px;
  top: 0px;
  height: 100%;
  line-height: 52px;
  text-align: center;
}

.list-btn-check .hp-icon-xuanze {
  color: #9494a0;
  font-size: 20px;
}

.list-btn-check .hp-icon-xuanze_xuanzhong {
  color: #dc3040;
  font-size: 20px;
}

.inventorys-select {
  position: relative;
  overflow: auto;
  margin-top: 10px;
  margin-bottom: 10px;
  clear: both;
}

.inventorys {
  color: #007aff;
  font-size: 12px;
  padding: 4px 14px;
  border-radius: 10px;
  background-color: rgba(0, 122, 255, 0.2);
  float: left;
  margin-left: 10px;
  margin-bottom: 4px;
}

.button-out {
  position: fixed;
  width: 100%;
  bottom: 0;
  background-color: #ffffff;
}

.mybutton {
  margin: 20px 16px 20px 16px;
  font-size: 14px;
  background: #dc3040;
  border-radius: 20px;
  color: #ffffff;
  height: 40px;
  line-height: 40px;
}

.mybutton:after {
  border: none;
}

.item-content {
  padding: 5px;
  background-color: #ffffff;
  width: 100%;
  box-sizing: border-box;
}

.item-content-title {
  font-size: 14px;
  color: #333333;
  padding-left: 12px;
  padding-top: 8px;
}

.red-required {
  color: red;
}
</style>