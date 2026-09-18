let Audit = "Audit"//审核和撤审-用Audit
let Publish = "Audit"//发布和取消发布-用Audit
let Add = "Edit"//添加-用Edit
let Edit = "Edit"//编辑-用Edit
let Delete = "Edit"//删除-用Edit
let View = "View"//查看-用View
let Exec = "Exec"//调度-用Exec

let ModuleFunctionJson = {
  "BAS.Enterprise.Edit": "BAS.Enterprise." + Edit,
  "BAS.Enterprise.View": "BAS.Enterprise." + View,

  "BAS.Factory.Add": "BAS.Factory." + Add,
  "BAS.Factory.Edit": "BAS.Factory." + Edit,
  "BAS.Factory.Delete": "BAS.Factory." + Delete,
  "BAS.Factory.View": "BAS.Factory." + View,
  
  "BAS.Site.Add": "BAS.Site." + Add,
  "BAS.Site.Edit": "BAS.Site." + Edit,
  "BAS.Site.Delete": "BAS.Site." + Delete,
  "BAS.Site.View": "BAS.Site." + View,

  "BAS.Area.Add": "BAS.Area." + Add,
  "BAS.Area.Edit": "BAS.Area." + Edit,
  "BAS.Area.Delete": "BAS.Area." + Delete,
  "BAS.Area.View": "BAS.Area." + View,

  "BAS.WorkCenter.Add": "BAS.WorkCenter." + Add,
  "BAS.WorkCenter.Edit": "BAS.WorkCenter." + Edit,
  "BAS.WorkCenter.Delete": "BAS.WorkCenter." + Delete,
  "BAS.WorkCenter.View": "BAS.WorkCenter." + View,
  
  "BAS.Storage.Add": "BAS.Storage." + Add,
  "BAS.Storage.Edit": "BAS.Storage." + Edit,
  "BAS.Storage.Delete": "BAS.Storage." + Delete,
  "BAS.Storage.View": "BAS.Storage." + View,

  "BAS.Warehouse.Add": "BAS.Warehouse." + Add,
  "BAS.Warehouse.Edit": "BAS.Warehouse." + Edit,
  "BAS.Warehouse.Delete": "BAS.Warehouse." + Delete,
  "BAS.Warehouse.View": "BAS.Warehouse." + View,

  "BAS.Unit.Add": "BAS.Unit." + Add,
  "BAS.Unit.Edit": "BAS.Unit." + Edit,
  "BAS.Unit.Delete": "BAS.Unit." + Delete,
  "BAS.Unit.View": "BAS.Unit." + View,

  "BAS.Inventory.Add": "BAS.Inventory." + Add,
  "BAS.Inventory.Edit": "BAS.Inventory." + Edit,
  "BAS.Inventory.Delete": "BAS.Inventory." + Delete,
  "BAS.Inventory.View": "BAS.Inventory." + View,

  "BAS.Customer.Add": "BAS.Customer." + Add,
  "BAS.Customer.Edit": "BAS.Customer." + Edit,
  "BAS.Customer.Delete": "BAS.Customer." + Delete,
  "BAS.Customer.View": "BAS.Customer." + View,

  "BAS.Supplier.Add": "BAS.Supplier." + Add,
  "BAS.Supplier.Edit": "BAS.Supplier." + Edit,
  "BAS.Supplier.Delete": "BAS.Supplier." + Delete,
  "BAS.Supplier.View": "BAS.Supplier." + View,

  "BAS.WorkGroup.Add": "BAS.WorkGroup." + Add,
  "BAS.WorkGroup.Edit": "BAS.WorkGroup." + Edit,
  "BAS.WorkGroup.Delete": "BAS.WorkGroup." + Delete,
  "BAS.WorkGroup.View": "BAS.WorkGroup." + View,

  "BAS.WorkShift.Add": "BAS.WorkShift." + Add,
  "BAS.WorkShift.Edit": "BAS.WorkShift." + Edit,
  "BAS.WorkShift.Delete": "BAS.WorkShift." + Delete,
  "BAS.WorkShift.View": "BAS.WorkShift." + View,

  "WOM.MfgOrder.Add": "WOM.MfgOrder." + Add,
  "WOM.MfgOrder.Edit": "WOM.MfgOrder." + Edit,
  "WOM.MfgOrder.Audit": "WOM.MfgOrder." + Audit,
  "WOM.MfgOrder.Delete": "WOM.MfgOrder." + Delete,
  "WOM.MfgOrder.View": "WOM.MfgOrder." + View,

  "WOM.WorkOrderMgmt.Add": "WOM.WorkOrderMgmt." + Add,
  "WOM.WorkOrderMgmt.Edit": "WOM.WorkOrderMgmt." + Edit,
  "WOM.WorkOrderMgmt.Audit": "WOM.WorkOrderMgmt." + Audit,
  "WOM.WorkOrderMgmt.Exec": "WOM.WorkOrderMgmt." + Exec,
  "WOM.WorkOrderMgmt.Delete": "WOM.WorkOrderMgmt." + Delete,
  "WOM.WorkOrderMgmt.View": "WOM.WorkOrderMgmt." + View,

  "WOM.MfgCpltOrder.Add": "WOM.MfgCpltOrder." + Add,
  "WOM.MfgCpltOrder.Edit": "WOM.MfgCpltOrder." + Edit,
  "WOM.MfgCpltOrder.Audit": "WOM.MfgCpltOrder." + Audit,
  "WOM.MfgCpltOrder.Delete": "WOM.MfgCpltOrder." + Delete,
  "WOM.MfgCpltOrder.View": "WOM.MfgCpltOrder." + View,

  "WOM.Achievement.View": "WOM.Achievement." + View,

  "WOM.Punctuality.View": "WOM.Punctuality." + View,
  
  "WOM.Statistics.View": "WOM.Statistics." + View,

  "EQP.Equipment.Add": "EQP.Equipment." + Add,
  "EQP.Equipment.Edit": "EQP.Equipment." + Edit,
  "EQP.Equipment.Delete": "EQP.Equipment." + Delete,
  "EQP.Equipment.View": "EQP.Equipment." + View,

  "EQP.EqInspOrder.Add": "EQP.EqInspOrder." + Add,
  "EQP.EqInspOrder.Edit": "EQP.EqInspOrder." + Edit,
  "EQP.EqInspOrder.Delete": "EQP.EqInspOrder." + Delete,
  "EQP.EqInspOrder.Exec": "EQP.EqInspOrder." + Exec,
  "EQP.EqInspOrder.View": "EQP.EqInspOrder." + View,

  "EQP.EqMaintOrder.Add": "EQP.EqMaintOrder." + Add,
  "EQP.EqMaintOrder.Edit": "EQP.EqMaintOrder." + Edit,
  "EQP.EqMaintOrder.Delete": "EQP.EqMaintOrder." + Delete,
  "EQP.EqMaintOrder.Exec": "EQP.EqMaintOrder." + Exec,
  "EQP.EqMaintOrder.View": "EQP.EqMaintOrder." + View,

  "EQP.EqRepairReq.Add": "EQP.EqRepairReq." + Add,
  "EQP.EqRepairReq.Edit": "EQP.EqRepairReq." + Edit,
  "EQP.EqRepairReq.Delete": "EQP.EqRepairReq." + Delete,
  "EQP.EqRepairReq.Audit": "EQP.EqRepairReq." + Audit,
  "EQP.EqRepairReq.View": "EQP.EqRepairReq." + View,

  "EQP.EqFailure.Add": "EQP.EqFailure." + Add,
  "EQP.EqFailure.Edit": "EQP.EqFailure." + Edit,
  "EQP.EqFailure.Delete": "EQP.EqFailure." + Delete,
  "EQP.EqFailure.View": "EQP.EqFailure." + View,

  "EQP.Debug.Add": "EQP.Debug." + Add,
  "EQP.Debug.Edit": "EQP.Debug." + Edit,
  "EQP.Debug.Delete": "EQP.Debug." + Delete,
  "EQP.Debug.View": "EQP.Debug." + View,

  "EQP.UpDownMold.Add": "EQP.UpDownMold." + Add,
  "EQP.UpDownMold.Edit": "EQP.UpDownMold." + Edit,
  "EQP.UpDownMold.Delete": "EQP.UpDownMold." + Delete,
  "EQP.UpDownMold.View": "EQP.UpDownMold." + View,

  "EQP.Specification.Add": "EQP.Specification." + Add,
  "EQP.Specification.Edit": "EQP.Specification." + Edit,
  "EQP.Specification.Delete": "EQP.Specification." + Delete,
  "EQP.Specification.View": "EQP.Specification." + View,

  "EQP.MaintenanceOrder.Add": "EQP.MaintenanceOrder." + Add,
  "EQP.MaintenanceOrder.Edit": "EQP.MaintenanceOrder." + Edit,
  "EQP.MaintenanceOrder.Delete": "EQP.MaintenanceOrder." + Delete,
  "EQP.MaintenanceOrder.View": "EQP.MaintenanceOrder." + View,

  "EQP.Failure.Add": "EQP.Failure." + Add,
  "EQP.Failure.Edit": "EQP.Failure." + Edit,
  "EQP.Failure.Delete": "EQP.Failure." + Delete,
  "EQP.Failure.View": "EQP.Failure." + View,

  "EQP.RepairOrder.Add": "EQP.RepairOrder." + Add,
  "EQP.RepairOrder.Edit": "EQP.RepairOrder." + Edit,
  "EQP.RepairOrder.Delete": "EQP.RepairOrder." + Delete,
  "EQP.RepairOrder.View": "EQP.RepairOrder." + View,
  
  "EQP.ParameterChangedRecord.View": "EQP.ParameterChangedRecord." + View,
  
  "EQP.AlarmRecord.View": "EQP.AlarmRecord." + View,
  
  "EQP.OeeRate.View": "EQP.OeeRate." + View,
  
  "EQP.Achievement.View": "EQP.Achievement." + View,
  
  "EQP.ProcessRecord.View": "EQP.ProcessRecord." + View,

  "MLD.Mold.Add": "MLD.Mold." + Add,
  "MLD.Mold.Edit": "MLD.Mold." + Edit,
  "MLD.Mold.Delete": "MLD.Mold." + Delete,
  "MLD.Mold.View": "MLD.Mold." + View,

  "MLD.Specification.Add": "MLD.Specification." + Add,
  "MLD.Specification.Edit": "MLD.Specification." + Edit,
  "MLD.Specification.Delete": "MLD.Specification." + Delete,
  "MLD.Specification.View": "MLD.Specification." + View,

  "MLD.MaintenanceOrder.Add": "MLD.MaintenanceOrder." + Add,
  "MLD.MaintenanceOrder.Edit": "MLD.MaintenanceOrder." + Edit,
  "MLD.MaintenanceOrder.Delete": "MLD.MaintenanceOrder." + Delete,
  "MLD.MaintenanceOrder.View": "MLD.MaintenanceOrder." + View,

  "MLD.Failure.Add": "MLD.Failure." + Add,
  "MLD.Failure.Edit": "MLD.Failure." + Edit,
  "MLD.Failure.Delete": "MLD.Failure." + Delete,
  "MLD.Failure.View": "MLD.Failure." + View,

  "MLD.RepairOrder.Add": "MLD.RepairOrder." + Add,
  "MLD.RepairOrder.Edit": "MLD.RepairOrder." + Edit,
  "MLD.RepairOrder.Delete": "MLD.RepairOrder." + Delete,
  "MLD.RepairOrder.View": "MLD.RepairOrder." + View,

  "MLD.StockIn.Add": "MLD.StockIn." + Add,
  "MLD.StockIn.Edit": "MLD.StockIn." + Edit,
  "MLD.StockIn.Delete": "MLD.StockIn." + Delete,
  "MLD.StockIn.View": "MLD.StockIn." + View,

  "MLD.StockOut.Add": "MLD.StockOut." + Add,
  "MLD.StockOut.Edit": "MLD.StockOut." + Edit,
  "MLD.StockOut.Delete": "MLD.StockOut." + Delete,
  "MLD.StockOut.View": "MLD.StockOut." + View,

  "MLD.StockAccount.Add": "MLD.StockAccount." + Add,
  "MLD.StockAccount.Edit": "MLD.StockAccount." + Edit,
  "MLD.StockAccount.Delete": "MLD.StockAccount." + Delete,
  "MLD.StockAccount.View": "MLD.StockAccount." + View,

  "MLD.TurnoverRate.View": "MLD.TurnoverRate." + View,

  "MLD.AchievementRate.View": "MLD.AchievementRate." + View,

  "MLD.LifeAnalysis.View": "MLD.LifeAnalysis." + View,

  "TLM.ToolingSetupRecord.Add": "TLM.ToolingSetupRecord." + Add,
  "TLM.ToolingSetupRecord.Edit": "TLM.ToolingSetupRecord." + Edit,
  "TLM.ToolingSetupRecord.Delete": "TLM.ToolingSetupRecord." + Delete,
  "TLM.ToolingSetupRecord.View": "TLM.ToolingSetupRecord." + View,

  "TLM.ToolingCurrentStock.View": "TLM.ToolingCurrentStock." + View,
  "TLM.ToolingCurrentStock.Add": "TLM.ToolingCurrentStock." + Add,
  "TLM.ToolingCurrentStock.Edit": "TLM.ToolingCurrentStock." + Edit,
  "TLM.ToolingCurrentStock.Delete": "TLM.ToolingCurrentStock." + Delete,

  "TLM.ToolingStockInRecord.Add": "TLM.ToolingStockInRecord." + Add,
  "TLM.ToolingStockInRecord.Edit": "TLM.ToolingStockInRecord." + Edit,
  "TLM.ToolingStockInRecord.Delete": "TLM.ToolingStockInRecord." + Delete,
  "TLM.ToolingStockInRecord.View": "TLM.ToolingStockInRecord." + View,

  "TLM.ToolingStockOutRecord.Add": "TLM.ToolingStockOutRecord." + Add,
  "TLM.ToolingStockOutRecord.Edit": "TLM.ToolingStockOutRecord." + Edit,
  "TLM.ToolingStockOutRecord.Delete": "TLM.ToolingStockOutRecord." + Delete,
  "TLM.ToolingStockOutRecord.View": "TLM.ToolingStockOutRecord." + View,

  "TLM.ToolingStockRecord.Add": "TLM.ToolingStockRecord." + Add,
  "TLM.ToolingStockRecord.Edit": "TLM.ToolingStockRecord." + Edit,
  "TLM.ToolingStockRecord.Delete": "TLM.ToolingStockRecord." + Delete,
  "TLM.ToolingStockRecord.View": "TLM.ToolingStockRecord." + View,

  "ENM.Energy.Add": "ENM.Energy." + Add,
  "ENM.Energy.Edit": "ENM.Energy." + Edit,
  "ENM.Energy.Delete": "ENM.Energy." + Delete,
  "ENM.Energy.View": "ENM.Energy." + View,

  "ENM.Meter.Add": "ENM.Meter." + Add,
  "ENM.Meter.Edit": "ENM.Meter." + Edit,
  "ENM.Meter.Delete": "ENM.Meter." + Delete,
  "ENM.Meter.View": "ENM.Meter." + View,

  "ENM.MeterManualReading.Add": "ENM.MeterManualReading." + Add,
  "ENM.MeterManualReading.Edit": "ENM.MeterManualReading." + Edit,
  "ENM.MeterManualReading.Delete": "ENM.MeterManualReading." + Delete,
  "ENM.MeterManualReading.View": "ENM.MeterManualReading." + View,
  
  "ENM.MultiLevelConsumption.View": "ENM.MultiLevelConsumption." + View,
  
  "ENM.TraceabilityAnalysis.View": "ENM.TraceabilityAnalysis." + View,
  
  "ENM.BalanceAnalysis.View": "ENM.BalanceAnalysis." + View,

  "ALM.Setting.Add": "ALM.Setting." + Add,
  "ALM.Setting.Edit": "ALM.Setting." + Edit,
  "ALM.Setting.Delete": "ALM.Setting." + Delete,
  "ALM.Setting.View": "ALM.Setting." + View,

  "QCM.InspOrder.Add": "QCM.InspOrder." + Add,
  "QCM.InspOrder.Edit": "QCM.InspOrder." + Edit,
  "QCM.InspOrder.Delete": "QCM.InspOrder." + Delete,
  "QCM.InspOrder.Audit": "QCM.InspOrder." + Audit,
  "QCM.InspOrder.View": "QCM.InspOrder." + View,

  "QCM.IPQCOrder.Add": "QCM.IPQCOrder." + Add,
  "QCM.IPQCOrder.Edit": "QCM.IPQCOrder." + Edit,
  "QCM.IPQCOrder.Delete": "QCM.IPQCOrder." + Delete,
  "QCM.IPQCOrder.Audit": "QCM.IPQCOrder." + Audit,
  "QCM.IPQCOrder.View": "QCM.IPQCOrder." + View,

  "QCM.FQCOrder.Add": "QCM.FQCOrder." + Add,
  "QCM.FQCOrder.Edit": "QCM.FQCOrder." + Edit,
  "QCM.FQCOrder.Delete": "QCM.FQCOrder." + Delete,
  "QCM.FQCOrder.Audit": "QCM.FQCOrder." + Audit,
  "QCM.FQCOrder.View": "QCM.FQCOrder." + View,

  "ALM.Record.Add": "ALM.Record." + Add,
  "ALM.Record.Edit": "ALM.Record." + Edit,
  "ALM.Record.Delete": "ALM.Record." + Delete,
  "ALM.Record.View": "ALM.Record." + View,

  "ADN.Andon.Add": "ADN.Andon." + Add,
  "ADN.Andon.Edit": "ADN.Andon." + Edit,
  "ADN.Andon.Delete": "ADN.Andon." + Delete,
  "ADN.Andon.View": "ADN.Andon." + View,

  "ADN.Analysis.View": "ADN.Analysis." + View,

  "ADN.ResponseRate.View": "ADN.ResponseRate." + View,

  "IOT.Config.Add": "IOT.Config." + Add,
  "IOT.Config.Edit": "IOT.Config." + Edit,
  "IOT.Config.Delete": "IOT.Config." + Delete,
  "IOT.Config.View": "IOT.Config." + View,

  "IOT.Monitor.Add": "IOT.Monitor." + Add,
  "IOT.Monitor.Edit": "IOT.Monitor." + Edit,
  "IOT.Monitor.Delete": "IOT.Monitor." + Delete,
  "IOT.Monitor.View": "IOT.Monitor." + View,

  "IOT.SerDiagnosis.Add": "IOT.SerDiagnosis." + Add,
  "IOT.SerDiagnosis.Edit": "IOT.SerDiagnosis." + Edit,
  "IOT.SerDiagnosis.Delete": "IOT.SerDiagnosis." + Delete,
  "IOT.SerDiagnosis.View": "IOT.SerDiagnosis." + View,

  "IOT.Log.Add": "IOT.Log." + Add,
  "IOT.Log.Edit": "IOT.Log." + Edit,
  "IOT.Log.Delete": "IOT.Log." + Delete,
  "IOT.Log.View": "IOT.Log." + View,

  "SYS.Acl.Add": "SYS.Acl." + Add,
  "SYS.Acl.Edit": "SYS.Acl." + Edit,
  "SYS.Acl.Delete": "SYS.Acl." + Delete,
  "SYS.Acl.View": "SYS.Acl." + View,

  "SYS.OrderNO.Add": "SYS.OrderNO." + Add,
  "SYS.OrderNO.Edit": "SYS.OrderNO." + Edit,
  "SYS.OrderNO.Delete": "SYS.OrderNO." + Delete,
  "SYS.OrderNO.View": "SYS.OrderNO." + View,

  "SYS.Dictionary.Add": "SYS.Dictionary." + Add,
  "SYS.Dictionary.Edit": "SYS.Dictionary." + Edit,
  "SYS.Dictionary.Delete": "SYS.Dictionary." + Delete,
  "SYS.Dictionary.View": "SYS.Dictionary." + View,

  "SYS.Board.Add": "SYS.Board." + Add,
  "SYS.Board.Edit": "SYS.Board." + Edit,
  "SYS.Board.Delete": "SYS.Board." + Delete,
  "SYS.Board.View": "SYS.Board." + View,

  "SYS.Subtitle.Add": "SYS.Subtitle." + Add,
  "SYS.Subtitle.Edit": "SYS.Subtitle." + Edit,
  "SYS.Subtitle.Delete": "SYS.Subtitle." + Delete,
  "SYS.Subtitle.View": "SYS.Subtitle." + View,

  "SYS.SystemSetting.Add": "SYS.SystemSetting." + Add,
  "SYS.SystemSetting.Edit": "SYS.SystemSetting." + Edit,
  "SYS.SystemSetting.Delete": "SYS.SystemSetting." + Delete,
  "SYS.SystemSetting.View": "SYS.SystemSetting." + View,
  
  "SYS.NetWork.Add": "SYS.NetWork." + Add,
  "SYS.NetWork.Edit": "SYS.NetWork." + Edit,
  "SYS.NetWork.Delete": "SYS.NetWork." + Delete,
  "SYS.NetWork.View": "SYS.NetWork." + View,
}
export default ModuleFunctionJson