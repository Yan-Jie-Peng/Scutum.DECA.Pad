<template>
	<view class="container form-container form-container-has-btn"
		:style="{ paddingBottom: bottomPadding }">
		<uni-forms :modelValue="formData" ref="form" :rules="rules" label-width="100px" label-align="right">
			<view v-if="isFqc" style="display: flex;flex-wrap: wrap;">
				<uni-forms-item label="单据号">
					<uni-easyinput type="text" v-model="formData.InspOrderNo" disabled />
				</uni-forms-item>
				<uni-forms-item label="单据日期">
					<uni-easyinput type="text" v-model="formData.InspOrderDate" disabled />
				</uni-forms-item>
				<uni-forms-item label="选择订单">
					<uni-easyinput type="text" :modelValue="formData.MfgOrderNo || formData.ErpMfgOrderNo" disabled />
				</uni-forms-item>
				<uni-forms-item label="产品编码">
					<uni-easyinput type="text" v-model="formData.InventoryCode" disabled />
				</uni-forms-item>
				<uni-forms-item label="产品名称">
					<uni-easyinput type="text" v-model="formData.InventoryName" disabled />
				</uni-forms-item>
				<uni-forms-item label="批次">
					<uni-easyinput type="text" v-model="formData.BatchNo" disabled />
				</uni-forms-item>
				<uni-forms-item label="合格数量">
					<uni-easyinput v-if="fqcCanEditDefects" type="number" v-model="formData._qualifiedQty" />
					<uni-easyinput v-else type="text" :modelValue="formData.QualifiedQty" disabled />
				</uni-forms-item>
				<uni-forms-item label="不合格数量">
					<uni-easyinput v-if="fqcCanEditDefects" type="number" v-model="formData._unqualifiedQty" />
					<uni-easyinput v-else type="text" :modelValue="fqcUnqualifiedQty" disabled />
				</uni-forms-item>
				<template v-if="fqcCanEditDefects">
					<uni-forms-item required label="检验员">
						<uni-easyinput class="input-readonly input-readonly-suffix" type="text" suffixIcon="search"
							@iconClick="openFqcCreatedByPop" :modelValue="formData.CreatedByName" placeholder="请选择检验员"
							disabled />
					</uni-forms-item>
					<uni-forms-item required label="检验时间">
						<uni-datetime-picker type="datetime" v-model="formData.CreatedAt" placeholder="请选择检验时间" />
					</uni-forms-item>
				</template>
				<template v-else>
					<uni-forms-item v-for="field in detailPersonnelFlatFields" :key="field.key" :label="field.label">
						<uni-easyinput type="text" :modelValue="field.value" disabled />
					</uni-forms-item>
				</template>
				<uni-forms-item label="备注" style="width: 100%;">
					<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注"
						:disabled="!fqcCanEditDefects" />
				</uni-forms-item>
			</view>
			<view v-else style="display: flex;flex-wrap: wrap;">
				<!-- App 端 uni-forms-item 为 virtualHost，flex 下 v-if 插拔易复用错位；用外层 view + 稳定 key 隔离 -->
				<view class="form-field-col" key="hdr-insp-no">
					<uni-forms-item required label="质检单号" name="InspOrderNo">
						<uni-easyinput type="text" v-model="formData.InspOrderNo" placeholder="单据号" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" key="hdr-insp-date">
					<uni-forms-item required label="质检日期" name="InspOrderDate">
						<uni-datetime-picker type="date" v-model="formData.InspOrderDate" placeholder="请选择日期"
							:disabled="headerDisabled" />
					</uni-forms-item>
				</view>
				<view class="form-field-col" key="hdr-source">
					<uni-forms-item required :label="isFirstArticle ? '选择工单' : '生产订单'" name="SourceNo">
						<uni-easyinput :class="pageDisabled || from=='workOrderDetail' ? '' : 'input-readonly input-readonly-suffix'" type="text"
							suffixIcon="search" @iconClick="openMfgOrderPop" v-model="formData.SourceNo"
							:placeholder="isFirstArticle ? '工单号' : '请选择生产订单'" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="isFirstArticle && formData.MfgOrderNo" key="hdr-erp-mfg">
					<uni-forms-item label="ERP工单号">
						<uni-easyinput type="text" v-model="formData.MfgOrderNo" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="!isFirstArticle && formData.WorkOrderNo" key="hdr-work-order">
					<uni-forms-item label="工单号" name="WorkOrderNo">
						<uni-easyinput type="text" v-model="formData.WorkOrderNo" placeholder="工单号" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" key="hdr-inv-code">
					<uni-forms-item required label="产品编码" name="InventoryCode">
						<uni-easyinput type="text" v-model="formData.InventoryCode" placeholder="产品编码" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" key="hdr-inv-name">
					<uni-forms-item required label="产品名称" name="InventoryName">
						<uni-easyinput type="text" v-model="formData.InventoryName" placeholder="产品名称" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" key="hdr-inv-model">
					<uni-forms-item label="产品规格" name="InventoryModelNo">
						<uni-easyinput type="text" v-model="formData.InventoryModelNo" placeholder="产品规格" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" key="hdr-batch">
					<uni-forms-item :required="!isFirstArticle" :label="isFirstArticle ? '批次' : '产品批次'" name="BatchNo">
						<uni-easyinput type="text" v-model="formData.BatchNo" :placeholder="isFirstArticle ? '批次' : '请输入产品批次'"
							:disabled="headerDisabled" />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="isFirstArticle" key="hdr-machine-no">
					<uni-forms-item label="机台号">
						<uni-easyinput type="text" v-model="formData.MachineNo" placeholder="机台号"
							:disabled="headerDisabled" />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="isFirstArticle" key="hdr-technician">
					<uni-forms-item label="技术员">
						<uni-data-select v-model="formData.Technician" :localdata="TechnicianList"
							placeholder="请选择技术员" :disabled="headerDisabled" />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="isFirstArticle" key="hdr-work-order-qty">
					<uni-forms-item label="工单数量">
						<uni-easyinput type="number" :modelValue="formData.WorkOrderQty" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="isFirstArticle" key="hdr-sample-qty">
					<uni-forms-item label="样本数量">
						<uni-easyinput type="number" v-model="formData.Qty" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="from=='workOrderDetail'" key="hdr-insp-type-select">
					<uni-forms-item required label="质检类型" name="InspType">
						<uni-data-select placeholder="请选择质检类型" v-model="formData.InspType" :localdata="InspTypeList"
							:disabled="pageDisabled" @change="changeInspType" />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="isFirstArticle && from!='workOrderDetail'" key="hdr-insp-type-text">
					<uni-forms-item label="检验类型">
						<uni-easyinput type="text" :modelValue="inspTypeDisplayText" disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" key="hdr-sip">
					<uni-forms-item required label="质检规程" name="SipId">
						<uni-easyinput :class="pageDisabled ? '' : 'input-readonly input-readonly-suffix'" type="text"
							suffixIcon="search" @iconClick="openSipPop" :modelValue="sipDisplayName" placeholder="请选择质检规程"
							disabled />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="!isFirstArticle" key="hdr-qty">
					<uni-forms-item required label="检测数量" name="Qty">
						<uni-easyinput type="number" v-model="formData.Qty" placeholder="检测数量" :disabled="headerDisabled" />
					</uni-forms-item>
				</view>
				<view class="form-field-col" v-if="!isFirstArticle" key="hdr-qualified">
					<uni-forms-item required label="合格数量" name="QualifiedQty">
						<uni-easyinput type="number" v-model="formData.QualifiedQty" placeholder="合格数量"
							:disabled="headerDisabled" />
					</uni-forms-item>
				</view>
				<template v-if="isFirstArticle">
					<view class="form-field-col" v-for="field in detailPersonnelFlatFields" :key="'hdr-p-' + field.key">
						<uni-forms-item :label="field.label">
							<uni-easyinput type="text" :modelValue="field.value" disabled />
						</uni-forms-item>
					</view>
				</template>
				<view class="form-field-col form-field-col--full" key="hdr-memo">
					<uni-forms-item label="备注" name="Memo">
						<uni-easyinput type="textarea" v-model="formData.Memo" placeholder="请输入备注"
							:disabled="headerDisabled" />
					</uni-forms-item>
				</view>
				<view
					v-if="isPatrolMode && (canEditPatrolImages || (formData.InspOrderImage || []).length)"
					class="form-field-col form-field-col--full"
					key="hdr-images"
				>
					<uni-forms-item label="图片" name="InspOrderImage">
						<view class="insp-image-grid">
							<view
								v-for="(file, idx) in formData.InspOrderImage"
								:key="'img-' + idx + '-' + (file.ServerPath || file.url || idx)"
								class="insp-image-item"
							>
								<image
									class="insp-image-thumb"
									mode="aspectFill"
									:src="getInspImageUrl(file)"
									@tap="previewInspImage(idx)"
								></image>
								<view
									v-if="canEditPatrolImages"
									class="insp-image-del"
									@tap.stop="removeInspImage(idx)"
								>×</view>
							</view>
							<view
								v-if="canEditPatrolImages && inspImageRemain > 0"
								class="insp-image-add"
								@tap="chooseInspImages"
							>
								<text class="insp-image-add-icon">+</text>
								<text class="insp-image-add-text">上传</text>
							</view>
						</view>
					</uni-forms-item>
				</view>
			</view>
		</uni-forms>
		<view v-if="isFqc && (fqcCanEditDefects ? fqcUnqualifiedQty > 0 : fqcUnqualifiedQty > 0)" class="fqc-defect-section">
			<view class="section-title-row">
				<text class="section-title">不良原因及数量</text>
				<button v-if="fqcCanEditDefects" class="mini-btn" @click="addFqcDefectRow">添加</button>
			</view>
			<view v-for="(row, index) in fqcDefectRows" :key="'fd-' + index" class="fqc-defect-row">
				<view class="fqc-defect-main" @click.stop="onFqcDefectFieldClick(index)">
					<text>{{ getFqcDefectLabel(row.DefectId) || (fqcCanEditDefects ? '请选择不良原因' : '--') }}</text>
				</view>
				<uni-easyinput v-if="fqcCanEditDefects" class="fqc-defect-qty" type="number" v-model="row.Quantity"
					placeholder="数量" />
				<text v-else class="fqc-defect-qty-text">{{ row.Quantity }}</text>
				<text v-if="fqcCanEditDefects" class="fqc-defect-del" @click.stop="removeFqcDefectRow(index)">删除</text>
			</view>
		</view>
		<view v-if="showFqcResultSection" class="fqc-defect-section fqc-result-section">
			<view class="section-title-row">
				<text class="section-title">检测结果</text>
				<text class="fqc-result-value" :class="fqcJudgeResultClass">{{ fqcJudgeResultText }}</text>
			</view>
			<view v-if="fqcJudgeStampText" class="fqc-result-stamp" :class="fqcJudgeStampClass">
				<view class="fqc-stamp-ring">
					<view class="fqc-stamp-stars">
						<text class="fqc-stamp-star">★</text>
						<text class="fqc-stamp-star">★</text>
						<text class="fqc-stamp-star">★</text>
					</view>
					<view class="fqc-stamp-label">
						<text class="fqc-stamp-text">{{ fqcJudgeStampText }}</text>
					</view>
					<view class="fqc-stamp-stars">
						<text class="fqc-stamp-star">★</text>
						<text class="fqc-stamp-star">★</text>
						<text class="fqc-stamp-star">★</text>
					</view>
				</view>
			</view>
		</view>
		<view style="padding: 10px 20px 0 20px;" v-if="!isFqc">
			<!--  <view class="data-out">
        <view class="content-title">操作记录
          <i class="scutumfont scutum-a-2-shujushousuo icon-add" v-if="expandOR" @click="expandOR = false"></i>
          <i class="scutumfont scutum-a-2-shujudankai icon-add" v-else @click="expandOR = true"></i>
        </view>
        <view class="table-out" style="background:inherit;" v-show="expandOR">
          <view class="item-container" v-for="item,index in OperationRecordList" :key="index">
            <view style="display:flex;padding:0 10px;justify-content: space-between;align-items: center;line-height: 24px;">
              <view>{{moment1(item.OpDateTime)}}</view>
              <view>{{ item.InspOrderStatus==100 ? '创建' : item.InspOrderStatus==200 ? '启动' : item.InspOrderStatus==300 ? '提交' : item.InspOrderStatus==400 ? '评审' : item.InspOrderStatus==500 ? '关闭' : '-' }}质检单</view>
              <view>{{item.OpUserName}}</view>
            </view>
          </view>
          <view v-show="OperationRecordList.length==0" class="no-data-out">
            <no-data></no-data>
          </view>

        </view>
      </view> -->
			<!-- 检测项目 -->
			<view class="insp-section" v-if="formData.SipName">
				<view class="section-title">检测项目</view>
				<!-- 首件检：按 Web 矩阵规则（按样本组 + 值类型分列） -->
				<template v-if="isFirstArticle">
					<view class="section-content matrix-wrap" v-if="countGroups.length" @keydown.capture="onMatrixKeydown">
						<view v-for="group in countGroups" :key="group.key" class="matrix-count-box">
							<view v-for="(chunk, ci) in group.chunks" :key="group.key + '-chk-' + ci" class="matrix-type-chunk">
								<view class="matrix-header-wrap">
									<view class="matrix-split-row matrix-header-split">
										<view class="matrix-left-col">
											<template v-if="group.typeKey === 'numeric'">
												<view class="meta-label-col">
													<view class="meta-label">项目</view>
													<view class="meta-label">标准值</view>
													<view class="meta-label">LSL</view>
													<view class="meta-label">USL</view>
													<view class="meta-label">单位</view>
													<view class="meta-label">测量设备</view>
												</view>
											</template>
											<view v-else class="sn-spacer"></view>
										</view>
										<scroll-view scroll-x class="matrix-h-scroll matrix-h-scroll-head"
											:scroll-left="matrixScrollDriver === 'body' ? (matrixFollowLeft[matrixScrollKey(group, ci)] || 0) : undefined"
											:show-scrollbar="false"
											:scroll-with-animation="false"
											@touchstart="onMatrixScrollTouchStart('head')"
											@scroll="onMatrixScroll($event, matrixScrollKey(group, ci), 'head')">
											<view class="col-grid" :class="{ 'col-grid-string': group.typeKey === 'string' }"
												:style="chunkGridStyle(group.typeKey, chunk.columns.length)">
												<template v-if="group.typeKey === 'numeric'">
													<view class="col-header" v-for="col in chunk.columns"
														:key="'h-' + col.SipInspItemId">
														<view class="meta-val meta-val-name">
															{{ col.InspItemName || col._InspItemName || '-' }}
															<text v-if="!isRiskItem(col)" class="optional-insp-tag">（非必检）</text>
														</view>
														<view class="meta-val">{{ displayLimit(col.NominalValue) }}</view>
														<view class="meta-val">{{ displayLimit(col.LslValue) }}</view>
														<view class="meta-val">{{ displayLimit(col.UslValue) }}</view>
														<view class="meta-val">{{ col.UnitSymbol || '-' }}</view>
														<view class="meta-val">{{ col.MeasurementDevice || '-' }}</view>
													</view>
												</template>
												<template v-else>
													<view class="col-header" v-for="col in chunk.columns"
														:key="'h-' + col.SipInspItemId">
														<view class="item-name">
															{{ col.InspItemName || col._InspItemName }}
															<text v-if="!isRiskItem(col)" class="optional-insp-tag">（非必检）</text>
														</view>
													</view>
												</template>
											</view>
										</scroll-view>
									</view>
									<view class="section-divider"></view>
								</view>
								<view class="matrix-split-row matrix-body-split">
									<!-- 序号在横滑外：避免 sticky 闪错位；表体按列排 DOM，回车默认向下 -->
									<view class="matrix-left-col matrix-sn-col-fixed">
										<view class="sn-badge matrix-row-slot" v-for="sn in group.sns"
											:key="'sn-' + group.key + '-' + ci + '-' + sn">{{ sn }}</view>
									</view>
									<scroll-view scroll-x class="matrix-h-scroll matrix-h-scroll-body"
										:scroll-left="matrixScrollDriver === 'head' ? (matrixFollowLeft[matrixScrollKey(group, ci)] || 0) : undefined"
										show-scrollbar="true"
										:scroll-with-animation="false"
										@touchstart="onMatrixScrollTouchStart('body')"
										@scroll="onMatrixScroll($event, matrixScrollKey(group, ci), 'body')">
										<view class="matrix-body-scroll-inner matrix-col-stacks"
											:class="{ 'col-grid-string': group.typeKey === 'string' }"
											:style="bodyStacksStyle(group.typeKey, chunk.columns.length)">
											<view class="col-stack" v-for="col in chunk.columns"
												:key="'stack-' + col.SipInspItemId"
												:style="colStackStyle(group.typeKey)">
												<view class="col-cell matrix-row-slot" v-for="sn in group.sns"
													:key="'c-' + col.SipInspItemId + '-' + sn"
													:data-matrix-cell="col.SipInspItemId + '-' + sn">
													<template v-if="cellOf(col.SipInspItemId, sn)">
														<!-- 原生 input：卡尺发中文「。」，uni-easyinput/IME 易吞掉；这里直接转成英文点 -->
														<input v-if="group.typeKey === 'numeric'" class="cell-input cell-input-native"
															:class="{ 'cell-input-out-range': isNumericOutOfRange(cellOf(col.SipInspItemId, sn), col) }"
															type="text"
															lang="en"
															:value="matrixNumericInputValue(col.SipInspItemId, sn)"
															:disabled="detailDisabled"
															placeholder="值"
															confirm-type="done"
															:confirm-hold="true"
															:cursor-spacing="120"
															:focus="matrixFocusKey === (col.SipInspItemId + '-' + sn)"
															@focus="onMatrixCellFocus(col.SipInspItemId, sn, 'numeric')"
															@input="onMatrixNumericNativeInput(col.SipInspItemId, sn, col, $event)"
															@blur="onNumericChange(cellOf(col.SipInspItemId, sn), col)"
															@confirm="onMatrixCellConfirm(col.SipInspItemId, sn)"
															@keydown="onMatrixInputKeydown($event, col.SipInspItemId, sn)" />
														<view v-else-if="group.typeKey === 'boolean'" class="matrix-result-btns bool-group"
															:class="{ 'is-picked': isResultPicked(cellOf(col.SipInspItemId, sn)) }">
															<text class="matrix-ng"
																:class="cellOf(col.SipInspItemId, sn).InspResult == -1 ? 'active' : ''"
																@tap="toggleMatrixResult(cellOf(col.SipInspItemId, sn), -1)">NG</text>
															<text class="matrix-ok"
																:class="cellOf(col.SipInspItemId, sn).InspResult == 1 ? 'active' : ''"
																@tap="toggleMatrixResult(cellOf(col.SipInspItemId, sn), 1)">OK</text>
														</view>
														<view v-else class="string-cell">
															<uni-easyinput class="cell-input" type="text"
																v-model="cellOf(col.SipInspItemId, sn).InspItemValue"
																:disabled="detailDisabled" placeholder="值"
																confirmType="done"
																:confirmHold="true"
																:cursorSpacing="120"
																:focus="matrixFocusKey === (col.SipInspItemId + '-' + sn)"
																@focus="onMatrixCellFocus(col.SipInspItemId, sn)"
																@confirm="onMatrixCellConfirm(col.SipInspItemId, sn)"
																@keydown="onMatrixInputKeydown($event, col.SipInspItemId, sn)" />
															<view class="matrix-result-btns string-result">
																<text class="matrix-ok"
																	:class="cellOf(col.SipInspItemId, sn).InspResult == 1 ? 'active' : ''"
																	@tap="toggleMatrixResult(cellOf(col.SipInspItemId, sn), 1)">合格</text>
																<text class="matrix-ng"
																	:class="cellOf(col.SipInspItemId, sn).InspResult == -1 ? 'active' : ''"
																	@tap="toggleMatrixResult(cellOf(col.SipInspItemId, sn), -1)">不合格</text>
															</view>
														</view>
													</template>
												</view>
											</view>
										</view>
									</scroll-view>
								</view>
							</view>
						</view>
					</view>
					<view v-else class="no-data-out">
						<no-data></no-data>
					</view>
				</template>
				<view class="section-content" v-else-if="inspectionItems.length > 0">
					<view v-for="(item, idx) in inspectionItems" :key="'item-' + idx" class="insp-card">
						<view class="insp-card-header">
							<view class="header-top" style="min-width: 90px;margin-right: 10px;">
								<text class="insp-card-title">{{ item._InspItemName || item.InspItemName }}</text>
							</view>
							<view class="target-row" style="min-width: calc(100% - 350px);margin-right: 10px;">
								<view class="target-cell">
									<text class="target-key">目标:</text>
									<text
										class="target-val">{{ item._ValueType==1000&& item._NominalValue==1?'合格':(item._NominalValue != null ? item._NominalValue : (item.NominalValue != null ? item.NominalValue : '--')) }}</text>
								</view>
								<view class="target-cell">
									<text class="target-key">下限LSL:</text>
									<text class="target-val">{{ item._LslValue != null ? item._LslValue : (item.LslValue != null ? item.LslValue : '--') }}</text>
								</view>
								<view class="target-cell">
									<text class="target-key">上限USL:</text>
									<text class="target-val">{{ item._UslValue != null ? item._UslValue : (item.UslValue != null ? item.UslValue : '--') }}</text>
								</view>
							</view>
							<view class="value-result-row" style="min-width: 230px;">
								<view style="display: flex;align-items: center;flex: 1;position:relative;width: 142px;">
									<view class="value-label">检测值</view>
									<view style="width:calc(100% - 50px);position: relative;">
										<switch style="padding-top: 0;" :disabled="detailDisabled"
											:checked="item.InspItemValue==1 || item.InspItemValue=='1' || item.InspItemValue=='OK'"
											@change="(e)=>{item.InspItemValue=e.target.value?'OK':'NG'; changeInspItemValue(item)}"
											v-if="item._ValueType==1000 || item._ValueType=='1000' || item.ValueType==1000" />
										<uni-easyinput class="value-input" type="number" v-model="item.InspItemValue"
											:class="{ 'value-input-out-range': isInspItemOutOfRange(item) }"
											placeholder="请输入检测值" :disabled="detailDisabled" v-else-if="item._ValueType==2000 || item._ValueType=='2000' || item.ValueType==2000"
											confirmType="next"
											:focus="inspItemFocusIndex === idx"
											@change="changeInspItemValue(item)"
											@confirm="onInspItemConfirm(idx)" />
										<uni-easyinput class="value-input" type="text" v-model="item.InspItemValue"
											placeholder="请输入检测值" :disabled="detailDisabled" v-else
											confirmType="next"
											:focus="inspItemFocusIndex === idx"
											@confirm="onInspItemConfirm(idx)" />
									</view>	
									
								</view>
								<radio-group class="result-radio-row"
									:key="'insp-result-' + idx + '-' + item.InspResult" :value="String(item.InspResult)"
									@change="() => {}">
									<label class="result-radio-label unqualified"
										:class="item.InspResult == -1 ? 'active' : ''"
										@tap="toggleResult(item, idx, -1)">
										<radio value="-1" :checked="item.InspResult == -1" :disabled="detailDisabled" />
										NG
									</label>
									<label class="result-radio-label qualified"
										:class="item.InspResult == 1 ? 'active' : ''" @tap="toggleResult(item, idx, 1)">
										<radio value="1" :checked="item.InspResult == 1" :disabled="detailDisabled" />
										OK
									</label>
								</radio-group>
							</view>
						</view>
					</view>
				</view>

				<view v-show="!isFirstArticle && !inspectionItems.length" class="no-data-out">
					<no-data></no-data>
				</view>
			</view>
		</view>

		<view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)" v-show="showInspectActions">
			<view class="do-action-btn" style="background-color: var(--color-status-green);"
				:disabled="DisabledBtn(permEdit)?1:''" @click="saveInspectDetails">保存</view>
			<view class="do-action-btn" style="background-color: var(--color-status-orange);"
				:disabled="DisabledBtn(permJudge)?1:''" @click="enterJudgeMode">判定</view>
			<view v-if="canDelete" class="do-action-btn" style="background-color: var(--color-status-red);"
				@click="deleteOrder">删除</view>
		</view>
		<view class="judge-footer" style="padding-bottom: env(safe-area-inset-bottom)" v-show="isJudgeMode">
			<view class="judge-footer-inner">
				<view class="judge-result-group">
					<text class="judge-result-label">判定结果</text>
					<uni-data-select v-if="isJudgeMode" ref="judgeResultSelect" class="judge-result-select"
						v-model="judgeResult" :localdata="judgeResultOptions" placeholder="请选择" :clear="false"
						placement="top" />
				</view>
				<view class="judge-action-group">
					<button class="mybutton judge-confirm-btn" :loading="judgeLoading" @click="submitJudge">确定</button>
					<button class="mybutton judge-cancel-btn" @click="cancelJudgeMode">取消</button>
				</view>
			</view>
		</view>
		<view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)" v-show="showJudgedActions">
			<view class="do-action-btn" style="background-color: var(--color-status-orange);"
				:disabled="DisabledBtn(permUnJudge)?1:''" @click="doAction('unjudge')">取消<br>判定</view>
			<view class="do-action-btn" style="background-color: var(--color-status-green);"
				:disabled="DisabledBtn(permAudit)?1:''" @click="doAction('check')">审核</view>
			<view v-if="canDelete" class="do-action-btn" style="background-color: var(--color-status-red);"
				@click="deleteOrder">删除</view>
		</view>
		<view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)" v-show="showReviewedActions">
			<view class="do-action-btn" style="background-color: var(--color-status-orange);"
				:disabled="DisabledBtn(permUnAudit)?1:''" @click="doAction('uncheck')">撤审</view>
		</view>
		<view class="do-action-container" style="padding-bottom: env(safe-area-inset-bottom)" v-show="showDeleteOnly">
			<view class="do-action-btn" style="background-color: var(--color-status-red);"
				@click="deleteOrder">删除</view>
		</view>
		<view class="button-out" style="padding-bottom: env(safe-area-inset-bottom)">
			<button @click="saveEdit" class="mybutton"
				v-show="showLegacySubmit">{{ $t('Message.Operator_Submit') }}</button>
		</view>

		<!-- 键盘占位：空白在键盘下方，页面可继续上滚，避免最底格被挡住 -->
		<view class="keyboard-spacer" :style="{ height: (matrixKeyboardHeight || 0) + 'px' }"></view>

		<uni-popup ref="popup" type="message">
			<uni-popup-message :type="type" :message="message"></uni-popup-message>
		</uni-popup>

		<mfg-order-pop :showValue2.sync="showMfgOrderPop" @chooseData="onMfgOrderChoose"
			:choosedDataList="choosedMfgOrderList" :IsSingle="true"
			:filterList="isFqc ? fqcMfgOrderFilterList : []"></mfg-order-pop>
		<sip-pop :showValue2.sync="showSipPop" @chooseData="onSipChoose" :choosedDataList="choosedSipList"
			:InventoryId="formData.InventoryId" :InspType="formData.InspType"
			:SipType="controlPlanStage"></sip-pop>
		<user-pop :showValue2.sync="showFqcCreatedByPop" @chooseUser="onFqcCreatedByChoose"
			:choosedUserList="choosedFqcCreatedByList" :IsSingle="true" :zIndex="120"></user-pop>
		<view v-if="showFqcDefectPicker" class="defect-picker-mask" @click.stop="closeFqcDefectPicker" @touchmove.prevent>
			<view class="defect-picker-panel" @click.stop>
				<view class="defect-picker-title">选择不良原因</view>
				<view class="handle-container defect-picker-handle" style="margin-top:0">
					<view class="input-container" style="width:calc(100% - 30px)">
						<input type="text" class="input1" style="left: 10px;" placeholder="请输入不良原因"
							v-model="fqcDefectSearchKeyword" confirm-type="search" />
					</view>
					<i class="scutum-chaxuntiaojiankuang scutumfont icon2"></i>
				</view>
				<scroll-view scroll-y class="defect-picker-list">
					<view v-for="d in filteredFqcDefectList" :key="d.DefectId"
						:class="['defect-picker-item', isFqcDefectPicked(d) ? 'is-active' : '']"
						@click="pickFqcDefect(d)">
						{{ formatDefectOption(d) }}
					</view>
					<view v-if="!filteredFqcDefectList.length" class="defect-picker-empty">暂无数据</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
