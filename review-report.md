# Biên bản review

Phạm vi review: Commit `fc727dd` (so với `5338048`) — `server/index.js`, `src/RoomsView.jsx`, `src/styles.css`
Ngày review: 30/12/2026

| # | Phát hiện | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|
| 1 | `Number(trimmed)` + `Number.isInteger()` quá lỏng: lọt `1e1`, `0x8`, `0o10`, `0b1000`, `8.0`, `08` (A1, B1) | Trung bình | Probe `GET /api/rooms` trên DB tạm | đã xác nhận | Sửa bằng regex `/^[1-9]\d*$/` trong `src/capacity.js` |
| 2 | Thiếu `Number.isSafeInteger()` cho số cực lớn như `9007199254740993`, `1e308` (B1) | Trung bình | Probe `GET /api/rooms` trên DB tạm | đã xác nhận | Sửa bằng `Number.isSafeInteger(parsed)` trong `src/capacity.js` |
| 3 | Thiếu `Array.isArray(data)` có thể crash trắng màn hình khi HTTP 200 trả HTML/non-array (B2) | Trung bình | Kiểm tĩnh `src/RoomsView.jsx` và `src/main.jsx` | đã xác nhận | Sửa: kiểm tra `Array.isArray(data)` trước khi `setRooms(data)` |
| 4 | Nhánh `.catch()` không xóa `rooms` cũ (A2, B3) | Trung bình | Kiểm tĩnh `src/RoomsView.jsx:43-45` | đã xác nhận | Sửa: thêm `setRooms([])` trong `.catch()` |
| 5 | Thiếu test tự động cho `minCapacity` (A3, B4) | Trung bình | `git show --stat fc727dd`, `node --test` | đã xác nhận | Sửa: thêm `tests/capacity.test.js` và `tests/rooms.api.test.js` |
| 6 | Không xử lý duplicate query param `minCapacity` (B5) | Thấp | Probe `GET /api/rooms` trên DB tạm | đã xác nhận | Sửa: dùng `getAll('minCapacity')` và trả `400` nếu > 1 |
| 7 | Không dùng `AbortController` và re-fetch thừa khi thêm dấu cách (B6) | Thấp | Kiểm tĩnh `useEffect` trong `src/RoomsView.jsx` | đã xác nhận | Sửa: thêm `AbortController` và phụ thuộc `normalizedCapacity` |
| 8 | Thiếu `aria-invalid`, `aria-describedby`, `role="alert"`, `role="status"` (B7) | Thấp | Kiểm tĩnh JSX trong `src/RoomsView.jsx` | đã xác nhận | Sửa: bổ sung đầy đủ thuộc tính ARIA |
| 9 | `aria-label="Số người dự họp"` trùng với `<label>` bọc ngoài (A4, B7) | Thấp | Kiểm tĩnh `src/RoomsView.jsx:67-77` | đã xác nhận | Sửa: bỏ `aria-label` trùng |
| 10 | Render `<div className="card-grid"></div>` rỗng khi lỗi; trùng lặp validate và lệch câu lỗi BE/FE (B8) | Thấp | Kiểm tĩnh diff `fc727dd` | đã xác nhận | Sửa: return `null` khi `error` truthy và dùng chung `src/capacity.js` |
| 11 | CSS: focus ring mảnh, lệch padding `.capacity-filter` vs `.date-pill`, `.feedback` thiếu `margin-bottom` (B9) | Thấp | Kiểm tĩnh `src/styles.css` | đã xác nhận | Sửa: đồng bộ `min-height: 38px`, thêm `box-shadow` focus, `margin-bottom: 12px` |
| 12 | `minCapacity=0` chặn `400` hay hiện tất cả (A5) | Trung bình | Đối chiếu `docs/feature-request.md` | tùy bối cảnh | Giữ chặn `400` (số người dự họp thực tế ≥ 1); ghi chú xác nhận thêm với chị Linh nếu cần |
| 13 | `GET /api/rooms` không validate `date` (ghi chú B) | Ghi chú | Probe `?minCapacity=10&date=bad-date` trả `200` | đúng nhưng đã biết | Ngoài phạm vi commit `fc727dd`, không sửa để tránh mở rộng phạm vi |

Phân loại: đã xác nhận / đúng nhưng đã biết / tùy bối cảnh / chưa kiểm / sai.
