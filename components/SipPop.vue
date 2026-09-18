<template>
  <view class="inventory-out" :style="{ top: barHeight + 'px' }" @click="hidden(0)" v-show="showValueIn" @touchmove.prevent>
    <view class="inventory-container" :style="{ top: pageType == 1 ? inventoryTop + 'px' : inventoryTop + 'px' }" @click.stop="clickContainer">
      <template v-if="pageType == 1">
        <view class="tabs-container">
          <view class="tabs-item tabs-item-current">选择Sip
            <view class="swiperIcon"></view>
          </view>
        </view>
      </template>

      <view v-if="pageType == 1">
        <view class="handle-container" style="margin-top:0">
          <view class="input-container" style="width:calc(100% - 30px)">
            <input type="text" class="input1" style="left: 10px;" placeholder="请输入Sip名称" v-model="searchRoleInputIn" confirm-type="search" @confirm="searchRole">
          </view>
          <i class="scutum-chaxuntiaojiankuang scutumfont icon2" @click="searchRole"></i>
        </view>
        <view class="list-container" :style="{ top: listTop + 'px', bottom: '10px' }" @touchmove.stop>
          <view v-if="InventoryListIn.length > 0">
            <view class="list-item" v-for="(item, index) in InventoryListIn" :key="index" v-show="!loadingIn" @click="adduser(item)">
              <view class="list-code">
                <view style="line-height: 40px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; padding-right: 30px; display: flex; justify-content: space-between;">
                  <view>{{ formatItemLabel(item) }}</view>
                </view>
              </view>
              <view class="list-btn-check">
                <i v-show="choosedId && choosedId == item.SipId" class="hp-icon-xuanze_xuanzhong hp-iconfont"></i>
                <i v-show="!choosedId || choosedId != item.SipId" class="hp-icon-xuanze hp-iconfont"></i>
              </view>
            </view>
            <view style="font-size: 13px; color: #666; text-align: center; line-height: 30px;" v-if="PageIndex < PageCount" @click="getNext">查看更多</view>
          </view>
          <no-data v-else v-show="!loadingIn"></no-data>
          <view v-show="loadingIn" style="text-align: center; color: #999999; padding-top: 20px;">{{ $t('Message.Product_Loading') }}</view>
        </view>
      </view>
    </view>
    <uni-popup ref="popup" type="message">
      <uni-popup-message :type="type" :message="message" :duration="3000"></uni-popup-message>
    </uni-popup>
  </view>
</template>

<script>
import { formatSipDisplayName } from '@/common/js/qualityLabels.js';

export default {
  props: {
    showValue2: {
      type: Boolean,
      default: false
    },
    choosedDataList: {
      type: Array,
      default: () => []
    },
    hasList: {
      type: Boolean,
      default: false
    },
    listData: {
      type: Array,
      default: () => []
    },
    InventoryId: {
      type: [Number, String],
      default: null
    },
    InspType: {
      type: [Number, String],
      default: null
    },
    /** 对齐 Web：SipType=ControlPlanStage，如 IPQC=2000 / FQC */
    SipType: {
      type: [Number, String],
      default: null
    }
  },
  data() {
    return {
      PageSize: 20,
      PageIndex: 1,
      PageCount: 1,
      searchRoleInputIn: '',
      choosedId: null,
      showValueIn: false,
      pageType: 1,
      listTop: 80,
      inventoryTop: 600,
      barHeight: 0,
      loadingIn: false,
      InventoryListIn: [],
      inspTypeList: [],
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
        this.ensureInspTypeList();
        this.getData();
        this.choosedId = this.choosedDataList && this.choosedDataList[0] ? this.choosedDataList[0].SipId : null;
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
    this.ensureInspTypeList();
  },
  methods: {
    ensureInspTypeList() {
      if (this.inspTypeList && this.inspTypeList.length) return;
      this.$http.post('/api/QualityMgmt/GetInspTypeList').then((res) => {
        if (this.$isApiSuccess(res)) {
          const result = this.$getApiData(res) || [];
          this.inspTypeList = (Array.isArray(result) ? result : []).map((a) => ({
            value: a.EnumValue != null ? a.EnumValue : a.RawValue,
            text: a.DisplayName || a.EnumString || ''
          }));
        }
      }).catch(() => {});
    },
    formatItemLabel(item) {
      if (!item) return '';
      const typeVal = item.InspType != null && item.InspType !== '' ? item.InspType : this.InspType;
      const hit = (this.inspTypeList || []).find((a) => a.value == typeVal);
      const inspTypeText = (hit && hit.text)
        || item.InspTypeName
        || item.InspTypeDisplayName
        || '';
      return formatSipDisplayName(inspTypeText, item) || item.SipName || item.Name || '';
    },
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
        this.choosedId = this.choosedDataList && this.choosedDataList[0] ? this.choosedDataList[0].SipId : null;
        return;
      }
      const sortFilter = {
        SortConditions: [{
          FieldName: 'SipId',
          Operator: 'ASC'
        }],
        FilterConditions: [],
        PageCondition: {
          PageSize: this.PageSize,
          PageIndex: this.PageIndex
        }
      };
      if (this.InventoryId != null && this.InventoryId !== '') {
        sortFilter.FilterConditions.push({
          FieldName: 'InventoryId',
          FieldValues: [this.InventoryId],
          Operator: 'Equals'
        });
      }
      if (this.searchRoleInputIn) {
        sortFilter.FilterConditions.push({
          FieldName: 'SipName',
          FieldValues: [this.searchRoleInputIn],
          Operator: 'Contains'
        });
      }
      if (this.SipType != null && this.SipType !== '') {
        sortFilter.FilterConditions.push({
          FieldName: 'SipType',
          FieldValues: [Number(this.SipType)],
          Operator: 'Equals'
        });
      }
      if (this.InspType != null && this.InspType !== '') {
        sortFilter.FilterConditions.push({
          FieldName: 'InspType',
          FieldValues: [Number(this.InspType)],
          Operator: 'Equals'
        });
      }
      sortFilter.FilterConditions.push({
        FieldName: 'SipStatus',
        FieldValues: ['300'],
        Operator: 'Equals'
      });
      this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter)).then(res => {
        this.loadingIn = false;
        if (this.$isApiSuccess(res)) {
          let data = this.$getApiData(res) || {};
          this.PageCount = data.PageCount || 1;
          this.PageIndex = data.PageNumber || this.PageIndex;
          const collection = data.Collection || [];
          if (this.PageIndex === 1) this.InventoryListIn = collection;
          else this.InventoryListIn = this.InventoryListIn.concat(collection);
          this.choosedId = this.choosedDataList && this.choosedDataList[0] ? this.choosedDataList[0].SipId : null;
        } else {
          this.type = 'error';
          this.message = (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '加载失败';
          if (this.$refs.popup) this.$refs.popup.open();
        }
      }).catch(() => {
        this.loadingIn = false;
      });
    },
    adduser(item) {
      this.$emit('update:showValue2', false);
      setTimeout(() => {
        this.$emit('chooseData', [item]);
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
  bottom: 10px;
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
</style>