# BÀN GIAO DỰ ÁN – Tiến Thịnh EDU (tạo đề & quản lý lớp THPT)

> **Dành cho Claude (hoặc lập trình viên) tiếp nhận dự án.** Đọc hết tệp này trước khi sửa code.
> Toàn bộ mã nguồn nằm cùng thư mục với tệp này. Bản đang chạy: web tĩnh + Supabase.

---

## 1. Lời nhắn mở đầu (dán vào Claude mới)

```
Bạn tiếp nhận dự án web "Tiến Thịnh EDU" – ứng dụng tiếng Việt cho trường THPT:
tạo đề kiểm tra (Toán, Lí, Hóa, Tiếng Anh 10–12, bộ Kết nối tri thức), ngân hàng câu hỏi,
xuất Word/PDF, chấm phiếu trắc nghiệm 2025 bằng ảnh, cổng đăng nhập Admin / Giáo viên /
GV chủ nhiệm / Học sinh (kể cả cán sự lớp) / Phụ huynh trên Supabase, quản lý lớp chủ nhiệm.
Đọc HANDOFF.md và README.md trước. Giữ nguyên kiến trúc: HTML + JavaScript thuần, không
framework, không bước build (trừ tools/build-online.js để đóng gói bản trực tuyến).
Mọi giao diện, thông báo, chú thích viết bằng tiếng Việt.
Phân quyền dữ liệu phải làm bằng RLS trên Supabase (supabase/schema.sql), không chỉ ẩn nút.
Sau mỗi thay đổi CSDL: chạy tools/test-schema.mjs (PGlite) và thêm kiểm thử cho quyền mới.
```

---

## 2. Toàn bộ yêu cầu của chủ dự án (theo thứ tự, đã làm xong)

