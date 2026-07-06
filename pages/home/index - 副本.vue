<template>
	<view class="menu_out">
		<view class="scroll ">
			<view class="my-tab-out" style="padding-top: 10px;">
				<scroll-view class="my-tab-container" scroll-x="true">
					<view class="my-tab-in" :style="{width:tabWidth+'px'}">
						<view :class="tabIndex==index?'my-tab-item my-current-tab-item':'my-tab-item'" v-for="(item,index) in AreaList" :key="item.AreaID" @click="clickTab(item,index)">
							<view class="my-tab-name">{{item.AreaName}}</view>
							<view class="my-tab-line"></view>
						</view>
					</view>
				</scroll-view>
				<view class="class-addbtn" style="top:10px">
					<i class="scutum-shezhi1 scutumfont " style="right: 16px;top:14px" id="shezhi1" @click="doItem"></i>
					<item-pop ref="itemPop" :datas="['区域管理','设备管理','仪表管理']" :divClient="divClient" @clickPop="clickPop"></item-pop>
				</view>
			</view>
			<scroll-view scroll-y="true" :style="{height: scrollHeightContent+'px'}" :scroll-top="scrollToTop1" refresher-enabled :refresher-threshold="60" :refresher-triggered="trigger" @refresherrefresh="refresherrefresh">
				<view class="home-content-container" style="margin-bottom: 12px;margin-top: 7px;">
					<view class="state-container" style="height: auto;margin-top: 0;justify-content: center;">
						<view style="position: relative;height: 100%;width: calc(100% - 40px);display: flex;justify-content: space-between;">
							<view class="state-item" style="padding-top: 0;">
								<view>温度：--</view>
							</view>
							<view class="state-item" style="padding-top: 0">
								<view>湿度：--</view>
							</view>
							<view class="state-item" style="padding-top: 0">
								<view>风速：--</view>
							</view>
						</view>
					</view>
				</view>
				<!-- 设备概览 -->
				<!-- //1010  ProcessCell
				//1020 ProductionUnit -设备概览
				//1030 ProductionLine
				//1040 StorageZone -->
				<view class="home-content-container" v-for="(item1,index1) in WorkCenterListHome" :key="index1">
					<view class="title">{{item1.WorkCenterName}}
						<i :class="homePosition[item1.WorkCenterID]==1?'scutum-liebiao2 scutumfont title-icon':'scutum-liebiao scutumfont title-icon'" @click="changePosition(item1)"></i>
						<!-- <i class="scutum-shebeimingcheng scutumfont title-icon" style="font-weight: normal;" @click="toPath1('/pages/equipmentInfo/index',item1)"></i> -->
					</view>
					<view class="state-container">
						<view style="padding-top: 0;width: 35px;text-align: right;">
							<i @click="changeRotate(index1)" :class="RotateWorkCenterListHome[index1]==1?'scutum-zhankai scutumfont scutumfontTop':'scutum-zhankai scutumfont scutumfontBottom'" style="color: #000;font-size: 18px;line-height: 40px;text-align: right;display: inline-block;font-weight:bold;"></i>
						</view>
						<view style="position: relative;height: 100%;width: calc(100% - 40px);display: flex;justify-content: space-around;">
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-blue)">{{getStateNum(item1,"3010")}}</view>
								<view>待机</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-green)">{{getStateNum(item1,"3020")}}</view>
								<view>生产</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-red)">{{getStateNum(item1,"3030")}}</view>
								<view>故障</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-gray)">{{getStateNum(item1,"3040")}}</view>
								<view>离线</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-orange)">{{getStateNum(item1,"0")}}</view>
								<view>未联网</view>
							</view>
						</view>
					</view>
					<!-- 	<view style="width: 100%;display: flex;align-items: center;justify-content: center;">
						<i @click="changeRotate(index1)" :class="RotateWorkCenterListHome[index1]==1?'scutum-xiangxia scutumfont scutumXiangxiaTop':'scutum-xiangxia scutumfont '"  style="font-size: 14px;line-height: 20px;padding: 0 30px;color:#545454"></i>
					</view> -->
					<view class="equipment-item-container" v-show="RotateWorkCenterListHome[index1]==1">
						<view :class="homePosition[item1.WorkCenterID]==1?'equipment-item equipment-item1':'equipment-item '" style="flex-wrap: wrap;" :state='getEquipmentStatus(item2)' v-for="(item2,index2) in HomeList[index1]" :key="index2" @click="toEquipmentDetail(item2)">
							<!-- <view style="position: absolute;right:5px;top:5px;font-size: 11px;color: var(--color-green);">{{getOee(item2)}}</view> -->
							<!-- 样式1(一行显示2个) -->
							<view v-if="!homePosition[item1.WorkCenterID]||homePosition[item1.WorkCenterID]==-1" style="width: 100%;">
								<view style="display: flex;align-items: center;width:96%;min-height: 60px;flex-wrap: wrap;margin-bottom: 4px;position: relative;">
									<image mode="aspectFit" :src="getImg(item2)" :style="{'max-height':60+'px','width':'100%','background-color':'#e5e5e5'}"></image>
								<!-- 	<view class="text-normal  text-right" style="width: 100%;display: flex;align-items: center;justify-content: center;padding-top: 4px;padding-bottom: 4px;">
										<text v-for="(item3,index3) in item2.EqAuxiliary" :key="index3+'-'" style="display: inline-block;height: 21px;margin-right:-8px;border: 1px solid #333;border-radius: 100px;background-color: #fff;">
											<image style="width: 20px;height: 20px;border-radius: 50px;background-color: #fff;" mode="aspectFill" :src="item3.imgSrc" v-if="item3.imgSrc"></image>
											<view v-else class="auxiliary-name">{{item3.shortName}}</view>
										</text>
									</view> -->
									<view class="auxiliary-icon" v-show="item2.EqAuxiliary&&item2.EqAuxiliary.length>0">
										<i class="scutum-fuzhu_xiezhu scutumfont"></i>
										<view class="auxiliary-num">{{item2.EqAuxiliary.length}}</view>
									</view>
								</view>
								<view class="equipemt-item-text" style="position: relative;">
									<view style="position: relative;width: 100%;text-align: center;display: flex;">
										<view style="width: 100%;text-align: left;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">{{item2.EqMachineName}}</view>
										<view style="width: 100%;text-align: right;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">{{item2.EqMachineSpec}}</view>
									</view>
								</view>
								<view class="equipemt-item-text" style="position: relative;flex-wrap: wrap;">
									<view style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;">
										<view>开机率</view>
										<view>{{item2.MonitorParam?getOee(item2.MonitorParam.TodayOee):""}}<i :class="item2.MonitorParam.OeeTop?'scutum-xiangshang1 scutumfont jiantou1':'scutum-xiangshang1 scutumfont jiantou2'"></i> </view>
									</view>
									<view style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;">
										<view>今日产量</view>
										<view><i class="scutum-xiangshang1 scutumfont jiantou2"></i></view>
									</view>
								</view>
							</view>
							<!-- 样式2(显示一整行) -->
							<view v-else-if="homePosition[item1.WorkCenterID]" style="width: 100%;">
								<view style="display: flex;align-items: center;width:100%;min-height: 60px;flex-wrap: wrap;justify-content: space-between;">
									<view class="equipemt-item-text" style="position: relative;margin-bottom: 2px;">
										<view style="position: relative;width: 100%;text-align: center;display: flex;">
											<view style="width: 100%;text-align: left;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">{{item2.EqMachineName}}</view>
											<view style="width: 100%;text-align: right;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">{{item2.EqMachineSpec}}</view>
										</view>
									</view>
									<view style="position: relative;width: 50%;background-color: #e5e5e5;display: flex;justify-content: center;align-items: center;">
										<image mode="aspectFit" :src="getImg(item2)" :style="{'height':60+'px','max-width':'100%',}"></image>
										<view class="auxiliary-icon" v-show="item2.EqAuxiliary&&item2.EqAuxiliary.length>0">
											<i class="scutum-fuzhu_xiezhu scutumfont"></i>
											<view class="auxiliary-num">{{item2.EqAuxiliary.length}}</view>
										</view>
									</view>
									<view class="equipemt-item-text" style="position: relative;flex-wrap: wrap;width: 45%;height: 60px;max-width: 120px;">
										<view style="position: relative;width: 100%;text-align: center;display: flex;justify-content: right;background-color: #e5e5e5;line-height: 22px;padding-right: 5px">
											<view>{{item2.MonitorParam?getOee(item2.MonitorParam.TodayOee):""}} <i :class="item2.MonitorParam.OeeTop?'scutum-xiangshang1 scutumfont jiantou1':'scutum-xiangshang1 scutumfont jiantou2'"></i> </view>
										</view>
										<view style="position: relative;width: 100%;text-align: center;display: flex;justify-content: right;background-color: #e5e5e5;line-height: 22px;padding-right: 5px">
											<view>20000<i class="scutum-xiangshang1 scutumfont jiantou2"></i></view>
										</view>
									</view>
									<!-- <view class="text-normal  text-right" style="width: 100%;display: flex;align-items: center;justify-content: left;padding-top: 8px;padding-bottom: 4px;padding-left: 10px;">
										<text v-for="(item3,index3) in item2.EqAuxiliary" :key="index3+'-'" style="display: inline-block;height: 21px;margin-right:-8px;border: 1px solid #333;border-radius: 100px;background-color: #fff;">
											<image style="width: 20px;height: 20px;border-radius: 50px;background-color: #fff;" mode="aspectFill" :src="item3.imgSrc" v-if="item3.imgSrc"></image>
											<view v-else class="auxiliary-name">{{item3.shortName}}</view>
										</text>
									</view> -->
								</view>
								<view class="text-row">
									<view class="text-normal  text-right text-progress">
										<view class='progress-back'>
											<view class="progress-in " :state="itemline.EqMachineRunningStatus" :style="{left:itemline.left,width:itemline.width}" v-for="(itemline,indexline) in item2.runningRecords" :key="indexline">
											</view>
											<template v-if="item2.runningRecords&&item2.runningRecords.length>0">
												<view class="line-value" :state="item2.runningRecords[item2.runningRecords.length-1].EqMachineRunningStatus" :style="{left:getValueLeft(item2.runningRecords)}">
													{{moment2(item2.runningRecords[item2.runningRecords.length-1].EndDateTime)}}
												</view>
											</template>
										</view>
										<view style="position: absolute;left:0;right:0;bottom:20px;display: flex;justify-content: space-between;width:calc(100% / 24 * 23)">
											<view v-for="item3 in 24" class="dot" :key="item3">
												<view class="dot-value" v-if="item3==5">04:00</view>
												<view class="dot-value" v-if="item3==9">08:00</view>
												<view class="dot-value" v-if="item3==13">12:00</view>
												<view class="dot-value" v-if="item3==17">16:00</view>
												<view class="dot-value" v-if="item3==21">20:00</view>
											</view>
										</view>
									</view>
								</view>
							</view>
						</view>

					</view>
				</view>
				<!-- 模具概览 -->
				<view class="home-content-container" v-for="(item1,index1 ) in StorageZoneListHome" :key="index1+'sz'">
					<view class="title">{{item1.StorageZoneName}}
						<!-- :class="homePosition[item1.WorkCenterID]==1?'scutum-liebiao2 scutumfont title-icon':'scutum-liebiao scutumfont title-icon'" -->
						<i :class="item1.listType?'scutum-liebiao2 scutumfont title-icon':'scutum-liebiao scutumfont title-icon'" @click="changeStorageZone(item1)"></i>

					</view>
					<view class="state-container">
						<view style="padding-top: 0;width: 35px;text-align: right;">
							<i @click="changeRotate2(item1)" :class="!item1.rotate2?'scutum-zhankai scutumfont scutumfontTop':'scutum-zhankai scutumfont scutumfontBottom'" style="color: #000;font-size: 18px;line-height: 40px;text-align: right;display: inline-block;font-weight:bold;"></i>
						</view>
						<view style="position: relative;height: 100%;width: calc(100% - 40px);display: flex;justify-content: space-around;">
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-blue)">0</view>
								<view>在库</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-green)">0</view>
								<view>生产</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-red)">0</view>
								<view>维修</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-gray)">0</view>
								<view>出厂</view>
							</view>
						</view>
					</view>
					<view v-show="!item1.rotate2">
						<!-- 样式1(显示模具表格) -->
						<view v-if="!item1.listType" style="width: 100%;">
							<view class="mold-item-container" v-for="(item2,index2) in item1.StorageUnitList" :key="index2+'su'">
								<view class="mold-item-head">
									<view class="mold-item-head-left" style="font-weight: bold;">
										<i :class="!item2.hidden?'scutum-shouqi scutumfont':'scutum-zhankai1 scutumfont'" style="font-size: 14px;padding:4px 4px;margin-right: 5px;line-height: 20px;font-weight: bold;" @click="changeShow(item2)"></i>
										<!-- 第{{index+1}}排 -->
										{{item2.StorageUnitName}}
									</view>
									<view class="mold-item-head-right">
										<text>100</text>
										<text style="margin: 0 4px;"> / </text>
										<text style="color: var(--color-blue)">90</text>
										<i class="scutum-nine-squares-full scutumfont" style="font-size: 14px;margin-left: 10px;line-height: 20px;"></i>
									</view>
								</view>
								<view style="position: relative;width: 100%;margin-top: 10px;margin-bottom: 10px;" v-show="!item2.hidden">
									<scroll-view scroll-x="true" class="table-scroll-view">
										<view class="table-line" :style="{width:tableItemWidth*item2.StorageCol.length+'px'}" v-for="(itemRow,indexRow) in item2.StorageRow" :key="indexRow+'ir'">
											<view class="table-item" :style="{width:tableItemWidth+'px'}" v-for="(itemCol,indexCol) in item2.StorageCol" :key="indexCol+'ic'">
												<view class="table-item-name">{{CellNames[itemRow.StorageRowID+'-'+itemCol.StorageColID]}}</view>
												<view class="mold-name" v-for="(itemMold,indexMold) in filterMoldList(itemRow,itemCol,item2)">{{itemMold.MoldName}}</view>
											</view>
										</view>
										<!-- 	<view class="table-line" :style="{width:tableItemWidth*4+'px'}">
										<view class="table-item" :style="{width:tableItemWidth+'px'}">
											<view class="mold-name">M1001</view>
											<view class="mold-name">M1002</view>
										</view>
										<view class="table-item" :style="{width:tableItemWidth+'px'}"></view>
										<view class="table-item" :style="{width:tableItemWidth+'px'}"></view>
										<view class="table-item" :style="{width:tableItemWidth+'px'}"></view>
									</view>
									<view class="table-line" :style="{width:tableItemWidth*4+'px'}">
										<view class="table-item" :style="{width:tableItemWidth+'px'}"></view>
										<view class="table-item" :style="{width:tableItemWidth+'px'}"></view>
										<view class="table-item" :style="{width:tableItemWidth+'px'}"></view>
										<view class="table-item" :style="{width:tableItemWidth+'px'}">
											<view class="mold-name">M2001</view>
											<view class="mold-name">M2002</view>
											<view class="mold-name">M2003</view>
										</view>
									</view>
									<view class="table-line" :style="{width:tableItemWidth*5+'px'}">
										<view class="table-item" :style="{width:tableItemWidth*2+'px'}">
											<view class="mold-name">M1002</view>
										</view>
										<view class="table-item" :style="{width:tableItemWidth+'px'}"></view>
										<view class="table-item" :style="{width:tableItemWidth+'px'}"></view>
										<view class="table-item" :style="{width:tableItemWidth+'px'}"></view>
									</view> -->
									</scroll-view>
								</view>
							</view>
						</view>
						<!-- 样式2 显示模具列表 -->
						<view v-else>
							<view class="mold-item-container" state="3010" v-for="(item2,index2) in MoldList" :key="index2" style="display: flex;justify-content: space-between;">

								<image mode="aspectFit" :src="getMoldImg(item2)" :style="{'height':50+'px','max-width':'45%','background-color':'#e5e5e5'}"></image>
								<view style="width:50%">
									<view class="equipemt-item-text" style="position: relative;">
										<view style="position: relative;width: 100%;text-align: center;display: flex;">
											<view style="width: 100%;text-align: left;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">M1001</view>
											<view style="width: 100%;text-align: right;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">#aa</view>
										</view>
									</view>
									<view class="equipemt-item-text" style="position: relative;flex-wrap: wrap;">
										<view style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;">
											<view>寿命</view>
											<view>85.60% <i class="scutum-xiangshang1 scutumfont jiantou1"></i> </view>
										</view>
										<view style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;">
											<view>健康度</view>
											<view>20000<i class="scutum-xiangshang1 scutumfont jiantou2"></i></view>
										</view>
									</view>
								</view>

							</view>
						</view>
					</view>

				</view>
			</scroll-view>

		</view>
		<!-- 管理工作中心-(用不到了) -->
		<screenPopupRight ref="screenPopupRight" :title="titlePopRight" class="page-list-container" @backTo="backTo" :topStatus="true">
			<!-- 区域 -->
			<view v-if="operation=='list'">
				<scroll-view class="content-container" scroll-y="true" :style="{height: scrollHeightPopRight+'px','margin-top':0}">
					<uni-swipe-action>
						<uni-swipe-action-item v-for="(item,index) in AreaList" :key="item.AreaID" class="swipe-item swipe-item-class" :style="{'margin-bottom':index==AreaList.length-1?0:'10px','padding':'0 !important'}">
							<view class="item-container">
								<view class="item-content" style="width: 100%;">
									<view class="item-text" style="line-height: 50px;font-size: 15px;width: 100%;">{{item.AreaName}}</view>
								</view>
							</view>
							<template v-slot:right>
								<view style="display: flex;">
									<view class="action-items" @click="toWorkCenter(item)" style="background-color: var(--color-yellow)">
										<view class="action-items-in">
											<view class="scutum-app scutumfont"></view>
											<view class="action-items-text">工作中心</view>
										</view>
									</view>
									<view class="action-items" @click="toEdit(item)" style="background-color: var(--color-blue)">
										<view class="action-items-in">
											<view class="scutum-bianji5 scutumfont"></view>
											<view class="action-items-text">编辑</view>
										</view>
									</view>
									<view class="action-items" @click="toDelete(item)" style="background-color: var(--color-red)">
										<view class="action-items-in">
											<view class="scutum-shanchu2 scutumfont"></view>
											<view class="action-items-text">删除</view>
										</view>
									</view>
								</view>
							</template>
						</uni-swipe-action-item>
					</uni-swipe-action>
				</scroll-view>
				<view class="pop-add-icon" @click="addItem">
					+
				</view>
			</view>
			<view v-if="operation=='add'||operation=='edit'" class="form-container">
				<uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="80px" label-align="right" class="form-container-has-btn" style="padding:0 10px;box-sizing: border-box;">
					<uni-forms-item required label="区域编码" name="AreaCode">
						<uni-easyinput placeholder="" v-model="formData.AreaCode"></uni-easyinput>
					</uni-forms-item>
					<uni-forms-item required label="区域名称" name="AreaName">
						<uni-easyinput placeholder="" v-model="formData.AreaName"></uni-easyinput>
					</uni-forms-item>
					<uni-forms-item label="备注" name="Memo">
						<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="" />
					</uni-forms-item>
				</uni-forms>
				<view class="button-out" style="position: relative;">
					<button @click="saveEdit" class="mybutton" style="margin:20px 31px 20px 110px">{{$t('Message.Operator_Submit')}}</button>
				</view>
			</view>
			<!-- 工作中心 -->
			<view v-if="operation=='list1'">
				<scroll-view class="content-container" scroll-y="true" :style="{height: scrollHeightPopRight+'px','margin-top':0}">
					<uni-swipe-action>
						<uni-swipe-action-item v-for="(item,index) in WorkCenterList" :key="item.WorkCenterID" class="swipe-item swipe-item-class" :style="{'margin-bottom':index==WorkCenterList.length-1?0:'10px','padding':'0 !important'}">
							<view class="item-container">
								<view class="item-content" style="width: 100%;">
									<view class="item-text" style="line-height: 50px;font-size: 15px;width: 100%;">{{item.WorkCenterName}}</view>
								</view>
							</view>
							<template v-slot:right>
								<view style="display: flex;">
									<view class="action-items" @click="toEdit1(item)" style="background-color: var(--color-blue)">
										<view class="action-items-in">
											<view class="scutum-bianji5 scutumfont"></view>
											<view class="action-items-text">编辑</view>
										</view>
									</view>
									<view class="action-items" @click="toDelete1(item)" style="background-color: var(--color-red)">
										<view class="action-items-in">
											<view class="scutum-shanchu2 scutumfont"></view>
											<view class="action-items-text">删除</view>
										</view>
									</view>
								</view>
							</template>
						</uni-swipe-action-item>
					</uni-swipe-action>
				</scroll-view>
				<view class="pop-add-icon" @click="addItem1">
					+
				</view>
			</view>
			<view v-if="operation=='add1'||operation=='edit1'" class="form-container">
				<uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="106px" label-align="right" class="form-container-has-btn" style="padding:0 10px;box-sizing: border-box;">
					<uni-forms-item required label="工作中心编码" name="WorkCenterCode">
						<uni-easyinput placeholder="" v-model="formData.WorkCenterCode"></uni-easyinput>
					</uni-forms-item>
					<uni-forms-item required label="工作中心名称" name="WorkCenterName">
						<uni-easyinput placeholder="" v-model="formData.WorkCenterName"></uni-easyinput>
					</uni-forms-item>
				
					<uni-forms-item label="备注" name="Memo">
						<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="" />
					</uni-forms-item>
				</uni-forms>
				<view class="button-out" style="position: relative;">
					<button @click="saveEdit1" class="mybutton" style="margin:20px 31px 20px 136px">{{$t('Message.Operator_Submit')}}</button>
				</view>
			</view>
		</screenPopupRight>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
		<uni-popup ref="popupDialog" type="dialog">
			<uni-popup-dialog ref="popupDialog" :title="title" :content="content" :cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')" @confirm="handleDelete">
				<view>
					<text>{{ content }}</text>
				</view>
			</uni-popup-dialog>
		</uni-popup>
	</view>
