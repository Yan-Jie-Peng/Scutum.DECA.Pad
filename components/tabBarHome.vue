<template>
  <!-- :style="{paddingBottom:$store.state.safeAreaInsets_bottom+'px'}" -->
  <view :class="$store.state.IsIpcRenderer?'tabBar tabBar-ipcRenderer':'tabBar tabBar-no-ipcRenderer'" :style="{top:$store.state.IsIpcRenderer?100+'px':'auto',bottom:0}">
    <view class="tabBar_out hiddenSplit">
      <view :class="(currentTab=='workOrder'||currentTab=='downtime'||currentTab=='materialPick')?'tabBar_item tabBar_item_current':'tabBar_item'" @click="tabTo('workOrder',false)">
        <i class="scutumfont scutum-gongdan" v-show="currentTab=='workOrder'||currentTab=='downtime'||currentTab=='materialPick'"></i>
        <i class="scutumfont scutum-gongdan" v-show="currentTab!='workOrder'&&currentTab!='downtime'&&currentTab!='materialPick'"></i>
        <view class='tabBar_item_text'>生产</view>
        <view v-if="showWorkOrderMenu" class="quality-menu" @click.stop>
          <view class="menu-item" @click="selectWorkOrderType('shift')">
            <text>开班管理</text>
          </view>
          <view class="menu-item" @click="selectWorkOrderType('downtime')">
            <text>停线管理</text>
          </view>
          <view class="menu-item" @click="selectWorkOrderType('materialPick')">
            <text>原料管理</text>
          </view>
        </view>
      </view>
      <view :class="currentTab=='quality'?'tabBar_item tabBar_item_current':'tabBar_item'" @click="tabTo('quality',false)">
        <i class="scutumfont scutum-zhijian" v-show="currentTab=='quality'"></i>
        <i class="scutumfont scutum-zhijian" v-show="currentTab!='quality'"></i>
        <view class='tabBar_item_text'>质检</view>
        <view v-if="showQualityMenu" class="quality-menu" @click.stop>
          <view class="menu-item" @click="selectQualityType('1000')">
            <text>IPQC-首件检</text>
          </view>
          <view class="menu-item" @click="selectQualityType('1100')">
            <text>IPQC-巡检</text>
          </view>
          <view class="menu-item" @click="selectQualityType('1200')">
            <text>FQC-最终检</text>
          </view>
        </view>
      </view>
   <!--   <view :class="currentTab=='sop'?'tabBar_item tabBar_item_current':'tabBar_item'" @click="tabTo('sop',false)">
        <i class="scutumfont scutum-zuoyezhidaoshu" v-show="currentTab=='sop'"></i>
        <i class="scutumfont scutum-zuoyezhidaoshu" v-show="currentTab!='sop'"></i>
        <view class='tabBar_item_text'>SOP</view>
      </view> -->
      <view :class="currentTab=='my'?'tabBar_item tabBar_item_current':'tabBar_item'" @click="tabTo('my',false)">
        <i class="scutumfont scutum-wode4" v-show="currentTab=='my'"></i>
        <i class="scutumfont scutum-wode4" v-show="currentTab!='my'"></i>
        <view class='tabBar_item_text'>{{$t("Message.BarHome_My")}}</view>
      </view>
      <view :class="currentTab=='setting'?'tabBar_item tabBar_item_current':'tabBar_item'" @click="tabTo('setting',false)" v-if="$store.state.IsIpcRenderer">
        <i class="scutumfont scutum-shezhi-1" v-show="currentTab=='setting'"></i>
        <i class="scutumfont scutum-shezhi" v-show="currentTab!='setting'"></i>
        <view class='tabBar_item_text'>{{$t("Message.BarHome_Setting")}}</view>
      </view>
    </view>
  </view>
</template>

<script>
import {
  hex_md5
} from '../common/js/md5.js';
export default {
  data() {
    return {
      myText: '',
      num_cloud: 0,
      num_szgc: 0,
      alarmInfoList: [],
      alarmInfoNum: 0,
      showQualityMenu: false,
      showWorkOrderMenu: false
    }
  },
  props: ['currentTab'],
  computed: {
    i18n() {
      return this.$t('Service')
    }
  },
  mounted() {
    let self = this

  },
  onUnload() {
    uni.$off("refreshAlarmNum")
  },
  watch: {

  },
  onHide() {
    if (timerAlarm) {
      clearTimeout(timerAlarm)
    }
  },
  methods: {
    //tab内部切换页面
    tabTo(path, flag) {
      if (path == 'quality') {
        this.showWorkOrderMenu = false
        this.showQualityMenu = !this.showQualityMenu
      } else if (path == 'workOrder') {
        this.showQualityMenu = false
        this.showWorkOrderMenu = !this.showWorkOrderMenu
      } else {
        this.showQualityMenu = false
        this.showWorkOrderMenu = false
        this.$emit("changeTab", path, flag)
      }
    },
    selectQualityType(type) {
      this.showQualityMenu = false
      this.showWorkOrderMenu = false
      this.$emit("changeTab", 'quality', false, type)
    },
    selectWorkOrderType(type) {
      this.showWorkOrderMenu = false
      this.showQualityMenu = false
      if (type === 'downtime') {
        this.$emit("changeTab", 'downtime', false)
      } else if (type === 'materialPick') {
        this.$emit("changeTab", 'materialPick', false)
      } else {
        this.$emit("changeTab", 'workOrder', false)
      }
    }
  }
}
</script>

