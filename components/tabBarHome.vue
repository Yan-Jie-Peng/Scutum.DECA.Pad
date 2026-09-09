<template>
  <!-- :style="{paddingBottom:$store.state.safeAreaInsets_bottom+'px'}" -->
  <view :class="$store.state.IsIpcRenderer?'tabBar tabBar-ipcRenderer':'tabBar tabBar-no-ipcRenderer'" :style="{top:$store.state.IsIpcRenderer?100+'px':'auto',bottom:0}">
    <view class="tabBar_out hiddenSplit">
      <view :class="currentTab=='menu'?'tabBar_item tabBar_item_current':'tabBar_item'" @click="tabTo('menu')">
        <i class="scutumfont scutum-nine-squares-full"></i>
        <view class='tabBar_item_text'>菜单</view>
      </view>
      <view :class="currentTab=='my'?'tabBar_item tabBar_item_current':'tabBar_item'" @click="tabTo('my')">
        <i class="scutumfont scutum-wode4"></i>
        <view class='tabBar_item_text'>{{$t("Message.BarHome_My")}}</view>
      </view>
      <view :class="currentTab=='setting'?'tabBar_item tabBar_item_current':'tabBar_item'" @click="tabTo('setting')" v-if="$store.state.IsIpcRenderer">
        <i class="scutumfont scutum-shezhi-1" v-show="currentTab=='setting'"></i>
        <i class="scutumfont scutum-shezhi" v-show="currentTab!='setting'"></i>
        <view class='tabBar_item_text'>{{$t("Message.BarHome_Setting")}}</view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {};
  },
  props: ['currentTab'],
  methods: {
    tabTo(path) {
      this.$emit('changeTab', path, false);
    }
  }
};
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

.tabBar_item {
  position: relative;
  width: calc(100% / 2);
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
</style>