</template>

<script>
	import moment from '@/common/js/moment.js'
	let timerStatus;
	export default {
		data() {
			return {
				homePosition: {},
				trigger: false,
				loadingSubmit: false,
				AreaItem: {},
				scrollToTop1: 0,
				rotate1: false,
				title: "",
				content: "",
				AreaID: "",
				type: "",
				message: "",
				tabWidth: 0,
				tabIndex: 0,
				WorkCenterList: [],
				AreaList: [],
				titlePopRight: "",
				scrollHeightPopRight: 0,
				operation: "list",
				formData: {},
				actionItem: {},
				rules: {
					WorkCenterCode: {
						rules: [{
							required: true,
							errorMessage: '请输入编码',
						}],
					},
					WorkCenterName: {
						rules: [{
							required: true,
							errorMessage: '请输入名称',
						}, ],
					},
					AreaCode: {
						rules: [{
							required: true,
							errorMessage: '请输入编码',
						}],
					},
					AreaName: {
						rules: [{
							required: true,
							errorMessage: '请输入名称',
						}, ],
					},
					WorkCenterType: {
						rules: [{
							required: true,
							errorMessage: '请选择类型',
						}, ],
					},
				},
				tableItemWidth: 0,
				MoldList: [
					{}, {}, {}
				],
				scrollHeightContent: 0,
				FreeNum: 0,
				RunningNum: 0,
				FailNum: 0,
				OfflineNum: 0,
				noNetworkNum: 0,
				EquipmentList: [],
				statusEquipmentList: [],
				pageUrl: uni.getStorageSync('ConfigHttpIP') + "/DefaultImage/",
				
				WorkCenterListHome: [],
				StorageZoneListHome: [],
				HomeList: [],
				RotateWorkCenterListHome: [],
				RotateStorageZoneListHome: [],
				statusEquipmentNumList: [],
				divClient: {},
				CellNames: {}
			}
		},
		components: {},
		onReady() {},
		onShow() {},
		async mounted() {
			this.setScrollHeightPopRight()
			uni.onWindowResize(() => {
				this.setScrollHeightPopRight()
			});
			await this.getMoldCurrentStock()
			this.getArea(1)
			if (uni.getStorageSync("homePosition")) {
				this.homePosition = uni.getStorageSync("homePosition")
			}
			uni.$on("refreshArea", (AreaID) => {
				this.getArea()
			})
			//删除了区域，判断删除的是不是当前在查看的区域
			uni.$on("deleteArea", (AreaID) => {
				if (AreaID == this.AreaList[this.tabIndex].AreaID) {
					this.getArea(1)
				} else {
					this.getArea()
				}
			})
			//区域下面的存储区或生产区做了修改
			uni.$on("parentArea", (AreaID) => {
				if (AreaID == this.AreaList[this.tabIndex].AreaID) {
					this.getArea(2)
				}
			})
		},
		beforeDestroy() {
			this.clearGetStatus()
		},
		methods: {
			changePosition(item1) {
				if (this.homePosition[item1.WorkCenterID] == 1) {
					this.$set(this.homePosition, item1.WorkCenterID, -1)
				} else {
					this.$set(this.homePosition, item1.WorkCenterID, 1)
				}
				uni.setStorageSync("homePosition", this.homePosition)
			},
			changeStorageZone(item) {
				if (!item.listType) {
					this.$set(item, "listType", true)
				} else {
					this.$set(item, "listType", false)
				}
			},
			//下拉刷新
			refresherrefresh() {
				this.trigger = true;
				this.refresh()
				setTimeout(() => {
					this.trigger = false;
				}, 500)
			},
			refresh() {
				this.getArea(1)
			},
		
			toEquipmentDetail(item) {
				uni.navigateTo({
					url: '/pages/equipment/equipmentDetail?id=' + item.EqMachineID + '&EquipmentName=' + item.EqMachineName + '&EquipmentCode=' + item.EqMachineCode + "&EquipmentTypeID=" + item.EqMachineTypeID
				});
			},
			getOee(itemOee) {
				let num = parseFloat((itemOee * 100).toFixed(1)) + "%"
				return num
			},
			getImg(item) {
				let EqMachineImage;
				if (item.EqMachineImage && item.EqMachineImage.length > 0) {
					EqMachineImage = this.$getPathByFile(item.EqMachineImage[0])
				} else if (item.EqMachineTypeIcon) {
					EqMachineImage = this.pageUrl + item.EqMachineTypeIcon
				}
				return EqMachineImage
			},
			getMoldImg(item) {
				let MoldImage;
				if (item.MoldImage && item.MoldImage.length > 0) {
					MoldImage = this.$getPathByFile(item.MoldImage[0])
				} else if (item.MoldIcon) {
					MoldImage = this.pageUrl + item.MoldIcon
				}
				return MoldImage
			},
			//设备状态
			getStatus() {
				const pages = getCurrentPages()
				const currentPage = pages[pages.length - 1]
				const pageName = currentPage.route
				if (this.AreaList.length == 0) {
					return
				}
				if (pageName != "pages/index/tabPage") {
					if (timerStatus) {
						clearTimeout(timerStatus)
					}
					// timerStatus = setTimeout(() => {
					// 	this.getStatus()
					// }, 5000)
				} else {
					// statusEquipmentNumList
					var sortFilter = {};
					var filters = [];
					// filters.push({
					// 	FieldName: 'EquipmentRunningStatus',
					// 	FieldValues: [3020, 3010, 3030, 3040],
					// 	Operator: 'Or'
					// });
					// filters.push({
					// 	FieldName: 'WorkCenterID',
					// 	FieldValues: [this.WorkCenterList[this.tabIndex].WorkCenterID],
					// 	Operator: 'Equals'
					// });
					sortFilter.FilterConditions = filters;
					this.$http.post('/Api/WorkUnit/GetMachineList', JSON.stringify(sortFilter))
						.then(res => {
							if (this.$isApiSuccess(res)) {
								let result = this.$getApiData(res)
								this.statusEquipmentList = result.Collection
								// let Free = result.filter(a => {
								// 	return a.EquipmentRunningStatus == '3010'
								// })
								// let Running = result.filter(a => {
								// 	return a.EquipmentRunningStatus == '3020'
								// })
								// let Fail = result.filter(a => {
								// 	return a.EquipmentRunningStatus == '3030'
								// })
								// let Offline = result.filter(a => {
								// 	return a.EquipmentRunningStatus == '3040'
								// })
								// let noNetwork = result.filter(a => {
								// 	return a.EquipmentRunningStatus == '0'
								// })
								// this.FreeNum = Free.length
								// this.RunningNum = Running.length
								// this.FailNum = Fail.length
								// this.OfflineNum = Offline.length
								// this.noNetworkNum = noNetwork.length
								if (timerStatus) {
									clearTimeout(timerStatus)
								}
								// timerStatus = setTimeout(() => {
								// 	this.getStatus()
								// }, 5000)
							} else {
								this.type = "error";
								var _selft = this;
								this.message = this.$errorMsg(this.$getApiBody(res))
								_selft.$refs.popup.open()
							}
						})
				}

			},
			getStateNum(item, state) {
				let arr = this.statusEquipmentList.filter(a => {
					return a.EqMachineRunningStatus == state && a.WorkCenterID == item.WorkCenterID
				})
				return arr.length
			},
			clearGetStatus() {
				if (timerStatus) {
					clearTimeout(timerStatus)
				}
			},
			changeShow(item) {
				if (item.hidden) {
					this.$set(item, 'hidden', false)
				} else {
					this.$set(item, 'hidden', true)
				}
				this.$forceUpdate()
			},
			changeRotate2(item) {
				if (item.rotate2) {
					this.$set(item, 'rotate2', false)
				} else {
					this.$set(item, 'rotate2', true)
				}
				this.$forceUpdate()
			},
			// ---弹出tab管理的代码
			setScrollHeightPopRight() {
				uni.getSystemInfo({
					success: (res) => {
						let height = res.screenHeight
						let hh = 0 //列表的实际高度
						if (this.operation == "list" || this.operation == "add") {
							hh = 56 * this.AreaList.length - 10 //列表的实际高度
						}
						if (this.operation == "list1" || this.operation == "add1") {
							hh = 56 * this.WorkCenterList.length - 10 //列表的实际高度
						}
						this.scrollHeightPopRight = height - 110 <= hh ? height - 110 : hh > 0 ? hh : 0
						this.tableItemWidth = (res.safeArea.width - 70) / 4
						this.scrollHeightContent = height - 177 - 10
					}
				});
				this.$nextTick(async function() { //tabWidth
					let w = 0
					const query = uni.createSelectorQuery();
					// 选择所有具有指定类名的元素
					await query.selectAll('.my-tab-item').boundingClientRect(function(rects) {
						// 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
						rects.forEach(a => {
							w = w + a.width
						})
					}).exec();
					this.tabWidth = w
				})
			},
			radioChange(e) {
				this.$set(this.formData, "WorkCenterType", parseInt(e.target.value))
			},
			doItem() {

				uni.createSelectorQuery().select("#shezhi1").boundingClientRect(data => {
					this.$refs.itemPop.changeVisible()
					this.divClient = data
				}).exec()
			},
			clickPop(item) {
				this.$refs.itemPop.changeVisible()
				if (item == "区域管理") {
					this.toPath1('/pages/masterData/area/index')
					// this.operation = 'list'
					// this.titlePopRight = "区域"
					// this.$refs.screenPopupRight.show()
					// this.setScrollHeightPopRight()
				} else if (item == "设备管理") {
					this.toPath1('/pages/equipmentInfo/index')
				}
			},
			backTo() {
				if (this.operation == 'list') {
					this.$refs.screenPopupRight.hidden()
				}
				if (this.operation == 'add' || this.operation == "edit") {
					this.titlePopRight = "区域"
					this.operation = 'list'
				}
				if (this.operation == 'list1') {
					this.operation = "list"
					this.titlePopRight = "区域"
				}
				if (this.operation == 'add1' || this.operation == "edit1") {
					this.titlePopRight = this.AreaItem.AreaName + " - 工作中心"
					this.operation = 'list1'
				}
				this.setScrollHeightPopRight()
			},
			toDelete(item) {
				this.actionItem = item
				this.$refs.popupDialog.open()
				this.title = this.$t("Notice.Modal_Title")
				this.content = this.$t("Notice.Sure_Delete")
			},

			handleDelete() {
				if (this.operation == "list") {
					this.$http.get("/api/Area/DeleteByID?id=" + this.actionItem.AreaID).then(res => {
						if (this.$isApiSuccess(res)) {
							if (this.actionItem.AreaID == this.AreaList[this.tabIndex].AreaID) { //删除的是当前点击的这一个
								this.getArea(1)
							} else {
								this.getArea()
							}
						} else {
							this.type = "error";
							this.message = this.$errorMsg(this.$getApiBody(res))
							this.$refs.popup.open()
						}
					})
				}
				if (this.operation == "list1") {
					this.$http.get("/api/workcenter/DeleteByID?id=" + this.actionItem.WorkCenterID).then(res => {
						if (this.$isApiSuccess(res)) {
							this.getWorkCenter(this.AreaItem.AreaID)
						} else {
							this.type = "error";
							this.message = this.$errorMsg(this.$getApiBody(res))
							this.$refs.popup.open()
						}
					})
				}
			},
			addItem1() {
				this.titlePopRight = this.titlePopRight + " - 新增"
				this.operation = "add1"
				this.formData = {
					AreaID: this.AreaItem.AreaID,
				}
			},
			toEdit1(item) {
				this.titlePopRight = this.titlePopRight + " - 编辑"
				this.operation = "edit1"
				this.formData = JSON.parse(JSON.stringify(item))
				this.formData.WorkCenterType = this.formData.WorkCenterType ? parseInt(this.formData.WorkCenterType) : ""
			},
			saveEdit1() {
				let doc = this;
				this.$refs.form.validate().then(res => {
					this.formData.Memo = this.formData.Memo ? this.formData.Memo : ""
					let url;
					if (doc.operation == "add1") {
						url = '/api/WorkCenter/Create'
					}
					if (doc.operation == "edit1") {
						url = '/api/WorkCenter/Update'
					}

					if (this.loadingSubmit) {
						return
					}
					this.loadingSubmit = true
					doc.$http.post(url, JSON.stringify(doc
						.formData)).then(res => {
						this.loadingSubmit = false
						if (this.$isApiSuccess(res)) {
							this.backTo()
							this.getWorkCenter(this.AreaItem.AreaID)
						} else {
							doc.type = "error";
							doc.message = doc.$errorMsg(doc.$getApiBody(res))
							doc.$refs.popup.open()
						}
					})
				}).catch(err => {})

			},
			toDelete1(item) {
				this.actionItem = item
				this.$refs.popupDialog.open()
				this.title = this.$t("Notice.Modal_Title")
				this.content = this.$t("Notice.Sure_Delete")
			},
			addItem() {
				this.titlePopRight = "区域 - 新增"
				this.operation = "add"
				this.formData = {
					SiteID: uni.getStorageSync('defaultSiteID')
				}
			},
			toEdit(item) {
				this.titlePopRight = "区域 - 编辑"
				this.operation = "edit"
				this.formData = JSON.parse(JSON.stringify(item))
			},
			saveEdit() {
				let doc = this;
				this.$refs.form.validate().then(res => {
					this.formData.Memo = this.formData.Memo ? this.formData.Memo : ""
					let url;
					if (doc.operation == "add") {
						url = '/api/Area/Create'
					}
					if (doc.operation == "edit") {
						url = '/api/Area/Update'
					}
					if (this.loadingSubmit) {
						return
					}
					this.loadingSubmit = true
					doc.$http.post(url, JSON.stringify(doc
						.formData)).then(res => {
						this.loadingSubmit = false
						if (this.$isApiSuccess(res)) {
							this.backTo()
							this.getArea()
						} else {
							doc.type = "error";
							doc.message = doc.$errorMsg(doc.$getApiBody(res))
							doc.$refs.popup.open()
						}
					})
				}).catch(err => {})

			},
			getArea(type) {
				return new Promise(resolve => {
					let sortFilter = {
						FilterConditions: [{
							FieldName: 'SiteID',
							FieldValues: [uni.getStorageSync('defaultSiteID')],
							Operator: 'equals'
						}],
						SortConditions: [{
							FieldName: 'AreaID',
							Operator: 'ASC'
						}]
					}

					this.$http.post("/api/Area/getList", JSON.stringify(sortFilter)).then(res => {
						if (this.$isApiSuccess(res)) {
							let result = (this.$getApiData(res) || {}).Collection
							this.AreaList = result
							this.setScrollHeightPopRight()
							if (this.AreaList.length > 0 && type == 1) {
								this.clickTab(this.AreaList[0], 0)
							} else if (this.AreaList.length > 0 && type == 2) {
								this.clickTab(this.AreaList[this.tabIndex], this.tabIndex)
							}
							resolve()
						} else {
							this.type = "error";
							this.message = this.$errorMsg(this.$getApiBody(res))
							this.$refs.popup.open()
						}
					})
				})

			},
			toWorkCenter(item) {
				this.AreaItem = item
				this.operation = "list1"
				this.titlePopRight = item.AreaName + " - 工作中心"
				this.getWorkCenter(item.AreaID)
			},
			getWorkCenter(AreaID) {
				return new Promise(resolve => {
					let sortFilter1 = {
						FilterConditions: [{
							FieldName: 'AreaID',
							FieldValues: [AreaID],
							Operator: 'equals'
						}]
					}
					this.$http.post("/api/workCenter/getList", JSON.stringify(sortFilter1)).then(res => {
						if (this.$isApiSuccess(res)) {
							let result = (this.$getApiData(res) || {}).Collection
							this.WorkCenterList = result
							this.setScrollHeightPopRight()
							resolve()
						} else {
							this.type = "error";
							this.message = this.$errorMsg(this.$getApiBody(res))
							this.$refs.popup.open()
						}
					})
				})

			},
			clickTab(item, index) {
				this.scrollToTop1 = this.scrollToTop1 ? 0 : 1
				this.tabIndex = index
				this.getWorkCenterHome()
				this.getStorageZoneHome()
				// this.loadEquipmentData(); //////
				this.getStatus()
			},
			//工作中心
			getWorkCenterHome() {
				let AreaID = this.AreaList[this.tabIndex].AreaID
				this.RotateWorkCenterListHome = []
				return new Promise(resolve => {
					let sortFilter1 = {
						FilterConditions: [{
							FieldName: 'AreaID',
							FieldValues: [AreaID],
							Operator: 'equals'
						}]
					}
					this.$http.post("/api/workCenter/getList", JSON.stringify(sortFilter1)).then(res => {
						if (this.$isApiSuccess(res)) {
							let result = (this.$getApiData(res) || {}).Collection
							this.WorkCenterListHome = result

							this.WorkCenterListHome.forEach((item, index) => {
								this.RotateWorkCenterListHome.push(1)
								//如果工作中心是设备监控
								let doc = this
								this.loadEquipmentData(item.WorkCenterID).then(res => {
									this.HomeList[index] = res
									res.forEach(item1 => {
										this.getProduceRate(item1)
										// item1.EqAuxiliary = item1.EqAuxiliary.splice(0, 4) //最多显示4个
										// item1.EqAuxiliary.forEach(b => {
										// 	let name = b.EqName.slice(0, 1)
										// 	this.$set(b, "shortName", name)
										// 	this.$set(b, "imgSrc", this.getImgAuxiliary(b))
											
										// })
									})
									this.$forceUpdate()
								})
							})
							resolve()
						} else {
							this.type = "error";
							this.message = this.$errorMsg(this.$getApiBody(res))
							this.$refs.popup.open()
						}
					})
				})
			},
			//模具现存量
			getMoldCurrentStock() {
				return new Promise(resolve => {
					this.$http.post("/api/MoldStockRecord/getMoldCurrentStock", "{}").then(res => {
						if (this.$isApiSuccess(res)) {
							let result = (this.$getApiData(res) || {}).Collection
							this.MoldCurrentStockList = result
							resolve()
						}
					})
				})
			},

			filterMoldList(itemRow, itemCol, item2) {

				let returnData = []
				let obj = item2.StorageCell.find(a => {
					return a.StorageRowIndex == itemRow.StorageRowIndex && a.StorageColIndex == itemCol.StorageColIndex
				})
				if (obj) {
					this.$set(this.CellNames, itemRow.StorageRowID + '-' + itemCol.StorageColID, obj.StorageCellName)
				}
				if (obj && this.MoldCurrentStockList.length > 0) {
					let arr = this.MoldCurrentStockList.filter(a => {
						return a.StorageCellID == obj.StorageCellID
					})
					returnData = arr
				}
				return returnData
			},
			//模具存储区
			getStorageZoneHome() {
				let AreaID = this.AreaList[this.tabIndex].AreaID
				this.RotateStorageZoneListHome = []
				return new Promise(resolve => {
					let sortFilter1 = {
						FilterConditions: [{
							FieldName: 'AreaID',
							FieldValues: [AreaID],
							Operator: 'equals'
						}]
					}
					this.$http.post("/api/StorageZone/getList", JSON.stringify(sortFilter1)).then(res => {
						if (this.$isApiSuccess(res)) {
							let result = (this.$getApiData(res) || {}).Collection
							this.StorageZoneListHome = result
							this.StorageZoneListHome.forEach((item, index) => {
								this.RotateStorageZoneListHome.push(1)
								this.loadStorageUnit(item.StorageZoneID).then(res => {
									item.StorageUnitList = res
									this.$forceUpdate()
								})
							})
							resolve()
						} else {
							this.type = "error";
							this.message = this.$errorMsg(this.$getApiBody(res))
							this.$refs.popup.open()
						}
					})
				})
			},
			loadStorageUnit(StorageZoneID) {
				return new Promise(resolve => {
					let sortFilter1 = {
						FilterConditions: [{
							FieldName: 'StorageZoneID',
							FieldValues: [StorageZoneID],
							Operator: 'equals'
						}]
					}
					this.$http.post("/api/StorageUnit/getList", JSON.stringify(sortFilter1)).then(res => {
						if (this.$isApiSuccess(res)) {
							let result = (this.$getApiData(res) || {}).Collection
							resolve(result)
						} else {
							this.type = "error";
							this.message = this.$errorMsg(this.$getApiBody(res))
							this.$refs.popup.open()
						}
					})
				})
			},
			moment2(val) {
				return moment(val).format('HH:mm')
			},
			getProduceRate(item) {
				let obj = item
				// item.EquipmentRunningRecord=[{//////
				// 	StartDateTime:"2025-08-05 00:01:00",
				// 	EndDateTime:"2025-08-05 02:01:00",
				// 	EqMachineRunningStatus:3030
				// },{
				// 	StartDateTime:"2025-08-05 03:01:00",
				// 	EndDateTime:"2025-08-05 04:01:00",
				// 	EqMachineRunningStatus:3010
				// }]
				if (obj) {
					if(parseFloat(obj.MonitorParam.TodayOee)>=parseFloat(obj.MonitorParam.YesterdayOee)){
						this.$set(obj.MonitorParam,'OeeTop',true)
					}
					// this.$set(item, "workingMode", obj.MonitorParam && obj.MonitorParam.WorkingMode ? this
					// 	.WorkingModeValue[obj.MonitorParam.WorkingMode] : "-") //运行模式
					if (obj.EquipmentRunningRecord) {
						obj.EquipmentRunningRecord.forEach(r => {
							let todayStart = moment().format("YYYY-MM-DD 00:00:00")
							let StartDateTime = moment(r.StartDateTime).format("YYYY-MM-DD HH:mm:ss")
							let EndDateTime = moment(r.EndDateTime).format("YYYY-MM-DD HH:mm:ss")
							let left = (moment(StartDateTime).diff(todayStart, "seconds")) / (24 * 60 * 60) * 100 +
								"%"
							let leftPercent = (moment(StartDateTime).diff(todayStart, "seconds")) / (24 * 60 * 60)
							let width = (moment(EndDateTime).diff(StartDateTime, "seconds")) / (24 * 60 * 60) *
								100 + "%"
							let widthPercent = (moment(EndDateTime).diff(StartDateTime, "seconds")) / (24 * 60 *
								60)

							this.$set(r, "leftPercent", leftPercent)
							this.$set(r, "widthPercent", widthPercent)
							this.$set(r, "left", left)
							this.$set(r, "width", width)
						})
					}

					this.$set(item, "runningRecords", obj.EquipmentRunningRecord) //状态条
					// return obj.MonitorParam && obj.MonitorParam.Oee ? (obj.MonitorParam.Oee * 100) : 0
				}

			},
			getValueLeft(runningRecords) {
				if (runningRecords.length > 0) {
					let item = runningRecords[runningRecords.length - 1]
					let screenWidth = this.screenWidth - 32 - 35
					let itemW = item.leftPercent * screenWidth + item.widthPercent * screenWidth
					let l = itemW - 40 > 0 ? itemW - 40 : 0
					return l + 'px'
				}
			},
			// 辅机图片
			getImgAuxiliary(item) {
				let EqImage;
				if (item.EqImage && item.EqImage.length > 0) {
					EqImage = this.$getPathByFile(item.EqImage[0])
				} else if (item.EqTypeIcon) {
					EqImage = this.pageUrl + item.EqTypeIcon
				}
				return EqImage
			},
			changeRotate(index) {
				let n = this.RotateWorkCenterListHome[index]
				this.$set(this.RotateWorkCenterListHome, index, -n)
			},
			loadEquipmentData(WorkCenterID) {
				var doc = this;
				var sortFilter = {};
				var filters = [];
				return new Promise(resolve => {
					filters.push({
						FieldName: 'WorkCenterID',
						FieldValues: [WorkCenterID],
						Operator: 'Equals'
					});
					sortFilter.FilterConditions = filters;
					this.$http
						.post('/Api/workUnit/GetMachineListWithMonitor', JSON.stringify(sortFilter)) //'/Api/workUnit/GetMachineListWithDigital'
						.then(res => {
							if (this.$isApiSuccess(res)) {
								resolve((this.$getApiData(res) || {}).Collection)
								// this.EquipmentList = (this.$getApiData(res) || {}).Collection
							} else {
								this.type = "error";
								var _selft = this;
								this.message = this.$errorMsg(this.$getApiBody(res))
								_selft.$refs.popup.open()
							}
						})
						.catch(err => {});
				})

			},
			//设备状态
			getEquipmentStatus(item) {

				return item.EqMachineRunningStatus
			},
			toPath1(path, item) {
				let url = item ? path + "?WorkCenterName=" + item.WorkCenterName + "&WorkCenterID=" + item.WorkCenterID : path
				uni.navigateTo({
					url: url
				})
			}
		}
	}