<style scoped>
.tabBar {
  position: fixed;
  background-color: #fff;
  z-index: 1;
}

.tabBar-ipcRenderer {
  width: 80px;
  left: 0;
  bottom: 0;
  padding-top: 10px;
}

.tabBar-no-ipcRenderer {
  width: 100%;
  height: 65px;
  left: 0;
  bottom: 0;
  border-top: 1px solid var(--line-gray);
  /* 苹果手机距离底部的安全距离 */
  padding-bottom: env(safe-area-inset-bottom);
}

.tabBar_out {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-around;
}

.tabBar_out4 .tabBar_item {
  /* width: calc(100%/4) */
}

.tabBar_item {
  position: relative;
  width: calc(100% / 5);
  float: left;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  padding: 10px 0;
  box-sizing: border-box;
}

.tabBar-ipcRenderer .tabBar_item {
  height: 60px;
  width: 100%;
}

.tabBar-ipcRenderer .tabBar_out {
  flex-wrap: wrap;
  height: 360px;
}

.tabBar_item .tabBar_item_text {
  width: 100%;
  text-align: center;
  font-size: 13px;
  /* font-weight: bold; */
  line-height: 24px;
  white-space: nowrap;
  color: #000;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tabBar_item .scutumfont {
  font-size: 25px;
  color: #000;
}

.tabBar_item_current .tabBar_item_text {
  color: var(--color-theme1);
  font-weight: bold;
}

.tabBar_item_current .scutumfont {
  color: var(--color-theme1);
}

.tabBar_item:before {
  position: absolute;
  width: 1px;
  height: 50px;
  content: "";
  background-color: #cccccc;
  left: 0;
  top: 0;
}

.tabBar_item_first:before,
.hiddenSplit .tabBar_item:before {
  display: none;
}

.center_item {
  position: absolute;
  text-align: center;
  width: 60px;
  height: 60px;
  /* width: 56px;
		height: 56px; */
  border-radius: 200px;
  margin: auto;
  left: 0;
  right: 0;
  top: -16px;
  background-color: #ffffff;
  border: 1px solid #ededf1;
  /* background-image: radial-gradient(#363a9d, #696eea); */
  /* background-image: linear-gradient(to right, rgba(255,0,0,0), rgba(15,67,218,1)); */
  /* background-color: #0f43da; */
  /* padding-top: 10px; */
  box-sizing: border-box;
  /* box-shadow: 1px 1px 10px rgba(0, 0, 0, 0.1), -1px -1px 10px rgba(0, 0, 0, 0.1), -1px 1px 10px rgba(0, 0, 0, 0.1), 1px -1px 10px rgba(0, 0, 0, 0.1); */
}

.center_item_in {
  position: relative;
  width: 40px;
  height: 40px;
  background-color: var(--color-theme1);
  border-radius: 200px;
  margin: auto;
  margin-top: 12px;
}

.center_item_in_back {
  position: absolute;
  left: -1px;
  right: -1px;
  background-color: #ffffff;
  top: 15px;
  bottom: -1px;
}

.center_item i {
  color: #fff;
  font-size: 19px;
  line-height: 40px;
}

.center_item_text {
  /* color: #FFFFFF;
		font-size: 12px;
		line-height: 18px;
		width: 100%;
		text-align: center;
		font-weight: bold; */
  font-size: 12px;
  width: 100%;
  position: absolute;
  padding-top: 32px;
  text-align: center;
  color: #363a9d;
  font-weight: bold;
  z-index: -1;
}

.m-iconfont {
  font-size: 21px;
}

.dot {
  position: absolute;
  height: 7px;
  width: 7px;
  border-radius: 50%;
  line-height: 7px;
  background-color: var(--color-theme1);
  text-align: center;
  top: 3px;
  left: calc(50% + 3px);
}

.info-cicle {
  position: absolute;
  width: 18px;
  height: 18px;
  line-height: 18px;
  font-size: 10px;
  color: #fff;
  border-radius: 20px;
  background-color: var(--color-theme1);
  text-align: center;
  right: calc(50% - 22px);
  top: 5px;
  box-sizing: border-box;
}

.info-cicle[checked="|true"] {
  border: 1px solid #fff;
  width: 19px;
  height: 19px;
  line-height: 16px;
}

.info-cicle-dot {
  font-size: 15px;
}

/* 质检子菜单 */
.quality-menu {
  position: absolute;
  bottom: 60px;
  left: 50%;
  transform: translateX(-50%);
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 1001;
  min-width: 100px;
  text-align: center;
  overflow: hidden;
}

.menu-item {
  line-height: 40px;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid var(--line-gray);
  white-space: nowrap;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background-color: var(--back-gray);
}
</style>