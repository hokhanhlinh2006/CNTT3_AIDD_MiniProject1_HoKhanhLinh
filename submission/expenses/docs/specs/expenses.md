# Đặc tả ứng dụng Sổ chi tiêu cá nhân (expenses)

Người duyệt: Hồ Khánh Linh · Trạng thái: đã duyệt

## Tổng quan
Ứng dụng dòng lệnh (CLI) bằng Node.js thuần (CommonJS) giúp Minh ghi chép, liệt kê, tổng hợp, xóa các khoản chi tiêu cá nhân lưu trong tệp JSON và tính số tiền còn được tiêu mỗi ngày từ hôm nay đến hết tháng hiện tại.

## Mục tiêu
- Triển khai đầy đủ 4 lệnh cố định (`add`, `list`, `total`, `delete`) đúng 100% theo `docs/contract.md`.
- Bổ sung lệnh mở rộng `budget` giúp người dùng biết mỗi ngày từ hôm nay đến hết tháng còn được tiêu bao nhiêu (cho cả tháng hoặc một danh mục cụ thể).

## User story
Là Minh (người dùng sổ chi tiêu cá nhân), mình muốn ghi lại khoản chi, xem thống kê theo tháng và tra cứu số tiền còn được tiêu mỗi ngày đến hết tháng, để kiểm soát chi tiêu và tránh vượt hạn mức từng danh mục cũng như cả tháng.

## Phạm vi chức năng
- Quản lý giao dịch chi tiêu qua 4 lệnh hợp đồng: `add`, `list`, `total`, `delete`.
- Tra cứu ngân sách còn lại mỗi ngày đến hết tháng qua lệnh `budget [mã danh mục]`.
- Đọc/ghi dữ liệu JSON qua `readData` / `writeData` (`src/store.js`) và lấy ngày hiện tại qua `today()` (`src/dates.js`).

## Ngoài phạm vi
- Không xây dựng giao diện web, biểu đồ hoặc chức năng xuất Excel/CSV.
- Không có lệnh CLI để thêm, sửa, xóa danh mục hoặc thay đổi hạn mức trong `data/categories.json`.
- Không hỗ trợ nhập ngân sách tùy ý từ dòng lệnh hoặc tính ngân sách cho tháng đã qua/tương lai.

## Các lệnh CLI
1. `node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]` — ghi một khoản chi.
2. `node src/app.js list [YYYY-MM]` — liệt kê các khoản chi của một tháng.
3. `node src/app.js total [YYYY-MM]` — tổng chi theo danh mục so với hạn mức.
4. `node src/app.js delete <mã khoản chi>` — xóa một khoản chi của tháng chứa hôm nay.
5. `node src/app.js budget [mã danh mục]` — xem số tiền còn được tiêu mỗi ngày từ hôm nay đến hết tháng hiện tại.

## Quy tắc nghiệp vụ
1. Giữ nguyên 100% hành vi, định dạng đầu ra, câu lỗi, thứ tự kiểm lỗi và mã thoát của 4 lệnh `add`, `list`, `total`, `delete` theo `docs/contract.md`.
2. Không sửa các tệp bị cấm (`data/`, `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json`, `.gitignore`).
3. Lệnh `budget` luôn tính cho tháng chứa `today()` (`YYYY-MM`) lấy từ `src/dates.js`, chỉ tính các giao dịch có trường `date` thuộc tháng hiện tại.
4. Số ngày trong tháng được tính theo lịch Gregorian và giờ UTC (ví dụ tháng 12/2026 có 31 ngày; tháng 2 năm nhuận có 29 ngày, năm thường có 28 ngày). Số ngày còn lại = `số_ngày_trong_tháng - ngày_hôm_nay + 1` (tính cả ngày hôm nay; ngày cuối tháng còn `1 ngày`).
5. Đã chi của từng danh mục = tổng `amount` của các giao dịch thuộc tháng hiện tại và có mã danh mục khớp với danh mục đó (so sánh không phân biệt hoa thường). Nếu không có giao dịch nào thì `đã chi = 0`.
6. Tổng hạn mức cả tháng = tổng trường `limit` của tất cả danh mục trong `categories.json`.
7. Tổng đã chi cả tháng = tổng `amount` của tất cả giao dịch thuộc tháng hiện tại, không phân biệt danh mục còn hay đã vượt hạn mức.
8. Tổng còn lại cả tháng = `tổng hạn mức - tổng đã chi`. Mức chi mỗi ngày của tổng ngân sách tính độc lập từ `tổng còn lại` chia cho `số ngày còn lại`, không cộng mức/ngày của từng danh mục.
9. Danh mục chưa có giao dịch nào trong tháng vẫn phải xuất hiện trong kết quả `budget` nếu tồn tại trong `categories.json`, với `đã chi = 0`.
10. Làm tròn mức chi mỗi ngày xuống tới hàng nghìn: `Math.floor((còn_lại / số_ngày_còn_lại) / 1000) * 1000`. Nếu `còn_lại >= 0` và chia ra nhỏ hơn `1.000 đ` thì mức/ngày là `0 đ/ngày`.
11. Nếu `còn_lại < 0` (đã chi vượt hạn mức): hiển thị thẳng số tiền đã vượt (`Đã vượt <số tiền>` với `<số tiền>` có hậu tố ` đ`, ví dụ `Đã vượt 10.000 đ`), mã thoát vẫn là `0`.
12. Kiểm thử ngày cố định cho lệnh `budget`: khi kiểm thử phải cố định ngày hiện tại thông qua biến môi trường `TODAY` (mặc định `TODAY=2026-12-18` khi chạy `node scripts/try.js`) để bảo đảm kết quả tái lập, không phụ thuộc ngày hệ thống thực tế và không sửa các tệp bị cấm.

