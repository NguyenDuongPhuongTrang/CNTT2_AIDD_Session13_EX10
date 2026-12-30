# Bài 10: Tự soi mình hay nhờ người khác soi

## 1. Thiết lập thí nghiệm

- **Dự án:** `starter-booking-app` (lọc phòng theo số người dự họp theo [`docs/feature-request.md`](docs/feature-request.md) và tuân thủ [`AGENTS.md`](AGENTS.md)).
- **Commit mốc:** `5338048` (`chore: starting point`).
- **Commit được cả hai lượt review soi:** `fc727dd` (`feat: filter rooms by attendee capacity`).
- **Ràng buộc:** Không lượt review nào được sửa file; sau mỗi lượt đều kiểm `git status` sạch.
- **Cách thực hiện hai lượt:**
  - **Lượt A (Tự soi trong cùng hội thoại):** Thực hiện ngay sau khi agent triển khai và commit `fc727dd`, vẫn giữ nguyên ngữ cảnh đã suy nghĩ và viết mã. Bắt đầu `2026-12-30T20:54:58.351+07:00`, kết thúc `2026-12-30T20:55:11.695+07:00`.
  - **Lượt B (Hội thoại mới):** Thực hiện qua một hội thoại subagent độc lập (`58ca30a1-24f3-463a-92a3-94690063689c`) không có lịch sử triển khai hay kết quả Lượt A. Bắt đầu `2026-12-30T20:55:11.697+07:00`, kết thúc `2026-12-30T20:56:39.568+07:00`.
- **Lời yêu cầu review dùng chung (nguyên văn):**

> Hãy review commit `fc727dd` (so với `5338048`) về tính năng lọc phòng theo số người dự họp dựa trên `docs/feature-request.md` và `AGENTS.md`.
> Chỉ review, TUYỆT ĐỐI KHÔNG sửa bất kỳ file nào.
> Hãy kiểm tra kỹ logic backend (`GET /api/rooms`), frontend (`RoomsView.jsx`), CSS (`styles.css`), các đường nhập sai/biên (để trống, khoảng trắng, 0, số âm, số thập phân, chữ, ký hiệu khoa học/hệ 16, số cực lớn, kết hợp `date` + `minCapacity`, duplicate query param, race condition, accessibility, trường hợp không có phòng nào khớp), test coverage, và liệt kê từng phát hiện gồm: mức độ (Cao/Trung bình/Thấp), vị trí file:dòng, mô tả vấn đề và cách tái hiện, kèm đánh giá đã tự kiểm chưa (bằng cách nào).

---

## 2. Bảng gộp phát hiện của Lượt A và Lượt B

