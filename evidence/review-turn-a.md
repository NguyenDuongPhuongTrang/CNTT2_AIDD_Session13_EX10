# Kết quả Lượt A (tự review ngay trong hội thoại triển khai)

- Commit được soi: `fc727dd` (so với `5338048`)
- Bắt đầu: `2026-12-30T20:54:58.351+07:00`
- Kết thúc: `2026-12-30T20:55:11.695+07:00`
- Thời gian: ~13,3 giây
- Có sửa file nào không: Không (`git status` sạch)
- Có chạy request thử đường sai thực tế không: Không (chỉ đọc code và `git show fc727dd`)

## Các phát hiện của Lượt A

1. **A1 [Trung bình]** — `server/index.js:87` & `src/RoomsView.jsx:17`: Dùng `Number(trimmed)` + `Number.isInteger(parsed)` cho phép chuỗi không thuần chữ số (`"1e2"`, `"0x10"`, `"8.0"`, `"+8"`, `"0b100"`, `"0o10"`) lọt qua kiểm tra số nguyên dương. *(Chưa chạy request thực tế trong Lượt A.)*
2. **A2 [Trung bình]** — `src/RoomsView.jsx:42`: Nhánh `.catch()` khi fetch lỗi chỉ gọi `setError(err.message)` mà không gọi `setRooms([])`, khiến danh sách phòng cũ vẫn hiện bên dưới thông báo lỗi. *(Đọc mã nguồn.)*
3. **A3 [Thấp]** — `tests/`: Commit `fc727dd` chưa thêm bài kiểm thử tự động nào cho `GET /api/rooms?minCapacity=...`. *(Xem `git show fc727dd`.)*
4. **A4 [Thấp]** — `src/RoomsView.jsx:75`: Dùng `aria-label="Số người dự họp"` trên `<input>` đã nằm trong `<label>` có text `"Số người dự họp:"` là dư thừa. *(Đọc mã nguồn.)*
5. **A5 [Trung bình — tùy bối cảnh]** — `server/index.js:88`: `minCapacity=0` hiện bị chặn lỗi `400`; cần xác nhận lại với chị Linh nếu muốn coi `0` là hiện tất cả (tuy chặn `0` hợp lý vì cuộc họp cần ≥ 1 người). *(Đọc `docs/feature-request.md`.)*
