// Tiện ích định dạng tiền tệ, ngày tháng và chuẩn hóa dữ liệu cho sổ chi tiêu.

/**
 * Định dạng số nguyên đồng với dấu chấm ngăn hàng nghìn và hậu tố ' đ' tùy chọn.
 */
function formatMoney(amount, withSuffix = true) {
  const num = Math.trunc(Number(amount));
  const formatted = String(num).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return withSuffix ? `${formatted} đ` : formatted;
}

/**
 * Trả về số ngày của một tháng theo lịch Gregorian (UTC).
 */
function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Số ngày còn lại trong tháng tính từ dateStr (YYYY-MM-DD), bao gồm cả ngày đó.
 */
function remainingDaysInMonth(dateStr) {
  const [year, month, day] = String(dateStr).split('-').map(Number);
  return daysInMonth(year, month) - day + 1;
}

/**
 * Chuẩn hóa mã danh mục / mã khoản chi: bỏ khoảng trắng hai đầu và viết thường.
 */
function normalizeCode(code) {
  return String(code ?? '').trim().toLowerCase();
}

/**
 * Kiểm tra chuỗi tháng YYYY-MM (tháng 01..12); hợp lệ trả về { year, month, ym }, sai trả về null.
 */
function parseYearMonth(str) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(str ?? '').trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year, month, ym: `${match[1]}-${match[2]}` };
}

/**
 * Đổi YYYY-MM (ví dụ '2026-12') thành MM/YYYY ('12/2026').
 */
function formatMonthYear(ym) {
  const [year, month] = String(ym).split('-');
  return `${month}/${year}`;
}

module.exports = {
  formatMoney,
  daysInMonth,
  remainingDaysInMonth,
  normalizeCode,
  parseYearMonth,
  formatMonthYear,
};