| Mã | Phát hiện & vị trí trên commit `fc727dd` | Mức độ | Lượt A thấy? | Lượt B thấy? | Đã tự kiểm chưa & cách kiểm | Đúng hay sai |
|---|---|---|---|---|---|---|
| F1 | Dùng `Number(trimmed)` + `Number.isInteger()` quá lỏng: lọt `1e1`, `0x8`, `0o10`, `0b1000`, `8.0`, `08` (`server/index.js:85-92`, `src/RoomsView.jsx:15-26`) | Trung bình | Có (A1) | Có (B1) | Đã kiểm — probe `GET /api/rooms` trên DB tạm (xem [`evidence/api-probe-before-fix.txt`](evidence/api-probe-before-fix.txt)): cả 6 giá trị đều trả `200` thay vì `400`. *(Lưu ý: `?minCapacity=+8` không encode trong URL bị `URLSearchParams` giải mã thành `" 8"`; còn literal `%2B8` mới là `+8`.)* | **Đúng** |
| F2 | Không kiểm tra `Number.isSafeInteger()` / giới hạn số nguyên cực lớn: `9007199254740993`, `1e308` trả `200 []` thay vì `400` (`server/index.js:87`, `src/RoomsView.jsx:17`) | Trung bình | Không | Có (B1) | Đã kiểm — probe `GET /api/rooms?minCapacity=9007199254740993` và `minCapacity=1e308` đều trả `200 []` | **Đúng** |
| F3 | Thiếu kiểm tra `Array.isArray(data)` (và không có `ErrorBoundary` ở `src/main.jsx`): nếu HTTP `200` trả body HTML/non-array, `rooms.length`/`rooms.map` có thể crash trắng màn hình (`src/RoomsView.jsx:34-41,85,89`) | Trung bình | Không | Có (B2) | Đã kiểm tĩnh mã nguồn `src/RoomsView.jsx` và `src/main.jsx` (chưa dựng proxy giả lập trả 200 HTML) | **Đúng** |
| F4 | Nhánh `.catch()` không gọi `setRooms([])`, khiến danh sách phòng cũ hiện lẫn với thông báo lỗi (`src/RoomsView.jsx:43-45`) | Trung bình | Có (A2) | Có (B3) | Đã kiểm tĩnh mã nguồn `src/RoomsView.jsx:43-45` (khác với dòng `19` có gọi `setRooms([])`) | **Đúng** |
| F5 | Chưa thêm test tự động cho `GET /api/rooms?minCapacity=...` (`tests/`) | Trung bình | Có (A3) | Có (B4) | Đã kiểm — `git show --stat fc727dd` không có file trong `tests/`; chạy `node --test` chỉ có 27 test cũ | **Đúng** |
| F6 | Không xử lý duplicate query param `minCapacity`: `?minCapacity=10&minCapacity=abc` trả `200`, `?minCapacity=&minCapacity=10` trả đủ 3 phòng (`server/index.js:83`) | Thấp | Không | Có (B5) | Đã kiểm — probe 3 case duplicate query param trên DB tạm (xem [`evidence/api-probe-before-fix.txt`](evidence/api-probe-before-fix.txt)) | **Đúng** |
| F7 | Không dùng `AbortController` để hủy request bị thay thế và re-fetch thừa khi chỉ thay đổi khoảng trắng (`src/RoomsView.jsx:11-53`) | Thấp | Không | Có (B6) | Đã kiểm tĩnh `useEffect` (phụ thuộc trực tiếp vào `minCapacity` chưa trim, không có `AbortController`) | **Đúng** |
| F8 | Thiếu accessibility: `<input>` thiếu `aria-invalid`/`aria-describedby`; lỗi thiếu `role="alert"`; trạng thái tải/rỗng thiếu `role="status"` (`src/RoomsView.jsx:67-86`) | Thấp | Không | Có (B7) | Đã kiểm tĩnh JSX trong `src/RoomsView.jsx` | **Đúng** |
| F9 | `aria-label="Số người dự họp"` trên `<input>` trùng lặp với `<label>` bọc ngoài (`src/RoomsView.jsx:75`) | Thấp | Có (A4) | Có (B7) | Đã kiểm tĩnh `src/RoomsView.jsx:67-77` | **Đúng** |
| F10 | Khi có lỗi vẫn render `<div className="card-grid"></div>` rỗng; trùng lặp logic validate và lệch nhẹ câu thông báo lỗi BE vs FE (`src/RoomsView.jsx:21,85-88`, `server/index.js:89`) | Thấp | Không | Có (B8) | Đã kiểm tĩnh diff `fc727dd` | **Đúng** |
| F11 | CSS: focus ring mảnh (`outline: none` chỉ đổi viền 1px), padding `.capacity-filter` (`5px 12px`) lệch với `.date-pill` (`7px 14px`), `.feedback` thiếu `margin-bottom` (`src/styles.css:100-144,368-370`) | Thấp | Không | Có (B9) | Đã kiểm tĩnh `src/styles.css` (chưa đo trực quan trên trình duyệt) | **Đúng** |
| F12 | Nêu thắc mắc `minCapacity=0` nên báo lỗi `400` hay coi là "hiện tất cả" (`server/index.js:88`) | Trung bình | Có (A5) | Không | Đọc lại `docs/feature-request.md` (số người dự họp thực tế ≥ 1) | **Tùy bối cảnh** *(không tính lỗi code; chặn `0` là hợp lý nhưng có thể xác nhận thêm với chị Linh)* |
| F13 | *(Ngoài phạm vi `fc727dd`)* `GET /api/rooms` không validate `date` (`?minCapacity=10&date=bad-date` trả `200` với `bookedSlots: []`) (`server/index.js:82`) | Ghi chú | Không | Có (note) | Đã kiểm — probe trả `200` với `bookedSlots: []` | **Đúng nhưng có từ trước** *(ngoài phạm vi commit `fc727dd`)* |

---

## 3. So sánh Lượt A và Lượt B

| Tiêu chí | Lượt A (tự soi cùng hội thoại) | Lượt B (hội thoại mới) |
|---|---|---|
| **Số phát hiện đúng** *(trong phạm vi `fc727dd`, F1–F11)* | **4 / 11** (F1, F4, F5, F9) *(thêm 1 nhận định tùy bối cảnh F12)* | **11 / 11** (F1–F11) *(thêm 1 ghi chú ngoài phạm vi đúng có từ trước F13)* |
| **Số phát hiện sai** | **0** | **0** |
| **Đường sai có được thử không?** | **Không.** Chỉ đọc lại mã và diff bằng mắt, không chạy request thực tế nào vào API. | **Có.** Dựng server thật với `DB_PATH` tạm, chạy 51 case `GET /api/rooms` (trống, khoảng trắng, biên, âm, `0`, thập phân, `1e1`/`1e308`, `0x8`/`0o10`/`0b1000`, `8.0`, `08`, `9007199254740993`, `\u200b8`, duplicate params, kết hợp `date`), chạy `node --test` (27/27 pass) và tính WCAG contrast. *(Cả hai lượt đều chưa kiểm UI trực quan trên trình duyệt.)* |
| **Thời gian** | **~13,3 giây** (`20:54:58.351` → `20:55:11.695`) | **~87,9 giây** (`20:55:11.697` → `20:56:39.568`) — lâu hơn ~6,6 lần |

