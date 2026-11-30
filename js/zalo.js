// ZALO BOT: admin cài mã bot · giáo viên kết nối Zalo của mình · tự nhắn báo cáo điểm danh cho GVCN.
// Mã bot chỉ lưu trên Supabase (bảng app_settings, chỉ admin đọc); việc gửi tin chạy trong CSDL, trình duyệt không thấy mã.
(function (G) {
  'use strict';
  if (!G.CLOUD || !G.CLOUD.online) return;
  const V = G.CLOUD.views; const A = () => G.CLOUD.api;
  const $ = (s, r = document) => r.querySelector(s);
  const botName = async () => { const { data } = await A().sb.from('app_settings').select('value').eq('key', 'zalo_bot_name').maybeSingle(); return data ? data.value : ''; };

  // ---------- admin: Cài đặt Zalo ----------
  V.zalo = { render: async (root) => {
    const { sb, esc, toast } = A();
    const { data: rows } = await sb.from('app_settings').select('key,value,updated_at').in('key', ['zalo_bot_token', 'zalo_bot_name']);
    const get = (k) => (rows || []).find(r => r.key === k) || {};
    const tok = get('zalo_bot_token').value || '', name = get('zalo_bot_name').value || '';
    const { data: log } = await sb.from('zalo_log').select('*').order('created_at', { ascending: false }).limit(15);
    root.innerHTML = `<h2>💬 Cài đặt Zalo Bot</h2>
      <p class="muted small">Khi cán sự lớp lưu điểm danh, hệ thống <b>tự nhắn báo cáo qua Zalo</b> cho giáo viên chủ nhiệm. Mã bot chỉ lưu trên máy chủ, chỉ quản trị viên xem được.</p>
      <div class="zalo-steps"><b>Bước 1 – Tạo bot (làm một lần, trên điện thoại):</b>
        <ol><li>Mở Zalo, tìm tài khoản <b>Zalo Bot Manager</b> → trong khung chat chọn <b>Tạo bot</b>.</li>
          <li>Đặt tên bắt đầu bằng "Bot", ví dụ <b>Bot Tiến Thịnh EDU</b> → <b>Tạo Bot</b>.</li>
          <li>Zalo gửi cho bạn tin nhắn chứa <b>Bot Token</b> (dạng <code>12345678:abc-xyz…</code>). Sao chép và dán vào ô dưới.</li></ol></div>
      <form id="zbForm" class="zb-form"><label>Bot Token<input name="tok" type="password" autocomplete="off" placeholder="${tok ? '•••••• (đã lưu – dán mã mới để thay)' : 'dán Bot Token vào đây'}"></label>
        <label>Tên bot (để giáo viên tìm trên Zalo)<input name="name" value="${esc(name)}" placeholder="Bot Tiến Thịnh EDU"></label>
        <div class="row-actions"><button class="btn primary">💾 Lưu</button><button type="button" class="btn" id="zbTest" ${tok ? '' : 'disabled'}>🔎 Kiểm tra bot</button>
        <span class="small ${tok ? 'ok' : 'warn'}">${tok ? '✔ Đã có mã bot' : 'Chưa có mã bot'}</span></div></form>
      <div id="zbOut" class="small" style="margin-top:6px"></div>
      <div class="zalo-steps" style="margin-top:12px"><b>Bước 2 – Mỗi giáo viên chủ nhiệm kết nối Zalo của mình:</b> vào <b>Lớp chủ nhiệm</b> → nút <b>💬 Kết nối Zalo</b> → nhắn mã hiện ra cho bot → bấm kiểm tra. Bạn (admin) cũng kết nối được ở nút bên dưới.
        <div style="margin-top:6px"><button class="btn sm" id="zbMine">💬 Kết nối Zalo của tôi</button> <span class="small">${A().S.profile.zalo_chat_id ? '✅ Zalo của bạn đã kết nối' : 'Zalo của bạn chưa kết nối'}</span></div></div>
      <h3 style="margin-top:16px">Tin đã gửi gần đây</h3>
      <div class="table-wrap"><table class="gr-table"><thead><tr><th>Lúc</th><th>Loại</th><th>Người nhận</th><th>Kết quả</th></tr></thead><tbody>
      ${(log || []).map(l => { const p = A().profileOf(l.recipient) || {}; return `<tr><td>${A().fmtDate(l.created_at)}</td><td>${l.kind === 'attendance' ? 'Điểm danh' : esc(l.kind)}</td><td>${esc(p.full_name || '')}</td><td class="${l.ok ? 'ok' : 'warn'}">${l.ok ? '✔ đã gửi' : '✘ ' + esc(l.info || '')}</td></tr>`; }).join('') || '<tr><td colspan="4" class="muted">Chưa có tin nào.</td></tr>'}</tbody></table></div>`;
    $('#zbForm', root).onsubmit = async (e) => {
      e.preventDefault(); const f = e.target; const rowsUp = [];
      if (f.tok.value.trim()) rowsUp.push({ key: 'zalo_bot_token', value: f.tok.value.trim(), updated_at: new Date().toISOString() });
      rowsUp.push({ key: 'zalo_bot_name', value: f.name.value.trim(), updated_at: new Date().toISOString() });
      const { error } = await sb.from('app_settings').upsert(rowsUp); if (error) return toast('Lỗi: ' + error.message, 6000);
      toast('Đã lưu cài đặt Zalo.'); V.zalo.render(root);
    };
    if ($('#zbTest', root)) $('#zbTest', root).onclick = async () => {
      const out = $('#zbOut', root); out.textContent = 'Đang kiểm tra…';
      const { data, error } = await sb.rpc('zalo_bot_info');
      if (error) { out.innerHTML = `<span class="warn">${esc(error.message)}</span>`; return; }
      if (!data || data.ok === false || data.ok === 'false') { out.innerHTML = `<span class="warn">✘ ${esc((data && data.description) || 'Bot không phản hồi')}. Kiểm tra lại mã bot.</span>`; return; }
      const r = data.result || {}; const nm = r.display_name || r.account_name || r.name || '';
      out.innerHTML = `<span class="ok">✔ Bot hoạt động${nm ? ': <b>' + esc(nm) + '</b>' : ''}.</span>`;
      if (nm && nm !== name) { await sb.from('app_settings').upsert({ key: 'zalo_bot_name', value: nm }); const inp = $('#zbForm', root).name; if (inp) inp.value = nm; }
    };
    $('#zbMine', root).onclick = () => connect(() => V.zalo.render(root));
  } };

  // ---------- giáo viên: kết nối Zalo ----------
  async function connect(done) {
    const { sb, esc, toast, S } = A();
    const { data: code, error } = await sb.rpc('zalo_link_code'); if (error) return toast(error.message, 5000);
    const nm = await botName();
    const d = document.createElement('dialog'); d.className = 'cl-dialog';
    d.innerHTML = `<h3>💬 Kết nối Zalo để nhận báo cáo</h3>
      <ol class="zalo-ol"><li>Mở Zalo trên điện thoại, tìm bot <b>${esc(nm || '(hỏi quản trị viên tên bot)')}</b> và bấm <b>Quan tâm / Nhắn tin</b>.</li>
        <li>Gửi cho bot đúng tin nhắn: <span class="zalo-code">${esc(code)}</span> <button class="btn sm" id="zcCopy">Chép</button></li>
        <li>Quay lại đây bấm <b>Tôi đã gửi mã</b>.</li></ol>
      <p id="zcMsg" class="small"></p>
      <div class="modal-actions">${S.profile.zalo_chat_id ? '<button class="btn danger" id="zcOff">Ngắt kết nối</button>' : ''}<span class="spacer"></span><button class="btn" id="zcClose">Đóng</button><button class="btn primary" id="zcCheck">Tôi đã gửi mã</button></div>`;
    document.body.appendChild(d); d.showModal();
    const close = () => { d.close(); d.remove(); if (done) done(); };
    $('#zcClose', d).onclick = close; d.addEventListener('cancel', () => setTimeout(() => d.remove(), 0));
    $('#zcCopy', d).onclick = () => { try { navigator.clipboard.writeText(code); toast('Đã chép mã.'); } catch (e) { /* bỏ qua */ } };
    if ($('#zcOff', d)) $('#zcOff', d).onclick = async () => { await sb.rpc('zalo_unlink'); S.profile.zalo_chat_id = null; toast('Đã ngắt kết nối Zalo.'); close(); };
    $('#zcCheck', d).onclick = async (e) => {
      const b = e.target; b.disabled = true; $('#zcMsg', d).textContent = 'Đang kiểm tra tin nhắn trên Zalo…';
      const { data, error } = await sb.rpc('zalo_link_check'); b.disabled = false;
      if (error) { $('#zcMsg', d).innerHTML = `<span class="warn">${esc(error.message)}</span>`; return; }
      if (!data || !data.ok) { $('#zcMsg', d).innerHTML = `<span class="warn">${esc((data && data.description) || 'Chưa nhận được mã.')}</span>`; return; }
      S.profile.zalo_chat_id = 'ok'; toast('✅ Đã kết nối Zalo. Bot vừa nhắn xác nhận cho bạn.', 5000); close();
    };
  }

  // ---------- sau khi lưu điểm danh: máy chủ tự nhắn GVCN ----------
  async function sendAttendance(classId, date, session) {
    const { data, error } = await A().sb.rpc('send_attendance_report', { p_class: classId, p_date: date, p_session: session });
    if (error || !data) return { ok: false, msg: 'Chưa tự gửi được Zalo' + (error ? ': ' + error.message : '') + ' – em bấm "Gửi Zalo cho GVCN".' };
    if (data.sent > 0) return { ok: true, msg: `📨 Đã tự báo Zalo cho giáo viên chủ nhiệm.` };
    if (data.teachers === 0) return { ok: false, msg: 'Lớp chưa có giáo viên chủ nhiệm trên hệ thống.' };
    if (data.missing === data.teachers) return { ok: false, msg: 'Giáo viên chủ nhiệm chưa kết nối Zalo – em bấm "Gửi Zalo cho GVCN" để gửi tay.' };
    return { ok: false, msg: 'Chưa tự gửi được Zalo' + (data.error ? ': ' + data.error : '') + ' – em bấm "Gửi Zalo cho GVCN".' };
  }

  G.Zalo = { connect, sendAttendance, botName };
})(window);