## Định dạng đầu vào
- Mã danh mục và mã khoản chi truyền vào được bỏ khoảng trắng hai đầu và so sánh không phân biệt hoa thường.
- Tiền hiển thị là số nguyên đồng, mọi số tiền trong đầu ra (còn lại, mức/ngày, số tiền vượt hạn mức) đều dùng dấu chấm `.` phân cách hàng nghìn và có hậu tố ` đ` (ví dụ `1.170.000 đ`, `10.000 đ`, `0 đ`).

## Định dạng đầu ra
- `budget` (không truyền mã danh mục, ví dụ `TODAY=2026-12-18`, còn 14 ngày):
  - Dòng 1: `Ngân sách tháng <MM/YYYY> (còn <N> ngày):`
  - Các dòng tiếp theo theo thứ tự `categories.json`:
    - Còn hạn mức: `<Tên danh mục>: còn <số tiền> (<mức/ngày>/ngày)` (ví dụ `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)`)
    - Đã vượt: `<Tên danh mục>: Đã vượt <số tiền>` (ví dụ `Đi lại: Đã vượt 10.000 đ`)
  - Dòng cuối:
    - Còn hạn mức: `Tổng cả tháng: còn <số tiền> (<mức/ngày>/ngày)` (ví dụ `Tổng cả tháng: còn 1.390.000 đ (99.000 đ/ngày)`)
    - Đã vượt: `Tổng cả tháng: Đã vượt <số tiền>`
- `budget <mã danh mục>`:
  - Còn hạn mức: `<Tên danh mục> (tháng <MM/YYYY>, còn <N> ngày): còn <số tiền> (<mức/ngày>/ngày)` (ví dụ `Ăn uống (tháng 12/2026, còn 14 ngày): còn 1.170.000 đ (83.000 đ/ngày)`)
  - Đã vượt: `<Tên danh mục> (tháng <MM/YYYY>, còn <N> ngày): Đã vượt <số tiền>` (ví dụ `Đi lại (tháng 12/2026, còn 14 ngày): Đã vượt 10.000 đ`)

## Quy tắc xử lý lỗi
- Lỗi của 4 lệnh hợp đồng tuân thủ đúng bảng thứ tự lỗi trong `docs/contract.md`.
- Lỗi của lệnh `budget` (in một dòng qua `console.error`, không in qua `console.log`, mã thoát `1`, dữ liệu không đổi):
  1. Thừa tham số (`params.length > 2`): `Cách dùng: node src/app.js budget [mã danh mục]`
  2. Mã danh mục không tồn tại: `Không có danh mục <mã người dùng gõ đã bỏ khoảng trắng hai đầu>`
- Không gõ lệnh hoặc lệnh không hợp lệ: in khối `Cách dùng:` (có thêm dòng `budget`) qua `console.error`, mã thoát `1`.

## Trường hợp biên
- Ngày cuối tháng (ví dụ `2026-12-31`): số ngày còn lại là `1`, mức/ngày bằng phần còn lại làm tròn xuống hàng nghìn.
- Tháng 2 năm thường (28 ngày), năm nhuận (29 ngày, ví dụ `2028-02`), tháng 30 và 31 ngày: tính đúng số ngày trong tháng theo lịch UTC.
- Tháng hiện tại chưa có giao dịch nào: mọi danh mục có `đã chi = 0 đ`, `còn lại = limit`.
- Hạn mức `limit = 0`: nếu `đã chi = 0` thì `còn 0 đ (0 đ/ngày)`; nếu `đã chi > 0` thì `Đã vượt <đã chi> đ`.
- Mã danh mục nhập chữ hoa/thường lẫn lộn (ví dụ `DI-LAI`): tra cứu bình thường; nếu không tồn tại thì câu lỗi giữ nguyên chữ người dùng gõ (đã trim).
- Dữ liệu gốc `data/` không bao giờ bị thay đổi khi chạy thử hoặc khi lệnh báo lỗi.

