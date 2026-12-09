(function () {
  'use strict';

  const KEYS = {
    qr: 'equipmentQrRegistryV3',
    scans: 'equipmentScanResultsV3',
    trace: 'equipmentScanAuditV3',
    applicationDocuments: 'equipmentApplicationsV3',
    returnDrafts: 'equipmentReturnDraftsV3'
  };
  const PUBLIC_BASE = 'https://b297ry52w8-dev.github.io/equipment-management-prototype/pages/equipment-qr-info.html';
  const LABEL = { widthMm: 60, heightMm: 40, dpi: 300 };

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || '') || fallback; } catch (_) { return fallback; }
  }
  function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); return value; }
  function now() { return new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'); }
  function safeName(value) { return String(value || '').replace(/[\\/:*?"<>|]/g, '_').replace(/[. ]+$/g, '') || '设备二维码'; }
  function payloadFor(device) { return `${PUBLIC_BASE}?id=${encodeURIComponent(device.id)}`; }

  function ensureCodes(devices) {
    const registry = read(KEYS.qr, {});
    let changed = false;
    (devices || []).forEach(device => {
      if (!device || !device.id || registry[device.id]) return;
      registry[device.id] = { token: `EQR-${device.id}`, payload: payloadFor(device), createdAt: now() };
      changed = true;
    });
    if (changed) write(KEYS.qr, registry);
    return registry;
  }

  function getCode(device) {
    return ensureCodes([device])[device.id];
  }

  function makeQr(text, cellSize, margin) {
    if (typeof window.qrcode !== 'function') throw new Error('二维码编码组件未加载');
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const modules = qr.getModuleCount();
    const size = (modules + margin * 2) * cellSize;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000';
    for (let row = 0; row < modules; row++) {
      for (let col = 0; col < modules; col++) {
        if (qr.isDark(row, col)) ctx.fillRect((col + margin) * cellSize, (row + margin) * cellSize, cellSize, cellSize);
      }
    }
    return canvas;
  }

  function renderSquare(target, device, size) {
    const qr = makeQr(getCode(device).payload, 8, 4);
    target.replaceChildren(qr);
    qr.style.width = `${size || 176}px`;
    qr.style.height = `${size || 176}px`;
    qr.setAttribute('aria-label', `${device.name}二维码`);
  }

  function renderLabel(target, device) {
    const canvas = labelCanvas(device);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `浙江中能，${device.name}，${device.id}，设备二维码标签`);
    target.replaceChildren(canvas);
  }

  function wrapName(ctx, text, maxWidth) {
    const chars = Array.from(String(text || ''));
    const lines = ['', ''];
    let index = 0;
    for (const char of chars) {
      if (index === 0 && ctx.measureText(lines[0] + char).width > maxWidth) index = 1;
      if (index === 1 && ctx.measureText(lines[1] + char).width > maxWidth) {
        lines[1] = lines[1].slice(0, Math.max(0, lines[1].length - 1)) + '…';
        break;
      }
      lines[index] += char;
    }
    return lines.filter(Boolean);
  }

  function labelCanvas(device) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(LABEL.widthMm / 25.4 * LABEL.dpi);
    canvas.height = Math.round(LABEL.heightMm / 25.4 * LABEL.dpi);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    // 四个模块的静区包含在码图中，以整数倍放大，保持二维码边缘清晰。
    const qr = makeQr(getCode(device).payload, 1, 4);
    const qrSize = qr.width * Math.max(1, Math.floor(304 / qr.width));
    const qrX = Math.round(16 + (304 - qrSize) / 2);
    const qrY = Math.round((canvas.height - qrSize) / 2);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qr, qrX, qrY, qrSize, qrSize);
    ctx.fillStyle = '#d9dee8'; ctx.fillRect(334, 88, 2, 296);
    const textX = 356; const textWidth = canvas.width - textX - 24;
    ctx.fillStyle = '#101828'; ctx.font = '700 36px "Microsoft YaHei", sans-serif';
    ctx.fillText('浙江中能', textX, 164);
    ctx.font = '700 40px "Microsoft YaHei", sans-serif';
    const lines = wrapName(ctx, device.name, textWidth);
    const nameY = lines.length > 1 ? 221 : 246;
    lines.forEach((line, index) => ctx.fillText(line, textX, nameY + index * 50));
    ctx.fillStyle = '#344054';
    let codeFontSize = 29;
    ctx.font = `500 ${codeFontSize}px Arial, "Microsoft YaHei", sans-serif`;
    while (ctx.measureText(device.id).width > textWidth && codeFontSize > 12) {
      codeFontSize--;
      ctx.font = `500 ${codeFontSize}px Arial, "Microsoft YaHei", sans-serif`;
    }
    ctx.fillText(device.id, textX, lines.length > 1 ? 340 : 326, textWidth);
    return canvas;
  }

  async function canvasBlob(canvas) {
    const blob = await new Promise((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error('PNG生成失败')), 'image/png'));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    // Canvas 默认导出为 96dpi；写入 PNG pHYs，令打印软件按 300dpi 读取标签尺寸。
    const physical = new Uint8Array(21);
    const physicalView = new DataView(physical.buffer);
    physicalView.setUint32(0, 9);
    physical.set([112, 72, 89, 115], 4);
    const pixelsPerMetre = Math.round(LABEL.dpi / 0.0254);
    physicalView.setUint32(8, pixelsPerMetre);
    physicalView.setUint32(12, pixelsPerMetre);
    physical[16] = 1;
    physicalView.setUint32(17, crc32(physical.subarray(4, 17)));
    const chunks = [bytes.subarray(0, 8)];
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let offset = 8; offset < bytes.length;) {
      const length = view.getUint32(offset);
      const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
      const next = offset + length + 12;
      if (type !== 'pHYs') chunks.push(bytes.subarray(offset, next));
      if (type === 'IHDR') chunks.push(physical);
      offset = next;
    }
    return new Blob(chunks, { type: 'image/png' });
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
    anchor.href = url; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function downloadLabel(device) {
    downloadBlob(await canvasBlob(labelCanvas(device)), `${safeName(device.name + device.id)}.png`);
  }

  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1); table[n] = c >>> 0; }
    return table;
  })();
  function crc32(bytes) { let crc = 0xffffffff; for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0; }
  function u16(value) { return [value & 255, (value >>> 8) & 255]; }
  function u32(value) { return [value & 255, (value >>> 8) & 255, (value >>> 16) & 255, (value >>> 24) & 255]; }
  async function zipStore(entries) {
    const encoder = new TextEncoder(); const parts = []; const central = []; let offset = 0;
    for (const entry of entries) {
      const name = encoder.encode(entry.name); const data = new Uint8Array(await entry.blob.arrayBuffer()); const crc = crc32(data);
      const local = new Uint8Array([80,75,3,4,20,0,0,8,0,0,0,0,0,0,...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),0,0,...name]);
      parts.push(local, data);
      central.push(new Uint8Array([80,75,1,2,20,0,20,0,0,8,0,0,0,0,0,0,...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),0,0,0,0,0,0,0,0,0,0,0,0,...u32(offset),...name]));
      offset += local.length + data.length;
    }
    const centralSize = central.reduce((sum, part) => sum + part.length, 0);
    return new Blob([...parts, ...central, new Uint8Array([80,75,5,6,0,0,0,0,...u16(entries.length),...u16(entries.length),...u32(centralSize),...u32(offset),0,0])], { type: 'application/zip' });
  }
  async function downloadBatch(devices) {
    ensureCodes(devices);
    const entries = [];
    for (const device of devices) {
      try { entries.push({ name: `${safeName(device.name + device.id)}.png`, blob: await canvasBlob(labelCanvas(device)) }); }
      catch (error) { throw new Error(`设备${device.name}（${device.id}）生成失败：${error.message || '未知原因'}`); }
    }
    downloadBlob(await zipStore(entries), `设备二维码_${new Date().toISOString().slice(0, 10)}.zip`);
  }

  function scanKey(type, documentId, equipmentId) { return `${type}|${documentId}|${equipmentId}`; }
  function getScan(type, documentId, equipmentId) { return read(KEYS.scans, {})[scanKey(type, documentId, equipmentId)] || null; }
  function setScan(type, documentId, device, operator, source) {
    const scans = read(KEYS.scans, {}); const key = scanKey(type, documentId, device.id);
    if (scans[key]) return { duplicate: true, record: scans[key] };
    const record = { scanned: true, documentId, equipmentId: device.id, operator: operator || '吴文浩', time: now(), type, source: source || 'APP摄像头' };
    scans[key] = record; write(KEYS.scans, scans);
    const trace = read(KEYS.trace, []); trace.push(record); write(KEYS.trace, trace);
    return { duplicate: false, record };
  }
  function clearScan(type, documentId, equipmentId) { const scans = read(KEYS.scans, {}); delete scans[scanKey(type, documentId, equipmentId)]; write(KEYS.scans, scans); }
  function scannedCount(type, documentId, devices) { return (devices || []).filter(device => getScan(type, documentId, device.id)).length; }
  function parseEquipmentId(raw) {
    const text = String(raw || '').trim();
    const direct = text.match(/\bDE\d{8,}\b/i); if (direct) return direct[0].toUpperCase();
    try { return new URL(text).searchParams.get('id') || ''; } catch (_) { return ''; }
  }

  window.EquipmentQR = { KEYS, PUBLIC_BASE, read, write, ensureCodes, getCode, renderSquare, renderLabel, labelCanvas, downloadLabel, downloadBatch, getScan, setScan, clearScan, scannedCount, parseEquipmentId, safeName };
})();
