(function () {
  // 模拟“基础数据 → 检测公司”的动态有效数据源，不作为设备模块固定枚举维护。
  const testingCompanies = [
    { id:'company_001', name:'海康检测有限公司' },
    { id:'company_002', name:'中电科检测技术有限公司' },
    { id:'company_003', name:'华测检测认证集团' },
    { id:'company_004', name:'广东省建筑科学研究院' }
  ];

  const equipment = [
    { id:'DE20260601002', name:'超声波测厚仪', model:'UTM-1200', dept:'市政桥梁', status:'空闲', enabled:'启用', checkDate:'2026-05-18', valid:'2027-05-17', cert:'JD20260518002', created:'2026-04-10 09:15', maker:'武汉中科仪器有限公司', factoryNo:'UTM26-0418', currentNo:'ZB-CS-002', hasHistory:true },
    { id:'DE20260601007', name:'激光测距仪', model:'LM-80', dept:'材料', status:'占用', enabled:'启用', checkDate:'2026-04-20', valid:'2027-04-19', cert:'JD20260420007', created:'2026-04-11 10:22', maker:'湖北精测科技有限公司', factoryNo:'LM80-2607', currentNo:'ZB-JG-007', hasHistory:true },
    { id:'DE20260501009', name:'钢筋扫描仪', model:'RC-800', dept:'地基', status:'空闲', enabled:'启用', checkDate:'2026-03-28', valid:'2027-03-27', cert:'JD20260328009', created:'2026-03-20 11:03', maker:'北京智检设备有限公司', factoryNo:'RC8-250109', currentNo:'ZB-GJ-009', hasHistory:true },
    { id:'DE20260501012', name:'回弹仪', model:'HT225-A', dept:'钢结构', status:'维修', enabled:'启用', checkDate:'2026-03-28', valid:'2027-03-27', cert:'JD20260328012', created:'2026-03-18 14:30', maker:'山东鲁测仪器有限公司', factoryNo:'HT225-512', currentNo:'ZB-HT-012', hasHistory:true },
    { id:'DE20260501018', name:'全站仪', model:'TS-07', dept:'市政桥梁', status:'检定', enabled:'启用', checkDate:'2026-05-25', valid:'2027-05-24', cert:'JD20260525018', created:'2026-03-22 16:45', maker:'南方测绘科技有限公司', factoryNo:'TS07-0518', currentNo:'ZB-QZ-018', hasHistory:true },
    { id:'DE20260401006', name:'数显扭矩扳手', model:'STW-200', dept:'材料', status:'空闲', enabled:'禁用', checkDate:'2026-02-10', valid:'2027-02-09', cert:'JD20260210006', created:'2026-02-28 09:50', maker:'上海恒准工具有限公司', factoryNo:'STW26-006', currentNo:'ZB-NJ-006', hasHistory:true },
    { id:'DE20260401007', name:'裂缝测宽仪', model:'CK-102', dept:'钢结构', status:'报废', enabled:'禁用', checkDate:'2025-12-05', valid:'2026-12-04', cert:'JD20251205007', created:'2025-12-06 08:59', maker:'南京测科仪器有限公司', factoryNo:'CK102-007', currentNo:'ZB-LF-007', hasHistory:true },
    { id:'DE20260301008', name:'混凝土强度仪', model:'REB-530', dept:'市政桥梁', status:'空闲', enabled:'启用', checkDate:'2026-01-12', valid:'2027-01-11', cert:'JD20260112008', created:'2026-01-15 13:40', maker:'武汉中科仪器有限公司', factoryNo:'REB530-308', currentNo:'ZB-HN-008', hasHistory:false },
    { id:'DE202608310012', name:'裂缝深度仪', model:'FD-500', dept:'钢结构', status:'丢失', enabled:'禁用', checkDate:'2026-06-18', valid:'2027-06-17', cert:'JD20260618012', created:'2026-06-20 10:18', maker:'南京测科仪器有限公司', factoryNo:'FD500-012', currentNo:'ZB-LF-012', hasHistory:true }
  ];

  equipment.forEach((item, index) => Object.assign(item, {
    tech: ['量程0.75～300mm','测距0.05～80m','保护层厚度0～180mm','标称能量2.207J','测角精度2秒','量程20～200N·m','分辨率0.01mm','强度范围10～80MPa','测深范围0～500mm'][index],
    purchaseDate: ['2026-03-12','2026-03-18','2026-02-20','2026-02-15','2026-01-08','2026-01-16','2025-08-10','2025-12-20','2026-05-16'][index],
    purchaseAmount: ['28600.00','4200.00','36500.00','1800.00','88500.00','5600.00','12800.00','33500.00','19800.00'][index],
    period: [12,12,12,12,12,12,12,12,12][index],
    trace: '检定',
    checkDept: index % 2 ? '武汉市计量测试检定所' : '湖北省计量测试技术研究院',
    invoice: `设备采购发票_${item.id}.pdf`,
    inspectionResult: '合格',
    certificateFile: `2026年度检定证书_${item.id}.pdf`,
    testingCompanyId: testingCompanies[index % testingCompanies.length].id,
    testingCompanyName: testingCompanies[index % testingCompanies.length].name,
    placement: ['一楼设备室A区3号货架','一楼设备室B区1号货架','二楼计量室2号柜','维修暂存区1号架','外送检定暂存柜','材料室工具柜','报废设备暂存区','一楼设备室A区5号货架','未设置'][index],
    currentApplication: {
      '占用':'SQ202608280012',
      '检定':'SQ202608240006',
      '维修':'SQ202609010003'
    }[item.status] || ''
  }));

  equipment[0].inspectionRecords = [
    { date:'2025-05-20', dept:'湖北省计量测试技术研究院', result:'合格', valid:'2026-05-19', cert:'JD20250520018', file:'2025年度检定证书.pdf', source:'首次建档' },
    { date:'2026-05-18', dept:'湖北省计量测试技术研究院', result:'合格', valid:'2027-05-17', cert:'JD20260518002', file:'2026年度检定证书.pdf', source:'检定申请' }
  ];
  equipment.slice(1).forEach(item => {
    item.inspectionRecords = [{ date:item.checkDate, dept:item.checkDept, result:item.inspectionResult, valid:item.valid, cert:item.cert, file:item.certificateFile, source:'首次建档' }];
  });

  const tasks = [
    { id:'RW20260828001', site:'武汉站', status:'待检测' },
    { id:'RW20260828002', site:'汉口站', status:'待检测' },
    { id:'RW20260827003', site:'武昌站', status:'待检测' },
    { id:'RW20260826004', site:'襄阳东站', status:'待检测' }
  ];

  const applications = [
    { id:'SQ202608280012', applicant:'张伟', company:'海康检测有限公司', reason:'检测', task:'RW20260828001｜武汉站', count:3, start:'2026-08-29', end:'2026-08-31', created:'2026-08-28 09:15', status:'使用中', overdue:'否', devices:[equipment[0],equipment[1],equipment[2]] },
    { id:'SQ202608270009', applicant:'李娜', company:'海康检测有限公司', reason:'检测', task:'RW20260827003｜武昌站', count:2, start:'2026-08-27', end:'2026-08-28', created:'2026-08-27 10:32', status:'使用中', overdue:'是', devices:[equipment[1],equipment[4]] },
    { id:'SQ202608240006', applicant:'王强', company:'中电科检测技术有限公司', reason:'检定', task:'-', count:2, start:'2026-08-24', end:'2026-08-26', created:'2026-08-24 14:20', status:'已结束', overdue:'否', devices:[equipment[0],equipment[4]] },
    { id:'SQ202609010003', applicant:'赵敏', company:'华测检测认证集团', reason:'维修', task:'-', count:1, start:'2026-09-03', end:'2026-09-05', created:'2026-08-28 08:45', status:'未开始', overdue:'否', devices:[equipment[3]] },
    { id:'SQ202608220005', applicant:'刘洋', company:'广东省建筑科学研究院', reason:'检测', task:'RW20260826004｜襄阳东站', count:3, start:'2026-08-22', end:'2026-08-24', created:'2026-08-22 11:05', status:'已结束', overdue:'否', devices:[equipment[0],equipment[2],equipment[7]] },
    { id:'SQ202609020008', applicant:'陈晨', company:'海康检测有限公司', reason:'检定', task:'-', count:1, start:'2026-09-02', end:'2026-09-04', created:'2026-08-28 16:40', status:'未开始', overdue:'否', devices:[equipment[7]] },
    { id:'SQ202608190007', applicant:'孙磊', company:'上海建科检验有限公司', reason:'检测', task:'RW20260828002｜汉口站', count:2, start:'2026-08-20', end:'2026-08-22', created:'2026-08-19 09:18', status:'已结束', overdue:'否', devices:[equipment[2],equipment[7]] },
    { id:'SQ202608170004', applicant:'周婷', company:'深圳市特检院', reason:'维修', task:'-', count:1, start:'2026-08-18', end:'2026-08-18', created:'2026-08-17 13:55', status:'已结束', overdue:'否', devices:[equipment[3]] }
  ];

  const returns = [
    { id:'GH202608280001', app:'SQ202608280012', person:'张伟', reason:'检测', count:3, start:'2026-08-29', end:'2026-08-31', status:'待处理', date:'-', devices:applications[0].devices },
    { id:'GH202608240002', app:'SQ202608240006', person:'王强', reason:'检定', count:2, start:'2026-08-24', end:'2026-08-26', status:'待处理', date:'-', devices:applications[2].devices },
    { id:'GH202608170003', app:'SQ202608170004', person:'周婷', reason:'维修', count:1, start:'2026-08-18', end:'2026-08-18', status:'待处理', date:'-', devices:applications[7].devices },
    { id:'GH202608220004', app:'SQ202608220005', person:'刘洋', reason:'检测', count:3, start:'2026-08-22', end:'2026-08-24', status:'已完成', date:'2026-08-24', devices:applications[4].devices },
    { id:'GH202608190005', app:'SQ202608190007', person:'孙磊', reason:'检测', count:2, start:'2026-08-20', end:'2026-08-22', status:'已完成', date:'2026-08-22', devices:applications[6].devices },
    { id:'GH202608150006', app:'SQ202608120006', person:'吴凡', reason:'检定', count:2, start:'2026-08-10', end:'2026-08-14', status:'已完成', date:'2026-08-14', devices:[equipment[0],equipment[4]] },
    { id:'GH202608090007', app:'SQ202608050003', person:'郑十', reason:'维修', count:1, start:'2026-08-06', end:'2026-08-08', status:'已完成', date:'2026-08-08', devices:[equipment[3]] },
    { id:'GH202608010008', app:'SQ202607280011', person:'李娜', reason:'检测', count:2, start:'2026-07-29', end:'2026-07-31', status:'已完成', date:'2026-07-31', devices:[equipment[1],equipment[2]] }
  ];

  const usage = [
    { equipment:equipment[1], reference:'SQ202608280012', applicant:'张伟', time:'2026-08-29 ～ 2026-08-31' },
    { equipment:equipment[0], reference:'GH202608220004', applicant:'-', time:'2026-08-24（已归还）' },
    { equipment:equipment[3], reference:'SQ202608170004', applicant:'周婷', time:'2026-08-18 ～ 2026-08-18' },
    { equipment:equipment[4], reference:'SQ202608240006', applicant:'王强', time:'2026-08-24 ～ 2026-08-26' },
    { equipment:equipment[2], reference:'GH202608190005', applicant:'-', time:'2026-08-22（已归还）' },
    { equipment:equipment[5], reference:'GH202608150006', applicant:'-', time:'2026-08-14（已归还）' },
    { equipment:equipment[6], reference:'-', applicant:'-', time:'2026-07-10（报废）' },
    { equipment:equipment[7], reference:'GH202608220004', applicant:'-', time:'2026-08-24（已归还）' },
    { equipment:equipment[8], reference:'GH202608310006', applicant:'-', time:'2026-08-31（设备丢失）' }
  ];

  const history = [
    { time:'2026-09-06 10:20', status:'报废', type:'设备报废', ref:'-', applicant:'设备管理员', start:'-', end:'-', returned:'-', note:'原状态：丢失；确认无法找回，完成报废处置' },
    { time:'2026-09-02 09:18', status:'空闲', type:'设备找回', ref:'-', applicant:'设备管理员', start:'-', end:'-', returned:'-', note:'原状态：丢失；设备已在武汉站库房找回，启用状态仍为禁用' },
    { time:'2026-08-31 16:21', status:'丢失', type:'设备丢失', ref:'GH202608310006', applicant:'张伟', start:'2026-08-29', end:'2026-08-31', returned:'2026-08-31', note:'现场转运过程中遗失，已通知设备管理员' },
    { time:'2026-08-24 16:35', status:'空闲', type:'归还', ref:'GH202608220004', applicant:'刘洋', start:'2026-08-22', end:'2026-08-24', returned:'2026-08-24', note:'设备正常，已完成归还' },
    { time:'2026-08-22 00:00', status:'占用', type:'检测申请生效', ref:'SQ202608220005', applicant:'刘洋', start:'2026-08-22', end:'2026-08-24', returned:'-', note:'关联任务 RW20260828001｜武汉站' },
    { time:'2026-08-10 09:20', status:'空闲', type:'检定归还', ref:'GH202608150006', applicant:'吴凡', start:'2026-08-06', end:'2026-08-10', returned:'2026-08-10', note:'检定合格，证书 JD20260810021' },
    { time:'2026-08-06 00:00', status:'检定', type:'检定申请生效', ref:'SQ202608050003', applicant:'吴凡', start:'2026-08-06', end:'2026-08-10', returned:'-', note:'设备送检' },
    { time:'2026-07-18 15:20', status:'空闲', type:'维修归还', ref:'GH202607180009', applicant:'周婷', start:'2026-07-16', end:'2026-07-18', returned:'2026-07-18', note:'维修完成：已更换探头连接线并完成校验' },
    { time:'2026-05-18 11:15', status:'空闲', type:'检定信息更新', ref:'-', applicant:'设备管理员', start:'-', end:'-', returned:'-', note:'最近检定日期更新为 2026-05-18' }
  ];

  window.MockData = { testingCompanies, equipment, tasks, applications, returns, usage, history };
})();
