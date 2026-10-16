<template>
	<view class="inventory-out" :style="{ top: barHeight + 'px' }" @click="hidden" v-show="showValueIn" @touchmove.prevent>
		<view class="inventory-container" :style="{ top: inventoryTop + 'px' }" @click.stop>
			<view class="tabs-container">
				<view class="tabs-item tabs-item-current">选择工具
					<view class="swiperIcon"></view>
				</view>
			</view>
			<view class="handle-container" style="margin-top:0">
				<view class="input-container" style="width:calc(100% - 30px)">
					<input type="text" class="input1" style="left:10px" placeholder="工具名称" v-model="keyword"
						confirm-type="search" @confirm="reload">
				</view>
				<i class="scutum-chaxuntiaojiankuang scutumfont icon2" @click="reload"></i>
			</view>
			<scroll-view class="list-container" scroll-y :style="{ top: listTop + 'px', bottom: '10px' }"
				:lower-threshold="80" @scrolltolower="loadMore">
				<view v-if="dataList.length > 0">
					<view class="check-container">
						<view class="check-item" v-for="(item, index) in dataList" :key="index" @click="choose(item)">
							<view class="check-item-in">
								<view class="check-btn-check">
									<i class="hp-icon-check05 hp-iconfont"></i>
								</view>
								<view class="check-item-name">{{ displayName(item) }}</view>
							</view>
						</view>
					</view>
					<view v-if="hasMore && !loading" class="more-btn" @click="loadMore">查看更多</view>
				</view>
				<view v-else-if="!loading" style="text-align:center;color:#999;padding-top:20px">暂无数据</view>
				<view v-if="loading" style="text-align:center;color:#999;padding-top:20px">加载中...</view>
			</scroll-view>
		</view>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
	</view>
</template>

<script>
/**
 * 工具选择弹框
 * hasStorageOnly: 仅 HasStorage 工具类型（出入库）
 * needSetupOnly: 仅 NeedSetup 工具类型（上下机）
 */
export default {
  name: 'ToolingPop',
  props: {
    hasStorageOnly: { type: Boolean, default: false },
    needSetupOnly: { type: Boolean, default: false },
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
      pageSize: 100,
      totalCount: 0,
      typeIdList: [],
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
    displayName(item) {
      return `${item.ToolingName || ''}`.trim()
    },
    open() {
      try {
        const sys = uni.getSystemInfoSync()
        this.barHeight = sys.statusBarHeight || 0
      } catch (e) { /* ignore */ }
      this.showValueIn = true
      this.$nextTick(() => { this.inventoryTop = 160 })
      this.loadTypes().then(() => this.reload())
    },
    hidden() {
      this.inventoryTop = 600
      this.showValueIn = false
    },
    loadTypes() {
      if (!this.hasStorageOnly && !this.needSetupOnly) {
        this.typeIdList = []
        return Promise.resolve()
      }
      return this.$http.post('/api/ToolingMgmt/GetToolingTypeList', JSON.stringify({
        sortConditions: [{ FieldName: 'ToolingTypeCode', Operator: 'ASC' }],
      })).then((res) => {
        let list = []
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res) || {}
          list = Array.isArray(data) ? data : (data.Collection || [])
        }
        if (this.hasStorageOnly) list = list.filter((t) => t.HasStorage)
        if (this.needSetupOnly) list = list.filter((t) => t.NeedSetup)
        this.typeIdList = list.map((t) => t.ToolingTypeId).filter((id) => id != null && id !== '')
      }).catch(() => {
        this.typeIdList = []
      })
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
      if ((this.hasStorageOnly || this.needSetupOnly) && !this.typeIdList.length) {
        this.dataList = append ? this.dataList : []
        this.totalCount = this.dataList.length
        return
      }
      const filterConditions = []
      if (this.typeIdList.length) {
        filterConditions.push({
          FieldName: 'ToolingTypeId',
          FieldValues: this.typeIdList,
          Operator: this.typeIdList.length > 1 ? 'Or' : 'Equals',
        })
      }
      if (this.keyword) {
        filterConditions.push({
          FieldName: 'ToolingName',
          FieldValues: [this.keyword],
          Operator: 'Contains',
        })
      }
      this.loading = true
      this.$http.post('/api/ToolingMgmt/GetToolingList', JSON.stringify({
        filterConditions,
        pageCondition: { PageIndex: this.pageIndex, PageSize: this.pageSize },
        sortConditions: [{ FieldName: 'ToolingCode', Operator: 'ASC' }],
      })).then((res) => {
        this.loading = false
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res))
          return
        }
        const data = this.$getApiData(res) || {}
        let list = Array.isArray(data) ? data : (data.Collection || [])
        // 双保险：类型过滤
        if (this.typeIdList.length) {
          const idSet = this.typeIdList.map(String)
          list = list.filter((row) => idSet.indexOf(String(row.ToolingTypeId)) > -1)
        }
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
@import "@/common/css/choosePop1.css";

.inventory-out {
	position: fixed;
	top: 0;
	bottom: 0;
	left: 0;
	right: 0;
	background-color: rgba(0, 0, 0, 0.4);
	z-index: 100;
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

.more-btn {
	font-size: 13px;
	color: #666;
	text-align: center;
	line-height: 36px;
	padding-bottom: 10px;
}
</style>
