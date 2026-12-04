/* fx-bridge.js
   ใส่ในหน้าเครื่องมือสร้างตัวละคร (ก่อน </body>):
     <script src="fx-bridge.js" data-effects="item-effect-maker.html" data-sound="sound-maker.html"></script>
   - แถบปุ่มด้านบน 3 อัน: สร้างตัวละคร / สร้างเอฟเฟกต์ / ใส่เสียง
   - เอฟเฟกต์และใส่เสียงเปิดทับเต็มจอ หน้าตัวละครค้างอยู่ข้างหลัง กลับมางานเดิมยังอยู่
   - เอฟเฟกต์: ตัวละครมาจาก window.getCharacterImage() (data URL ของ PNG หรือ Promise) ไม่มีก็ใช้ <canvas> ที่ใหญ่ที่สุด
   - ใส่เสียง: ตัวละครมาจาก window.getCharacterHTML() (ข้อความไฟล์ character.html หรือ Promise) */
(() => {
  const S = document.currentScript, D = S.dataset;
  const PG = { fx: D.effects || 'item-effect-maker.html', sd: D.sound || 'sound-maker.html' };
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9000;display:flex;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px;background:#2b2d4f;font:700 14px Prompt,system-ui,sans-serif';
  const B = {}, F = {};
  const mkb = (k, t) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'flex:1;padding:10px 4px;border-radius:10px;border:0;font:inherit;color:#fff;background:#464a7a'; b.onclick = () => show(k); bar.appendChild(b); B[k] = b };
  mkb('main', '🧍 ตัวละคร'); mkb('fx', '✨ เอฟเฟกต์'); mkb('sd', '🔊 เสียง');
  const snapImg = () => {
    try {
      if (typeof window.getCharacterImage === 'function') return Promise.resolve(window.getCharacterImage());
      let best = null;
      document.querySelectorAll('canvas').forEach(c => { if (!best || c.width * c.height > best.width * best.height) best = c });
      return Promise.resolve(best ? best.toDataURL('image/png') : null);
    } catch (e) { return Promise.resolve(null) }
  };
  const snapHtml = () => { try { return Promise.resolve(typeof window.getCharacterHTML === 'function' ? window.getCharacterHTML() : null) } catch (e) { return Promise.resolve(null) } };
  function send(k) {
    const w = F[k] && F[k].contentWindow; if (!w) return;
    if (k === 'fx') snapImg().then(src => { if (src) w.postMessage({ type: 'fx-char', src }, '*') });
    else snapHtml().then(html => { if (html) w.postMessage({ type: 'snd-char', html, name: 'character' }, '*') });
  }
  function show(k) {
    ['fx', 'sd'].forEach(x => { if (F[x]) F[x].style.display = x === k ? 'block' : 'none' });
    if (k !== 'main' && !F[k]) {
      const fr = F[k] = document.createElement('iframe'); fr.src = PG[k];
      fr.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9100;background:#1d1e33';
      document.body.appendChild(fr);
    }
    if (k !== 'main') { F[k].style.display = 'block'; send(k) }
    Object.keys(B).forEach(x => B[x].style.background = x === k ? '#5b57e8' : '#464a7a');
  }
  addEventListener('message', e => {
    const k = ['fx', 'sd'].find(x => F[x] && e.source === F[x].contentWindow); if (!k) return;
    const d = e.data || {};
    if (d.type === 'fx-ready' || d.type === 'snd-ready') send(k);
    else if (d.type === 'fx-back' || d.type === 'snd-back') show('main');
    else if (d.type === 'fx-export') window.dispatchEvent(new CustomEvent('fx-export', { detail: d.effect }));
  });
  document.body.appendChild(bar); document.body.style.paddingTop = '56px';
  show('main');
})();
