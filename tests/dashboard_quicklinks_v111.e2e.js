// v111 홈 맨 위 "🔗 바로가기" — 바깥 링크 모음(현황판 제외)·직접 추가/삭제·저장·모바일
const { chromium } = require('playwright');
const path = process.env.DASH_DIR || '/tmp/claude-0/-home-user-Ahnhyojun-dashboard/9f17822f-6cd1-5751-aeed-07a9bacc218b/scratchpad/v110/';
const file = process.env.DASH_FILE || 'v111.html';
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  let fail = 0; const ck = (n, c) => { if (!c) fail++; console.log((c ? 'PASS' : 'FAIL') + '  ' + n); };
  for (const vw of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    const page = await (await browser.newContext({ viewport: vw })).newPage();
    const errors = []; page.on('pageerror', e => { errors.push(e.message); console.log('PAGEERROR', e.message); });
    await page.addInitScript(() => {
      window.claude = { mcp: { callTool: function (server, tool) { if (tool === 'search_files') return Promise.resolve({ payload: { files: [] } }); return Promise.resolve({ payload: {} }); } } };
      if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1');
      const seed = { students: [], auctions: [], loans: [], tasks: [], transactions: [], blogPosts: [], blogPostsTrash: [], blogAutomationLog: [], studentDb: [], loanConsultants: [], marketResearch: [], contentIdeas: [], schedule: [], workReports: [], resources: [], carouselDrafts: [], brandStrategyReports: [], routineRuns: [], ceoOrders: [], marketAuctions: [], meta: { cloudPulledOnce: true, marketAuctionsClearedV1: true, marketStarNormalizedV88: true, studentDbMergedV1: true, studentDbBackfillV1: true, consultingCourseFlagBackfillV1: true, paidDateBackfillV1: true, julyRosterAddedV1: true, aug5BulkImportExclusionV1: true } };
      localStorage.setItem('ahj_realestate_dashboard_v1', JSON.stringify(seed));
    });
    await page.goto('file://' + path + file); await page.waitForTimeout(1500);
    const tag = vw.width + 'px ';
    const info = await page.evaluate(() => {
      const b = document.querySelector('.ql-board'); const main = document.getElementById('main');
      const kids = Array.from(main.children); const idx = kids.indexOf(b);
      const links = b ? Array.from(b.querySelectorAll('.ql-chip a')).map(a => ({ t: a.textContent.trim(), h: a.href, tgt: a.target })) : [];
      return { has: !!b, idx, links, overflow: document.documentElement.scrollWidth > window.innerWidth + 1 };
    });
    ck(tag + '홈에 바로가기 게시판', info.has);
    ck(tag + '제목 바로 아래(첫 카드)', info.idx === 1);
    ck(tag + '기본 링크 6개 · 전부 새 창', info.links.length === 6 && info.links.every(l => l.tgt === '_blank'));
    ck(tag + '현황판 주소 없음', !info.links.some(l => l.h.includes('TfYdstJyqdtC2vuj88Ji2L')));
    ck(tag + '자동이체·주택관리·백업 폴더 포함', ['자동이체', '주택관리', '백업 폴더'].every(k => info.links.some(l => l.t.includes(k))));
    ck(tag + '가로 넘침 없음', !info.overflow);
    if (vw.width === 1280) {
      await page.click('#qlAddToggle'); await page.fill('#qlLabel', '홈택스'); await page.fill('#qlUrl', 'www.hometax.go.kr'); await page.click('#qlForm button[type=submit]'); await page.waitForTimeout(400);
      let s = await page.evaluate(() => JSON.parse(localStorage.getItem('ahj_realestate_dashboard_v1')).meta.quickLinks);
      ck('직접 추가 → meta.quickLinks 저장, https 붙음', s && s.length === 1 && s[0].url === 'https://www.hometax.go.kr' && s[0].label === '홈택스');
      ck('추가한 링크가 게시판에 보임', (await page.textContent('.ql-board')).includes('홈택스'));
      await page.click('#qlAddToggle'); await page.fill('#qlUrl', 'https://claude.ai/artifact/TfYdstJyqdtC2vuj88Ji2L'); await page.click('#qlForm button[type=submit]'); await page.waitForTimeout(300);
      s = await page.evaluate(() => JSON.parse(localStorage.getItem('ahj_realestate_dashboard_v1')).meta.quickLinks);
      ck('현황판 주소는 추가 거부', s.length === 1);
      await page.reload(); await page.waitForTimeout(1500);
      ck('새로고침 후에도 유지', (await page.textContent('.ql-board')).includes('홈택스'));
      await page.click('[data-ql-del]'); await page.waitForTimeout(300);
      s = await page.evaluate(() => JSON.parse(localStorage.getItem('ahj_realestate_dashboard_v1')).meta.quickLinks);
      ck('× 로 삭제', s.length === 0 && !(await page.textContent('.ql-board')).includes('홈택스'));
      await page.screenshot({ path: path + 'ql_desktop.png', clip: { x: 0, y: 0, width: 1280, height: 420 } });
    } else await page.screenshot({ path: path + 'ql_mobile.png', clip: { x: 0, y: 0, width: 390, height: 600 } });
    ck(tag + '페이지 오류 없음', errors.length === 0);
  }
  console.log(fail ? fail + ' FAIL' : 'ALL PASS'); await browser.close(); process.exit(fail ? 1 : 0);
})();
