# Quy ước dự án Sổ chi tiêu cá nhân (expenses)

## Lệnh
- `npm test`: chạy bộ test hợp đồng trong `test/contract.test.js`.
- `node scripts/try.js list`: chạy thử lệnh `list` trên bản sao dữ liệu với hôm nay mặc định `2026-12-18`.
- `node scripts/try.js total 2026-12`: chạy thử lệnh `total` cho tháng `2026-12`.
- `node src/app.js <lệnh> [tham số]`: chạy trực tiếp ứng dụng CLI.

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, hàm `run(params)` trả về `{ code, lines, errors }`.
- `src/store.js`: cung cấp `readData(name)` và `writeData(name, data)` đọc/ghi JSON qua `APP_DATA` hoặc `data/`.
- `src/dates.js`: cung cấp `today()`, `isDate()`, `addDays()`, `daysBetween()`, `formatDate()`, `weekday()`.
- `data/categories.json`, `data/transactions.json`: dữ liệu mẫu của ứng dụng.
- `docs/contract.md`: hợp đồng 4 lệnh cố định (`add`, `list`, `total`, `delete`).
- `scripts/try.js`: chạy thử lệnh trên bản sao dữ liệu tạm.
- `test/contract.test.js`: bộ test hợp đồng gốc (18 ca).

## Quy ước code
- Dùng Node.js thuần (CommonJS, `require`/`module.exports`), không dùng thư viện ngoài.
- Mọi thao tác đọc/ghi dữ liệu JSON bắt buộc dùng `readData` và `writeData` trong `src/store.js`.
- Lấy ngày hiện tại bắt buộc qua `today()` trong `src/dates.js`.
- Giữ nguyên định dạng kết quả, câu báo lỗi (`console.error`), thứ tự kiểm lỗi và mã thoát theo `docs/contract.md`.
- Mã danh mục và mã khoản chi nhận vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu.

## Không được làm
- Không sửa hoặc xóa các tệp trong `data/`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`, `.gitignore`.
- Không tự ý cài thêm gói npm (`npm install`).
- Không tự ý chạy `git commit` khi chưa được người dùng xác nhận.