## Tiêu chí chấp nhận
1. `node scripts/try.js list 2026-12` → `GD004 | 01/12 | Ăn uống | 35.000 đ | Bún chả`, `GD016 | 18/12 | Ăn uống | 25.000 đ | Bánh mì`, `Tổng: 1.510.000 đ (13 khoản)` → mã thoát 0.
2. `node scripts/try.js list 2027-01` → `Tháng 01/2027 chưa có khoản chi nào` → mã thoát 0.
3. `node scripts/try.js list 2026-13` → `Tháng không hợp lệ: 2026-13` → mã thoát 1.
4. `node scripts/try.js total 2026-12` → `Ăn uống: 330.000 / 1.500.000 đ (22%)`, `Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức`, `Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức`, `Tổng: 1.510.000 đ` → mã thoát 0.
5. `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa` → `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ` → mã thoát 0.
6. `node scripts/try.js add 2026-02-30 35000 an-uong` → `Ngày không hợp lệ: 2026-02-30` → mã thoát 1.
7. `node scripts/try.js add 2026-12-19 35000 an-uong` → `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026` → mã thoát 1.
8. `node scripts/try.js add 2026-12-18 35k an-uong` → `Số tiền không hợp lệ: 35k` → mã thoát 1.
9. `node scripts/try.js add 2026-12-18 35000 an-vat` → `Không có danh mục an-vat` → mã thoát 1.
10. `node scripts/try.js delete GD016` → `Đã xóa GD016` → mã thoát 0.
11. `node scripts/try.js delete GD002` → `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt` → mã thoát 1.
12. `node scripts/try.js delete GD999` → `Không có khoản chi GD999` → mã thoát 1.
13. `node scripts/try.js budget` → `Ngân sách tháng 12/2026 (còn 14 ngày):`, `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)`, `Đi lại: Đã vượt 10.000 đ`, `Học tập: còn 150.000 đ (10.000 đ/ngày)`, `Giải trí: Đã vượt 30.000 đ`, `Khác: còn 110.000 đ (7.000 đ/ngày)`, `Tổng cả tháng: còn 1.390.000 đ (99.000 đ/ngày)` → mã thoát 0.
14. `node scripts/try.js budget an-uong` → `Ăn uống (tháng 12/2026, còn 14 ngày): còn 1.170.000 đ (83.000 đ/ngày)` → mã thoát 0.
15. `node scripts/try.js budget DI-LAI` → `Đi lại (tháng 12/2026, còn 14 ngày): Đã vượt 10.000 đ` → mã thoát 0.
16. `node scripts/try.js budget an-vat` → `Không có danh mục an-vat` → mã thoát 1.
17. `node scripts/try.js budget an-uong thua` → `Cách dùng: node src/app.js budget [mã danh mục]` → mã thoát 1.
18. Ngày cuối tháng (`TODAY=2026-12-31 node scripts/try.js budget an-uong`) → `Ăn uống (tháng 12/2026, còn 1 ngày): còn 1.170.000 đ (1.170.000 đ/ngày)` → mã thoát 0.
19. Tháng 2 năm thường (`TODAY=2027-02-01 node scripts/try.js budget an-uong`, tháng chưa có giao dịch, 28 ngày) → `Ăn uống (tháng 02/2027, còn 28 ngày): còn 1.500.000 đ (53.000 đ/ngày)` → mã thoát 0.
20. Tháng 2 năm nhuận (`TODAY=2028-02-01 node scripts/try.js budget an-uong`, tháng chưa có giao dịch, 29 ngày) → `Ăn uống (tháng 02/2028, còn 29 ngày): còn 1.500.000 đ (51.000 đ/ngày)` → mã thoát 0.
21. Số tiền còn lại dưới `1.000 đ` hoặc chia ra dưới `1.000 đ/ngày` (ví dụ sau khi thêm khoản chi `1.169.500 đ` vào `an-uong` ngày `2026-12-18`, còn `500 đ` cho 14 ngày) → `Ăn uống (tháng 12/2026, còn 14 ngày): còn 500 đ (0 đ/ngày)` → mã thoát 0.
22. Danh mục có hạn mức `limit = 0` (trong bộ dữ liệu kiểm thử riêng qua `APP_DATA`): nếu chưa chi thì `còn 0 đ (0 đ/ngày)`, nếu đã chi `25.000 đ` thì `Đã vượt 25.000 đ` → mã thoát 0.
23. Tổng ngân sách cả tháng vượt hạn mức (ví dụ sau khi thêm khoản chi `1.500.000 đ` vào `an-uong` ngày `2026-12-18`, tổng chi `3.010.000 đ > 2.900.000 đ`) → `Tổng cả tháng: Đã vượt 110.000 đ` → mã thoát 0.
24. Toàn vẹn dữ liệu gốc: sau khi chạy thử `add`, `delete` và các trường hợp lỗi bằng `scripts/try.js`, chạy `git diff -- data/` không in gì (`data/categories.json` và `data/transactions.json` giữ nguyên hoàn toàn).
