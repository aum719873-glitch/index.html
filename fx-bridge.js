/* fx-bridge.js
   ใส่ในหน้าเครื่องมือสร้างตัวละคร (ก่อน </body>):
     <script src="fx-bridge.js" data-effects="item-effect-maker.html"></script>
   - เพิ่มแถบปุ่ม "สร้างตัวละคร / สร้างเอฟเฟกต์" ด้านบน
   - กด "สร้างเอฟเฟกต์" = เปิดหน้าเอฟเฟกต์ทับเต็มจอ และส่งตัวละครปัจจุบันไปเป็นแบบอย่าง
   - หน้าตัวละครยังค้างอยู่ข้างหลัง กลับมาแล้วงานเดิมยังอยู่
   - ตัวละครที่ส่งไปมาจาก window.getCharacterImage() ถ้าคุณนิยามไว้ (คืนค่า data URL ของ PNG หรือ Promise)
     ถ้าไม่มี จะใช้ <canvas> ที่ใหญ่ที่สุดในหน้าแทน */
(() => {
  const S = document.currentScript, EF = (S && S.dataset.effects) || 'item-effect-maker.html';
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9000;display:flex;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px;background:#2b2d4f;font:700 14px Prompt,system-ui,sans-serif';
  const mkb = (t, on) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'flex:1;padding:10px;border-radius:10px;border:0;font:inherit;color:#fff;background:#464a7a'; b.onclick = on; bar.appendChild(b); return b };
  let fr = null;
  const b1 = mkb('🧍 สร้างตัวละคร', () => show(false)), b2 = mkb('✨ สร้างเอฟเฟกต์', () => show(true));
  function snap() {
    try {
      if (typeof window.getCharacterImage === 'function') return Promise.resolve(window.getCharacterImage());
      let best = null;
      document.querySelectorAll('canvas').forEach(c => { if (!best || c.width * c.height > best.width * best.height) best = c });
      return Promise.resolve(best ? best.toDataURL('image/png') : null);
    } catch (e) { return Promise.resolve(null) }
  }
  function send() { snap().then(src => { if (src && fr && fr.contentWindow) fr.contentWindow.postMessage({ type: 'fx-char', src }, '*') }) }
  function show(on) {
    if (on) {
      if (!fr) {
        fr = document.createElement('iframe'); fr.src = EF;
        fr.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9100;background:#1d1e33';
        document.body.appendChild(fr);
      }
      fr.style.display = 'block'; send();
    } else if (fr) fr.style.display = 'none';
    b1.style.background = on ? '#464a7a' : '#5b57e8'; b2.style.background = on ? '#5b57e8' : '#464a7a';
  }
  addEventListener('message', e => {
    if (!fr || e.source !== fr.contentWindow) return;
    const d = e.data || {};
    if (d.type === 'fx-ready') send();
    else if (d.type === 'fx-back') show(false);
    else if (d.type === 'fx-export') window.dispatchEvent(new CustomEvent('fx-export', { detail: d.effect }));
  });
  document.body.appendChild(bar); document.body.style.paddingTop = '56px';
  show(false);
})();
