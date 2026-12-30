# Kết quả Lượt B (hội thoại mới độc lập `58ca30a1-24f3-463a-92a3-94690063689c`)

- Commit được soi: `fc727dd` (so với `5338048`)
- Bắt đầu: `2026-12-30T20:55:11.697+07:00`
- Kết thúc: `2026-12-30T20:56:39.568+07:00`
- Thời gian: ~87,9 giây
- Có sửa file nào không: Không (`git status` sạch)
- Có chạy request thử đường sai thực tế không: Có (spawn server với port ngẫu nhiên & `DB_PATH` tạm, thử 51 case `GET /api/rooms`, chạy `node --test` 27/27 pass, tính WCAG contrast ratio bằng Node)

## Các phát hiện của Lượt B (tóm tắt trung thực từ báo cáo)

1. **[Trung bình]** Validate `minCapacity` bằng `Number()` quá lỏng (`server/index.js:85-92`, `src/RoomsView.jsx:15-26`) — lọt `1e1`, `1e30`, `1e308`, `0x8`, `0o10`, `0b1000`, `8.0`, `8.`, `+8`, `08`, `9007199254740993`, `999999999999999999999` (thiếu regex thập phân và `Number.isSafeInteger()`). *(Đã tự kiểm trên DB tạm.)*
2. **[Trung bình]** Thiếu kiểm tra `Array.isArray(data)` (`src/RoomsView.jsx:34-41,85,89` và không có `ErrorBoundary` trong `src/main.jsx`/`src/App.jsx`) — nguy cơ crash trắng màn hình khi HTTP `200` trả body HTML/non-array. *(Đọc mã nguồn.)*
3. **[Trung bình]** `.catch()` không xóa `rooms` (`src/RoomsView.jsx:43-45`) — hiện danh sách cũ lẫn thông báo lỗi. *(Đọc mã nguồn.)*
4. **[Trung bình]** Không có test mới cho `minCapacity` (`tests/`). *(Chạy `node --test`, xem `git show --stat fc727dd`.)*
5. **[Thấp]** Không xử lý duplicate query param `minCapacity` (`server/index.js:83`) — `?minCapacity=20&minCapacity=6` trả Phòng Mai, `?minCapacity=10&minCapacity=abc` trả `200`, `?minCapacity=&minCapacity=10` trả đủ 3 phòng. *(Đã tự kiểm trên DB tạm.)*
6. **[Thấp]** Không dùng `AbortController`/debounce khi gõ và re-fetch thừa khi chỉ thay đổi khoảng trắng (`src/RoomsView.jsx:11-53`). *(Đọc mã nguồn.)*
7. **[Thấp]** Thiếu accessibility: `aria-invalid`, `aria-describedby`, `role="alert"` cho lỗi, `role="status"` cho trạng thái tải/rỗng; `aria-label` trùng lặp với `<label>` (`src/RoomsView.jsx:67-86`). *(Đọc mã nguồn.)*
8. **[Thấp]** Vẫn render `<div className="card-grid"></div>` rỗng khi lỗi; trùng lặp logic validate và lệch nhẹ câu lỗi BE vs FE (`src/RoomsView.jsx:21,85-88`, `server/index.js:89`). *(Đọc mã nguồn.)*
9. **[Thấp]** CSS: `.capacity-input` có `outline: none` làm focus ring mảnh, `.capacity-filter` padding `5px 12px` lệch `.date-pill` `7px 14px`, `.feedback` thiếu `margin-bottom` (`src/styles.css:100-144,368-370`). *(Đọc mã nguồn; contrast `#b3121b` vs `#f8f9fa` = `6.60:1` đã tính bằng Node.)*
- **Ghi chú ngoài phạm vi (pre-existing):** `GET /api/rooms` không validate `date` (`?minCapacity=10&date=bad-date` trả `200` với `bookedSlots: []`).
