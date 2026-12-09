/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"Staffcheck — 그 기록관, 사람이 있는가": "Staffcheck — is anyone actually posted there?",
"기록물관리 배치 대장 넣기로 바로 가기": "Skip to the staffing register",
"Staffcheck 홈": "Staffcheck home",
"전문요원 배치 점검": "Records specialist posting check",
"주요 섹션": "Main sections",
"대장": "Register",
"판정": "Verdict",
"기관별": "By institution",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"그 기록관,": "Is anyone",
"사람이 있는가": "actually posted there?",
"기관별 기록물관리 전문요원 배치 대장을 여덟 신호로 판정합니다. 정원만 있고 사람이 없는 기록관, 6개월을 넘긴 공석, 이름만 기록관인 업무분장, 대행 없이 멈춘 결재, 2년을 넘긴 보수교육, 등록되지 않은 배치 현황을 기관 이름으로 짚고 고칠 순서를 남깁니다. 「공공기록물 관리에 관한 법률」 제41조는 기록물관리를 담당하는 부서를 설치하고 전문요원을 배치하도록 하며, 그 기준선은 화면에서 직접 바꿔 견줄 수 있습니다. 대장은 저장되지도 전송되지도 않습니다.": "Staffcheck judges an institution-by-institution register of records specialists on eight signals. A records office with a post but no person, a vacancy past six months, duties that carry the name but not the records work, approval stalled for want of a deputy, refresher training more than two years old, a posting never registered — each is named by institution and given an order to fix. Article 41 of the Public Records Management Act requires a unit for records work and the posting of records specialists; the baseline can be set on screen. The register is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 대장 넣기": "Check my own register",
"판정 기준": "How it judges",
"판정 신호": "signals",
"대장 열": "columns",
"표본 기관": "sample institutions",
"전송": "sent",
"표본 기록물관리 배치 대장 판정 요약": "Sample staffing register, verdict summary",
"표본 · 한빛시청 권역 10개 기관": "Sample · ten institutions around Hanbit City Hall",
"10행 · 18열": "10 rows · 18 columns",
"지적 18건": "18 findings",
"기관 세 곳의 판정": "Three institutions and their verdicts",
"시": "C",
"한빛시청 본청 기록관": "Hanbit City Hall records office",
"정원 1 · 현원 0 — 14개월 공석": "1 post · 0 filled — vacant 14 months",
"전문요원 없음": "No specialist",
"공": "F",
"한빛시설관리공단 기록관": "Hanbit Facilities Corporation records office",
"정원 1 · 현원 1 — 전담 · 등록 완료": "1 post · 1 filled — dedicated, registered",
"정상": "Clear",
"보": "H",
"한빛보건소": "Hanbit Health Centre",
"기록관 미설치 — 민원·예방접종 겸임": "No records unit — covered with complaints and vaccination",
"기록관 없음": "No records unit",
"기관": "Institution",
"전문요원": "Specialists",
"한빛도서관 자료관": "Hanbit Library records centre",
"자격 없음": "No qualification",
"한빛구청 기록관": "Hanbit District Office",
"정원 미달": "Below establishment",
"한빛교육지원청": "Hanbit Education Office",
"20개월 공석": "Vacant 20 months",
"장기 공석": "Long vacancy",
"미등록": "Unregistered",
"01 — 대장": "01 — Register",
"기관마다 한 줄이면 됩니다": "One line per institution is enough",
"머리글 한 줄과 기관 한 곳당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 기록관 구분은": "One header line and one line per institution. Commas and tabs are both read, and a table copied from a spreadsheet can be pasted in. Write the unit as",
"기록관": "records office",
"자료관": "records centre",
"미설치": "not established",
", 겸직은": ", concurrency as",
"전담": "dedicated",
"겸임": "concurrent",
", 순환은": ", and rotation as",
"4년": "4 years",
"처럼 적으세요. 공석은": ". Give a vacancy as",
"14개월": "14 months",
"처럼 개월이나 년으로, 등록은": "in months or years, and registration as",
"등록, 보고": "registered, reported",
"처럼 두 가지를 함께 적어야 “현황이 올라갔다”고 말할 수 있습니다. 대장은 브라우저 안에서만 읽습니다.": "— both, before anyone can say the posting was reported. The register is read only inside the browser.",
"기록물관리 배치 대장": "Records specialist staffing register",
"대장 파일 고르기": "Choose a register file",
"표본 — 비어 가는 자리": "Sample — posts emptying",
"표본 — 채워진 자리": "Sample — posts filled",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 기관ID, 기관명, 기관유형, 기록관구분, 전문요원수, 정원, 현원, 자격, 공석기간, 업무분장, 겸직, 순환, 인수인계, 대행, 보수교육, 등록, 담당, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Org ID, Institution, Type, Unit, Specialists, Posts, Filled, Qualification, Months vacant, Duties, Concurrent, Rotation, Handover, Deputy, Training, Register, Owner, Note. Column names may differ, and missing columns are skipped.",
"판정 기준선": "Judging baseline",
"기록관마다 최소 전문요원": "Minimum specialists per records unit",
"법정 하한은 기관 유형과 시행령이 정합니다. 기본값 1명은 이 도구의 선언입니다.": "The statutory floor depends on the institution type and the decree. The default of one is this tool's own baseline.",
"공석 경고 기준 (개월)": "Vacancy warning threshold (months)",
"이 개월을 넘긴 공석을 “멈춘 자리”로 셉니다.": "A vacancy past this many months counts as a stopped post.",
"순환 상한 (년)": "Rotation ceiling (years)",
"이 연수를 넘으면 한 사람에게 오래 묶인 자리로 봅니다.": "Past this many years the post counts as tied to one person.",
"02 — 판정": "02 — Verdict",
"이 자리에 사람이 있는가": "Is there a person in this post?",
"배치·자격은 전문요원이 있는지, 그 사람이 자격을 가졌는지 봅니다. 정원·공석은 몇 명이어야 하는데 몇 개월째 비었는지, 업무분장은 그 자리가 실제로 기록관리 업무를 맡았는지, 겸직·순환은 업무가 끊기지 않는지 봅니다. 대행·위임은 자리가 빈 동안 결재할 사람이 있는지, 교육·역량은 제도 변경을 따라가는지, 등록·보고는 이 대장이 위로 올라갔는지를 봅니다.": "Posting and qualification ask whether a specialist is there and qualified. Establishment and vacancy ask how many there should be and how many months the post has stood empty; duties, whether the post actually carries records work; continuity, whether the work breaks when people change. Deputising asks who approves while the post is empty; training, whether the post keeps up with rule changes; registration, whether this register ever went upward.",
"배치 점수": "Posting score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 기관별": "03 — By institution",
"어느 기관부터 손볼까": "Which institution to fix first",
"막대 하나가 기관 한 곳이고, 길이는 그 행에 여덟 신호가 얼마나 붙었는지입니다. 점수가 낮은 기관부터 사람을 채우면 됩니다. 이미 떠난 사람은 되돌릴 수 없지만, 아직 비어 있는 자리와 다음 채용·다음 순환은 정할 수 있습니다.": "Each bar is one institution, and its length is how much of the eight signals that row carries. Fill the lowest institutions first. A person who has left cannot be brought back, but the post still empty and the next recruitment, the next rotation, can be decided.",
"행별 완성도": "Row completeness",
"90점 이상": "90 or above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"기관 수": "Institutions",
"정원 충족": "At establishment",
"가장 약한 행": "Weakest row",
"기록관 미설치": "No records unit",
"기관·구분·전문요원·업무분장": "Institution, unit, specialists, duties",
"문제 유형 필터": "Issue filter",
"배치·자격": "Posting or qualification",
"정원·공석": "Establishment or vacancy",
"업무분장": "Duties",
"겸직·대행": "Continuity or deputy",
"등록·보고": "Registration",
"구분": "Unit",
"현원 / 정원": "Filled / posts",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change",
"점수를 가장 많이 잃은 신호부터 정합니다. 빈 자리는 채용 일정과 함께 대행을 먼저 지정하고, 업무분장에는 기록물 정리·평가·이관·공개 가운데 무엇을 맡았는지 적고, 배치 현황은 등록한 뒤 상급기관 보고일까지 남기세요. 고친 뒤 같은 대장을 다시 넣어 점수가 어떻게 움직이는지 남기면 다음 정원 조정의 근거가 됩니다.": "Start with the signal that lost the most. For an empty post, designate a deputy and give the recruitment schedule together; write which of arrangement, appraisal, transfer and access the post handles; register the posting and record the date it was reported upward. Run the same register again and record how the score moved — that becomes the evidence for the next change of establishment.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 곳 가운데 몇 곳인지, 어떤 기준선으로 보았는지를 함께 적습니다. 이 보고서는 담당자를 평가하지 않고, 비어 있는 자리와 그 자리가 비는 동안 무엇이 멈추는지를 정리할 뿐입니다.": "Write how many out of how many, and against what baseline. This report does not appraise anyone; it lists the empty posts and what stops while they stay empty.",
"문장 복사": "Copy sentences",
"TXT 저장": "Save TXT",
"CSV 저장": "Save CSV",
"JSON 저장": "Save JSON",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, what is not",
"전문요원 배치는 누구의 의무인가": "Whose duty is the posting?",
"「공공기록물 관리에 관한 법률」 제41조는 대통령령으로 정하는 공공기관의 장이 기록물관리를 담당하는 부서를 설치하고 기록물관리 전문요원을 배치하도록 하며, 전문요원의 자격·양성·배치에 필요한 사항을 대통령령에 맡깁니다. 배치 대상 기관과 인원의 하한은 시행령과 국가기록원 기준이 정하므로, 이 도구는 기관이 정한 기준선을 화면에서 바꿔 견줍니다. 기본값은 이 도구의 선언이며 법정 기준이 아닙니다.": "Article 41 of the Public Records Management Act requires the head of a public institution designated by presidential decree to set up a unit responsible for records work and to post records management specialists, leaving qualification, training and posting to the decree. Which institutions must post, and the floor for numbers, come from the decree and National Archives criteria, so this tool compares against a baseline set on screen. The default is this tool's own declaration, not a statutory figure.",
"정원·공석·업무분장을 어떻게 보는가": "How establishment, vacancy and duties are read",
"정원과 현원이 같은 해 기준으로 적혀야 “몇 명이 모자란지”를 말할 수 있습니다. 공석은 개월이나 년으로 적힌 값만 세고, 기준선을 넘으면 멈춘 자리로 봅니다. 업무분장은 기록물 정리·분류·평가·이관·공개·폐기·보존·등록·열람 가운데 무엇이 들어 있는지 봅니다. 그 가운데 하나도 없고 총무·회계·민원 같은 다른 업무만 있으면 “이름만 기록관”으로 짚습니다. 한 항목뿐이면 보완으로 남깁니다.": "Posts and filled places must be recorded for the same year before anyone can say how many are missing. A vacancy counts only when it is given in months or years, and past the baseline is treated as a stopped post. Duties are read for which of arrangement, classification, appraisal, transfer, access, disposal, preservation, registration and reading they include. If none is there and only general affairs, finance or complaints remain, the post is flagged as a records office in name only. A single duty is marked as thin.",
"겸직·대행·교육·등록": "Concurrency, deputising, training, registration",
"겸임은 그 자체로 결함이 아니지만, 기록관리 업무가 다른 업무에 밀리면 순환이 잦은 것과 같은 결과가 됩니다. 그래서 겸직 여부와 순환 연수, 인수인계 기록을 함께 봅니다. 자리가 비었는데 직무대행이 없으면 결재·평가·공개 결정이 멈추므로 높음으로 남깁니다. 보수교육은 최근 2년 안의 이수 기록을 인정하고, 배치 현황은 등록과 보고가 모두 있어야 “올라갔다”고 봅니다. 이 도구는 대장에 적힌 글자만 세고 실제 재직·자격을 확인하지 않습니다.": "A concurrent post is not a defect in itself, but if records work is pushed behind other work the result is the same as rotating too often. So concurrency is read with rotation years and the handover record. A vacant post with no deputy stalls approval, appraisal and access decisions, so it is marked high. Refresher training counts within the last two years, and a posting counts as reported only when both registration and report are present. This tool counts what the register says and does not verify employment or qualification.",
"낮은 점수는 “이 자리가 비어 있는지 다시 보라”는 뜻입니다. 기관의 기록관리 지침과 정원 기준이 다르면 그 기준으로 다시 보아야 합니다. 이 도구는 감사나 인사 평가가 아니며, 사람의 근무 성적을 읽지도 판단하지도 않습니다.": "A low score means “look again at whether this post is empty”. Where institutional records guidance or establishment rules differ, judge against those. The tool is not an audit or a staff appraisal, and it neither reads nor judges anyone's performance.",
"기관별 기록물관리 전문요원 배치·정원·업무분장 대장을 여덟 신호로 판정하고, 비어 있는 자리와 그 자리가 비는 동안 멈추는 일을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a staffing register of records specialists on eight signals and points to empty posts and the work that stops while they stay empty. The register is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page",
"한빛문화재단 기록관": "Hanbit Culture Foundation",
"보완 필요": "Thin"
  };
  var RULES = [];
  var TITLE_EN = "Staffcheck — is anyone actually posted there?";
  var META_EN = {"og:locale": "en_US", "og:title": "Is anyone actually posted there?", "og:description": "Specialist posts, establishment, vacancies and duties judged on eight signals. Records offices in name only, named institution by institution.", "twitter:title": "Staffcheck — is anyone actually posted there?", "twitter:description": "No specialist, a post vacant for months, duties that are not records work — named institution by institution.", "og:image:alt": "Staffcheck screen — eight signals on a records specialist staffing register"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
