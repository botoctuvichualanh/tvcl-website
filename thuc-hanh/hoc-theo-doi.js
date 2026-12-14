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
    xem_luan_mau: 'Xem luận mẫu', mo_muc_luc: 'Mở mục lục', bam_video: 'Bấm mở video',
    /* thêm 14/12: các thao tác trên trang chủ */
    tai_tai_lieu: 'Tải tài liệu (trang chủ)', mo_muc_trang_chu: 'Mở nút video, tài liệu (trang chủ)', bam_nhac: 'Bấm vào lời nhắc (trang chủ)',
    bam_hoc_tiep: 'Bấm Học tiếp (trang chủ)', bam_bat_dau_hoc: 'Bấm Bắt đầu học (trang chủ)', bam_lo_trinh: 'Bấm vào lộ trình (trang chủ)', xem_lop_khac: 'Xem giới thiệu lớp khác'
  };
  /* Trang chủ (thêm 14/12): tải tài liệu, mở video chính / tham khảo. Lưu ở tien_do, khóa tvcl-lops-trang-chu */
  var KHOA_TC = 'tvcl-lops-trang-chu', SO_FILE = 4;
  var TEN_FILE = { '1': 'File 1 – 14 Chính Tinh', '2': 'File 2 – Trung Tinh', '3': 'File 3 – Các lưu ý', '4': 'File 4 – Luận Nhanh 5 bước' };
  var TEN_MO = { video: 'Nút Video chính', thamkhao: 'Nút Video tham khảo', tailieu: 'Nút Tài liệu' };
  function tc(uid) { var d = luu(uid, KHOA_TC) || {}; ['tai', 'vc', 'tk', 'mo'].forEach(function (k) { if (!d[k] || typeof d[k] !== 'object') d[k] = {}; }); return d; }
  function dem(o) { var t = 0; Object.keys(o).forEach(function (k) { t += o[k] || 0; }); return t; }
  function lechTk(d) { var a = dem(d.vc), b = dem(d.tk); return b > a && b >= 2; }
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
    var dangHoc = 0, tuanNay = 0, lau = 0, chua = 0, chuaTai = 0, lech = 0;
    hv.forEach(function (x) { var d = tc(x.id); if (Object.keys(d.tai).length < SO_FILE) chuaTai++; if (lechTk(d)) lech++; });
    var rows = hv.map(function (x) {
      var t = tomTat[x.id], r = { x: x, t: t, tr: t ? truoc(t.lan_cuoi) : null, tuan: bayNgay(t) };
      if (!t && !tienDo[x.id]) chua++; else if (t) { if (r.tr && r.tr.c === 'dang') dangHoc++; if (r.tuan > 0) tuanNay++; if (r.tr && r.tr.c === 'lau') lau++; }
      return r;
    });
    var sum = el('div', 'td-sum');
    [[hv.length, 'học viên đã duyệt'], [dangHoc, 'đang học lúc này'], [tuanNay, 'có học trong 7 ngày'], [lau, 'đã 3 ngày trở lên chưa vào'], [chua, 'chưa vào học lần nào'], [chuaTai, 'chưa tải đủ tài liệu'], [lech, 'xem tham khảo nhiều hơn video chính']].forEach(function (a) {
      var b = el('div', 'td-box'); b.appendChild(el('b', null, String(a[0]))); b.appendChild(el('span', null, a[1])); sum.appendChild(b);
    });
    box.appendChild(sum);
    var tabs = el('div', 'ql-tabs');
    [['tat_ca', 'Tất cả'], ['tuan', 'Có học tuần này'], ['lau', 'Lâu chưa vào'], ['chua', 'Chưa vào lần nào'], ['chua_tai', 'Chưa tải đủ tài liệu'], ['lech', 'Xem tham khảo nhiều hơn']].forEach(function (a) {
      var b = el('button', 'ql-tab' + (loc === a[0] ? ' on' : ''), a[1]); b.type = 'button';
      b.addEventListener('click', function () { loc = a[0]; tongQuan(); }); tabs.appendChild(b);
    });
    var tt = el('button', 'ql-tab', 'Tổng thể cả lớp'); tt.type = 'button'; tt.addEventListener('click', tongThe); tabs.appendChild(tt);
    var lm = el('button', 'ql-tab', 'Tải lại số liệu'); lm.type = 'button'; lm.addEventListener('click', function () { napChung().then(tongQuan); }); tabs.appendChild(lm);
    box.appendChild(tabs);
    rows = rows.filter(function (r) {
      if (loc === 'tuan') return r.tuan > 0; if (loc === 'lau') return r.tr && r.tr.c === 'lau'; if (loc === 'chua') return !r.t && !tienDo[r.x.id];
      if (loc === 'chua_tai') return Object.keys(tc(r.x.id).tai).length < SO_FILE; if (loc === 'lech') return lechTk(tc(r.x.id)); return true;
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
      var dtc = tc(x.id), nTai = Object.keys(dtc.tai).length;
      sub.appendChild(el('br'));
      sub.appendChild(document.createTextNode('Tài liệu: ' + (nTai >= SO_FILE ? 'đã tải đủ ' + SO_FILE + ' file' : 'đã tải ' + nTai + '/' + SO_FILE + ' file') + ' · Video chính đã mở: ' + Object.keys(dtc.vc).length + ' · Video tham khảo đã mở: ' + Object.keys(dtc.tk).length));
      if (lechTk(dtc)) { sub.appendChild(el('br')); sub.appendChild(el('b', null, '⚠ Đang xem video tham khảo nhiều hơn video chính')); }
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
      veTomTat(x, ev); veTheoChang(ev); veTrangChu(x); veBuoiHoc(ev); veTungDoan(x, ev); veCauSai(ev); veKhac(ev);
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

  /* ===== THÊM 14/12: THỜI GIAN THEO TỪNG CHẶNG, TRANG CHỦ, TỔNG THỂ CẢ LỚP ===== */
  function trangCua(e) { return doanTrang[e.id] || e.page || ''; }
  function thoiGianTheoChang(ev) {
    var tg = {}; ev.forEach(function (e) { if (e.type === 'roi_doan' && e.ms > 0) { var p = trangCua(e); tg[p] = (tg[p] || 0) + Math.min(e.ms, 20 * 60000); } });
    return tg;
  }
  function veThanh(rows, tong) {
    var bars = el('div', 'td-bars');
    rows.forEach(function (rw) {
      var b = el('div', 'td-bar'); b.appendChild(el('span', null, rw[0]));
      var i = el('i'), em = el('em'); em.style.width = (tong ? Math.round(rw[1] * 100 / tong) : 0) + '%'; i.appendChild(em); b.appendChild(i);
      b.appendChild(el('span', null, rw[2])); bars.appendChild(b);
    });
    return bars;
  }
  function veTheoChang(ev) {
    var tg = thoiGianTheoChang(ev), tong = 0; TRANG.forEach(function (tr) { tong += tg[tr[0]] || 0; });
    if (!tong) return;
    box.appendChild(el('h3', 'td-h2', 'Thời gian học dành cho từng chặng'));
    box.appendChild(veThanh(TRANG.map(function (tr) { var m = tg[tr[0]] || 0; return [tr[1], m, phut(m) + (tong ? ' · ' + Math.round(m * 100 / tong) + '%' : '')]; }), tong));
  }
  function veTrangChu(x) {
    var d = tc(x.id);
    box.appendChild(el('h3', 'td-h2', 'Trang chủ: tài liệu và video'));
    if (lechTk(d)) box.appendChild(el('p', 'td-note', '⚠ Học viên này đang mở video tham khảo nhiều hơn video chính (đã được web nhắc nên xem video chính và làm bài các chặng trước).'));
    var tb = el('table', 'td-tb'), hr = el('tr'); ['Tài liệu', 'Đã tải chưa'].forEach(function (h) { hr.appendChild(el('th', null, h)); }); tb.appendChild(hr);
    Object.keys(TEN_FILE).forEach(function (k) { var r = el('tr'); r.appendChild(el('td', null, TEN_FILE[k])); r.appendChild(el('td', null, d.tai[k] ? 'Đã tải lúc ' + ngayGio(new Date(d.tai[k])) : 'Chưa tải')); tb.appendChild(r); });
    box.appendChild(tb);
    var t2 = el('table', 'td-tb'), h2 = el('tr'); ['Loại video', 'Số video đã mở', 'Tổng số lần bấm', 'Các video đã mở'].forEach(function (h) { h2.appendChild(el('th', null, h)); }); t2.appendChild(h2);
    [['Video chính', d.vc, 'Video '], ['Video tham khảo', d.tk, 'Bài ']].forEach(function (a) {
      var r = el('tr'); r.appendChild(el('td', null, a[0])); r.appendChild(el('td', null, String(Object.keys(a[1]).length))); r.appendChild(el('td', null, String(dem(a[1]))));
      r.appendChild(el('td', null, Object.keys(a[1]).map(function (k) { return a[2] + k + (a[1][k] > 1 ? ' (' + a[1][k] + ' lần)' : ''); }).join(', ') || '–')); t2.appendChild(r);
    });
    box.appendChild(t2);
    var mo = Object.keys(d.mo); if (mo.length) box.appendChild(el('p', 'td-note', 'Số lần mở nút: ' + mo.map(function (k) { return (TEN_MO[k] || k) + ' ' + d.mo[k]; }).join(' · ')));
  }

  /* Tổng thể cả lớp: cộng dồn từ dữ liệu từng học viên (không thay các bảng cũ) */
  function tongThe() {
    box.textContent = '';
    var back = el('button', 'td-back', '← Về danh sách'); back.type = 'button'; back.addEventListener('click', tongQuan); box.appendChild(back);
    box.appendChild(el('h2', 'td-h2', 'Tổng thể cả lớp'));
    var hv = o.hocVien().filter(function (x) { return x.trang_thai === 'da_duyet'; });
    /* phần 1: trang chủ (đọc ngay từ tiến độ) */
    var file = {}, vc = {}, tk = {}, duTai = 0, lech = 0, coVc = 0, coTk = 0;
    hv.forEach(function (x) {
      var d = tc(x.id); Object.keys(d.tai).forEach(function (k) { file[k] = (file[k] || 0) + 1; }); if (Object.keys(d.tai).length >= SO_FILE) duTai++;
      Object.keys(d.vc).forEach(function (k) { vc[k] = (vc[k] || 0) + 1; }); Object.keys(d.tk).forEach(function (k) { tk[k] = (tk[k] || 0) + 1; });
      if (Object.keys(d.vc).length) coVc++; if (Object.keys(d.tk).length) coTk++; if (lechTk(d)) lech++;
    });
    var sum = el('div', 'td-sum');
    [[hv.length, 'học viên đã duyệt'], [duTai, 'đã tải đủ tài liệu'], [coVc, 'đã mở video chính'], [coTk, 'đã mở video tham khảo'], [lech, 'xem tham khảo nhiều hơn video chính']].forEach(function (a) {
      var b = el('div', 'td-box'); b.appendChild(el('b', null, String(a[0]))); b.appendChild(el('span', null, a[1])); sum.appendChild(b);
    });
    box.appendChild(sum);
    box.appendChild(el('h3', 'td-h2', 'Tài liệu: số người đã tải từng file'));
    box.appendChild(veThanh(Object.keys(TEN_FILE).map(function (k) { return [TEN_FILE[k], file[k] || 0, (file[k] || 0) + '/' + hv.length + ' người']; }), hv.length));
    function topVideo(tieuDe, o2, tien) {
      var ks = Object.keys(o2).sort(function (a, b) { return o2[b] - o2[a]; }).slice(0, 12); if (!ks.length) return;
      box.appendChild(el('h3', 'td-h2', tieuDe));
      box.appendChild(veThanh(ks.map(function (k) { return [tien + k, o2[k], o2[k] + ' người']; }), hv.length));
    }
    topVideo('Video chính được mở nhiều nhất', vc, 'Video ');
    topVideo('Video tham khảo được mở nhiều nhất', tk, 'Bài ');
    /* phần 2: thời gian theo chặng và từng đoạn (đọc hành vi từng người) */
    var wait = el('p', 'ql-trong', 'Đang tính thời gian học của cả lớp…'); box.appendChild(wait);
    Promise.all(hv.map(function (x) {
      return o.db.collection('hanh_vi').doc(x.id).collection('lo').orderBy('luc', 'desc').limit(300).get()
        .then(function (snap) { var ev = [], k = {}; snap.docs.forEach(function (d) { (d.data().su_kien || []).forEach(function (e) { var kk = e.type + '|' + e.at + '|' + (e.id || ''); if (!k[kk]) { k[kk] = 1; ev.push(e); } }); }); return ev; })
        .catch(function () { return []; });
    })).then(function (ds) {
      wait.remove();
      var tg = {}, doan = {}, nguoiDoan = {}, tong = 0, coHoc = 0;
      ds.forEach(function (ev) {
        var t1 = thoiGianTheoChang(ev), co = false;
        Object.keys(t1).forEach(function (p) { tg[p] = (tg[p] || 0) + t1[p]; tong += t1[p]; if (t1[p]) co = true; });
        if (co) coHoc++;
        var my = {}; ev.forEach(function (e) { if (e.type === 'roi_doan' && e.id && e.ms > 0) my[e.id] = (my[e.id] || 0) + Math.min(e.ms, 20 * 60000); });
        Object.keys(my).forEach(function (id) { doan[id] = (doan[id] || 0) + my[id]; nguoiDoan[id] = (nguoiDoan[id] || 0) + 1; });
      });
      box.appendChild(el('h3', 'td-h2', 'Thời gian cả lớp dành cho từng chặng'));
      if (!tong) { box.appendChild(el('p', 'ql-trong', 'Chưa có số liệu thời gian.')); return; }
      box.appendChild(el('p', 'td-note', 'Tổng ' + phut(tong) + ' của ' + coHoc + ' người có số liệu. Mỗi đoạn tính tối đa 20 phút một lần vào.'));
      box.appendChild(veThanh(TRANG.map(function (tr) { var m = tg[tr[0]] || 0; return [tr[1], m, phut(m) + ' · ' + Math.round(m * 100 / tong) + '%']; }), tong));
      var ks = Object.keys(doan).sort(function (a, b) { return doan[b] / nguoiDoan[b] - doan[a] / nguoiDoan[a]; }).slice(0, 15);
      box.appendChild(el('h3', 'td-h2', 'Các đoạn học viên ở lâu nhất (trung bình mỗi người)'));
      var t3 = el('table', 'td-tb'), h3 = el('tr'); ['Đoạn', 'Chặng', 'Trung bình mỗi người', 'Số người'].forEach(function (h) { h3.appendChild(el('th', null, h)); }); t3.appendChild(h3);
      var tenTr = {}; TRANG.forEach(function (tr) { tenTr[tr[0]] = tr[1]; });
      ks.forEach(function (id) { var r = el('tr'); r.appendChild(el('td', null, tenDoan[id] || id)); r.appendChild(el('td', null, tenTr[doanTrang[id]] || '')); r.appendChild(el('td', null, phut(doan[id] / nguoiDoan[id]))); r.appendChild(el('td', null, String(nguoiDoan[id]))); t3.appendChild(r); });
      box.appendChild(t3);
    });
  }

  return {
    mo: function (opt) {
      o = opt; box = opt.box;
      if (muc && opt.lamMoi) { tongQuan(); return; }
      napChung().then(tongQuan).catch(function (e) { box.textContent = ''; box.appendChild(el('p', 'ql-trong', 'Chưa tải được dữ liệu: ' + (e.code || e.message))); });
    }
  };
})();
