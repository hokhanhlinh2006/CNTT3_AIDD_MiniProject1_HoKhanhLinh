# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): expenses
Bản Antigravity: Antigravity IDE
Mô hình agent đã dùng: Gemini 4 Hydrogen (Medium)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Chọn đề `expenses`, yêu cầu brainstorm tính năng mở rộng | Hỏi tên lệnh, cú pháp và nguồn hạn mức (`budget [mã danh mục]` dùng `limit` trong `categories.json`)? | Chọn `budget [mã danh mục]` dùng `limit` có sẵn |
| 2 | Brainstorm | Trả lời phương án A cho câu 1 | Hỏi cách tính số ngày còn lại trong tháng (tính cả hôm nay hay không)? | Chọn tính cả hôm nay (`số_ngày_tháng - ngày + 1`) |
| 3 | Brainstorm | Trả lời phương án A cho câu 2 | Hỏi quy tắc làm tròn tới nghìn và hiển thị cả tháng? | Làm tròn xuống tới nghìn; liệt kê từng mục và dòng tổng |
| 4 | Brainstorm | Trả lời phương án A cho câu 3 | Tổng hợp thiết kế lệnh `budget` và hỏi "Điều gì sai hoặc còn thiếu?" | Bổ sung 8 quy tắc tính tổng, làm tròn, định dạng và viết `docs/specs/expenses.md` |
| 5 | Plan | Xác nhận commit SPEC và yêu cầu lập PLAN | Lập `docs/plans/expenses.md` gồm 5 task nhỏ theo thứ tự phụ thuộc | Duyệt PLAN, commit `13c010b` |
| 6 | Task 1 | Yêu cầu thực hiện Task 1 (`src/format.js`) | Tạo `src/format.js` với 6 hàm thuần túy và chạy kiểm thử | Chờ xác nhận commit Task 1 |

## 2. Duyệt spec và plan (AI-0)

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Quy tắc 5 & 11 (`budget`) | Sửa | Bổ sung công thức đã chi từng danh mục và thống nhất hậu tố ` đ` cho `Đã vượt ...` |
| 2 | Spec | Tiêu chí 18–24 | Sửa | Bổ sung trường hợp biên (`TODAY`, cuối tháng, tháng 2 nhuận/thường, `limit=0`) và kiểm chứng `data/` không đổi |
| 3 | Spec | Tiêu chí 1–17 | Giữ | Khớp 100% đầu ra và mã thoát trong `docs/contract.md` và dữ liệu mẫu |
| 4 | Plan | Task 1 – Task 5 | Giữ | Chia nhỏ hợp lý, đủ `Run:`/`Expected:`, `checkPlan` đạt 0 lỗi, không đụng tệp bị cấm |

## 3. Kiểm từng task (AI-0)

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | (chờ) | Agent | `node -e "const f = require('./src/format'); ..."` | `1.510.000 đ \| 330.000 \| 29 \| 28 \| 14 \| 1` (PASS) | Giữ | Tạo mới `src/format.js`, đúng phạm vi Task 1, `npm test` giữ nguyên 2/18 |

## 4. Yêu cầu đã gửi

### Lượt 1
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của Minh: "Mình ghi chi tiêu vào ghi chú điện thoại, cuối tháng cộng tay mới biết tháng này lại vượt. Bạn làm giúp mình cái sổ chi tiêu chạy trên máy: ghi khoản chi, xem theo tháng, so với hạn mức từng mục. Với lại giữa tháng mình hay không biết còn được tiêu bao nhiêu nữa."

### Lượt 2
A

### Lượt 3
A

### Lượt 4
A

### Lượt 5
Xác nhận đồng ý. Bạn được phép commit SPEC và chuyển sang Giai đoạn 5 – Lập PLAN.

### Lượt 6
Làm Task 1 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