</script>

<style scoped>
	.home-content-container {
		position: relative;
		width: calc(100% - 20px);
		margin: auto;
		background-color: var(--back-gray);
		border-radius: var(--border-radius1);
		padding: 15px 14px 15px 14px;
		box-sizing: border-box;
		/* margin-top: 12px; */
	}

	.title {
		font-size: 14px;
		color: #000;
		font-weight: bold;
	}

	.title-icon {
		position: absolute;
		right: 10px;
		top: 16px;
		font-size: 17px;
		color: #484848;
	}

	.state-container {
		position: relative;
		width: calc(100%);
		height: 40px;
		border-radius: 8px;
		margin-top: 4px;
		display: flex;
		justify-content: space-around;
	}

	.state-item {
		font-size: 13px;
		text-align: center;

		padding-top: 0px;
	}

	.equipment-item-container {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
	}

	.equipment-item {
		position: relative;
		background-color: #fff;
		border-radius: var(--border-radius1);
		width: calc(50% - 3px);
		margin-top: 6px;
		padding: 5px 0;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		padding-left: 10px;

	}

	.equipment-item1 {
		width: 100%;
	}

	.equipment-item:before {
		content: "";
		position: absolute;
		left: 0;
		top: 5px;
		bottom: 5px;
		width: 5px;
		/* ///// */
		/* background-color: var(--color-blue); */
		border-radius: 1px;
	}

	.equipment-item[state='3010']:before {
		background-color: var(--color-blue);
	}

	.equipment-item[state='3020']:before {
		background-color: var(--color-green);
	}

	.equipment-item[state='3030']:before {
		background-color: var(--color-red);
	}

	.equipment-item[state='3040']:before {
		background-color: var(--color-gray);
	}

	.equipment-item[state='0']:before {
		background-color: var(--color-orange);
	}

	.equipemt-item-text {
		overflow: hidden;
		width: 100%;
		display: flex;
		align-items: center;
		font-size: 12px;
		line-height: 18px;
		text-align: center;
		padding-left: 5px;
		padding-right: 5px;
		box-sizing: border-box;
		/* overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis; */
	}

	.mold-item-container {
		position: relative;
		width: 100%;
		background-color: #fff;
		border-radius: 5px;
		padding: 10px;
		box-sizing: border-box;
		margin-top: 10px;
	}

	.mold-item-container:before {
		content: "";
		position: absolute;
		left: 0;
		top: 6px;
		bottom: 6px;
		width: 5px;
		border-radius: 1px;
	}

	.mold-item-container[state='3010']:before {
		background-color: var(--color-blue);
	}

	.mold-item-head {
		position: relative;
		display: flex;
		justify-content: space-between;
	}

	.mold-item-head-left,
	.mold-item-head-right {
		font-size: 12px;
		line-height: 20px;
	}

	.table-line {
		position: relative;
		overflow: auto;
		display: flex;
	}

	.table-scroll-view {}

	.table-line:nth-of-type(1) {
		/* border-top: 1px dashed var(--line-gray1); */
	}

	.table-line:nth-last-child() {}

	.table-item {
		position: relative;
		min-height: 24px;
		border: 1px solid #fff;
		box-sizing: border-box;
		padding: 2px;
		margin: 1px;
		border-right: 1px dashed var(--line-gray1);
		border-bottom: 1px dashed var(--line-gray1);
		border-left: 1px dashed var(--line-gray1);
		border-top: 1px dashed var(--line-gray1);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
	}

	.table-item-name {
		position: absolute;
		width: 100%;
		height: 100%;
		font-size: 18px;
		font-weight: bold;
		line-height: 22px;
		color: rgba(0, 0, 0, 0.1);
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}

	.mold-name {
		font-size: 12px;
		color: #fff;
		text-align: center;
		line-height: 18px;
		overflow: hidden;
		width: 80%;
		padding: 0 2px;
		box-sizing: border-box;
		background-color: #11b15b;
		margin: 2px;
		margin-left: auto;
		margin-right: auto;
	}

	.scutumfontBottom {
		transform: rotateZ(-90deg);
	}

	.scutumfontTop {
		transform: rotateZ(0);
	}

	.scutumXiangxiaTop {
		transform: rotateZ(180deg);
	}

	.fu-ji-tag {
		font-size: 11px;
		color: #fff;
		border-radius: 2px;
		padding: 1px 5px;
	}

	>>>uni-radio-group {
		display: flex;
		flex-wrap: wrap;
	}

	>>>.uni-radio-input {
		width: 14px;
		height: 14px;
		margin-left: 5px;
	}

	.auxiliary-name {
		width: 21px;
		height: 21px;
		border-radius: 50px;
		line-height: 21px;
		text-align: center;
		font-size: 13px;
		background-color: #fff;
		/* border: 1px solid #cdcdcd; */
		box-sizing: border-box;
	}