1. **App tạo đề Toán 10/11/12 (KNTT)**, giao diện tiếng Việt, responsive: chọn lớp, học kỳ, chương, loại đề (15 phút / giữa kỳ / cuối kỳ / tùy chỉnh), ma trận NB/TH/VD; dạng câu: trắc nghiệm 4 lựa chọn, Đúng/Sai, trả lời ngắn, tự luận; ngân hàng câu hỏi có đáp án + lời giải; sinh đề ngẫu nhiên không trùng, nhiều mã đề; xem trước, sửa, lưu; xuất PDF/Word kèm đáp án riêng; công thức LaTeX đẹp (Word dùng phương trình thật OMML); nội dung tự biên soạn; có hướng dẫn chạy.
2. Sửa cảnh báo lặp lại khi sinh nhiều mã đề (gộp cảnh báo).
3. Thêm nhiều câu hỏi, có câu hỏi kèm hình (đồ thị, bảng biến thiên, hình học – vẽ bằng SVG).
4. **Tách kho**: ngân hàng *luyện tập* (HS làm online) và kho *đề kiểm tra* phải khác nhau hoàn toàn.
5. **Chấm phiếu trả lời trắc nghiệm chuẩn 2025** (mã đề 4 số) từ ảnh chụp; có họ tên, SBD, lớp, khối; tô màu lên ảnh: xanh = HS đúng, vàng = đáp án đúng, đỏ = HS sai.
6. **Đăng nhập** (Supabase): Admin; Giáo viên theo môn (tạo đề, ngân hàng luyện online, bài tập về nhà theo bài học); Phụ huynh gắn với con; Học sinh theo khóa/lớp, hết khóa tự xóa tài khoản.
7. Đưa code lên GitHub (repo công khai `xuan-truong`), gắn tên miền `c3.louisapham.com` (GitHub Pages + Cloudflare DNS).
8. **Không có tự đăng ký tự do**: người dùng gửi *đơn đăng ký* (họ tên, SĐT, mật khẩu mong muốn; GV: môn dạy, chủ nhiệm lớp nào; HS: lớp, khối, khóa; PH: con là ai, lớp/khối/khóa). Admin duyệt mới đăng nhập được; chưa duyệt → báo "tài khoản chưa được xác thực thông tin". Đăng nhập bằng SĐT.
9. Menu gọn, đủ chức năng theo vai trò (thanh bên trái + thanh trên): admin, GV bộ môn, GVCN, phụ huynh xem con theo từng mảng.
10. Logo thương hiệu, favicon, biểu tượng ứng dụng (thư mục `assets/`).
11. Thêm môn **Vật lí, Hóa học, Tiếng Anh** (KNTT / Global Success) với ngân hàng lớn.
12. Ô "Đơn vị / Trường" mặc định **TIẾN THỊNH EDU**.
13. **Lớp chủ nhiệm** 6 chức năng: Tổng quan · Điểm danh – Chuyên cần · Nề nếp – Vi phạm · Thi đua – Khen thưởng · Theo dõi kết quả học tập · Công việc & lịch chủ nhiệm.
14. Bỏ nhãn NB/TH/VD trên đề đã tạo.
15. **Nhập danh sách lớp thông minh**: từ tệp (xlsx, docx, csv, txt) hoặc ảnh chụp (OCR), dán văn bản; tự bỏ cột thừa, chỉ lưu họ tên, SBD, ngày sinh; xem trước rồi lưu.
16. Đăng ký: ô **Khóa** là danh sách chọn (tự theo khối).
17. GV đăng ký chủ nhiệm lớp chưa có → khi duyệt tự tạo lớp và giao chủ nhiệm.
18. **Bảo mật theo lớp**: GVCN tự quản lý danh sách lớp mình; giáo viên không thấy lớp của người khác.
19. **Cán sự lớp** (lớp trưởng, bí thư, lớp phó học tập/lao động/văn thể/kỷ luật, tổ trưởng, tổ phó + số tổ): được điểm danh, ghi vi phạm, khen thưởng/tính điểm thi đua cho lớp mình.
20. Thêm **vi phạm giao thông** vào danh mục vi phạm.
21. **Giao việc**: công việc chủ nhiệm giao cho 1 học sinh, 1 tổ, ban cán sự hoặc cả lớp; người được giao thấy và đánh dấu xong.
22. Tự báo "Đã có phiên bản mới – Tải lại" khi trình duyệt còn giữ bản cũ.

---

## 3. Kiến trúc

- **Web tĩnh** (HTML/CSS/JS thuần), mở `index.html` là chạy. Hai chế độ:
  - *Ngoại tuyến*: `js/config.js` để trống URL → một giáo viên, dữ liệu lưu trình duyệt (localStorage/IndexedDB), ngân hàng câu hỏi nạp từ `js/bank-*.js`.
  - *Trực tuyến*: `config.js` có `SUPABASE_URL` + khóa **publishable/anon** → đăng nhập, dữ liệu trên Supabase, câu hỏi lấy từ bảng `questions` (KHÔNG đưa `bank-*.js` lên web – `tools/build-online.js` tự loại).
- **Supabase**: Postgres + RLS + hàm `security definer`. Tài khoản tạo trực tiếp trong `auth.users`/`auth.identities` (email nội bộ `<tên đăng nhập>@taikhoan.detoan.app`); trigger `block_self_signup` chặn tự đăng ký qua API. pg_cron xóa tài khoản HS/PH hết khóa. Storage bucket `phieu` lưu ảnh phiếu chấm.
- **Triển khai**: `node tools/build-online.js <URL> <KHÓA_PUBLISHABLE> "Tên trường" c3.louisapham.com` → thư mục `dist/` → đẩy nhánh `gh-pages` (GitHub Pages, có CNAME). Bản build gắn `<meta name="app-build">` để trang tự báo phiên bản mới.
- **Áp schema lên Supabase**: chạy `supabase/schema.sql` trong SQL Editor (chạy lại được nhiều lần), sau đó `supabase/seed.sql` (câu hỏi mẫu, `on conflict do nothing`).

### Tệp chính

