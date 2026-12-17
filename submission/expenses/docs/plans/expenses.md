# Kế hoạch triển khai Sổ chi tiêu cá nhân (expenses)

**Spec:** `docs/specs/expenses.md`

### Task 1: Tiện ích định dạng tiền, ngày và chuẩn hóa dữ liệu
**Mục tiêu:** Xây dựng các hàm thuần túy dùng chung cho định dạng tiền tệ, tính số ngày trong tháng (UTC/Gregorian), số ngày còn lại từ `today()`, chuẩn hóa mã và kiểm tra định dạng `YYYY-MM`.

**Files:**
- Create: `src/format.js`

**Interfaces:**
- Consumes: `src/dates.js` (`today`)
- Produces: `formatMoney`, `daysInMonth`, `remainingDaysInMonth`, `normalizeCode`, `parseYearMonth`, `formatMonthYear`

**Các bước triển khai:**
1. Tạo `src/format.js` theo CommonJS (`require('./dates')`, `module.exports`).
2. Viết `formatMoney(n, withSuffix = true)`: định dạng số nguyên với dấu `.` phân cách hàng nghìn, thêm ` đ` nếu `withSuffix = true` (ví dụ `1.510.000 đ` hoặc `330.000`).
3. Viết `daysInMonth(year, month)`: dùng `new Date(Date.UTC(year, month, 0)).getUTCDate()` (hỗ trợ 28, 29 năm nhuận, 30, 31 ngày).
4. Viết `remainingDaysInMonth(dateStr)`: tách năm/tháng/ngày từ `dateStr` (`YYYY-MM-DD`), trả về `daysInMonth(y, m) - d + 1`.
5. Viết `normalizeCode(s)`: `String(s || '').trim().toLowerCase()`.
6. Viết `parseYearMonth(s)`: kiểm tra định dạng `YYYY-MM` với tháng `01..12`, trả về `{ year, month, ym }` hoặc `null`.
7. Viết `formatMonthYear(ym)`: chuyển `2026-12` thành `12/2026`.
8. Dừng để người dùng đọc diff.

**Tiêu chí hoàn thành:** `src/format.js` export đủ 6 hàm, không lỗi cú pháp, chạy kiểm thử bên dưới khớp kết quả.

Run: `node -e "const f = require('./src/format'); console.log(f.formatMoney(1510000), '|', f.formatMoney(330000, false), '|', f.daysInMonth(2028, 2), '|', f.daysInMonth(2027, 2), '|', f.remainingDaysInMonth('2026-12-18'), '|', f.remainingDaysInMonth('2026-12-31'))"`
Expected: `1.510.000 đ | 330.000 | 29 | 28 | 14 | 1`

### Task 2: Triển khai lệnh `list` và `total`
**Mục tiêu:** Triển khai lệnh `list [YYYY-MM]` và `total [YYYY-MM]` đúng 100% hợp đồng `docs/contract.md` (bao phủ Tiêu chí 1–4 trong SPEC).

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`formatMoney`, `normalizeCode`, `parseYearMonth`, `formatMonthYear`), `src/store.js` (`readData`), `src/dates.js` (`today`, `formatDate`)
- Produces: `handleList`, `handleTotal`, điều phối `list` và `total` trong `run(params)`

**Các bước triển khai:**
1. Trong `src/app.js`, import `readData`, `writeData` từ `./store`, `today`, `isDate`, `formatDate` từ `./dates`, và các hàm từ `./format`.
2. Viết `handleList(args)`: nếu không truyền tháng thì dùng `today().slice(0, 7)`; kiểm tra `parseYearMonth`, sai thì trả `{ code: 1, errors: ['Tháng không hợp lệ: ' + raw] }`.
3. Lọc giao dịch thuộc tháng, sắp xếp theo `date` tăng dần (cùng ngày theo `code` tăng dần), map ra `<code > | <dd/mm> | <categoryName> | <số tiền> | <note || '-'>` và dòng `Tổng: <tiền> (<n> khoản)`. Nếu rỗng: `Tháng <MM/YYYY> chưa có khoản chi nào`.
4. Viết `handleTotal(args)`: nếu không truyền tháng thì dùng `today().slice(0, 7)`; kiểm tra `parseYearMonth`; duyệt từng danh mục trong `categories.json` theo đúng thứ tự, tính tổng đã chi, phần trăm `Math.round((spent * 100) / limit)`, thêm ` vượt hạn mức` khi `spent > limit`, cuối cùng `Tổng: <tiền>`.
5. Cập nhật `run(params)` gọi `handleList` và `handleTotal`.
6. Dừng để người dùng đọc diff.