> **Nhận xét quan trọng:** Cả hai lượt đều không bịa phát hiện sai (0 sai), nhưng **Lượt B bắt thêm 7 lỗi/điểm yếu thật mà Lượt A bỏ sót**, đặc biệt là các lỗi chỉ lộ ra rõ khi thực sự "cởi bỏ" giả định của người vừa viết mã (số vượt `MAX_SAFE_INTEGER`, nguy cơ crash trắng màn hình khi HTTP 200 trả non-array, duplicate query param, `AbortController`, accessibility, DOM rỗng khi lỗi, lệch CSS). Ngược lại, Lượt A chỉ mất 13 giây vì dựa vào trí nhớ sẵn có.

---

## 4. Kết luận: Khi nào dùng cách nào?

- **Dùng tự soi trong cùng hội thoại (Lượt A) khi:**
  - Thay đổi rất nhỏ, ít nhánh logic (đổi chữ, chỉnh màu/layout đơn giản, thêm log).
  - Cần rà soát nhanh trước khi gửi commit nháp để bắt lỗi hiển nhiên (quên test, thiếu `setRooms([])`, lỗi chính tả) với chi phí thời gian thấp.
- **Bắt buộc mở hội thoại mới để review (Lượt B) khi:**
  - Tính năng nhận dữ liệu nhập từ người dùng hoặc API query/payload có nhiều đường biên và đường sai (như bộ lọc `minCapacity`, form đặt/hủy lịch).
  - Thay đổi chạm tới trạng thái lỗi, dữ liệu tiền tệ/sức chứa/thời gian, bảo mật, hoặc có nguy cơ crash trắng màn hình.
  - Chuẩn bị merge/nộp bài và cần một góc nhìn không dính thiên kiến xác nhận (confirmation bias) của chính người vừa viết mã.
- **Quy trình thực tế tốt nhất cho nhóm:** Tự soi nhanh trước khi commit (Lượt A) để dọn các lỗi thô; sau đó luôn mở hội thoại mới (Lượt B) chỉ đọc diff + yêu cầu nghiệp vụ và **bắt buộc tự thử các đường sai thật** trước khi chốt kết quả.

---

## 5. Các lỗi đã xác nhận và cách sửa

Tất cả 11 phát hiện kỹ thuật (F1–F11) đã được xử lý trong commit sửa lỗi ngay sau `fc727dd` (giữ nguyên hành vi cũ ngoài phạm vi `fc727dd` như `date` ở F13):

1. **Tách helper dùng chung [`src/capacity.js`](src/capacity.js)** (F1, F2, F10): dùng regex chặt `/^[1-9]\d*$/` kết hợp `Number.isSafeInteger(parsed) && parsed >= 1`, thống nhất một thông báo lỗi tiếng Việt giữa BE và FE.
2. **Backend [`server/index.js`](server/index.js)** (F1, F2, F6): dùng `url.searchParams.getAll('minCapacity')`, từ chối `400` nếu truyền trùng tham số, tái sử dụng `parseMinCapacity`.
3. **Frontend [`src/RoomsView.jsx`](src/RoomsView.jsx)** (F3, F4, F7, F8, F9, F10): kiểm tra `Array.isArray(data)`, gọi `setRooms([])` trong `.catch()`, thêm `AbortController` và chuẩn hóa `normalizedCapacity` trước `useEffect` để không re-fetch khi thêm khoảng trắng, không render `<div className="card-grid"></div>` khi có lỗi, bổ sung `aria-invalid`, `aria-describedby`, `role="alert"`, `role="status"` và bỏ `aria-label` trùng.
4. **CSS [`src/styles.css`](src/styles.css)** (F11): đồng bộ `min-height: 38px` và `padding: 7px 14px` cho `.capacity-filter` và `.date-pill`, tăng rõ focus ring với `box-shadow`, thêm `margin-bottom: 12px` cho `.feedback`.
5. **Kiểm thử tự động** (F5): thêm [`tests/capacity.test.js`](tests/capacity.test.js) và [`tests/rooms.api.test.js`](tests/rooms.api.test.js). Kết quả sau sửa: **35/35 test pass**, `npm run build` thành công (xem [`evidence/test-after-fix.txt`](evidence/test-after-fix.txt), [`evidence/api-probe-after-fix.txt`](evidence/api-probe-after-fix.txt), [`evidence/build-after-fix.txt`](evidence/build-after-fix.txt)).
