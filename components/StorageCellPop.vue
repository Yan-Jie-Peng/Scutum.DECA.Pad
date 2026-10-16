<template>
	<view class="inventory-out" :style="{ top: barHeight + 'px' }" @click="hidden" v-show="showValueIn" @touchmove.prevent>
		<view class="inventory-container" :style="{ top: inventoryTop + 'px' }" @click.stop>
			<view class="tabs-container">
				<view class="tabs-item tabs-item-current">选择库位
					<view class="swiperIcon"></view>
				</view>
			</view>
			<view class="handle-container" style="margin-top:0">
				<view class="input-container" style="width:calc(100% - 30px)">
					<input type="text" class="input1" style="left:10px" placeholder="库位名称"
						v-model="keyword" confirm-type="search" @confirm="reload">
				</view>
				<i class="scutum-chaxuntiaojiankuang scutumfont icon2" @click="reload"></i>
			</view>
			<scroll-view class="list-container" scroll-y :style="{ top: listTop + 'px', bottom: '10px' }"
				:lower-threshold="80" @scrolltolower="loadMore">
				<view v-if="viewList.length > 0">
					<view class="check-container">
						<view class="check-item" v-for="(item, index) in viewList" :key="item.StorageCellId || index"
							@click="choose(item)">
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
 * 库位选择弹框（货架 StorageType=2 且启用货位管理）
 */
export default {
  name: 'StorageCellPop',
  data() {
    return {
      type: '',
      message: '',
      showValueIn: false,
      barHeight: 0,
      inventoryTop: 80,
      listTop: 100,
      keyword: '',
      allList: [],
      viewList: [],
      loading: false,
      pageIndex: 1,
      pageSize: 100,
      totalCount: 0,
      zoneIdSet: null,
      zoneNameMap: {},
    }
  },
  computed: {
    hasMore() {
      return this.viewList.length < this.totalCount
    },
  },
  methods: {
    showMsg(type, message) {
      this.type = type
      this.message = message
      if (this.$refs.popup) this.$refs.popup.open()
    },
    displayName(item) {
      const parts = [item.StorageCellName, item.StorageUnitName, item.StorageZoneName].filter(Boolean)
      return parts.join(' / ')
    },
    open() {
      try {
        const sys = uni.getSystemInfoSync()
        this.barHeight = sys.statusBarHeight || 0
      } catch (e) { /* ignore */ }
      this.showValueIn = true
      this.$nextTick(() => { this.inventoryTop = 160 })
      this.keyword = ''
      this.loadAll().then(() => this.reload())
    },
    hidden() {
      this.inventoryTop = 600
      this.showValueIn = false
    },
    loadZones() {
      return this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({
        sortConditions: [{ FieldName: 'StorageZoneCode', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'StorageType', FieldValues: [2], Operator: 'Equals' },
        ],
      })).then((res) => {
        if (!this.$isApiSuccess(res)) return
        const data = this.$getApiData(res) || {}
        const list = Array.isArray(data) ? data : (data.Collection || [])
        const zones = (list || []).filter((z) => z.HasStorageUnit && Number(z.StorageType) === 2)
        this.zoneIdSet = new Set(zones.map((z) => Number(z.StorageZoneId)))
        const map = {}
        zones.forEach((z) => { map[z.StorageZoneId] = z.StorageZoneName || z.StorageZoneCode || '' })
        this.zoneNameMap = map
      }).catch(() => {
        this.zoneIdSet = new Set()
        this.zoneNameMap = {}
      })
    },
    loadAll() {
      this.loading = true
      return this.loadZones().then(() => {
        return this.$http.post('/api/FactoryModel/GetStorageUnitList', JSON.stringify({
          sortConditions: [{ FieldName: 'StorageUnitName', Operator: 'ASC' }],
          filterConditions: [],
        }))
      }).then((res) => {
        this.loading = false
        if (!this.$isApiSuccess(res)) {
          this.showMsg('error', this.resMessage(res) || '加载库位失败')
          this.allList = []
          return
        }
        const data = this.$getApiData(res) || {}
        const units = Array.isArray(data) ? data : (data.Collection || [])
        const zoneSet = this.zoneIdSet || new Set()
        const flat = []
        ;(units || []).forEach((u) => {
          if (zoneSet.size && !zoneSet.has(Number(u.StorageZoneId))) return
          ;(u.StorageCell || []).forEach((c) => {
            flat.push({
              StorageCellId: c.StorageCellId,
              StorageCellName: c.StorageCellName,
              StorageUnitId: u.StorageUnitId,
              StorageUnitName: u.StorageUnitName,
              StorageZoneId: u.StorageZoneId,
              StorageZoneName: this.zoneNameMap[u.StorageZoneId] || '',
            })
          })
        })
        flat.sort((a, b) => String(a.StorageCellName || '').localeCompare(String(b.StorageCellName || ''), 'zh-CN', { numeric: true }))
        this.allList = flat
      }).catch(() => {
        this.loading = false
        this.allList = []
      })
    },
    filteredList() {
      const kw = String(this.keyword || '').trim().toLowerCase()
      if (!kw) return this.allList.slice()
      return this.allList.filter((item) => {
        const text = [item.StorageCellName, item.StorageUnitName, item.StorageZoneName].join(' ').toLowerCase()
        return text.indexOf(kw) > -1
      })
    },
    reload() {
      this.pageIndex = 1
      const list = this.filteredList()
      this.totalCount = list.length
      this.viewList = list.slice(0, this.pageSize)
    },
    loadMore() {
      if (this.loading || !this.hasMore) return
      this.pageIndex += 1
      const list = this.filteredList()
      this.totalCount = list.length
      this.viewList = list.slice(0, this.pageIndex * this.pageSize)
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
