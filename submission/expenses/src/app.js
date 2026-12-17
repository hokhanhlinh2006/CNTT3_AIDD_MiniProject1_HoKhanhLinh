// Sổ chi tiêu cá nhân. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, isDate, formatDate } = require('./dates');
const { formatMoney, normalizeCode, parseYearMonth, formatMonthYear } = require('./format');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]   ghi một khoản chi',
  '  node src/app.js list [YYYY-MM]                                 các khoản chi của tháng',
  '  node src/app.js total [YYYY-MM]                                tổng theo danh mục so với hạn mức',
  '  node src/app.js delete <mã khoản chi>                          xóa một khoản chi của tháng này',
];

function resolveMonth(args) {
  if (!args.length) {
    return { ym: today().slice(0, 7) };
  }
  const parsed = parseYearMonth(args[0]);
  if (!parsed) {
    return { error: `Tháng không hợp lệ: ${String(args[0]).trim()}` };
  }
  return { ym: parsed.ym };
}

function handleList(args) {
  const { ym, error } = resolveMonth(args);
  if (error) return { code: 1, errors: [error] };

  const categories = readData('categories');
  const catNames = new Map(categories.map(c => [normalizeCode(c.code), c.name]));
  const items = readData('transactions')
    .filter(tx => tx.date.slice(0, 7) === ym)
    .sort((a, b) => a.date.localeCompare(b.date) || a.code.localeCompare(b.code));

  if (!items.length) {
    return { code: 0, lines: [`Tháng ${formatMonthYear(ym)} chưa có khoản chi nào`] };
  }

  let totalAmount = 0;
  const lines = items.map(tx => {
    totalAmount += tx.amount;
    const catName = catNames.get(normalizeCode(tx.category)) || tx.category;
    const shortDate = formatDate(tx.date).slice(0, 5);
    return `${tx.code} | ${shortDate} | ${catName} | ${formatMoney(tx.amount)} | ${tx.note || '-'}`;
  });
  lines.push(`Tổng: ${formatMoney(totalAmount)} (${items.length} khoản)`);
  return { code: 0, lines };
}

function handleTotal(args) {
  const { ym, error } = resolveMonth(args);
  if (error) return { code: 1, errors: [error] };

  const categories = readData('categories');
  const transactions = readData('transactions').filter(tx => tx.date.slice(0, 7) === ym);
  const spentByCat = new Map();
  let grandTotal = 0;

  for (const tx of transactions) {
    const key = normalizeCode(tx.category);
    spentByCat.set(key, (spentByCat.get(key) || 0) + tx.amount);
    grandTotal += tx.amount;
  }

  const lines = categories.map(cat => {
    const spent = spentByCat.get(normalizeCode(cat.code)) || 0;
    const pct = cat.limit > 0 ? Math.round((spent * 100) / cat.limit) : 0;
    const suffix = spent > cat.limit ? ' vượt hạn mức' : '';
    return `${cat.name}: ${formatMoney(spent, false)} / ${formatMoney(cat.limit)} (${pct}%)${suffix}`;
  });
  lines.push(`Tổng: ${formatMoney(grandTotal)}`);
  return { code: 0, lines };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['list', '2026-12'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const [cmd, ...args] = params || [];
  if (cmd === 'list') return handleList(args);
  if (cmd === 'total') return handleTotal(args);
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
