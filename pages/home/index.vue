<template>
	<view class="menu_out">
		<view class="scroll ">
			<view v-if="showWeather"
				:class="Weather.Time&&!Weather.IsDay?'weather-container weather-container-night':'weather-container'">
				<view class="weather-image" style="width: 35px;height: 35px;">
					<image
						:src="Weather.WeatherDescription=='晴'?require('@/common/images/weather/qing.png'):Weather.WeatherDescription=='多云'?require('@/common/images/weather/duoyun.png'):Weather.WeatherDescription=='阴'?require('@/common/images/weather/yin.png'):Weather.WeatherDescription=='阵雨'?require('@/common/images/weather/zhenyu.png'):Weather.WeatherDescription=='雷阵雨'?require('@/common/images/weather/leizhenyu.png'):Weather.WeatherDescription=='雷阵雨伴有冰雹'?require('@/common/images/weather/leizhenyubanyoubingbao.png'):Weather.WeatherDescription=='雨夹雪'?require('@/common/images/weather/yujiaxue.png'):Weather.WeatherDescription=='小雨'?require('@/common/images/weather/xiaoyu.png'):Weather.WeatherDescription=='中雨'?require('@/common/images/weather/zhongyu.png'):Weather.WeatherDescription=='大雨'?require('@/common/images/weather/dayu.png'):Weather.WeatherDescription=='暴雨'?require('@/common/images/weather/baoyu.png'):Weather.WeatherDescription=='大暴雨'?require('@/common/images/weather/dabaoyu.png'):Weather.WeatherDescription=='特大暴雨'?require('@/common/images/weather/tedabaoyu.png'):Weather.WeatherDescription=='阵雪'?require('@/common/images/weather/zhenxue.png'):Weather.WeatherDescription=='小雪'?require('@/common/images/weather/xiaoxue.png'):Weather.WeatherDescription=='中雪'?require('@/common/images/weather/zhongxue.png'):Weather.WeatherDescription=='大雪'?require('@/common/images/weather/daxue.png'):Weather.WeatherDescription=='暴雪'?require('@/common/images/weather/baoxue.png'):Weather.WeatherDescription=='雾'?require('@/common/images/weather/wu.png'):Weather.WeatherDescription=='冻雨'?require('@/common/images/weather/dongyu.png'):''"
						mode="aspectFit" style="width: 100%;height: 100%;"></image>
				</view>
				<view class="weather-temp" style="width: calc(100% - 210px);">
					{{Weather.TemperatureC?Weather.TemperatureC:'-'}}°<span
						class="weather-description">{{Weather.WeatherDescription?Weather.WeatherDescription:'-'}}</span>
				</view>
				<view class="weather-item" style="width: 40px;">
					<view class="weather-item-value">{{Weather.RelativeHumidity?Weather.RelativeHumidity:'-'}} %</view>
					<view class="weather-item-title" style="font-size: 11px;">湿度</view>
				</view>
				<view class="weather-item" style="width: 80px;">
					<view class="weather-item-value">{{Weather.WindSpeedKmh?Weather.WindSpeedKmh:'-'}} km/h</view>
					<view class="weather-item-title" style="font-size: 11px;">{{ getWindType() }}</view>
				</view>
				<view class="weather-item" style="width: 55px;">
					<view class="weather-item-value">{{Weather.AirQualityDescription?Weather.AirQualityDescription:'-'}}
					</view>
					<view class="weather-item-title" style="font-size: 11px;">AQI</view>
				</view>
			</view>
			<view class="my-tab-out" style="padding-top: 10px;">
				<scroll-view class="my-tab-container" scroll-x="true">
					<view class="my-tab-in" :style="{width:tabWidth+'px'}">
						<view
							:class="tabIndex==index?'my-tab-item-area my-tab-item my-current-tab-item':'my-tab-item-area my-tab-item'"
							v-for="(item,index) in AreaList" :key="item.AreaId" @click="clickTab(item,index)">
							<view class="my-tab-name">{{item.AreaName}}</view>
							<view class="my-tab-line"></view>
						</view>
					</view>
				</scroll-view>
				<view class="class-addbtn" style="top:3px">
					<i class="scutum-shezhi1 scutumfont " style="right: 16px;top:14px" id="shezhi1" @click="doItem"></i>
					<item-pop ref="itemPop" :datas="['区域管理','生产中心','仪表管理','存储区域']" :divClient="divClient"
						@clickPop="clickPop"></item-pop>
				</view>
			</view>
			<scroll-view scroll-y="true" :style="{height: scrollHeightContent+'px'}" :scroll-top="scrollToTop1"
				refresher-enabled :refresher-threshold="60" :refresher-triggered="trigger"
				@refresherrefresh="refresherrefresh">
				<!-- <view class="home-content-container">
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
				</view> -->
				<view class="energy-item-container-out" v-show="EnergyList.length>0"
					:style="{'padding-bottom':EnergyList.length>3?'15px':'6px'}">
					<scroll-view scroll-x="true" style="width:100%" class="scrollX" @scroll="scrollXEnergy">
						<view class="energy-item-container" :style="{width:EnergyTabWidth+'px'}">
							<view class="energy-item my-tab-item-energy" v-for="(item2,index2) in EnergyList"
								:key="index2" :style="{width:EnergyItemWidth+'px'}">
								<view class="energy-image" v-show="item2.EnergyImage">
									<image class="energy-image-item" mode="aspectFit" :src="getEnergyImg(item2)">
									</image>
								</view>
								<view class="enery-right"
									:style="{'max-width':item2.EnergyImage?'calc(100% - 34px)':'calc(100% - 10px)'}">
									<view class="energy-value">{{item2.EnergyName}}</view>
									<view class="energy-name">{{item2.Comsumption}} {{item2.UnitCode}}</view>
								</view>
							</view>
						</view>
					</scroll-view>
					<slide-bar :width="slideWidth" :left="slideLeft" v-show="EnergyList.length>3"></slide-bar>
				</view>
				<!-- 设备概览 -->
				<!-- //1010  ProcessCell
				//1020 ProductionUnit -设备概览
				//1030 ProductionLine
				//1040 StorageZone -->
		<!-- 		<view class="my-tab-out" style="padding-top: 5px;padding-right: 10px;padding-left: 10px;"
					v-if="WorkCenterListHome.length>0">
					<view
						style="font-size: 14px;display: flex;align-items: center;line-height: 30px;padding-left: 5px;">
						<image :src="WorkCenterImg" alt="" mode="aspectFit"
							style="width:18px;height:18px;margin-right: 6px;"> 生产中心
					</view>
				
				</view> -->

				<view class="home-content-container" v-if="WorkCenterListHome.length>0">
					<view class="state-container">
						<view style="padding-top: 0;width: 35px;text-align: center;">
							<i @click="changeRotate()"
								:class="RotateWorkCenter==1?'scutum-zhankai scutumfont scutumfontTop':'scutum-zhankai scutumfont scutumfontBottom'"
								style="color: #000;font-size: 18px;line-height: 40px;text-align: right;display: inline-block;font-weight:bold;"></i>
						</view>
						<view
							style="position: relative;height: 100%;width: calc(100% - 80px);display: flex;justify-content: space-around;">
							<view :class="CurrentState==3010?'state-item state-item-current':'state-item'"
								@click="changeWorkCenterState(3010)">
								<view style="font-weight: bold;color:var(--color-blue)">{{getStateNum("3010")}}</view>
								<view>待机</view>
							</view>
							<view :class="CurrentState==3020?'state-item state-item-current':'state-item'"
								@click="changeWorkCenterState(3020)">
								<view style="font-weight: bold;color:var(--color-status-green)">{{getStateNum("3020")}}
								</view>
								<view>生产</view>
							</view>
							<view :class="CurrentState==3030?'state-item state-item-current':'state-item'"
								@click="changeWorkCenterState(3030)">
								<view style="font-weight: bold;color:var(--color-red)">{{getStateNum("3030")}}</view>
								<view>故障</view>
							</view>
							<view :class="CurrentState==3040?'state-item state-item-current':'state-item'"
								@click="changeWorkCenterState(3040)">
								<view style="font-weight: bold;color:var(--color-gray)">{{getStateNum("3040")}}</view>
								<view>离线</view>
							</view>
							<!-- <view class="state-item">
								<view style="font-weight: bold;color:var(--color-orange)">{{getStateNum("0")}}</view>
								<view>未联网</view>
							</view> -->
						</view>
						<view style="width: 35px;text-align: center;">
							<i :class="homePosition==1?'scutum-liebiao2 scutumfont title-icon':'scutum-liebiao scutumfont title-icon'"
								@click="changePosition()"></i>
						</view>
					</view>

					<view class="equipment-item-container" v-show="RotateWorkCenter==1">
						<view :class="homePosition==1?'equipment-item equipment-item1':'equipment-item '"
							style="flex-wrap: wrap;" :state='getEquipmentStatus(item2)'
							v-for="(item2,index2) in visibleWorkCenterList" :key="index2"
							@click="toEquipmentDetail(item2)">
							<!-- 样式1(一行显示2个) -->
							<view v-if="!homePosition||homePosition==-1" style="width: 100%;">
								<view
									style="display: flex;align-items: center;width:86%;margin:auto;min-height: 40px;flex-wrap: wrap;margin-bottom: 4px;position: relative;padding:3px 0">
									<i class="scutumfont scutum-gantanhao1 andon-icon1 andon-icon1-alarm blink"
										style="top:0" v-if="item2.HasAlarm"></i>
									<i class="scutumfont scutum-gantanhao1 andon-icon1 andon-icon1-fault blink"
										style="top:0" v-else-if="item2.HasFault"></i>
									<i class="scutumfont scutum-gantanhao1 andon-icon1 andon-icon1-notification blink"
										style="top:0" v-else-if="item2.HasNotification"></i>
									<image mode="aspectFit" :src="getImg(item2)"
										:style="{'max-height':40+'px','width':'100%'}" v-show="item2.WorkCenterImage">
									</image>
									<view v-show="!item2.WorkCenterImage" style="width: 100%;">
										<no-img></no-img>
									</view>
									<view class="auxiliary-icon" v-if="item2.EqAuxiliary&&item2.EqAuxiliary.length>0">
										<i class="scutum-fuzhu_xiezhu scutumfont"></i>
										<view class="auxiliary-num">{{item2.EqAuxiliary.length}}</view>
									</view>
								</view>
								<view class="equipemt-item-text" style="position: relative;">
									<view style="position: relative;width: 100%;text-align: center;display: flex;">
										<view
											style="font-weight:bold;width: 100%;text-align: left;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;text-align: center;">
											{{item2.WorkCenterName}}
										</view>
									</view>
								</view>
								<view class="equipemt-item-text" style="position: relative;flex-wrap: wrap;">
									<view
										style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;">
										<view>CT(s)</view>
										<view style="padding-right:18px">{{item2.Ct}}</view>
									</view>
									<view
										style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;">
										<view>产量</view>
										<view style="padding-right:18px">{{item2.CalcQty}}</view>
									</view>

									<view
										style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;">
										<view>OEE(%)</view>
										<view>{{item2.Oee}}<i
												:class="item2.OeeTop?'scutum-zengchang scutumfont jiantou1':'scutum-zengchang scutumfont jiantou2'"></i>
										</view>
									</view>
								</view>
							</view>
							<!-- 样式2(显示一整行) -->
							<view v-else-if="homePosition" style="width: 100%;">
								<view
									style="display: flex;align-items: center;width:100%;min-height: 50px;flex-wrap: wrap;justify-content: space-between;">
									<view class="equipemt-item-text" style="position: relative;margin-bottom: 2px;">
										<view style="position: relative;width: 100%;text-align: center;display: flex;">
											<view
												style="width: 100%;text-align: left;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;line-height: 26px;font-weight: bold;border-bottom:1px solid #f1f1f1">
												{{item2.WorkCenterName}}
											</view>
										</view>
									</view>
									<view
										style="position: relative;width: 50%;display: flex;justify-content: center;align-items: center;">
										<i class="scutumfont scutum-gantanhao1 andon-icon1 andon-icon1-alarm blink"
											v-if="item2.HasAlarm"></i>
										<i class="scutumfont scutum-gantanhao1 andon-icon1 andon-icon1-fault blink"
											v-else-if="item2.HasFault"></i>
										<i class="scutumfont scutum-gantanhao1 andon-icon1 andon-icon1-notification blink"
											v-else-if="item2.HasNotification"></i>
										<image mode="aspectFit" :src="getImg(item2)" v-show="item2.WorkCenterImage"
											:style="{'height':50+'px','max-width':'100%',}"></image>
										<view v-show="!item2.WorkCenterImage" style="width: 100%;">
											<no-img></no-img>
										</view>
										<view class="auxiliary-icon"
											v-if="item2.EqAuxiliary&&item2.EqAuxiliary.length>0">
											<i class="scutum-fuzhu_xiezhu scutumfont"></i>
											<view class="auxiliary-num">{{item2.EqAuxiliary.length}}</view>
										</view>
									</view>
									<view class="equipemt-item-text"
										style="position: relative;flex-wrap: wrap;width: 49%;height: 70px;">
										<view
											style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;line-height: 22px;padding-right: 5px">
											<view style="padding-left: 20px;">CT(s)</view>
											<view style="padding-right:18px">{{item2.Ct}}</view>
										</view>
										<view
											style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;line-height: 22px;padding-right: 5px">
											<view style="padding-left: 20px;">产量</view>
											<view style="padding-right:18px">{{item2.CalcQty}}</view>
										</view>

										<view
											style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;line-height: 22px;padding-right: 5px">
											<view style="padding-left: 20px;">OEE(%)</view>
											<view>{{item2.Oee}}<i
													:class="item2.OeeTop?'scutum-zengchang scutumfont jiantou1':'scutum-zengchang scutumfont jiantou2'"></i>
											</view>
										</view>
									</view>
								</view>
								<view class="text-row">
									<view class="text-normal  text-right text-progress"
										:style="{'padding-top':item2.runningRecords&&item2.runningRecords.length>0?'25px':'5px'}">
										<view class='progress-back'>
											<view class="progress-in " :state="itemline.EqRunningStatus"
												:style="{left:itemline.left,width:itemline.width}"
												v-for="(itemline,indexline) in item2.runningRecords" :key="indexline">
											</view>
											<template v-if="item2.runningRecords&&item2.runningRecords.length>0">
												<view class="line-value"
													:state="item2.runningRecords[item2.runningRecords.length-1].EqRunningStatus"
													:style="{left:getValueLeft(item2.runningRecords)}">
													{{moment2(item2.runningRecords[item2.runningRecords.length-1].EndDateTime)}}
												</view>
											</template>
										</view>
										<view
											style="position: absolute;left:0;right:0;bottom:20px;display: flex;justify-content: space-between;width:calc(100% / 24 * 23)">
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
						<!-- <no-data v-show="HomeEqList.length==0&&!loadingMachineList"></no-data> -->
					</view>
					<no-data v-show="visibleWorkCenterList.length==0">暂无数据</no-data>
				</view>
				<!-- 模具概览 -->
				<view v-show="false" class="my-tab-out" style="padding-top: 5px;padding-right: 10px;padding-left: 10px;"
					v-if="StorageZoneListHome.length>0">
					<scroll-view class="my-tab-container" scroll-x="true">
						<view class="my-tab-in my-tab-in-switch" :style="{width:StorageZoneListHomeTabWidth+'px'}">
							<view
								:class="tabIndexStorageZone==index1?'my-tab-item-storagezone  my-tab-item my-current-tab-item':'my-tab-item-storagezone  my-tab-item'"
								v-for="(item1,index1) in StorageZoneListHome" :key="item1.StorageZoneId"
								@click="loadStorageUnit(item1,index1)">
								<view class="my-tab-name">{{item1.StorageZoneName}}</view>
								<view class="my-tab-line"></view>
							</view>
						</view>
					</scroll-view>
				</view>

				<view v-show="false" class="home-content-container" v-if="StorageZoneListHome.length>0">
					<view class="state-container">
						<view style="padding-top: 0;width: 35px;text-align: right;">
							<i@click="changeRotate2()"
								:class="StorageZoneListHome[tabIndexStorageZone].RotateStorageZone==1?'scutum-zhankai scutumfont scutumfontTop':'scutum-zhankai scutumfont scutumfontBottom'"
								style="color: #000;font-size: 18px;line-height: 40px;text-align: right;display: inline-block;font-weight:bold;">
								</i>
						</view>
						<view
							style="position: relative;height: 100%;width: calc(100% - 40px);display: flex;justify-content: space-around;">
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-blue)">0</view>
								<view>在库</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-status-green)">0</view>
								<view>生产</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:red">0</view>
								<view>维修</view>
							</view>
							<view class="state-item">
								<view style="font-weight: bold;color:var(--color-gray)">0</view>
								<view>出厂</view>
							</view>
						</view>
						<view style="width: 35px;text-align: center;">
							<i :class="homeStoragePosition[StorageZoneListHome[tabIndexStorageZone].StorageZoneId]==1?'scutum-liebiao2 scutumfont title-icon':'scutum-liebiao scutumfont title-icon'"
								@click="changeStorageZone(StorageZoneListHome[tabIndexStorageZone])"></i>
						</view>
					</view>
					<view v-show="StorageZoneListHome[tabIndexStorageZone].RotateStorageZone==1">
						<!-- 样式1(显示模具表格) -->
						<view v-if="homeStoragePosition[StorageZoneListHome[tabIndexStorageZone].StorageZoneId]==1"
							style="width: 100%;">
							<view class="mold-item-container" v-for="(item2,index2) in StorageUnitList"
								:key="index2+'su'">
								<view class="mold-item-head">
									<view class="mold-item-head-left" style="font-weight: bold;">
										<i :class="!item2.hidden?'scutum-shouqi scutumfont':'scutum-zhankai1 scutumfont'"
											style="font-size: 14px;padding:4px 4px;margin-right: 5px;line-height: 20px;font-weight: bold;"
											@click="changeShow(item2)"></i>
										<!-- 第{{index+1}}排 -->
										{{item2.StorageUnitName}}
									</view>
									<view class="mold-item-head-right">
										<text>{{getMoldNum1(item2)}}</text>
										<text style="margin: 0 4px;"> / </text>
										<text style="color: var(--color-blue)">{{item2.inMum}}</text>
										<i class="scutum-nine-squares-full scutumfont"
											style="font-size: 14px;margin-left: 10px;line-height: 20px;"></i>
									</view>
								</view>
								<view style="position: relative;width: 100%;margin-top: 10px;margin-bottom: 10px;"
									v-show="!item2.hidden">
									<scroll-view scroll-x="true" class="table-scroll-view">
										<view class="table-line"
											:style="{width:tableItemWidth*item2.StorageCol.length+'px'}"
											v-for="(itemRow,indexRow) in item2.StorageRow" :key="indexRow+'ir'">
											<view class="table-item" :style="{width:tableItemWidth+'px'}"
												v-for="(itemCol,indexCol) in item2.StorageCol" :key="indexCol+'ic'">
												<view class="table-item-name">
													{{CellNames[itemRow.StorageRowId+'-'+itemCol.StorageColId]}}
												</view>
												<view class="mold-name"
													v-for="(itemMold,indexMold) in filterMoldList(itemRow,itemCol,item2)">
													{{itemMold.MoldName}}
												</view>
											</view>
										</view>
									</scroll-view>
								</view>
							</view>

							<no-data v-show="StorageUnitList.length==0"></no-data>
							<!-- <view v-show="StorageUnitList.length==0" class="noList">{{$t('Message.List_NoData')}}</view> -->
						</view>
						<!-- 样式2 显示模具列表 -->
						<view v-else>
							<view class="mold-item-container" state="3010" v-for="(item2,index2) in MoldList"
								:key="index2" style="display: flex;justify-content: space-between;">
								<image mode="aspectFit" :src="getMoldImg(item2)"
									:style="{'height':50+'px','max-width':'45%','background-color':'#e5e5e5'}"></image>
								<view style="width:50%">
									<view class="equipemt-item-text" style="position: relative;">
										<view style="position: relative;width: 100%;text-align: center;display: flex;">
											<view
												style="width: 100%;text-align: left;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">
												{{item2.MoldName}}
											</view>
											<!-- <view style="width: 100%;text-align: right;padding: 0 1px;box-sizing: border-box;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">#aa</view> -->
										</view>
									</view>
									<view class="equipemt-item-text" style="position: relative;flex-wrap: wrap;">
										<view
											style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;">
											<view>寿命</view>
											<view>85.60% <i class="scutum-zengchang scutumfont jiantou1"></i> </view>
										</view>
										<view
											style="position: relative;width: 100%;text-align: center;display: flex;justify-content: space-between;">
											<view>健康度</view>
											<view>20000<i class="scutum-zengchang scutumfont jiantou2"></i></view>
										</view>
									</view>
								</view>
							</view>
							<no-data v-show="MoldList.length==0"></no-data>
							<!-- <view v-show="MoldList.length==0" class="noList">{{$t('Message.List_NoData')}}</view> -->
						</view>
					</view>
				</view>
			</scroll-view>

		</view>
		<!-- 管理工作中心-(用不到了) -->
		<screenPopupRight ref="screenPopupRight" :title="titlePopRight" class="page-list-container" @backTo="backTo"
			:topStatus="true">
			<!-- 区域 -->
			<view v-if="operation=='list'">
				<scroll-view class="content-container" scroll-y="true"
					:style="{height: scrollHeightPopRight+'px','margin-top':0}">
					<uni-swipe-action>
						<uni-swipe-action-item v-for="(item,index) in AreaList" :key="item.AreaId"
							class="swipe-item swipe-item-class"
							:style="{'margin-bottom':index==AreaList.length-1?0:'10px','padding':'0 !important'}">
							<view class="item-container">
								<view class="item-content" style="width: 100%;">
									<view class="item-text" style="line-height: 50px;font-size: 15px;width: 100%;">
										{{item.AreaName}}
									</view>
								</view>
							</view>
							<template v-slot:right>
								<view style="display: flex;">
									<view class="action-items" @click="toWorkCenter(item)"
										style="background-color: var(--color-yellow)">
										<view class="action-items-in">
											<view class="scutum-app scutumfont"></view>
											<view class="action-items-text">工作中心</view>
										</view>
									</view>
									<view class="action-items" @click="toEdit(item)"
										style="background-color: var(--color-blue)">
										<view class="action-items-in">
											<view class="scutum-bianji5 scutumfont"></view>
											<view class="action-items-text">编辑</view>
										</view>
									</view>
									<view class="action-items" @click="toDelete(item)"
										style="background-color: var(--color-red)">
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
				<uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="80px" label-align="right"
					class="form-container-has-btn" style="padding:0 10px;box-sizing: border-box;">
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
					<button @click="saveEdit" class="mybutton"
						style="margin:20px 31px 20px 110px">{{$t('Message.Operator_Submit')}}</button>
				</view>
			</view>
			<!-- 工作中心 -->
			<view v-if="operation=='list1'">
				<scroll-view class="content-container" scroll-y="true"
					:style="{height: scrollHeightPopRight+'px','margin-top':0}">
					<uni-swipe-action>
						<uni-swipe-action-item v-for="(item,index) in WorkCenterList" :key="item.WorkCenterId"
							class="swipe-item swipe-item-class"
							:style="{'margin-bottom':index==WorkCenterList.length-1?0:'10px','padding':'0 !important'}">
							<view class="item-container">
								<view class="item-content" style="width: 100%;">
									<view class="item-text" style="line-height: 50px;font-size: 15px;width: 100%;">
										{{item.WorkCenterName}}
									</view>
								</view>
							</view>
							<template v-slot:right>
								<view style="display: flex;">
									<view class="action-items" @click="toEdit1(item)"
										style="background-color: var(--color-blue)">
										<view class="action-items-in">
											<view class="scutum-bianji5 scutumfont"></view>
											<view class="action-items-text">编辑</view>
										</view>
									</view>
									<view class="action-items" @click="toDelete1(item)"
										style="background-color: var(--color-red)">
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
				<uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="106px" label-align="right"
					class="form-container-has-btn" style="padding:0 10px;box-sizing: border-box;">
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
					<button @click="saveEdit1" class="mybutton"
						style="margin:20px 31px 20px 136px">{{$t('Message.Operator_Submit')}}</button>
				</view>
			</view>
		</screenPopupRight>
		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>
		<uni-popup ref="popupDialog" type="dialog">
			<uni-popup-dialog ref="popupDialog" :title="title" :content="content"
				:cancelText="$t('Notice.Modal_CancelText')" :confirmText="$t('Notice.Modal_ConfirmText')"
				@confirm="handleDelete">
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
	let timerHome;
	export default {
		data() {
			return {
				showWeather: false,
				visibleWorkCenterList: [],
				CurrentState: "",
				WorkCenterImg: require("@/common/images/workCenter.png"),
				slideWidth: 0,
				slideLeft: 0,
				allWidth: 0,
				loadingMachineList: true,
				minEnergyWidth: 0,
				EnergyList: [

				],
				EnergyTabWidth: 0,
				EnergyItemWidth: 0,
				homePosition: 1,
				homeStoragePosition: {},
				trigger: false,
				loadingSubmit: false,
				AreaItem: {},
				scrollToTop1: 0,
				rotate1: false,
				title: "",
				content: "",
				AreaId: "",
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
				MoldList: [],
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
				WorkCenterListHomeTabWidth: 0,
				StorageZoneListHomeTabWidth: 0,
				StorageZoneListHome: [],
				HomeList: [],
				HomeEqList: [],
				statusEquipmentNumList: [],
				divClient: {},
				CellNames: {},
				tabIndexWorkcenter: 0,
				tabIndexStorageZone: 0,
				StorageUnitList: [],
				RotateWorkCenter: 1,
				screenWidth: 0,
				Weather: {}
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
			this.getArea(1)
			this.getWeather()
			if (uni.getStorageSync("homePosition")) {
				this.homePosition = uni.getStorageSync("homePosition")
			}
			if (uni.getStorageSync("homeStoragePosition")) {
				this.homeStoragePosition = uni.getStorageSync("homeStoragePosition")
			}
			uni.$on("refreshArea", (AreaId) => {
				this.getArea(2)
			})
			uni.$on("refreshCurrentSite", () => {
				this.getWeather()
			})
			//删除了区域，判断删除的是不是当前在查看的区域
			uni.$on("deleteArea", (AreaId) => {
				if (AreaId == this.AreaList[this.tabIndex].AreaId) {
					this.getArea(1)
				} else {
					this.getArea()
				}
			})
			//区域下面的存储区或生产区做了修改
			uni.$on("parentArea", (AreaId) => {
				if (AreaId == this.AreaList[this.tabIndex].AreaId) {
					this.getArea(2)
				}
			})
			uni.$on("refreshEquipment", () => {
				if (this.WorkCenterListHome.length > 0) {
					this.loadEquipmentData(this.WorkCenterListHome[this.tabIndexWorkcenter], this
						.tabIndexWorkcenter)
				}
			})
		},
		beforeDestroy() {
			this.clearGetStatus()
		},
		onUnload() {
			this.clearGetStatus()
		},
		methods: {
			getWindType() {
				if (this.Weather.WindDirectionDeg > 22.5 && this.Weather.WindDirectionDeg <= 67.5) {
					return '东北风'
				} else if (this.Weather.WindDirectionDeg > 67.5 && this.Weather.WindDirectionDeg <= 112.5) {
					return '东风'
				} else if (this.Weather.WindDirectionDeg > 112.5 && this.Weather.WindDirectionDeg <= 157.5) {
					return '东南风'
				} else if (this.Weather.WindDirectionDeg > 157.5 && this.Weather.WindDirectionDeg <= 202.5) {
					return '南风'
				} else if (this.Weather.WindDirectionDeg > 202.5 && this.Weather.WindDirectionDeg <= 247.5) {
					return '西南风'
				} else if (this.Weather.WindDirectionDeg > 247.5 && this.Weather.WindDirectionDeg <= 292.5) {
					return '西风'
				} else if (this.Weather.WindDirectionDeg > 292.5 && this.Weather.WindDirectionDeg <= 337.5) {
					return '西北风'
				} else {
					return '北风'
				}
			},
			getWeather() {
				if (uni.getStorageSync('defaultSiteId')) {
					this.$http.get("/api/FactoryModel/GetSiteById?id=" + uni.getStorageSync('defaultSiteId')).then(
						res1 => {
							if (this.$isApiSuccess(res1)) {
								let result1 = this.$getApiData(res1)
								let latitude = result1.Latitude
								let longitude = result1.Longitude
								if (latitude && longitude) {
									this.showWeather = true
									this.$http.get('/api/SystemMgmt/GetWeather?latitude=' + latitude + '&longitude=' +
										longitude).then(res => {
										if (this.$isApiSuccess(res)) {
											let result = this.$getApiData(res)
											this.Weather = result
										} else {
											this.type = "error";
											this.message = this.$errorMsg(this.$getApiBody(res))
											this.$refs.popup.open()
										}
									})
								} else {
									this.showWeather = false
								}
								this.setScrollHeightPopRight()
							} else {
								this.type = "error";
								this.message = this.$errorMsg(this.$getApiBody(res1))
								this.$refs.popup.open()
							}
						})
				}

			},
			scrollXEnergy(e) {
				let scrollLeft = e.detail.scrollLeft
				let num = e.detail.scrollLeft / e.detail.scrollWidth
				this.slideLeft = num * 100
			},
			getEnergyImg(item) {
				if (item.EnergyImage) {
					return this.$getPathByServerPath(item.EnergyImage)
				}
			},
			setEnergyTabWidth() {
				this.slideLeft = 0
				let doc = this
				doc.$nextTick(async function() { //tabWidth
					let num0 = (this.allWidth - 20 - 6) / 3
					this.EnergyItemWidth = num0 - 6
					this.EnergyTabWidth = num0 * this.EnergyList.length
					this.slideWidth = this.EnergyList.length > 0 ? (3 / this.EnergyList.length) * 100 : 0
					// let w = 0
					// const query = uni.createSelectorQuery();
					// // 选择所有具有指定类名的元素
					// await query.selectAll('.my-tab-item-energy').boundingClientRect(function(rects) {
					// 	// 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
					// 	rects.forEach(a => {
					// 		w = w + a.width+6
					// 	})
					// }).exec();
					// doc.EnergyTabWidth = w+6
				})


			},
			changePosition(item1) {
				if (this.homePosition == 1) {
					this.homePosition = -1
				} else {
					this.homePosition = 1
				}
				uni.setStorageSync("homePosition", this.homePosition)
			},
			changeStorageZone(item1) {
				if (this.homeStoragePosition[item1.StorageZoneId] == 1) {
					this.$set(this.homeStoragePosition, item1.StorageZoneId, -1)
				} else {
					this.$set(this.homeStoragePosition, item1.StorageZoneId, 1)
				}
				uni.setStorageSync("homeStoragePosition", this.homeStoragePosition)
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
				this.clickTab(this.AreaList[this.tabIndex], this.tabIndex)
				// this.getArea(1)
			},

			toEquipmentDetail(item) {
				// uni.navigateTo({
				// 	url: '/pages/equipment/equipmentDetail?id=' + item.EqMachineId + '&EquipmentName=' + item.EqMachineName + '&EquipmentCode=' + item.EqMachineCode + "&DigitalEntityTypeId=" + item.DigitalEntityTypeId + "&DigitalEntityId=" + item.DigitalEntityId+"&WorkUnitId="+item.WorkUnitId
				// });
				let url = '/pages/home/WorkCenterDetail?WorkCenterId=' + item.WorkCenterId + "&WorkCenterName=" + item
					.WorkCenterName

				uni.navigateTo({
					url: url
				});
			},

			getOee(itemOee) {
				let num = parseFloat((itemOee * 100).toFixed(2)) + "%"
				return num
			},
			getOutPut(num0) {
				let num = parseFloat(parseFloat(num0).toFixed(2))
				return num
			},
			getImg(item) {
				let WorkCenterImage;
				if (item.WorkCenterImage) {
					WorkCenterImage = this.$getPathByServerPath(item.WorkCenterImage)
				}
				return WorkCenterImage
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
					// 	FieldName: 'WorkCenterId',
					// 	FieldValues: [this.WorkCenterList[this.tabIndex].WorkCenterId],
					// 	Operator: 'Equals'
					// });
					return ////////////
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
			getStateNum(state) {
				let arr = this.WorkCenterListHome.filter(a => {
					return a.WorkCenterStatus == state
				})
				return arr.length
			},
			clearGetStatus() {
				if (timerStatus) {
					clearTimeout(timerStatus)
				}
				if (timerHome) {
					clearTimeout(timerHome)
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
			changeRotate2() {
				this.StorageZoneListHome[this.tabIndexStorageZone].RotateStorageZone = -this.StorageZoneListHome[this
					.tabIndexStorageZone].RotateStorageZone

				this.$forceUpdate()
			},
			// ---弹出tab管理的代码
			setScrollHeightPopRight() {
				uni.getSystemInfo({
					success: (res) => {
						this.allWidth = res.safeArea.width
						this.screenWidth = res.safeArea.width
						let height = res.safeArea.height
						let hh = 0 //列表的实际高度
						if (this.operation == "list" || this.operation == "add") {
							hh = 56 * this.AreaList.length - 10 //列表的实际高度
						}
						if (this.operation == "list1" || this.operation == "add1") {
							hh = 56 * this.WorkCenterList.length - 10 //列表的实际高度
						}
						this.scrollHeightPopRight = height - 110 <= hh ? height - 110 : hh > 0 ? hh : 0
						this.tableItemWidth = (res.safeArea.width - 70) / 4
						this.scrollHeightContent = this.showWeather ? height - 177 - 10 - 60 : height - 177 -
							10 - 60 + 70
					}
				});
				this.$nextTick(async function() { //tabWidth
					let w = 0
					const query = uni.createSelectorQuery();
					// 选择所有具有指定类名的元素
					await query.selectAll('.my-tab-item-area').boundingClientRect(function(rects) {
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
				if (this.AreaList.length == 0 && (item == "生产中心" || item == "仪表管理" || item == "存储区域")) {
					this.type = "warn";
					this.message = "请先添加区域"
					this.$refs.popup.open()
					return
				}
				if (item == "区域管理") {
					this.toPath1('/pages/masterData/area/index')
					// this.operation = 'list'
					// this.titlePopRight = "区域"
					// this.$refs.screenPopupRight.show()
					// this.setScrollHeightPopRight()
				} else if (item == "生产中心") {
					this.toPath1('/pages/equipmentInfo/index?AreaId=' + this.AreaList[this.tabIndex].AreaId +
						"&AreaName=" + this.AreaList[this.tabIndex].AreaName)
				} else if (item == "仪表管理") {
					this.toPath1('/pages/energy/meter/index')
				} else if (item == "存储区域") {
					this.toPath1('/pages/masterData/storages/storageZone?AreaId=' + this.AreaList[this.tabIndex].AreaId +
						"&AreaName=" + this.AreaList[this.tabIndex].AreaName)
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
					this.$http.get("/Api/FactoryModel/DeleteAreaById?id=" + this.actionItem.AreaId).then(res => {
						if (this.$isApiSuccess(res)) {
							if (this.actionItem.AreaId == this.AreaList[this.tabIndex].AreaId) { //删除的是当前点击的这一个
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
					this.$http.get("/api/FactoryModel/deleteWorkCenterById?id=" + this.actionItem.WorkCenterId).then(
						res => {
							if (this.$isApiSuccess(res)) {
								this.getWorkCenter(this.AreaItem.AreaId)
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
					AreaId: this.AreaItem.AreaId,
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
						url = '/api/FactoryModel/CreateWorkCenter'
					}
					if (doc.operation == "edit1") {
						url = '/api/FactoryModel/UpdateWorkCenter'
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
							this.getWorkCenter(this.AreaItem.AreaId)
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
					SiteId: uni.getStorageSync('defaultSiteId')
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
						url = '/api/FactoryModel/CreateArea'
					}
					if (doc.operation == "edit") {
						url = '/api/FactoryModel/updateArea'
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
							FieldName: 'SiteId',
							FieldValues: [uni.getStorageSync('defaultSiteId')],
							Operator: 'equals'
						}, {
							FieldName: 'HasWorkCenter',
							FieldValues: [true],
							Operator: 'Equals'
						}],
						SortConditions: [{
							FieldName: 'SortNo',
							Operator: 'ASC'
						}]
					}

					this.$http.post("/Api/FactoryModel/GetAreaList", JSON.stringify(sortFilter)).then(res => {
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
				this.getWorkCenter(item.AreaId)
			},
			getWorkCenter(AreaId) {
				return new Promise(resolve => {
					let sortFilter1 = {
						FilterConditions: [{
							FieldName: 'AreaId',
							FieldValues: [AreaId],
							Operator: 'equals'
						}]
					}
					this.$http.post("/Api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter1)).then(
						res => {
							uni.hideLoading()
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
				this.getWorkCenterHome(1)
				this.getStorageZoneHome()
				this.getStatus()
				this.getAreaEnergy()
			},
			getAreaEnergy() {
				return /////////
				let startTime = this.$moment().format("YYYY-MM-DD")
				let endTime = this.$moment().add(1, "days").format("YYYY-MM-DD")
				let url = "/api/EnergyMgmt/AreaEnergyConsumption?areaId=" + this.AreaList[this.tabIndex].AreaId +
					"&startTime=" + startTime + "&endTime=" + endTime
				this.$http.post(url).then(res => {
					if (this.$isApiSuccess(res)) {
						let result = this.$getApiData(res)
						if (result != null && result.EnergyConsumption) {
							this.EnergyList = result.EnergyConsumption
						} else {
							this.EnergyList = []
						}
						this.setEnergyTabWidth()
					} else {
						this.type = "error";
						this.message = this.$errorMsg(this.$getApiBody(res))
						this.$refs.popup.open()
					}
				})
				// EnergyList
			},
			changeWorkCenterState(state) {
				if (this.CurrentState == state) {
					this.CurrentState = ""
				} else {
					this.CurrentState = state
				}
				this.filterWorkCenterList()
			},
			filterWorkCenterList() {
				let arr = []
				if (this.CurrentState) {
					arr = this.WorkCenterListHome.filter(a => {
						return a.WorkCenterStatus == this.CurrentState
					})
				} else {
					arr = this.WorkCenterListHome
				}
				this.visibleWorkCenterList = arr
			},
			//工作中心
			getWorkCenterHome(n) {
				if (timerHome) {
					clearTimeout(timerHome)
				}
				timerHome = setTimeout(() => {
					this.getWorkCenterHome()
				}, 5000)

				return new Promise(resolve => {
					if (this.AreaList.length == 0) {
						return
					}
					const pages = getCurrentPages()
					const currentPage = pages[pages.length - 1]
					const pageName = currentPage.route
					if (pageName != "pages/index/tabPage") {
						resolve()
						return
					}
					let AreaId = this.AreaList[this.tabIndex].AreaId
					this.$http.post("/Api/FactoryModel/GetWorkCenterSummaryByAreaId?areaId=" + AreaId).then(
						res => {

							if (this.$isApiSuccess(res)) {
								let result = this.$getApiData(res)
								// console.log( this.$getApiData(res))
								// result[0].HasAlarm=true
								// result[1].HasFault=true
								// result[2].HasNotification=true
								this.WorkCenterListHome = result
								this.WorkCenterListHome.sort(function(a, b) {
									return a.WorkCenterName.toLowerCase().localeCompare(b
										.WorkCenterName.toLowerCase())
								})
								if (n == 1) {
									this.CurrentState = ""
									this.visibleWorkCenterList = result
								}
								// this.$nextTick(async function() { //tabWidth
								// 	let w = 0
								// 	const query = uni.createSelectorQuery();
								// 	// 选择所有具有指定类名的元素
								// 	await query.selectAll('.my-tab-item-workcenter')
								// 		.boundingClientRect(function(rects) {
								// 			// 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
								// 			rects.forEach(a => {
								// 				w = w + a.width
								// 			})
								// 		}).exec();
								// 	this.WorkCenterListHomeTabWidth = w
								// })

								this.WorkCenterListHome.forEach((item, index) => {
									this.$set(item, "tabIndex", 0)
									this.$set(item, "Ct", parseFloat((item.Ct).toFixed(2)))
									this.$set(item, "CalcQty", parseFloat((item.CalcQty).toFixed(
										2)))
									if (item.Oee > item.YesterdayOee) {
										this.$set(item, 'OeeTop', true)
									}
									this.$set(item, "Oee", parseFloat((item.Oee * 100)
										.toFixed(2)))
									this.$set(item, "YesterdayOee", parseFloat((item.YesterdayOee *
										100).toFixed(2)))
									//状态条
									// item.EqStatusConcat.push({
									// 	EqId: 1,
									// 	EqRunningStatus: 3020,
									// 	Id: 353,
									// 	PeriodBeginDt: "2026-03-24T17:40:00.007806",
									// 	PeriodEndDt: "2026-03-24T18:20:00.006938",
									// 	StatsDate: "2026-03-24",
									// })
									if (item.EqStatusConcat) {
										item.EqStatusConcat.forEach(r => {
											let todayStart = this.$moment().format(
												"YYYY-MM-DD 00:00:00")
											let StartDateTime = this.$moment(r.PeriodBeginDt)
												.format("YYYY-MM-DD HH:mm:ss")
											let EndDateTime = this.$moment(r.PeriodEndDt)
												.format("YYYY-MM-DD HH:mm:ss")
											let left = (this.$moment(StartDateTime).diff(
													todayStart, "seconds")) / (24 * 60 * 60) *
												100 +
												"%"
											let leftPercent = (this.$moment(StartDateTime)
												.diff(todayStart, "seconds")) / (24 * 60 *
												60)
											let width = (this.$moment(EndDateTime).diff(
													StartDateTime, "seconds")) / (24 * 60 *
													60) *
												100 + "%"
											let widthPercent = (this.$moment(EndDateTime).diff(
												StartDateTime, "seconds")) / (24 * 60 *
												60)

											this.$set(r, "leftPercent", leftPercent)
											this.$set(r, "widthPercent", widthPercent)
											this.$set(r, "left", left)
											this.$set(r, "width", width)
										})
									}
									this.$set(item, "runningRecords", item.EqStatusConcat) //状态条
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

			filterMoldList(itemRow, itemCol, item2) {

				let returnData = []
				let obj = item2.StorageCell.find(a => {
					return a.StorageRowIndex == itemRow.StorageRowIndex && a.StorageColIndex == itemCol
						.StorageColIndex
				})
				if (obj) {
					this.$set(this.CellNames, itemRow.StorageRowId + '-' + itemCol.StorageColId, obj.StorageCellName)
				}
				if (obj && this.MoldCurrentStockList.length > 0) {
					let arr = this.MoldCurrentStockList.filter(a => {
						return a.StorageCellId == obj.StorageCellId
					})
					returnData = arr
				}
				return returnData
			},
			getMoldNum1(item) {
				let StorageColCount = item.StorageColCount ? item.StorageColCount : 0
				let StorageRowCount = item.StorageRowCount ? item.StorageRowCount : 0
				let num = 0
				item.StorageCell.forEach(a => {
					let arr = this.MoldCurrentStockList.filter(b => {
						return b.StorageCellId == a.StorageCellId
					})
					if (arr.length > 0) {
						num = num + 1
					}
				})
				this.$set(item, "inMum", num)
				return StorageColCount * StorageRowCount
			},
			//模具存储区
			getStorageZoneHome() {
				if (!this.AreaList[this.tabIndex]) {
					return
				}
				let AreaId = this.AreaList[this.tabIndex].AreaId
				return new Promise(resolve => {
					let sortFilter1 = {
						FilterConditions: [{
							FieldName: 'AreaId',
							FieldValues: [AreaId],
							Operator: 'equals'
						}]
					}
					this.$http.post("/Api/FactoryModel/GetStorageZoneList", JSON.stringify(sortFilter1)).then(
						res => {
							if (this.$isApiSuccess(res)) {
								let result = (this.$getApiData(res) || {}).Collection
								this.StorageZoneListHome = result
								if (result.length > 0) {
									this.loadStorageUnit(result[0], 0)
								}
								this.StorageZoneListHome.forEach(item => {
									this.$set(item, "RotateStorageZone", 1)
								})
								this.$nextTick(async function() { //tabWidth
									let w = 0
									const query = uni.createSelectorQuery();
									// 选择所有具有指定类名的元素
									await query.selectAll('.my-tab-item-storagezone')
										.boundingClientRect(function(rects) {
											// 回调函数中，rects是一个数组，包含了所有匹配元素的布局信息
											rects.forEach(a => {
												w = w + a.width
											})
										}).exec();
									this.StorageZoneListHomeTabWidth = w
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
			getMoldCurrentStock(item) {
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
			loadStorageUnit(item, index) {
				this.tabIndexStorageZone = index
				// this.getMoldCurrentStock(item).then(res => {
				// 	let arr = this.MoldCurrentStockList.filter(a => {
				// 		return a.StorageZoneId == item.StorageZoneId
				// 	})
				// 	this.MoldList = arr
				// })
				// uni.showLoading({

				// })
				return new Promise(resolve => {
					let sortFilter1 = {
						FilterConditions: [{
							FieldName: 'StorageZoneId',
							FieldValues: [item.StorageZoneId],
							Operator: 'equals'
						}]
					}
					this.$http.post("/api/FactoryModel/getStorageUnitList", JSON.stringify(sortFilter1)).then(
						res => {
							uni.hideLoading()
							if (this.$isApiSuccess(res)) {
								let result = (this.$getApiData(res) || {}).Collection
								this.StorageUnitList = result
								this.$forceUpdate()
								resolve(result)
							} else {
								this.type = "error";
								this.message = this.$errorMsg(this.$getApiBody(res))
								this.$refs.popup.open()
							}
						}).catch(e => {
						uni.hideLoading()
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
					if (parseFloat(obj.MonitorParam.TodayOee) >= parseFloat(obj.MonitorParam.YesterdayOee)) {
						this.$set(obj.MonitorParam, 'OeeTop', true)
					}
					if (parseFloat(obj.MonitorParam.TodayOutput) >= parseFloat(obj.MonitorParam.YesterdayOutput)) {
						this.$set(obj.MonitorParam, 'OutputTop', true)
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
			// // 辅机图片
			// getImgAuxiliary(item) {
			// 	let EqImage;
			// 	if (item.EqImage && item.EqImage.length > 0) {
			// 		EqImage = this.$getPathByFile(item.EqImage[0])
			// 	} else if (item.EqTypeIcon) {
			// 		EqImage = this.pageUrl + item.EqTypeIcon
			// 	}
			// 	return EqImage
			// },
			changeRotate() {
				this.RotateWorkCenter = -this.RotateWorkCenter

			},
			loadEquipmentData(item, index) {
				this.tabIndexWorkcenter = index
				var doc = this;
				var sortFilter = {
					"sortConditions": [{
						"fieldName": "EqMachineCode",
						Operator: 'ASC'
					}],
				};
				var filters = [];
				uni.showLoading({

				})
				return new Promise(resolve => {
					filters.push({
						FieldName: 'WorkCenterId',
						FieldValues: [item.WorkCenterId],
						Operator: 'Equals'
					});
					return ////////////
					sortFilter.FilterConditions = filters;
					this.$http
						.post('/Api/workUnit/GetMachineListWithMonitor', JSON.stringify(
							sortFilter)) //'/Api/workUnit/GetMachineListWithDigital'
						.then(res => {
							uni.hideLoading()
							this.loadingMachineList = false
							if (this.$isApiSuccess(res)) {
								resolve((this.$getApiData(res) || {}).Collection)
								this.HomeEqList = (this.$getApiData(res) || {}).Collection
								this.HomeEqList.forEach(item1 => {
									this.getProduceRate(item1)
								})
							} else {
								this.type = "error";
								var _selft = this;
								this.message = this.$errorMsg(this.$getApiBody(res))
								_selft.$refs.popup.open()
							}
						})
						.catch(err => {
							uni.hideLoading()
						});
				})

			},
			//设备状态
			getEquipmentStatus(item) {

				return item.WorkCenterStatus
			},
			toPath1(path, item) {
				let url = item ? path + "?WorkCenterName=" + item.WorkCenterName + "&WorkCenterId=" + item.WorkCenterId :
					path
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
		position: relative;
		font-size: 18px;
		color: #000;
		line-height: 40px;
		font-weight: bold;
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
		position: relative;
		font-size: 13px;
		text-align: center;

		padding-top: 0px;
	}

	.state-item-current {
		font-weight: bold !important;
		font-size: 14px;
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
		padding: 8px 0;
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
		width: 4px;
		/* ///// */
		/* background-color: var(--color-blue); */
		border-radius: 1px;
	}

	.equipment-item[state="3010"]:before {
		background-color: var(--color-blue);
	}

	.equipment-item[state="3020"]:before {
		background-color: var(--color-status-green);
	}

	.equipment-item[state="3030"]:before {
		background-color: var(--color-red);
	}

	.equipment-item[state="3040"]:before {
		background-color: var(--color-gray);
	}

	.equipment-item[state="0"]:before {
		background-color: var(--color-orange);
	}

	.equipemt-item-text {
		overflow: hidden;
		width: 100%;
		display: flex;
		align-items: center;
		font-size: 13px;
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

	.mold-item-container[state="3010"]:before {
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

	.auxiliary-icon {
		position: absolute;
		width: 30px;
		height: 30px;
		right: 0;
		top: 0;
		background-color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.auxiliary-icon .scutumfont {
		font-size: 20px;
	}

	.auxiliary-num {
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
		box-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2), -1px 1px 2px rgba(0, 0, 0, 0.2);
	}

	.jiantou1 {
		/* //上升 */
		display: inline-block;
		color: var(--color-red);
		font-size: 14px;
		line-height: 16px;
		margin-left: 4px;
	}

	.jiantou2 {
		/* //下降 */
		display: inline-block;
		color: var(--color-status-green);
		font-size: 14px;
		line-height: 16px;
		transform: scaleY(-1);
		margin-left: 4px;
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
		background-color: var(--color-status-green);
	}

	.progress-in[state|="3030"],
	.line-value[state|="3030"] {
		background-color: red;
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

	.noList {
		margin: auto;
	}

	.energy-item-container-out {
		position: relative;
		width: calc(100% - 20px);
		padding: 6px 0;
		margin: auto;
		background-color: var(--back-gray);
		border-radius: var(--border-radius1);
		box-sizing: border-box;
	}

	.scrollX ::-webkit-scrollbar {
		display: none;
	}

	.energy-item-container {
		position: relative;
		height: 38px;
		display: flex;
		flex-wrap: no-wrap;
		justify-content: left;
		margin: auto;
		min-width: 100%;
		overflow: hidden;
		padding: 0 3px;
		box-sizing: border-box;
	}

	.energy-item {
		position: relative;
		box-sizing: border-box;
		background-color: #fff;
		display: flex;
		justify-content: center;
		align-items: center;
		/* padding: 0 10px; */
		margin: 0 3px;
		/* width:calc(33.3% - 6px); */
	}

	.energy-item::after {
		/* position: absolute;
	right: 0;
	top:3px;
	bottom:3px;
	content:"";
	width:1px;
	background-color: #e1e1e1; */
	}

	.energy-item:nth-last-of-type(1)::after {
		display: none;
	}

	.energy-name {
		font-size: 13px;
		text-align: center;
	}

	.energy-value {
		max-width: 100%;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font-size: 13px;
		text-align: center;
		white-space: nowrap;
	}

	.energy-image {
		position: relative;
		width: 20px;
		height: 20px;
		left: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 4px;
	}

	.energy-image-item {
		width: 20px;
		height: 20px;
	}

	.andon-icon1 {
		position: absolute;
		z-index: 1;
		font-size: 18px;
		right: -4px;
		top: -4px;
	}

	.andon-icon1-fault {
		color: var(--color-red);
	}

	.andon-icon1-alarm {
		color: var(--color-yellow);
	}

	.andon-icon1-notification {
		color: var(--color-blue);
	}

	.weather-container {
		position: relative;
		width: calc(100% - 20px);
		margin: 10px auto 0;
		background-color: var(--back-gray);
		border-radius: var(--border-radius1);
		padding: 10px 14px 10px 14px;
		box-sizing: border-box;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.weather-container-night {
		background: radial-gradient(circle at 20% 0,
				rgba(120, 155, 255, 0.3),
				transparent 55%),
			radial-gradient(circle at 80% 10%,
				rgba(255, 255, 255, 0.18),
				transparent 55%),
			linear-gradient(135deg, #141a33, #050814);
		box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45);
		border: 1px solid rgba(255, 255, 255, 0.06);
	}

	.weather-container-night .weather-item-title,
	.weather-container-night .weather-item-value,
	.weather-container-night .weather-description {
		color: #e6ecff;
	}

	.weather-container-night .weather-temp {
		color: #ffffff;
	}

	.weather-container-night .weather-item-value {
		opacity: 0.9;
	}

	.weather-container-night .weather-left-bottom {
		border-top: 1px solid rgba(255, 255, 255, 0.06);
		padding-top: 6px;
	}

	.weather-left {
		position: relative;
		width: 70%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		align-items: center;
	}

	.weather-right {
		position: relative;
		width: 30%;
	}

	.weather-item {
		position: relative;
		width: 100%;
		height: 100%;
		text-align: center;
		line-height: 20px;
	}

	.weather-item1 {
		position: relative;
		width: 100%;
		height: 100%;
		text-align: right;
	}

	.weather-item-title {
		font-size: 13px;
		color: #333;
	}

	.weather-item-value {
		font-size: 13px;
		color: #333;
		font-weight: bold;
	}

	.weather-left-top {
		position: relative;
		width: 100%;
		height: 100%;
	}

	.weather-temp {
		position: relative;
		font-size: 32px;
		height: 40px;
		/* margin-bottom: 10px; */
		font-weight: bold;
		text-align: center;
		display: flex;
		align-items: end;
		margin-left: 5px;
	}

	.weather-description {
		font-size: 13px;
		color: #333;
		padding: 4px 0;
		line-height: 16px;
	}

	.weather-left-bottom {
		position: relative;
		width: 100%;
		height: 100%;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.weather-image {
		position: relative;
		width: 100%;
	}
</style>