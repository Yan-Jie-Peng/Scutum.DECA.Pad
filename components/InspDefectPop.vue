<template>
  <view class="inventory-out" :style="{ top: barHeight + 'px' }" @click="hidden(0)" v-show="showValueIn" @touchmove.prevent>
    <view class="inventory-container" :style="{ top: pageType == 1 ? inventoryTop + 'px' : inventoryTop + 'px' }" @click.stop="clickContainer">
      <template v-if="pageType == 1">
        <view class="tabs-container">
          <view class="tabs-item tabs-item-current">选择缺陷
            <view class="swiperIcon"></view>
          </view>
        </view>
      </template>

      <view v-if="pageType == 1">
        <view class="handle-container" style="margin-top:0">
          <view class="input-container" style="width:calc(100% - 30px)">
            <input type="text" class="input1" style="left: 10px;" placeholder="请输入缺陷名称" v-model="searchRoleInputIn" confirm-type="search" @confirm="searchRole">
          </view>
          <i class="scutum-chaxuntiaojiankuang scutumfont icon2" @click="searchRole"></i>
        </view>
        <view class="list-container" :style="{ top: listTop + 'px', bottom: '80px' }" @touchmove.stop>
          <view v-if="InventoryListIn.length > 0">
            <view class="list-item" v-for="(item, index) in InventoryListIn" :key="index" v-show="!loadingIn" @click="adduser(item)">
              <view class="list-code">
                <view style="line-height: 40px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; padding-right: 30px; display: flex; justify-content: space-between;">
                  <view>{{ item.InspDefectName || item.Name || '--' }}</view>
                  <view>{{ item.InspDefectCode || item.Code || '--' }}</view>
                </view>
              </view>
              <view class="list-btn-check">
                <i v-show="choosedIDList.indexOf(item.InspDefectId) > -1" class="hp-icon-xuanze_xuanzhong hp-iconfont"></i>
                <i v-show="choosedIDList.indexOf(item.InspDefectId) === -1" class="hp-icon-xuanze hp-iconfont"></i>
              </view>
            </view>
            <view style="font-size: 13px; color: #666; text-align: center; line-height: 30px;" v-if="PageIndex < PageCount" @click="getNext">查看更多</view>
          </view>
          <no-data v-else v-show="!loadingIn"></no-data>
          <view v-show="loadingIn" style="text-align: center; color: #999999; padding-top: 20px;">{{ $t('Message.Product_Loading') }}</view>
        </view>

        <view class="button-out" :style="{ paddingBottom: 0 }">
          <button @click="sure" class="mybutton" v-show="!loadingIn">{{ $t('Message.Operator_Confirm') }}</button>
        </view>
      </view>
    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message" :duration="3000"></uni-popup-message>
    </uni-popup>
  </view>
</template>

