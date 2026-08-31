(function () {
  'use strict';

  const page = document.body.dataset.page || 'home';
  const params = new URLSearchParams(location.search);
  const $app = document.getElementById('app');
  const selectedKey = 'aiInspectionMobileSelectedDevices';
  const applicationsKey = 'aiInspectionMobileApplications';
  const mobileStateKey = 'aiInspectionMobileEquipmentStates';
  const mobileHistoryKey = 'aiInspectionMobileEquipmentHistory';
  const mobileLostReminderKey = 'aiInspectionMobileLostReminders';

  const devices = [
    { id: 'DE20260801001', name: '超声波测厚仪', model: 'UTM-1200', department: '市政桥梁', status: '空闲', enabled: true },
    { id: 'DE20260801007', name: '激光测距仪', model: 'LM-80', department: '钢结构', status: '空闲', enabled: true },
    { id: 'DE20260501009', name: '钢筋扫描仪', model: 'RC-800', department: '地基', status: '空闲', enabled: true },
    { id: 'DE20260401005', name: '混凝土强度仪', model: 'REB-530', department: '市政桥梁', status: '空闲', enabled: true },
    { id: 'DE20260601011', name: '裂缝测宽仪', model: 'HC-CK103', department: '材料', status: '维修', enabled: true, applicationNo: 'SQ202608280004' },
    { id: 'DE20260601015', name: '回弹仪', model: 'HT225-A', department: '材料', status: '检定', enabled: true, applicationNo: 'SQ202608260008' },
    { id: 'DE20260701003', name: '全站仪', model: 'TS-07', department: '地基', status: '空闲', enabled: false },
    { id: 'DE20260831012', name: '裂缝深度仪', model: 'FD-500', department: '钢结构', status: '丢失', enabled: false },
  ];

  const tasks = [
    { id: 'RW202608310021', station: '武汉站', status: '待检测' },
    { id: 'RW202608310035', station: '汉口站', status: '待检测' },
    { id: 'RW202609010006', station: '武昌站', status: '待检测' },
    { id: 'RW202609010012', station: '襄阳东站', status: '待检测' },
  ];

  const defaultApplications = [
    { no: 'SQ202608310001', applicant: '吴文浩', unit: '海康检测有限公司', reason: '检测', task: 'RW202608310021｜武汉站', start: '2026-08-31', end: '2026-09-02', createdAt: '2026-08-31 09:12', status: '使用中', overdue: false, deviceIds: ['DE20260801001', 'DE20260801007'] },
    { no: 'SQ202608280004', applicant: '吴文浩', unit: '海康检测有限公司', reason: '维修', task: '', start: '2026-08-28', end: '2026-09-01', createdAt: '2026-08-28 10:05', status: '使用中', overdue: false, deviceIds: ['DE20260601011'] },
    { no: 'SQ202608260008', applicant: '吴文浩', unit: '海康检测有限公司', reason: '检定', task: '', start: '2026-08-26', end: '2026-08-30', createdAt: '2026-08-26 14:30', status: '已结束', overdue: false, deviceIds: ['DE20260601015'] },
    { no: 'SQ202608210003', applicant: '吴文浩', unit: '海康检测有限公司', reason: '检测', task: 'RW202608210016｜襄阳东站', start: '2026-08-21', end: '2026-08-23', createdAt: '2026-08-21 08:42', status: '已结束', overdue: false, deviceIds: ['DE20260501009'] },
  ];

  const returnOrders = [
    { id: 'GH202608310001', application: 'SQ202608310001', person: '吴文浩', reason: '检测', task: 'RW202608310021｜武汉站', time: '2026-08-31 至 2026-09-02', status: '待处理', date: '', deviceIds: ['DE20260801001', 'DE20260801007'] },
    { id: 'GH202608300015', application: 'SQ202608260008', person: '吴文浩', reason: '检定', task: '', time: '2026-08-26 至 2026-08-30', status: '待处理', date: '', deviceIds: ['DE20260601015'] },
    { id: 'GH202608280009', application: 'SQ202608280004', person: '吴文浩', reason: '维修', task: '', time: '2026-08-28 至 2026-08-31', status: '待处理', date: '', deviceIds: ['DE20260601011'] },
    { id: 'GH202608230006', application: 'SQ202608210003', person: '吴文浩', reason: '检测', task: 'RW202608210016｜襄阳东站', time: '2026-08-21 至 2026-08-23', status: '已完成', date: '2026-08-23', deviceIds: ['DE20260501009'] },
  ];

  const usageRecords = [
    { id: 'DE20260801001', name: '超声波测厚仪', model: 'UTM-1200', status: '占用', order: 'SQ202608310001', applicant: '吴文浩', time: '2026-08-31 至 2026-09-02' },
    { id: 'DE20260801007', name: '激光测距仪', model: 'LM-80', status: '空闲', order: 'GH202608300015', applicant: '', time: '2026-08-30 归还' },
    { id: 'DE20260601011', name: '裂缝测宽仪', model: 'HC-CK103', status: '维修', order: 'SQ202608280004', applicant: '李娜', time: '2026-08-28 至 2026-09-01' },
    { id: 'DE20260831012', name: '裂缝深度仪', model: 'FD-500', status: '丢失', order: 'GH202608310006', applicant: '—', time: '2026-08-31 登记丢失' },
  ];

  const svg = (body, size = 24, className = '') => `<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const icons = {
    user: (s = 25) => svg('<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4.8 20c.6-4 3-6.1 7.2-6.1s6.6 2.1 7.2 6.1" fill="currentColor"/>', s),
    bell: (s = 25) => svg('<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 8.8h18C21 16 18 16 18 9Z" fill="currentColor"/><path d="M9.5 20a2.8 2.8 0 0 0 5 0" stroke="currentColor" stroke-width="1.8"/>', s),
    back: () => svg('<path d="m15 4-8 8 8 8" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>', 28),
    search: () => svg('<circle cx="10.7" cy="10.7" r="6.3" stroke="currentColor" stroke-width="1.8"/><path d="m15.8 15.8 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', 21),
    task: () => svg('<path d="M4 5h16v12H4z" stroke="currentColor" stroke-width="1.8"/><path d="M8 9h2v3H8zm6 0h2v3h-2zM9 20h6" stroke="currentColor" stroke-width="1.8"/>', 25),
    equipment: () => svg('<path d="M6 4h12l1 5v10H5V9l1-5Z" stroke="currentColor" stroke-width="1.8"/><path d="M5 9h14M9 14h2m3 0h1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', 25),
    message: () => svg('<path d="M4 4h16v14H9l-4 3v-3H4V4Z" stroke="currentColor" stroke-width="1.8"/><path d="M8 9h8m-8 4h5" stroke="currentColor" stroke-width="1.7"/>', 25),
    application: () => svg('<rect x="5" y="3" width="12" height="17" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 8h6m-6 4h4m6 2v6m-3-3h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', 38),
    returnBox: () => svg('<path d="M5 8h14v11H5V8Zm-1-3h16l-2 3H6L4 5Z" stroke="currentColor" stroke-width="1.8"/><path d="m13 13-3 2 3 2" stroke="currentColor" stroke-width="1.8"/>', 38),
    clipboard: () => svg('<rect x="5" y="5" width="14" height="16" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M9 5V3h6v2M9 10h6m-6 4h4" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="18" r="3" fill="white" stroke="currentColor" stroke-width="1.5"/><path d="M17 16.6v1.7l1 .6" stroke="currentColor" stroke-width="1.2"/>', 38),
    device: (s = 31) => svg('<rect x="6" y="3" width="11" height="17" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M9 7h5M9 11h5m-5 4h2" stroke="currentColor" stroke-width="1.6"/><circle cx="17.5" cy="17.5" r="3.5" fill="white" stroke="currentColor" stroke-width="1.5"/><path d="M17.5 15.7v3.6m-1.8-1.8h3.6" stroke="currentColor" stroke-width="1.3"/>', s),
    empty: () => svg('<path d="m5 9 7-4 7 4-7 4-7-4Z" fill="currentColor" opacity=".55"/><path d="M5 9v7l7 4 7-4V9" stroke="currentColor" stroke-width="1.4"/>', 44),
  };

  function load(key, fallback) {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch (_) { return fallback; }
  }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} }
  const persistedMobileStates = load(mobileStateKey, {});
  devices.forEach(device=>{ if(persistedMobileStates[device.id]) Object.assign(device,persistedMobileStates[device.id]); });
  usageRecords.forEach(record=>{ if(persistedMobileStates[record.id]) record.status=persistedMobileStates[record.id].status; });
  function esc(value) { return String(value ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c])); }
  function go(url) { location.href = url; }
  function toast(message) {
    document.querySelector('.toast')?.remove();
    const node = document.createElement('div'); node.className = 'toast'; node.textContent = message; document.body.appendChild(node);
    setTimeout(() => node.remove(), 2200);
  }
  function statusClass(status) { return ({ '空闲': 'idle', '占用': 'occupied', '维修': 'repair', '检定': 'inspect', '丢失': 'lost', '报废': 'scrap', '待处理': 'pending', '已完成': 'done', '未开始': 'not-started', '使用中': 'normal', '已结束': 'ended', '正常': 'normal', '异常': 'danger' })[status] || ''; }

  function statusBar() {
    return '<div class="status-bar"><span>16:21</span><span class="system-icons"><span class="signal">▮▮▮▮</span><span>⌁</span><span class="battery">35</span></span></div>';
  }
  function detailHeader(title, backUrl) {
    return `<header class="topbar">${statusBar()}<div class="topbar-row"><button class="back" data-go="${backUrl}" aria-label="返回">${icons.back()}</button><h1>${esc(title)}</h1></div></header>`;
  }
  function nav(active = 'equipment') {
    const item = (key, label, icon, href, badge = '') => `<a class="nav-item ${active === key ? 'active' : ''}" href="${href}">${icon}${badge ? `<i class="badge">${badge}</i>` : ''}<span>${label}</span></a>`;
    return `<nav class="bottom-nav" aria-label="主导航">${item('task', '任务', icons.task(), '/')}${item('equipment', '设备', icons.equipment(), './equipment-home.html')}${item('message', '消息', icons.message(), '#message', '1')}${item('mine', '我的', icons.user(25), '#mine')}</nav>`;
  }
  function shell(body, options = {}) {
    const header = options.home ? '' : detailHeader(options.title || '', options.back || './equipment-home.html');
    return `<main class="phone"><div class="page-scroll ${options.home ? '' : 'detail'}">${header}${body}</div>${nav(options.active || 'equipment')}</main>`;
  }
  function section(title, body, action = '') { return `<section class="section"><h2 class="section-title">${title}${action ? `<span class="section-action">${action}</span>` : ''}</h2>${body}</section>`; }
  function tag(status) { return `<span class="tag ${statusClass(status)}">${esc(status)}</span>`; }

  function renderHome() {
    const cards = [
      ['application', '设备申请', '发起申请并查看我的申请记录', icons.application(), './equipment-application-list.html'],
      ['return', '设备归还', '归还已使用设备，完成归还登记', icons.returnBox(), './equipment-return.html'],
      ['usage', '设备使用记录', '查看设备使用历史与记录详情', icons.clipboard(), './equipment-usage.html'],
    ].map(([, title, desc, icon, href]) => `<a class="feature-card" href="${href}"><span class="feature-icon">${icon}</span><span class="feature-copy"><strong>${title}</strong><span>${desc}</span></span><span class="arrow">›</span></a>`).join('');
    const hero = `<header class="hero">${statusBar()}<div class="brand-title">AI智能检测</div><div class="identity"><span class="avatar">${icons.user(31)}</span><span class="identity-text"><strong>吴文浩</strong><span>检测一组 · 普通用户</span></span><span class="bell-orb">${icons.bell(27)}</span></div></header>`;
    $app.innerHTML = shell(`${hero}<div class="home-content">${cards}</div>`, { home: true });
  }

  function getApplications() {
    const created = load(applicationsKey, []);
    return [...created, ...defaultApplications].filter(item => (item.applicant || '吴文浩') === '吴文浩');
  }
  function applicationCard(item) {
    const selectedDevices = devices.filter(device => item.deviceIds.includes(device.id));
    const deviceText = selectedDevices.length ? `${selectedDevices[0].name}${selectedDevices.length > 1 ? ` 等 ${selectedDevices.length} 台` : ''}` : '未关联设备';
    return `<article class="list-card application-record" data-status="${item.status}" data-search="${item.no} ${item.reason} ${item.task || ''}"><div class="list-head"><span class="device-icon">${icons.application()}</span><div class="list-title"><h3>${item.no}</h3><p>${item.createdAt}</p></div>${tag(item.status)}</div><div class="meta"><div class="meta-row"><span>申请事由</span><span>${item.reason}</span></div><div class="meta-row"><span>关联任务</span><span>${item.task || '—'}</span></div><div class="meta-row"><span>申请设备</span><span>${deviceText}</span></div><div class="meta-row"><span>申请时间</span><span>${item.start} 至 ${item.end}</span></div><div class="meta-row"><span>已逾期</span><span class="${item.overdue ? 'overdue-text' : ''}">${item.overdue ? '是' : '否'}</span></div></div><a class="card-action" href="./equipment-application.html?readonly=1&application=${item.no}"><span>查看申请详情</span><b>›</b></a></article>`;
  }
  function renderApplicationList() {
    const records = getApplications();
    const tabs = '<div class="filter-tabs application-tabs"><button class="active" data-application-filter="">全部</button><button data-application-filter="未开始">未开始</button><button data-application-filter="使用中">使用中</button><button data-application-filter="已结束">已结束</button></div>';
    const toolbar = `<div class="application-toolbar"><div class="search-wrap">${icons.search()}<input id="application-search" class="control" placeholder="搜索申请编号/任务单号"></div><button class="btn primary" data-new-application>发起申请</button></div>`;
    const cards = records.length ? records.map(applicationCard).join('') : `<div class="empty">${icons.empty()}<p>暂无设备申请记录</p></div>`;
    $app.innerHTML = shell(`<div class="content">${tabs}${toolbar}<p class="record-tip">仅展示当前登录用户“吴文浩”的设备申请记录</p><div id="application-record-list">${cards}</div></div>`, { title: '我的设备申请', back: './equipment-home.html' });
  }

  function getSelectedIds() {
    const current = load(selectedKey, null);
    if (Array.isArray(current)) return current;
    const defaults = ['DE20260801001', 'DE20260801007']; save(selectedKey, defaults); return defaults;
  }
  function selectedDeviceCard(device, readonly) {
    return `<div class="selected-card"><div class="selected-grid"><span>设备编号</span><span>${device.id}</span><span>设备名称</span><span>${device.name}</span><span>规格型号</span><span>${device.model}</span><span>当前状态</span><span>${tag(device.status)}</span></div>${readonly ? '' : `<button class="remove" data-remove-device="${device.id}">移除</button>`}</div>`;
  }
  function renderApplication() {
    const readonly = params.get('readonly') === '1';
    const record = readonly ? getApplications().find(item => item.no === params.get('application')) : null;
    const selected = devices.filter(d => (record?.deviceIds || getSelectedIds()).includes(d.id));
    const title = readonly ? '设备申请详情' : '设备申请';
    const reason = record?.reason || params.get('reason') || '检测';
    const taskValue = record?.task || 'RW202608310021｜武汉站';
    const knownTask = tasks.some(t => `${t.id}｜${t.station}` === taskValue);
    const taskOptions = `${!knownTask && taskValue ? `<option value="${taskValue}" selected>${taskValue}</option>` : ''}${tasks.map(t => { const value = `${t.id}｜${t.station}`; return `<option value="${value}" ${value === taskValue ? 'selected' : ''}>${value}</option>`; }).join('')}`;
    const info = `<div class="info-row"><span>申请编号</span><span>${esc(record?.no || 'SQ202609010001')}</span></div><div class="info-row"><span>申请人</span><span>吴文浩</span></div><div class="info-row"><span>所属单位</span><span>海康检测有限公司</span></div>${record ? `<div class="info-row"><span>申请状态</span><span>${tag(record.status)}</span></div>` : ''}<div class="form-row"><label class="required">申请事由</label><select id="reason" class="control" ${readonly ? 'disabled' : ''}><option ${reason === '检测' ? 'selected' : ''}>检测</option><option ${reason === '检定' ? 'selected' : ''}>检定</option><option ${reason === '维修' ? 'selected' : ''}>维修</option></select></div>`;
    const time = `<div class="form-row" id="task-row"><label class="required">关联任务</label><select id="task" class="control" ${readonly ? 'disabled' : ''}>${taskOptions}</select></div><div class="form-row"><label class="required">申请开始日期</label><input id="start-date" class="control" type="date" value="${record?.start || '2026-08-31'}" ${readonly ? 'readonly' : ''}></div><div class="form-row"><label class="required">申请结束日期</label><input id="end-date" class="control" type="date" value="${record?.end || '2026-09-02'}" ${readonly ? 'readonly' : ''}></div><p class="hint">申请日期用于记录计划使用时间和逾期提醒，不参与设备可选判断。</p>`;
    const choose = readonly ? '' : `<button class="btn small" id="choose-devices" data-go="./equipment-device-select.html?reason=${encodeURIComponent(reason)}">选择设备</button>`;
    const deviceBody = selected.length ? selected.map(d => selectedDeviceCard(d, readonly)).join('') : '<div class="empty">暂未选择设备</div>';
    const actions = readonly ? '' : '<div class="action-stack"><button class="btn primary" id="submit-application">提交申请</button><button class="btn" data-go="./equipment-application-list.html">取消</button></div>';
    $app.innerHTML = shell(`<div class="content">${section('申请信息', info)}${section('任务与时间', time)}${section('关联设备', deviceBody, choose)}${actions}</div>`, { title, back: './equipment-application-list.html' });
    syncTaskRequirement();
  }

  function syncTaskRequirement() {
    const reason = document.getElementById('reason'); const task = document.getElementById('task'); const row = document.getElementById('task-row');
    if (!reason || !task || !row) return;
    const isDetection = reason.value === '检测'; task.disabled = reason.disabled || !isDetection; row.querySelector('label').classList.toggle('required', isDetection);
    const choose=document.getElementById('choose-devices'); if(choose) choose.dataset.go=`./equipment-device-select.html?reason=${encodeURIComponent(reason.value)}`;
  }

  function renderDeviceSelect() {
    const reason=params.get('reason')||'检测';
    const eligible = devices.filter(d => d.status === '空闲' && (reason === '检测' ? d.enabled : true));
    const chosen = new Set(getSelectedIds());
    const cards = eligible.map(d => `<label class="select-device" data-device-name="${d.name.toLowerCase()}" data-device-status="${d.status}"><input type="checkbox" value="${d.id}" ${chosen.has(d.id) ? 'checked' : ''}><span><h3>${d.name}</h3><p>${d.id}　${d.model}</p><p>归属部门：${d.department}　${tag(d.status)}</p></span></label>`).join('');
    const rule=reason==='检测'?'仅展示当前“空闲 + 启用”的设备。':`${reason}申请展示当前所有“空闲”设备，禁用设备也可选择。`;
    const filter = `<div class="toolbar"><div class="search-wrap search">${icons.search()}<input id="device-search" class="control" placeholder="搜索设备名称/编号"></div><select id="device-status-filter" class="control" style="width:105px"><option value="">全部状态</option><option value="空闲">空闲</option></select></div><p class="hint">${rule}设备可选范围与申请日期无关；丢失设备不可选择。</p>`;
    const back=`./equipment-application.html?reason=${encodeURIComponent(reason)}`;
    const actions = `<div class="sticky-actions"><button class="btn" data-go="${back}">取消</button><button class="btn primary" id="confirm-devices" data-reason="${reason}">确定</button></div>`;
    $app.innerHTML = shell(`<div class="content">${filter}<div id="device-select-list" class="select-list">${cards}</div>${actions}</div>`, { title: '选择设备', back });
  }

  function returnCard(order) {
    const firstDevice = devices.find(d => order.deviceIds.includes(d.id));
    const href = order.status === '待处理' ? `./equipment-return-process.html?id=${order.id}` : `./equipment-return-process.html?id=${order.id}&readonly=1`;
    return `<article class="list-card return-order" data-status="${order.status}"><div class="list-head"><span class="device-icon">${icons.returnBox()}</span><div class="list-title"><h3>${order.id}</h3><p>关联申请：${order.application}</p></div>${tag(order.status)}</div><div class="meta"><div class="meta-row"><span>申请事由</span><span>${order.reason}</span></div><div class="meta-row"><span>申请设备</span><span>${firstDevice?.name || ''} 等 ${order.deviceIds.length} 台</span></div><div class="meta-row"><span>申请时间</span><span>${order.time}</span></div>${order.date ? `<div class="meta-row"><span>归还日期</span><span>${order.date}</span></div>` : ''}</div><a class="card-action" href="${href}"><span>${order.status === '待处理' ? '处理归还' : '查看详情'}</span><b>›</b></a></article>`;
  }
  function renderReturnList() {
    const tabs = '<div class="filter-tabs"><button class="active" data-return-filter="">全部</button><button data-return-filter="待处理">待处理</button><button data-return-filter="已完成">已完成</button></div>';
    $app.innerHTML = shell(`<div class="content">${tabs}<div class="search-wrap" style="margin-bottom:13px">${icons.search()}<input id="return-search" class="control" placeholder="搜索归还单号/申请单号"></div><div id="return-list">${returnOrders.map(returnCard).join('')}</div></div>`, { title: '设备归还', back: './equipment-home.html' });
  }

  function returnDeviceEditor(device, index, readonly) {
    return `<div class="return-device" data-return-device="${index}" data-device-id="${device.id}"><span class="device-icon">${icons.device()}</span><div class="return-main"><h3>${device.name}<span>${device.id}</span></h3><div class="form-row"><label>设备情况</label><select class="control condition" ${readonly ? 'disabled' : ''}><option>正常</option><option>异常</option><option>丢失</option></select></div><div class="form-row"><label>处理方式</label><select class="control handling" ${readonly ? 'disabled' : ''}><option value="立即归还">立即归还</option><option value="再次借用">再次借用</option></select></div><div class="form-row"><label>备注说明</label><textarea class="control return-note" ${readonly ? 'readonly' : ''} placeholder="异常或丢失时必填"></textarea></div><div class="abnormal-note"></div></div></div>`;
  }
  function specialFields(reason, readonly) {
    if (reason === '维修') return `<div id="special-result-section">${section('维修处理结果', `<div class="form-row"><label class="required">维修结果</label><select id="repair-result" class="control" ${readonly ? 'disabled' : ''}><option>维修完成</option><option>未修复</option></select></div><div class="form-row"><label class="required">维修说明</label><textarea id="repair-note" class="control" ${readonly ? 'readonly' : ''} placeholder="请输入维修说明"></textarea></div>`)}</div>`;
    if (reason === '检定') return `<div id="special-result-section">${section('检定处理结果', `<div class="form-row"><label class="required">检定结果</label><select id="inspect-result" class="control" ${readonly ? 'disabled' : ''}><option>合格</option><option>不合格</option></select></div><div class="form-row"><label class="required">最近检定日期</label><input id="inspect-date" class="control" type="date" value="2026-08-31" ${readonly ? 'readonly' : ''}></div><div class="form-row"><label class="required">检定部门</label><input id="inspect-dept" class="control" value="湖北省计量测试技术研究院" ${readonly ? 'readonly' : ''}></div><div class="form-row"><label class="required">有效期</label><input id="inspect-valid" class="control" type="date" value="2027-08-30" ${readonly ? 'readonly' : ''}></div><div class="form-row"><label class="required">证书号</label><input id="inspect-cert" class="control" value="JD202608310015" ${readonly ? 'readonly' : ''}></div><div class="form-row"><label class="required">证书附件</label><input id="inspect-file" class="control" type="file" accept=".pdf,.jpg,.jpeg,.png" ${readonly ? 'disabled' : ''}></div>`)}</div>`;
    return '';
  }
  function reborrowSection() {
    const taskOptions = tasks.map(t => `<option>${t.id}｜${t.station}</option>`).join('');
    return `<div id="reborrow-section" hidden>${section('再次借用信息', `<div class="form-row"><label class="required">新申请事由</label><select id="reborrow-reason" class="control"><option>检测</option><option>检定</option><option>维修</option></select></div><div class="form-row" id="reborrow-task-row"><label class="required">新关联任务</label><select id="reborrow-task" class="control">${taskOptions}</select></div><div class="form-row"><label class="required">新申请开始日期</label><input id="reborrow-start" class="control" type="date" value="2026-08-31"></div><div class="form-row"><label class="required">新申请结束日期</label><input id="reborrow-end" class="control" type="date" value="2026-09-03"></div><p class="hint">多台再次借用设备共用同一套申请事由、关联任务和时间段。</p>`)}</div>`;
  }
  function renderReturnProcess() {
    const order = returnOrders.find(o => o.id === params.get('id')) || returnOrders[0];
    const readonly = params.get('readonly') === '1' || order.status === '已完成';
    const orderInfo = `<div class="info-row"><span>归还单号</span><span>${order.id}</span></div><div class="info-row"><span>关联申请</span><span><a style="color:#1268f3" href="./equipment-application.html?readonly=1&application=${order.application}">${order.application}</a></span></div><div class="info-row"><span>归还人</span><span>${order.person}</span></div><div class="info-row"><span>归还日期</span><span>${order.date || '2026-08-31'}</span></div><div class="info-row"><span>归还状态</span><span>${tag(order.status)}</span></div>`;
    const original = `<div class="info-row"><span>申请事由</span><span>${order.reason}</span></div><div class="info-row"><span>关联任务</span><span>${order.task || '—'}</span></div><div class="info-row"><span>申请时间</span><span>${order.time}</span></div>`;
    const deviceEditors = order.deviceIds.map((id, index) => returnDeviceEditor(devices.find(d => d.id === id), index, readonly)).join('');
    const actions = readonly ? '' : '<div class="action-stack"><button class="btn primary" id="confirm-return">确认归还</button></div>';
    $app.innerHTML = shell(`<div class="content">${section('归还单信息', orderInfo)}${section('原申请信息', original)}${section('设备处理明细', deviceEditors)}${specialFields(order.reason, readonly)}${readonly ? '' : reborrowSection()}${actions}</div>`, { title: readonly ? '归还详情' : '设备归还', back: './equipment-return.html' });
    syncReborrow(); syncSpecialResultSection(order.reason);
  }

  function syncReturnDevice(container) {
    const condition = container.querySelector('.condition'); const handling = container.querySelector('.handling'); const note = container.querySelector('.abnormal-note');
    const exceptional=['异常','丢失'].includes(condition.value);
    if (exceptional) {
      handling.value = '立即归还'; handling.querySelector('option[value="再次借用"]').disabled = true;
      if(condition.value==='丢失') note.innerHTML='<p class="hint danger-hint">丢失说明必填；完成后设备登记为丢失并禁用。</p>';
      else if(['检定','维修'].includes(currentReturnReason())) note.innerHTML=`<p class="hint danger-hint">${currentReturnReason()}设备异常时不能完成归还，请处理后再提交。</p>`;
      else note.innerHTML='<p class="hint danger-hint">异常说明必填；检测归还允许完成并生成管理员提醒。</p>';
    } else {
      handling.querySelector('option[value="再次借用"]').disabled = false; note.innerHTML = '';
    }
  }
  function currentReturnOrder(){return returnOrders.find(o=>o.id===params.get('id'))||returnOrders[0];}
  function currentReturnReason(){return currentReturnOrder().reason;}
  function syncSpecialResultSection(reason=currentReturnReason()) {
    const sectionNode=document.getElementById('special-result-section'); if(!sectionNode)return;
    const conditions=[...document.querySelectorAll('.condition')];
    sectionNode.hidden=['检定','维修'].includes(reason)&&conditions.some(select=>select.value!=='正常');
  }
  function syncReborrow() {
    document.querySelectorAll('[data-return-device]').forEach(syncReturnDevice);
    const sectionNode = document.getElementById('reborrow-section'); if (!sectionNode) return;
    const any = [...document.querySelectorAll('.handling')].some(s => s.value === '再次借用'); sectionNode.hidden = !any;
  }

  function usageCard(record) {
    const iconClass = statusClass(record.status);
    const orderHref = record.order.startsWith('SQ') ? `./equipment-application.html?readonly=1&application=${record.order}` : `./equipment-return-process.html?id=${record.order}&readonly=1`;
    return `<article class="list-card usage-card" data-search="${record.name} ${record.id} ${record.order}" data-status="${record.status}"><div class="list-head"><span class="device-icon ${iconClass}">${icons.device()}</span><div class="list-title"><h3>${record.name}</h3><p>${record.id}</p></div>${tag(record.status)}</div><div class="meta"><div class="meta-row"><span>关联单号</span><span><a style="color:#1268f3" href="${orderHref}">${record.order}</a></span></div><div class="meta-row"><span>当前申请人</span><span>${record.applicant || '—'}</span></div><div class="meta-row"><span>时间</span><span>${record.time}</span></div></div><a class="card-action" href="./equipment-history.html?id=${record.id}"><span>查看历史记录</span><b>›</b></a></article>`;
  }
  function renderUsage() {
    const filter = `<div class="toolbar"><div class="search-wrap search">${icons.search()}<input id="usage-search" class="control" placeholder="搜索设备名称/申请单号"></div><select id="usage-status" class="control" style="width:94px"><option value="">全部状态</option><option>空闲</option><option>占用</option><option>维修</option><option>检定</option><option>丢失</option></select></div>`;
    $app.innerHTML = shell(`<div class="content">${filter}<div id="usage-list">${usageRecords.map(usageCard).join('')}</div></div>`, { title: '设备使用记录', back: './equipment-home.html' });
  }

  function renderHistory() {
    const record = usageRecords.find(r => r.id === params.get('id')) || usageRecords[0];
    const summary = `<div class="history-summary"><span class="device-icon ${statusClass(record.status)}">${icons.device()}</span><div><h2>${record.name}</h2><p>${record.id}　${record.model}</p><p>当前状态：${record.status}</p></div></div>`;
    const persisted=load(mobileHistoryKey,[]).filter(item=>item.id===record.id).map(item=>({title:item.type,time:item.time,status:item.status,order:item.order||'',detail:item.note||''}));
    const history = [...persisted,
      { title: '设备报废', time: '2026-08-31 17:02', status: '报废', order: '', detail: '管理员完成丢失设备处置，设备保持禁用' },
      { title: '设备找回', time: '2026-08-31 16:48', status: '空闲', order: '', detail: '现场找回设备，启用状态保持禁用' },
      { title: '设备丢失', time: '2026-08-31 16:21', status: '丢失', order: 'GH202608310006', detail: '归还清点时未发现设备，已提交丢失说明' },
      { title: '设备申请', time: '2026-08-31 09:12', status: '占用', order: 'SQ202608310001', detail: '申请人：吴文浩　计划 2026-08-31 至 2026-09-02' },
      { title: '设备归还', time: '2026-08-30 17:35', status: '空闲', order: 'GH202608300015', detail: '设备情况：正常　处理方式：立即归还' },
      { title: '设备申请', time: '2026-08-27 10:05', status: '占用', order: 'SQ202608270009', detail: '申请人：吴文浩　关联任务：RW202608270012｜汉口站' },
      { title: '首次建档', time: '2026-06-01 14:20', status: '空闲', order: '', detail: '设备新增并启用' },
    ].map(h => `<div class="timeline-item"><h3>${h.title}　${tag(h.status)}</h3><p>${h.time}</p>${h.order ? `<p>关联单号：<a style="color:#1268f3" href="${h.order.startsWith('SQ') ? `./equipment-application.html?readonly=1&application=${h.order}` : `./equipment-return-process.html?id=${h.order}&readonly=1`}">${h.order}</a></p>` : ''}<p>${h.detail}</p></div>`).join('');
    $app.innerHTML = shell(`<div class="content">${section('设备基本信息', summary)}<div class="timeline">${history}</div></div>`, { title: '设备历史记录', back: './equipment-usage.html' });
  }

  function filterDeviceList() {
    const key = (document.getElementById('device-search')?.value || '').trim().toLowerCase();
    const status = document.getElementById('device-status-filter')?.value || '';
    document.querySelectorAll('.select-device').forEach(card => {
      const matched = (!key || card.textContent.toLowerCase().includes(key)) && (!status || card.dataset.deviceStatus === status);
      card.hidden = !matched;
    });
  }
  function filterUsage() {
    const key = (document.getElementById('usage-search')?.value || '').trim().toLowerCase(); const status = document.getElementById('usage-status')?.value || '';
    document.querySelectorAll('.usage-card').forEach(card => { card.hidden = !((!key || card.dataset.search.toLowerCase().includes(key)) && (!status || card.dataset.status === status)); });
  }
  function filterReturns() {
    const key = (document.getElementById('return-search')?.value || '').trim().toLowerCase(); const status = document.querySelector('[data-return-filter].active')?.dataset.returnFilter || '';
    document.querySelectorAll('.return-order').forEach(card => { card.hidden = !((!key || card.textContent.toLowerCase().includes(key)) && (!status || card.dataset.status === status)); });
  }
  function filterApplications() {
    const key = (document.getElementById('application-search')?.value || '').trim().toLowerCase();
    const status = document.querySelector('[data-application-filter].active')?.dataset.applicationFilter || '';
    document.querySelectorAll('.application-record').forEach(card => {
      card.hidden = !((!key || card.dataset.search.toLowerCase().includes(key)) && (!status || card.dataset.status === status));
    });
  }

  function bindEvents() {
    document.addEventListener('click', event => {
      const goNode = event.target.closest('[data-go]'); if (goNode) { event.preventDefault(); go(goNode.dataset.go); return; }
      const navPlaceholder = event.target.closest('a[href="#message"],a[href="#mine"]'); if (navPlaceholder) { event.preventDefault(); toast('该入口沿用现有 APP 页面，本原型不重复建设'); return; }
      const remove = event.target.closest('[data-remove-device]'); if (remove) { const ids = getSelectedIds().filter(id => id !== remove.dataset.removeDevice); save(selectedKey, ids); renderApplication(); return; }
      const returnTab = event.target.closest('[data-return-filter]'); if (returnTab) { document.querySelectorAll('[data-return-filter]').forEach(b => b.classList.remove('active')); returnTab.classList.add('active'); filterReturns(); return; }
      const applicationTab = event.target.closest('[data-application-filter]'); if (applicationTab) { document.querySelectorAll('[data-application-filter]').forEach(b => b.classList.remove('active')); applicationTab.classList.add('active'); filterApplications(); return; }
      if (event.target.closest('[data-new-application]')) { save(selectedKey, []); go('./equipment-application.html'); return; }
      if (event.target.closest('#confirm-devices')) { const button=event.target.closest('#confirm-devices');const ids = [...document.querySelectorAll('.select-device input:checked')].map(i => i.value); save(selectedKey, ids); go(`./equipment-application.html?reason=${encodeURIComponent(button.dataset.reason||'检测')}`); return; }
      if (event.target.closest('#submit-application')) {
        const reason = document.getElementById('reason').value; const start = document.getElementById('start-date').value; const end = document.getElementById('end-date').value; const ids = getSelectedIds();
        if (reason === '检测' && !document.getElementById('task').value) return toast('检测申请必须选择关联任务');
        if (!start || !end || start > end) return toast('请填写正确的申请日期');
        if (!ids.length) return toast('请至少选择一台设备');
        const saved = load(applicationsKey, []);
        const applicationNo = `SQ20260831${String(saved.length + 2).padStart(4, '0')}`;
        saved.unshift({ no: applicationNo, applicant: '吴文浩', unit: '海康检测有限公司', reason, task: reason === '检测' ? document.getElementById('task').value : '', start, end, createdAt: '2026-08-31 16:21', status: '未开始', overdue: false, deviceIds: ids });
        save(applicationsKey, saved); save(selectedKey, []);
        toast(`设备申请 ${applicationNo} 提交成功`); setTimeout(() => go('./equipment-application-list.html'), 850); return;
      }
      if (event.target.closest('#confirm-return')) {
        const order=currentReturnOrder(); const editors=[...document.querySelectorAll('[data-return-device]')];
        for(const editor of editors){const condition=editor.querySelector('.condition').value;const note=editor.querySelector('.return-note').value.trim();if(['异常','丢失'].includes(condition)&&!note)return toast(`${condition}设备必须填写备注说明`);}
        if(['检定','维修'].includes(order.reason)&&editors.some(editor=>editor.querySelector('.condition').value==='异常')) return toast(`${order.reason}设备状态为异常时不能完成归还，请处理后再提交`);
        const allNormal=editors.every(editor=>editor.querySelector('.condition').value==='正常');
        if (allNormal && document.getElementById('repair-note') && !document.getElementById('repair-note').value.trim()) return toast('请填写维修说明');
        if (allNormal && document.getElementById('inspect-file') && !document.getElementById('inspect-file').files.length) return toast('请上传检定证书附件');
        const states=load(mobileStateKey,{}); const history=load(mobileHistoryKey,[]); const reminders=load(mobileLostReminderKey,[]); let lostReminder=false; let abnormalReminder=false;
        editors.forEach(editor=>{const id=editor.dataset.deviceId;const condition=editor.querySelector('.condition').value;const note=editor.querySelector('.return-note').value.trim();if(condition==='丢失'){states[id]={status:'丢失',enabled:false};const key=`${order.id}|${id}`;if(!reminders.includes(key)){reminders.push(key);lostReminder=true;}history.push({id,time:'2026-08-31 16:21',status:'丢失',type:'设备丢失',order:order.id,note});}else if(condition==='正常'){states[id]={status:'空闲',enabled:order.reason==='检定'?true:(devices.find(d=>d.id===id)?.enabled??true)};}else if(order.reason==='检测'){abnormalReminder=true;}});
        save(mobileStateKey,states);save(mobileHistoryKey,history);save(mobileLostReminderKey,reminders);
        const anyReborrow = [...document.querySelectorAll('.handling')].some(s => s.value === '再次借用');
        const message=lostReminder?'归还完成，已向管理员生成一次“设备丢失”提醒':abnormalReminder?'归还完成，已向管理员生成设备异常提醒':anyReborrow?'归还处理完成，已生成新的设备申请':'设备归还处理完成';
        toast(message); setTimeout(() => go('./equipment-return.html'), 1100); return;
      }
    });
    document.addEventListener('input', event => {
      if (event.target.id === 'device-search') filterDeviceList();
      if (event.target.id === 'usage-search') filterUsage();
      if (event.target.id === 'return-search') filterReturns();
      if (event.target.id === 'application-search') filterApplications();
    });
    document.addEventListener('change', event => {
      if (event.target.id === 'reason') { const reason=event.target.value;params.set('reason',reason);history.replaceState(null,'',`?${params.toString()}`);const eligible=new Set(devices.filter(device=>device.status==='空闲'&&(reason==='检测'?device.enabled:true)).map(device=>device.id));save(selectedKey,getSelectedIds().filter(id=>eligible.has(id)));renderApplication(); }
      if (event.target.id === 'device-status-filter') filterDeviceList();
      if (event.target.id === 'usage-status') filterUsage();
      const deviceEditor = event.target.closest('[data-return-device]'); if (deviceEditor && (event.target.matches('.condition') || event.target.matches('.handling'))) { syncReturnDevice(deviceEditor); syncReborrow(); syncSpecialResultSection(); }
      if (event.target.id === 'reborrow-reason') { const isDetection = event.target.value === '检测'; const task = document.getElementById('reborrow-task'); task.disabled = !isDetection; document.querySelector('#reborrow-task-row label').classList.toggle('required', isDetection); }
    });
  }

  ({ home: renderHome, 'application-list': renderApplicationList, application: renderApplication, 'device-select': renderDeviceSelect, 'return-list': renderReturnList, 'return-process': renderReturnProcess, usage: renderUsage, history: renderHistory }[page] || renderHome)();
  bindEvents();
})();
