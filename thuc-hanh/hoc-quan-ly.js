/* TRANG QUẢN LÝ HỌC VIÊN (chỉ tài khoản quản trị). Danh sách tự cập nhật khi có người đăng ký mới.
   Duyệt = cho vào học. Từ chối / Khóa = không vào được. Mở lại = cho vào học lại. */
window.HocQuanLy = {
  mo: function (o) {
    'use strict';
    var db = o.db, TS = o.TS, LOP = o.LOP;
    var TT = { cho_duyet: 'Chờ duyệt', da_duyet: 'Đã duyệt', tu_choi: 'Từ chối', khoa: 'Đã khóa' };
    var root = document.getElementById('ql');
    root.classList.remove('hc-hide');
    var tab = 'cho_duyet', tim = '', ds = [];
    var tabs = root.querySelector('.ql-tabs'), list = root.querySelector('.ql-list'), q = root.querySelector('.ql-tim');
    root.querySelector('.ql-ai').textContent = o.user.email;
    root.querySelector('.ql-out').addEventListener('click', o.dangXuat);
    q.addEventListener('input', function () { tim = q.value.trim().toLowerCase(); ve(); });

    function ngay(ts) {
      if (!ts || !ts.toDate) return '';
      var d = ts.toDate(), p = function (n) { return (n < 10 ? '0' : '') + n; };
      return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function nut(text, cls, fn) { var b = el('button', 'ql-b ' + cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function doi(id, tt, b) {
      b.disabled = true;
      var data = { trang_thai: tt, cap_nhat_luc: TS(), cap_nhat_boi: o.user.email };
      if (tt === 'da_duyet') data.duyet_luc = TS();
      db.collection('hoc_vien').doc(id).update(data).catch(function (e) { b.disabled = false; alert('Chưa đổi được: ' + (e.code || e.message)); });
    }

    function ve() {
      var dem = { cho_duyet: 0, da_duyet: 0, khac: 0, tat_ca: ds.length };
      ds.forEach(function (x) { if (x.trang_thai === 'cho_duyet') dem.cho_duyet++; else if (x.trang_thai === 'da_duyet') dem.da_duyet++; else dem.khac++; });
      tabs.textContent = '';
      [['cho_duyet', 'Chờ duyệt'], ['da_duyet', 'Đã duyệt'], ['khac', 'Từ chối / Khóa'], ['tat_ca', 'Tất cả']].forEach(function (t) {
        var b = el('button', 'ql-tab' + (tab === t[0] ? ' on' : ''), t[1] + ' (' + dem[t[0]] + ')'); b.type = 'button';
        b.addEventListener('click', function () { tab = t[0]; ve(); }); tabs.appendChild(b);
      });
      var rows = ds.filter(function (x) {
        if (tab === 'cho_duyet' && x.trang_thai !== 'cho_duyet') return false;
        if (tab === 'da_duyet' && x.trang_thai !== 'da_duyet') return false;
        if (tab === 'khac' && (x.trang_thai === 'cho_duyet' || x.trang_thai === 'da_duyet')) return false;
        if (tim && ((x.ten || '') + ' ' + (x.sdt || '') + ' ' + (x.email || '')).toLowerCase().indexOf(tim) < 0) return false;
        return true;
      });
      list.textContent = '';
      if (!rows.length) { list.appendChild(el('p', 'ql-trong', tab === 'cho_duyet' ? 'Không có ai đang chờ duyệt.' : 'Không có ai trong mục này.')); return; }
      rows.forEach(function (x) {
        var c = el('div', 'ql-c tt-' + x.trang_thai);
        var top = el('div', 'ql-top');
        top.appendChild(el('b', 'ql-ten', (x.xung_ho ? x.xung_ho.charAt(0).toUpperCase() + x.xung_ho.slice(1) + ' ' : '') + (x.ten || '(chưa có tên)')));
        top.appendChild(el('span', 'ql-tt', TT[x.trang_thai] || x.trang_thai));
        c.appendChild(top);
        var info = el('div', 'ql-info');
        if (x.sdt) { var a = el('a', null, x.sdt); a.href = 'tel:' + x.sdt; info.appendChild(a); info.appendChild(document.createTextNode(' · ')); var z = el('a', null, 'Zalo'); z.href = 'https://zalo.me/' + x.sdt.replace(/^\+84/, '0'); z.target = '_blank'; z.rel = 'noopener'; info.appendChild(z); info.appendChild(el('br')); }
        info.appendChild(document.createTextNode(x.email || '')); info.appendChild(el('br'));
        info.appendChild(document.createTextNode('Lớp: ' + (LOP[x.lop] || x.lop || '') + ' · Đăng ký: ' + ngay(x.tao_luc)));
        if (x.duyet_luc) info.appendChild(document.createTextNode(' · Duyệt: ' + ngay(x.duyet_luc)));
        c.appendChild(info);
        var acts = el('div', 'ql-acts');
        if (x.trang_thai === 'cho_duyet') { acts.appendChild(nut('Duyệt vào học', 'ok', function (ev) { doi(x.id, 'da_duyet', ev.currentTarget); })); acts.appendChild(nut('Từ chối', 'no', function (ev) { if (confirm('Từ chối ' + (x.ten || '') + '?')) doi(x.id, 'tu_choi', ev.currentTarget); })); }
        else if (x.trang_thai === 'da_duyet') acts.appendChild(nut('Khóa tài khoản', 'no', function (ev) { if (confirm('Khóa ' + (x.ten || '') + '? Người này sẽ không vào học được nữa.')) doi(x.id, 'khoa', ev.currentTarget); }));
        else acts.appendChild(nut('Mở lại cho vào học', 'ok', function (ev) { doi(x.id, 'da_duyet', ev.currentTarget); }));
        c.appendChild(acts);
        list.appendChild(c);
      });
    }

    /* Hai phần: Duyệt học viên / Theo dõi học */
    var vDuyet = root.querySelector('.ql-duyet'), vTd = root.querySelector('.ql-theodoi'), daMoTd = false;
    root.querySelectorAll('.ql-nav button').forEach(function (b) {
      b.addEventListener('click', function () {
        root.querySelectorAll('.ql-nav button').forEach(function (x) { x.classList.toggle('on', x === b); });
        var td = b.dataset.v === 'theodoi';
        vDuyet.classList.toggle('hc-hide', td); vTd.classList.toggle('hc-hide', !td); root.classList.toggle('rong', td);
        if (td && window.HocTheoDoi) { HocTheoDoi.mo({ db: db, box: vTd, hocVien: function () { return ds; }, LOP: LOP, lamMoi: daMoTd }); daMoTd = true; }
      });
    });

    db.collection('hoc_vien').orderBy('tao_luc', 'desc').onSnapshot(function (snap) {
      ds = snap.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; });
      ve();
    }, function (e) { list.textContent = ''; list.appendChild(el('p', 'ql-trong', 'Chưa tải được danh sách: ' + (e.code || e.message))); });
  }
};
