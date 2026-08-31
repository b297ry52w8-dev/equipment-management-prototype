(function () {
  'use strict';

  const favicon = document.createElement('link');
  favicon.rel = 'icon';
  favicon.href = 'data:,';
  document.head.appendChild(favicon);

  const D = window.MockData;
  try {
    const addedDevices = JSON.parse(localStorage.getItem('equipmentAddedDevicesDemo') || '[]');
    if (Array.isArray(addedDevices)) addedDevices.forEach(device => {
      if (device && device.id && !D.equipment.some(item => item.id === device.id)) D.equipment.push(device);
    });
  } catch (_) {}
  try {
    const persistedInspections = JSON.parse(localStorage.getItem('equipmentInspectionRecordsDemo') || '[]');
    if (Array.isArray(persistedInspections) && persistedInspections.length) {
      persistedInspections.forEach(record => {
        const target = D.equipment.find(device => device.id === record.equipmentId) || D.equipment[0];
        target.inspectionRecords = target.inspectionRecords || [];
        if (!target.inspectionRecords.some(item => item.cert === record.cert)) target.inspectionRecords.push(record);
      });
      D.equipment.forEach(device => {
        const records = device.inspectionRecords || [];
        if (!records.length) return;
        const latest = records[records.length - 1];
        Object.assign(device, { checkDate:latest.date, checkDept:latest.dept, valid:latest.valid, cert:latest.cert, certificateFile:latest.file, inspectionResult:latest.result });
      });
    }
  } catch (_) {}
  try {
    const companyBindings = JSON.parse(localStorage.getItem('equipmentTestingCompanyBindings') || '{}');
    D.equipment.forEach(device => {
      if (companyBindings[device.id]) Object.assign(device, companyBindings[device.id]);
    });
  } catch (_) {}
  try {
    const stateOverrides = JSON.parse(localStorage.getItem('equipmentStateOverridesDemo') || '{}');
    D.equipment.forEach(device => { if (stateOverrides[device.id]) Object.assign(device, stateOverrides[device.id]); });
    const addedHistory = JSON.parse(localStorage.getItem('equipmentLifecycleHistoryDemo') || '[]');
    if (Array.isArray(addedHistory)) addedHistory.slice().reverse().forEach(record => D.history.unshift(record));
  } catch (_) {}
  const page = document.body.dataset.page || 'ledger';
  const root = document.body.dataset.root || '..';
  const app = document.getElementById('app');

  const routes = {
    ledger: ['设备台账', 'equipment-ledger.html'],
    equipmentAdd: ['新增设备', 'equipment-add.html'],
    equipmentDetail: ['查看设备', 'equipment-detail.html'],
    equipmentEdit: ['编辑设备', 'equipment-edit.html'],
    applications: ['设备申请', 'equipment-application.html'],
    applicationAdd: ['新增设备申请', 'equipment-application-add.html'],
    applicationDetail: ['设备申请详情', 'equipment-application-detail.html'],
    returns: ['设备归还', 'equipment-return.html'],
    returnProcess: ['处理归还', 'equipment-return-process.html'],
    returnDetail: ['设备归还详情', 'equipment-return-detail.html'],
    usage: ['设备使用台账', 'equipment-usage.html'],
    history: ['设备历史记录', 'equipment-history.html']
  };

  const statusClass = {
    '空闲':'status-idle','占用':'status-occupied','维修':'status-repair','检定':'status-inspection','报废':'status-scrap','丢失':'status-lost',
    '启用':'status-enable','禁用':'status-disable','未开始':'status-notstarted','使用中':'status-running','已结束':'status-ended',
    '待处理':'status-pending','已完成':'status-complete','正常':'status-normal','异常':'status-abnormal','是':'status-overdue','合格':'status-enable','不合格':'status-disable'
  };
  const LEDGER_COLUMN_STORAGE = 'equipmentLedgerColumns';
  const ledgerColumns = [
    { key:'id', label:'设备编号', default:true },
    { key:'name', label:'设备名称', default:true },
    { key:'model', label:'规格型号', default:true },
    { key:'dept', label:'归属部门', default:true },
    { key:'status', label:'设备状态', default:true },
    { key:'currentApplication', label:'设备申请单号', default:true },
    { key:'enabled', label:'启用状态', default:true },
    { key:'checkDate', label:'最近检定日期', default:true },
    { key:'valid', label:'有效期', default:true },
    { key:'cert', label:'检定证书号', default:true },
    { key:'created', label:'创建时间', default:true },
    { key:'actions', label:'操作', default:true },
    { key:'tech', label:'技术参数', default:false },
    { key:'maker', label:'生产厂家', default:false },
    { key:'factoryNo', label:'出厂编号', default:false },
    { key:'purchaseDate', label:'购置时间', default:false },
    { key:'purchaseAmount', label:'购置金额', default:false },
    { key:'currentNo', label:'现有编号', default:false },
    { key:'testingCompanyName', label:'归属检测公司', default:false },
    { key:'period', label:'检定周期', default:false },
    { key:'trace', label:'溯源方式', default:false },
    { key:'checkDept', label:'检定部门', default:false },
    { key:'invoice', label:'采购发票', default:false }
  ];
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tag = value => `<span class="status ${statusClass[value] || ''}">${esc(value)}</span>`;
  const option = (value, selected) => `<option${selected === value ? ' selected' : ''}>${esc(value)}</option>`;
  const params = new URLSearchParams(location.search);

  function href(key, query) { return `${root}/pages/${routes[key][1]}${query ? `?${query}` : ''}`; }
  function navigate(key, query) { location.href = href(key, query); }
  function reasonParam() { return params.get('reason') || '检测'; }
  function routeEquipment() { return D.equipment.find(device => device.id === params.get('id')) || D.equipment[0]; }
  function defaultLedgerColumns() { return ledgerColumns.filter(column => column.default).map(column => column.key); }
  function getLedgerColumns() {
    try {
      const saved = JSON.parse(localStorage.getItem(LEDGER_COLUMN_STORAGE) || 'null');
      if (Array.isArray(saved) && saved.length) return ledgerColumns.filter(column => saved.includes(column.key)).map(column => column.key);
    } catch (_) {}
    return defaultLedgerColumns();
  }
  function attachmentView(file, options={}) {
    if (!file) return '<span class="file-empty">未上传</span>';
    const encoded = esc(file);
    return `<span class="attachment-view"><button class="link-btn file-name" data-preview-file="${encoded}">${encoded}</button><button class="link-btn" data-download-file="${encoded}">下载</button>${options.source ? `<span class="file-source">${esc(options.source)}</span>` : ''}</span>`;
  }
  function uploadControl(id, label='选择文件') {
    return `<span class="upload-control"><input id="${id}" class="single-file-input" type="file" accept=".pdf,.jpg,.jpeg,.png"><label class="btn btn-sm" for="${id}">⇧ ${label}</label><span class="selected-file-name">未选择文件</span></span>`;
  }

  function currentTabs() {
    let tabs = [];
    try { tabs = JSON.parse(sessionStorage.getItem('equipment-tabs') || '[]'); } catch (_) {}
    const listPages = ['ledger','applications','returns','usage'];
    if (!tabs.length) tabs = ['ledger'];
    if (!tabs.includes(page)) tabs.push(page);
    tabs = tabs.filter(key => routes[key]).slice(-7);
    if (listPages.includes(page) && !tabs.includes(page)) tabs.push(page);
    sessionStorage.setItem('equipment-tabs', JSON.stringify(tabs));
    return tabs;
  }

  function renderShell(content) {
    const tabs = currentTabs();
    const listActive = page.startsWith('equipment') ? 'ledger' : page.startsWith('application') ? 'applications' : page.startsWith('return') ? 'returns' : page === 'history' ? 'usage' : page;
    app.innerHTML = `
      <div class="app-shell">
        <header class="top-header">
          <div class="brand"><span class="brand-mark"></span><span class="brand-title">AI数智检测</span></div>
          <nav class="top-nav">
            <a>合同管理</a><a>营销管理</a><a>检测管理</a><a>统计分析</a><a>模板配置</a><a class="active">基础数据</a><a>大屏数据源</a><a>＋</a>
          </nav>
          <div class="top-spacer"></div>
          <div class="header-actions"><span class="screen-link">数字大屏</span><span class="header-item">▣ 消息</span><span class="header-item">▣ 待办<i class="badge">15</i></span><span class="header-item">♙ 待阅</span><span class="avatar">管</span><span class="header-item">欢迎你，管理员</span></div>
        </header>
        <aside class="sidebar">
          <div class="side-search"><span>⌕</span>请输入关键词搜索</div>
          <div class="side-menu">
            <div class="menu-row"><span class="menu-icon">▣</span>检测单位</div>
            <div class="menu-row active-parent"><span class="menu-icon">▣</span>设备管理<span class="menu-caret">⌃</span></div>
            <div class="submenu">
              <a class="${listActive === 'ledger' ? 'active' : ''}" data-nav="ledger">设备台账</a>
              <a class="${listActive === 'applications' ? 'active' : ''}" data-nav="applications">设备申请</a>
              <a class="${listActive === 'returns' ? 'active' : ''}" data-nav="returns">设备归还</a>
              <a class="${listActive === 'usage' ? 'active' : ''}" data-nav="usage">设备使用台账</a>
            </div>
            ${['铁塔类型','区域风压','标准规范','规范组','设备类型','塔段样式信息','检测类型','流程配置'].map(x => `<div class="menu-row"><span class="menu-icon">▣</span>${x}</div>`).join('')}
          </div>
        </aside>
        <div class="sidebar-toggle">☷</div>
        <main class="workspace">
          <div class="tabbar"><span class="tab-collapse">≪</span><div class="tabs"><span class="tab">对上合同 <i class="tab-close">×</i></span><span class="tab">检测单位 <i class="tab-close">×</i></span>${tabs.map(key => `<a class="tab ${key === page ? 'current' : ''}" data-nav="${key}">${routes[key][0]} <i class="tab-close" data-close-tab="${key}">×</i></a>`).join('')}</div><div class="tab-tools"><span class="tab-tool">≫</span><span class="tab-tool">↻</span><span class="tab-tool">⋯</span></div></div>
          <div class="page-wrap">${content}<div class="footer-copy">© 2026 AI数智检测系统</div></div>
        </main>
      </div>`;
  }

  function pagination(total) {
    return `<div class="pagination"><span class="total">共 <b data-visible-count>${total}</b> 条</span><div class="pager"><span class="page-box" style="min-width:110px">10 条/页⌄</span><span class="page-box">‹</span><span class="page-box current">1</span><span class="page-box">›</span><span>前往</span><span class="page-box">1</span><span>页</span></div></div>`;
  }
  function selectedTooltip(devices) { return devices.map(d => `${esc(d.name)}　${esc(d.id)}`).join('<br>'); }
  function reasonTag(reason) { return `<span class="status ${reason === '检测' ? 'status-occupied' : reason === '检定' ? 'status-inspection' : 'status-repair'}">${reason}</span>`; }

  function ledgerCell(e, key) {
    if (key === 'status' || key === 'enabled') return tag(e[key]);
    if (key === 'currentApplication') return e.status === '占用' && e.currentApplication ? `<button class="link-btn" data-nav="applicationDetail">${e.currentApplication}</button>` : '';
    if (key === 'period') return `${e.period || ''}${e.period ? '个月' : ''}`;
    if (key === 'purchaseAmount') return e.purchaseAmount ? `¥ ${e.purchaseAmount}` : '';
    if (key === 'invoice') return attachmentView(e.invoice);
    if (key === 'actions') return `<div class="action-links"><button class="link-btn" data-nav-query="equipmentDetail" data-query-string="id=${encodeURIComponent(e.id)}">查看</button><button class="link-btn" data-nav-query="equipmentEdit" data-query-string="id=${encodeURIComponent(e.id)}">编辑</button><button class="link-btn link-danger" data-delete-row>删除</button><button class="link-btn ${e.status !== '空闲' && e.status !== '报废' ? 'link-disabled' : ''}" ${e.status !== '空闲' && e.status !== '报废' ? 'disabled' : ''} data-toast="${e.enabled === '启用' ? '设备已禁用' : '设备已启用'}">${e.enabled === '启用' ? '禁用' : '启用'}</button></div>`;
    return esc(e[key] || '');
  }

  function columnSettingsModal(selected) {
    return `<div class="modal-mask" id="columnSettingsModal"><div class="modal column-modal"><div class="modal-header"><span>列设置</span><span class="modal-close" data-close-column-modal>×</span></div><div class="modal-body"><div class="column-setting-note">勾选需要显示的字段，字段顺序由系统固定，不支持拖拽排序。</div><div class="column-checkbox-grid">${ledgerColumns.map(column=>`<label><input class="check ledger-column-check" type="checkbox" value="${column.key}" ${selected.includes(column.key)?'checked':''}>${column.label}</label>`).join('')}</div></div><div class="modal-footer"><button class="btn btn-primary" data-save-columns>确定</button><button class="btn" data-close-column-modal>取消</button><button class="btn" data-restore-columns>恢复默认</button></div></div></div>`;
  }

  function renderLedger() {
    const selected = getLedgerColumns();
    const visible = ledgerColumns.filter(column => selected.includes(column.key));
    const defaultSorted = D.equipment.slice().sort((a,b) => (b.status === '丢失') - (a.status === '丢失') || String(b.created).localeCompare(String(a.created)));
    const rows = defaultSorted.map(e => `<tr class="${e.status === '丢失' ? 'lost-equipment-row' : ''}" data-filter-id="${e.id}" data-filter-name="${e.name}" data-filter-status="${e.status}" data-filter-dept="${e.dept}" data-filter-enabled="${e.enabled}"><td><input class="check row-check" type="checkbox"></td>${visible.map(column=>`<td data-column="${column.key}">${ledgerCell(e,column.key)}</td>`).join('')}</tr>`).join('');
    return `<section class="panel search-panel"><div class="search-grid ledger-search-grid">
      <div class="field-inline"><label>设备编号</label><input class="control" data-filter="id" placeholder="请输入设备编号"></div>
      <div class="field-inline"><label>设备名称</label><input class="control" data-filter="name" placeholder="请输入设备名称"></div>
      <div class="field-inline"><label>设备状态</label><select class="control" data-filter="status"><option value="">请选择设备状态</option>${['空闲','占用','维修','检定','报废','丢失'].map(x=>option(x)).join('')}</select></div>
      <div class="field-inline"><label>归属部门</label><select class="control" data-filter="dept"><option value="">请选择归属部门</option>${['钢结构','市政桥梁','地基','材料'].map(x=>option(x)).join('')}</select></div>
      <div class="field-inline"><label>启用状态</label><select class="control" data-filter="enabled"><option value="">请选择启用状态</option>${['启用','禁用'].map(x=>option(x)).join('')}</select></div>
      <div class="field-inline"><label>设备创建时间</label><div class="date-pair"><input class="control" type="date"><span>～</span><input class="control" type="date"></div></div>
      <div class="search-actions"><button class="btn btn-primary" data-query>⌕ 查询</button><button class="btn" data-reset>↻ 重置</button></div>
    </div><div class="divider"></div><div class="toolbar"><button class="btn btn-primary" data-nav="equipmentAdd">⊕ 新增设备</button><button class="btn" data-toast="已打开设备导入窗口">⇧ 导入</button><button class="btn" data-toast="已按当前条件导出设备台账">⇧ 导出</button><button class="btn btn-danger" data-delete-selected>♲ 删除</button><button class="btn" data-open-column-modal>☷ 列设置</button></div></section>
    <section class="table-panel"><div class="table-scroll"><table class="data-table ledger-table dynamic-ledger"><thead><tr><th><input class="check" type="checkbox" data-toggle-all></th>${visible.map(column=>`<th data-column="${column.key}">${column.label}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>${pagination(D.equipment.length)}${columnSettingsModal(selected)}`;
  }

  function inspectionRecordsTable(records) {
    const rows = records.length
      ? records.map(record=>`<tr><td>${esc(record.date)}</td><td>${esc(record.dept)}</td><td>${esc(record.valid)}</td><td>${esc(record.cert)}</td><td>${tag(record.result)}</td><td>${attachmentView(record.file)}</td></tr>`).join('')
      : '<tr><td class="empty-table-cell" colspan="6">暂无检定记录</td></tr>';
    return `<div class="table-scroll"><table class="data-table inspection-record-table"><thead><tr>${['最近检定日期','检定部门','有效期','检定证书号','检定结果','检定证书附件'].map(label=>`<th>${label}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function testingCompanyOptions(selectedId) {
    return `<option value="">请选择归属检测公司</option>${D.testingCompanies.map(company=>`<option value="${esc(company.id)}" ${company.id===selectedId?'selected':''}>${esc(company.name)}</option>`).join('')}`;
  }

  function equipmentForm(mode) {
    const readonly = mode === 'detail';
    const editing = mode !== 'add';
    const e = editing ? routeEquipment() : {id:'DE20260829019',status:'空闲',enabled:'启用',period:'12',trace:'检定',inspectionResult:'合格'};
    const lockedBaseAssets = mode === 'edit';
    const input = (value='', placeholder='', ro=false, id='') => `<input class="control" ${id?`id="${id}"`:''} value="${esc(value)}" placeholder="${esc(placeholder)}" ${readonly || ro ? 'readonly' : ''}>`;
    const field = (label, control, required=false) => `<div class="form-field"><label class="${required?'required':''}">${label}</label>${control}</div>`;
    const invoiceControl = mode === 'add' ? uploadControl('purchaseInvoice','上传发票') : attachmentView(e.invoice);
    const companyControl = editing ? input(e.testingCompanyName,'',true) : `<select class="control" id="equipmentTestingCompany">${testingCompanyOptions(e.testingCompanyId)}</select>`;
    const periodValue = String(e.period || '12').replace('个月','');
    const periodControl = readonly ? input(`${periodValue}个月`,'',true,'equipmentPeriod') : `<select class="control" id="equipmentPeriod">${['6','12','24'].map(value=>`<option value="${value}" ${value===periodValue?'selected':''}>${value}个月</option>`).join('')}</select>`;
    const traceControl = readonly ? input(e.trace||'检定','',true,'equipmentTrace') : `<select class="control" id="equipmentTrace">${['检定','校准','检测','送检','停用','其他'].map(value=>option(value,e.trace||'检定')).join('')}</select>`;
    const initialInspectionFields = `<div class="inspection-subhead"><strong>首次检定信息</strong><span>保存设备后生成第一条检定记录，来源为首次建档</span></div><div class="form-grid inspection-entry-grid">
      ${field('检定日期',`<input class="control" id="inspectionDate" type="date" value="${esc(e.checkDate||'')}">`,true)}
      ${field('检定部门',input(e.checkDept,'请输入检定部门',false,'inspectionDept'),true)}
      ${field('有效期',`<input class="control" id="inspectionValid" type="date" value="${esc(e.valid||'')}">`,true)}
      ${field('检定证书号',input(e.cert,'请输入检定证书号',false,'inspectionCert'),true)}
      ${field('检定结果',`<select class="control" id="inspectionResult">${['合格','不合格'].map(value=>option(value,e.inspectionResult||'合格')).join('')}</select>`,true)}
      ${field('检定证书附件',`<span class="inspection-upload">${uploadControl('inspectionCertificate','选择文件')}<span class="field-help">仅允许上传1个检定证书附件</span></span>`,true)}
    </div>`;
    const historyInspectionFields = `<div class="inspection-subhead"><strong>历史检定明细</strong><span>检定申请完成归还后自动新增一行，不覆盖原记录</span></div>${inspectionRecordsTable(e.inspectionRecords || [])}`;
    return `<div class="form-page" data-equipment-id="${esc(e.id)}">
      <section class="form-section"><div class="section-title">基础信息</div><div class="form-grid">
        ${field('设备编号',input(e.id,'系统自动生成',true,'equipmentId'),true)}${field('设备名称',input(e.name,'请输入设备名称',lockedBaseAssets,'equipmentName'),true)}${field('规格型号',input(e.model,'请输入规格型号',lockedBaseAssets,'equipmentModel'),true)}
        ${field('技术参数',input(e.tech,'请输入技术参数',lockedBaseAssets,'equipmentTech'))}${field('生产厂家',input(e.maker,'请输入生产厂家',lockedBaseAssets,'equipmentMaker'))}${field('出厂编号',input(e.factoryNo,'请输入出厂编号',lockedBaseAssets,'equipmentFactoryNo'))}${field('现有编号',input(e.currentNo,'请输入现有编号',lockedBaseAssets,'equipmentCurrentNo'))}${field('归属检测公司',companyControl)}
      </div>${mode==='edit'?'<div class="locked-section-note">设备完成首次建档后，基础信息不可修改。</div>':''}</section>
      <section class="form-section"><div class="section-title">资产信息</div><div class="form-grid">
        ${field('归属部门',`<select class="control" id="equipmentDept" ${editing?'disabled':''}><option>${e.dept||'请选择归属部门'}</option>${['钢结构','市政桥梁','地基','材料'].filter(x=>x!==e.dept).map(x=>option(x)).join('')}</select>`,true)}${field('购置时间',`<input class="control" id="equipmentPurchaseDate" type="date" value="${e.purchaseDate||''}" ${editing?'disabled':''}>`)}${field('购置金额',input(e.purchaseAmount,'请输入购置金额',lockedBaseAssets,'equipmentPurchaseAmount'))}${field('采购发票',invoiceControl)}
      </div>${mode==='add'?'<div class="attachment-rule">每台设备仅允许上传1个采购发票；保存后不可替换、删除或重新上传。</div>':mode==='edit'?'<div class="locked-section-note">设备完成首次建档后，资产信息及采购发票不可修改。</div>':''}</section>
      <section class="form-section"><div class="section-title">检定信息</div><div class="form-grid inspection-base-grid">
        ${field('检定周期',periodControl,true)}${field('溯源方式',traceControl,true)}
      </div>${mode==='add'?initialInspectionFields:historyInspectionFields}${mode==='edit'?'<div class="locked-section-note inspection-lock-note">历史检定记录不可手工修改，只能由检定申请完成归还后自动新增。</div>':''}</section>
      <section class="form-section"><div class="section-title">状态信息</div><div class="form-grid two">
        ${field('设备状态',`<select class="control" id="equipmentStatus" data-original-status="${e.status}" ${readonly || mode==='add'?'disabled':''}>${(e.status==='丢失'?['丢失','空闲','报废']:['空闲','报废']).map(x=>option(x,e.status)).join('')}</select>`,true)}${field('启用状态',`<select class="control" id="equipmentEnabled" ${readonly?'disabled':''}>${['启用','禁用'].map(x=>option(x,e.enabled)).join('')}</select>`,true)}
        ${mode==='edit'&&e.status==='丢失'?field('找回说明',`<textarea class="control" id="recoveryNote" placeholder="状态改为空闲时必填"></textarea>`):''}${mode==='edit'&&e.status==='丢失'?field('报废原因 / 处置说明',`<textarea class="control" id="disposalNote" placeholder="状态改为报废时必填"></textarea>`):''}
      </div>${mode==='edit'&&e.status==='丢失'?'<div class="info-note danger-note"><b>!</b>丢失设备可直接找回为空闲或处置为报废；找回后启用状态仍保持禁用。</div>':''}</section>
      <div class="form-actions">${readonly?`<button class="btn btn-primary" data-nav="ledger">返回</button>`:`<button class="btn btn-primary" data-save-go="ledger">保存</button><button class="btn" data-nav="ledger">取消</button>`}</div>
    </div>`;
  }

  function renderApplications() {
    const rows = D.applications.map(a => `<tr data-filter-task="${a.task}" data-filter-applicant="${a.applicant}" data-filter-status="${a.status}" data-filter-reason="${a.reason}">
      <td><input class="check row-check" type="checkbox"></td><td>${a.id}</td><td>${a.applicant}</td><td>${a.company}</td><td>${reasonTag(a.reason)}</td><td>${a.task}</td><td><span class="count-tip">${a.count} 台 ⓘ<span class="tooltip">${selectedTooltip(a.devices)}</span></span></td><td>${a.start}</td><td>${a.end}</td><td>${a.created}</td><td>${tag(a.status)}</td><td>${a.overdue==='是'?tag('是'):'否'}</td><td><div class="action-links"><button class="link-btn" data-nav="applicationDetail">查看</button>${a.status==='未开始'?'<button class="link-btn link-danger" data-delete-row>删除</button>':''}</div></td></tr>`).join('');
    return `<section class="panel search-panel"><div class="search-grid">
      <div class="field-inline"><label>检测任务编号</label><input class="control" data-filter="task" placeholder="请输入检测任务编号"></div><div class="field-inline"><label>创建时间</label><div class="date-pair"><input class="control" type="date"><span>～</span><input class="control" type="date"></div></div><div class="field-inline"><label>申请人</label><input class="control" data-filter="applicant" placeholder="请输入申请人"></div>
      <div class="field-inline"><label>申请状态</label><select class="control" data-filter="status"><option value="">请选择申请状态</option>${['未开始','使用中','已结束'].map(x=>option(x)).join('')}</select></div><div class="field-inline"><label>申请事由</label><select class="control" data-filter="reason"><option value="">请选择申请事由</option>${['检测','检定','维修'].map(x=>option(x)).join('')}</select></div><div class="search-actions"><button class="btn btn-primary" data-query>⌕ 查询</button><button class="btn" data-reset>↻ 重置</button></div>
    </div><div class="divider"></div><div class="toolbar"><button class="btn btn-primary" data-nav="applicationAdd">⊕ 新增</button><button class="btn" data-toast="已按当前条件导出设备申请">⇧ 导出</button><button class="btn btn-danger" data-delete-selected>♲ 删除</button></div></section>
    <section class="table-panel"><div class="table-scroll"><table class="data-table application-table"><thead><tr><th><input class="check" type="checkbox" data-toggle-all></th>${['申请编号','申请人','申请人所属单位','申请事由','关联任务','申请设备数量','申请开始日期','申请结束日期','创建时间','申请状态','已逾期','操作'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>${pagination(D.applications.length)}`;
  }

  let selectedDevices = [];
  function taskOptions(selected) { return D.tasks.filter(t=>t.status==='待检测').map(t=>option(`${t.id}｜${t.site}`,selected)).join(''); }
  function currentApplicationReason() { return (document.getElementById('applicationReason') || {}).value || '检测'; }
  function isSelectableForReason(device, reason=currentApplicationReason()) {
    if (!device || device.status !== '空闲') return false;
    return reason === '检测' ? device.enabled === '启用' : ['检定','维修'].includes(reason);
  }
  function eligibilityText(reason=currentApplicationReason()) {
    return reason === '检测'
      ? '检测申请仅可选择当前“空闲 + 启用”的设备；与申请日期无关。'
      : `${reason}申请可选择当前“空闲”的设备（启用或禁用均可）；与申请日期无关。`;
  }
  function selectedDeviceRows(readonly) {
    if (!selectedDevices.length) return `<tr><td colspan="8" class="empty-row">暂无关联设备，请点击“选择设备”添加符合${currentApplicationReason()}申请规则的设备</td></tr>`;
    return selectedDevices.map(e=>`<tr><td>${e.id}</td><td>${e.name}</td><td>${e.model}</td><td>${e.dept}</td><td>${e.checkDate}</td><td>${e.valid}</td><td>${tag(e.status)}</td><td>${readonly?'-':`<button class="link-btn link-danger" data-remove-device="${e.id}">移除</button>`}</td></tr>`).join('');
  }
  function applicationForm(readonly) {
    selectedDevices = readonly ? D.applications[0].devices.slice() : [];
    return `<div class="form-page">
      <section class="form-section"><div class="section-title">申请信息</div><div class="form-grid">
        <div class="form-field"><label>申请编号</label><input class="control" value="SQ202608280012" readonly></div><div class="form-field"><label>申请人</label><input class="control" value="张伟" readonly></div><div class="form-field"><label>申请人所属单位</label><input class="control" value="海康检测有限公司" readonly></div>
        <div class="form-field"><label>创建时间</label><input class="control" value="2026-08-29 09:15" readonly></div><div class="form-field"><label class="required">申请事由</label><select class="control" id="applicationReason" ${readonly?'disabled':''}>${['检测','检定','维修'].map(x=>option(x,'检测')).join('')}</select></div>${readonly?`<div class="form-field"><label>申请状态</label><div class="readonly-text">${tag('使用中')}</div></div><div class="form-field"><label>是否逾期</label><div class="readonly-text">否</div></div>`:''}
      </div></section>
      <section class="form-section"><div class="section-title">任务与时间</div><div class="form-grid">
        <div class="form-field"><label class="required" id="taskLabel">关联任务</label><select class="control" id="applicationTask" ${readonly?'disabled':''}><option value="">请选择待检测任务</option>${taskOptions(readonly?'RW20260828001｜武汉站':'')}</select></div>
        <div class="form-field"><label class="required">申请开始日期</label><input class="control" id="applicationStart" type="date" min="2026-08-29" value="${readonly?'2026-08-29':''}" ${readonly?'disabled':''}></div><div class="form-field"><label class="required">申请结束日期</label><input class="control" id="applicationEnd" type="date" min="2026-08-29" value="${readonly?'2026-08-31':''}" ${readonly?'disabled':''}></div>
      </div>${readonly?'':`<div class="info-note"><b>i</b>申请日期仅用于记录计划时间、时长提醒和逾期判断；设备可选范围与日期无关。</div>`}</section>
      <section class="form-section"><div class="section-head"><div class="section-title">关联设备</div>${readonly?'':`<button class="btn btn-primary" id="chooseDeviceBtn" data-open-device-modal>选择设备</button>`}</div><div class="table-scroll"><table class="data-table selected-table"><thead><tr>${['设备编号','设备名称','规格型号','归属部门','最近检定日期','有效期','当前状态','操作'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody id="selectedDeviceBody">${selectedDeviceRows(readonly)}</tbody></table></div></section>
      <div class="form-actions">${readonly?`<button class="btn btn-primary" data-nav="applications">返回</button>`:`<button class="btn btn-primary" data-save-go="applications">提交申请</button><button class="btn" data-toast="草稿仅作界面演示，未写入业务数据">保存草稿</button><button class="btn" data-nav="applications">取消</button>`}</div>
    </div>${readonly?'':deviceModal()}`;
  }

  function deviceModal() {
    return `<div class="modal-mask" id="deviceModal"><div class="modal"><div class="modal-header"><span>选择设备</span><span class="modal-close" data-close-modal>×</span></div><div class="modal-body"><div class="modal-eligibility" id="modalEligibilityText"></div><div class="modal-search"><label>设备名称</label><input class="control" id="modalDeviceName" placeholder="请输入设备名称"><label>设备状态</label><select class="control" id="modalDeviceStatus"><option value="">全部状态</option>${['空闲','占用','维修','检定','报废','丢失'].map(status=>option(status)).join('')}</select><button class="btn btn-primary" data-modal-query>查询</button><button class="btn" data-modal-reset>重置</button></div><div class="table-scroll"><table class="data-table modal-table"><thead><tr><th><input class="check" type="checkbox" data-modal-toggle-all></th>${['设备编号','设备名称','规格型号','归属部门','最近检定日期','设备状态','关联申请单'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${D.equipment.map(e=>{const showApplication=['占用','检定','维修'].includes(e.status)&&e.currentApplication;return `<tr data-device-id="${e.id}" data-modal-name="${e.name}" data-device-status="${e.status}" data-device-enabled="${e.enabled}"><td><input class="check modal-check" type="checkbox" value="${e.id}"></td><td>${e.id}</td><td>${e.name}</td><td>${e.model}</td><td>${e.dept}</td><td>${e.checkDate}</td><td>${tag(e.status)}</td><td>${showApplication?`<button class="link-btn" data-nav="applicationDetail">${e.currentApplication}</button>`:''}</td></tr>`;}).join('')}</tbody></table></div></div><div class="modal-footer"><button class="btn btn-primary" data-confirm-devices>确定</button><button class="btn" data-close-modal>取消</button></div></div></div>`;
  }

  function renderReturns() {
    const rows = D.returns.map(r=>`<tr data-filter-id="${r.id}" data-filter-app="${r.app}" data-filter-person="${r.person}" data-filter-status="${r.status}" data-filter-reason="${r.reason}"><td><input class="check row-check" type="checkbox"></td><td>${r.id}</td><td><button class="link-btn" data-nav="applicationDetail">${r.app}</button></td><td>${r.person}</td><td>${reasonTag(r.reason)}</td><td><span class="count-tip">${r.count} 台 ⓘ<span class="tooltip">${selectedTooltip(r.devices)}</span></span></td><td>${r.start}</td><td>${r.end}</td><td>${tag(r.status)}</td><td>${r.date}</td><td><div class="action-links"><button class="link-btn" data-nav="returnDetail">查看</button>${r.status==='待处理'?`<button class="link-btn" data-nav-query="returnProcess" data-query-string="reason=${encodeURIComponent(r.reason)}">处理归还</button>`:''}</div></td></tr>`).join('');
    return `<section class="panel search-panel"><div class="search-grid">
      <div class="field-inline"><label>设备归还单号</label><input class="control" data-filter="id" placeholder="请输入设备归还单号"></div><div class="field-inline"><label>关联申请编号</label><input class="control" data-filter="app" placeholder="请输入关联申请编号"></div><div class="field-inline"><label>归还人</label><input class="control" data-filter="person" placeholder="请输入归还人"></div><div class="field-inline"><label>归还状态</label><select class="control" data-filter="status"><option value="">全部状态</option>${['待处理','已完成'].map(x=>option(x)).join('')}</select></div>
      <div class="field-inline"><label>申请事由</label><select class="control" data-filter="reason"><option value="">全部事由</option>${['检测','检定','维修'].map(x=>option(x)).join('')}</select></div><div class="field-inline"><label>申请结束日期</label><div class="date-pair"><input class="control" type="date"><span>～</span><input class="control" type="date"></div></div><div class="search-actions"><button class="btn btn-primary" data-query>⌕ 查询</button><button class="btn" data-reset>↻ 重置</button></div>
    </div><div class="divider"></div><div class="toolbar"><button class="btn" data-toast="已按当前条件导出归还单">⇧ 导出</button></div></section><section class="table-panel"><div class="table-scroll"><table class="data-table return-table"><thead><tr><th><input class="check" type="checkbox" data-toggle-all></th>${['设备归还单号','关联申请编号','归还人','申请事由','申请设备数量','申请开始日期','申请结束日期','归还状态','归还日期','操作'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>${pagination(D.returns.length)}`;
  }

  function reasonSpecificCell(reason, readonly, index) {
    if (reason === '检定') return `<div class="sub-fields"><div class="form-grid two"><div class="form-field"><label class="required">检定结果</label><select class="control" ${readonly?'disabled':''}><option>合格</option><option>不合格</option></select></div><div class="form-field"><label class="required">最近检定日期</label><input class="control" type="date" value="2026-08-29" ${readonly?'disabled':''}></div><div class="form-field"><label class="required">检定部门</label><input class="control" value="湖北省计量测试技术研究院" ${readonly?'readonly':''}></div><div class="form-field"><label class="required">有效期</label><input class="control" type="date" value="2027-08-28" ${readonly?'disabled':''}></div><div class="form-field"><label class="required">检定证书号</label><input class="control" value="JD20260829${String(index+1).padStart(3,'0')}" ${readonly?'readonly':''}></div><div class="form-field"><label class="required">检定证书附件</label>${readonly?attachmentView(`检定申请证书_${index+1}.pdf`):uploadControl(`returnCertificate${index}`,'上传证书')}</div></div></div>`;
    if (reason === '维修') return `<div class="sub-fields"><div class="form-grid two"><div class="form-field"><label class="required">维修结果</label><select class="control" ${readonly?'disabled':''}><option>维修完成</option><option>未修复</option></select></div><div class="form-field"><label class="required">维修说明</label><input class="control" value="已更换探头连接线并完成校验" ${readonly?'readonly':''}></div></div></div>`;
    return '';
  }

  function returnForm(readonly) {
    const reason = reasonParam();
    const r = D.returns.find(x=>x.reason===reason) || D.returns[0];
    const devices = r.devices;
    const conditionFor = index => readonly && reason === '检测' && index === 1 ? '丢失' : '正常';
    return `<div class="form-page">
      <section class="form-section"><div class="section-title">归还单信息</div><div class="form-grid"><div class="form-field"><label>设备归还单号</label><input class="control" value="${r.id}" readonly></div><div class="form-field"><label>关联申请编号</label><button class="readonly-text link-btn" data-nav="applicationDetail">${r.app}</button></div><div class="form-field"><label>归还人</label><input class="control" value="${r.person}" readonly></div><div class="form-field"><label>归还日期</label><input class="control" type="date" value="2026-08-28" readonly></div><div class="form-field"><label>归还状态</label><div class="readonly-text">${tag(readonly?'已完成':'待处理')}</div></div></div></section>
      <section class="form-section"><div class="section-title">原申请信息</div><div class="form-grid"><div class="form-field"><label>申请事由</label><div class="readonly-text">${reasonTag(reason)}</div></div><div class="form-field"><label>关联任务</label><input class="control" value="${reason==='检测'?'RW20260828001｜武汉站':'-'}" readonly></div><div class="form-field"><label>申请开始日期</label><input class="control" value="${r.start}" readonly></div><div class="form-field"><label>申请结束日期</label><input class="control" value="${r.end}" readonly></div></div></section>
      <section class="form-section"><div class="section-title">设备处理明细</div><div class="table-scroll"><table class="data-table process-table"><thead><tr>${['设备编号','设备名称','规格型号','设备情况','处理方式','备注说明','处理结果 / 补充信息'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${devices.map((e,i)=>{const condition=conditionFor(i);return `<tr data-return-device="${e.id}"><td>${e.id}</td><td>${e.name}</td><td>${e.model}</td><td>${readonly?tag(condition):`<select class="control device-condition" data-index="${i}"><option>正常</option><option>异常</option><option>丢失</option></select>`}</td><td>${readonly?(i===0?'再次借用':'立即归还'):`<select class="control handle-way" data-index="${i}"><option>立即归还</option><option>再次借用</option></select>`}</td><td>${readonly?(condition==='丢失'?'现场清点未发现设备，已提交丢失说明':'设备外观及功能正常'):`<input class="control return-note" data-index="${i}" placeholder="异常或丢失时必填"><div class="condition-message" data-condition-message="${i}">正常时可选填</div>`}</td><td>${readonly?(condition==='丢失'?'已登记丢失，设备禁用':'设备处理完成'):`<input class="control return-result" data-index="${i}" placeholder="请输入处理结果或补充信息">`}</td></tr>${reason==='检测'||condition!=='正常'?'':`<tr class="reason-detail" data-index="${i}"><td colspan="7">${reasonSpecificCell(reason,readonly,i)}</td></tr>`}`;}).join('')}</tbody></table></div></section>
      <section class="form-section" id="reborrowSection" style="display:${readonly?'block':'none'}"><div class="section-title">再次借用信息</div><div class="form-grid"><div class="form-field"><label class="required">新申请事由</label><select class="control" id="reborrowReason" ${readonly?'disabled':''}>${['检测','检定','维修'].map(x=>option(x,'检测')).join('')}</select></div><div class="form-field"><label class="required">新关联任务</label><select class="control" id="reborrowTask" ${readonly?'disabled':''}>${taskOptions('RW20260828002｜汉口站')}</select></div><div class="form-field"><label class="required">新申请开始日期</label><input class="control" type="date" value="2026-08-28" ${readonly?'disabled':''}></div><div class="form-field"><label class="required">新申请结束日期</label><input class="control" type="date" value="2026-08-31" ${readonly?'disabled':''}></div>${readonly?'<div class="form-field"><label>新申请编号</label><button class="readonly-text link-btn" data-nav="applicationDetail">SQ202608280019</button></div>':''}</div></section>
      <div class="form-actions">${readonly?`<button class="btn btn-primary" data-nav="returns">返回</button>`:`<button class="btn btn-primary" data-save-go="returns">确认提交</button><button class="btn" data-nav="returns">取消</button>`}</div>
    </div>`;
  }

  function syncReturnDeviceState(index, notify=true) {
    const condition = document.querySelector(`.device-condition[data-index="${index}"]`);
    const way = document.querySelector(`.handle-way[data-index="${index}"]`);
    if (!condition || !way) return;
    const exceptional = ['异常','丢失'].includes(condition.value);
    const reason = reasonParam();
    const detail = document.querySelector(`.reason-detail[data-index="${index}"]`);
    const message = document.querySelector(`[data-condition-message="${index}"]`);
    if (exceptional) way.value='立即归还';
    Array.from(way.options).forEach(item=>{ if(item.value==='再次借用') item.disabled=exceptional; });
    if (detail) detail.style.display = condition.value === '正常' ? '' : 'none';
    if (message) {
      message.classList.toggle('danger',exceptional);
      if (condition.value === '正常') message.textContent='正常时可选填';
      else if (condition.value === '丢失') message.textContent='丢失说明必填；设备将登记为丢失并禁用';
      else if (['检定','维修'].includes(reason)) message.textContent=`${reason}设备异常时不能完成归还，请处理后再提交`;
      else message.textContent='异常说明必填；检测归还允许完成并生成管理员提醒';
    }
    if (notify && exceptional) toast(condition.value==='丢失'?'丢失设备禁止再次借用，已切换为立即归还':'异常设备禁止再次借用，已切换为立即归还');
    updateReborrow();
  }
  function persistReturnState() {
    const r = D.returns.find(item=>item.reason===reasonParam()) || D.returns[0];
    const conditions = Array.from(document.querySelectorAll('.device-condition'));
    const overrides = JSON.parse(localStorage.getItem('equipmentStateOverridesDemo') || '{}');
    const history = JSON.parse(localStorage.getItem('equipmentLifecycleHistoryDemo') || '[]');
    const reminders = JSON.parse(localStorage.getItem('equipmentLostReminderDemo') || '[]');
    const abnormalReminders = JSON.parse(localStorage.getItem('equipmentAbnormalReminderDemo') || '[]');
    let addedReminder = false;
    let addedAbnormalReminder = false;
    conditions.forEach(select=>{
      const index=Number(select.dataset.index); const device=r.devices[index];
      if (!device) return;
      const note=((document.querySelector(`.return-note[data-index="${index}"]`)||{}).value||'').trim();
      if (select.value==='丢失') {
        overrides[device.id]={status:'丢失',enabled:'禁用',currentApplication:''};
        const key=`${r.id}|${device.id}`;
        if (!reminders.includes(key)) { reminders.push(key); addedReminder=true; }
        history.push({time:'2026-08-31 16:21',status:'丢失',type:'设备丢失',ref:r.id,applicant:r.person,start:r.start,end:r.end,returned:'2026-08-31',note});
      } else if (select.value==='正常') {
        const enabled = reasonParam()==='检定' ? '启用' : (D.equipment.find(item=>item.id===device.id)||{}).enabled || '启用';
        overrides[device.id]={status:'空闲',enabled,currentApplication:''};
      } else if (select.value==='异常' && reasonParam()==='检测') {
        const key=`${r.id}|${device.id}`;
        if (!abnormalReminders.includes(key)) { abnormalReminders.push(key); addedAbnormalReminder=true; }
      }
    });
    localStorage.setItem('equipmentStateOverridesDemo',JSON.stringify(overrides));
    localStorage.setItem('equipmentLifecycleHistoryDemo',JSON.stringify(history));
    localStorage.setItem('equipmentLostReminderDemo',JSON.stringify(reminders));
    localStorage.setItem('equipmentAbnormalReminderDemo',JSON.stringify(abnormalReminders));
    return {lost:addedReminder,abnormal:addedAbnormalReminder};
  }

  function validateReturnForm() {
    const reason=reasonParam();
    const conditions=Array.from(document.querySelectorAll('.device-condition'));
    for (const select of conditions) {
      const index=select.dataset.index;
      const note=((document.querySelector(`.return-note[data-index="${index}"]`)||{}).value||'').trim();
      if (['异常','丢失'].includes(select.value) && !note) { toast(`${select.value}设备必须填写备注说明`); return false; }
    }
    if (['检定','维修'].includes(reason) && conditions.some(select=>select.value==='异常')) {
      toast(`${reason}设备状态为异常时不能完成归还，请处理后再提交`); return false;
    }
    if (reason==='检定') {
      const normalIndexes=conditions.filter(select=>select.value==='正常').map(select=>select.dataset.index);
      const missing=normalIndexes.some(index=>{const input=document.getElementById(`returnCertificate${index}`);return !input||!input.files||!input.files[0];});
      if (missing) { toast('设备情况为正常的检定设备需上传1个检定证书附件'); return false; }
    }
    return true;
  }

  function renderUsage() {
    const rows = D.usage.map(u=>`<tr data-filter-name="${u.equipment.name}" data-filter-ref="${u.reference}" data-filter-applicant="${u.applicant}" data-filter-status="${u.equipment.status}"><td>${u.equipment.id}</td><td>${u.equipment.name}</td><td>${tag(u.equipment.status)}</td><td>${u.reference==='-'?'-':`<button class="link-btn" data-nav="${u.reference.startsWith('SQ')?'applicationDetail':'returnDetail'}">${u.reference}</button>`}</td><td>${u.applicant}</td><td>${u.time}</td><td><button class="link-btn" data-nav="history">查看历史记录</button></td></tr>`).join('');
    return `<section class="panel search-panel"><div class="search-grid"><div class="field-inline"><label>设备名称</label><input class="control" data-filter="name" placeholder="请输入设备名称"></div><div class="field-inline"><label>关联单号</label><input class="control" data-filter="ref" placeholder="请输入关联单号"></div><div class="field-inline"><label>创建时间</label><div class="date-pair"><input class="control" type="date"><span>～</span><input class="control" type="date"></div></div><div class="field-inline"><label>申请人</label><input class="control" data-filter="applicant" placeholder="请输入申请人"></div><div class="field-inline"><label>当前状态</label><select class="control" data-filter="status"><option value="">请选择当前状态</option>${['空闲','占用','维修','检定','报废','丢失'].map(x=>option(x)).join('')}</select></div><div class="search-actions"><button class="btn btn-primary" data-query>⌕ 查询</button><button class="btn" data-reset>↻ 重置</button></div></div><div class="divider"></div><div class="toolbar"><button class="btn" data-toast="已按当前条件导出设备使用台账">⇧ 导出</button></div></section><section class="table-panel"><div class="table-scroll"><table class="data-table usage-table"><thead><tr>${['设备编码','设备名称','当前状态','关联单号','当前申请人','时间','操作'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>${pagination(D.usage.length)}`;
  }

  function renderHistory() {
    const e = D.equipment[0];
    const rows = D.history.map(h=>`<tr><td>${h.time}</td><td>${tag(h.status)}</td><td>${h.type}</td><td>${h.ref==='-'?'-':`<button class="link-btn" data-nav="${h.ref.startsWith('SQ')?'applicationDetail':'returnDetail'}">${h.ref}</button>`}</td><td>${h.applicant}</td><td>${h.start}</td><td>${h.end}</td><td>${h.returned}</td><td class="left">${h.note}</td></tr>`).join('');
    return `<div class="form-page"><section class="form-section"><div class="section-head"><div class="section-title">设备基本信息</div><button class="btn" data-toast="已导出该设备完整使用轨迹">⇧ 导出历史</button></div><div class="record-summary"><div class="summary-item"><div class="summary-label">设备编号</div>${e.id}</div><div class="summary-item"><div class="summary-label">设备名称</div>${e.name}</div><div class="summary-item"><div class="summary-label">规格型号</div>${e.model}</div><div class="summary-item"><div class="summary-label">归属部门</div>${e.dept}</div><div class="summary-item"><div class="summary-label">当前状态</div>${tag(e.status)}</div><div class="summary-item"><div class="summary-label">启用状态</div>${tag(e.enabled)}</div><div class="summary-item"><div class="summary-label">最近检定日期</div>${e.checkDate}</div><div class="summary-item"><div class="summary-label">有效期</div>${e.valid}</div></div></section><section class="form-section"><div class="section-title">历史记录</div><div class="table-scroll"><table class="data-table history-table"><thead><tr>${['记录时间','设备状态','业务类型','关联单号','申请人','开始日期','结束日期','实际归还日期','备注 / 结果'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>${pagination(D.history.length)}</section><div class="form-actions"><button class="btn btn-primary" data-nav="usage">返回</button></div></div>`;
  }

  function renderPage() {
    let content = '';
    if (page === 'ledger') content = renderLedger();
    else if (page === 'equipmentAdd') content = equipmentForm('add');
    else if (page === 'equipmentDetail') content = equipmentForm('detail');
    else if (page === 'equipmentEdit') content = equipmentForm('edit');
    else if (page === 'applications') content = renderApplications();
    else if (page === 'applicationAdd') content = applicationForm(false);
    else if (page === 'applicationDetail') content = applicationForm(true);
    else if (page === 'returns') content = renderReturns();
    else if (page === 'returnProcess') content = returnForm(false);
    else if (page === 'returnDetail') content = returnForm(true);
    else if (page === 'usage') content = renderUsage();
    else if (page === 'history') content = renderHistory();
    renderShell(content);
    document.title = `AI数智检测 - ${routes[page][0]}`;
    bindPageState();
  }

  function toast(message) {
    const node = document.createElement('div'); node.className = 'toast'; node.textContent = message; document.body.appendChild(node); setTimeout(()=>node.remove(), 1800);
  }
  function queryRows() {
    const filters = Array.from(document.querySelectorAll('[data-filter]')).map(el=>({key:el.dataset.filter,value:el.value.trim()})).filter(x=>x.value);
    let count = 0;
    document.querySelectorAll('.data-table tbody tr').forEach(row=>{
      const pass = filters.every(f=>String(row.dataset[`filter${f.key[0].toUpperCase()}${f.key.slice(1)}`] || '').includes(f.value));
      row.style.display = pass ? '' : 'none'; if (pass) count++;
    });
    const total = document.querySelector('[data-visible-count]'); if (total) total.textContent = count;
    toast(`查询完成，共 ${count} 条记录`);
  }
  function resetFilters() {
    document.querySelectorAll('[data-filter], .search-panel input[type="date"]').forEach(el=>el.value='');
    document.querySelectorAll('.data-table tbody tr').forEach(row=>row.style.display='');
    const total = document.querySelector('[data-visible-count]'); if (total) total.textContent = document.querySelectorAll('.data-table tbody tr').length;
    toast('筛选条件已重置');
  }
  function updateSelectedDevices() {
    const body = document.getElementById('selectedDeviceBody'); if (body) body.innerHTML = selectedDeviceRows(false);
  }
  function updateApplicationState() {
    const reason = document.getElementById('applicationReason'); const task = document.getElementById('applicationTask'); const label = document.getElementById('taskLabel');
    if (reason && task) { const required = reason.value === '检测'; if (!reason.disabled) task.disabled = false; task.required = required; if (label) label.classList.toggle('required', required); if (!required && !reason.disabled) task.value=''; }
    if (reason && !reason.disabled) {
      const available = new Set(D.equipment.filter(device=>isSelectableForReason(device,reason.value)).map(device=>device.id));
      selectedDevices = selectedDevices.filter(device=>available.has(device.id));
      updateSelectedDevices();
    }
    updateDeviceEligibility();
  }
  function updateDeviceEligibility() {
    const reason = currentApplicationReason();
    const message = document.getElementById('modalEligibilityText');
    if (message) message.textContent = `${eligibilityText(reason)} 占用、检定、维修设备可查看关联申请单；报废、丢失设备不可选择。`;
    document.querySelectorAll('[data-device-id]').forEach(row=>{
      const device = D.equipment.find(item=>item.id===row.dataset.deviceId);
      const selectable = isSelectableForReason(device,reason);
      const checkbox = row.querySelector('.modal-check');
      row.dataset.deviceSelectable = selectable ? 'true' : 'false';
      row.classList.toggle('device-unavailable',!selectable);
      if (checkbox) { checkbox.disabled=!selectable; if(!selectable) checkbox.checked=false; }
    });
  }
  function filterDeviceModalRows() {
    const name = (document.getElementById('modalDeviceName') || {}).value || '';
    const status = (document.getElementById('modalDeviceStatus') || {}).value || '';
    document.querySelectorAll('[data-modal-name]').forEach(row => {
      row.style.display = row.dataset.modalName.includes(name.trim()) && (!status || row.dataset.deviceStatus === status) ? '' : 'none';
    });
  }
  function updateReborrow() {
    const ways = Array.from(document.querySelectorAll('.handle-way')); const section = document.getElementById('reborrowSection'); if (section) section.style.display = ways.some(x=>x.value==='再次借用') ? 'block' : 'none';
  }
  function updateLostDispositionFields() {
    const status = document.getElementById('equipmentStatus');
    const enabled = document.getElementById('equipmentEnabled');
    const recovery = document.getElementById('recoveryNote');
    const disposal = document.getElementById('disposalNote');
    if (!status || status.dataset.originalStatus !== '丢失') return;
    if (recovery) recovery.closest('.form-field').style.display = status.value === '空闲' ? '' : 'none';
    if (disposal) disposal.closest('.form-field').style.display = status.value === '报废' ? '' : 'none';
    if (enabled) { enabled.value='禁用'; enabled.disabled=true; }
  }
  function saveEquipmentForm() {
    const form = document.querySelector('.form-page[data-equipment-id]');
    const companySelect = document.getElementById('equipmentTestingCompany');
    const company = D.testingCompanies.find(item => item.id === (companySelect ? companySelect.value : '')) || null;
    const id = form.dataset.equipmentId;
    const companyData = { testingCompanyId:company ? company.id : '', testingCompanyName:company ? company.name : '' };
    if (page === 'equipmentEdit') {
      const device = D.equipment.find(item => item.id === id);
      const status = document.getElementById('equipmentStatus');
      const enabled = document.getElementById('equipmentEnabled');
      const period = document.getElementById('equipmentPeriod');
      const trace = document.getElementById('equipmentTrace');
      if (device && period && trace) Object.assign(device,{period:period.value,trace:trace.value});
      if (status && status.dataset.originalStatus === '丢失') {
        const note = status.value === '空闲' ? (document.getElementById('recoveryNote') || {}).value : (document.getElementById('disposalNote') || {}).value;
        if (status.value === '空闲' && !String(note||'').trim()) { toast('丢失设备找回时必须填写找回说明'); return; }
        if (status.value === '报废' && !String(note||'').trim()) { toast('丢失设备报废时必须填写报废原因或处置说明'); return; }
        const overrides = JSON.parse(localStorage.getItem('equipmentStateOverridesDemo') || '{}');
        overrides[id] = { status:status.value, enabled:'禁用', currentApplication:'' };
        localStorage.setItem('equipmentStateOverridesDemo',JSON.stringify(overrides));
        if (device) Object.assign(device,overrides[id]);
        if (status.value !== '丢失') {
          const history = JSON.parse(localStorage.getItem('equipmentLifecycleHistoryDemo') || '[]');
          history.push({ time:'2026-08-31 16:21', status:status.value, type:status.value==='空闲'?'设备找回':'设备报废', ref:'-', applicant:'管理员', start:'-', end:'-', returned:'-', note:String(note).trim() });
          localStorage.setItem('equipmentLifecycleHistoryDemo',JSON.stringify(history));
        }
      } else if (device && status && enabled) {
        Object.assign(device,{status:status.value,enabled:status.value==='报废'?'禁用':enabled.value});
      }
      toast('设备信息已更新');
      setTimeout(()=>navigate('equipmentDetail',`id=${encodeURIComponent(id)}`),450);
      return;
    }
    const fieldValue = fieldId => (document.getElementById(fieldId) || {}).value || '';
    const invoiceInput = document.getElementById('purchaseInvoice');
    const certificateInput = document.getElementById('inspectionCertificate');
    const inspection = {
      date:fieldValue('inspectionDate'),
      dept:fieldValue('inspectionDept').trim(),
      valid:fieldValue('inspectionValid'),
      cert:fieldValue('inspectionCert').trim(),
      result:fieldValue('inspectionResult'),
      file:certificateInput && certificateInput.files[0] ? certificateInput.files[0].name : '',
      source:'首次建档'
    };
    if (!inspection.date || !inspection.dept || !inspection.valid || !inspection.cert || !inspection.result || !inspection.file) {
      toast('请完整填写首次检定信息并上传检定证书附件');
      return;
    }
    const device = {
      id, name:fieldValue('equipmentName') || '新建设备', model:fieldValue('equipmentModel'), tech:fieldValue('equipmentTech'), maker:fieldValue('equipmentMaker'), factoryNo:fieldValue('equipmentFactoryNo'), currentNo:fieldValue('equipmentCurrentNo'),
      dept:fieldValue('equipmentDept') === '请选择归属部门' ? '' : fieldValue('equipmentDept'), purchaseDate:fieldValue('equipmentPurchaseDate'), purchaseAmount:fieldValue('equipmentPurchaseAmount'), invoice:invoiceInput && invoiceInput.files[0] ? invoiceInput.files[0].name : '',
      status:'空闲', enabled:'启用', checkDate:inspection.date, valid:inspection.valid, cert:inspection.cert, created:'2026-08-31 16:21', period:fieldValue('equipmentPeriod'), trace:fieldValue('equipmentTrace'), checkDept:inspection.dept, inspectionResult:inspection.result, certificateFile:inspection.file, currentApplication:'', inspectionRecords:[inspection], hasHistory:false,
      ...companyData
    };
    const devices = JSON.parse(localStorage.getItem('equipmentAddedDevicesDemo') || '[]').filter(item => item.id !== id);
    devices.push(device);
    localStorage.setItem('equipmentAddedDevicesDemo', JSON.stringify(devices));
    toast('设备保存成功');
    setTimeout(()=>navigate('equipmentDetail',`id=${encodeURIComponent(id)}`),450);
  }
  function bindPageState() {
    updateApplicationState();
    updateReborrow();
    updateLostDispositionFields();
    document.querySelectorAll('.device-condition').forEach(select=>syncReturnDeviceState(select.dataset.index,false));
  }

  document.addEventListener('click', event => {
    const closeTab = event.target.closest('[data-close-tab]');
    if (closeTab) { event.preventDefault(); event.stopPropagation(); let tabs=currentTabs().filter(x=>x!==closeTab.dataset.closeTab); sessionStorage.setItem('equipment-tabs',JSON.stringify(tabs)); navigate(tabs[tabs.length-1]||'ledger'); return; }
    const nav = event.target.closest('[data-nav]'); if (nav) { event.preventDefault(); navigate(nav.dataset.nav); return; }
    const navQuery = event.target.closest('[data-nav-query]'); if (navQuery) { navigate(navQuery.dataset.navQuery,navQuery.dataset.queryString); return; }
    const toastBtn = event.target.closest('[data-toast]'); if (toastBtn) { toast(toastBtn.dataset.toast); return; }
    const preview = event.target.closest('[data-preview-file]'); if (preview) { const file=preview.dataset.previewFile; window.open(`data:text/plain;charset=utf-8,${encodeURIComponent(`附件预览\n\n文件名：${file}\n\n此文件为HTML原型中的模拟附件。`)}`,'_blank'); return; }
    const download = event.target.closest('[data-download-file]'); if (download) { const file=download.dataset.downloadFile; const blob=new Blob([`AI数智检测系统模拟附件\r\n文件名：${file}`],{type:'application/octet-stream'}); const url=URL.createObjectURL(blob); const anchor=document.createElement('a'); anchor.href=url; anchor.download=file; document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(()=>URL.revokeObjectURL(url),500); toast(`已下载 ${file}`); return; }
    if (event.target.closest('[data-query]')) { queryRows(); return; }
    if (event.target.closest('[data-reset]')) { resetFilters(); return; }
    if (event.target.closest('[data-delete-row]')) { const row=event.target.closest('tr'); if(row) row.remove(); toast('记录已删除'); return; }
    if (event.target.closest('[data-delete-selected]')) { const rows=Array.from(document.querySelectorAll('.row-check:checked')).map(x=>x.closest('tr')); if(!rows.length){toast('请先勾选需要删除的记录');return;} rows.forEach(r=>r.remove()); toast(`已删除 ${rows.length} 条记录`); return; }
    if (event.target.closest('[data-toggle-all]')) { const checked=event.target.checked; document.querySelectorAll('.row-check').forEach(x=>x.checked=checked); return; }
    if (event.target.closest('[data-open-device-modal]')) { updateDeviceEligibility(); document.getElementById('deviceModal').classList.add('show'); return; }
    if (event.target.closest('[data-close-modal]')) { document.getElementById('deviceModal').classList.remove('show'); return; }
    if (event.target.closest('[data-open-column-modal]')) { document.getElementById('columnSettingsModal').classList.add('show'); return; }
    if (event.target.closest('[data-close-column-modal]')) { document.getElementById('columnSettingsModal').classList.remove('show'); return; }
    if (event.target.closest('[data-restore-columns]')) { const defaults=defaultLedgerColumns(); document.querySelectorAll('.ledger-column-check').forEach(input=>input.checked=defaults.includes(input.value)); toast('已恢复默认勾选，请点击确定保存'); return; }
    if (event.target.closest('[data-save-columns]')) { const selected=Array.from(document.querySelectorAll('.ledger-column-check:checked')).map(input=>input.value); if(!selected.length){toast('请至少保留一个展示字段');return;} localStorage.setItem(LEDGER_COLUMN_STORAGE,JSON.stringify(selected)); toast('列设置已保存'); setTimeout(()=>location.reload(),350); return; }
    if (event.target.closest('[data-modal-toggle-all]')) { const checked=event.target.checked; document.querySelectorAll('.modal-check:not(:disabled)').forEach(x=>{if(x.closest('tr').style.display!=='none')x.checked=checked;}); return; }
    if (event.target.closest('[data-modal-query]')) { filterDeviceModalRows(); return; }
    if (event.target.closest('[data-modal-reset]')) { document.getElementById('modalDeviceName').value=''; document.getElementById('modalDeviceStatus').value=''; filterDeviceModalRows(); return; }
    if (event.target.closest('[data-confirm-devices]')) { const ids=Array.from(document.querySelectorAll('.modal-check:checked')).map(x=>x.value); selectedDevices=D.equipment.filter(e=>ids.includes(e.id)); updateSelectedDevices(); document.getElementById('deviceModal').classList.remove('show'); toast(`已选择 ${selectedDevices.length} 台设备`); return; }
    const remove = event.target.closest('[data-remove-device]'); if(remove){selectedDevices=selectedDevices.filter(e=>e.id!==remove.dataset.removeDevice);updateSelectedDevices();return;}
    const save = event.target.closest('[data-save-go]'); if(save && (page==='equipmentAdd'||page==='equipmentEdit')) { saveEquipmentForm(); return; } if(save){
      if(page==='applicationAdd'){const reason=document.getElementById('applicationReason'),task=document.getElementById('applicationTask'),start=document.getElementById('applicationStart'),end=document.getElementById('applicationEnd');if(!start.value||!end.value){toast('请填写申请开始日期和结束日期');return;}if(end.value<start.value){toast('申请结束日期不得早于开始日期');return;}if(reason.value==='检测'&&!task.value){toast('检测申请必须选择关联任务');return;}if(!selectedDevices.length){toast('请至少选择一台关联设备');return;}}
      if(page==='returnProcess'){
        if(!validateReturnForm()) return;
        if(reasonParam()==='检定'){
          const normal=Array.from(document.querySelectorAll('.device-condition')).filter(select=>select.value==='正常');
          const records=JSON.parse(localStorage.getItem('equipmentInspectionRecordsDemo')||'[]');
          normal.forEach(select=>{const index=select.dataset.index;const file=document.getElementById(`returnCertificate${index}`);const certInput=document.querySelector(`.reason-detail[data-index="${index}"] input[value^="JD"]`);const equipmentId=(select.closest('[data-return-device]')||{}).dataset?.returnDevice||'';const record={equipmentId,date:'2026-08-29',dept:'湖北省计量测试技术研究院',result:'合格',valid:'2027-08-28',cert:certInput?certInput.value:`JD20260829${String(records.length+1).padStart(3,'0')}`,file:file.files[0].name,source:'检定申请'};if(!records.some(item=>item.equipmentId===record.equipmentId&&item.cert===record.cert))records.push(record);});
          localStorage.setItem('equipmentInspectionRecordsDemo',JSON.stringify(records));
        }
        const reminded=persistReturnState();
        toast(reminded.lost?'归还已完成；已向管理员生成一次“设备丢失”提醒':reminded.abnormal?'归还已完成；已向管理员生成设备异常提醒':'归还处理已完成，相关状态与历史记录已同步');
        setTimeout(()=>navigate(save.dataset.saveGo),700); return;
      }
      toast('保存成功'); setTimeout(()=>navigate(save.dataset.saveGo),500); return;
    }
  });

  document.addEventListener('change', event => {
    if (['applicationReason','applicationStart','applicationEnd'].includes(event.target.id)) updateApplicationState();
    if (event.target.classList.contains('device-condition')) syncReturnDeviceState(event.target.dataset.index);
    if (event.target.classList.contains('handle-way')) updateReborrow();
    if (event.target.id==='equipmentStatus') updateLostDispositionFields();
    if (event.target.id==='reborrowReason') { const task=document.getElementById('reborrowTask'); if(task){task.disabled=event.target.value!=='检测'; if(task.disabled)task.value='';} }
    if (event.target.classList.contains('single-file-input')) { const file=event.target.files && event.target.files[0]; if(!file)return; const control=event.target.closest('.upload-control'); control.querySelector('.selected-file-name').textContent=file.name; event.target.disabled=true; control.classList.add('file-locked'); toast(`已选择 ${file.name}，每个字段仅允许1个附件`); }
  });

  renderPage();
})();
