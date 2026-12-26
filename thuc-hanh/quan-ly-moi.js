/* TRANG QUẢN LÝ LỚP S, BẢN MỚI (26/12/2026), làm theo trang quản lý lớp tặng anh Long duyệt 24/12/2026. Chỉ tài khoản quản trị.
   Bốn khu: Tổng quan / Học viên / Bài học / Video và tài liệu. Hồ sơ một người mở bên cạnh danh sách.
   LUẬT GIỮ CHO KHÔNG RỐI:
   1. Mỗi người chỉ mang MỘT tình trạng, tính ở đúng một chỗ: hàm tinhTrang().
   2. Mọi con số bấm vào đều ra đúng danh sách của nó: đếm và lọc dùng chung một hàm (LOC).
   3. Tính năng mới phải nằm trong bốn khu này.
   Dữ liệu (chỉ đọc, trừ trạng thái và tên Zalo trong hoc_vien): hoc_vien, hanh_vi, tien_do, noi_dung/muc-luc. Không cần đổi luật kho.
   Video: gộp lượt bấm ở trang chủ lớp (tien_do, khóa tvcl-lops-trang-chu) với lượt bấm trong bài (hanh_vi/{uid}/lo). Chỉ biết đã MỞ, không biết đã xem hết. */
window.HocQuanLy = {
  mo: function (o) {
    'use strict';
    var db = o.db, TS = o.TS, LOP = o.LOP || {}, root = document.getElementById('ql'), NGAY = 86400000;
    var TRANG = [['huong-dan', 'Hướng dẫn', 'tvcl-lops-modau'], ['chang-1', 'Chặng 1', 'tvcl-lops-chang1'], ['chang-2', 'Chặng 2', 'tvcl-lops-chang2'], ['chang-3', 'Chặng 3', 'tvcl-lops-chang3'], ['chang-4', 'Chặng 4', 'tvcl-lops-chang4']];
    /* 15 bài có thực hành (bài 16 chỉ đọc). Mỗi bài: tên, mã thực hành, chặng */
    var BAI = ['12 cung trên lá số', 'Cung Mệnh và cung Thân', 'Chính tinh, trung tinh', 'Tam phương tứ chính', '6 cát tinh', '6 hung tinh', 'Xét cung tốt hay xấu', 'Cộng hai đội cát, hung', 'Cung cát, cung hung', '14 chính tinh', 'Ý nghĩa cát tinh', 'Hiểu và chuyển hóa hung tinh', 'Tứ hóa, Lộc Tồn, Thiên Mã', '5 bước luận', 'Tự luận cung Mệnh'];
    var TH_BAI = ['th1-12-cung', 'th2-menh-than', 'th3-chinh-trung', 'th4-tam-phuong', 'th5-cat-tinh', 'th6-hung-tinh', 'th7-6-truong-hop', 'th8-truong-hop-3', 'th9-cung-cat-hung', 'th10-chinh-tinh', 'th11-cat-tinh', 'th12-hung-tinh', 'th13-tu-hoa', 'th14-5-buoc', 'th15-tu-luan'];
    var SO_BAI = BAI.length, HET_CHANG = [4, 9, 13, 15];
    function changCua(i) { return i < 4 ? 1 : i < 9 ? 2 : i < 13 ? 3 : 4; }   /* i đếm từ 0 */
    /* 14 video chính, thứ tự như trang chủ lớp */
    var VIDEO = [['1', 'Hướng dẫn cách học qua video', 'Bắt đầu'], ['2', 'Giới thiệu về Tử Vi và ứng dụng', 'Chặng 1'], ['3', 'Nội dung chính của khóa cơ bản', 'Chặng 1'], ['4', 'Lập lá số đúng chuẩn lớp học', 'Chặng 1'], ['5', 'Nguyên tắc luận Tử Vi', 'Chặng 1'], ['6', 'Xem nhanh tốt xấu của một cung', 'Chặng 2'], ['7', '3 cung tốt nhất, 3 cung hung nhất', 'Chặng 2'], ['10A', 'Bắc đẩu tinh', 'Chặng 3'], ['10B', 'Nam đẩu tinh', 'Chặng 3'], ['11', '16 trung tinh', 'Chặng 3'], ['8', '5 bước luận một lá số', 'Chặng 4'], ['9', 'Các phương pháp cải mệnh', 'Chặng 4'], ['12f', 'Bài luận mẫu', 'Chặng 4'], ['12d', 'Luận mẫu tài lộc, cung Tài Bạch', 'Chặng 4']];
    var THAM = {"2": "Tử Vi Chữa Lành là gì và làm được gì", "11": "Cung Thân: cách chủ động cải mệnh", "44": "Chiêm nghiệm về cải mệnh", "45": "Sức mạnh của tam phương tứ chính và ứng dụng cải mệnh", "46": "Tử Vi Chữa Lành: 4 cách cải Tài Bạch", "49": "Hóa Kỵ và cách dụng Hóa Kỵ", "50": "Chiêm nghiệm dụng Địa Không, Địa Kiếp trong cung Quan Lộc", "51": "Chiêm nghiệm dụng Thiên Khôi, Thiên Việt tại Mệnh, Di", "53": "Tại sao 2 lá số giống nhau mà cuộc đời khác nhau?", "54": "Hóa Kỵ: thấu hiểu và chữa lành", "55": "Mật mã 2025: ý nghĩa Thiên Cơ Hóa Lộc", "56": "Mật mã 2025: Thiên Cơ Hóa Lộc tại 12 cung", "57": "Ý nghĩa Thái Âm Hóa Kỵ", "58": "Mật mã 2025: hạn qua Thái Âm Hóa Kỵ", "1": "Giới thiệu về Tử Vi", "3": "Cách lập lá số Tử Vi Chữa Lành", "4": "Ý nghĩa thông tin trên lá số Tử Vi", "5": "Ý nghĩa 12 cung trên lá số", "6": "Giới thiệu 32 sao trên lá số", "7": "Hình tượng 32 sao chính", "8": "Cung tam hợp", "9": "Cung đối", "10": "Công thức tam phương tứ chính", "12": "Thân Mệnh đồng cung", "13": "Thân cư Phúc Đức", "14": "Thân cư Quan Lộc", "15": "Thân cư Thiên Di", "16": "Thân cư Tài Bạch", "17": "Thân cư Phu Thê", "18": "Sao Tử Vi", "19": "Sao Thiên Cơ", "20": "Sao Thái Dương", "21": "Sao Vũ Khúc", "22": "Sao Thiên Đồng", "23": "Sao Liêm Trinh", "24": "Sao Thiên Phủ", "25": "Sao Thái Âm", "26": "Sao Tham Lang", "27": "Sao Cự Môn", "28": "Sao Thiên Tướng", "29": "Sao Thiên Lương", "30": "Sao Thất Sát", "31": "Sao Phá Quân", "32": "Bộ sao trợ lực: Tả Hữu", "33": "Bộ sao quý nhân: Khôi Việt", "34": "Bộ sao công danh: Xương Khúc", "35": "Bộ sao tài lộc: Lộc Mã Lộc", "47": "Hóa Quyền", "48": "Hóa Khoa", "36": "Cặp hung tinh Kình Đà", "37": "Cặp hung tinh Hỏa Linh", "38": "Cặp hung tinh Không Kiếp", "39": "Sức mạnh trung tinh tam phương tứ chính", "40": "Xét nhanh cát hung của 1 cung", "41": "Sáu trường hợp của cung", "42": "5 bước luận nhanh 1 lá số"};
    var TAI_LIEU = [['1', '14 Chính Tinh'], ['2', 'Trung Tinh'], ['3', 'Các lưu ý'], ['4', 'Luận Nhanh 5 bước']];
    var SU_KIEN = { bo_qua_ly_thuyet: 'Bỏ qua lý thuyết, vào thẳng thực hành', bam_tiep_khi_chua_lam_xong: 'Bấm đọc tiếp khi chưa làm xong bài', bo_qua_thuc_hanh: 'Bỏ qua bài thực hành, học tiếp', goi_y_hoc_lai: 'Được gợi ý học lại (sai nhiều)', bam_hoc_lai: 'Bấm học lại lý thuyết', xem_lai_ly_thuyet: 'Quay lại xem lý thuyết', phong_to_la_so: 'Phóng to lá số', chon_luyen_them: 'Chọn làm thêm lá số', bo_qua_luyen_them: 'Bỏ qua phần luyện thêm', xem_luan_mau: 'Xem luận mẫu', mo_muc_luc: 'Mở mục lục', bam_video: 'Bấm mở video', tai_tai_lieu: 'Tải tài liệu', bam_nhac: 'Bấm vào lời nhắc ở trang chủ' };
    var TT = {
      cho: ['Chưa vào học', 'var(--nhat)'], hoc: ['Đang học', 'var(--chinh)'], vang: ['Vắng từ 3 ngày', 'var(--cam)'], xong: ['Xong cả 15 bài', 'var(--dam)'],
      dong: ['Đã khóa', 'var(--do)'], duyet: ['Chờ duyệt', '#d3a017'], thu: ['Tài khoản quản trị', 'var(--vien)']
    };
    var ds = null, hv = {}, td = {}, muc = {}, tdLuc = {}, tenDoan = {}, tai = {}, luc = null, loiTai = '', suKien = {}, gop = {}, dangGop = '';
    var khu = 'tong-quan', loc = 'all', tim = '', xep = 'moi', chon = '';

    /* ---------- tiện ích ---------- */
    function el(tag, attrs, kids) {
      var e = document.createElement(tag);
      Object.keys(attrs || {}).forEach(function (k) {
        var v = attrs[k]; if (v == null || v === false) return;
        if (k === 'text') e.textContent = v; else if (k === 'click') e.addEventListener('click', v); else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v);
      });
      [].concat(kids || []).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))); });
      return e;
    }
    function nut(text, cls, click) { return el('button', { type: 'button', class: 'nut' + (cls ? ' ' + cls : ''), text: text, click: click }); }
    function ms(t) { return t && t.toMillis ? t.toMillis() : 0; }
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    function vn(m) { return new Date(m + 7 * 3600000); }
    function ymd(m) { return vn(m).toISOString().slice(0, 10); }
    function ngayGio(m) { if (!m) return ''; var d = vn(m); return p2(d.getUTCDate()) + '/' + p2(d.getUTCMonth() + 1) + ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()); }
    function phut(m) { m = m || 0; var p = Math.round(m / 60000); return p < 1 && m > 0 ? Math.round(m / 1000) + ' giây' : p < 60 ? p + ' phút' : Math.floor(p / 60) + ' giờ ' + (p % 60) + ' phút'; }
    function truoc(m) {
      if (!m) return 'Chưa vào'; var p = Math.max(0, Math.floor((Date.now() - m) / 60000));
      return p < 10 ? 'Vừa xong' : p < 60 ? p + ' phút trước' : p < 1440 ? Math.floor(p / 60) + ' giờ trước' : Math.floor(p / 1440) + ' ngày trước';
    }
    function hoa(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
    function ten(x) { return ((x.xung_ho ? hoa(x.xung_ho) + ' ' : '') + (x.ten || x.email || '')).trim() || '(chưa có tên)'; }
    function khongDau(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
    function phanTram(a, b) { return b ? Math.round(a * 100 / b) + '%' : '–'; }
    function chep(t, b) {
      var cu = b.textContent, xong = function () { b.textContent = 'Đã chép'; setTimeout(function () { b.textContent = cu; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(xong, function () { prompt('Chép số này:', t); }); else prompt('Chép số này:', t);
    }

    /* ---------- tính cho từng người ---------- */
    function luu(uid, key) { var d = td[uid] && td[uid][key]; try { return d ? JSON.parse(d) || {} : {}; } catch (e) { return {}; } }
    /* Xong bài = làm đủ 2 lá số thực hành, đúng số lá số web bắt buộc */
    function baiXong(uid) {
      var c = [1, 2, 3, 4].map(function (k) { return luu(uid, 'tvcl-lops-chang' + k); }), kq = [];
      TH_BAI.forEach(function (id, i) { var th = (c[changCua(i) - 1].th || {})[id] || {}; if (Object.keys(th).filter(function (k) { return th[k]; }).length >= 2) kq.push(i + 1); });
      return kq;
    }
    function tinhTrang(x) {
      if (x.thu) return 'thu';
      if (x.trang_thai === 'cho_duyet') return 'duyet';
      if (x.trang_thai !== 'da_duyet') return 'dong';
      if (!x.vao) return 'cho';
      if (x.bai.length >= SO_BAI) return 'xong';
      return Date.now() - x.cuoi >= 3 * NGAY ? 'vang' : 'hoc';
    }
    function tinh() {
      ds.forEach(function (x) {
        var h = hv[x.id] || {}, tc = luu(x.id, 'tvcl-lops-trang-chu'), g = gop[x.id] || {}, nh = luu(x.id, 'tvcl-lops-ngay-hoc');
        x.h = h; x.tao = ms(x.tao_luc); x.hocCuoi = ms(h.lan_cuoi); x.vao = !!(x.hocCuoi || Object.keys(td[x.id] || {}).length); x.cuoi = x.vao ? x.hocCuoi || tdLuc[x.id] || x.tao : 0;
        x.moTu = ms(x.duyet_luc) || x.tao; x.bai = baiXong(x.id); x.thu = x.id === o.user.uid; x.tt = tinhTrang(x);
        x.ngay = {}; [h.ngay || {}, nh].forEach(function (n) { Object.keys(n).forEach(function (d) { x.ngay[d] = Math.max(x.ngay[d] || 0, n[d] || 0); }); });
        x.bay = 0; for (var i = 0; i < 7; i++) x.bay += x.ngay[ymd(Date.now() - i * NGAY)] || 0;
        x.vc = VIDEO.filter(function (v) { return (tc.vc || {})[v[0]] || (g.vc || {})[v[0]]; }).map(function (v) { return v[0]; });
        x.tk = Object.keys(Object.assign({}, tc.tk, g.tk)); x.file = TAI_LIEU.filter(function (t) { return (tc.tai || {})[t[0]]; }).map(function (t) { return t[0]; });
      });
    }
    function lop() { return ds.filter(function (x) { return !x.thu; }); }
    function hocThat(x) { return x.vao && x.trang_thai === 'da_duyet'; }
    function dungO(x) { var t = x.h.trang_cuoi; return !x.hocCuoi ? 'khong' : t === 'index' ? 'index' : t === 'huong-dan' ? 'huong-dan' : 'bai'; }
    var chuaBai1 = function (x) { return hocThat(x) && !x.bai.length; };
    function hetChang(x, n) { for (var i = 1; i <= HET_CHANG[n - 1]; i++) if (x.bai.indexOf(i) < 0) return false; return true; }

    /* ---------- CÁC NHÓM: đếm và lọc cùng một hàm, nên số luôn khớp danh sách ---------- */
    var LOC = {
      all: ['Tất cả', function () { return true; }],
      cotk: ['Có tài khoản', function (x) { return x.trang_thai === 'da_duyet'; }],
      homnay: ['Đăng ký hôm nay', function (x) { return x.tao && ymd(x.tao) === ymd(Date.now()); }],
      cholau: ['Có tài khoản từ 2 ngày mà chưa vào học', function (x) { return x.tt === 'cho' && Date.now() - x.moTu >= 2 * NGAY; }],
      chuabai1: ['Đã vào, chưa xong bài 1', chuaBai1],
      davao: ['Đã vào học', hocThat],
      'dung-huong-dan': ['Chưa xong bài 1, dừng ở Hướng dẫn', function (x) { return chuaBai1(x) && dungO(x) === 'huong-dan'; }],
      'dung-index': ['Chưa xong bài 1, dừng ở trang chủ', function (x) { return chuaBai1(x) && dungO(x) === 'index'; }],
      'dung-bai': ['Chưa xong bài 1, đang học dở', function (x) { return chuaBai1(x) && dungO(x) === 'bai'; }],
      'dung-khong': ['Chưa xong bài 1, chưa có số liệu', function (x) { return chuaBai1(x) && dungO(x) === 'khong'; }],
      'video-chua': ['Đã vào học, chưa mở video chính nào', function (x) { return hocThat(x) && !x.vc.length; }],
      'video-du': ['Đã mở đủ 14 video chính', function (x) { return hocThat(x) && x.vc.length >= VIDEO.length; }],
      'video-tk': ['Đã mở video tham khảo', function (x) { return hocThat(x) && x.tk.length > 0; }],
      'video-lech': ['Mở video tham khảo nhiều hơn video chính', function (x) { return hocThat(x) && x.tk.length > x.vc.length; }],
      'tl-chua': ['Đã vào học, chưa tải tài liệu nào', function (x) { return hocThat(x) && !x.file.length; }],
      'tl-du': ['Đã tải đủ 4 tài liệu', function (x) { return hocThat(x) && x.file.length >= 4; }]
    };
    ['cho', 'hoc', 'vang', 'xong', 'dong', 'duyet'].forEach(function (k) { LOC[k] = [TT[k][0], function (x) { return x.tt === k; }]; });
    BAI.forEach(function (t, i) { LOC['bai' + (i + 1)] = ['Đã xong bài ' + (i + 1), function (x) { return hocThat(x) && x.bai.indexOf(i + 1) >= 0; }]; });
    HET_CHANG.forEach(function (c, i) { LOC['chang' + (i + 1)] = [i === 3 ? 'Xong cả khóa' : 'Xong tới hết Chặng ' + (i + 1), function (x) { return hocThat(x) && hetChang(x, i + 1); }]; });
    VIDEO.forEach(function (v) { LOC['video' + v[0]] = ['Đã mở video ' + v[0], function (x) { return hocThat(x) && x.vc.indexOf(v[0]) >= 0; }]; });
    TAI_LIEU.forEach(function (t) { LOC['tl' + t[0]] = ['Đã tải tài liệu ' + t[0], function (x) { return hocThat(x) && x.file.indexOf(t[0]) >= 0; }]; });
    function nhom(k) { return k === 'thu' ? ds.filter(function (x) { return x.thu; }) : lop().filter((LOC[k] || LOC.all)[1]); }
    function dem(k) { return nhom(k).length; }
    function tenLoc(k) { return LOC[k] ? LOC[k][0] : TT[k] ? TT[k][0] : ''; }

    /* ---------- tải dữ liệu ---------- */
    function doc(bo) { return db.collection(bo).get().then(function (s) { var r = {}; s.docs.forEach(function (d) { r[d.id] = d.data(); }); return r; }); }
    function taiLai() {
      return Promise.all([doc('hanh_vi').then(function (r) { hv = r; }), doc('tien_do').then(function (r) { td = {}; Object.keys(r).forEach(function (k) { td[k] = r[k].d || {}; tdLuc[k] = ms(r[k].cap_nhat); }); }),
        db.collection('noi_dung').doc('muc-luc').get().then(function (s) { muc = s.exists ? JSON.parse(s.data().html) : {}; Object.keys(muc).forEach(function (p) { muc[p].forEach(function (d) { tenDoan[d.id] = d.t; }); }); })])
        .then(function () { tai.xong = true; loiTai = ''; luc = Date.now(); ve(); gopHanhVi(); }).catch(function (e) { tai.xong = tai.xong || false; loiTai = 'Chưa tải được số liệu học (' + (e.code || e.message) + '). Bấm Tải lại để thử lần nữa.'; ve(); });
    }

    /* Gộp nhật ký từng người thành: video đã mở trong bài, câu trả lời sai. Nhớ trên máy này theo lần học cuối,
       nên lần sau chỉ đọc lại người vừa học thêm, đỡ tốn lượt đọc kho. */
    var NHO = 'tvcl-quan-ly-s-gop';
    try { gop = JSON.parse(localStorage.getItem(NHO) || '{}') || {}; } catch (e) { gop = {}; }
    function maVideo(e) {
      if (e.ma) return [e.loai === 'chinh' ? 'vc' : 'tk', String(e.ma)];
      var m = /(?:^|· )Video (\d+)(?: phần ([AB])|([a-z]))?/.exec(e.video || ''); return m ? ['vc', m[1] + (m[2] || m[3] || '')] : null;
    }
    function gopHanhVi() {
      if (dangGop || !ds) return;
      var ai = ds.filter(function (x) { var l = ms((hv[x.id] || {}).lan_cuoi); return l && x.id !== o.user.uid && !(gop[x.id] && gop[x.id].luc === l); }), i = 0, loi = 0;
      if (!ai.length) return;
      dangGop = 'Đang đếm lượt mở video và câu sai…'; ve();
      function xongHet() { dangGop = loi ? 'Chưa đọc được nhật ký của ' + loi + ' người, số video và câu sai có thể thiếu.' : ''; try { localStorage.setItem(NHO, JSON.stringify(gop)); } catch (e) {} ve(); if (loi) dangGop = ''; }
      function tiep() {
        if (i >= ai.length) return Promise.resolve();
        var x = ai[i++], cu = gop[x.id] || {}, g = { luc: ms(hv[x.id].lan_cuoi), vc: Object.assign({}, cu.vc), tk: Object.assign({}, cu.tk), sai: {} };
        delete suKien[x.id];
        return docSuKien(x.id, 500).then(function (ev) {
          ev.forEach(function (e) {
            if (e.type === 'bam_video') { var m = maVideo(e); if (m) g[m[0]][m[1]] = 1; }
            if (e.type === 'tra_loi' && !e.dung) { var k = e.doan + '|' + e.cau; g.sai[k] = (g.sai[k] || 0) + 1; }
          });
          gop[x.id] = g;
        }).catch(function () { loi++; }).then(tiep);
      }
      Promise.all([tiep(), tiep(), tiep(), tiep()]).then(xongHet);
    }

    /* ---------- khung trang ---------- */
    root.textContent = ''; root.classList.remove('hc-hide');
    var KHU = [['tong-quan', 'Tổng quan'], ['hoc-vien', 'Học viên'], ['bai-hoc', 'Bài học'], ['video', 'Video']], nav = el('nav', { class: 'khu', 'aria-label': 'Khu quản lý' });
    KHU.forEach(function (k) { nav.appendChild(el('button', { type: 'button', 'data-k': k[0], text: k[1], click: function () { di(k[0], k[0] === 'hoc-vien' ? 'all' : ''); } })); });
    var lucEl = el('span'), than = el('main', { class: 'than' });
    var btLai = el('button', { type: 'button', text: 'Tải lại', style: 'border:0;background:none;padding:0;color:var(--chinh);text-decoration:underline', click: function () { btLai.disabled = true; btLai.textContent = 'Đang tải…'; taiLai().then(function () { btLai.disabled = false; btLai.textContent = 'Tải lại'; }); } });
    root.appendChild(el('header', { class: 'dau' }, [el('b', { text: 'Lớp S · Luận Nhanh' }), nav, el('div', { class: 'toi' }, [lucEl, btLai, el('a', { href: 'quan-ly-cu.html', text: 'Trang cũ' }), el('a', { href: 'index.html', text: 'Trang lớp' }), el('button', { type: 'button', text: 'Đăng xuất', title: o.user.email || '', style: 'border:0;background:none;padding:0;color:var(--chinh);text-decoration:underline', click: o.dangXuat })])]));
    root.appendChild(than);

    function di(k, l, id) { var h = '#' + k + (l ? '/' + l : '') + (id ? '/' + id : ''); if (location.hash === h) { docDiaChi(); ve(); } else location.hash = h; }
    function docDiaChi() {
      var a = location.hash.slice(1).split('/'); khu = KHU.some(function (k) { return k[0] === a[0]; }) ? a[0] : 'tong-quan';
      if (khu === 'hoc-vien') { loc = LOC[a[1]] || a[1] === 'thu' ? a[1] : 'all'; chon = a[2] || ''; }
    }
    var khuCu = '';
    window.addEventListener('hashchange', function () { docDiaChi(); ve(); if (khu !== khuCu) window.scrollTo(0, 0); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && khu === 'hoc-vien' && chon) di('hoc-vien', loc); });
    function xem(l) { return function () { tim = ''; di('hoc-vien', l); }; }

    function ve() {
      nav.querySelectorAll('button').forEach(function (b) { if (b.dataset.k === khu) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      lucEl.textContent = luc ? 'Số liệu lúc ' + ngayGio(luc) : '';
      var dangGo = document.activeElement === oTim ? [oTim.selectionStart, oTim.selectionEnd] : null, hsCu = than.querySelector('.hoso'), cuonHs = hsCu && hsCu.dataset.id === chon ? hsCu.scrollTop : 0, moCu = hsCu && hsCu.dataset.id === chon ? [].map.call(hsCu.querySelectorAll('details'), function (d) { return d.open; }) : [];
      than.textContent = '';
      if (loiTai) than.appendChild(el('p', { class: 'bao', role: 'alert', style: 'margin:0', text: loiTai }));
      if (!ds || !tai.xong) { if (!loiTai) than.appendChild(el('p', { class: 'trong', text: 'Đang tải số liệu…' })); return; }
      tinh();
      (khu === 'hoc-vien' ? veHocVien : khu === 'bai-hoc' ? veBaiHoc : khu === 'video' ? veVideo : veTongQuan)();
      khuCu = khu;
      if (dangGo && oTim.isConnected) { oTim.focus(); oTim.setSelectionRange(dangGo[0], dangGo[1]); }
      var hs = than.querySelector('.hoso'); if (hs) { [].forEach.call(hs.querySelectorAll('details'), function (d, i) { if (moCu[i]) d.open = true; }); hs.scrollTop = cuonHs; }
    }

    /* ================= TỔNG QUAN ================= */
    function choDuyet() {
      var A = nhom('duyet'); if (!A.length) return null;
      var hop = el('section', { class: 'the choduyet' }, el('h2', { text: A.length + ' người đang chờ duyệt vào học', style: 'margin-bottom:6px' }));
      A.forEach(function (x) {
        hop.appendChild(el('div', { class: 'cd' }, [el('div', { style: 'flex:1 1 220px;min-width:0' }, [el('b', { text: ten(x) }), el('div', { class: 'nho', style: 'overflow-wrap:anywhere', text: [x.sdt, x.email, 'đăng ký ' + ngayGio(x.tao)].filter(Boolean).join(' · ') })]),
          el('div', { class: 'hang' }, [nut('Duyệt vào học', 'chinh', doi(x, 'da_duyet', 'Chưa duyệt được')), nut('Xem hồ sơ', '', function () { di('hoc-vien', 'duyet', x.id); })])]));
      });
      return hop;
    }
    function veTongQuan() {
      var L = lop(), nv = dem('cholau'), n1 = dem('chuabai1'), vg = dem('vang'), i, m;
      var tua = [[vg, ' học viên vắng từ 3 ngày'], [nv, ' học viên có tài khoản mà chưa vào học'], [n1, ' học viên đã vào nhưng chưa xong bài 1']].sort(function (a, b) { return b[0] - a[0]; })[0];
      than.appendChild(el('h1', { text: tua[0] ? tua[0] + tua[1] : 'Tổng quan lớp S' }));
      var cd = choDuyet(); if (cd) than.appendChild(cd);

      /* đường đi của học viên: bước sau luôn nằm trong bước trước */
      var buoc = [['Có tài khoản', 'cotk'], ['Đã vào học', 'davao'], ['Xong bài 1', 'bai1'], ['Hết Chặng 1', 'chang1'], ['Hết Chặng 2', 'chang2'], ['Hết Chặng 3', 'chang3'], ['Xong cả khóa', 'chang4']];
      var soB = buoc.map(function (b) { return dem(b[1]); }), to = Math.max.apply(null, soB.concat(1)), hang = el('div', { class: 'pheu' }), rot = 0, k;
      for (i = 1; i < soB.length; i++) if (soB[i - 1] - soB[i] > (rot ? soB[rot - 1] - soB[rot] : 0)) rot = i;
      buoc.forEach(function (b, i) {
        hang.appendChild(el('button', { type: 'button', class: rot && i === rot ? 'nong' : '', click: xem(b[1]) }, [el('div', { class: 'cot' }, el('i', { style: 'height:' + Math.round(soB[i] * 100 / to) + '%' })), el('b', { text: soB[i] }), el('span', { text: b[0] }), el('small', { text: i ? phanTram(soB[i], soB[i - 1]) + ' bước trước' : '\u00a0' })]));
      });
      than.appendChild(el('section', { class: 'the' }, [el('h2', { text: 'Đường đi của học viên' }), hang, rot ? el('p', { class: 'nho', style: 'margin:14px 0 0', text: 'Cột màu cam là chỗ rớt nhiều người nhất.' }) : null]));

      /* cần để ý + 7 ngày */
      var viec = el('section', { class: 'the', style: 'padding-bottom:10px' }, el('h2', { text: 'Cần để ý hôm nay', style: 'margin-bottom:8px' }));
      [['cholau', 'Có tài khoản từ 2 ngày mà chưa vào học', 1], ['vang', 'Đang học mà vắng từ 3 ngày', 1], ['chuabai1', 'Đã vào nhưng chưa xong bài 1'], ['video-chua', 'Đã vào nhưng chưa mở video chính nào'], ['tl-chua', 'Đã vào nhưng chưa tải tài liệu nào'], ['homnay', 'Đăng ký hôm nay']].forEach(function (v) {
        var n = dem(v[0]), cho = v[0] === 'video-chua' && dangGop;
        viec.appendChild(el('button', { type: 'button', class: 'viec', click: xem(v[0]) }, [el('b', { class: v[2] && n ? 'gap' : '', text: cho ? '…' : n }), el('span', { text: v[1] }), el('span', { text: 'Xem' })]));
      });
      var bay = [];
      for (i = 6; i >= 0; i--) { m = ymd(Date.now() - i * NGAY); bay.push([m, L.filter(function (x) { return x.tao && ymd(x.tao) === m; }).length, L.filter(function (x) { return m in x.ngay || (x.hocCuoi && ymd(x.hocCuoi) === m); }).length]); }
      var cao = Math.max.apply(null, bay.map(function (b) { return Math.max(b[1], b[2]); }).concat(1)), luoi = el('div', { class: 'ngay' });
      bay.forEach(function (b) {
        var cot = function (n, mau) { return el('div', {}, [String(n), el('i', { style: 'height:' + Math.round(n * 136 / cao) + 'px;background:' + mau })]); };
        luoi.appendChild(el('div', {}, [el('div', {}, [cot(b[1], 'var(--nhat)'), cot(b[2], 'var(--chinh)')]), el('div', { text: b[0].slice(8) + '/' + b[0].slice(5, 7) })]));
      });
      var chu = function (mau, t) { return el('span', {}, [el('i', { class: 'o', style: 'background:' + mau }), t]); };
      than.appendChild(el('div', { class: 'hai' }, [viec, el('section', { class: 'the' }, [el('div', { class: 'dong2' }, [el('h2', { text: '7 ngày qua' }), el('div', { class: 'chuthich' }, [chu('var(--nhat)', 'Đăng ký mới'), chu('var(--chinh)', 'Có vào học')])]), luoi])]));

      /* đang ở đâu + học nhiều nhất tuần */
      var dai = el('div', { class: 'dai', 'aria-hidden': 'true' }), odau = el('section', { class: 'the' }, [el('h2', { text: L.length + ' học viên đang ở đâu' }), dai]);
      ['cho', 'hoc', 'vang', 'xong', 'dong', 'duyet'].forEach(function (k) {
        var n = dem(k); if (!n && (k === 'dong' || k === 'duyet')) return;
        if (n) dai.appendChild(el('i', { style: 'flex:' + n + ';background:' + TT[k][1] }));
        odau.appendChild(el('button', { type: 'button', class: 'tt', click: xem(k) }, [el('i', { class: 'o', style: 'background:' + TT[k][1] }), el('span', { text: TT[k][0] }), el('b', { text: n })]));
      });
      var cham = L.filter(function (x) { return x.bay > 0; }).sort(function (a, b) { return b.bay - a.bay; }).slice(0, 6), tb = el('tbody');
      cham.forEach(function (x) { tb.appendChild(el('tr', {}, [el('td', {}, el('button', { type: 'button', class: 'ten', click: function () { di('hoc-vien', 'all', x.id); } }, el('b', { text: ten(x) }))), el('td', { text: phut(x.bay) }), el('td', { text: x.bai.length + '/' + SO_BAI })])); });
      than.appendChild(el('div', { class: 'hai' }, [odau, el('section', { class: 'the cuon' }, [el('h2', { text: 'Học nhiều nhất 7 ngày qua', style: 'margin-bottom:8px' }), cham.length ? el('table', { class: 'so' }, [el('thead', {}, el('tr', {}, ['Học viên', 'Thời gian', 'Bài đã xong'].map(function (t) { return el('th', { scope: 'col', text: t }); }))), tb]) : el('p', { class: 'trong', text: 'Chưa có ai học trong 7 ngày qua.' })])]));
    }

    /* ================= HỌC VIÊN ================= */
    var XEP = { moi: ['Đăng ký mới nhất', function (a, b) { return b.tao - a.tao; }], hoc: ['Học gần nhất', function (a, b) { return b.cuoi - a.cuoi; }], vang: ['Vắng lâu nhất', function (a, b) { return (a.cuoi || a.tao) - (b.cuoi || b.tao); }], tien: ['Học được nhiều nhất', function (a, b) { return b.bai.length - a.bai.length || b.cuoi - a.cuoi; }] };
    /* Ô tìm dùng lại một phần tử; gõ thì chỉ vẽ lại danh sách, không ngắt bộ gõ tiếng Việt */
    var oTim = el('input', { type: 'search', 'aria-label': 'Tìm học viên', placeholder: 'Tìm theo tên, số điện thoại, email' });
    oTim.addEventListener('input', function () { tim = oTim.value; var cu = than.querySelector('.ds'); if (cu) { veDanhSach(); than.replaceChild(than.lastChild, cu); } });
    function veHocVien() {
      if (oTim.value !== tim) oTim.value = tim;
      var sx = el('select', { 'aria-label': 'Xếp theo' }, Object.keys(XEP).map(function (k) { return el('option', { value: k, text: XEP[k][0], selected: xep === k }); }));
      sx.addEventListener('change', function () { xep = sx.value; ve(); });
      than.appendChild(el('h1', { text: 'Học viên' }));
      than.appendChild(el('div', { class: 'hang' }, [oTim, sx]));
      var co = ['all', 'cho', 'hoc', 'vang', 'xong'], hang = el('div', { class: 'hang' });
      if (dem('duyet')) co.splice(1, 0, 'duyet'); if (dem('dong')) co.push('dong'); if (dem('thu')) co.push('thu');
      co.forEach(function (k) { hang.appendChild(el('button', { type: 'button', class: 'nut', 'aria-pressed': loc === k ? 'true' : 'false', click: xem(k) }, [el('b', { text: tenLoc(k) }), dem(k)])); });
      if (co.indexOf(loc) < 0) hang.appendChild(el('button', { type: 'button', class: 'nut', 'aria-pressed': 'true', title: 'Bỏ nhóm này, xem tất cả', click: xem('all') }, [el('b', { text: tenLoc(loc) }), dem(loc), '  ✕']));
      than.appendChild(hang);
      veDanhSach();
    }
    function veDanhSach() {
      var k = khongDau(tim.trim()), sdt = k.replace(/\D/g, ''), rows = nhom(loc);
      if (k) rows = rows.filter(function (x) { return khongDau([x.ten, x.ten_zalo, x.email].join(' ')).indexOf(k) >= 0 || (sdt.length > 3 && String(x.sdt || '').replace(/\D/g, '').indexOf(sdt.replace(/^0/, '')) >= 0); });
      rows = rows.slice().sort(XEP[loc === 'vang' || loc === 'cholau' ? 'vang' : xep][1]);
      var tb = el('tbody'), c = chon ? ds.filter(function (x) { return x.id === chon; })[0] || null : null;   /* tìm trong mọi người, để vừa khóa hay mở lại xong hồ sơ vẫn còn đó */
      rows.forEach(function (x) {
        var la = x.id === chon;
        var n = x.bai.length;
        tb.appendChild(el('tr', { class: la ? 'chon' : '' }, [
          el('td', {}, el('button', { type: 'button', class: 'ten', click: function () { di('hoc-vien', loc, x.id); } }, [el('b', { text: ten(x) }), el('br'), el('small', { text: x.sdt || x.email || '' })])),
          el('td', {}, el('span', { class: 'hien' }, [el('i', { class: 'o', style: 'margin:0;background:' + TT[x.tt][1] }), TT[x.tt][0]])),
          el('td', {}, el('span', { class: 'tien' }, [el('i', {}, el('i', { style: 'width:' + Math.round(n * 100 / SO_BAI) + '%' })), el('span', { text: n + '/' + SO_BAI })])),
          el('td', { class: 'vd', text: x.vc.length + '/14' }),
          el('td', { text: truoc(x.cuoi) })]));
      });
      var bang = el('section', { class: 'the bang', 'aria-label': 'Danh sách' }, rows.length ? el('table', {}, [el('thead', {}, el('tr', {}, [['Học viên', 29], ['Tình trạng', 21], ['Bài đã xong', 21], ['Video', 11], ['Vào lần cuối', 18]].map(function (t) { return el('th', { scope: 'col', style: 'width:' + t[1] + '%', text: t[0] }); }))), tb]) : el('p', { class: 'trong', text: k ? 'Không có ai khớp trong nhóm "' + tenLoc(loc) + '".' : 'Không có ai trong nhóm này.' }));
      var hs = el('aside', { class: 'the hoso' + (c ? ' mo' : ''), 'aria-label': 'Hồ sơ một người', 'data-id': chon });
      if (c) hoSo(hs, c); else hs.appendChild(el('p', { class: 'trong', text: 'Bấm vào tên để xem hồ sơ ở đây.' }));
      than.appendChild(el('div', { class: 'ds' }, [bang, hs]));
    }

    function ghi(id, data, b, loi) {
      b.disabled = true; data.cap_nhat_luc = TS(); data.cap_nhat_boi = o.user.email;
      db.collection('hoc_vien').doc(id).update(data).catch(function (e) { b.disabled = false; alert(loi + ': ' + (e.code || e.message)); });
    }
    function doi(x, tt, loi) { return function (e) { var d = { trang_thai: tt }; if (tt === 'da_duyet') d.duyet_luc = TS(); ghi(x.id, d, e.currentTarget, loi); }; }
    function hoSo(hs, x) {
      hs.appendChild(nut('Đóng', 'dong', function () { di('hoc-vien', loc); }));
      var n = x.bai.length, h = x.h, ghiChu = '', so = String(x.sdt || '').replace(/^\+?84/, '0').replace(/[^\d+]/g, '');
      if (x.tt === 'cho') { var cho = Math.floor((Date.now() - x.moTu) / NGAY); ghiChu = cho ? 'có tài khoản đã ' + cho + ' ngày' : 'vừa có tài khoản'; }
      else if (x.tt === 'vang') ghiChu = Math.floor((Date.now() - x.cuoi) / NGAY) + ' ngày chưa vào';
      else if (x.tt === 'hoc') ghiChu = n ? 'đã xong ' + n + ' bài' : 'chưa xong bài 1';
      else if (x.tt === 'dong') ghiChu = x.trang_thai === 'tu_choi' ? 'đã từ chối lúc đăng ký' : '';
      hs.appendChild(el('div', {}, [el('h2', { text: ten(x) }), el('div', { class: 'hien', style: 'margin-top:4px' }, [el('i', { class: 'o', style: 'margin:0;background:' + TT[x.tt][1] }), TT[x.tt][0] + (ghiChu ? ', ' + ghiChu : '')])]));

      if (x.trang_thai === 'cho_duyet') hs.appendChild(el('div', { class: 'hang' }, [nut('Duyệt vào học', 'chinh', doi(x, 'da_duyet', 'Chưa duyệt được')), nut('Từ chối', 'xoa', function (e) { if (confirm('Từ chối ' + ten(x) + '?')) doi(x, 'tu_choi', 'Chưa đổi được')(e); })]));
      if (so) hs.appendChild(el('div', { class: 'hang' }, [el('a', { class: 'nut' + (x.trang_thai === 'cho_duyet' ? '' : ' chinh'), style: x.trang_thai === 'cho_duyet' ? null : 'color:var(--tren)', href: 'https://zalo.me/' + so, target: '_blank', rel: 'noopener', text: 'Nhắn Zalo' }), el('a', { class: 'nut', href: 'tel:' + so, text: 'Gọi' }), nut('Chép số', '', function (e) { chep(so, e.currentTarget); })]));
      function muc2(a) { var d = el('dl'); a.forEach(function (r) { if (r[1]) { d.appendChild(el('dt', { text: r[0] })); d.appendChild(el('dd', {}, r[1])); } }); return d; }

      if (x.vao) {
        hs.appendChild(el('div', { class: 'ba' }, [[phut(h.tong_ms), 'tổng thời gian học'], [phut(x.bay), '7 ngày qua'], [h.tra_loi ? phanTram(h.dung || 0, h.tra_loi) : '–', 'trả lời đúng' + (h.tra_loi ? ' (' + (h.dung || 0) + '/' + h.tra_loi + ')' : '')]].map(function (a) { return el('div', {}, [el('b', { text: a[0] }), el('span', { class: 'nho', text: a[1] })]); })));
        var o15 = el('div', { class: 'chin', style: 'grid-template-columns:repeat(8,minmax(0,1fr))' }); BAI.forEach(function (t, i) { var xg = x.bai.indexOf(i + 1) >= 0; o15.appendChild(el('i', { class: xg ? 'x' : '', title: 'Bài ' + (i + 1) + ': ' + t + (xg ? ' (đã xong)' : ' (chưa xong)'), text: i + 1 })); });
        hs.appendChild(el('div', {}, [el('h3', { text: 'Bài thực hành: xong ' + n + '/' + SO_BAI }), o15, h.doan_cuoi ? el('p', { class: 'nho', style: 'margin:8px 0 0', text: 'Đang dừng ở: ' + (tenDoan[h.doan_cuoi] || h.doan_cuoi) }) : null]));

        var ov = el('div', { class: 'chin', style: 'grid-template-columns:repeat(7,minmax(0,1fr))' }); VIDEO.forEach(function (v) { var m = x.vc.indexOf(v[0]) >= 0; ov.appendChild(el('i', { class: m ? 'x' : '', title: 'Video ' + v[0] + ': ' + v[1] + (m ? ' (đã mở)' : ' (chưa mở)'), text: v[0] })); });
        hs.appendChild(el('div', {}, [el('h3', { text: 'Video chính: đã mở ' + x.vc.length + '/14' }), ov, el('p', { class: 'nho', style: 'margin:8px 0 0', text: 'Video tham khảo đã mở: ' + x.tk.length + '. Tài liệu đã tải: ' + (x.file.length ? x.file.length + '/4 (file ' + x.file.join(', ') + ')' : 'chưa tải file nào') + '.' }), x.tk.length > x.vc.length ? el('p', { class: 'bao', style: 'margin:10px 0 0', text: 'Mở video tham khảo nhiều hơn video chính. Nên nhắc học video chính trước.' }) : null]));

        var chang = el('div'); TRANG.forEach(function (t) {
          var tong = (muc[t[0]] || []).length; if (!tong) return; var s = luu(x.id, t[2]), da = Math.min(tong, Object.keys(s.seen || {}).filter(function (k) { return s.seen[k]; }).length);
          chang.appendChild(el('div', { class: 'tien', style: 'font-size:14px;margin-bottom:5px' }, [el('span', { style: 'width:84px', text: t[1] }), el('i', {}, el('i', { style: 'width:' + Math.round(da * 100 / tong) + '%' })), el('span', { style: 'width:46px;text-align:right', text: da + '/' + tong })]));
        });
        hs.appendChild(el('div', {}, [el('h3', { text: 'Đã đọc tới đâu' }), chang]));
      }

      var zalo = el('button', { type: 'button', text: x.ten_zalo ? 'Sửa' : 'Ghi tên', style: 'border:0;background:none;padding:0;color:var(--chinh);text-decoration:underline', click: function () {
        var t = prompt('Tên Zalo của ' + (x.ten || 'học viên') + ':', x.ten_zalo || ''); if (t === null) return;
        db.collection('hoc_vien').doc(x.id).update({ ten_zalo: t.trim().slice(0, 80) }).catch(function (e) { alert('Chưa lưu được: ' + (e.code || e.message)); });
      } });
      hs.appendChild(muc2([['Lớp', LOP[x.lop] || x.lop], ['Tài khoản', x.tao_boi === 'btc' ? 'Mình tạo sẵn khi nhận học phí' : 'Học viên tự đăng ký'], ['Đăng ký', ngayGio(x.tao)], ['Được duyệt', ngayGio(ms(x.duyet_luc))], ['Học gần nhất', x.vao ? ngayGio(x.cuoi) + ' (' + truoc(x.cuoi) + ')' : 'Chưa vào'], ['Điện thoại', x.sdt], ['Tên Zalo', [x.ten_zalo ? x.ten_zalo + ' ' : '', zalo]], ['Email', x.email]]));

      if (x.vao) { var ct = el('details', {}, [el('summary', { text: 'Chi tiết từng buổi học' }), el('div', { class: 'ctiet' })]);
        ct.addEventListener('toggle', function () { if (ct.open) chiTiet(ct.lastChild, x); }); hs.appendChild(ct); }

      if (x.thu || x.trang_thai === 'cho_duyet') return;
      hs.appendChild(el('div', { class: 'hang', style: 'border-top:1px solid var(--ke2);padding-top:16px' }, x.trang_thai === 'da_duyet'
        ? nut('Khóa tài khoản', 'xoa', function (e) { if (confirm('Khóa ' + ten(x) + '? Người này sẽ không vào học được nữa.')) doi(x, 'khoa', 'Chưa khóa được')(e); })
        : nut('Mở lại cho vào học', 'chinh', doi(x, 'da_duyet', 'Chưa mở lại được'))));
    }

    /* ---------- hành vi học chi tiết ---------- */
    function docSuKien(uid, toiDa) {
      if (suKien[uid] && Date.now() - suKien[uid].luc < 300000) return Promise.resolve(suKien[uid].ev);
      return db.collection('hanh_vi').doc(uid).collection('lo').orderBy('luc', 'desc').limit(toiDa).get().then(function (s) {
        var ev = [], co = {}; s.docs.forEach(function (d) { (d.data().su_kien || []).forEach(function (e) { var k = e.type + '|' + e.at + '|' + (e.id || e.doan || ''); if (!co[k]) { co[k] = 1; ev.push(e); } }); });
        ev.sort(function (a, b) { return a.at - b.at; }); suKien[uid] = { luc: Date.now(), ev: ev }; return ev;
      });
    }
    function chiTiet(hop, x) {
      if (hop.childNodes.length) return; hop.textContent = 'Đang tải…';
      docSuKien(x.id, 500).then(function (ev) {
        hop.textContent = ''; if (!ev.length) { hop.textContent = 'Chưa có dữ liệu buổi học.'; return; }
        function ds2(t, a) { if (a.length) { hop.appendChild(el('h3', { text: t, style: 'margin:12px 0 0' })); hop.appendChild(el('ul', {}, a.map(function (s) { return el('li', {}, s); }))); } }
        var buoi = [], cur = null, tg = {}, lan = {};
        ev.forEach(function (e) {
          if (!cur || e.at - cur.den > 1800000) { cur = { tu: e.at, den: e.at, ms: 0, doan: [], may: '' }; buoi.push(cur); } cur.den = e.at;
          if (e.type === 'roi_doan' && e.ms > 0) { var m = Math.min(e.ms, 1200000); cur.ms += m; tg[e.id] = (tg[e.id] || 0) + m; }
          if (e.type === 'vao_doan' && e.id) { lan[e.id] = (lan[e.id] || 0) + 1; if (cur.doan[cur.doan.length - 1] !== e.id) cur.doan.push(e.id); }
          if (e.type === 'vao_trang') cur.may = e.may === 'dien_thoai' ? 'điện thoại' : 'máy tính';
        });
        ds2('Các buổi học', buoi.reverse().slice(0, 40).map(function (b) { return [el('b', { text: ngayGio(b.tu) }), ' · ' + phut(b.ms) + (b.may ? ' · ' + b.may : '') + (b.doan.length ? ' · ' + b.doan.map(function (d) { return tenDoan[d] || d; }).join(' → ') : '')]; }));
        TRANG.forEach(function (t) {
          var s = luu(x.id, t[2]), seen = s.seen || {}, th = s.th || {};
          ds2(t[1], (muc[t[0]] || []).filter(function (d) { return seen[d.id] || tg[d.id] || lan[d.id] || th[d.id]; }).map(function (d) {
            var kq; if (d.kind === 'thuc-hanh') { var b = th[d.id] || {}, k = Object.keys(b).filter(function (c) { return b[c]; }), du = 0, to = 0; k.forEach(function (c) { du += b[c].dung || 0; to += b[c].tong || 0; }); kq = k.length ? 'làm ' + k.length + ' lá số, đúng ' + du + '/' + to : 'đã mở, chưa làm xong'; }
            else { var can = Math.max(20000, (d.chu || 0) / 180 * 60000), c = tg[d.id] || 0; kq = !c ? 'đã xem' : (c >= can ? 'đọc kỹ' : c < can / 3 ? 'lướt nhanh' : 'đọc vừa') + ', ' + phut(c); }
            return [(d.t || d.id) + ': ', el('b', { text: kq })];
          }));
        });
        var sai = {}, khac = {}, vid = []; ev.forEach(function (e) { if (e.type === 'tra_loi' && !e.dung) { var k = (tenDoan[e.doan] || e.doan) + ', câu ' + e.cau; sai[k] = (sai[k] || 0) + 1; } if (SU_KIEN[e.type]) khac[SU_KIEN[e.type]] = (khac[SU_KIEN[e.type]] || 0) + 1; if (e.type === 'bam_video') vid.push(ngayGio(e.at) + ' · ' + (e.video || '')); });
        var xepDem = function (d) { return Object.keys(d).sort(function (a, b) { return d[b] - d[a]; }).map(function (k) { return k + ': ' + d[k] + ' lần'; }); };
        ds2('Câu trả lời sai', xepDem(sai)); ds2('Thao tác khác', xepDem(khac)); ds2('Video đã mở', vid.reverse());
      }).catch(function (e) { hop.textContent = 'Chưa tải được: ' + (e.code || e.message); });
    }

    /* ================= BÀI HỌC ================= */
    /* Bảng thanh ngang dùng chung cho bài, video, tài liệu. rows: [tên, nhóm, kiểu] hoặc ['Tên đầu mục'] */
    function bangThanh(tua, cotDau, cotGiua, rows, mau100) {
      var tb = el('tbody');
      rows.forEach(function (r) {
        if (r.length === 1) { tb.appendChild(el('tr', { class: 'muc' }, el('th', { colspan: 3, scope: 'colgroup', text: r[0] }))); return; }
        var n = dem(r[1]);
        tb.appendChild(el('tr', {}, [el('td', { text: r[0] }), el('td', {}, el('div', { class: 'thanh', style: 'width:' + (mau100 ? Math.round(n * 100 / mau100) : 0) + '%;background:' + (r[2] || 'var(--chinh)') })), el('td', {}, el('button', { type: 'button', class: 'soB', 'aria-label': r[0] + ': ' + n + ' người, xem danh sách', text: n, click: xem(r[1]) }))]));
      });
      return el('section', { class: 'the cuon', style: 'flex:999 1 560px' }, [el('h2', { text: tua, style: 'margin-bottom:8px' }), el('table', { class: 'bt' }, [el('thead', {}, el('tr', {}, [[cotDau, 48], [cotGiua, 37], ['Số người', 15]].map(function (t) { return el('th', { scope: 'col', style: 'width:' + t[1] + '%', text: t[0] }); }))), tb])]);
    }
    function haiCot(trai, phai) { than.appendChild(el('div', { style: 'display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start' }, [trai, el('div', { style: 'flex:1 1 380px;min-width:0;display:flex;flex-direction:column;gap:20px' }, phai)])); }
    function veBaiHoc() {
      var vao = nhom('davao'), cb = nhom('chuabai1'), i, rot = 0, truocDo = vao.length, max = 0;
      BAI.forEach(function (t, i) { var n = dem('bai' + (i + 1)); if (truocDo - n > max) { max = truocDo - n; rot = i + 1; } truocDo = n; });
      than.appendChild(el('h1', { text: rot ? 'Chỗ rớt nhiều người nhất: bài ' + rot + ', ' + BAI[rot - 1] : 'Người học đang đi tới đâu' }));
      var rows = [['Đã vào học', 'davao', 'var(--nhat)']];
      BAI.forEach(function (t, i) { if (i === 0 || changCua(i) !== changCua(i - 1)) rows.push(['Chặng ' + changCua(i)]); rows.push([(i + 1) + '. ' + t, 'bai' + (i + 1), i + 1 === rot ? 'var(--cam)' : '']); });
      var dung = el('section', { class: 'the' }, el('h2', { text: cb.length + ' người chưa xong bài 1 đang dừng ở', style: 'margin-bottom:10px' })), D = [['dung-huong-dan', 'Phần Hướng dẫn'], ['dung-index', 'Trang chủ của lớp'], ['dung-bai', 'Đang học dở trong các bài'], ['dung-khong', 'Chưa có số liệu']], to = Math.max.apply(null, D.map(function (d) { return dem(d[0]); }).concat(1));
      D.forEach(function (d) { var n = dem(d[0]); dung.appendChild(el('button', { type: 'button', class: 'tt', click: xem(d[0]) }, [el('span', { text: d[1] }), el('b', { text: n })])); dung.appendChild(el('div', { class: 'thanh', style: 'height:10px;margin-bottom:8px;width:' + Math.round(n * 100 / to) + '%' })); });
      var d = {}; lop().forEach(function (x) { var s = (gop[x.id] || {}).sai || {}; Object.keys(s).forEach(function (k) { d[k] = d[k] || { n: 0, ng: 0 }; d[k].n += s[k]; d[k].ng++; }); });
      var cs = Object.keys(d).map(function (k) { var a = k.split('|'); return { t: (tenDoan[a[0]] || a[0]) + ', câu ' + a[1], n: d[k].n, ng: d[k].ng }; }).sort(function (a, b) { return b.ng - a.ng || b.n - a.n; }).slice(0, 12);
      var sai = el('section', { class: 'the' }, [el('h2', { text: 'Câu hay trả lời sai', style: 'margin-bottom:8px' }), dangGop ? el('p', { class: 'nho', text: dangGop }) : null,
        cs.length ? el('table', { class: 'so' }, [el('thead', {}, el('tr', {}, ['Câu', 'Số người sai', 'Số lần'].map(function (t) { return el('th', { scope: 'col', text: t }); }))), el('tbody', {}, cs.map(function (c) { return el('tr', {}, [el('td', { text: c.t }), el('td', { text: c.ng }), el('td', { text: c.n })]); }))]) : dangGop ? null : el('p', { class: 'nho', text: 'Chưa có câu nào bị trả lời sai.' })]);
      haiCot(bangThanh('Trong ' + vao.length + ' người đã vào học, bao nhiêu người xong từng bài', 'Bài', 'Đã xong bài này', rows, vao.length), [dung, sai]);
    }

    /* ================= VIDEO VÀ TÀI LIỆU ================= */
    function veVideo() {
      var vao = nhom('davao'), chua = dem('video-chua'), rows = [], cu = '';
      than.appendChild(el('h1', { text: dangGop ? 'Video và tài liệu' : chua ? chua + ' trong ' + vao.length + ' người đã vào học chưa mở video chính nào' : 'Ai đã vào học cũng đã mở video chính' }));
      if (dangGop) than.appendChild(el('p', { class: 'bao', style: 'margin:0', role: 'status', text: dangGop }));
      VIDEO.forEach(function (v) { if (v[2] !== cu) { cu = v[2]; rows.push([cu]); } rows.push([v[0] + '. ' + v[1], 'video' + v[0]]); });
      var bang = bangThanh('14 video chính, bao nhiêu người đã mở', 'Video', 'Đã mở', rows, vao.length);
      bang.appendChild(el('p', { class: 'nho', style: 'margin:12px 0 0', text: 'Video nằm trong nhóm Facebook nên web chỉ biết học viên đã bấm mở, không biết đã xem hết hay chưa.' }));
      function danh(tua, A) { var h = el('section', { class: 'the', style: 'padding-bottom:12px' }, el('h2', { text: tua, style: 'margin-bottom:8px' })); A.forEach(function (a) { h.appendChild(el('button', { type: 'button', class: 'tt', click: xem(a[0]) }, [el('span', { text: a[1] }), el('b', { text: dem(a[0]) })])); }); return h; }
      var tk = {}; vao.forEach(function (x) { x.tk.forEach(function (m) { tk[m] = (tk[m] || 0) + 1; }); });
      var top = Object.keys(tk).sort(function (a, b) { return tk[b] - tk[a] || a - b; }).slice(0, 8);
      haiCot(bang, [danh('Cách học qua video', [['video-du', 'Đã mở đủ 14 video chính'], ['video-chua', 'Chưa mở video chính nào'], ['video-tk', 'Có mở video tham khảo'], ['video-lech', 'Mở tham khảo nhiều hơn video chính']]),
        danh('Tài liệu của lớp', TAI_LIEU.map(function (t) { return ['tl' + t[0], 'File ' + t[0] + ': ' + t[1]]; }).concat([['tl-du', 'Đã tải đủ 4 file'], ['tl-chua', 'Chưa tải file nào']])),
        el('section', { class: 'the' }, [el('h2', { text: 'Video tham khảo được mở nhiều', style: 'margin-bottom:8px' }), top.length ? el('table', { class: 'so' }, [el('thead', {}, el('tr', {}, ['Bài', 'Số người mở'].map(function (t) { return el('th', { scope: 'col', text: t }); }))), el('tbody', {}, top.map(function (m) { return el('tr', {}, [el('td', { text: 'Bài ' + m + (THAM[m] ? ': ' + THAM[m] : '') }), el('td', { text: tk[m] })]); }))]) : el('p', { class: 'nho', text: 'Chưa ai mở video tham khảo.' })])]);
    }

    /* ---------- chạy ---------- */
    docDiaChi(); ve(); taiLai(); setInterval(taiLai, 600000);
    db.collection('hoc_vien').orderBy('tao_luc', 'desc').onSnapshot(function (s) { ds = s.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }); if (tai.xong) { ve(); gopHanhVi(); } }, function (e) { loiTai = 'Chưa tải được danh sách: ' + (e.code || e.message); ve(); });
  }
};
