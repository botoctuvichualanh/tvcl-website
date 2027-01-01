/* CỔNG VÀO LỚP (web học Tử Vi Chữa Lành, bản chạy trên Firebase)
   - Chưa đăng nhập: hiện ô Đăng nhập / Đăng ký / Quên mật khẩu.
   - Đã đăng ký nhưng chưa được duyệt: chỉ thấy lời nhắn chờ duyệt + nút Zalo.
   - Đã duyệt (hoặc là quản trị): lấy nội dung bài từ kho (chỉ người đã duyệt mới đọc được), rồi mở trang.
   - Tiến độ học (Hoc.store) và hành vi (Hoc.track) lưu theo tài khoản.
   Trang dùng: <html data-trang="chang-1">, trước file này nạp thư viện Firebase và window.HOC_CFG. */
(function () {
  'use strict';
  var CFG = window.HOC_CFG || {};
  var TRANG = document.documentElement.getAttribute('data-trang') || '';
  var ZALO = 'https://zalo.me/g/ltvgth673';
  var LOP = { S: 'Luận Nhanh (lớp S)' };
  var KEY_PRE = 'tvcl-lops-', DESIGN_KEY = 'tvcl-che-do-thiet-ke', UID_KEY = 'tvcl-tai-khoan', HV_CHO = 'tvcl-hanh-vi-cho-gui';
  var cong = document.getElementById('hoc-cong');

  firebase.initializeApp(CFG.firebase);
  var auth = firebase.auth();
  try { auth.languageCode = 'vi'; } catch (e) {}
  var db = firebase.firestore();
  var TS = function () { return firebase.firestore.FieldValue.serverTimestamp(); };

  /* ---------- giao diện ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') el.textContent = attrs[k];
      else if (k === 'on') Object.keys(attrs.on).forEach(function (ev) { el.addEventListener(ev, attrs.on[ev]); });
      else el.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function card(kids) {
    cong.textContent = '';
    var logo = h('div', { class: 'hc-logo' }, [h('img', { src: 'img/logo-tvcl.png', alt: 'Logo Tử Vi Chữa Lành', width: '52', height: '52' }), h('span', null, [h('strong', { text: 'Tử Vi Chữa Lành' }), 'Lớp học và thực hành Tử Vi'])]);
    cong.appendChild(h('div', { class: 'hc-card' }, [logo].concat(kids)));
    var f = cong.querySelector('input'); if (f && window.innerWidth > 700) f.focus();
  }
  function field(label, input) { return h('label', { class: 'hc-f' }, [h('span', { text: label }), input]); }
  function msgBox() { return h('div', { class: 'hc-err hc-hide', role: 'alert' }); }
  function showMsg(box, text, ok) { box.className = ok ? 'hc-ok' : 'hc-err'; box.textContent = text; }
  function busy(btn, on, text) { btn.disabled = on; if (text) btn.textContent = text; }
  function loi(e) {
    var c = (e && e.code) || '';
    var m = {
      'auth/invalid-email': 'Email chưa đúng dạng. Anh chị kiểm tra lại giúp.',
      'auth/missing-password': 'Anh chị chưa nhập mật khẩu.',
      'auth/invalid-credential': 'Email hoặc mật khẩu chưa đúng.',
      'auth/invalid-login-credentials': 'Email hoặc mật khẩu chưa đúng.',
      'auth/wrong-password': 'Email hoặc mật khẩu chưa đúng.',
      'auth/user-not-found': 'Chưa có tài khoản nào dùng email này. Anh chị bấm Đăng ký.',
      'auth/email-already-in-use': 'Email này đã có tài khoản. Anh chị bấm Đăng nhập, hoặc Quên mật khẩu nếu không nhớ.',
      'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.',
      'auth/too-many-requests': 'Thử sai nhiều lần quá. Anh chị đợi vài phút rồi thử lại.',
      'auth/network-request-failed': 'Mạng đang chập chờn. Anh chị kiểm tra mạng rồi thử lại.',
      'permission-denied': 'Tài khoản chưa có quyền xem phần này.',
      'unavailable': 'Mạng đang chập chờn. Anh chị kiểm tra mạng rồi thử lại.'
    }[c];
    return m || 'Có lỗi xảy ra' + (c ? ' (' + c + ')' : '') + '. Anh chị thử lại, nếu vẫn lỗi thì nhắn nhóm Zalo.';
  }
  function dangTai(text) { card([h('div', { class: 'hc-spin' }), h('p', { class: 'hc-sub', style: 'text-align:center', text: text || 'Đang mở lớp học…' })]); }

  /* ---------- đăng nhập ---------- */
  function manDangNhap(thongBao) {
    var em = h('input', { type: 'email', autocomplete: 'email', inputmode: 'email', required: '' });
    var pw = h('input', { type: 'password', autocomplete: 'current-password', required: '' });
    var box = msgBox(), btn = h('button', { class: 'hc-btn', type: 'submit', text: 'Đăng nhập' });
    var form = h('form', { novalidate: '' }, [box, field('Email', em), field('Mật khẩu', pw), btn]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!em.value.trim() || !pw.value) return showMsg(box, 'Anh chị nhập đủ email và mật khẩu.');
      busy(btn, true, 'Đang đăng nhập…');
      auth.signInWithEmailAndPassword(em.value.trim(), pw.value).catch(function (e) { busy(btn, false, 'Đăng nhập'); showMsg(box, loi(e)); });
    });
    card([h('h1', { text: 'Vào lớp học' }), h('p', { class: 'hc-sub', text: 'Đăng nhập bằng email anh chị đã đăng ký.' }), form,
      h('div', { class: 'hc-links' }, [
        h('button', { class: 'hc-lk', type: 'button', text: 'Chưa có tài khoản? Đăng ký', on: { click: function () { manDangKy(); } } }),
        h('button', { class: 'hc-lk', type: 'button', text: 'Quên mật khẩu', on: { click: function () { manQuenMk(em.value.trim()); } } })
      ])]);
    if (thongBao) showMsg(box, thongBao, true);
  }

  /* ---------- đăng ký (hoặc bổ sung thông tin khi đã có tài khoản mà chưa có hồ sơ) ---------- */
  function manDangKy(boSung) {
    var ten = h('input', { type: 'text', autocomplete: 'name', maxlength: '60' });
    var xhA = h('input', { type: 'radio', name: 'hc-xh', value: 'anh' }), xhC = h('input', { type: 'radio', name: 'hc-xh', value: 'chị' });
    var xh = h('div', { class: 'hc-xh' }, [h('label', null, [xhA, 'Anh']), h('label', null, [xhC, 'Chị'])]);
    var sdt = h('input', { type: 'tel', autocomplete: 'tel', inputmode: 'tel', maxlength: '15' });
    var em = h('input', { type: 'email', autocomplete: 'email', inputmode: 'email' });
    var lop = h('select', null, Object.keys(LOP).map(function (k) { return h('option', { value: k, text: LOP[k] }); }));
    var pw = h('input', { type: 'password', autocomplete: 'new-password', minlength: '6' });
    var pw2 = h('input', { type: 'password', autocomplete: 'new-password', minlength: '6' });
    var box = msgBox(), btn = h('button', { class: 'hc-btn', type: 'submit', text: boSung ? 'Gửi thông tin' : 'Đăng ký' });
    var kids = [box, field('Họ và tên', ten), h('div', { class: 'hc-f' }, [h('span', { text: 'Thầy nên gọi anh chị là' }), xh]),
      field('Số điện thoại (Zalo)', sdt)];
    if (boSung) { em.value = boSung.email || ''; em.disabled = true; }
    kids.push(field('Email', em), field('Lớp đang học', lop));
    if (!boSung) kids.push(field('Mật khẩu (ít nhất 6 ký tự)', pw), field('Nhập lại mật khẩu', pw2));
    kids.push(btn);
    var form = h('form', { novalidate: '' }, kids);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var t = ten.value.trim().replace(/\s+/g, ' '), x = xhA.checked ? 'anh' : (xhC.checked ? 'chị' : ''), s = sdt.value.replace(/[^\d+]/g, ''), e = em.value.trim();
      if (t.length < 2) return showMsg(box, 'Anh chị nhập họ và tên.');
      if (!x) return showMsg(box, 'Anh chị chọn Anh hoặc Chị để thầy chào cho đúng.');
      if (s.replace(/\D/g, '').length < 9) return showMsg(box, 'Số điện thoại chưa đúng. Anh chị nhập số dùng Zalo.');
      if (!/^\S+@\S+\.\S+$/.test(e)) return showMsg(box, 'Email chưa đúng dạng.');
      if (!boSung) {
        if (pw.value.length < 6) return showMsg(box, 'Mật khẩu cần ít nhất 6 ký tự.');
        if (pw.value !== pw2.value) return showMsg(box, 'Hai lần nhập mật khẩu chưa giống nhau.');
      }
      busy(btn, true, 'Đang gửi…');
      dangKyDangChay = true;
      var p = boSung ? Promise.resolve({ user: auth.currentUser }) : auth.createUserWithEmailAndPassword(e, pw.value);
      p.then(function (cred) {
        var u = cred.user;
        return db.collection('hoc_vien').doc(u.uid).set({ ten: t, xung_ho: x, sdt: s, email: u.email, lop: lop.value, trang_thai: 'cho_duyet', tao_luc: TS() })
          .then(function () { baoCoNguoiDangKy(u.uid); dangKyDangChay = false; vaoLop(u); });
      }).catch(function (err) {
        dangKyDangChay = false;
        /* Đã tạo được tài khoản nhưng chưa ghi được hồ sơ: lần bấm sau chỉ gửi lại hồ sơ, không tạo tài khoản lần nữa */
        if (!boSung && auth.currentUser) { boSung = { email: auth.currentUser.email }; [pw, pw2].forEach(function (x) { x.closest('label').classList.add('hc-hide'); }); }
        busy(btn, false, boSung ? 'Gửi thông tin' : 'Đăng ký'); showMsg(box, loi(err));
      });
    });
    var head = boSung
      ? [h('h1', { text: 'Bổ sung thông tin' }), h('p', { class: 'hc-sub', text: 'Tài khoản đã có nhưng chưa đủ thông tin. Anh chị điền giúp để thầy duyệt vào học.' })]
      : [h('h1', { text: 'Đăng ký vào lớp' }), h('p', { class: 'hc-sub', text: 'Đăng ký xong, thầy sẽ duyệt tài khoản rồi anh chị vào học được.' })];
    var foot = boSung
      ? h('div', { class: 'hc-links' }, [h('button', { class: 'hc-lk', type: 'button', text: 'Đăng xuất', on: { click: dangXuat } })])
      : h('div', { class: 'hc-links' }, [h('button', { class: 'hc-lk', type: 'button', text: 'Đã có tài khoản? Đăng nhập', on: { click: function () { manDangNhap(); } } })]);
    card(head.concat([form, foot]));
  }
  var dangKyDangChay = false;

  function baoCoNguoiDangKy(uid) {
    if (!CFG.mayChuPhu) return;
    try { fetch(CFG.mayChuPhu + '?viec=bao_dang_ky&uid=' + encodeURIComponent(uid), { mode: 'no-cors' }); } catch (e) {}
  }

  /* ---------- quên mật khẩu ---------- */
  function manQuenMk(emailSan) {
    var em = h('input', { type: 'email', autocomplete: 'email', inputmode: 'email' }); em.value = emailSan || '';
    var box = msgBox(), btn = h('button', { class: 'hc-btn', type: 'submit', text: 'Gửi email đặt lại mật khẩu' });
    var form = h('form', { novalidate: '' }, [box, field('Email đã đăng ký', em), btn]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!/^\S+@\S+\.\S+$/.test(em.value.trim())) return showMsg(box, 'Email chưa đúng dạng.');
      busy(btn, true, 'Đang gửi…');
      auth.sendPasswordResetEmail(em.value.trim()).then(function () {
        busy(btn, false, 'Gửi lại');
        showMsg(box, 'Đã gửi. Anh chị mở hộp thư (xem cả mục Thư rác / Spam), bấm vào đường dẫn để đặt mật khẩu mới, rồi quay lại đây đăng nhập.', true);
      }).catch(function (e) { busy(btn, false, 'Gửi email đặt lại mật khẩu'); showMsg(box, loi(e)); });
    });
    card([h('h1', { text: 'Quên mật khẩu' }), h('p', { class: 'hc-sub', text: 'Nhập email, web sẽ gửi đường dẫn để anh chị đặt mật khẩu mới.' }), form,
      h('div', { class: 'hc-links' }, [h('button', { class: 'hc-lk', type: 'button', text: '← Quay lại đăng nhập', on: { click: function () { manDangNhap(); } } })])]);
  }

  /* ---------- chờ duyệt / bị khóa ---------- */
  function goiTen(hv) { var last = (hv.ten || '').trim().split(' ').pop(); return (hv.xung_ho ? hv.xung_ho + ' ' : '') + last; }
  function manChoDuyet(hv) {
    card([h('div', { class: 'hc-cho' }, [h('div', { class: 'hc-ic', text: '⏳' }),
      h('h1', { text: 'Chào ' + goiTen(hv) + ', tài khoản đang chờ duyệt' }),
      h('p', { text: 'Thông tin của ' + (hv.xung_ho || 'anh chị') + ' đã được ghi nhận. Thầy sẽ duyệt để ' + (hv.xung_ho || 'anh chị') + ' vào học. Được duyệt là trang này tự mở lớp học, không cần làm gì thêm.' }),
      h('p', { class: 'hc-sub', text: 'Cần vào học sớm, ' + (hv.xung_ho || 'anh chị') + ' nhắn trong nhóm Zalo Bộ tộc nhé.' }),
      h('a', { class: 'hc-btn hc-zalo', href: ZALO, target: '_blank', rel: 'noopener', text: 'Nhắn nhóm Zalo Bộ tộc' }),
      h('button', { class: 'hc-btn hc-phu', type: 'button', text: 'Đăng xuất', on: { click: dangXuat } })])]);
  }
  function manBiKhoa(hv) {
    card([h('div', { class: 'hc-cho' }, [h('div', { class: 'hc-ic', text: '🔒' }),
      h('h1', { text: 'Tài khoản chưa được mở để vào học' }),
      h('p', { text: (hv.xung_ho ? hv.xung_ho.charAt(0).toUpperCase() + hv.xung_ho.slice(1) : 'Anh chị') + ' liên hệ nhóm Zalo Bộ tộc để được hỗ trợ.' }),
      h('a', { class: 'hc-btn hc-zalo', href: ZALO, target: '_blank', rel: 'noopener', text: 'Nhắn nhóm Zalo Bộ tộc' }),
      h('button', { class: 'hc-btn hc-phu', type: 'button', text: 'Đăng xuất', on: { click: dangXuat } })])]);
  }
  function manLoi(e, thuLai) {
    card([h('h1', { text: 'Chưa mở được lớp học' }), h('p', { text: loi(e) }),
      h('button', { class: 'hc-btn', type: 'button', text: 'Thử lại', on: { click: thuLai || function () { location.reload(); } } }),
      h('button', { class: 'hc-btn hc-phu', type: 'button', text: 'Đăng xuất', on: { click: dangXuat } })]);
  }
  function dangXuat() { guiHanhVi(); auth.signOut().then(function () { location.href = 'index.html'; }); }

  /* ---------- theo dõi trạng thái tài khoản ---------- */
  var boNghe = null, daMoLop = false;
  auth.onAuthStateChanged(function (u) {
    if (boNghe) { boNghe(); boNghe = null; }
    if (!u) { if (!daMoLop) manDangNhap(); else location.reload(); return; }
    if (dangKyDangChay) return;
    vaoLop(u);
  });

  function vaoLop(u) {
    if (boNghe) { boNghe(); boNghe = null; }
    dangTai();
    db.collection('quan_tri').doc(u.uid).get().then(function (qt) {
      var quanTri = qt.exists;
      boNghe = db.collection('hoc_vien').doc(u.uid).onSnapshot(function (snap) {
        var hv = snap.exists ? snap.data() : null;
        if (quanTri) return moLop(u, hv || qt.data() || {}, true);
        if (!hv) return manDangKy({ email: u.email });
        if (hv.trang_thai === 'da_duyet') return moLop(u, hv, false);
        if (hv.trang_thai === 'cho_duyet') return manChoDuyet(hv);
        return manBiKhoa(hv);
      }, function (e) { manLoi(e); });
    }).catch(function (e) { manLoi(e); });
  }

  /* ---------- mở lớp: nạp tiến độ, rồi nội dung bài ---------- */
  function moLop(u, hv, quanTri) {
    if (daMoLop) return;
    daMoLop = true;
    if (boNghe && !quanTri) { /* vẫn nghe để nếu bị khóa giữa chừng thì lần sau vào sẽ chặn; không làm gì thêm */ }
    var ten = hv && hv.ten ? goiTen(hv) : (u.email || '').split('@')[0];
    window.Hoc = window.Hoc || {};
    Hoc.user = { uid: u.uid, email: u.email, ten: ten, hoTen: (hv && hv.ten) || '', xungHo: (hv && hv.xung_ho) || '', quanTri: quanTri };
    if (!quanTri) {
      try { localStorage.removeItem(DESIGN_KEY); } catch (e) {}
      if (/thietke=1/.test(location.search + location.hash)) { try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]thietke=1/, '').replace(/^&/, '?')); } catch (e) {} }
    }
    if (TRANG === 'quan-ly') return moQuanLy(u, quanTri);
    Promise.all([napTienDo(u.uid), db.collection('noi_dung').doc(TRANG).get()]).then(function (r) {
      var nd = r[1];
      if (!nd.exists) throw { code: 'khong-co-noi-dung' };
      caiTienDoVaHanhVi(u.uid);
      chayNoiDung(nd.data().html);
      themDongTaiKhoan(quanTri);
    }).catch(function (e) { daMoLop = false; manLoi(e.code === 'khong-co-noi-dung' ? { code: 'Trang này chưa có nội dung' } : e); });
  }

  /* Tiến độ: tải từ kho về máy (localStorage) trước khi trang chạy; trang vẫn đọc/ghi như cũ qua Hoc.store,
     mỗi lần lưu thì gửi lên kho theo tài khoản. Máy dùng chung: đổi tài khoản là xóa tiến độ người trước. */
  function napTienDo(uid) {
    var cu = null; try { cu = localStorage.getItem(UID_KEY); } catch (e) {}
    if (cu !== uid) {
      try {
        Object.keys(localStorage).filter(function (k) { return k.indexOf(KEY_PRE) === 0 || k === HV_CHO; }).forEach(function (k) { localStorage.removeItem(k); });
        localStorage.setItem(UID_KEY, uid);
      } catch (e) {}
    }
    return db.collection('tien_do').doc(uid).get().then(function (snap) {
      var d = (snap.exists && snap.data().d) || {}, len = {};
      Object.keys(d).forEach(function (k) { try { localStorage.setItem(k, d[k]); } catch (e) {} });
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(KEY_PRE) === 0 && !(k in d)) len[k] = localStorage.getItem(k); }); } catch (e) {}
      if (Object.keys(len).length) db.collection('tien_do').doc(uid).set({ d: len, cap_nhat: TS() }, { merge: true }).catch(function () {});
    });
  }

  var choGui = {}, henGui = null, uidHienTai = null;
  function guiTienDo() {
    henGui = null;
    var k = Object.keys(choGui); if (!k.length || !uidHienTai) return;
    var d = choGui; choGui = {};
    db.collection('tien_do').doc(uidHienTai).set({ d: d, cap_nhat: TS() }, { merge: true }).catch(function () { Object.keys(d).forEach(function (x) { if (!(x in choGui)) choGui[x] = d[x]; }); });
  }

  /* Hành vi: gom lại, cứ 60 giây hoặc khi rời trang thì gửi một lô lên kho. Chưa gửi được thì giữ trên máy, lần sau gửi tiếp. */
  var hangHv = [];
  function guiHanhVi() {
    if (!uidHienTai) return;
    var cho = []; try { cho = JSON.parse(localStorage.getItem(HV_CHO) || '[]'); } catch (e) {}
    var lo = cho.concat(hangHv); hangHv = [];
    if (!lo.length) return;
    try { localStorage.setItem(HV_CHO, JSON.stringify(lo.slice(-500))); } catch (e) {}
    db.collection('hanh_vi').doc(uidHienTai).collection('lo').add({ trang: TRANG, su_kien: lo.slice(-500), luc: TS() })
      .then(function () { try { var c2 = JSON.parse(localStorage.getItem(HV_CHO) || '[]'); localStorage.setItem(HV_CHO, JSON.stringify(c2.slice(lo.length))); } catch (e) {} ganTongHop(lo); })
      .catch(function () {});
  }

  /* Tóm tắt cho trang Quản lý (hanh_vi/{uid}): lần học gần nhất, đang ở đâu, tổng thời gian, số phút từng ngày.
     Mỗi đoạn tính tối đa 20 phút, để tránh trường hợp mở trang rồi bỏ đi. */
  function ganTongHop(lo) {
    var inc = firebase.firestore.FieldValue.increment, ms = 0, tl = 0, dung = 0, cuoi = null, ngay = {};
    lo.forEach(function (e) {
      if (e.type === 'roi_doan' && e.ms > 0) {
        var m = Math.min(e.ms, 20 * 60000); ms += m;
        var d = new Date(e.at + 7 * 3600000).toISOString().slice(0, 10); ngay[d] = (ngay[d] || 0) + m;
      }
      if (e.type === 'tra_loi') { tl++; if (e.dung) dung++; }
      if (e.type === 'vao_doan') cuoi = e;
    });
    var data = { lan_cuoi: TS(), trang_cuoi: TRANG, tong_ms: inc(ms), tra_loi: inc(tl), dung: inc(dung) };
    if (cuoi) { data.doan_cuoi = String(cuoi.id || ''); data.trang_cuoi = String(cuoi.page || TRANG); }
    var nd = {}; Object.keys(ngay).forEach(function (d) { nd[d] = inc(ngay[d]); });
    if (Object.keys(nd).length) data.ngay = nd;
    db.collection('hanh_vi').doc(uidHienTai).set(data, { merge: true }).catch(function () {});
  }

  /* Sổ ngày học trên máy (đồng bộ theo tài khoản như tiến độ): mỗi ngày học bao nhiêu phút, dùng cho màn tổng kết cuối khóa.
     Mỗi đoạn tính tối đa 20 phút, giống trang Quản lý. */
  var NGAY_KEY = KEY_PRE + 'ngay-hoc', henNgay = null;
  function ghiNgayHoc(ev) {
    if (ev.type !== 'vao_trang' && ev.type !== 'roi_doan') return;
    var d = new Date(ev.at + 7 * 3600000).toISOString().slice(0, 10), so = {};
    try { so = JSON.parse(localStorage.getItem(NGAY_KEY) || '{}') || {}; } catch (e) {}
    so[d] = (so[d] || 0) + (ev.type === 'roi_doan' && ev.ms > 0 ? Math.min(ev.ms, 20 * 60000) : 0);
    try { localStorage.setItem(NGAY_KEY, JSON.stringify(so)); } catch (e) {}
    if (!henNgay) henNgay = setTimeout(function () { henNgay = null; var v = {}; try { v = JSON.parse(localStorage.getItem(NGAY_KEY) || '{}'); } catch (e) {} Hoc.store.save(NGAY_KEY, v); }, 5000);
  }

  function caiTienDoVaHanhVi(uid) {
    uidHienTai = uid;
    Hoc.store = {
      load: function (key) { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; } },
      save: function (key, val) {
        var s = JSON.stringify(val);
        try { localStorage.setItem(key, s); } catch (e) {}
        choGui[key] = s; if (!henGui) henGui = setTimeout(guiTienDo, 1500);
      }
    };
    Hoc.events = Hoc.events || [];
    Hoc.track = function (type, data) {
      var ev = Object.assign({ type: type, at: Date.now(), page: TRANG }, data || {});
      Hoc.events.push(ev); hangHv.push(ev);
      ghiNgayHoc(ev);
    };
    Hoc.track('vao_trang', { may: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'dien_thoai' : 'may_tinh', rong: window.innerWidth || 0 });
    /* Bấm mở video bài học */
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a.vid') : null; if (!a) return;
      var vt = a.querySelector('.vt'); Hoc.track('bam_video', { video: vt ? vt.textContent.slice(0, 120) : a.href });
    }, true);
    setInterval(guiHanhVi, 60000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { guiTienDo(); guiHanhVi(); } });
    window.addEventListener('pagehide', function () { guiTienDo(); guiHanhVi(); });
    setTimeout(guiHanhVi, 3000);
  }

  /* Chạy nội dung bài: chèn phần chữ trước, rồi chạy từng đoạn lệnh theo đúng thứ tự như trang gốc */
  function chayNoiDung(html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var scripts = Array.prototype.slice.call(tpl.content.querySelectorAll('script'));
    var codes = scripts.map(function (s) { var c = s.textContent; s.parentNode.removeChild(s); return c; });
    cong.parentNode.removeChild(cong);
    var mount = document.getElementById('hoc-noi-dung') || document.body;
    mount.insertBefore(tpl.content, mount.firstChild);
    codes.forEach(function (c) { var s = document.createElement('script'); s.textContent = c; document.body.appendChild(s); });
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function themDongTaiKhoan(quanTri) {
    var line = h('div', { class: 'hc-acc' }, ['Đang học với tài khoản ' + (Hoc.user.email || '') + ' · ',
      h('button', { type: 'button', text: 'Đăng xuất', on: { click: dangXuat } })]);
    if (quanTri) { line.appendChild(document.createTextNode(' · ')); line.appendChild(h('a', { href: 'quan-ly.html', text: 'Trang Quản lý' })); }
    var foot = document.querySelector('footer') || document.querySelector('.foot');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(line, foot.nextSibling); else document.body.appendChild(line);
  }

  function moQuanLy(u, quanTri) {
    if (!quanTri) {
      return card([h('h1', { text: 'Trang này chỉ dành cho quản trị' }), h('p', { text: 'Tài khoản ' + (u.email || '') + ' không có quyền quản lý.' }),
        h('a', { class: 'hc-btn', href: 'index.html', text: 'Về trang lớp' }),
        h('button', { class: 'hc-btn hc-phu', type: 'button', text: 'Đăng xuất', on: { click: dangXuat } })]);
    }
    cong.parentNode.removeChild(cong);
    window.HocQuanLy && HocQuanLy.mo({ db: db, auth: auth, user: u, TS: TS, dangXuat: dangXuat, LOP: LOP });
  }
})();