<script>
export default {
  props: {
    showValue2: { type: Boolean, default: false },
    choosedDefectList: { type: Array, default: () => [] },
    hasList: { type: Boolean, default: false },
    listData: { type: Array, default: () => [] }
  },
  data() {
    return {
      PageSize: 20,
      PageIndex: 1,
      PageCount: 1,
      searchRoleInputIn: '',
      choosedList: [],
      choosedIDList: [],
      showValueIn: false,
      pageType: 1,
      listTop: 80,
      inventoryTop: 600,
      barHeight: 0,
      loadingIn: false,
      InventoryListIn: [],
      type: '',
      message: ''
    };
  },
  watch: {
    showValue2(newv) {
      let self = this;
      if (newv) {
        this.searchRoleInputIn = '';
        this.InventoryListIn = [];
        this.PageCount = 1;
        this.PageIndex = 1;
        this.loadingIn = true;
        this.choosedList = JSON.parse(JSON.stringify(this.choosedDefectList || []));
        this.choosedIDList = (this.choosedDefectList || []).map(d => d.InspDefectId);
        this.getData();
        setTimeout(function () {
          self.showValueIn = true;
          self.inventoryTop = 160;
        }, 100);
      } else {
        self.showValueIn = false;
        this.inventoryTop = 600;
      }
    }
  },
  mounted() {
    // #ifdef H5
    this.barHeight = this.$store && this.$store.state.sysCustomBar ? this.$store.state.sysCustomBar : 0;
    // #endif
    this.listTop = 90;
  },
  methods: {
    hidden(n) {
      this.inventoryTop = 600;
      let self = this;
      setTimeout(function () {
        self.$emit('update:showValue2', false);
      }, 200);
    },
    clickContainer() { },
    searchRole() {
      this.InventoryListIn = [];
      this.PageIndex = 1;
      this.PageCount = 1;
      this.loadingIn = true;
      this.getData();
    },
    getNext() {
      this.PageIndex++;
      this.getData();
    },
    getData() {
      if (this.hasList) {
        this.loadingIn = false;
        this.InventoryListIn = this.listData || [];
        return;
      }
      const sortFilter = {
        SortConditions: [{ FieldName: 'InspDefectId', Operator: 'ASC' }],
        FilterConditions: [],
        PageCondition: { PageSize: this.PageSize, PageIndex: this.PageIndex }
      };
      if (this.searchRoleInputIn) {
        sortFilter.FilterConditions.push({ FieldName: 'InspDefectCode', FieldValues: [this.searchRoleInputIn], Operator: 'Contains' });
        sortFilter.FilterConditions.push({ FieldName: 'InspDefectName', FieldValues: [this.searchRoleInputIn], Operator: 'Contains' });
      }
      this.$http.post('/api/QualityMgmt/GetInspDefectList', JSON.stringify(sortFilter)).then(res => {
        this.loadingIn = false;
        if (res.data && res.data.status === 200) {
          let data = res.data.data;
          try {
            data = typeof data === 'string' ? JSON.parse(data) : data;
          } catch (e) {
            data = {};
          }
          this.PageCount = data.PageCount || 1;
          this.PageIndex = data.PageNumber || this.PageIndex;
          const collection = data.Collection || [];
          if (this.PageIndex === 1) this.InventoryListIn = collection;
          else this.InventoryListIn = this.InventoryListIn.concat(collection);
        } else {
          this.type = 'error';
          this.message = (this.$errorMsg && this.$errorMsg(res.data)) || '加载失败';
          if (this.$refs.popup) this.$refs.popup.open();
        }
      }).catch(() => {
        this.loadingIn = false;
      });
    },
    adduser(item) {
      const idx = this.choosedIDList.indexOf(item.InspDefectId);
      if (idx > -1) {
        this.choosedList.splice(idx, 1);
        this.choosedIDList.splice(idx, 1);
      } else {
        this.choosedList.push({
          InspDefectId: item.InspDefectId,
          InspDefectCode: item.InspDefectCode,
          InspDefectName: item.InspDefectName,
          SuggestedAction: item.SuggestedAction,
          InspDefectQty: 1
        });
        this.choosedIDList.push(item.InspDefectId);
      }
    },
    sure() {
      let self = this;
      setTimeout(function () {
        self.$emit('update:showValue2', false);
        self.$emit('chooseData', self.choosedList);
      }, 200);
    }
  }
};
</script>

<style scoped>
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
  height: 40px;
  border-bottom: 1px solid #e9e8e8;
}

.list-code {
  font-size: 14px;
  color: #333333;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.list-btn-check {
  position: absolute;
  right: 0px;
  top: 0px;
  height: 100%;
  line-height: 40px;
  text-align: center;
}

.list-btn-check .hp-icon-xuanze {
  color: #9494a0;
  font-size: 20px;
}

.list-btn-check .hp-icon-xuanze_xuanzhong {
  color: var(--color-theme1);
  font-size: 20px;
}

.handle-container {
  position: relative;
  width: 100%;
  height: 30px;
  padding: 0 10px;
  box-sizing: border-box;
}

.input-container {
  position: relative;
  width: calc(100% - 60px);
  height: 100%;
  border-radius: 5px;
  box-sizing: border-box;
  background-color: #ededed;
}

.icon2 {
  font-size: 19px;
  position: absolute;
  top: 0;
  right: 10px;
  color: #333;
  height: 30px;
  line-height: 30px;
}

.input1 {
  position: absolute;
  left: 44px;
  right: 10px;
  height: 100%;
  padding: 0 5px 2px 0;
  box-sizing: border-box;
  top: 0;
  font-size: 13px;
  line-height: 26px;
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
  background: var(--color-theme1);
  border-radius: 20px;
  color: #ffffff;
  height: 40px;
  line-height: 40px;
}

.mybutton:after {
  border: none;
}
</style>