.auxiliary-icon{
	position: absolute;
	width: 30px;
	height: 30px;
	right: 0;
	top:0;
	background-color: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
}
.auxiliary-icon .scutumfont{
	font-size: 20px;
}
.auxiliary-num{
	position: absolute;
	    right: -2px;
	    top: -2px;
	    min-width: 18px;
	    height: 18px;
	    line-height: 18px;
	    padding: 0 4px;
	    box-sizing: border-box;
	    overflow: auto;
	    text-align: center;
	    font-size: 12px;
	    border-radius: 100px;
	    background-color: #fff;
	    color: #000;
	    font-weight: normal;
		box-shadow: 1px 1px 2px rgba(0,0,0,0.2),-1px 1px 2px rgba(0,0,0,0.2);
}
	.jiantou1 {
		/* //下降 */
		display: inline-block;
		transform: rotateZ(0deg);
		color: var(--color-red);
		;
		font-size: 14px;
		line-height: 16px;
	}

	.jiantou2 {
		//上升
		display: inline-block;
		transform: rotateZ(-180deg);
		color: var(--color-green);
		;
		font-size: 14px;
		line-height: 16px;
	}

	.text-progress {
		width: calc(100% - 8px);
		display: flex;
		position: relative;
		align-items: center;
		padding: 20px 0 26px 0;
	}

	.progress-back {
		position: relative;
		width: 100%;
		display: flex;
		justify-content: left;
		/* margin-right: 8px; */
		height: 9px;
		background-color: #f4f4f4;
		/* overflow: hidden; */
	}

	.progress-in {
		position: absolute;
		top: 0;
		bottom: 0;
		height: 100%;
	}

	.progress-in[state|="3010"],
	.line-value[state|="3010"] {
		background-color: var(--color-blue);
	}

	.progress-in[state|="3020"],
	.line-value[state|="3020"] {
		background-color: var(--color-green);
	}

	.progress-in[state|="3030"],
	.line-value[state|="3030"] {
		background-color: var(--color-red);
	}

	.progress-in[state|="3040"],
	.line-value[state|="3040"] {
		background-color: var(--color-gray);
	}

	.dot {
		position: relative;
		width: 2px;
		height: 2px;
		background-color: #666;
		border-radius: 2px;
	}

	.dot-value {
		font-size: 11px;
		color: #666;
		width: 30px;
		tetx-align: center;
		margin: auto;
		position: absolute;
		left: -15px;
		top: 5px;
	}

	.line-value {
		position: absolute;
		top: -21px;
		font-size: 11px;
		width: 40px;
		height: 18px;
		line-height: 18px;
		border-radius: 3px;
		color: #fff;
		text-align: center;
	}
</style>