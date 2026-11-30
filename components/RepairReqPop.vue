<template>
	<view class="inventory-out" v-show="showValueIn" @click="hidden" @touchmove.prevent>
		<view class="inventory-container" :style="{ top: inventoryTop + 'px' }" @click.stop>
			<view class="tabs-container">
				<view class="tabs-item tabs-item-current">选择故障登记
					<view class="swiperIcon"></view>
				</view>
			</view>
			<view class="handle-container" style="margin-top:0">
				<view class="input-container" style="width:calc(100% - 30px)">
					<input type="text" class="input1" style="left:10px" placeholder="申请单号" v-model="keyword"
						confirm-type="search" @confirm="reload">
				</view>
				<i class="scutum-chaxuntiaojiankuang scutumfont icon2" @click="reload"></i>
			</view>
			<scroll-view class="list-container" scroll-y :style="{ top: listTop + 'px', bottom: '10px' }"
				:lower-threshold="80" @scrolltolower="loadMore">
				<view v-if="dataList.length > 0">
					<view class="list-item" v-for="(item, index) in dataList" :key="index" @click="choose(item)">
						<view class="list-code" style="display:flex;flex-wrap:wrap;">
							<view class="list-field">
								<text class="text1">申请单号：</text>
								<text class="text0">{{ item.EqRepairReqNO || '--' }}</text>
							</view>
							<view class="list-field">
								<text class="text1">设备：</text>
								<text class="text0">{{ item.EqName || item.EqCode || '--' }}</text>
							</view>
							<view class="list-field">
								<text class="text1">故障：</text>
								<text class="text0">{{ item.EqFailureName || '--' }}</text>
							</view>
							<view class="list-field" v-if="item.EqFailureDesc">
								<text class="text1">描述：</text>
								<text class="text0">{{ item.EqFailureDesc }}</text>
							</view>
						</view>
						<view class="list-btn-check">
							<i v-if="isSelected(item)" class="hp-icon-xuanze_xuanzhong hp-iconfont"></i>
							<i v-else class="hp-icon-xuanze hp-iconfont"></i>
						</view>
					</view>
				</view>
				<view v-else-if="!loading" style="text-align:center;color:#999;padding-top:20px">暂无数据</view>
				<view v-if="loading" style="text-align:center;color:#999;padding-top:20px">加载中...</view>
				<view v-if="hasMore && !loading" class="more-btn" @click="loadMore">查看更多</view>
			</scroll-view>
		</view>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
export default {
  name: 'RepairReqPop',
  props: {
    selectedId: { type: [Number, String], default: '' },
  },
  data() {
    return {
      type: '',
      message: '',
      showValueIn: false,
      barHeight: 0,
      inventoryTop: 80,
      listTop: 100,
      keyword: '',
      dataList: [],
      loading: false,
      pageIndex: 1,
      pageSize: 20,
      totalCount: 0,
    }
  },
  computed: {
    hasMore() {
      return this.dataList.length < this.totalCount
    },
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    isSelected(item) {
      return this.selectedId && String(item.EqRepairReqId) === String(this.selectedId)
    },
    open() {
      this.showValueIn = true
      this.$nextTick(() => {
        try {
          const sys = uni.getSystemInfoSync()
          const status = Number(sys.statusBarHeight) || 0
          this.inventoryTop = Math.max(120, status + 88)
        } catch (e) {
          this.inventoryTop = 160
        }
      })
      this.reload()
    },
    hidden() {
      this.inventoryTop = 600
      this.showValueIn = false
    },
    reload() {
      this.pageIndex = 1
      this.dataList = []
      this.totalCount = 0
      this.load()
    },
    loadMore() {
      if (this.loading || !this.hasMore) return
      this.pageIndex += 1
      this.load(true)
    },
    load(append) {
      const filterConditions = [
        { FieldName: 'EqRepairReqStatus', FieldValues: [200], Operator: 'Equals' },
      ]
      if (this.keyword) {
        filterConditions.push({ FieldName: 'EqRepairReqNO', FieldValues: [this.keyword], Operator: 'Contains' })
      }
      this.loading = true
      this.$http.post('/api/MaintMgmt/GetEqRepairReqList', JSON.stringify({
        filterConditions,
        pageCondition: { PageIndex: this.pageIndex, PageSize: this.pageSize },
        sortConditions: [],
      })).then((res) => {
        this.loading = false
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return
        }
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        this.totalCount = Array.isArray(data) ? list.length : (data.TotalCount != null ? data.TotalCount : list.length)
        this.dataList = append ? this.dataList.concat(list) : list
      }).catch(() => { this.loading = false })
    },
    choose(item) {
      this.$emit('choose', item)
      this.hidden()
    },
  },
}
</script>

<style scoped>
.inventory-out {
	position: fixed;
	top: 0;
	bottom: 0;
	left: 0;
	right: 0;
	background-color: rgba(0, 0, 0, 0.45);
	z-index: 1000;
	box-sizing: border-box;
}

.inventory-container {
	position: absolute;
	width: 100%;
	bottom: 0;
	top: 160px;
	background-color: #ffffff;
	border-top-left-radius: 10px;
	border-top-right-radius: 10px;
	transition: all ease-out 0.3s;
	box-sizing: border-box;
}

.tabs-container {
	position: relative;
	width: 85%;
	height: 40px;
	margin: auto;
	margin-bottom: 10px;
}

.tabs-item {
	width: 100%;
	height: 100%;
	text-align: center;
	line-height: 40px;
	color: #333;
	font-size: 14px;
}

.tabs-item-current {
	color: #000;
	font-weight: bold;
	font-size: 16px;
}

.swiperIcon {
	height: 4px;
	width: 16px;
	margin: auto;
	background-color: #dc3040;
	border-radius: 2px;
}

.list-container {
	position: absolute;
	left: 0;
	right: 0;
	overflow: hidden;
	box-sizing: border-box;
}

.handle-container {
	position: relative;
	width: 100%;
	height: 44px;
	display: flex;
	align-items: center;
	padding: 0 10px;
	box-sizing: border-box;
}

.input-container {
	position: relative;
	height: 32px;
	background: #ededed;
	border-radius: 4px;
}

.input1 {
	position: absolute;
	left: 10px;
	right: 10px;
	top: 0;
	height: 32px;
	line-height: 32px;
	font-size: 13px;
}

.icon2 {
	margin-left: 8px;
	font-size: 20px;
	color: #666;
}

.list-item {
	position: relative;
	margin: 0 auto 10px;
	padding: 8px 40px 8px 0;
	box-sizing: border-box;
	width: calc(100% - 32px);
	min-height: 52px;
	border-bottom: 1px solid #e9e8e8;
}

.list-code {
	font-size: 14px;
	color: #333;
}

.list-field {
	width: 50%;
	display: flex;
	align-items: center;
	line-height: 22px;
	overflow: hidden;
}

.list-field .text1 {
	font-size: 12px;
	color: #999;
	flex-shrink: 0;
}

.list-field .text0 {
	font-size: 13px;
	color: #333;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.list-btn-check {
	position: absolute;
	right: 0;
	top: 0;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.list-btn-check .hp-icon-xuanze {
	color: #9494a0;
	font-size: 20px;
}

.list-btn-check .hp-icon-xuanze_xuanzhong {
	color: #dc3040;
	font-size: 20px;
}

.more-btn {
	font-size: 13px;
	color: #666;
	text-align: center;
	line-height: 36px;
	padding-bottom: 10px;
}
</style>
