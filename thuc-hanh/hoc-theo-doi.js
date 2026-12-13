/* THEO DÕI HỌC (trang Quản lý, chỉ quản trị).
   Dữ liệu:
   - hanh_vi/{uid}          tóm tắt: lần học cuối, đang ở đoạn nào, tổng thời gian, số phút từng ngày, số câu trả lời đúng
   - hanh_vi/{uid}/lo/{id}  từng sự kiện: vào đoạn, rời đoạn (ở bao lâu), trả lời câu nào đúng sai, bấm video...
   - tien_do/{uid}          tiến độ: đã xem đoạn nào, làm bài thực hành được mấy câu đúng
   - noi_dung/muc-luc       tên các đoạn và số chữ (để ước thời gian đọc)
   Nhận xét đọc kỹ hay lướt: so thời gian ở đoạn với thời gian đọc ước tính (180 chữ mỗi phút, ít nhất 20 giây). */
window.HocTheoDoi = (function () {
  'use strict';
  var TRANG = [['huong-dan', 'Hướng dẫn', 'tvcl-lops-modau'], ['chang-1', 'Chặng 1', 'tvcl-lops-chang1'], ['chang-2', 'Chặng 2', 'tvcl-lops-chang2'], ['chang-3', 'Chặng 3', 'tvcl-lops-chang3'], ['chang-4', 'Chặng 4', 'tvcl-lops-chang4']];
  var SU_KIEN = {
    bo_qua_ly_thuyet: 'Bỏ qua lý thuyết, vào thẳng thực hành', bam_tiep_khi_chua_lam_xong: 'Bấm đọc tiếp khi chưa làm xong bài', goi_y_hoc_lai: 'Được gợi ý học lại (sai nhiều)',
    bam_hoc_lai: 'Bấm học lại lý thuyết', xem_lai_ly_thuyet: 'Quay lại xem lý thuyết', phong_to_la_so: 'Phóng to lá số', chon_luyen_them: 'Chọn làm thêm lá số', bo_qua_luyen_them: 'Bỏ qua phần luyện thêm',
    xem_luan_mau: 'Xem luận mẫu', mo_muc_luc: 'Mở mục lục', bam_video: 'Bấm mở video'
  };
  var o, box, muc = null, tomTat = {}, tienDo = {}, tenDoan = {}, doanTrang = {};

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ngayGio(d) { return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function gio(d) { return p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function phut(ms) { if (!ms) return '0 phút'; var m = Math.round(ms / 60000); if (m < 1) return Math.round(ms / 1000) + ' giây'; if (m < 60) return m + ' phút'; return Math.floor(m / 60) + ' giờ ' + (m % 60) + ' phút'; }
  function truoc(ts) {
    if (!ts || !ts.toDate) return null; var ms = Date.now() - ts.toDate().getTime(), m = Math.floor(ms / 60000);
    if (m < 10) return { t: 'Đang học (vừa xong ' + Math.max(m, 0) + ' phút trước)', c: 'dang' };
    if (m < 60) return { t: m + ' phút trước', c: 'nay' };
    var h = Math.floor(m / 60); if (h < 24) return { t: h + ' giờ trước', c: 'nay' };
    var d = Math.floor(h / 24); return { t: d + ' ngày trước', c: d >= 3 ? 'lau' : 'nay' };
  }
  function ymd(off) { return new Date(Date.now() + 7 * 3600000 - off * 86400000).toISOString().slice(0, 10); }
  function bayNgay(x) { var t = 0, n = (x && x.ngay) || {}; for (var i = 0; i < 7; i++) t += n[ymd(i)] || 0; return t; }
  function luu(uid, key) { var d = tienDo[uid] && tienDo[uid][key]; try { return d ? JSON.parse(d) : null; } catch (e) { return null; } }
  function tenNguoi(x) { return (x.xung_ho ? x.xung_ho.charAt(0).toUpperCase() + x.xung_ho.slice(1) + ' ' : '') + (x.ten || x.email || '(chưa có tên)'); }

  function napChung() {
    box.textContent = ''; box.appendChild(el('p', 'ql-trong', 'Đang tải dữ liệu học…'));
    return Promise.all([
      o.db.collection('noi_dung').doc('muc-luc').get().then(function (s) { muc = s.exists ? JSON.parse(s.data().html) : {}; })
        .catch(function () { muc = {}; }),
      o.db.collection('hanh_vi').get().then(function (s) { tomTat = {}; s.docs.forEach(function (d) { tomTat[d.id] = d.data(); }); }),
      o.db.collection('tien_do').get().then(function (s) { tienDo = {}; s.docs.forEach(function (d) { tienDo[d.id] = d.data().d || {}; }); })
    ]).then(function () {
      tenDoan = {}; doanTrang = {};
      Object.keys(muc).forEach(function (p) { muc[p].forEach(function (s) { tenDoan[s.id] = s.t; doanTrang[s.id] = p; }); });
    });
  }

  /* ===== DANH SÁCH TỔNG QUAN ===== */
  var loc = 'tat_ca';
  function tongQuan() {
    box.textContent = '';
    var hv = o.hocVien().filter(function (x) { return x.trang_thai === 'da_duyet'; });
    var dangHoc = 0, tuanNay = 0, lau = 0, chua = 0;
    var rows = hv.map(function (x) {
      var t = tomTat[x.id], r = { x: x, t: t, tr: t ? truoc(t.lan_cuoi) : null, tuan: bayNgay(t) };
      if (!t && !tienDo[x.id]) chua++; else if (t) { if (r.tr && r.tr.c === 'dang') dangHoc++; if (r.tuan > 0) tuanNay++; if (r.tr && r.tr.c === 'lau') lau++; }
      return r;
    });
    var sum = el('div', 'td-sum');
    [[hv.length, 'học viên đã duyệt'], [dangHoc, 'đang học lúc này'], [tuanNay, 'có học trong 7 ngày'], [lau, 'đã 3 ngày trở lên chưa vào'], [chua, 'chưa vào học lần nào']].forEach(function (a) {
      var b = el('div', 'td-box'); b.appendChild(el('b', null, String(a[0]))); b.appendChild(el('span', null, a[1])); sum.appendChild(b);
    });
    box.appendChild(sum);
    var tabs = el('div', 'ql-tabs');
    [['tat_ca', 'Tất cả'], ['tuan', 'Có học tuần này'], ['lau', 'Lâu chưa vào'], ['chua', 'Chưa vào lần nào']].forEach(function (a) {
      var b = el('button', 'ql-tab' + (loc === a[0] ? ' on' : ''), a[1]); b.type = 'button';
      b.addEventListener('click', function () { loc = a[0]; tongQuan(); }); tabs.appendChild(b);
    });
    var lm = el('button', 'ql-tab', 'Tải lại số liệu'); lm.type = 'button'; lm.addEventListener('click', function () { napChung().then(tongQuan); }); tabs.appendChild(lm);
    box.appendChild(tabs);
    rows = rows.filter(function (r) {
      if (loc === 'tuan') return r.tuan > 0; if (loc === 'lau') return r.tr && r.tr.c === 'lau'; if (loc === 'chua') return !r.t && !tienDo[r.x.id]; return true;
    }).sort(function (a, b) {
      var ta = a.t && a.t.lan_cuoi ? a.t.lan_cuoi.toMillis() : 0, tb = b.t && b.t.lan_cuoi ? b.t.lan_cuoi.toMillis() : 0; return tb - ta;
    });
    if (!rows.length) { box.appendChild(el('p', 'ql-trong', 'Không có ai trong mục này.')); return; }
    rows.forEach(function (r) {
      var x = r.x, t = r.t, c = el('div', 'td-c');
      var a = el('div'); var nm = el('div', 'nm'); var dot = el('span', 'td-dot ' + (r.tr ? r.tr.c : tienDo[x.id] ? 'lau' : 'chua')); nm.appendChild(dot); nm.appendChild(document.createTextNode(tenNguoi(x))); a.appendChild(nm);
      var sub = el('div', 'sub');
      sub.appendChild(document.createTextNode(t ? ('Lần cuối: ' + (r.tr ? r.tr.t : '') + ' · Tổng: ' + phut(t.tong_ms) + ' · 7 ngày qua: ' + phut(r.tuan)) : tienDo[x.id] ? 'Đã có tiến độ học, chưa có số liệu thời gian (học trước khi bật theo dõi)' : 'Chưa vào học lần nào'));
      if (t && t.doan_cuoi) { sub.appendChild(el('br')); sub.appendChild(document.createTextNode('Đang dừng ở: ' + (tenDoan[t.doan_cuoi] || t.doan_cuoi))); }
      if (t && t.tra_loi) { sub.appendChild(el('br')); sub.appendChild(document.createTextNode('Trả lời đúng ' + (t.dung || 0) + '/' + t.tra_loi + ' câu (' + Math.round((t.dung || 0) * 100 / t.tra_loi) + '%)')); }
      a.appendChild(sub); c.appendChild(a);
      var bars = el('div', 'td-bars');
      TRANG.forEach(function (tr) {
        var tong = (muc[tr[0]] || []).length; if (!tong) return;
        var s = luu(x.id, tr[2]), da = s && s.seen ? Object.keys(s.seen).filter(function (k) { return s.seen[k]; }).length : 0;
        var b = el('div', 'td-bar'); b.appendChild(el('span', null, tr[1]));
        var i = el('i'), em = el('em'); em.style.width = Math.min(100, Math.round(da * 100 / tong)) + '%'; i.appendChild(em); b.appendChild(i);
        b.appendChild(el('span', null, (s && s.done ? '✓ ' : '') + da + '/' + tong)); bars.appendChild(b);
      });
      c.appendChild(bars);
      var bt = el('button', 'ql-b ok', 'Xem chi tiết'); bt.type = 'button'; bt.addEventListener('click', function () { chiTiet(x); });
      c.appendChild(bt);
      box.appendChild(c);
    });
  }

  /* ===== CHI TIẾT MỘT HỌC VIÊN ===== */
  function chiTiet(x) {
    box.textContent = '';
    var back = el('button', 'td-back', '← Về danh sách'); back.type = 'button'; back.addEventListener('click', tongQuan); box.appendChild(back);
    box.appendChild(el('h2', 'td-h2', tenNguoi(x) + ' · ' + (x.email || '')));
    var wait = el('p', 'ql-trong', 'Đang tải hành vi học…'); box.appendChild(wait);
    o.db.collection('hanh_vi').doc(x.id).collection('lo').orderBy('luc', 'desc').limit(300).get().then(function (snap) {
      wait.remove();
      var ev = [];
      snap.docs.forEach(function (d) { (d.data().su_kien || []).forEach(function (e) { ev.push(e); }); });
      var seenKey = {}; ev = ev.filter(function (e) { var k = e.type + '|' + e.at + '|' + (e.id || e.doan || ''); if (seenKey[k]) return false; seenKey[k] = 1; return true; });
      ev.sort(function (a, b) { return a.at - b.at; });
      if (!ev.length) { box.appendChild(el('p', 'ql-trong', 'Chưa có dữ liệu hành vi. (Dữ liệu chi tiết bắt đầu ghi từ khi học viên vào học trên web.)')); }
      veTomTat(x, ev); veBuoiHoc(ev); veTungDoan(x, ev); veCauSai(ev); veKhac(ev);
    }).catch(function (e) { wait.textContent = 'Chưa tải được: ' + (e.code || e.message); });
  }

  function veTomTat(x, ev) {
    var t = tomTat[x.id] || {}, tr = truoc(t.lan_cuoi);
    var sum = el('div', 'td-sum');
    var may = {}; ev.forEach(function (e) { if (e.type === 'vao_trang') may[e.may === 'dien_thoai' ? 'Điện thoại' : 'Máy tính'] = 1; });
    [[tr ? tr.t : 'Chưa học', 'lần học gần nhất'], [phut(t.tong_ms), 'tổng thời gian học'], [phut(bayNgay(t)), '7 ngày qua'],
     [t.tra_loi ? Math.round((t.dung || 0) * 100 / t.tra_loi) + '%' : '–', 'trả lời đúng (' + (t.dung || 0) + '/' + (t.tra_loi || 0) + ')'],
     [Object.keys(may).join(', ') || '–', 'học trên']].forEach(function (a) {
      var b = el('div', 'td-box'); b.appendChild(el('b', null, String(a[0]))); b.appendChild(el('span', null, a[1])); sum.appendChild(b);
    });
    box.appendChild(sum);
    if (t.doan_cuoi) box.appendChild(el('p', 'td-note', 'Đang dừng ở: ' + (tenDoan[t.doan_cuoi] || t.doan_cuoi)));
  }

  /* Buổi học: các sự kiện cách nhau không quá 30 phút thì tính chung một buổi */
  function veBuoiHoc(ev) {
    if (!ev.length) return;
    box.appendChild(el('h3', 'td-h2', 'Các buổi học (mới nhất ở trên)'));
    var buoi = [], cur = null;
    ev.forEach(function (e) {
      if (!cur || e.at - cur.den > 30 * 60000) { cur = { tu: e.at, den: e.at, ms: 0, doan: [], may: '' }; buoi.push(cur); }
      cur.den = e.at;
      if (e.type === 'roi_doan' && e.ms > 0) cur.ms += Math.min(e.ms, 20 * 60000);
      if (e.type === 'vao_doan' && e.id && cur.doan[cur.doan.length - 1] !== e.id) cur.doan.push(e.id);
      if (e.type === 'vao_trang') cur.may = e.may === 'dien_thoai' ? 'điện thoại' : 'máy tính';
    });
    var tb = el('table', 'td-tb'), hr = el('tr');
    ['Ngày, giờ', 'Thời gian học', 'Thiết bị', 'Đã đi qua các đoạn'].forEach(function (h) { hr.appendChild(el('th', null, h)); }); tb.appendChild(hr);
    buoi.reverse().slice(0, 40).forEach(function (b) {
      var r = el('tr'), d1 = new Date(b.tu), d2 = new Date(b.den);
      r.appendChild(el('td', null, ngayGio(d1) + ' – ' + gio(d2)));
      r.appendChild(el('td', null, phut(b.ms)));
      r.appendChild(el('td', null, b.may || '–'));
      r.appendChild(el('td', null, b.doan.map(function (id) { return tenDoan[id] || id; }).join(' → ') || '–'));
      tb.appendChild(r);
    });
    box.appendChild(tb);
  }

  /* Từng đoạn: đã xem chưa, ở bao lâu, so với thời gian đọc ước tính */
  function veTungDoan(x, ev) {
    var tg = {}, lan = {};
    ev.forEach(function (e) {
      if (e.type === 'roi_doan' && e.id) tg[e.id] = (tg[e.id] || 0) + Math.min(e.ms || 0, 20 * 60000);
      if (e.type === 'vao_doan' && e.id) lan[e.id] = (lan[e.id] || 0) + 1;
    });
    box.appendChild(el('h3', 'td-h2', 'Từng đoạn bài học'));
    box.appendChild(el('p', 'td-note', 'Đọc kỹ: ở lại bằng hoặc hơn thời gian đọc ước tính. Lướt nhanh: chưa tới 1/3 thời gian đọc. Thời gian đọc ước tính theo số chữ của đoạn (180 chữ một phút). Bài thực hành thì xem số câu đúng.'));
    TRANG.forEach(function (tr) {
      var ds = muc[tr[0]]; if (!ds || !ds.length) return;
      var s = luu(x.id, tr[2]) || {}, seen = s.seen || {}, th = s.th || {};
      box.appendChild(el('h3', null, tr[1] + (s.done ? ' · đã đi hết' : '')));
      var tb = el('table', 'td-tb'), hr = el('tr');
      ['Đoạn', 'Số lần vào', 'Thời gian ở lại', 'Nhận xét'].forEach(function (h) { hr.appendChild(el('th', null, h)); }); tb.appendChild(hr);
      ds.forEach(function (d) {
        var r = el('tr'); r.appendChild(el('td', null, d.t || d.id));
        r.appendChild(el('td', null, String(lan[d.id] || (seen[d.id] ? '≥1' : 0))));
        r.appendChild(el('td', null, tg[d.id] ? phut(tg[d.id]) : '–'));
        var nx = el('td'), tag;
        if (d.kind === 'thuc-hanh') {
          var bai = th[d.id] || {}, k = Object.keys(bai);
          if (k.length) { var dung = 0, tong = 0; k.forEach(function (c) { dung += bai[c].dung || 0; tong += bai[c].tong || 0; });
            tag = el('span', 'td-tag ' + (dung / tong >= 0.8 ? 'ky' : dung / tong >= 0.5 ? 'vua' : 'luot'), 'Làm ' + k.length + ' lá số · đúng ' + dung + '/' + tong); }
          else tag = el('span', 'td-tag chua', seen[d.id] ? 'Đã mở, chưa làm xong' : 'Chưa làm');
        } else {
          var can = Math.max(20000, (d.chu || 0) / 180 * 60000), co = tg[d.id] || 0;
          if (!seen[d.id] && !co) tag = el('span', 'td-tag chua', 'Chưa xem');
          else if (!co) tag = el('span', 'td-tag vua', 'Đã xem (chưa có số liệu thời gian)');
          else if (co >= can) tag = el('span', 'td-tag ky', 'Đọc kỹ');
          else if (co < can / 3) tag = el('span', 'td-tag luot', 'Lướt nhanh');
          else tag = el('span', 'td-tag vua', 'Đọc vừa');
        }
        nx.appendChild(tag); r.appendChild(nx); tb.appendChild(r);
      });
      box.appendChild(tb);
    });
  }

  function veCauSai(ev) {
    var sai = ev.filter(function (e) { return e.type === 'tra_loi' && !e.dung; });
    if (!sai.length) return;
    box.appendChild(el('h3', 'td-h2', 'Câu trả lời sai (' + sai.length + ')'));
    var dem = {}; sai.forEach(function (e) { var k = e.doan + '|' + e.cau; dem[k] = dem[k] || { e: e, n: 0 }; dem[k].n++; });
    var tb = el('table', 'td-tb'), hr = el('tr');
    ['Bài thực hành', 'Câu số', 'Số lần sai', 'Lần sai gần nhất'].forEach(function (h) { hr.appendChild(el('th', null, h)); }); tb.appendChild(hr);
    Object.keys(dem).map(function (k) { return dem[k]; }).sort(function (a, b) { return b.n - a.n; }).forEach(function (d) {
      var r = el('tr'); r.appendChild(el('td', null, tenDoan[d.e.doan] || d.e.doan)); r.appendChild(el('td', null, String(d.e.cau)));
      r.appendChild(el('td', null, String(d.n))); r.appendChild(el('td', null, ngayGio(new Date(d.e.at)))); tb.appendChild(r);
    });
    box.appendChild(tb);
  }

  function veKhac(ev) {
    var dem = {}, vid = [];
    ev.forEach(function (e) { if (SU_KIEN[e.type]) dem[e.type] = (dem[e.type] || 0) + 1; if (e.type === 'bam_video') vid.push(e); });
    if (!Object.keys(dem).length) return;
    box.appendChild(el('h3', 'td-h2', 'Thao tác khác'));
    var tb = el('table', 'td-tb'), hr = el('tr');
    ['Thao tác', 'Số lần'].forEach(function (h) { hr.appendChild(el('th', null, h)); }); tb.appendChild(hr);
    Object.keys(dem).sort(function (a, b) { return dem[b] - dem[a]; }).forEach(function (k) { var r = el('tr'); r.appendChild(el('td', null, SU_KIEN[k])); r.appendChild(el('td', null, String(dem[k]))); tb.appendChild(r); });
    box.appendChild(tb);
    if (vid.length) {
      box.appendChild(el('h3', null, 'Video đã bấm mở'));
      var t2 = el('table', 'td-tb'), h2 = el('tr'); ['Lúc', 'Video'].forEach(function (h) { h2.appendChild(el('th', null, h)); }); t2.appendChild(h2);
      vid.slice().reverse().forEach(function (e) { var r = el('tr'); r.appendChild(el('td', null, ngayGio(new Date(e.at)))); r.appendChild(el('td', null, e.video || '')); t2.appendChild(r); });
      box.appendChild(t2);
    }
  }

  return {
    mo: function (opt) {
      o = opt; box = opt.box;
      if (muc && opt.lamMoi) { tongQuan(); return; }
      napChung().then(tongQuan).catch(function (e) { box.textContent = ''; box.appendChild(el('p', 'ql-trong', 'Chưa tải được dữ liệu: ' + (e.code || e.message))); });
    }
  };
})();