| Tệp | Nội dung |
|---|---|
| `index.html` | Khung trang, các view (tạo đề, ngân hàng, đề đã lưu, chấm bài, luyện tập), thứ tự nạp script |
| `js/curriculum.js`, `js/curriculum-subjects.js` | Chương trình Toán; Lí, Hóa, Anh (chương/bài theo KNTT) |
| `js/bank-*.js` | Ngân hàng câu hỏi (Toán 10–12, Lí/Hóa/Anh 10–12) – ~1.770 câu. Id `xxx-NN`; trường `pool` = `practice`/`exam` |
| `js/core.js` | Kho câu hỏi, sinh đề theo ma trận, tránh trùng (`groupKey`), mã đề 4 số |
| `js/app.js` | Giao diện tạo đề, ngân hàng, soạn câu hỏi, đề đã lưu |
| `js/figures.js` | Vẽ hình SVG (đồ thị, bảng biến thiên, hình học) |
| `js/docx.js` | Xuất Word (OMML từ KaTeX MathML qua mathml2omml), hình nhúng PNG |
| `js/omr-layout.js`, `js/omr.js`, `js/grading.js` | Chấm phiếu 2025 từ ảnh (ngưỡng thích nghi, góc định vị, homography), tô màu kết quả, xuất Excel |
| `js/practice.js` | Luyện tập online (chỉ kho luyện tập), xuất HTML luyện tập |
| `js/cloud.js` | Chế độ trực tuyến: đăng nhập/đăng ký, tải dữ liệu, adapter Supabase, menu theo vai trò, Lớp & học sinh, Duyệt đăng ký, Bài tập về nhà, Điểm, nhập danh sách lớp, báo phiên bản mới |
| `js/portal.js` | Tổng quan theo vai trò, Tài khoản, Phân công giảng dạy, Bảng điểm, Liên hệ |
| `js/homeroom.js` | Lớp chủ nhiệm (7 thẻ), cán sự lớp, giao việc, trang Chuyên cần & nề nếp cho HS/PH |
| `js/roster-import.js` | Đọc danh sách lớp: xlsx/docx/csv/txt/ảnh (Tesseract.js tải từ jsDelivr khi cần) |
| `css/style.css` | Toàn bộ giao diện (biến màu ở `:root`) |
| `supabase/schema.sql` | Bảng, RLS, hàm, cron, storage. Phần cuối "PHÂN QUYỀN THEO LỚP" và "CÁN SỰ LỚP" ghi đè chính sách cũ |
| `supabase/seed.sql` | Sinh bằng `node tools/make-seed.js` |
| `tools/test-schema.mjs` | Kiểm thử schema + seed trên PGlite (107 kiểm thử, tất cả đạt) |
| `tools/validate.js` | Kiểm tra ngân hàng (cấu trúc, chương, kho, LaTeX bằng KaTeX) |
| `tools/portal-test.html` + `tools/portal-mock.js` | Xem thử cổng không cần máy chủ: `?role=admin|teacher|homeroom|student|officer|parent` |
| `tools/omr-test/` | Ảnh/phiếu thử cho chấm bài |

### Bảng dữ liệu (Supabase)

`subjects, cohorts, classes, profiles(role, username, phone, subjects), students(full_name, sbd, class_id, cohort_id, dob, user_id, officer, team), parent_links, teacher_classes(teacher_id, class_id, subject, homeroom), questions(pool, data jsonb), exams, results, assignments, submissions, registrations, attendance, conduct_events, homeroom_tasks(assignee_student, assignee_label)`.

### Quy tắc phân quyền (RLS) – KHÔNG được nới lỏng

