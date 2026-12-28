# Bài 09 — Tổng hợp câu trả lời và bằng chứng kiểm tra

## 1. Các hành vi API mà bộ test ban đầu (9 test) chưa canh

1. **`GET /api/rooms` và `GET /api/rooms?date=YYYY-MM-DD`**: danh sách phòng và trường `bookedSlots` (chỉ gồm lịch `booked`, loại bỏ `cancelled`, sắp theo `start_time ASC`).
2. **`GET /api/bookings?owner=...`**: lọc lịch theo chủ sở hữu, join `roomName`, sắp theo `date ASC, start_time ASC, id ASC`.
3. **`POST /api/bookings`**: thiếu trường bắt buộc / sai định dạng `date` (`400`), đặt trùng giờ khác phòng hoặc trùng giờ lịch đã hủy (`201`), `weeks` ngoài khoảng nguyên `2..12` (`400`), trùng toàn bộ các tuần lặp (`409` không `partialConflict`), và **`skipConflicts: true`** khi trùng một phần (`201`, chỉ tạo tuần trống).
4. **`PATCH` / `POST /api/bookings/:id/cancel`**: **`scope: 'following'`** hủy từ buổi được chọn trở đi trong cùng `seriesId`, gọi bằng `POST`, hoặc không truyền body (mặc định `single`).
5. **`GET /api/health`** và route `/api/...` không tồn tại trả `404`.

## 2. Kết quả làm hỏng để kiểm chứng trước & sau khi thêm test

| Giai đoạn | Điểm làm hỏng trong `server/index.js` | Kết quả `npm test` | Ý nghĩa |
|---|---|---|---|
| Trước khi thêm test (9 test) | Vô hiệu hóa `if (scope === 'following' && existing.seriesId)` | **Xanh (`9/9`)** | Bộ test cũ chưa canh `scope=following`. |
| Sau khi thêm test 10 | Bỏ `AND status = 'booked'` trong `slotStmt` (`GET /api/rooms?date=...`) | **Đỏ (`11/12` pass, test 10 fail)** | Test mới bắt được lỗi lọt lịch đã hủy vào `bookedSlots`. |
| Sau khi thêm test 11 | Bỏ `&& !skipConflicts` trong `POST /api/bookings` | **Đỏ (`11/12` pass, test 11 fail)** | Test mới bắt được lỗi không bỏ qua tuần trùng khi `skipConflicts=true`. |
| Sau khi thêm test 12 | Vô hiệu hóa `if (scope === 'following' && existing.seriesId)` | **Đỏ (`11/12` pass, test 12 fail)** | Test mới bắt được lỗi không hủy các buổi sau trong chuỗi. |

## 3. Tách tệp và kiểm tra điểm dừng

- **Các tệp đã tách từ `server/index.js`** (commit `afd928c`):
  - `server/http.js`: `send`, `readJsonBody`, `serveFrontend`.
  - `server/rooms.js`: `listRooms(date)`.
  - `server/bookings.js`: `listBookings`, `createBooking`, `cancelBooking`.
  - `server/index.js`: định tuyến HTTP và khởi chạy server.
- **Kiểm tra sau tách tệp**:
  - `npm test`: **`12/12`** test đạt (`pass 12, fail 0`), lưu tại `evidence/test-output.txt`.
  - `git diff --stat -- tests`: **trống** (không có chỉnh sửa nào trong `tests/`).
  - Ảnh chụp màn hình giao diện lưu tại `evidence/`: `Đặt Phòng.png`, `Phòng Họp.png`, `Lịch của tôi.png`.
