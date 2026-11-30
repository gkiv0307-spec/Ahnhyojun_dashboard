// v109 결제취소 분류 — 은행 미확정 입금 "결제취소" 버튼·알약·필터·되돌리기, KPI 매출 제외·순이익 출금 상계, 월 카드 표시
const { chromium } = require('playwright');
const path = process.env.DASH_DIR || '/tmp/claude-0/-home-user-Ahnhyojun-dashboard/9f17822f-6cd1-5751-aeed-07a9bacc218b/scratchpad/v109/';
const file = process.env.DASH_FILE || 'v109.html';
function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const T = ymd(new Date());
const transactions = [
  { id: 't1', sig: T + '|홍OO|330000|0|1330000', date: T, description: '홍OO', deposit: 330000, withdrawal: 0, balance: 1330000, studentId: null, category: 'general' },
  { id: 't2', sig: T + '|참숯 삼인조|0|50000|1280000', date: T, description: '참숯 삼인조', deposit: 0, withdrawal: 50000, balance: 1280000, studentId: null, category: '', expenseCategory: 'ceo_personal' },
  { id: 't3', sig: T + '|참숯 삼인조|50000|0|1330000', date: T, description: '참숯 삼인조', deposit: 50000, withdrawal: 0, balance: 1330000, studentId: null, category: '' },
  { id: 't4', sig: T + '|참숯 삼인조|0|23000|1307000', date: T, description: '참숯 삼인조', deposit: 0, withdrawal: 23000, balance: 1307000, studentId: null, category: '', expenseCategory: 'ceo_personal' },
];
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const errors = []; page.on('pageerror', e => { errors.push(e.message); console.log('PAGEERROR', e.message); });
  await page.addInitScript(({ transactions }) => {
    window.claude = { mcp: { callTool: function (server, tool) { if (tool === 'search_files') return Promise.resolve({ payload: { files: [] } }); return Promise.resolve({ payload: {} }); } } };
    window.__copied = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.__copied.push(t); return Promise.resolve(); } }, configurable: true });
    if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1');
    const seed = { students: [], auctions: [], loans: [], tasks: [], transactions, blogPosts: [], blogPostsTrash: [], blogAutomationLog: [], studentDb: [], loanConsultants: [], marketResearch: [], contentIdeas: [], schedule: [], workReports: [], resources: [], carouselDrafts: [], brandStrategyReports: [], routineRuns: [], ceoOrders: [], marketAuctions: [], meta: { cloudPulledOnce: true, marketAuctionsClearedV1: true, marketStarNormalizedV88: true, studentDbMergedV1: true, studentDbBackfillV1: true, consultingCourseFlagBackfillV1: true, paidDateBackfillV1: true, julyRosterAddedV1: true, aug5BulkImportExclusionV1: true } };
    localStorage.setItem('ahj_realestate_dashboard_v1', JSON.stringify(seed));
  }, { transactions });
  await page.goto('file://' + path + file);
  await page.waitForTimeout(1500);
  let fail = 0; const ck = (n, c) => { if (!c) fail++; console.log((c ? 'PASS' : 'FAIL') + '  ' + n); };
  const st = () => page.evaluate(() => JSON.parse(localStorage.getItem('ahj_realestate_dashboard_v1')));
  const kpiCopy = async () => { await page.evaluate(() => { window.__copied = []; }); await page.evaluate(() => document.getElementById('kpiWeekCopy').click()); await page.waitForTimeout(300); return await page.evaluate(() => window.__copied.join('\n')); };
  const line = (txt, key) => (txt.split('\n').find(l => l.startsWith(key)) || '').split('\t');
  // 0. 처리 전 KPI: 매출 380,000 (330,000 + 미확정 50,000)
  let k = await kpiCopy();
  ck('처리 전 주간 매출 380,000', line(k, '에듀 수강생 매출')[1] === '380000');
  ck('처리 전 순이익 307,000', line(k, '에듀 순이익')[1] === '307000');
  // 1. 은행 화면 버튼
  await page.click('#navDrawerBtn'); await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector('[data-rail-view="bank"]').click()); await page.waitForTimeout(700);
  ck('미확정 입금 행에 "결제취소" 버튼', !!(await page.$('[data-mark-cancel="t3"]')));
  ck('상태 필터에 "결제취소" 칩', !!(await page.$('[data-status-filter="cancel"]')));
  await page.click('[data-mark-cancel="t3"]'); await page.waitForTimeout(500);
  let s = await st();
  const t3 = s.transactions.find(t => t.id === 't3');
  ck('클릭 후 category = cancel · studentId 없음', t3.category === 'cancel' && !t3.studentId);
  ck('행에 "결제취소" 알약과 "매출 제외 · 출금 상계"', (await page.textContent('#main')).includes('매출 제외 · 출금 상계'));
  // 2. 필터
  await page.click('[data-status-filter="cancel"]'); await page.waitForTimeout(500);
  const rows = await page.evaluate(() => Array.from(document.querySelectorAll('[data-undo-tx]')).map(b => b.getAttribute('data-undo-tx')));
  ck('결제취소 필터: t3 하나만', rows.length === 1 && rows[0] === 't3');
  ck('월 카드에 "결제취소" 줄', (await page.textContent('.month-scroller')).includes('결제취소'));
  // 3. KPI
  await page.reload(); await page.waitForTimeout(1500);
  k = await kpiCopy();
  ck('처리 후 주간 매출 330,000 (결제취소 제외)', line(k, '에듀 수강생 매출')[1] === '330000');
  ck('처리 후 순이익 307,000 그대로 (통장 입금 − 출금)', line(k, '에듀 순이익')[1] === '307000');
  // 4. 되돌리기
  await page.click('#navDrawerBtn'); await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('[data-rail-view="bank"]').click()); await page.waitForTimeout(600);
  await page.click('[data-status-filter="cancel"]'); await page.waitForTimeout(300);
  await page.click('[data-undo-tx="t3"]'); await page.waitForTimeout(400);
  s = await st();
  ck('되돌리기 → category 비움(미확정)', !s.transactions.find(t => t.id === 't3').category);
  // 5. 패치 청크 형식으로 넣어도 같은 결과(category 직접 지정)
  await page.evaluate(() => { const x = JSON.parse(localStorage.getItem('ahj_realestate_dashboard_v1')); x.transactions.find(t => t.id === 't3').category = 'cancel'; localStorage.setItem('ahj_realestate_dashboard_v1', JSON.stringify(x)); });
  await page.reload(); await page.waitForTimeout(1500);
  k = await kpiCopy();
  ck('reload 후에도 매출 330,000', line(k, '에듀 수강생 매출')[1] === '330000');
  ck('홈 화면 KPI 표가 보이는 상태에서 집계', !!(await page.$('#kpiWeekCopy')));
  ck('페이지 오류 없음', errors.length === 0);
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  await browser.close(); process.exit(fail ? 1 : 0);
})();