**Tiêu chí hoàn thành:** Các lệnh `list` và `total` khớp 100% đầu ra và mã thoát; 5 ca `list`/`total` + 2 ca usage trong `npm test` đều pass (7/18).

Run: `node scripts/try.js list 2026-12 + list 2027-01 + list 2026-13 + total 2026-12`
Expected: `GD004 | 01/12 | Ăn uống | 35.000 đ | Bún chả` ... `Tổng: 1.510.000 đ (13 khoản)`, `Tháng 01/2027 chưa có khoản chi nào`, `Tháng không hợp lệ: 2026-13` (mã thoát 1), `Tổng: 1.510.000 đ` (mã thoát 0)

Run: `npm test`
Expected: `7` pass (`list`, `total`, và 2 ca usage), không crash.

### Task 3: Triển khai lệnh `add`
**Mục tiêu:** Triển khai lệnh `add <ngày> <số tiền> <mã danh mục> [ghi chú]` đúng thứ tự kiểm lỗi 5 bước và sinh mã `GDxxx` theo `docs/contract.md` (bao phủ Tiêu chí 5–9 và kiểm tra bảo toàn `data/`).

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`formatMoney`, `normalizeCode`), Task 2 (`run`), `src/store.js` (`readData`, `writeData`), `src/dates.js` (`today`, `isDate`, `formatDate`)
- Produces: `handleAdd`, điều phối `add` trong `run(params)`

**Các bước triển khai:**
1. Viết `handleAdd(args)` kiểm tra lỗi đúng thứ tự:
   - Thiếu tham số (`args.length < 3`): `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]`, mã thoát 1.
   - `isDate(dateStr)` sai: `Ngày không hợp lệ: ${dateStr}`, mã thoát 1.
   - `dateStr > today()`: `Không ghi khoản chi cho ngày sau hôm nay: ${formatDate(dateStr)}`, mã thoát 1.
   - Số tiền không khớp `/^[1-9]\d*$/`: `Số tiền không hợp lệ: ${amountStr}`, mã thoát 1.
   - Không tìm thấy danh mục theo `normalizeCode(catInput)`: `Không có danh mục ${catInput.trim()}`, mã thoát 1.
2. Sinh mã `GD` + số lớn nhất hiện có cộng 1 (pad 3 chữ số, ví dụ `GD017`), ghi chú `args.slice(3).join(' ')`, lưu qua `writeData('transactions', transactions)`.
3. Trả về `Đã thêm ${code}: ${formatDate(dateStr)}, ${category.name}, ${formatMoney(amount)}`, mã thoát 0.
4. Dừng để người dùng đọc diff.

**Tiêu chí hoàn thành:** Toàn bộ 7 ca `add` trong `npm test` đều pass (tổng 14/18 pass), `git diff -- data/` trống.

Run: `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa + add 2026-02-30 35000 an-uong + add 2026-12-19 35000 an-uong + add 2026-12-18 35k an-uong + add 2026-12-18 35000 an-vat`
Expected: `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ` (mã thoát 0), 4 lệnh sau lần lượt báo lỗi đúng câu và `mã thoát 1`.

Run: `npm test`
Expected: `14` pass (`list`, `total`, `add`, usage).

### Task 4: Triển khai lệnh `delete`
**Mục tiêu:** Triển khai lệnh `delete <mã khoản chi>` đúng thứ tự kiểm lỗi 3 bước theo `docs/contract.md` (bao phủ Tiêu chí 10–12 và Tiêu chí 24).

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 2 (`run`), Task 1 (`normalizeCode`, `formatMonthYear`), `src/store.js` (`readData`, `writeData`), `src/dates.js` (`today`)
- Produces: `handleDelete`, điều phối `delete` trong `run(params)`

**Các bước triển khai:**
1. Viết `handleDelete(args)` kiểm tra lỗi đúng thứ tự:
   - Thiếu mã (`args.length < 1` hoặc rỗng): `Cách dùng: node src/app.js delete <mã khoản chi>`, mã thoát 1.
   - Không tìm thấy khoản chi khớp `normalizeCode(codeInput)`: `Không có khoản chi ${codeInput.trim()}`, mã thoát 1.
   - Khoản chi có `date.slice(0, 7) !== today().slice(0, 7)`: `Không xóa được ${tx.code}: khoản chi tháng ${formatMonthYear(tx.date.slice(0, 7))} đã chốt`, mã thoát 1.