- Admin: toàn quyền.
- Giáo viên: chỉ thấy học sinh/PH/điểm/bài tập của **lớp được phân công** (`teacher_classes`). Thấy toàn bộ kho đề.
- GVCN (`teacher_classes.homeroom = true`): thêm/sửa/xóa học sinh lớp mình, tạo tài khoản HS/PH lớp mình, điểm danh, nề nếp, công việc lớp mình.
- Cán sự lớp (`students.officer` khác null): xem danh sách lớp mình, điểm danh, ghi vi phạm/khen thưởng (−20…+10 điểm/lần), chỉ xóa ghi nhận do mình nhập; KHÔNG xem điểm kiểm tra của bạn.
- Học sinh: chỉ thấy mình, kho luyện tập, bài tập lớp mình, việc được giao. Phụ huynh: chỉ thấy con.
- Khách (anon): không đọc bảng nào; chỉ gọi `submit_registration`, `registration_status`.

---

## 4. Chạy & kiểm thử

```bash
# chạy thử tại máy (cần một máy chủ tĩnh vì có fetch/module)
python -m http.server 8765        # rồi mở http://localhost:8765/
# xem thử cổng theo vai trò (dữ liệu giả)
http://localhost:8765/tools/portal-test.html?role=homeroom

node tools/validate.js            # kiểm tra ngân hàng câu hỏi
node tools/make-seed.js           # sinh lại supabase/seed.sql sau khi sửa bank-*.js
# kiểm thử CSDL: cần @electric-sql/pglite trong một thư mục có node_modules
node tools/test-schema.mjs <đường-dẫn-thư-mục-dự-án>
```

Trên Windows có `chay-app.bat` để mở nhanh bản ngoại tuyến.

---

## 5. Lưu ý kỹ thuật (đã từng gặp lỗi)

- KaTeX `\dfrac` làm hỏng OMML → thay `\frac` trước khi chuyển. Regex `<m:t` phải là `<m:t(?:\s[^>]*)?>` (tránh khớp `<m:type`).
- Hộp thoại `<dialog>`: lưu bằng sự kiện `submit` của form, không dựa vào sự kiện `close`. Không dùng `prompt()`.
- Dự án Supabase mới không tự cấp quyền bảng cho `authenticated` → schema có `grant ... to authenticated; revoke ... from anon`.
- Chính sách đọc `students` của GV dùng `teaches_class(class_id)` (theo cột), không tra lại theo id – nếu không, `insert ... returning` của GVCN bị RLS chặn.
- Tài khoản HS: `S.students` được sắp để bản ghi của chính HS đứng đầu (cán sự thấy cả lớp).
- Bump `?v=` trong `index.html` khi sửa JS/CSS ở chế độ ngoại tuyến; bản trực tuyến tự gắn phiên bản khi build.
- Đáp án ngân hàng Lí/Hóa/Anh do AI soạn và tự giải lại, **chưa có giáo viên duyệt** – nên rà trước khi dùng thi thật.

---

## 6. Bảo mật – bắt buộc

- Chỉ dùng khóa **publishable/anon** ở phía web. Tuyệt đối không đưa khóa `service_role`/`sb_secret_` vào code (build-online.js tự chặn).
- Không ghi mật khẩu người dùng vào code, tài liệu hay commit.
- Repo GitHub đang **công khai** theo lựa chọn của chủ dự án: không commit dữ liệu học sinh thật (danh sách lớp, ảnh phiếu…).
- Tệp danh sách lớp từ hệ thống của Sở có cột tài khoản/mật khẩu: app chỉ đọc họ tên, SBD, ngày sinh; không lưu các cột khác.

---

## 7. Hiện trạng & việc có thể làm tiếp

- Đang chạy: https://c3.louisapham.com (nhánh `gh-pages`), mã ở nhánh `main` của repo `xuan-truong`. Tài khoản quản trị đăng nhập bằng tên `admin`.
- Gợi ý tiếp theo: cho GV duyệt/sửa điểm thi đua do cán sự nhập; báo cáo tuần/tháng cho GVCN (xuất Excel nề nếp); thông báo cho phụ huynh khi con vắng/vi phạm; giáo viên bộ môn chọn lớp dạy ngay khi đăng ký; rà soát đáp án ngân hàng Lí/Hóa/Anh.
