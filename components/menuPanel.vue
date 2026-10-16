<template>
	<view class="menu-panel">
		<view class="top-tit-container">
			<view class="top-tit-item">
				<view class="top-tit-item-name">全部功能</view>
			</view>
		</view>
		<view class="menu-body">
			<view class="menu-group" v-for="group in groups" :key="group.key">
				<view class="menu-group-title">{{ group.title }}</view>
				<view class="menu-grid">
					<view
						class="menu-grid-item"
						:class="{ 'is-disabled': item.comingSoon }"
						v-for="item in group.items"
						:key="item.key"
						@click="onItemClick(item)"
					>
						<view class="menu-icon-box">
							<i :class="'scutumfont menu-icon ' + item.icon"></i>
						</view>
						<view class="menu-item-name">{{ item.name }}</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
  name: 'MenuPanel',
  data() {
    return {
      groups: [
        {
          key: 'product',
          title: '生产',
          items: [
            { key: 'shift', name: '开班管理', icon: 'scutum-banci', url: '/pages/product/workOrderArea' },
            { key: 'downtime', name: '停线管理', icon: 'scutum-pinggudingze', url: '/pages/product/downtimeRcd' },
            { key: 'material', name: '原料管理', icon: 'scutum-chanpin', url: '/pages/product/materialMgmt' }
          ]
        },
        {
          key: 'quality',
          title: '质检',
          items: [
            { key: 'fa', name: '首件检', icon: 'scutum-shoujianjian', url: '/pages/quality/index?qualityType=1000' },
            { key: 'patrol', name: '巡检', icon: 'scutum-xunjian', url: '/pages/quality/index?qualityType=1100' },
            { key: 'fqc', name: '最终检', icon: 'scutum-FQC', url: '/pages/quality/index?qualityType=1200' }
          ]
        },
        {
          key: 'equipment',
          title: '设备',
          items: [
            { key: 'eq-insp', name: '设备点检', icon: 'scutum-a-52-shebeijiancharenwu', url: '/pages/equipment/insp/index' },
            { key: 'eq-maint', name: '设备保养', icon: 'scutum-a-53-shebeibaoyangrenwu', url: '/pages/equipment/maint/index' },
            { key: 'eq-fail', name: '维修申请', icon: 'scutum-a-39-yingjiwuzijianchajilu', url: '/pages/equipment/repairReq/index' },
            { key: 'eq-repair', name: '维修单', icon: 'scutum-a-40-yingjiwuziyichangweixiu', url: '/pages/equipment/repairOrder/index' }
          ]
        },
        {
          key: 'tooling',
          title: '工具',
          items: [
            { key: 'tl-stock-in', name: '工具入库', icon: 'scutum-gongjuchuruku', url: '/pages/tooling/stockIn/form' },
            { key: 'tl-stock-out', name: '工具出库', icon: 'scutum-gongjuchuruku', url: '/pages/tooling/stockOut/form' },
            // { key: 'tl-ledger', name: '工具台账', icon: 'scutum-gongjutaizhang', url: '/pages/tooling/ledger/index' },
            // { key: 'tl-setup', name: '工具上下机', icon: 'scutum-gongjulingyong', url: '/pages/tooling/setup/index' },
            { key: 'tl-stock', name: '工具现存量', icon: 'scutum-gongjulvli', url: '/pages/tooling/stock/index' }
          ]
        }
      ]
    };
  },
  methods: {
    onItemClick(item) {
      if (!item || item.comingSoon) {
        uni.showToast({ title: '敬请期待', icon: 'none' });
        return;
      }
      if (!item.url) return;
      uni.navigateTo({ url: item.url });
    }
  }
};
</script>

<style scoped>
.menu-panel {
	min-height: 100%;
	background: #fff;
	box-sizing: border-box;
}

.menu-body {
	padding: 8px 20px 28px;
	box-sizing: border-box;
}

.menu-group {
	margin-bottom: 28px;
}

.menu-group-title {
	font-size: 16px;
	font-weight: bold;
	color: #333;
	padding: 4px 6px 16px;
}

.menu-grid {
	display: flex;
	flex-wrap: wrap;
}

.menu-grid-item {
	width: 25%;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 0px 8px;
	box-sizing: border-box;
}

.menu-grid-item.is-disabled {
	opacity: 0.45;
}

.menu-icon-box {
	width: 72px;
	height: 72px;
	border: 1px solid #777;
	border-radius: 6px;
	display: flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	background: #fff;
}

.menu-icon {
	font-size: 38px;
	line-height: 1;
	color: #333;
}

.menu-item-name {
	margin-top: 10px;
	font-size: 15px;
	color: #333;
	text-align: center;
	width: 100%;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

/* 大屏平板再放大一档 */
@media screen and (min-width: 768px) {
	.menu-body {
		padding: 12px 28px 36px;
	}

	.menu-group {
		margin-bottom: 36px;
	}

	.menu-group-title {
		font-size: 17px;
		padding-bottom: 20px;
	}

	.menu-grid-item {
		width: 20%;
		padding: 0px 10px;
	}

	.menu-icon-box {
		width: 88px;
		height: 88px;
		border-radius: 8px;
	}

	.menu-icon {
		font-size: 46px;
	}

	.menu-item-name {
		margin-top: 12px;
		font-size: 16px;
	}
}
</style>
