# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Trong ex09/app Liệt kê hành vi của các đường API mà bộ test chưa canh. Kiểm lại một chỗ bằng cách làm hỏng và thấy test vẫn xanh. | Liệt kê 5 nhóm hành vi API chưa canh; thử vô hiệu hóa `scope === 'following'` trong `server/index.js` và thấy `npm test` vẫn xanh `9/9`, rồi khôi phục lại. | Kiểm tra danh sách hành vi đối chiếu với `server/index.js` và `tests/booking-basics.test.js`. |
| 2 | Thêm test cho ít nhất ba hành vi đó, trước khi tách. Chúng xanh ngay, nên làm hỏng từng chỗ để thấy đỏ. Commit. | Thêm 3 test vào `tests/booking-basics.test.js` (`GET /api/rooms?date=...`, `skipConflicts=true`, `scope=following`), chạy xanh `12/12`, làm hỏng từng chỗ thấy từng test đỏ tương ứng rồi khôi phục và commit. | Chạy `npm test` (`12/12` pass), kiểm tra commit `8035367`. |
| 3 | Giao tách tệp, rồi dừng. Chạy npm test, xem git status và git diff --stat -- tests (phải trống). | Tách `server/index.js` thành `server/http.js`, `server/rooms.js`, `server/bookings.js`, `server/index.js`; chạy `npm test` (`12/12` pass); `git diff --stat -- tests` trống. | Chạy `npm test` (`12/12` pass), kiểm tra `git status` và `git diff --stat -- tests` trống, chụp ảnh giao diện rồi commit (`afd928c`). |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi thêm test | `npm test` | `tests 9, pass 9, fail 0` | Không có | (trước `8035367`) |
| Sau khi thêm 3 test (xanh ngay) | `npm test` | `tests 12, pass 12, fail 0` | Không có | `8035367` |
| Làm hỏng từng chỗ (đỏ) | `npm test` | `tests 12, pass 11, fail 1` (ở mỗi lần làm hỏng) | `deepStrictEqual` (test 10), `409 !== 201` (test 11), `deepStrictEqual` (test 12) | (tạm thử, đã khôi phục) |
| Sau khi tách tệp | `npm test` | `tests 12, pass 12, fail 0` | Không có | `afd928c` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Trước khi thêm test: vô hiệu hóa `scope === 'following'` trong `server/index.js` | Xanh (`9/9`) — chứng minh bộ test cũ chưa canh | Thêm test cho 3 hành vi còn thiếu vào `tests/booking-basics.test.js`. |
| Sau khi thêm test (chỗ 1): bỏ `AND status = 'booked'` ở `slotStmt` (`GET /api/rooms?date=...`) | Đỏ (test 10 fail vì lọt lịch đã hủy vào `bookedSlots`) | Khôi phục `AND status = 'booked'`. |
| Sau khi thêm test (chỗ 2): bỏ `&& !skipConflicts` ở `POST /api/bookings` | Đỏ (test 11 fail vì trả `409` thay vì `201`) | Khôi phục `&& !skipConflicts`. |
| Sau khi thêm test (chỗ 3): vô hiệu hóa `if (scope === 'following' && existing.seriesId)` | Đỏ (test 12 fail vì buổi `2099-10-15` vẫn là `booked`) | Khôi phục nhánh `scope === 'following'`. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không phát hiện chỗ lệch hành vi API sau khi tách tệp; `tests/` không bị chỉnh sửa.
- Phát hiện bằng cách nào: Chạy `npm test` (`12/12` pass), kiểm tra `git status` và `git diff --stat -- tests` (trống).
- Đã xử lý và kiểm lại ra sao: Giữ nguyên cấu trúc module đã tách (`http.js`, `rooms.js`, `bookings.js`, `index.js`) và commit `afd928c`.

## 5. Giải thích bằng lời của mình

- Test nào canh quy tắc, nó gửi gì và mong gì?
  - Test 10 (`GET /api/rooms?date=2099-08-10`): đặt 2 lịch `booked` và 1 lịch sau đó hủy (`cancelled`), gọi `GET /api/rooms?date=2099-08-10`, mong `bookedSlots` của phòng 1 chỉ chứa 2 lịch `booked` theo thứ tự giờ tăng dần.
  - Test 11 (`skipConflicts=true`): đặt trước 1 lịch chặn ngày `2099-09-08`, rồi đặt chuỗi lặp 3 tuần từ `2099-09-01` với `skipConflicts: true`, mong trả `201`, `createdCount: 2`, `dates: ['2099-09-01', '2099-09-15']`.
  - Test 12 (`scope=following`): đặt chuỗi lặp 3 tuần (`2099-10-01`, `08`, `15`), hủy buổi thứ 2 (`2099-10-08`) với `{scope: 'following'}`, mong buổi 1 giữ `booked`, buổi 2 và 3 chuyển `cancelled`.
- Bộ test còn chưa canh điều gì?
  - Chưa canh lọc `GET /api/bookings?owner=...`, `GET /api/health`, các trường hợp thiếu trường/sai định dạng `400` khác của `POST /api/bookings`, `weeks` ngoài `2..12`, trùng toàn bộ tuần lặp, hủy bằng method `POST`, và route `/api/...` lạ trả `404`.