2. Xóa khoản chi khỏi mảng và lưu bằng `writeData('transactions', updated)`.
3. Trả về `Đã xóa ${tx.code}`, mã thoát 0.
4. Dừng để người dùng đọc diff.

**Tiêu chí hoàn thành:** Toàn bộ 18/18 ca trong `test/contract.test.js` đều pass, `git diff -- data/` trống.

Run: `node scripts/try.js delete GD016 + delete GD002 + delete GD999`
Expected: `Đã xóa GD016` (mã thoát 0), `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt` (mã thoát 1), `Không có khoản chi GD999` (mã thoát 1).

Run: `npm test`
Expected: `18` pass, `0` fail.

### Task 5: Triển khai lệnh mở rộng `budget` và kiểm thử biên
**Mục tiêu:** Triển khai lệnh `budget [mã danh mục]`, cập nhật `USAGE` và `AGENTS.md`, viết bộ test tự động cho mọi trường hợp biên của `budget` (bao phủ Tiêu chí 13–24).

**Files:**
- Modify: `src/app.js`
- Create: `test/budget.test.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`formatMoney`, `remainingDaysInMonth`, `normalizeCode`, `formatMonthYear`), Task 4 (`run`), `src/store.js` (`readData`), `src/dates.js` (`today`)
- Produces: `handleBudget`, cập nhật `USAGE` và `test/budget.test.js`

**Các bước triển khai:**
1. Thêm dòng hướng dẫn `budget [mã danh mục]` vào `USAGE` trong `src/app.js`.
2. Viết `handleBudget(args)`:
   - Nếu `args.length > 1`: trả `Cách dùng: node src/app.js budget [mã danh mục]`, mã thoát 1.
   - Lấy `currentDate = today()`, `ym = currentDate.slice(0, 7)`, `daysLeft = remainingDaysInMonth(currentDate)`.
   - Tính tổng `amount` của giao dịch thuộc `ym` theo từng danh mục (không phân biệt hoa thường), không có giao dịch thì bằng `0`.
   - Làm tròn mức/ngày: `Math.floor((remain / daysLeft) / 1000) * 1000` (nếu `remain >= 0`), hoặc `Đã vượt ${formatMoney(spent - limit)}` nếu `remain < 0`.
   - Nếu có `args[0]`: tìm danh mục theo `normalizeCode(args[0])`; không thấy thì trả `Không có danh mục ${args[0].trim()}`, mã thoát 1; thấy thì in 1 dòng `<Tên> (tháng <MM/YYYY>, còn <N> ngày): ...`.
   - Nếu không có `args[0]`: in tiêu đề `Ngân sách tháng <MM/YYYY> (còn <N> ngày):`, từng danh mục theo `categories.json`, và dòng cuối `Tổng cả tháng: ...` tính độc lập từ `tổng limit - tổng đã chi`.
3. Tạo `test/budget.test.js` kiểm thử `budget` (14 ngày, `TODAY=2026-12-31`, `TODAY=2027-02-01`, `TODAY=2028-02-01`, còn `< 1.000 đ`, `limit = 0`, tổng vượt hạn mức, mã không tồn tại, thừa tham số).
4. Thêm `- \`node scripts/try.js budget\`: ...` vào mục `## Lệnh` của `AGENTS.md`.
5. Dừng để người dùng đọc diff.

**Tiêu chí hoàn thành:** Toàn bộ `npm test` (cả `contract.test.js` và `budget.test.js`) pass 100%, tất cả tiêu chí 13–24 đạt, `git diff -- data/` trống.

Run: `node scripts/try.js budget + budget an-uong + budget DI-LAI + budget an-vat + budget an-uong thua`
Expected: `Ngân sách tháng 12/2026 (còn 14 ngày):` ... `Tổng cả tháng: còn 1.390.000 đ (99.000 đ/ngày)` (mã thoát 0), `Ăn uống (tháng 12/2026, còn 14 ngày): còn 1.170.000 đ (83.000 đ/ngày)` (mã thoát 0), `Đi lại (tháng 12/2026, còn 14 ngày): Đã vượt 10.000 đ` (mã thoát 0), `Không có danh mục an-vat` (mã thoát 1), `Cách dùng: node src/app.js budget [mã danh mục]` (mã thoát 1).

Run: `npm test`
Expected: tất cả ca trong `test/contract.test.js` (18 ca) và `test/budget.test.js` đều pass, `0` fail.