import moment from '@/common/js/moment.js'
import MfgOrderPop from '@/components/MfgOrderPop.vue';
import SipPop from '@/components/SipPop.vue';
import UserPop from '@/components/userPop.vue';
import { uploadAttachment, resolveFileExtension } from '@/common/js/qaQuestionApi.js';
import { getTechnicianOptions } from '@/common/js/dictionary.js';
import {
  getQualityTypeLabel,
  defaultBatchNo,
  formatSipDisplayName,
  STAGE_FQC,
  formatDefectOption,
  buildFqcDefectPayload,
  validateFqcQtyAndDefects,
  resolveInspOrderResultValue,
  buildResultTextMap,
  getFqcResultText,
  getFqcResultStampText,
  getFqcResultStampClass,
  isQualifiedResult,
  isIpqcWorkOrderType,
  isPatrolType,
  ORDER_TYPE_INSP,
  ORDER_TYPE_FQC_INSP
} from '@/common/js/qualityLabels.js';

const STAGE_IPQC = 2000;
const VALUE_BOOLEAN = 1000;
const VALUE_NUMERIC = 2000;
const MATRIX_COL_WIDTH = 88;
const MATRIX_STRING_COL_WIDTH = 280;
const MAX_INSP_IMAGES = 9;

export default {
  components: {
    MfgOrderPop,
    SipPop,
    UserPop
  },
  data() {
    return {
      loadingSubmit: false,
      pageDisabled: false,
      pageMode: '',
      isFirstArticle: false,
      isFqc: false,
      isJudgeMode: false,
      judgeResult: null,
      judgeLoading: false,
      InspOrderResultList: [],
      /** 技术员下拉（本区域 *_Technician 字典分类下的人名：value=DictionaryCode，text=字典名称） */
      TechnicianList: [],
      /** 本单所属区域（AreaCode/AreaName 用于定位技术员字典分类） */
      areaCode: '',
      areaName: '',
      snapshotDetails: '',
      type: '',
      message: '',
      showMfgOrderPop: false,
      showSipPop: false,
      showFqcCreatedByPop: false,
      choosedMfgOrderList: [],
      fqcMfgOrderFilterList: [{ FieldName: 'MfgOrderStatus', FieldValues: [400], Operator: 'DoesNotEqual' }],
      choosedSipList: [],
      choosedFqcCreatedByList: [],
      sipMeta: null,
      fqcDefectRows: [],
      fqcDefectList: [],
      fqcSnapshot: '',
      showFqcDefectPicker: false,
      fqcDefectPickIndex: -1,
      fqcDefectSearchKeyword: '',
      matrixFollowLeft: {},
      matrixScrollDriver: 'body',
      matrixFocusKey: '',
      matrixKeyboardHeight: 0,
      /** 卡尺增强：true=点选清空+卡尺先清后填；false=旧逻辑（仅「。」转换等） */
      matrixCaliperEnabled: true,
      inspItemFocusIndex: -1,
      controlPlanStage: STAGE_IPQC,
      formData: {
        InspOrderNo: '',
        InspOrderDate: '',
        SourceId: '',
        SourceNo: '',
        SourceType: 'MfgOrder',
        WorkOrderNo: '',
        WorkOrderId: null,
        WorkOrderQty: '',
        MachineNo: '',
        Technician: '',
        InventoryCode: '',
        InventoryName: '',
        InventoryModelNo: '',
        InventoryId: null,
        InspType: '',
        BatchNo: '',
        SipId: null,
        SipName: '',
        Qty: '',
        QualifiedQty: '',
        Memo: '',
        ControlPlanStage: STAGE_IPQC,
        InspOrderDetail: [],
        InspOrderImage: [],
        MfgOrderNo: '',
        GeneratedByName: '',
        GeneratedAt: '',
        CreatedByName: '',
        CreatedAt: '',
        JudgedByName: '',
        JudgedAt: '',
        ReviewedByName: '',
        ReviewedAt: ''
      },
      inspImageUploading: false,
      rules: {
        InspOrderNo: {
          rules: [{
            required: true,
            errorMessage: '请输入单据号'
          }]
        },
        InspOrderDate: {
          rules: [{
            required: true,
            errorMessage: '请选择质检日期'
          }]
        },
        SourceNo: {
          rules: [{
            required: true,
            errorMessage: '请选择生产订单'
          }]
        },
        InventoryName: {
          rules: [{
            required: true,
            errorMessage: '请选择产品名称'
          }]
        },
        BatchNo: {
          rules: [{
            required: true,
            errorMessage: '请输入产品批次'
          }]
        },
        Qty: {
          rules: [{
            required: true,
            errorMessage: '请输入检测数量'
          }]
        },
        QualifiedQty: {
          rules: [{
            required: true,
            errorMessage: '请输入合格数量'
          }]
        },
        SipId: {
          rules: [{
            required: true,
            errorMessage: '请选择质检规程'
          }]
        }
      },
      InspTypeList: [],
      InspOrderId: null,
      operation: '添加',
      from: '',
      AreaId: ''
    };
  },
  computed: {
    inspectionItems() {
      return this.formData.InspOrderDetail || [];
    },
    showSourceField() {
      return Number(this.controlPlanStage) === STAGE_IPQC || Number(this.controlPlanStage) === 3000;
    },
    headerDisabled() {
      return this.pageDisabled || this.isJudgeMode || this.pageMode === 'view-judged' || this.pageMode === 'view-reviewed';
    },
    detailDisabled() {
      return this.headerDisabled || this.pageMode !== 'inspect';
    },
    showInspectActions() {
      return this.pageMode === 'inspect' && !this.isJudgeMode;
    },
    showJudgedActions() {
      return this.pageMode === 'view-judged';
    },
    showReviewedActions() {
      return this.pageMode === 'view-reviewed';
    },
    showLegacySubmit() {
      return !this.isFirstArticle && !this.isFqc && !this.pageDisabled && this.pageMode !== 'inspect';
    },
    permEdit() {
      if (this.isFqc) return 'QCM.FQCOrder.Edit';
      return this.isFirstArticle ? 'QCM.IPQCOrder.Edit' : 'QCM.InspOrder.Edit';
    },
    permAudit() {
      if (this.isFqc) return 'QCM.FQCOrder.Audit';
      return this.isFirstArticle ? 'QCM.IPQCOrder.Audit' : 'QCM.InspOrder.Audit';
    },
    permUnAudit() {
      if (this.isFqc) return 'QCM.FQCOrder.UnAudit';
      return this.isFirstArticle ? 'QCM.IPQCOrder.UnAudit' : 'QCM.InspOrder.UnAudit';
    },
    permJudge() {
      if (this.isFqc) return 'QCM.FQCOrder.Judge';
      return this.isFirstArticle ? 'QCM.IPQCOrder.Judge' : 'QCM.InspOrder.Judge';
    },
    permUnJudge() {
      if (this.isFqc) return 'QCM.FQCOrder.UnJudge';
      return this.isFirstArticle ? 'QCM.IPQCOrder.UnJudge' : 'QCM.InspOrder.UnJudge';
    },
    permDelete() {
      if (this.isFqc) return 'QCM.FQCOrder.Delete';
      return this.isFirstArticle ? 'QCM.IPQCOrder.Delete' : 'QCM.InspOrder.Delete';
    },
    canDelete() {
      if (!this.InspOrderId) return false;
      const status = Number(this.formData.InspOrderStatus);
      if (status !== 0 && status !== 100) return false;
      return !this.DisabledBtn(this.permDelete);
    },
    showDeleteOnly() {
      return this.canDelete && !this.isJudgeMode && !this.showInspectActions && !this.showJudgedActions && !this.showReviewedActions;
    },
    bottomPadding() {
      if (this.showFqcResultSection) {
        return 'calc(160px + env(safe-area-inset-bottom))';
      }
      if (this.showInspectActions || this.showJudgedActions || this.showReviewedActions || this.showDeleteOnly) {
        return 'calc(100px + env(safe-area-inset-bottom))';
      }
      if (this.isJudgeMode) return 'calc(120px + env(safe-area-inset-bottom))';
      if (!this.isFirstArticle && !this.isFqc && !this.pageDisabled) return 'calc(80px + env(safe-area-inset-bottom))';
      return 'calc(env(safe-area-inset-bottom))';
    },
    fqcUnqualifiedQty() {
      return Number(this.formData._unqualifiedQty) || 0;
    },
    fqcCanEditDefects() {
      return this.pageMode === 'inspect' && !this.isJudgeMode && !this.pageDisabled;
    },
    filteredFqcDefectList() {
      const kw = String(this.fqcDefectSearchKeyword || '').trim().toLowerCase();
      const list = this.fqcDefectList || [];
      if (!kw) return list;
      return list.filter((d) => {
        const text = formatDefectOption(d).toLowerCase();
        const name = String(d.DefectName || '').toLowerCase();
        const cls = String(d.DefectClass || '').toLowerCase();
        return text.indexOf(kw) > -1 || name.indexOf(kw) > -1 || cls.indexOf(kw) > -1;
      });
    },
    judgeResultOptions() {
      let list = (this.InspOrderResultList || []).filter((x) => Number(x.RawValue) !== 0);
      if (this.isFirstArticle) {
        list = list.filter((x) => x.DisplayName === '合格' || x.DisplayName === '不合格');
      }
      return list.map((x) => ({ value: Number(x.RawValue), text: x.DisplayName }));
    },
    resultTextMap() {
      return buildResultTextMap(this.InspOrderResultList);
    },
    showFqcResultSection() {
      if (!this.isFqc) return false;
      const status = Number(this.formData.InspOrderStatus);
      return status === 110 || status === 200;
    },
    fqcJudgeResultText() {
      return getFqcResultText(this.formData, this.resultTextMap);
    },
    fqcJudgeResultClass() {
      const text = this.fqcJudgeResultText;
      if (!text || text === '-') return '';
      return isQualifiedResult(this.formData, this.resultTextMap) ? 'fqc-result-ok' : 'fqc-result-ng';
    },
    fqcJudgeStampText() {
      return getFqcResultStampText(this.formData, this.resultTextMap);
    },
    fqcJudgeStampClass() {
      return getFqcResultStampClass(this.formData, this.resultTextMap);
    },
    isPatrolMode() {
      return isPatrolType(this.formData.InspType);
    },
    canEditPatrolImages() {
      return this.isPatrolMode && !this.detailDisabled;
    },
    inspImageRemain() {
      return Math.max(0, MAX_INSP_IMAGES - (this.formData.InspOrderImage || []).length);
    },
    inspTypeDisplayText() {
      const t = this.formData.InspType;
      const hit = (this.InspTypeList || []).find((a) => a.value == t);
      return (hit && hit.text) || '';
    },
    sipDisplayName() {
      if (!this.formData.SipId && !this.formData.SipName) return '';
      const sip = this.sipMeta || {
        SipName: this.formData.SipName,
        Version: this.formData.SipVersion || this.formData.Version
      };
      return formatSipDisplayName(this.inspTypeDisplayText, sip) || this.formData.SipName || '';
    },
    countGroups() {
      if (!this.isFirstArticle) return [];
      const details = this.formData.InspOrderDetail || [];
      if (!details.length) return [];
      const byItem = {};
      details.forEach((d) => {
        const id = d.SipInspItemId;
        if (!byItem[id]) {
          byItem[id] = {
            SipInspItemId: id,
            InspItemName: d.InspItemName || d._InspItemName || '',
            ValueType: d.ValueType != null ? d.ValueType : d._ValueType,
            ValuePrecision: d._ValuePrecision || d.ValuePrecision || 0,
            NominalValue: d._NominalValue != null ? d._NominalValue : d.NominalValue,
            LslValue: d._LslValue != null ? d._LslValue : d.LslValue,
            UslValue: d._UslValue != null ? d._UslValue : d.UslValue,
            UnitSymbol: d._UnitSymbol || d.UnitSymbol || '',
            MeasurementDevice: d._MeasurementDevice || d.MeasurementDevice || '',
            InspItemSn: d.InspItemSn != null ? d.InspItemSn : (d._InspItemSn || 0),
            IsKey: d.IsKey != null ? d.IsKey : d._IsKey,
            _IsKey: d._IsKey != null ? d._IsKey : d.IsKey,
            rows: []
          };
        }
        byItem[id].rows.push(d);
      });
      Object.values(byItem).forEach((col) => {
        col.rows.sort((a, b) => (a.InspSn || 0) - (b.InspSn || 0));
        col.rowCount = col.rows.length;
      });
      const chunkItems = (items, chunkSize) => {
        const cols = items.slice().sort((a, b) => (a.InspItemSn || 0) - (b.InspItemSn || 0));
        const chunks = [];
        for (let i = 0; i < cols.length; i += chunkSize) {
          chunks.push({ columns: cols.slice(i, i + chunkSize) });
        }
        return chunks;
      };
      const typeDefs = [
        { key: 'numeric', chunkSize: 8, match: (c) => this.isNumericType(c.ValueType) },
        { key: 'boolean', chunkSize: 8, match: (c) => this.isBooleanType(c.ValueType) },
        { key: 'string', chunkSize: 2, match: (c) => !this.isNumericType(c.ValueType) && !this.isBooleanType(c.ValueType) }
      ];
      const typeOrder = { numeric: 0, boolean: 1, string: 2 };
      // 按「条数 + 值类型」分组，与 Web Order.vue 一致
      const byCountAndType = {};
      Object.values(byItem).forEach((col) => {
        const tdef = typeDefs.find((t) => t.match(col));
        if (!tdef) return;
        const key = `${col.rowCount}_${tdef.key}`;
        if (!byCountAndType[key]) {
          byCountAndType[key] = {
            rowCount: col.rowCount,
            typeKey: tdef.key,
            chunkSize: tdef.chunkSize,
            items: []
          };
        }
        byCountAndType[key].items.push(col);
      });
      return Object.values(byCountAndType)
        .sort((a, b) => {
          if (b.rowCount !== a.rowCount) return b.rowCount - a.rowCount;
          return (typeOrder[a.typeKey] || 0) - (typeOrder[b.typeKey] || 0);
        })
        .map((g) => ({
          key: g.rowCount + '-' + g.typeKey,
          rowCount: g.rowCount,
          typeKey: g.typeKey,
          sns: Array.from({ length: g.rowCount }, (_, i) => i + 1),
          chunks: chunkItems(g.items, g.chunkSize)
        }))
        .filter((g) => g.chunks.length);
    },
    detailPersonnelFields() {
      const status = Number(this.formData.InspOrderStatus);
      const fields = [{
        key: 'generated',
        label: '送样员',
        name: this.formData.GeneratedByName || '--',
        timeLabel: '送样时间',
        timeText: this.formatDateTime(this.formData.GeneratedAt)
      }];
      if (status >= 100) {
        fields.push({
          key: 'created',
          label: '检验员',
          name: this.formData.CreatedByName || '--',
          timeLabel: '检验时间',
          timeText: this.formatDateTime(this.formData.CreatedAt)
        });
      }
      if (status >= 110) {
        fields.push({
          key: 'judged',
          label: '判定员',
          name: this.formData.JudgedByName || '--',
          timeLabel: '判定时间',
          timeText: this.formatDateTime(this.formData.JudgedAt)
        });
      }
      if (status >= 200) {
        fields.push({
          key: 'reviewed',
          label: '审核人',
          name: this.formData.ReviewedByName || '--',
          timeLabel: '审核时间',
          timeText: this.formatDateTime(this.formData.ReviewedAt)
        });
      }
      return fields;
    },
    detailPersonnelFlatFields() {
      const rows = [];
      (this.detailPersonnelFields || []).forEach((field) => {
        if (this.isFqc && field.key === 'generated') return;
        rows.push({ key: field.key, label: field.label, value: field.name });
        rows.push({ key: field.key + '-time', label: field.timeLabel, value: field.timeText });
      });
      return rows;
    }
  },
  watch: {
    message(val) {
      if (val) this.closeJudgeResultSelect();
    }
  },
  onReady() {
    uni.hideLoading();
    this._onMatrixKeyboardHeight = (res) => {
      const h = (res && res.height) || 0;
      const prev = this.matrixKeyboardHeight || 0;
      this.matrixKeyboardHeight = h;
      // 键盘弹出或高度变化后，把当前焦点格滚到可视区
      if (h > 0 && h !== prev) {
        const key = this.matrixFocusKey || this._matrixActiveCell;
        this._scheduleEnsureMatrixVisible(key);
      }
    };
    if (typeof uni.onKeyboardHeightChange === 'function') {
      uni.onKeyboardHeightChange(this._onMatrixKeyboardHeight);
    }
    // #ifdef APP-PLUS
    // App：回车跳格（confirm 与 plus.key 共用锁，防跳两格）
    this._onPlusMatrixKeydown = (e) => {
      if (!e || this.detailDisabled || !this._matrixActiveCell) return;
      if (e.keyCode === 13) {
        this.moveMatrixFocusDown(this._matrixActiveCell);
      }
    };
    try {
      if (typeof plus !== 'undefined' && plus.key && plus.key.addEventListener) {
        plus.key.addEventListener('keydown', this._onPlusMatrixKeydown);
      }
    } catch (err) { /* ignore */ }
    // #endif
  },
  onHide() {
    // 返回列表前收起键盘，避免列表页 windowHeight/底栏被顶起
    this.matrixKeyboardHeight = 0;
    if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard();
  },
  onUnload() {
    if (this._onMatrixKeyboardHeight && typeof uni.offKeyboardHeightChange === 'function') {
      uni.offKeyboardHeightChange(this._onMatrixKeyboardHeight);
    }
    this.matrixKeyboardHeight = 0;
    if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard();
    // #ifdef APP-PLUS
    try {
      if (typeof plus !== 'undefined' && plus.key && plus.key.removeEventListener && this._onPlusMatrixKeydown) {
        plus.key.removeEventListener('keydown', this._onPlusMatrixKeydown);
      }
    } catch (err) { /* ignore */ }
    // #endif
  },
  onLoad(option) {
    this.AreaId = option.AreaId || '';
    this.isFqc = option.fqc === '1' || String(option.controlPlanStage) === String(STAGE_FQC);
    // 首件检 / 巡检共用同一套工单检验 UI 与流程
    this.isFirstArticle = !this.isFqc && (option.firstArticle === '1' || isIpqcWorkOrderType(option.InspType));
    if (this.isFirstArticle) this.loadTechnicianOptions();
    if (option.controlPlanStage) {
      this.controlPlanStage = parseInt(option.controlPlanStage, 10) || (this.isFqc ? STAGE_FQC : STAGE_IPQC);
      this.formData.ControlPlanStage = this.controlPlanStage;
    } else if (this.isFqc) {
      this.controlPlanStage = STAGE_FQC;
      this.formData.ControlPlanStage = STAGE_FQC;
    }
    if (option.InspType) {
      this.formData.InspType = parseInt(option.InspType, 10) || option.InspType;
    }
    if (option.mode) {
      this.pageMode = option.mode;
      this.InspOrderId = option.id;
      if (option.mode === 'inspect') {
        this.operation = '编辑';
        this.pageDisabled = false;
        this.applyNavTitle('检验');
        this.getDetail(option.id);
      } else if (option.mode === 'view-judged') {
        this.operation = '查看';
        this.pageDisabled = true;
        this.applyNavTitle('已判定');
        this.getDetail(option.id);
      } else if (option.mode === 'view-reviewed') {
        this.operation = '查看';
        this.pageDisabled = true;
        this.applyNavTitle('已审核');
        this.getDetail(option.id);
      }
    } else if (option.type === '编辑' && option.id) {
      this.operation = '编辑';
      this.InspOrderId = option.id;
      this.pageDisabled = false;
      this.applyNavTitle('编辑');
      this.getDetail(option.id);
    } else if (option.type === '查看' && option.id) {
      this.operation = '查看';
      this.InspOrderId = option.id;
      this.pageDisabled = true;
      this.applyNavTitle('查看');
      this.getDetail(option.id);
    } else {
      this.operation = '添加';
      this.pageDisabled = false;
      this.applyNavTitle('添加');
      this.getOrderNO();
      this.formData.InspOrderDate = (this.$moment && this.$moment().format('YYYY-MM-DD')) || '';
      if (this.isFirstArticle && !this.formData.BatchNo) {
        this.formData.BatchNo = defaultBatchNo(this.$moment || moment);
      }
    }
    if (option.from) {
      this.from = option.from;
    }
    if (option.MfgOrderId) {
      this.formData.SourceId = option.MfgOrderId;
      this.formData.SourceNo = option.MfgOrderNo || '';
      this.formData.SourceType = 'MfgOrder';
    }
    if (option.ProductId) {
      this.formData.InventoryId = option.ProductId;
    }
    if (option.WorkOrderId) {
      this.formData.WorkOrderId = option.WorkOrderId;
      this.formData.WorkOrderNo = option.WorkOrderNo || '';
      this.loadWorkOrderInfo(option.WorkOrderId);
    }
    this.getInspTypeList();
    if (this.isFirstArticle || this.isFqc) {
      this.loadInspOrderResultList();
    }
    if (this.isFqc) {
      this.loadFqcDefectList();
    }
  },
  methods: {
    applyNavTitle(fallback) {
      const label = this.isFqc
        ? getQualityTypeLabel(1200)
        : getQualityTypeLabel(this.formData.InspType);
      uni.setNavigationBarTitle({ title: label || fallback || '质检单' });
    },
    formatDefectOption,
    getFqcDefectLabel(defectId) {
      const item = (this.fqcDefectList || []).find((d) => d.DefectId == defectId);
      return item ? formatDefectOption(item) : '';
    },
    loadFqcDefectList() {
      this.$http.post('/api/QualityMgmt/GetDefectList', JSON.stringify({})).then((res) => {
        if (this.$isApiSuccess(res)) {
          const data = this.$getApiData(res) || {};
          this.fqcDefectList = data.Collection || (Array.isArray(data) ? data : []);
        }
      }).catch(() => {
        this.fqcDefectList = [];
      });
    },
    updateFqcSnapshot() {
      this.fqcSnapshot = JSON.stringify({
        _qualifiedQty: this.formData._qualifiedQty,
        _unqualifiedQty: this.formData._unqualifiedQty,
        Memo: this.formData.Memo || '',
        CreatedBy: this.formData.CreatedBy,
        CreatedByName: this.formData.CreatedByName || '',
        CreatedAt: this.formData.CreatedAt,
        defects: this.fqcDefectRows
      });
    },
    hasFqcUnsavedChanges() {
      return this.fqcSnapshot !== JSON.stringify({
        _qualifiedQty: this.formData._qualifiedQty,
        _unqualifiedQty: this.formData._unqualifiedQty,
        Memo: this.formData.Memo || '',
        CreatedBy: this.formData.CreatedBy,
        CreatedByName: this.formData.CreatedByName || '',
        CreatedAt: this.formData.CreatedAt,
        defects: this.fqcDefectRows
      });
    },
    openFqcCreatedByPop() {
      if (!this.fqcCanEditDefects) return;
      this.choosedFqcCreatedByList = this.formData.CreatedBy
        ? [{ UserId: this.formData.CreatedBy, UserName: this.formData.CreatedByName || '' }]
        : [];
      this.showFqcCreatedByPop = true;
    },
    onFqcCreatedByChoose(list) {
      if (!list || !list.length) return;
      this.$set(this.formData, 'CreatedBy', list[0].UserId);
      this.$set(this.formData, 'CreatedByName', list[0].UserName || '');
      this.choosedFqcCreatedByList = list;
    },
    addFqcDefectRow() {
      this.fqcDefectRows.push({ DefectClass: null, DefectId: null, Quantity: null });
    },
    removeFqcDefectRow(index) {
      this.fqcDefectRows.splice(index, 1);
    },
    applyFqcDefectToRow(index, d) {
      if (index < 0 || !this.fqcDefectRows[index] || !d) return;
      this.$set(this.fqcDefectRows[index], 'DefectId', d.DefectId);
      this.$set(this.fqcDefectRows[index], 'DefectClass', d.DefectClass || null);
    },
    isFqcDefectPicked(d) {
      const row = this.fqcDefectRows[this.fqcDefectPickIndex];
      return !!(row && d && row.DefectId == d.DefectId);
    },
    onFqcDefectFieldClick(index) {
      if (!this.fqcCanEditDefects) return;
      this.openFqcDefectPick(index);
    },
    closeFqcDefectPicker() {
      this.showFqcDefectPicker = false;
      this.fqcDefectPickIndex = -1;
      this.fqcDefectSearchKeyword = '';
    },
    openFqcDefectPick(index) {
      this.fqcDefectPickIndex = index;
      this.fqcDefectSearchKeyword = '';
      this.showFqcDefectPicker = true;
    },
    pickFqcDefect(d) {
      this.applyFqcDefectToRow(this.fqcDefectPickIndex, d);
      this.closeFqcDefectPicker();
    },
    applyFqcFormData(data) {
      const qty = Number(data.Qty) || 0;
      const qualified = Number(data.QualifiedQty) || 0;
      data._qualifiedQty = qualified;
      data._unqualifiedQty = Math.max(qty - qualified, 0);
      data.MfgOrderNo = data.MfgOrderNo || data.ErpMfgOrderNo || '';
      data.InspOrderDetail = [];
      if (!data.CreatedBy) {
        data.CreatedBy = uni.getStorageSync('UserId');
        data.CreatedByName = uni.getStorageSync('UserName') || '';
      }
      if (!data.CreatedAt) {
        data.CreatedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss');
      } else {
        const m = this.$moment(data.CreatedAt);
        data.CreatedAt = m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : data.CreatedAt;
      }
      this.formData = Object.assign({}, this.formData, data);
      this.choosedFqcCreatedByList = data.CreatedBy
        ? [{ UserId: data.CreatedBy, UserName: data.CreatedByName || '' }]
        : [];
      this.fqcDefectRows = (data.InspOrderDefectDetail || []).map((d) => ({
        InspOrderDefectDetailId: d.InspOrderDefectDetailId || 0,
        DefectId: d.DefectId,
        DefectClass: d.DefectClass || null,
        Quantity: d.Quantity
      }));
      this.updateFqcSnapshot();
    },
    saveFqcDetails() {
      if (this.loadingSubmit) return;
      const qualified = Number(this.formData._qualifiedQty) || 0;
      const unqualified = Number(this.formData._unqualifiedQty) || 0;
      const err = validateFqcQtyAndDefects(qualified, unqualified, this.fqcDefectRows);
      if (err) {
        this.type = 'error';
        this.message = err;
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      if (!this.formData.CreatedBy) {
        this.type = 'error';
        this.message = '请选择检验员';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      if (!this.formData.CreatedAt) {
        this.type = 'error';
        this.message = '请填写检验时间';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      this.loadingSubmit = true;
      const payload = {
        ...this.prepareFormDataForSave(),
        Qty: qualified + unqualified,
        QualifiedQty: qualified,
        InspOrderDetail: [],
        InspOrderDefectDetail: buildFqcDefectPayload(this.fqcDefectRows),
        CreatedBy: this.formData.CreatedBy,
        CreatedAt: this.formData.CreatedAt
      };
      Object.keys(payload).forEach((key) => {
        if (key.startsWith('_')) delete payload[key];
      });
      this.$http.post('/api/QualityMgmt/UpdateInspOrder', JSON.stringify(payload)).then((res) => {
        this.loadingSubmit = false;
        if (this.$isApiSuccess(res)) {
          this.type = 'success';
          this.message = '保存成功';
          if (this.$refs.popup) this.$refs.popup.open();
          this.formData.Qty = payload.Qty;
          this.formData.QualifiedQty = payload.QualifiedQty;
          this.updateFqcSnapshot();
          uni.$emit('refreshQualityList');
          this.syncProdCpltOrderQty(qualified).then((ok) => {
            if (ok === false) {
              this.type = 'error';
              this.message = '质检单已保存，但完工单数量同步失败';
              if (this.$refs.popup) this.$refs.popup.open();
            }
          });
        } else {
          this.type = 'error';
          this.message = (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '保存失败';
          if (this.$refs.popup) this.$refs.popup.open();
        }
      }).catch(() => {
        this.loadingSubmit = false;
      });
    },
    syncProdCpltOrderQty(qualified) {
      const sourceId = this.formData.SourceId;
      if (!sourceId || String(this.formData.SourceType) !== 'ProdCpltOrder') {
        return Promise.resolve(null);
      }
      return this.$http.post('/api/OrderMgmt/GetProdCpltOrderList', JSON.stringify({
        PageCondition: { PageIndex: 1, PageSize: 1 },
        FilterConditions: [{
          FieldName: 'ProdCpltOrderId',
          FieldValues: [sourceId],
          Operator: 'Equals'
        }]
      })).then((res) => {
        if (!this.$isApiSuccess(res)) return false;
        const list = (this.$getApiData(res) || {}).Collection || [];
        const cplt = list[0];
        if (!cplt) return false;
        cplt.Qty = qualified;
        return this.$http.post('/api/OrderMgmt/UpdateProdCpltOrder', JSON.stringify(cplt)).then((updRes) => {
          return this.$isApiSuccess(updRes);
        });
      }).catch(() => false);
    },
    formatDateTime(val) {
      if (!val) return '--';
      const m = this.$moment(val);
      return m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : val;
    },
    loadInspOrderResultList() {
      this.$http.post('/api/QualityMgmt/GetInspOrderResultList', JSON.stringify({})).then((res) => {
        if (this.$isApiSuccess(res)) {
          this.InspOrderResultList = this.$getApiData(res) || [];
        }
      });
    },
    updateSnapshot() {
      this.snapshotDetails = this.buildInspectSnapshot();
    },
    buildInspectSnapshot() {
      const payload = {
        details: this.formData.InspOrderDetail || []
      };
      if (this.isPatrolMode) {
        payload.images = (this.formData.InspOrderImage || [])
          .filter((f) => f && f.ServerPath)
          .map((f) => f.ServerPath);
      }
      return JSON.stringify(payload);
    },
    hasUnsavedChanges() {
      if (this.isFqc) return this.hasFqcUnsavedChanges();
      return this.snapshotDetails !== this.buildInspectSnapshot();
    },
    isBooleanType(val) {
      return val == VALUE_BOOLEAN || val == String(VALUE_BOOLEAN);
    },
    isNumericType(val) {
      return val == VALUE_NUMERIC || val == String(VALUE_NUMERIC);
    },
    isRiskItem(item) {
      if (!item) return true;
      const v = item.IsKey != null ? item.IsKey : item._IsKey;
      return v === true || v === 1 || v === '1';
    },
    hasNumericLimit(val) {
      if (val === '' || val == null) return false;
      const n = typeof val === 'number' ? val : parseFloat(val);
      return !Number.isNaN(n);
    },
    toNumericLimit(val) {
      return typeof val === 'number' ? val : parseFloat(val);
    },
    displayLimit(val) {
      return val === '' || val == null ? '--' : val;
    },
    cellOf(sipInspItemId, sn) {
      return (this.formData.InspOrderDetail || []).find(
        (d) => d.SipInspItemId == sipInspItemId && Number(d.InspSn) === Number(sn)
      );
    },
    chunkGridStyle(typeKey, columnCount) {
      const count = columnCount || 1;
      const colWidth = typeKey === 'string' ? MATRIX_STRING_COL_WIDTH : MATRIX_COL_WIDTH;
      const gap = 8;
      const width = count * colWidth + Math.max(0, count - 1) * gap;
      return {
        gridTemplateColumns: `repeat(${count}, ${colWidth}px)`,
        width: width + 'px'
      };
    },
    bodyStacksStyle(typeKey, columnCount) {
      const cols = columnCount || 1;
      const colWidth = typeKey === 'string' ? MATRIX_STRING_COL_WIDTH : MATRIX_COL_WIDTH;
      const gap = 8;
      return {
        width: (cols * colWidth + Math.max(0, cols - 1) * gap) + 'px'
      };
    },
    colStackStyle(typeKey) {
      const colWidth = typeKey === 'string' ? MATRIX_STRING_COL_WIDTH : MATRIX_COL_WIDTH;
      return { width: colWidth + 'px' };
    },
    matrixScrollKey(group, ci) {
      return `${group.key}-${ci}`;
    },
    onMatrixScrollTouchStart(driver) {
      this.matrixScrollDriver = driver || 'body';
      if (this.matrixFocusKey) this.matrixFocusKey = '';
    },
    /**
     * 谁在拖谁驱动：驱动侧不绑/不跟手回写自己的 scroll-left，
     * 只更新跟随侧，避免双向回写闪烁。
     */
    onMatrixScroll(e, key, source) {
      if (this.matrixScrollDriver !== source) return;
      const left = (e.detail && e.detail.scrollLeft) || 0;
      if ((this.matrixFollowLeft[key] || 0) === left) return;
      const cancel = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : clearTimeout;
      const raf = typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (fn) => setTimeout(fn, 16);
      if (this._matrixFollowRaf) cancel(this._matrixFollowRaf);
      this._matrixFollowRaf = raf(() => {
        this._matrixFollowRaf = null;
        if ((this.matrixFollowLeft[key] || 0) === left) return;
        this.$set(this.matrixFollowLeft, key, left);
      });
    },
    /** 键盘弹出后把当前格滚到键盘上方（避开 sticky 表头） */
    _scheduleEnsureMatrixVisible(cellKey) {
      if (!cellKey) return;
      if (this._ensureVisibleTimer) clearTimeout(this._ensureVisibleTimer);
      // 合并多次调用，避免连续 pageScrollTo 导致字符键盘闪烁
      this._ensureVisibleTimer = setTimeout(() => {
        this._ensureVisibleTimer = null;
        this._ensureMatrixCellVisible(cellKey);
      }, 120);
    },
    _ensureMatrixCellVisible(cellKey) {
      if (!cellKey) return;
      const query = uni.createSelectorQuery().in(this);
      query.select('.matrix-header-wrap').boundingClientRect();
      query.select('[data-matrix-cell="' + cellKey + '"]').boundingClientRect();
      query.selectViewport().scrollOffset();
      query.exec((res) => {
        if (!res || !res[1]) return;
        const header = res[0];
        const rect = res[1];
        const scroll = res[2] || {};
        let winH = 0;
        try {
          winH = (uni.getSystemInfoSync() || {}).windowHeight || 0;
        } catch (err) {
          winH = 0;
        }
        if (!winH || rect.bottom == null) return;
        const kb = Number(this.matrixKeyboardHeight) || 0;
        const visibleBottom = winH - kb - 24;
        // 首行容易被吸顶表头挡住，按表头实际底边留空
        const visibleTop = (header && header.bottom != null)
          ? (header.bottom + 10)
          : 160;
        const scrollTop = scroll.scrollTop || 0;
        if (rect.bottom > visibleBottom) {
          uni.pageScrollTo({
            scrollTop: scrollTop + (rect.bottom - visibleBottom),
            duration: 0
          });
        } else if (rect.top < visibleTop) {
          uni.pageScrollTo({
            scrollTop: Math.max(0, scrollTop - (visibleTop - rect.top)),
            duration: 0
          });
        }
      });
    },
    isResultPicked(cell) {
      if (!cell) return false;
      const r = this.toInt(cell.InspResult);
      return r === 1 || r === -1;
    },
    closeJudgeResultSelect() {
      const sel = this.$refs.judgeResultSelect;
      if (sel && sel.showSelector) sel.showSelector = false;
    },
    isNumericOutOfRange(cell, col) {
      if (!cell) return false;
      const raw = cell.InspItemValue;
      if (raw === '' || raw == null) return false;
      const val = parseFloat(raw);
      if (Number.isNaN(val)) return false;
      if (this.hasNumericLimit(col.LslValue) && val < this.toNumericLimit(col.LslValue)) return true;
      if (this.hasNumericLimit(col.UslValue) && val > this.toNumericLimit(col.UslValue)) return true;
      return false;
    },
    /** 拦截回车默认「往右」跳格，改为同列向下 */
    onMatrixKeydown(e) {
      if (this.detailDisabled || !e) return;
      const isEnter = e.key === 'Enter' || e.keyCode === 13 || e.which === 13;
      if (!isEnter) return;
      const target = e.target;
      const cellEl = target && target.closest ? target.closest('[data-matrix-cell]') : null;
      if (!cellEl) return;
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      // #ifdef APP-PLUS
      // App 跳格只走 plus.key，这里只挡默认「往右」
      return;
      // #endif
      const cellKey = cellEl.getAttribute('data-matrix-cell');
      this.moveMatrixFocusDown(cellKey);
    },
    findMatrixGroup(itemId) {
      const groups = this.countGroups || [];
      for (let i = 0; i < groups.length; i++) {
        const g = groups[i];
        const chunks = g.chunks || [];
        for (let j = 0; j < chunks.length; j++) {
          const cols = chunks[j].columns || [];
          if (cols.some((c) => c.SipInspItemId == itemId)) return g;
        }
      }
      return null;
    },
    findMatrixCol(group, itemId) {
      if (!group) return null;
      const chunks = group.chunks || [];
      for (let i = 0; i < chunks.length; i++) {
        const col = (chunks[i].columns || []).find((c) => c.SipInspItemId == itemId);
        if (col) return col;
      }
      return null;
    },
    /** 本列最后一格时，找下一列第一个样本格（与按列 DOM 顺序一致） */
    findNextColumnFirstCell(group, itemId) {
      if (!group) return '';
      const cols = [];
      (group.chunks || []).forEach((chk) => {
        (chk.columns || []).forEach((c) => cols.push(c));
      });
      const idx = cols.findIndex((c) => c.SipInspItemId == itemId);
      if (idx < 0 || idx >= cols.length - 1) return '';
      const nextCol = cols[idx + 1];
      const sn0 = (group.sns && group.sns[0]) || 1;
      return nextCol.SipInspItemId + '-' + sn0;
    },
    /** 数值规范化：中文句号等 → 英文小数点 */
    normalizeMatrixNumericText(raw) {
      if (raw == null) return '';
      let s = String(raw)
        .replace(/。/g, '.')
        .replace(/．/g, '.')
        .replace(/·/g, '.')
        .replace(/,/g, '.')
        .replace(/，/g, '.');
      s = s.replace(/[^\d.\-]/g, '');
      const neg = s.charAt(0) === '-';
      s = s.replace(/-/g, '');
      const dot = s.indexOf('.');
      if (dot >= 0) {
        s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, '');
      }
      return (neg ? '-' : '') + s;
    },
    _matrixColPrecision(col) {
      if (!col) return 2;
      const p = Number(col.ValuePrecision != null ? col.ValuePrecision : col._ValuePrecision);
      return p > 0 ? p : 2;
    },
    /** 对比聚焦旧串与当前串，抽出新插入片段 */
    _extractInsertedSegment(oldStr, newStr) {
      const o = String(oldStr == null ? '' : oldStr);
      const n = String(newStr == null ? '' : newStr);
      if (!o) return n;
      if (!n) return '';
      let i = 0;
      const maxPref = Math.min(o.length, n.length);
      while (i < maxPref && o.charAt(i) === n.charAt(i)) i++;
      let j = 0;
      while (
        j < o.length - i &&
        j < n.length - i &&
        o.charAt(o.length - 1 - j) === n.charAt(n.length - 1 - j)
      ) {
        j++;
      }
      return n.slice(i, n.length - j);
    },
    _digitsToPrecisionValue(digits, prec) {
      const d = String(digits || '').replace(/[^\d]/g, '');
      if (!d) return '';
      const p = prec > 0 ? prec : 2;
      if (d.length <= p) return '0.' + d.padStart(p, '0');
      return d.slice(0, d.length - p) + '.' + d.slice(d.length - p);
    },
    /** 仅出现过中文「。」时按小数位重拼；手输失焦只做规范化 */
    _rebuildMatrixValueByPrecision(cell, col) {
      if (!cell) return;
      if (!this._matrixSawChinesePeriod) {
        const normalized = this.normalizeMatrixNumericText(cell.InspItemValue);
        if (String(cell.InspItemValue != null ? cell.InspItemValue : '') !== normalized) {
          this.$set(cell, 'InspItemValue', normalized);
        }
        return;
      }
      const prec = this._matrixColPrecision(col);
      const cur = String(cell.InspItemValue == null ? '' : cell.InspItemValue);
      const baseRaw = this._matrixFocusBaselineRaw != null ? String(this._matrixFocusBaselineRaw) : '';
      let payload = this._extractInsertedSegment(baseRaw, cur);
      if (!payload || !/\d/.test(payload)) payload = cur;
      const digits = String(payload).replace(/[^\d]/g, '');
      this.$set(cell, 'InspItemValue', this._digitsToPrecisionValue(digits, prec));
    },
    _extractCaliperPayload(base, raw) {
      const b = base == null ? '' : String(base);
      const r = raw == null ? '' : String(raw);
      if (!r) return null;
      if (!b) return r;
      if (r === b) return null;
      let payload = this._extractInsertedSegment(b, r);
      if ((!payload || !/\d/.test(payload)) && r.startsWith(b) && r.length > b.length) {
        payload = r.slice(b.length);
      }
      if (!payload || !/\d/.test(payload)) return null;
      return payload;
    },
    /**
     * 是否卡尺传入。
     * 信号：中文句号 / 一次多字符 / 粘了完整新小数 / 快速连发 / 中间插入完整读数。
     */
    _isCaliperIncoming(base, raw, gap, hadCnDot, prevRaw) {
      if (this._matrixCaliperStarted) return true;
      if (hadCnDot || this._matrixSawChinesePeriod) return true;
      if (!base) return false;

      const prev = prevRaw != null ? String(prevRaw) : String(base);
      const step = raw.length - prev.length;
      const added = raw.length - base.length;
      if (added <= 0) return false;
      if (step >= 2 && /\d/.test(raw)) return true;

      if (raw.startsWith(base)) {
        const rest = raw.slice(base.length);
        if (/^\d+\.\d+/.test(rest)) return true;
        if (gap > 0 && gap < 120 && added >= 2 && /\d/.test(rest)) return true;
        return false;
      }

      const ins = this._extractCaliperPayload(base, raw) || this._extractInsertedSegment(base, raw) || '';
      if (!ins || !/\d/.test(ins)) return false;
      if (ins.indexOf('.') >= 0) return true;
      if ((ins.match(/\d/g) || []).length >= 2) return true;
      if (gap > 0 && gap < 120 && added >= 2) return true;
      return false;
    },
    _caliperReadingFromRaw(base, raw) {
      const payload = this._extractCaliperPayload(base, raw);
      let reading = payload ? (this.normalizeMatrixNumericText(payload) || payload) : '';
      if (!reading) {
        const seg = this._extractInsertedSegment(base, raw);
        reading = this.normalizeMatrixNumericText(seg) || seg || '';
      }
      return reading;
    },
    _wipeAndSetMatrixInput(key, next) {
      try {
        const input = this._queryMatrixInput(key);
        if (!input) return;
        const val = next == null ? '' : String(next);
        input.value = '';
        input.value = val;
        if (typeof input.setSelectionRange === 'function') {
          input.setSelectionRange(val.length, val.length);
        }
      } catch (err) { /* ignore */ }
    },
    /** 只改 value，不清空（连发时避免和后续 HID 键打架） */
    _softSetMatrixInput(key, next) {
      try {
        const input = this._queryMatrixInput(key);
        if (!input) return;
        const val = next == null ? '' : String(next);
        if (String(input.value) !== val) input.value = val;
        if (typeof input.setSelectionRange === 'function') {
          input.setSelectionRange(val.length, val.length);
        }
      } catch (err) { /* ignore */ }
    },
    /**
     * 卡尺写入。
     * isStart=true：先清空再填（只在会话开始做一次）。
     * 之后只软更新，避免连发时反复清空丢字。
     */
    _applyCaliperReading(itemId, sn, key, reading, isStart) {
      const cell = this.cellOf(itemId, sn);
      if (!cell) return;
      const next = this.normalizeMatrixNumericText(reading) || String(reading == null ? '' : reading);
      this._matrixCaliperStarted = true;
      this._matrixCaliperDraft = next;
      this._matrixPrevInputRaw = next;
      if (isStart) {
        this.$set(cell, 'InspItemValue', '');
        this._wipeAndSetMatrixInput(key, '');
        this.$set(cell, 'InspItemValue', next);
        this._wipeAndSetMatrixInput(key, next);
      } else if (String(cell.InspItemValue != null ? cell.InspItemValue : '') !== next) {
        this.$set(cell, 'InspItemValue', next);
        this._softSetMatrixInput(key, next);
      }
    },
    /**
     * 数值格展示值。
     * 关闭卡尺且正在编辑时不回绑 :value，交给原生输入，避免手输/删除卡顿。
     */
    matrixNumericInputValue(itemId, sn) {
      const key = itemId + '-' + sn;
      if (!this.matrixCaliperEnabled && this._matrixActiveCell === key) {
        return undefined;
      }
      const cell = this.cellOf(itemId, sn);
      return cell && cell.InspItemValue != null ? cell.InspItemValue : '';
    },
    /** 旧逻辑输入：仅「。」转换 / 插入段抽取；不抢光标 */
    _onMatrixNumericNativeInputLegacy(itemId, sn, cell, raw) {
      const key = itemId + '-' + sn;
      let next = raw;
      if (this._matrixSawChinesePeriod) {
        const baseRaw = this._matrixFocusBaselineRaw != null ? String(this._matrixFocusBaselineRaw) : '';
        let payload = this._extractInsertedSegment(baseRaw, raw);
        if (!payload || !/\d/.test(payload)) payload = raw;
        payload = this.normalizeMatrixNumericText(payload);
        if (!payload && /\d/.test(raw)) payload = this.normalizeMatrixNumericText(raw);
        next = payload;
      }
      if (String(cell.InspItemValue != null ? cell.InspItemValue : '') !== next) {
        this.$set(cell, 'InspItemValue', next);
      }
      // 仅「。」被改写时改 DOM；普通手输不碰光标
      if (next !== raw) {
        this.$nextTick(() => {
          try {
            const input = this._queryMatrixInput(key);
            if (!input) return;
            if (String(input.value) !== String(next)) input.value = next;
          } catch (err) { /* ignore */ }
        });
      }
    },
    /**
     * 数值格输入。
     * matrixCaliperEnabled=true：卡尺识别后先清空再填入
     * matrixCaliperEnabled=false：旧逻辑（仅「。」处理）
     */
    onMatrixNumericNativeInput(itemId, sn, col, e) {
      const cell = this.cellOf(itemId, sn);
      if (!cell || this.detailDisabled) return;
      const key = itemId + '-' + sn;

      const detail = e && e.detail;
      let raw = detail && detail.value != null
        ? String(detail.value)
        : (e && e.target && e.target.value != null ? String(e.target.value) : '');
      const hadCnDot = /[。．·]/.test(raw);
      if (hadCnDot) {
        this._matrixSawChinesePeriod = true;
        raw = raw
          .replace(/。/g, '.')
          .replace(/．/g, '.')
          .replace(/·/g, '.');
      }

      if (!this.matrixCaliperEnabled) {
        this._onMatrixNumericNativeInputLegacy(itemId, sn, cell, raw);
        return;
      }

      const now = Date.now();
      const gap = now - (this._matrixLastInputAt || 0);
      this._matrixLastInputAt = now;

      const baseRaw = this._matrixFocusBaselineRaw != null ? String(this._matrixFocusBaselineRaw) : '';
      const prevRaw = this._matrixPrevInputRaw != null
        ? String(this._matrixPrevInputRaw)
        : (baseRaw || String(cell.InspItemValue != null ? cell.InspItemValue : ''));

      // 无旧值（点选已清空）：直接写
      if (!baseRaw) {
        if (this._matrixCaliperStarted || hadCnDot || this._matrixSawChinesePeriod || (gap > 0 && gap < 120)) {
          this._matrixCaliperStarted = true;
          const next = this.normalizeMatrixNumericText(raw) || raw;
          this._applyCaliperReading(itemId, sn, key, next, false);
          return;
        }
        const next = this._matrixSawChinesePeriod
          ? (this.normalizeMatrixNumericText(raw) || raw)
          : raw;
        if (String(cell.InspItemValue != null ? cell.InspItemValue : '') !== next) {
          this.$set(cell, 'InspItemValue', next);
        }
        this._matrixPrevInputRaw = next;
        return;
      }

      // 已在卡尺模式：只累加读数
      if (this._matrixCaliperStarted) {
        let reading = this._matrixCaliperDraft != null ? String(this._matrixCaliperDraft) : '';
        if (raw.startsWith(reading)) {
          reading = this.normalizeMatrixNumericText(raw) || raw;
        } else {
          const fromOld = this._caliperReadingFromRaw(baseRaw, raw);
          if (fromOld && fromOld.length >= reading.length) {
            reading = fromOld;
          } else if (reading && /[\d.]/.test(raw.slice(-1))) {
            const ch = raw.slice(-1);
            if (!(ch === '.' && reading.indexOf('.') >= 0)) {
              reading = this.normalizeMatrixNumericText(reading + ch) || (reading + ch);
            }
          }
        }
        this._applyCaliperReading(itemId, sn, key, reading, false);
        return;
      }

      // 手输：慢速编辑旧值（跳格保留原值后的手改）
      if (!this._isCaliperIncoming(baseRaw, raw, gap, hadCnDot, prevRaw)) {
        if (String(cell.InspItemValue != null ? cell.InspItemValue : '') !== raw) {
          this.$set(cell, 'InspItemValue', raw);
        }
        this._matrixPrevInputRaw = raw;
        return;
      }

      // 卡尺开始：先清空，再填入
      const reading = this._caliperReadingFromRaw(baseRaw, raw);
      this._applyCaliperReading(itemId, sn, key, reading, true);
    },
    onNumericChange(cell, col) {
      if (!cell) return;
      if (this.matrixCaliperEnabled && this._matrixCaliperStarted && this._matrixCaliperDraft) {
        const draft = String(this._matrixCaliperDraft);
        if (String(cell.InspItemValue == null ? '' : cell.InspItemValue) !== draft) {
          this.$set(cell, 'InspItemValue', draft);
        }
      }
      this._rebuildMatrixValueByPrecision(cell, col);
      // 失焦后恢复 :value 回绑，展示最终值
      if (!this.matrixCaliperEnabled) {
        this._matrixActiveCell = '';
      }
      this._matrixFocusBaselineRaw = '';
      this._matrixSawChinesePeriod = false;
      this._matrixCaliperStarted = false;
      this._matrixCaliperDraft = '';
      this._matrixPrevInputRaw = '';
      this._matrixLastInputAt = 0;
      const normalized = this.normalizeMatrixNumericText(cell.InspItemValue);
      if (String(cell.InspItemValue != null ? cell.InspItemValue : '') !== normalized) {
        this.$set(cell, 'InspItemValue', normalized);
      }
      const val = parseFloat(normalized);
      if (normalized === '' || Number.isNaN(val)) {
        this.$set(cell, 'InspResult', 0);
        return;
      }
      let pass = true;
      if (this.hasNumericLimit(col.LslValue) && val < this.toNumericLimit(col.LslValue)) pass = false;
      if (this.hasNumericLimit(col.UslValue) && val > this.toNumericLimit(col.UslValue)) pass = false;
      this.$set(cell, 'InspResult', pass ? 1 : -1);
    },
    /**
     * 格子聚焦。
     * matrixCaliperEnabled=true：手动点选立刻清空；回车跳格保留原值。
     * matrixCaliperEnabled=false：聚焦不清空（旧逻辑）。
     */
    onMatrixCellFocus(itemId, sn, cellType) {
      const key = itemId + '-' + sn;
      const fromNav = !!this._matrixFocusFromNav;
      this._matrixFocusFromNav = false;
      this._matrixActiveCell = key;
      const cell = this.cellOf(itemId, sn);
      let raw = cell && cell.InspItemValue != null ? String(cell.InspItemValue) : '';

      if (
        this.matrixCaliperEnabled &&
        !fromNav &&
        !this.detailDisabled &&
        cellType === 'numeric' &&
        cell &&
        raw !== ''
      ) {
        this.$set(cell, 'InspItemValue', '');
        this.$set(cell, 'InspResult', 0);
        raw = '';
        this.$nextTick(() => {
          this._wipeAndSetMatrixInput(key, '');
        });
      }

      this._matrixFocusBaselineRaw = raw;
      this._matrixSawChinesePeriod = false;
      this._matrixCaliperStarted = false;
      this._matrixCaliperDraft = '';
      this._matrixPrevInputRaw = raw;
      this._matrixLastInputAt = 0;
      if (this.matrixKeyboardHeight > 0) {
        this._scheduleEnsureMatrixVisible(key);
      }
      // 关闭卡尺：编辑中不回绑 :value，聚焦时把当前值写进原生框
      if (!this.matrixCaliperEnabled) {
        this.$nextTick(() => {
          try {
            const input = this._queryMatrixInput(key);
            if (input && String(input.value) !== String(raw)) input.value = raw;
          } catch (err) { /* ignore */ }
          this._moveMatrixCaretToEnd(key);
        });
      } else if (fromNav) {
        this.$nextTick(() => {
          this._moveMatrixCaretToEnd(key);
        });
      }
    },
    _queryMatrixInput(key) {
      try {
        const root = this.$el;
        const scope = root && root.querySelector ? root : (typeof document !== 'undefined' ? document : null);
        if (!scope || !scope.querySelector) return null;
        const wrap = scope.querySelector('[data-matrix-cell="' + key + '"]');
        return wrap && wrap.querySelector ? wrap.querySelector('input') : null;
      } catch (err) {
        return null;
      }
    },
    _moveMatrixCaretToEnd(key) {
      if (this.detailDisabled || !key) return;
      try {
        const input = this._queryMatrixInput(key);
        if (!input) return;
        const len = String(input.value == null ? '' : input.value).length;
        if (typeof input.setSelectionRange === 'function') {
          input.setSelectionRange(len, len);
        }
      } catch (err) { /* ignore */ }
    },
    onMatrixCellConfirm(itemId, sn) {
      this._matrixActiveCell = itemId + '-' + sn;
      this.moveMatrixFocusDown(itemId + '-' + sn);
    },
    onMatrixInputKeydown(e, itemId, sn) {
      if (this.detailDisabled || !e) return;
      const isEnter = e.key === 'Enter' || e.keyCode === 13 || e.which === 13;
      if (!isEnter) return;
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      // #ifdef APP-PLUS
      this._matrixActiveCell = itemId + '-' + sn;
      return;
      // #endif
      this._matrixActiveCell = itemId + '-' + sn;
      this.moveMatrixFocusDown(itemId + '-' + sn);
    },
    moveMatrixFocusDown(cellKey) {
      if (this.detailDisabled || !cellKey) return;
      const now = Date.now();
      if (this._matrixNavLockUntil && now < this._matrixNavLockUntil) return;

      const sep = String(cellKey).lastIndexOf('-');
      if (sep < 1) return;
      const itemId = Number(String(cellKey).slice(0, sep));
      const sn = Number(String(cellKey).slice(sep + 1));
      if (!itemId || !sn) return;
      const group = this.findMatrixGroup(itemId);
      if (!group) return;
      if (group.typeKey === 'numeric') {
        const col = this.findMatrixCol(group, itemId);
        if (col) this.onNumericChange(this.cellOf(itemId, sn), col);
      }
      const sns = group.sns || [];
      const idx = sns.indexOf(sn);
      let nextKey = '';
      if (idx >= 0 && idx < sns.length - 1) {
        nextKey = itemId + '-' + sns[idx + 1];
      } else {
        nextKey = this.findNextColumnFirstCell(group, itemId);
      }
      if (!nextKey) return;
      this._matrixNavLockUntil = now + 800;
      this._matrixActiveCell = nextKey;
      this.focusMatrixCell(nextKey);
      this._scheduleEnsureMatrixVisible(nextKey);
    },
    focusMatrixCell(nextKey) {
      // 标记为跳格聚焦，避免 onMatrixCellFocus 把已测值清掉
      this._matrixFocusFromNav = true;
      if (this.matrixFocusKey === nextKey) {
        this.matrixFocusKey = '';
        this.$nextTick(() => {
          this._matrixFocusFromNav = true;
          this.matrixFocusKey = nextKey;
        });
        return;
      }
      this.matrixFocusKey = nextKey;
      this.$nextTick(() => {
        this._focusMatrixDom(nextKey);
      });
    },
    _focusMatrixDom(nextKey) {
      try {
        this._matrixFocusFromNav = true;
        const input = this._queryMatrixInput(nextKey);
        if (!input) return;
        input.focus();
        const len = String(input.value == null ? '' : input.value).length;
        if (typeof input.setSelectionRange === 'function') {
          input.setSelectionRange(len, len);
        }
      } catch (err) { /* ignore */ }
    },
    /** 列表式填报：回车跳到下一项可编辑输入框 */
    onInspItemConfirm(idx) {
      if (this.detailDisabled) return;
      const items = this.inspectionItems || [];
      const cur = items[idx];
      if (cur) this.changeInspItemValue(cur);
      let next = -1;
      for (let i = idx + 1; i < items.length; i++) {
        const vt = items[i]._ValueType != null ? items[i]._ValueType : items[i].ValueType;
        if (vt == 1000 || vt == '1000') continue;
        next = i;
        break;
      }
      this.inspItemFocusIndex = -1;
      if (next < 0) return;
      this.$nextTick(() => {
        this.inspItemFocusIndex = next;
      });
    },
    onBooleanSwitch(cell, e) {
      if (!cell || this.detailDisabled) return;
      const checked = e.detail.value;
      this.$set(cell, 'InspItemValue', checked ? 'OK' : 'NG');
      this.$set(cell, 'InspResult', checked ? 1 : -1);
    },
    toggleMatrixResult(cell, val) {
      if (!cell || this.detailDisabled) return;
      const cur = cell.InspResult != null ? this.toInt(cell.InspResult) : 0;
      const next = cur === val ? 0 : val;
      this.$set(cell, 'InspResult', next);
      if (this.isBooleanType(cell._ValueType != null ? cell._ValueType : cell.ValueType)) {
        if (next === 1) this.$set(cell, 'InspItemValue', 'OK');
        else if (next === -1) this.$set(cell, 'InspItemValue', 'NG');
        else this.$set(cell, 'InspItemValue', '');
      }
    },
    toInt(val) {
      if (val === null || val === undefined) return val;
      const n = typeof val === 'string' ? parseInt(val, 10) : val;
      return Number.isNaN(n) ? val : n;
    },
    isInspItemOutOfRange(item) {
      if (!item) return false;
      const valueType = item._ValueType != null ? item._ValueType : item.ValueType;
      if (valueType != 2000 && valueType != '2000') return false;
      const raw = item.InspItemValue;
      if (raw === '' || raw == null) return false;
      const val = parseFloat(raw);
      if (Number.isNaN(val)) return false;
      const lsl = item._LslValue != null ? item._LslValue : item.LslValue;
      const usl = item._UslValue != null ? item._UslValue : item.UslValue;
      const nominal = item._NominalValue != null ? item._NominalValue : item.NominalValue;
      if (lsl && val < parseFloat(lsl)) return true;
      if (usl && val > parseFloat(usl)) return true;
      if (!lsl && !usl && nominal && parseFloat(nominal) !== val) return true;
      return false;
    },
    changeInspItemValue(item) {
      const valueType = item._ValueType != null ? item._ValueType : item.ValueType;
      if (valueType != 2000 && valueType != '2000') return;
      let pass = true;
      const val = parseFloat(item.InspItemValue);
      const lsl = item._LslValue != null ? item._LslValue : item.LslValue;
      const usl = item._UslValue != null ? item._UslValue : item.UslValue;
      const nominal = item._NominalValue != null ? item._NominalValue : item.NominalValue;
      if (lsl && !Number.isNaN(val) && val < parseFloat(lsl)) pass = false;
      if (usl && !Number.isNaN(val) && val > parseFloat(usl)) pass = false;
      if (!lsl && !usl && nominal && !Number.isNaN(val) && parseFloat(nominal) !== val) pass = false;
      this.$set(item, 'InspResult', pass ? 1 : -1);
    },
    buildDetailFromSip(sip) {
      const items = (sip.SipInspItem || []).slice().sort((a, b) => a.InspItemSn - b.InspItemSn);
      return items.map((item) => {
        const { InspItemValue, InspResult } = this.resolveDefaultInspValue(item);
        return {
          InspSn: item.InspItemSn,
          SipInspItemId: item.SipInspItemId,
          InspItemValue,
          InspResult,
          _InspItemName: item.InspItemName,
          _InspItemType: item.InspItemType,
          _ValueType: item.ValueType,
          _ValuePrecision: item.ValuePrecision,
          _NominalValue: item.NominalValue,
          _LslValue: item.LslValue,
          _UslValue: item.UslValue,
          _Specification: item.Specification,
          _IsSpcItem: item.IsSpcItem,
          _IsKey: item.IsKey,
          IsKey: item.IsKey
        };
      });
    },
    /** 按 SIP 项 ValueDefault 预填检验值/结果（对齐 Web） */
    resolveDefaultInspValue(sipItem) {
      const def = sipItem.ValueDefault;
      const empty = def === '' || def == null;
      if (this.isBooleanType(sipItem.ValueType)) {
        if (empty) return { InspItemValue: '', InspResult: 0 };
        const ok = def === '1' || def === 1 || def === true || def === 'OK';
        const ng = def === '0' || def === 0 || def === false || def === 'NG';
        if (ok) return { InspItemValue: 'OK', InspResult: 1 };
        if (ng) return { InspItemValue: 'NG', InspResult: -1 };
        return { InspItemValue: '', InspResult: 0 };
      }
      if (this.isNumericType(sipItem.ValueType)) {
        if (empty) return { InspItemValue: '', InspResult: 0 };
        const val = typeof def === 'number' ? def : parseFloat(def);
        if (Number.isNaN(val)) return { InspItemValue: '', InspResult: 0 };
        let pass = true;
        if (this.hasNumericLimit(sipItem.LslValue) && val < this.toNumericLimit(sipItem.LslValue)) pass = false;
        if (this.hasNumericLimit(sipItem.UslValue) && val > this.toNumericLimit(sipItem.UslValue)) pass = false;
        return { InspItemValue: String(val), InspResult: pass ? 1 : -1 };
      }
      if (empty) return { InspItemValue: '', InspResult: 0 };
      return { InspItemValue: String(def), InspResult: 0 };
    },
    enrichDetailFromSip(sip, details) {
      const map = {};
      (sip.SipInspItem || []).forEach((item) => {
        map[item.SipInspItemId] = item;
      });
      return (details || []).map((row) => {
        const item = map[row.SipInspItemId] || {};
        return {
          ...row,
          InspResult: this.toInt(row.InspResult),
          InspItemValue: row.InspItemValue == null ? ((item.ValueType == 2000 || item.ValueType == '2000') ? null : '') : row.InspItemValue,
          _InspItemName: item.InspItemName || row._InspItemName,
          _InspItemType: item.InspItemType,
          _ValueType: item.ValueType != null ? item.ValueType : row._ValueType,
          _ValuePrecision: item.ValuePrecision != null ? item.ValuePrecision : row._ValuePrecision,
          _NominalValue: item.NominalValue != null ? item.NominalValue : row._NominalValue,
          _LslValue: item.LslValue != null ? item.LslValue : row._LslValue,
          _UslValue: item.UslValue != null ? item.UslValue : row._UslValue,
          _Specification: item.Specification || row._Specification,
          _IsSpcItem: item.IsSpcItem != null ? item.IsSpcItem : row._IsSpcItem,
          _IsKey: item.IsKey != null ? item.IsKey : (row._IsKey != null ? row._IsKey : row.IsKey),
          IsKey: row.IsKey != null ? row.IsKey : item.IsKey,
          _UnitSymbol: item.UnitSymbol != null ? item.UnitSymbol : row._UnitSymbol,
          _MeasurementDevice: item.MeasurementDevice != null ? item.MeasurementDevice : row._MeasurementDevice,
          InspItemSn: item.InspItemSn != null ? item.InspItemSn : (row.InspSn || row.InspItemSn || 0)
        };
      }).sort((a, b) => a.InspSn - b.InspSn);
    },
    prepareFormDataForSave() {
      const data = JSON.parse(JSON.stringify(this.formData));
      data.ControlPlanStage = Number(this.controlPlanStage);
      if (this.isFqc) {
        data.SourceType = data.SourceType || 'ProdCpltOrder';
      } else if (this.isFirstArticle && this.showSourceField) {
        data.SourceType = 'WorkOrder';
      } else if (this.showSourceField) {
        data.SourceType = 'MfgOrder';
      } else {
        data.SourceType = '';
        data.SourceId = 0;
      }
      delete data.SourceNo;
      delete data.WorkOrderNo;
      delete data.WorkOrderId;
      delete data.WorkOrderQty;
      delete data.MfgOrderNo;
      delete data.ErpMfgOrderNo;
      delete data.GeneratedByName;
      delete data.CreatedByName;
      delete data.JudgedByName;
      delete data.ReviewedByName;
      // 仅检验中保存时按巡检整单替换图片，其它接口不带该字段
      delete data.InspOrderImage;
      Object.keys(data).forEach((key) => {
        if (key.startsWith('_')) delete data[key];
      });
      (data.InspOrderDetail || []).forEach((item) => {
        const valueType = item._ValueType != null ? item._ValueType : item.ValueType;
        if (this.isBooleanType(valueType)) {
          const result = this.toInt(item.InspResult);
          if (result === 1) item.InspItemValue = 'OK';
          else if (result === -1) item.InspItemValue = 'NG';
          else item.InspItemValue = '';
        }
        Object.keys(item).forEach((key) => {
          if (key.startsWith('_')) delete item[key];
        });
        if (item.InspItemValue == null) item.InspItemValue = '';
        else item.InspItemValue = String(item.InspItemValue);
        item.InspResult = this.toInt(item.InspResult) || 0;
      });
      return data;
    },
    selectSip() {
      if (!this.formData.InventoryId) return;
      const filterConditions = [{
        FieldName: 'SipStatus',
        FieldValues: ['300'],
        Operator: 'Equals'
      }, {
        FieldName: 'InventoryId',
        FieldValues: [this.formData.InventoryId],
        Operator: 'Equals'
      }, {
        FieldName: 'SipType',
        FieldValues: [Number(this.controlPlanStage) || STAGE_IPQC],
        Operator: 'Equals'
      }];
      if (this.formData.InspType != null && this.formData.InspType !== '') {
        filterConditions.push({
          FieldName: 'InspType',
          FieldValues: [this.formData.InspType],
          Operator: 'Equals'
        });
      }
      const sortFilter = {
        FilterConditions: filterConditions,
        PageCondition: {
          PageSize: 20,
          PageIndex: 1
        }
      };
      this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter)).then(res => {
        if (this.$isApiSuccess(res)) {
          const data = (this.$getApiData(res) || {}).Collection || [];
          if (data.length === 1 && !this.formData.SipId) {
            this.onSipChoose([data[0]]);
          }
        }
      });
    },
    openMfgOrderPop() {
      if (this.pageDisabled || this.from === 'workOrderDetail') return;
      this.choosedMfgOrderList = this.formData.SourceId ? [{
        MfgOrderId: this.formData.SourceId,
        MfgOrderNo: this.formData.SourceNo
      }] : [];
      this.showMfgOrderPop = true;
    },
    onMfgOrderChoose(list) {
      if (!list || list.length === 0) return;
      const row = list[0];
      this.$set(this.formData, 'SourceId', row.MfgOrderId);
      this.$set(this.formData, 'SourceNo', row.MfgOrderNo);
      this.$set(this.formData, 'SourceType', 'MfgOrder');
      this.$set(this.formData, 'WorkOrderQty', row.Qty);
      this.$set(this.formData, 'InventoryId', row.ProductId);
      this.$set(this.formData, 'InventoryName', row.ProductName);
      this.$set(this.formData, 'InventoryCode', row.ProductCode || '');
      this.$set(this.formData, 'InventoryModelNo', row.ProductModelNo || '');
      this.$set(this.formData, 'SipId', null);
      this.$set(this.formData, 'SipName', '');
      this.$set(this.formData, 'InspOrderDetail', []);
      this.choosedMfgOrderList = list;
      this.selectSip();
    },
    openSipPop() {
      if (this.pageDisabled) return;
      if (!this.formData.InventoryId) {
        this.type = 'error';
        this.message = '请先选择产品';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      if (this.from === 'workOrderDetail' && !this.formData.InspType) {
        this.type = 'error';
        this.message = '请先选择质检类型';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      this.choosedSipList = this.formData.SipId ? [{
        SipId: this.formData.SipId,
        SipName: this.formData.SipName
      }] : [];
      this.showSipPop = true;
    },
    onSipChoose(list) {
      if (!list || list.length === 0) return;
      const row = list[0];
      this.$set(this.formData, 'SipId', row.SipId);
      this.$set(this.formData, 'SipName', row.SipName || row.Name);
      this.sipMeta = row;
      this.choosedSipList = list;
      this.getSipById(row.SipId).then((sipRes) => {
        if (!sipRes) return;
        this.sipMeta = Object.assign({}, row, sipRes);
        if (sipRes.SampleSize != null || sipRes.SamplingSize != null) {
          this.$set(this.formData, 'Qty', sipRes.SampleSize != null ? sipRes.SampleSize : sipRes.SamplingSize);
        }
        this.$set(this.formData, 'InspOrderDetail', this.buildDetailFromSip(sipRes));
      });
    },
    getSipById(sipId) {
      if (!sipId) return Promise.resolve(null);
      return new Promise((resolve) => {
        this.$http.get('/api/QualityMgmt/GetSipById?id=' + sipId).then(res => {
          if (this.$isApiSuccess(res)) {
            resolve(this.$getApiData(res));
          } else {
            resolve(null);
          }
        }).catch(() => resolve(null));
      });
    },
    getOrderNO() {
      const orderType = this.isFqc ? ORDER_TYPE_FQC_INSP : ORDER_TYPE_INSP;
      this.$http.get('/api/SystemMgmt/GetOrderNo?orderType=' + orderType).then(res => {
        if (this.$isApiSuccess(res)) {
          this.$set(this.formData, 'InspOrderNo', this.$getApiData(res));
        }
      }).catch(() => { });
    },
    changeInspType() {
      this.$set(this.formData, 'SipId', null);
      this.$set(this.formData, 'SipName', '');
      this.$set(this.formData, 'InspOrderDetail', []);
      this.sipMeta = null;
      this.choosedSipList = [];
      this.applyNavTitle();
      this.selectSip();
    },
    getInspTypeList() {
      this.$http.post('/api/QualityMgmt/GetInspTypeList').then(res => {
        if (this.$isApiSuccess(res)) {
          const result = this.$getApiData(res) || [];
          this.InspTypeList = result.map(a => ({
            value: a.EnumValue,
            text: a.DisplayName
          }));
          if (this.InspTypeList.length === 1 && this.operation === '添加' && !this.formData.InspType) {
            this.$set(this.formData, 'InspType', this.InspTypeList[0].value);
            this.applyNavTitle();
            this.selectSip();
          }
        }
      }).catch(() => { });
    },
    loadWorkOrderInfo(workOrderId) {
      if (!workOrderId) return;
      this.$http.get('/api/OrderMgmt/getWorkOrderById?id=' + workOrderId).then(res => {
        if (this.$isApiSuccess(res)) {
          const row = this.$getApiData(res) || {};
          this.$set(this.formData, 'InventoryId', row.ProductId);
          this.$set(this.formData, 'InventoryName', row.ProductName);
          this.$set(this.formData, 'InventoryCode', row.ProductCode);
          this.$set(this.formData, 'InventoryModelNo', row.ProductModelNo);
          this.$set(this.formData, 'WorkOrderQty', row.Qty);
          if (!this.formData.MachineNo) {
            this.$set(this.formData, 'MachineNo', row.WorkCenterCode || '');
          }
          if (row.MfgOrderId) {
            this.$set(this.formData, 'SourceId', row.MfgOrderId);
            this.$set(this.formData, 'SourceNo', row.MfgOrderNo || this.formData.SourceNo);
            this.$set(this.formData, 'SourceType', 'MfgOrder');
          }
          this.selectSip();
        }
      }).catch(() => { });
    },
    /** 技术员下拉：按本单所属区域对应的 DictionaryIndexCode 去 Dictionary 表取人名，value 存 DictionaryCode */
    loadTechnicianOptions(area) {
      const ready = area ? Promise.resolve(area) : this.resolveAreaInfo();
      return ready
        .then((info) => getTechnicianOptions(info))
        .then((options) => { this.TechnicianList = options || []; })
        .catch(() => { this.TechnicianList = []; });
    },
    /** 本单所属区域：订单上的 AreaCode 优先，其次列表页带入的 AreaId */
    resolveAreaInfo() {
      if (this.formData.AreaCode || this.formData.AreaName) {
        return Promise.resolve({ areaCode: this.formData.AreaCode || '', areaName: this.formData.AreaName || '' });
      }
      if (this.areaCode || this.areaName) {
        return Promise.resolve({ areaCode: this.areaCode, areaName: this.areaName });
      }
      if (!this.AreaId) return Promise.resolve({ areaCode: '', areaName: '' });
      return this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({})).then((res) => {
        const list = this.$getApiData(res);
        const rows = Array.isArray(list) ? list : [];
        const hit = rows.find((a) => String(a.AreaId) === String(this.AreaId));
        if (hit) {
          this.areaCode = hit.AreaCode || '';
          this.areaName = hit.AreaName || '';
        }
        return { areaCode: this.areaCode, areaName: this.areaName };
      }).catch(() => ({ areaCode: '', areaName: '' }));
    },
    getDetail(id) {
      uni.showLoading({ title: '加载中' });
      let url = '/api/QualityMgmt/GetInspOrderById?id=' + id;
      if (this.isFqc) url = '/api/QualityMgmt/GetFinalInspOrderById?id=' + id;
      else if (this.isFirstArticle) {
        url = isPatrolType(this.formData.InspType)
          ? '/api/QualityMgmt/GetPatrolInspOrderById?id=' + id
          : '/api/QualityMgmt/GetFirstArticleInspOrderById?id=' + id;
      }
      this.$http.get(url).then((res) => {
        uni.hideLoading();
        if (!this.$isApiSuccess(res)) {
          this.type = 'error';
          this.message = (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || this.$getApiBody(res).Message || '加载失败';
          if (this.$refs.popup) this.$refs.popup.open();
          return;
        }
        const result = this.$getApiData(res) || {};
        if (!result.InspOrderDetail) result.InspOrderDetail = [];
        result.InspOrderImage = Array.isArray(result.InspOrderImage) ? result.InspOrderImage : [];
        if (result.ControlPlanStage) {
          this.controlPlanStage = Number(result.ControlPlanStage);
          if (Number(result.ControlPlanStage) === STAGE_FQC) this.isFqc = true;
        }
        if (!this.isFqc && isIpqcWorkOrderType(result.InspType)) {
          this.isFirstArticle = true;
        }
        this.applyNavTitle();
        if (this.isFqc) {
          this.applyFqcFormData(result);
          return;
        }
        if (this.isFirstArticle) {
          result.SourceNo = result.SourceOrderNo || result.WorkOrderNo || result.SourceNo || '';
          result.WorkOrderNo = result.SourceOrderNo || result.WorkOrderNo || '';
          result.MfgOrderNo = result.MfgOrderNo || '';
        } else if (result.SourceId) {
          result.SourceNo = result.SourceNo || result.MfgOrderNo || this.formData.SourceNo || '';
        }
        this.formData = Object.assign({}, this.formData, result);
        if (this.isFirstArticle && result.AreaCode) {
          // 编辑/查看：按单据所属区域刷新技术员下拉
          this.loadTechnicianOptions({ areaCode: result.AreaCode, areaName: result.AreaName });
        }
        if (this.formData.SipId) {
          this.getSipById(this.formData.SipId).then((sipRes) => {
            if (sipRes) {
              this.sipMeta = sipRes;
              this.$set(this.formData, 'InspOrderDetail', this.enrichDetailFromSip(sipRes, result.InspOrderDetail));
              this.updateSnapshot();
            }
          });
        } else {
          this.updateSnapshot();
        }
      }).catch(() => {
        uni.hideLoading();
      });
    },
    toggleResult(item, idx, val) {
      if (this.detailDisabled) return;
      const current = item && item.InspResult != null ? this.toInt(item.InspResult) : 0;
      const next = current == val ? 0 : val;
      this.$set(item, 'InspResult', next);
      this.$nextTick(() => {
        if (this.$forceUpdate) this.$forceUpdate();
      });
    },
    /**
     * 按样品 InspSn 统计合格件数（与 Web Order.vue 一致）：
     * - 任一项 NG(-1) → 该件不合格（含非必检已判 NG）
     * - 必检(IsKey)：必须全为 1
     * - 非必检未检(0)：忽略；已检须为 1
     * - 若该件全是非必检：至少有一项已检且已检全合格，才计 1 件
     */
    calcQualifiedQty(details) {
      const bySn = {};
      (details || []).forEach((d) => {
        const sn = d.InspSn;
        if (!bySn[sn]) bySn[sn] = [];
        bySn[sn].push(d);
      });
      return Object.values(bySn).filter((rows) => {
        if (!rows.length) return false;
        if (rows.some((d) => this.toInt(d.InspResult) === -1)) return false;
        const required = rows.filter((d) => this.isRiskItem(d));
        if (required.length) {
          return required.every((d) => this.toInt(d.InspResult) === 1);
        }
        const judged = rows.filter((d) => this.toInt(d.InspResult) !== 0);
        return judged.length > 0 && judged.every((d) => this.toInt(d.InspResult) === 1);
      }).length;
    },
    prepareDetailsForSave() {
      return (this.formData.InspOrderDetail || []).map((row) => {
        const item = { ...row };
        const valueType = item._ValueType != null ? item._ValueType : item.ValueType;
        if (this.isBooleanType(valueType)) {
          const result = this.toInt(item.InspResult);
          if (result === 1) item.InspItemValue = 'OK';
          else if (result === -1) item.InspItemValue = 'NG';
          else item.InspItemValue = '';
        }
        Object.keys(item).forEach((key) => {
          if (key.startsWith('_')) delete item[key];
        });
        if (item.InspItemValue == null) item.InspItemValue = '';
        else item.InspItemValue = String(item.InspItemValue);
        item.InspResult = this.toInt(item.InspResult) || 0;
        return item;
      });
    },
    saveInspectDetails() {
      if (this.isFqc) {
        this.saveFqcDetails();
        return;
      }
      if (this.loadingSubmit) return;
      if (!this.formData.InspOrderDetail || !this.formData.InspOrderDetail.length) {
        this.type = 'error';
        this.message = '暂无检测项目';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      this.loadingSubmit = true;
      const details = this.prepareDetailsForSave();
      const payload = {
        ...this.prepareFormDataForSave(),
        InspOrderDetail: details,
        QualifiedQty: this.calcQualifiedQty(details),
        CreatedBy: uni.getStorageSync('UserId'),
        CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss')
      };
      if (this.isPatrolMode) {
        payload.InspOrderImage = this.prepareInspOrderImages();
      }
      this.$http.post('/api/QualityMgmt/UpdateInspOrder', JSON.stringify(payload)).then((res) => {
        this.loadingSubmit = false;
        if (this.$isApiSuccess(res)) {
          this.type = 'success';
          this.message = '保存成功';
          if (this.$refs.popup) this.$refs.popup.open();
          this.formData.QualifiedQty = payload.QualifiedQty;
          this.updateSnapshot();
          uni.$emit('refreshQualityList');
        } else {
          this.type = 'error';
          this.message = (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '保存失败';
          if (this.$refs.popup) this.$refs.popup.open();
        }
      }).catch(() => {
        this.loadingSubmit = false;
      });
    },
    prepareInspOrderImages() {
      return (this.formData.InspOrderImage || [])
        .filter((f) => f && f.ServerPath)
        .map((f) => ({
          AttachmentId: f.AttachmentId || 0,
          SourceType: 'InspOrder',
          SourceId: this.formData.InspOrderId || 0,
          ServerPath: f.ServerPath,
          FileName: f.FileName || '',
          FileType: f.FileType || '',
          ServerFileName: f.ServerFileName || '',
          Memo: f.Memo || ''
        }));
    },
    getInspImageUrl(file) {
      if (!file) return '';
      if (file.url) return file.url;
      if (file.ServerPath && this.$getPathByServerPath) {
        return this.$getPathByServerPath(file.ServerPath) || '';
      }
      return file.ServerPath || '';
    },
    previewInspImage(index) {
      const urls = (this.formData.InspOrderImage || [])
        .map((f) => this.getInspImageUrl(f))
        .filter(Boolean);
      if (!urls.length) return;
      uni.previewImage({
        urls,
        current: urls[index] || urls[0]
      });
    },
    removeInspImage(index) {
      if (!this.canEditPatrolImages) return;
      const list = this.formData.InspOrderImage || [];
      if (index < 0 || index >= list.length) return;
      list.splice(index, 1);
      this.$set(this.formData, 'InspOrderImage', list.slice());
    },
    chooseInspImages() {
      if (!this.canEditPatrolImages || this.inspImageUploading) return;
      const remain = this.inspImageRemain;
      if (remain <= 0) {
        uni.showToast({ title: '最多上传' + MAX_INSP_IMAGES + '张图片', icon: 'none' });
        return;
      }
      uni.chooseImage({
        count: remain,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const paths = res.tempFilePaths || [];
          const files = res.tempFiles || [];
          this.uploadInspImages(paths, files);
        }
      });
    },
    uploadInspImages(paths, files) {
      if (!paths || !paths.length) return;
      const queue = paths.slice(0, this.inspImageRemain);
      if (!queue.length) return;
      this.inspImageUploading = true;
      uni.showLoading({ title: '上传中', mask: true });
      let uploaded = 0;
      let chain = Promise.resolve();
      queue.forEach((filePath, idx) => {
        chain = chain.then(() => {
          if ((this.formData.InspOrderImage || []).length >= MAX_INSP_IMAGES) return;
          const fileMeta = files && files[idx] ? files[idx] : null;
          const size = fileMeta && fileMeta.size != null ? fileMeta.size : 0;
          if (size && size / 1024 / 1024 > 10) {
            uni.showToast({ title: '图片大小不能超过10M', icon: 'none' });
            return;
          }
          const rawName = (fileMeta && (fileMeta.name || fileMeta.path)) || filePath || '';
          const baseName = String(rawName).split(/[/\\]/).pop() || ('image_' + Date.now() + '.jpg');
          return uploadAttachment(filePath, baseName).then((serverPath) => {
            const list = Array.isArray(this.formData.InspOrderImage) ? this.formData.InspOrderImage.slice() : [];
            list.push({
              AttachmentId: 0,
              SourceType: 'InspOrder',
              SourceId: this.formData.InspOrderId || 0,
              ServerPath: serverPath,
              FileName: baseName.replace(/\.[^.]+$/, '') || '图片',
              FileType: resolveFileExtension(baseName, 'image'),
              ServerFileName: '',
              Memo: '',
              url: filePath
            });
            this.$set(this.formData, 'InspOrderImage', list);
            uploaded += 1;
          });
        });
      });
      chain.then(() => {
        uni.hideLoading();
        this.inspImageUploading = false;
        if (uploaded > 0) {
          uni.showToast({ title: '上传成功', icon: 'success' });
        }
      }).catch(() => {
        uni.hideLoading();
        this.inspImageUploading = false;
        uni.showToast({ title: '上传失败，请重新上传', icon: 'none' });
      });
    },
    enterJudgeMode() {
      if (this.DisabledBtn(this.permJudge)) return;
      if (this.hasUnsavedChanges()) {
        this.type = 'error';
        this.message = '请先保存检验数据';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      this.isJudgeMode = true;
      this.judgeResult = this.resolveDefaultJudgeResult();
      this.applyNavTitle('判定');
    },
    resolveDefaultJudgeResult() {
      // 巡检：有不合格明细项时默认不合格
      if (isPatrolType(this.formData.InspType)) {
        const details = this.formData.InspOrderDetail || [];
        if (details.some((d) => Number(d.InspResult) === -1)) return -1;
        return null;
      }
      if (!this.isFqc) return null;
      const prev = resolveInspOrderResultValue(this.formData);
      if (prev != null && prev !== '' && Number(prev) !== 0) return Number(prev);
      const qualified = (this.InspOrderResultList || []).find((x) => x.DisplayName === '合格');
      return qualified ? Number(qualified.RawValue) : 1;
    },
    cancelJudgeMode() {
      this.isJudgeMode = false;
      this.judgeResult = null;
      this.applyNavTitle('检验');
    },
    submitJudge() {
      if (this.DisabledBtn(this.permJudge)) return;
      if (this.judgeResult == null || Number(this.judgeResult) === 0) {
        this.type = 'error';
        this.message = '请选择判定结果';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      this.judgeLoading = true;
      this.$http.get('/api/QualityMgmt/JudgeInspOrder?id=' + this.formData.InspOrderId + '&userId=' + uni.getStorageSync('UserId') + '&result=' + Number(this.judgeResult)).then((res) => {
        this.judgeLoading = false;
        if (this.$isApiSuccess(res)) {
          this.type = 'success';
          this.message = '判定成功';
          if (this.$refs.popup) this.$refs.popup.open();
          uni.$emit('refreshQualityList');
          setTimeout(() => { uni.navigateBack(); }, 800);
        } else {
          this.type = 'error';
          this.message = (this.$errorMsg && this.$errorMsg(this.$getApiBody(res))) || '判定失败';
          if (this.$refs.popup) this.$refs.popup.open();
        }
      }).catch(() => {
        this.judgeLoading = false;
      });
    },
    saveEdit() {
      const doc = this;
      if (!this.$refs.form || typeof this.$refs.form.validate !== 'function') {
        this.type = 'error';
        this.message = '表单未就绪';
        if (this.$refs.popup) this.$refs.popup.open();
        return;
      }
      this.$refs.form.validate().then(() => {
        if (doc.from === 'workOrderDetail' && !doc.formData.InspType) {
          doc.type = 'error';
          doc.message = '请选择质检类型';
          if (doc.$refs.popup) doc.$refs.popup.open();
          return;
        }
        if (!doc.formData.InspOrderDetail || doc.formData.InspOrderDetail.length === 0) {
          doc.type = 'error';
          doc.message = '请选择质检规程';
          if (doc.$refs.popup) doc.$refs.popup.open();
          return;
        }
        if (!doc.formData.Qty || Number(doc.formData.Qty) <= 0) {
          doc.type = 'error';
          doc.message = '检测数量不能为零';
          if (doc.$refs.popup) doc.$refs.popup.open();
          return;
        }
        if (doc.loadingSubmit) return;
        doc.loadingSubmit = true;
        const payload = doc.prepareFormDataForSave();
        payload.CreatedBy = uni.getStorageSync('UserId');
        payload.CreatedAt = doc.$moment().format('YYYY-MM-DD HH:mm:ss');
        // 建单/保存时按明细回写合格数，避免 QualifiedQty 空或 0 导致导出不良率 100%
        if (!doc.isFqc) {
          payload.QualifiedQty = doc.calcQualifiedQty(payload.InspOrderDetail || []);
        }
        const url = doc.operation === '编辑' ? '/api/QualityMgmt/UpdateInspOrder' : '/api/QualityMgmt/CreateInspOrder';
        doc.$http.post(url, JSON.stringify(payload)).then(res => {
          doc.loadingSubmit = false;
          if (doc.$isApiSuccess(res)) {
            doc.type = 'success';
            doc.message = '保存成功';
            if (doc.$refs.popup) doc.$refs.popup.open();
            uni.$emit('refreshQualityList');
            setTimeout(() => {
              uni.navigateBack();
            }, 800);
          } else {
            doc.type = 'error';
            doc.message = (doc.$errorMsg && doc.$errorMsg(doc.$getApiBody(res))) || doc.$getApiBody(res).Message || '保存失败';
            if (doc.$refs.popup) doc.$refs.popup.open();
          }
        }).catch(() => {
          doc.loadingSubmit = false;
        });
      }).catch(() => { });
    },
    deleteOrder() {
      if (!this.canDelete) return;
      const doc = this;
      uni.showModal({
        title: '提示',
        content: '确定删除该质检单吗？',
        success(res) {
          if (!res.confirm) return;
          doc.$http.get('/api/QualityMgmt/DeleteInspOrderById?id=' + doc.InspOrderId).then((res2) => {
            if (doc.$isApiSuccess(res2)) {
              doc.type = 'success';
              doc.message = '删除成功';
              if (doc.$refs.popup) doc.$refs.popup.open();
              uni.$emit('refreshQualityList');
              setTimeout(() => { uni.navigateBack(); }, 800);
            } else {
              doc.type = 'error';
              doc.message = doc.$errorMsg(doc.$getApiBody(res2));
              if (doc.$refs.popup) doc.$refs.popup.open();
            }
          }).catch(() => { });
        }
      });
    },
    doAction(type) {
      if (!type) return;
      if (type === 'check' && (this.formData.InspOrderStatus != 110 && this.formData.InspOrderStatus != '110')) return;
      if (type === 'uncheck' && (this.formData.InspOrderStatus != 200 && this.formData.InspOrderStatus != '200')) return;
      if (type === 'unjudge' && (this.formData.InspOrderStatus != 110 && this.formData.InspOrderStatus != '110')) return;
      const permKey = type === 'uncheck' ? this.permUnAudit : type === 'unjudge' ? this.permUnJudge : this.permAudit;
      if (this.DisabledBtn(permKey)) return;
      let url;
      let text;
      if (type === 'check') {
        url = '/api/QualityMgmt/ReviewInspOrder?id=' + this.formData.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
        text = '审核';
      } else if (type === 'uncheck') {
        url = '/api/QualityMgmt/UnReviewInspOrder?id=' + this.formData.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
        text = '撤审';
      } else if (type === 'unjudge') {
        url = '/api/QualityMgmt/UnJudgeInspOrder?id=' + this.formData.InspOrderId + '&userId=' + uni.getStorageSync('UserId');
        text = '取消判定';
      } else {
        return;
      }
      const doc = this;
      uni.showModal({
        title: doc.$t('Notice.Modal_Title'),
        content: '确定' + text + '吗？',
        success(res) {
          if (!res.confirm) return;
          doc.$http.get(url).then(res2 => {
            if (doc.$isApiSuccess(res2)) {
              doc.type = 'success';
              doc.message = text + doc.$t('Notice.Success');
              if (doc.$refs.popup) doc.$refs.popup.open();
              uni.$emit('refreshQualityList');
              setTimeout(() => { uni.navigateBack(); }, 800);
            } else {
              doc.type = 'error';
              doc.message = doc.$errorMsg(doc.$getApiBody(res2));
              if (doc.$refs.popup) doc.$refs.popup.open();
            }
          });
        }
      });
    }
  },
};
</script>

<style scoped>
	.container {
		min-height: 100%;
	}

	.insp-section {
		padding: 10px 0;
		font-size: 15px;
	}

	.section-title {
		position: relative;
		font-size: 15px;
		padding-left: 12px;
		height: 20px;
		line-height: 20px;
		box-sizing: border-box;
		font-weight: bold;
	}

	.section-title:before {
		content: "";
		position: absolute;
		left: 0;
		top: 2px;
		width: 4px;
		height: 16px;
		border-radius: 2px;
		background-color: var(--color-theme1);
	}

	.section-content {
		margin-top: 10px;
		background: var(--back-gray);
		padding: 10px;
		/* background: #fff; */
		/* border-radius: 8px; */
		/* padding: 10px 12px; */
		/* box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06); */
	}

	.property-item {
		display: flex;
		align-items: center;
		margin-bottom: 8px;
	}

	.property-item:last-child {
		margin-bottom: 0;
	}

	.property-name {
		width: 110px;
		flex-shrink: 0;
		font-size: 13px;
		color: #606266;
	}

	.property-key-star {
		width: 14px;
		flex-shrink: 0;
		font-size: 16px;
		color: #dc3040;
		line-height: 18px;
		margin-right: 4px;
	}

	.insp-card {
		background: #fff;
		border-radius: 2px;
		overflow: hidden;
		padding: 10px;
		/* box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06); */
	}

	.insp-card+.insp-card {
		margin-top: 10px;
	}

	.insp-card-header {
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: center;
		/* padding: 10px 12px; */
		/* background: var(--back-gray); */
		/* border-bottom: 1px solid #eee; */
	}

	.insp-card-defectnum {
		position: absolute;
		width: 20px;
		height: 20px;
		background: var(--color-theme1);
		color: #fff;
		border-radius: 50%;
		text-align: center;
		line-height: 20px;
	}

	.insp-card-title {
		padding-left: 22px;
		flex: 1;
		font-size: 14px;
		color: #333;
		font-weight: bold;
	}

	.insp-card-flag {
		width: 14px;
		flex-shrink: 0;
		font-size: 16px;
		color: #dc3040;
		line-height: 18px;
		margin-right: 4px;
	}

	.insp-card-body {}

	.target-row {
		display: flex;
		align-items: center;
		/* margin: 10px 0;  */
	}

	.target-cell {
		flex: 1;
		font-size: 13px;
		color: #666;
		display: flex;
		align-items: center;
		justify-content: space-between;
		box-sizing: border-box;
	}

	.target-key {
		color: #666;
		flex-shrink: 0;
		font-weight: bold;
	}

	.target-val {
		color: #333;
		flex: 1;
		/* text-align: right; */
		margin-left: 8px;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.target-sep {
		width: 30px;
		text-align: center;
		color: #666;
		font-size: 16px;
		flex-shrink: 0;
	}

	.header-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		position: relative;
	}

	.value-result-row {
		font-size: 14px;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.value-label {
		font-size: 14px;
		color: #606266;
		width: 50px;
		flex-shrink: 0;
	}

	.result-toggle {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.result-radio-row {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.result-radio-label {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		color: #606266;
		background: #fff;
	}

	.result-radio-label.unqualified.active,
	.result-radio-label.qualified.active {
		font-weight: 500;
	}

	.result-radio-label.unqualified {
		border-color: var(--color-theme1);
		color: var(--color-theme1);
		/* background: rgba(204, 0, 0, 0.08); */
	}

	.result-radio-label.qualified {
		border-color: var(--color-green);
		color: var(--color-green);
		/* background: rgba(103, 194, 58, 0.08); */
	}

	.result-radio-row>>>.uni-radio-input {
		margin: 0 !important;
	}

	.toggle-item {
		border: 1px solid #dcdfe6;
		border-radius: 16px;
		padding: 6px 12px;
		font-size: 13px;
		color: #606266;
		background: #fff;
	}

	.toggle-item.unqualified.active {
		border-color: var(--color-theme1);
		color: var(--color-theme1);
		background: rgba(204, 0, 0, 0.08);
	}

	.toggle-item.qualified.active {
		border-color: var(--color-green);
		color: var(--color-green);
		background: rgba(103, 194, 58, 0.08);
	}

	>>>.unqualified .uni-radio-input-checked {
		border-color: var(--color-theme1) !important;
		background-color: var(--color-theme1) !important;
	}

	>>>.qualified .uni-radio-input-checked {
		border-color: var(--color-green) !important;
		background-color: var(--color-green) !important;
	}

	.toggle-item.unqualified.active,
	.toggle-item.qualified.active {
		font-weight: 500;
	}

	.value-input {
		flex: 1;
	}

	.value-input-out-range /deep/ .uni-easyinput__content-input {
		color: #f7514a;
		font-weight: 600;
	}

	.value-input-out-range /deep/ .uni-easyinput__content {
		border-color: #f7514a;
		background-color: rgba(247, 81, 74, 0.06);
	}

	.defect-block {
		overflow: hidden;
		margin-top: 12px;
	}

	.defect-header {
		position: relative;
		display: flex;
		align-items: center;
		padding: 8px 10px;
		background: var(--back-gray);
		font-size: 16px;
		color: #333;
	}

	.defect-arrow {
		margin-right: 6px;
		display: inline-flex;
		align-items: center;
	}

	.defect-title {
		flex: 1;
		font-weight: bold;
	}

	.defect-count {
		color: #999;
		margin-right: 8px;
	}

	.defect-add {
		height: 24px;
		line-height: 24px;
		margin-left: 0px;
	}

	.defect-add i {
		font-size: 22px;
		color: #333;
		/* font-weight: bold; */
	}

	.defect-list {
		padding: 0 8px 8px 8px;
		background: var(--back-gray);
	}

	.defect-item {
		display: flex;
		align-items: center;
		position: relative;
		padding-left: 0;
	}

	.defect-item+.defect-item {
		margin-top: 8px;
	}

	.delete-item {
		position: static;
		transform: none;
		font-size: 18px;
		color: var(--color-theme1);
		width: 22px;
		height: 22px;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 6px;
	}

	.defect-name-underline {
		flex: 1;
		font-size: 14px;
		color: #333;
		text-decoration: underline;
		text-underline-offset: 6px;
		text-decoration-thickness: 1px;
		margin-right: 8px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		line-height: 30px;
	}

	.defect-qty {
		width: 80px;
		flex-shrink: 0;
	}

	.defect-empty {
		text-align: center;
		color: #999;
		font-size: 14px;
		margin-top: 10px;
		padding: 10px;
	}

	.state-item {
		position: relative;
		background-color: #fff;
		border-radius: var(--border-radius1);
		margin: auto;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff;
		width: auto;
		margin-left: 10px;
		padding: 0 8px;
	}

	/* //新建 */
	.state-item[state|="100"],
	.state-item-orange {
		background-color: var(--color-status-orange);
	}

	/* //等待 */
	.state-item[state|="200"] {
		background-color: var(--color-status-purple);
	}

	/* //执行 */
	.state-item[state|="210"],
	.state-item-green {
		background-color: var(--color-status-green);
	}

	/* //暂停 */
	.state-item[state|="220"] {
		background-color: var(--color-status-yellow);
	}

	/* //完成 */
	.state-item[state|="300"] {
		background-color: var(--color-status-blue);
	}

	/* //已关闭 */
	.top-state[state|="400"],
	.state-item-gray {
		background-color: var(--color-status-gray);
	}

	.state-item-red {
		background-color: var(--color-status-red);
	}

	.do-action-container {
		position: fixed;
		bottom: 0;
		height: 100px;
		width: 100%;
		z-index: 5;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: var(--back-gray);
		/* 苹果手机距离底部的安全距离 */
		padding-bottom: env(safe-area-inset-bottom);
	}

	.do-action-btn {
		width: 60px;
		height: 60px;
		text-align: center;
		color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
		border-radius: 2px;
		letter-spacing: 2px;
		margin: 0 10px;
		border-radius: 50%;
	}

	.do-action-btn[disabled|="1"] {
		/* opacity: 0.4; */
		background-color: #e4e4e4 !important;
		cursor: not-allowed;
	}

	.form-field-col {
		width: 50%;
		box-sizing: border-box;
	}

	.form-field-col--full {
		width: 100%;
	}

	.form-field-col .uni-forms-item,
	.uni-forms-item {
		width: 50%;
		box-sizing: border-box;
	}

	.form-field-col .uni-forms-item {
		width: 100%;
	}

	.insp-image-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		padding: 4px 0;
	}

	.insp-image-item,
	.insp-image-add {
		position: relative;
		width: 88px;
		height: 88px;
		border-radius: 6px;
		overflow: hidden;
		box-sizing: border-box;
	}

	.insp-image-thumb {
		width: 100%;
		height: 100%;
		background: #f5f5f5;
	}

	.insp-image-del {
		position: absolute;
		top: 0;
		right: 0;
		width: 22px;
		height: 22px;
		line-height: 20px;
		text-align: center;
		background: rgba(0, 0, 0, 0.55);
		color: #fff;
		font-size: 16px;
		border-bottom-left-radius: 6px;
	}

	.insp-image-add {
		border: 1px dashed #c0c4cc;
		background: #fafafa;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		color: #909399;
	}

	.insp-image-add-icon {
		font-size: 28px;
		line-height: 1;
		margin-bottom: 2px;
	}

	.insp-image-add-text {
		font-size: 12px;
		line-height: 1.2;
	}

	.no-data-out {
		/* background-color: var(--back-gray); */
		padding: 10px 0;
	}

	.data-out {
		/* background-color: var(--back-gray); */
		width: 100%;
		position: relative;
		overflow: auto;
		clear: both;
		box-sizing: border-box;
		padding: 10px 0;
		/* margin-bottom: 10px; */
	}

	.content-title {
		position: relative;
		font-size: 15px;
		padding-left: 12px;
		height: 20px;
		line-height: 20px;
		box-sizing: border-box;
		font-weight: bold;
		/* border-bottom: 1px solid #eaeaea; */
		/* margin-bottom: 6px; */
	}

	.content-title:before {
		content: "";
		position: absolute;
		left: 0;
		top: 2px;
		width: 4px;
		height: 16px;
		border-radius: 2px;
		background-color: var(--color-theme1);
	}

	.icon-add {
		position: relative;
		right: 0px;
		top: 4px;
		font-size: 24px;
		font-weight: normal;
	}

	.swipe-action-container {
		/* background: var(--back-gray); */
		padding: 10px;
	}

	.item-container {
		position: relative;
		width: 100%;
		margin-bottom: 10px;
		font-size: 15px;
		background: #fff;
		/* padding: 0 0 10px 0; */
	}

	.table-out {
		background-color: #fff;
		border-radius: 2px;
		width: 100%;
		position: relative;
		overflow: auto;
		clear: both;
		box-sizing: border-box;
		height: calc(100% - 10px);
		margin-top: 10px;
	}

	.table-out .item-container:last-child {
		margin-bottom: 0px;
	}

	.judge-footer {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		/* 高于检测项目表头 sticky(z-index:2)，向上展开的判定下拉才不会被盖住 */
		z-index: 10;
		overflow: visible;
		background: #fff;
		border-top: 1px solid #e4e7ed;
		box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
		box-sizing: border-box;
	}

	.judge-footer-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 12px;
		padding: 12px 16px;
		min-height: 56px;
		box-sizing: border-box;
	}

	.judge-result-group {
		display: flex;
		align-items: center;
		gap: 10px;
		flex: 1;
		min-width: 0;
	}

	.judge-result-label {
		font-size: 14px;
		font-weight: 500;
		color: #303133;
		flex-shrink: 0;
		white-space: nowrap;
	}

	.judge-result-select {
		width: 180px;
		flex-shrink: 0;
	}

	.judge-action-group {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-shrink: 0;
		margin-left: auto;
	}

	.judge-footer /deep/ .uni-stat__select,
	.judge-footer /deep/ .uni-stat-box,
	.judge-footer /deep/ .uni-select {
		width: 100%;
	}

	.judge-footer /deep/ .uni-select {
		height: 36px;
		min-height: 36px;
		border-radius: 6px;
		border-color: #dcdfe6;
		box-sizing: border-box;
	}

	.judge-footer /deep/ .uni-select__input-text {
		font-size: 14px;
		color: #606266;
	}

	.matrix-wrap {
		padding: 0;
		overflow: visible;
	}

	.section-content.matrix-wrap {
		overflow: visible;
	}

	.matrix-count-box {
		background: #fff;
		border: 1px solid #dcdfe6;
		border-radius: 4px;
		padding: 12px;
		margin-bottom: 12px;
		overflow: visible;
	}

	.matrix-type-chunk {
		margin-bottom: 12px;
		overflow: visible;
	}

	.matrix-type-chunk:last-child {
		margin-bottom: 0;
	}

	.matrix-h-scroll {
		flex: 1;
		width: 0;
		min-width: 0;
	}

	.matrix-h-scroll-head {
		height: auto;
	}

	.matrix-h-scroll-body {
		width: 100%;
	}

	.matrix-body-scroll-inner {
		width: max-content;
		min-width: 100%;
		box-sizing: border-box;
	}

	.matrix-body-split {
		align-items: flex-start;
	}

	.matrix-sn-col-fixed {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.matrix-col-stacks {
		display: flex;
		flex-direction: row;
		align-items: flex-start;
		gap: 8px;
	}

	.col-stack {
		display: flex;
		flex-direction: column;
		gap: 10px;
		flex-shrink: 0;
	}

	.matrix-row-slot {
		min-height: 36px;
		height: 36px;
		box-sizing: border-box;
	}

	.col-grid-string .matrix-row-slot {
		height: auto;
		min-height: 36px;
	}

	.sn-badge.matrix-row-slot {
		height: 36px;
		line-height: 34px;
	}

	.matrix-split-row {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.matrix-left-col {
		flex-shrink: 0;
		width: 64px;
	}

	.matrix-header-wrap {
		position: -webkit-sticky;
		position: sticky;
		top: 0;
		z-index: 2;
		background: #fff;
		border-bottom: 1px solid #dcdfe6;
	}

	/* #ifdef H5 */
	.matrix-header-wrap {
		top: var(--window-top, 44px);
	}

	/* #endif */

	.matrix-body-block .matrix-data-row,
	.matrix-body-scroll-inner .matrix-data-row {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 10px;
	}

	.matrix-body-scroll-inner .matrix-data-row:first-child {
		margin-top: 0;
	}

	.sn-badge-sticky {
		position: -webkit-sticky;
		position: sticky;
		left: 0;
		z-index: 1;
		background: #fff;
		box-shadow: 4px 0 6px -4px rgba(0, 0, 0, 0.08);
	}

	.matrix-table {
		width: max-content;
		min-width: 100%;
		box-sizing: border-box;
	}

	.matrix-header-row,
	.matrix-data-row {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.matrix-data-row {
		margin-top: 0;
		align-items: center;
	}

	.meta-label-col,
	.sn-spacer {
		flex-shrink: 0;
		width: 64px;
	}

	.sn-spacer {
		height: 28px;
	}

	.meta-label {
		text-align: right;
		padding-right: 4px;
		white-space: nowrap;
		font-size: 12px;
	}

	.meta-val {
		text-align: center;
		word-break: break-all;
		font-size: 12px;
	}

	.sn-badge {
		flex-shrink: 0;
		width: 64px;
		height: 28px;
		line-height: 26px;
		text-align: center;
		border: 1px solid #dcdfe6;
		border-radius: 4px;
		color: #606266;
		font-size: 14px;
		box-sizing: border-box;
	}

	.section-divider {
		margin: 10px 0 0;
		border-top: 1px solid #dcdfe6;
	}

	.meta-label-col {
		display: flex;
		flex-direction: column;
	}

	.meta-label,
	.meta-val {
		min-height: 22px;
		line-height: 22px;
		color: #606266;
		box-sizing: border-box;
	}

	.meta-val-name {
		font-weight: 600;
		color: #303133;
	}

	.optional-insp-tag {
		font-size: 11px;
		font-weight: normal;
		color: #909399;
	}

	.col-grid {
		flex: none;
		display: grid;
		gap: 8px;
	}

	.col-header {
		text-align: center;
		width: 100%;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
	}

	.item-name {
		font-size: 14px;
		font-weight: 600;
		color: #303133;
		line-height: 1.4;
		word-break: break-all;
	}

	.col-cell {
		width: 100%;
		box-sizing: border-box;
		display: flex;
		justify-content: center;
		align-items: center;
		overflow: hidden;
	}

	.col-cell /deep/ .uni-easyinput,
	.col-cell /deep/ .uni-easyinput__content {
		height: 36px;
		min-height: 36px;
	}

	.col-cell /deep/ .uni-easyinput__content-input {
		height: 36px;
		min-height: 36px;
	}

	.col-grid-string .col-cell {
		width: 100%;
		justify-content: stretch;
	}

	.cell-input {
		width: 100%;
	}

	.cell-input-native {
		box-sizing: border-box;
		height: 36px;
		padding: 0 8px;
		border: 1px solid #e5e5e5;
		border-radius: 4px;
		background: #fff;
		font-size: 14px;
		color: #333;
	}

	.cell-input-native.cell-input-out-range {
		color: #f7514a;
		font-weight: 600;
		border-color: #f7514a;
		background-color: rgba(247, 81, 74, 0.06);
	}

	.cell-input-out-range /deep/ .uni-easyinput__content-input {
		color: #f7514a;
		font-weight: 600;
	}

	.cell-input-out-range /deep/ .uni-easyinput__content {
		border-color: #f7514a;
		background-color: rgba(247, 81, 74, 0.06);
	}

	.string-cell {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 10px;
		width: 100%;
	}

	.string-cell .cell-input {
		flex: 1;
		min-width: 0;
	}

	.matrix-result-btns {
		display: flex;
		gap: 8px;
		font-size: 13px;
		flex-shrink: 0;
	}

	.bool-group {
		justify-content: center;
		flex-wrap: wrap;
		width: 100%;
	}

	.bool-group.is-picked .matrix-ng:not(.active),
	.bool-group.is-picked .matrix-ok:not(.active) {
		opacity: 0.35;
	}

	.string-result {
		white-space: nowrap;
	}

	.matrix-ng,
	.matrix-ok {
		padding: 2px 8px;
		border-radius: 12px;
		border: 1px solid #dcdfe6;
		color: #666;
	}

	.matrix-ng.active {
		color: var(--color-theme1);
		border-color: var(--color-theme1);
		background: rgba(167, 33, 38, 0.08);
	}

	.matrix-ok.active {
		color: var(--color-green);
		border-color: var(--color-green);
		background: rgba(103, 194, 58, 0.08);
	}

	.judge-confirm-btn,
	.judge-cancel-btn {
		margin: 0 !important;
		height: 36px;
		line-height: 36px;
		font-size: 14px;
		border-radius: 6px !important;
		padding: 0 20px;
		min-width: 80px;
	}

	.judge-confirm-btn {
		background-color: var(--color-status-orange) !important;
		color: #fff !important;
	}

	.judge-cancel-btn {
		background-color: #fff !important;
		color: #606266 !important;
		border: 1px solid #dcdfe6 !important;
	}

	.fqc-defect-section {
		padding: 10px 20px 0;
	}

	.section-title-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 8px;
	}

	.section-title-row .section-title {
		font-size: 15px;
		font-weight: 600;
		color: #333;
	}

	.fqc-result-section {
		position: fixed;
		left: 0;
		right: 0;
		bottom: calc(100px + env(safe-area-inset-bottom));
		padding: 12px 20px;
		background: #fff;
		z-index: 4;
	}

	.fqc-result-value {
		font-size: 15px;
		font-weight: 600;
		color: #333;
	}

	.fqc-result-value.fqc-result-ok {
		color: var(--color-status-green, #32ce7b);
	}

	.fqc-result-value.fqc-result-ng {
		color: var(--color-status-red, #f7514a);
	}

	.fqc-result-stamp {
		position: fixed;
		left: 50%;
		bottom: calc(150px + env(safe-area-inset-bottom));
		width: 76px;
		height: 76px;
		transform: translateX(-50%) rotate(-24deg);
		opacity: 0.92;
		pointer-events: none;
		z-index: 4;
	}

	.fqc-result-stamp.insp-result-stamp-ok {
		color: var(--color-status-green, #32ce7b);
	}

	.fqc-result-stamp.insp-result-stamp-ng {
		color: var(--color-status-red, #f7514a);
	}

	.fqc-stamp-ring {
		position: relative;
		width: 100%;
		height: 100%;
		border-radius: 50%;
		border: 2px solid currentColor;
		box-sizing: border-box;
		box-shadow: inset 0 0 0 1px currentColor;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 6px 4px;
	}

	.fqc-stamp-stars {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		line-height: 1;
	}

	.fqc-stamp-star {
		font-size: 8px;
		line-height: 1;
		margin: 0 2px;
		color: currentColor;
	}

	.fqc-stamp-label {
		min-width: 58px;
		max-width: 66px;
		padding: 4px 5px;
		border: 2px solid currentColor;
		border-radius: 4px;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.78);
		margin: 2px 0;
	}

	.fqc-stamp-text {
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 1px;
		line-height: 1.15;
		white-space: nowrap;
		color: currentColor;
	}

	.mini-btn {
		font-size: 13px;
		padding: 0 12px;
		height: 28px;
		line-height: 28px;
		margin: 0;
		background: #fff;
		border: 1px solid #dc3040;
		color: #dc3040;
		border-radius: 14px;
	}

	.mini-btn:after {
		border: none;
	}

	.fqc-defect-row {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 8px;
	}

	.fqc-defect-main {
		flex: 1;
		min-width: 0;
		padding: 8px 10px;
		border: 1px solid #e5e5e5;
		border-radius: 4px;
		background: #fafafa;
		font-size: 13px;
	}

	.fqc-defect-qty {
		width: 90px;
		flex-shrink: 0;
	}

	.fqc-defect-qty-text {
		width: 90px;
		text-align: center;
		font-size: 13px;
	}

	.fqc-defect-del {
		color: #dc3040;
		font-size: 13px;
		padding: 0 4px;
	}

	.defect-picker-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.45);
		z-index: 99999;
		display: flex;
		align-items: flex-end;
	}

	.defect-picker-panel {
		width: 100%;
		max-height: 70%;
		background: #fff;
		border-top-left-radius: 10px;
		border-top-right-radius: 10px;
		padding: 12px 0 calc(12px + env(safe-area-inset-bottom));
		box-sizing: border-box;
	}

	.defect-picker-title {
		text-align: center;
		font-weight: 600;
		font-size: 15px;
		padding-bottom: 8px;
	}

	.defect-picker-handle.handle-container,
	.defect-picker-panel .handle-container {
		position: relative;
		width: 100%;
		height: 30px;
		padding: 0 10px;
		box-sizing: border-box;
		margin-bottom: 8px;
	}

	.defect-picker-panel .input-container {
		position: relative;
		width: calc(100% - 60px);
		height: 100%;
		border-radius: 5px;
		box-sizing: border-box;
		background-color: #ededed;
	}

	.defect-picker-panel .icon2 {
		font-size: 19px;
		position: absolute;
		top: 0;
		right: 10px;
		color: #333;
		height: 30px;
		line-height: 30px;
	}

	.defect-picker-panel .input1 {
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

	.defect-picker-list {
		max-height: 42vh;
	}

	.defect-picker-item {
		padding: 12px 16px;
		border-bottom: 1px solid #f0f0f0;
		font-size: 14px;
	}

	.defect-picker-item.is-active {
		color: #dc3040;
		background: rgba(220, 48, 64, 0.06);
	}

	.defect-picker-empty {
		text-align: center;
		color: #999;
		padding: 24px;
	}
</style>