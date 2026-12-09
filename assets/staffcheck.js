/*!
 * staffcheck.js — 기록물관리 전문요원 배치·정원·업무분장 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·toJson·toText·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기록물 관리에 관한 법률」 제41조는 대통령령으로 정하는 공공기관의 장이 기록물관리를
 *    담당하는 부서를 설치하고 기록물관리 전문요원을 배치하도록 하며, 전문요원의 자격·양성·배치에
 *    필요한 사항을 대통령령에 맡긴다. 배치 대상 기관과 인원의 하한은 시행령과 국가기록원 기준이
 *    정하므로, 이 도구는 기관이 정한 기준선(기본값: 기록관마다 1명 이상)을 화면에서 바꿔 견준다.
 *  · 전문요원이 비면 기록물의 평가·이관·공개·폐기를 판단할 사람이 없어진다. 그래서 이 도구는
 *    “몇 명인가”만이 아니라 공석 기간, 업무분장에 기록관리 업무가 들어 있는지, 겸직·잦은 순환으로
 *    업무가 끊기는지, 대행이 지정되어 있는지, 보수교육을 받았는지, 배치 현황이 등록·보고되는지를
 *    함께 센다.
 *  · 숫자 기준선(최소 전문요원 수·공석 경고 개월·순환 상한 연수)은 기관마다 다르므로 고정하지 않고
 *    화면에서 조정한다. 기본값은 이 도구의 선언이며 법정 기준이 아니다.
 *
 * 이 도구는 대장에 적힌 글자만 센다. 실제 재직·자격·교육 이수 여부는 판단하지 않는다.
 * 낮은 점수는 “이 자리가 비어 있는지 다시 보라”는 뜻이다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const RULE_YEAR = 2026;

export const DEFAULTS = { minStaff: 1, vacancyMonths: 6, rotationYears: 5 };

export const AXES = [
  { key: "identify", ko: "기관·기록관 식별", en: "Institution & unit", max: 10 },
  { key: "posting", ko: "배치·자격", en: "Posting & qualification", max: 16 },
  { key: "establishment", ko: "정원·공석", en: "Establishment & vacancy", max: 14 },
  { key: "duties", ko: "업무분장", en: "Assignment of duties", max: 14 },
  { key: "continuity", ko: "겸직·순환", en: "Continuity", max: 12 },
  { key: "delegation", ko: "대행·위임", en: "Deputising", max: 10 },
  { key: "training", ko: "교육·역량", en: "Training", max: 12 },
  { key: "register", ko: "등록·보고", en: "Register & reporting", max: 12 },
];

const COLS = {
  id: ["기관ID", "기관코드", "관리번호", "번호", "id", "org id", "code"],
  org: ["기관명", "기관", "기관명칭", "부서명", "org", "organisation", "organization", "institution"],
  type: ["기관유형", "유형", "기관종류", "설립구분", "type", "org type", "category"],
  unit: ["기록관구분", "기록관", "자료관", "조직형태", "설치구분", "unit", "records centre", "records center"],
  staff: ["전문요원수", "전문요원", "전문인력", "요원수", "specialists", "specialist count", "staff"],
  quota: ["정원", "전문요원정원", "posts", "post", "to", "quota", "authorised posts", "authorized posts"],
  present: ["현원", "재직", "재직인원", "present", "filled", "on strength"],
  cert: ["자격", "자격증", "전문요원자격", "qualification", "certificate", "certified"],
  vacancy: ["공석기간", "공석", "결원기간", "결원", "vacancy", "vacant period", "months vacant"],
  duties: ["업무분장", "분장", "담당업무", "직무", "duties", "assignment", "job"],
  concurrent: ["겸직", "겸임", "타업무", "concurrent", "double-hat", "concurrent duty"],
  rotation: ["순환", "순환보직", "전보", "재직기간", "rotation", "tenure"],
  handover: ["인수인계", "업무인계", "handover", "succession"],
  delegate: ["대행", "직무대리", "대행자", "deputy", "acting", "deputising"],
  training: ["보수교육", "교육이수", "역량교육", "교육", "training", "refresher"],
  register: ["등록", "배치등록", "현황등록", "등록·보고", "register", "registration", "reporting"],
  owner: ["담당", "책임자", "담당자", "owner", "lead", "responsible"],
  note: ["비고", "메모", "참고", "note", "remark", "comment"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");
const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.org === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      orgRaw: pick("org"),
      typeRaw: pick("type"),
      unitRaw: pick("unit"),
      staffRaw: pick("staff"),
      quotaRaw: pick("quota"),
      presentRaw: pick("present"),
      certRaw: pick("cert"),
      vacancyRaw: pick("vacancy"),
      dutiesRaw: pick("duties"),
      concurrentRaw: pick("concurrent"),
      rotationRaw: pick("rotation"),
      handoverRaw: pick("handover"),
      delegateRaw: pick("delegate"),
      trainingRaw: pick("training"),
      registerRaw: pick("register"),
      ownerRaw: pick("owner"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export function numOf(raw) {
  const s = norm(raw);
  if (!s) return null;
  if (/미배치|미임명|없|none|no\b|0명|zero/i.test(s) && !/\d/.test(s)) return 0;
  const m = s.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

export function orgType(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  if (/국가|중앙부처|중앙행정|ministry|national/i.test(s)) return "national";
  if (/지방자치|시청|도청|군청|구청|local/i.test(s)) return "local";
  if (/교육청|교육지원|학교|education/i.test(s)) return "education";
  if (/공공기관|공사|공단|위원회|준정부|public body|agency/i.test(s)) return "public";
  if (/대학|대학교|university|college/i.test(s)) return "university";
  return "other";
}

export function unitKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/미설치|없|미구성|not installed|not established|none/.test(s)) return "none";
  if (/특수\s*기록관|special/.test(s)) return "special";
  if (/자료관|records center|records centre|depository/.test(s)) return "depository";
  if (/기록관|archives|records office/.test(s)) return "archive";
  return "other";
}

export function certState(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "blank";
  if (/미보유|없|미취득|무자격|not certified|none|no\b/.test(s)) return "none";
  if (/전문요원|자격증|자격\s*보유|certificat|certified|qualified|yes/.test(s)) return "ok";
  if (/교육\s*중|준비|pending|in progress/.test(s)) return "pending";
  return "other";
}

export function vacancyMonths(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/(\d+(?:\.\d+)?)\s*(년|개월|달|month|year)/i);
  if (m) return Number(m[1]) * (/년|year/i.test(m[2]) ? 12 : 1);
  if (/없|충원|filled|none|0/.test(low(s))) return 0;
  const n = numOf(s);
  return n == null ? null : n;
}

const DUTY_CORE = [
  [/기록물?\s*(정리|분류|편철)|arrang|classif/i, "arrange"],
  [/평가|심의|appraisal/i, "appraise"],
  [/이관|인수|transfer/i, "transfer"],
  [/공개|비공개|재분류|access|declass/i, "access"],
  [/폐기|처분|disposal|destroy/i, "dispose"],
  [/보존|서고|보존환경|preserv|stack/i, "preserve"],
  [/등록|목록|기술|색인|regist|catalog/i, "register"],
  [/열람|민원\s*제공|reading|reference/i, "serve"],
];

const DUTY_OTHER = /총무|회계|예산|민원|인사|시설|홍보|비서|차량|급여|계약|자산|경리|general affairs|finance|budget|complaint|vaccination|hr|facilities|pr\b/i;

export function dutiesState(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { count: 0, tokens: [], other: false, state: "blank" };
  const tokens = DUTY_CORE.filter(([rx]) => rx.test(raw)).map(([, k]) => k);
  const other = DUTY_OTHER.test(raw);
  const state = tokens.length === 0 ? (other ? "other" : "unclear") : tokens.length === 1 ? "thin" : "ok";
  return { count: tokens.length, tokens, other, state };
}

export function concurrentState(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "blank";
  if (/전담|전임|겸직\s*없|겸임\s*없|dedicated|full-time|none/.test(s)) return "none";
  if (/겸직|겸임|타업무|겸무|동시|concurrent|double/.test(s)) return "yes";
  return "other";
}

export function rotationState(raw, limit = DEFAULTS.rotationYears) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { state: "blank", years: null };
  if (/없|고정|장기|미실시|none|fixed|long/i.test(s) && !/\d/.test(s)) return { state: "fixed", years: null };
  const m = s.match(/(\d+(?:\.\d+)?)\s*(년|개월|year|month)/i);
  const years = m ? Number(m[1]) * (/개월|month/i.test(m[2]) ? 1 / 12 : 1) : numOf(s);
  if (years == null) return { state: "other", years: null };
  if (years > limit) return { state: "long", years };
  if (years <= 2) return { state: "short", years };
  return { state: "ok", years };
}

export function handoverState(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "blank";
  if (/미실시|없|안\s*함|not done|none|no\b/.test(s)) return "missing";
  if (/인수인계|인계|인수|handover|succession|완료/.test(s)) return "ok";
  return "other";
}

export function delegateState(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "blank";
  if (/미지정|미정|없|공석|not designated|none|no\b/.test(s)) return "missing";
  if (/대행|직무대리|대리|지정|deputy|acting|designated/.test(s)) return "ok";
  return "other";
}

export function trainingState(raw, year = RULE_YEAR) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { state: "blank", year: null };
  const m = s.match(/(20\d\d)/);
  const y = m ? Number(m[1]) : null;
  if (/미이수|미수료|미참석|not attended|none|no\b/i.test(s)) return { state: "missing", year: y };
  if (/이수|수료|참석|완료|attended|completed/i.test(s)) {
    if (y != null && y < year - 1) return { state: "overdue", year: y };
    return { state: "ok", year: y };
  }
  return { state: "other", year: y };
}

const REG_TOKENS = [
  [/등록|register|recorded/i, "registered"],
  [/보고|통보|보고서|report/i, "reported"],
];

export function registerCoverage(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { count: 0, tokens: [], state: "blank" };
  if (/미등록|미보고|not registered|none|no\b/i.test(s)) return { count: 0, tokens: [], state: "missing" };
  const tokens = REG_TOKENS.filter(([rx]) => rx.test(raw)).map(([, k]) => k);
  return { count: tokens.length, tokens, state: tokens.length >= 2 ? "ok" : tokens.length === 1 ? "thin" : "other" };
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, opt = {}) {
  const o = { ...DEFAULTS, ...opt };
  const staffRaw = numOf(row.staffRaw);
  const quota = numOf(row.quotaRaw);
  const present = numOf(row.presentRaw);
  const staff = staffRaw != null ? staffRaw : (present != null ? present : null);
  const vacancy = vacancyMonths(row.vacancyRaw);
  const duties = dutiesState(row.dutiesRaw);
  const concurrent = concurrentState(row.concurrentRaw);
  const rotation = rotationState(row.rotationRaw, o.rotationYears);
  const handover = handoverState(row.handoverRaw);
  const delegate = delegateState(row.delegateRaw);
  const training = trainingState(row.trainingRaw);
  const register = registerCoverage(row.registerRaw);
  const cert = certState(row.certRaw);
  const unit = unitKind(row.unitRaw);
  const type = orgType(row.typeRaw);
  const short = staff != null && quota != null && present != null ? present < quota : false;

  return {
    staff, quota, present, vacancy, duties, concurrent, rotation, handover, delegate,
    training, register, cert, unit, type,
    staffMissing: staff == null,
    staffNone: staff === 0,
    belowMin: staff != null && staff > 0 && staff < o.minStaff,
    underQuota: present != null && quota != null && present < quota,
    quotaMissing: quota == null,
    certMissing: cert === "none",
    certBlank: cert === "blank",
    vacancyLong: vacancy != null && vacancy >= o.vacancyMonths,
    vacancySome: vacancy != null && vacancy > 0 && vacancy < o.vacancyMonths,
    unitMissing: unit === "none",
    unitBlank: unit == null,
    typeMissing: type == null,
    dutiesMissing: duties.state === "blank",
    dutiesOther: duties.state === "other",
    dutiesThin: duties.state === "thin" || duties.state === "unclear",
    concurrentYes: concurrent === "yes",
    concurrentBlank: concurrent === "blank",
    rotationShort: rotation.state === "short",
    rotationLong: rotation.state === "long",
    rotationBlank: rotation.state === "blank",
    handoverMissing: handover === "missing" || handover === "blank",
    delegateMissing: delegate === "missing" || (delegate === "blank" && (staff === 0 || vacancy != null && vacancy >= o.vacancyMonths)),
    delegateBlank: delegate === "blank",
    trainingOverdue: training.state === "overdue",
    trainingMissing: training.state === "missing",
    trainingBlank: training.state === "blank",
    registerMissing: register.state === "missing" || register.state === "blank",
    registerThin: register.state === "thin" || register.state === "other",
    orgMissing: !hasText(row.orgRaw),
    idMissing: !hasText(row.id),
    ownerMissing: !hasText(row.ownerRaw),
    _short: short,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text, opt = {}) {
  const o = { ...DEFAULTS, ...opt };
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = Math.max(v, f.data[k] || 0);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r, o);

    /* 1 — 기관·기록관 식별 */
    if (c.orgMissing) { flag("identify", r.i); add("org_missing", "high", r.i); }
    if (c.unitBlank) { flag("identify", r.i); add("unit_blank", "med", r.i, { sample: r.orgRaw }); }
    else if (c.unitMissing) { flag("identify", r.i); add("unit_missing", "high", r.i, { sample: r.orgRaw }); }
    if (c.typeMissing) { flag("identify", r.i); add("type_missing", "low", r.i, { sample: r.orgRaw }); }
    if (c.idMissing) { flag("identify", r.i); add("id_missing", "low", r.i, { sample: r.orgRaw }); }

    /* 2 — 배치·자격 */
    if (c.staffNone) { flag("posting", r.i); add("staff_none", "high", r.i, { sample: r.orgRaw }); }
    else if (c.staffMissing) { flag("posting", r.i); add("staff_missing", "high", r.i, { sample: r.orgRaw }); }
    else if (c.belowMin) { flag("posting", r.i); add("staff_below_min", "med", r.i, { sample: r.orgRaw, min: o.minStaff }); }
    if (c.certMissing) { flag("posting", r.i); add("cert_missing", "high", r.i, { sample: r.orgRaw }); }
    else if (c.certBlank) { flag("posting", r.i); add("cert_blank", "med", r.i, { sample: r.orgRaw }); }

    /* 3 — 정원·공석 */
    if (c.vacancyLong) { flag("establishment", r.i); add("vacancy_long", "high", r.i, { sample: r.orgRaw, months: c.vacancy }); }
    else if (c.vacancySome) { flag("establishment", r.i); add("vacancy_some", "med", r.i, { sample: r.orgRaw, months: c.vacancy }); }
    if (c.underQuota) { flag("establishment", r.i); add("under_quota", "high", r.i, { sample: r.orgRaw, quota: c.quota, present: c.present }); }
    if (c.quotaMissing) { flag("establishment", r.i); add("quota_missing", "med", r.i, { sample: r.orgRaw }); }

    /* 4 — 업무분장 */
    if (c.dutiesMissing) { flag("duties", r.i); add("duties_missing", "high", r.i, { sample: r.orgRaw }); }
    else if (c.dutiesOther) { flag("duties", r.i); add("duties_other", "high", r.i, { sample: r.dutiesRaw }); }
    else if (c.dutiesThin) { flag("duties", r.i); add("duties_thin", "low", r.i, { sample: r.dutiesRaw }); }

    /* 5 — 겸직·순환 */
    if (c.concurrentYes) { flag("continuity", r.i); add("concurrent", "med", r.i, { sample: r.concurrentRaw }); }
    else if (c.concurrentBlank) { flag("continuity", r.i); add("concurrent_blank", "low", r.i, { sample: r.orgRaw }); }
    if (c.rotationShort) { flag("continuity", r.i); add("rotation_short", "med", r.i, { sample: r.rotationRaw }); }
    else if (c.rotationLong) { flag("continuity", r.i); add("rotation_long", "low", r.i, { sample: r.rotationRaw, limit: o.rotationYears }); }
    if (c.handoverMissing) { flag("continuity", r.i); add("handover_missing", "med", r.i, { sample: r.orgRaw }); }

    /* 6 — 대행·위임 */
    if (c.delegateMissing) { flag("delegation", r.i); add("delegate_missing", "high", r.i, { sample: r.orgRaw }); }
    else if (c.delegateBlank) { flag("delegation", r.i); add("delegate_blank", "med", r.i, { sample: r.orgRaw }); }

    /* 7 — 교육·역량 */
    if (c.trainingOverdue) { flag("training", r.i); add("training_overdue", "med", r.i, { sample: r.trainingRaw }); }
    else if (c.trainingMissing) { flag("training", r.i); add("training_missing", "high", r.i, { sample: r.trainingRaw }); }
    else if (c.trainingBlank) { flag("training", r.i); add("training_blank", "low", r.i, { sample: r.orgRaw }); }

    /* 8 — 등록·보고 */
    if (c.registerMissing) { flag("register", r.i); add("register_missing", "med", r.i, { sample: r.orgRaw }); }
    else if (c.registerThin) { flag("register", r.i); add("register_thin", "low", r.i, { sample: r.registerRaw }); }
    if (c.ownerMissing) { flag("register", r.i); add("owner_missing", "low", r.i, { sample: r.orgRaw }); }
  }

  /* 같은 기관이 두 줄 */
  const seen = new Map();
  for (const r of rows) {
    if (!hasText(r.orgRaw)) continue;
    const key = low(r.orgRaw);
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(r.i);
  }
  for (const [, list] of seen) if (list.length > 1) for (const i of list) add("dup_org", "low", i, { sample: rows[i - 1].orgRaw });

  /* 기관군 수준 — 전부 비어 있거나 전부 미등록 */
  const classes = rows.map((r) => classifyRow(r, o));
  if (rows.length >= 4 && classes.every((c) => c.staffNone)) {
    for (const r of rows) flag("posting", r.i);
    add("staff_none_all", "high", null, { n: rows.length });
  }
  if (rows.length >= 4 && classes.every((c) => c.vacancyLong || c.staffNone)) {
    for (const r of rows) flag("establishment", r.i);
    add("vacancy_all", "high", null, { n: rows.length });
  }
  if (rows.length >= 4 && classes.every((c) => c.registerMissing)) {
    for (const r of rows) flag("register", r.i);
    add("register_none", "med", null, { n: rows.length });
  }
  if (rows.length >= 4 && classes.every((c) => c.dutiesOther || c.dutiesMissing)) {
    for (const r of rows) flag("duties", r.i);
    add("duties_none", "high", null, { n: rows.length });
  }
  if (rows.length >= 4 && classes.every((c) => c.delegateMissing || c.delegateBlank)) {
    for (const r of rows) flag("delegation", r.i);
    add("delegate_none", "med", null, { n: rows.length });
  }

  const axes = {};
  for (const a of AXES) {
    const den = rows.length;
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r, o);
    let lost = 0;
    if (c.orgMissing) lost += 6;
    if (c.unitMissing) lost += 5;
    else if (c.unitBlank) lost += 3;
    if (c.typeMissing) lost += 1;
    if (c.idMissing) lost += 1;
    if (c.staffNone) lost += 20;
    else if (c.staffMissing) lost += 16;
    else if (c.belowMin) lost += 8;
    if (c.certMissing) lost += 8;
    else if (c.certBlank) lost += 4;
    if (c.vacancyLong) lost += 8;
    else if (c.vacancySome) lost += 3;
    if (c.underQuota) lost += 8;
    if (c.quotaMissing) lost += 3;
    if (c.dutiesMissing) lost += 8;
    else if (c.dutiesOther) lost += 8;
    else if (c.dutiesThin) lost += 3;
    if (c.concurrentYes) lost += 4;
    else if (c.concurrentBlank) lost += 2;
    if (c.rotationShort) lost += 3;
    else if (c.rotationLong) lost += 2;
    if (c.handoverMissing) lost += 3;
    if (c.delegateMissing) lost += 5;
    else if (c.delegateBlank) lost += 2;
    if (c.trainingOverdue) lost += 4;
    else if (c.trainingMissing) lost += 5;
    else if (c.trainingBlank) lost += 1;
    if (c.registerMissing) lost += 3;
    else if (c.registerThin) lost += 1;
    if (c.ownerMissing) lost += 1;
    rowScore.push({
      i: r.i,
      title: r.orgRaw ? `${r.orgRaw}${r.unitRaw ? ` · ${r.unitRaw}` : ""}` : (r.id || `#${r.i}`),
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      identify: c.orgMissing || c.unitBlank || c.unitMissing || c.typeMissing || c.idMissing,
      posting: c.staffNone || c.staffMissing || c.belowMin || c.certMissing || c.certBlank,
      establishment: c.vacancyLong || c.vacancySome || c.underQuota || c.quotaMissing,
      duties: c.dutiesMissing || c.dutiesOther || c.dutiesThin,
      continuity: c.concurrentYes || c.concurrentBlank || c.rotationShort || c.rotationLong || c.handoverMissing,
      delegation: c.delegateMissing || c.delegateBlank,
      training: c.trainingOverdue || c.trainingMissing || c.trainingBlank,
      register: c.registerMissing || c.registerThin || c.ownerMissing,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    noStaff: classes.filter((c) => c.staffNone).length,
    underQuota: classes.filter((c) => c.underQuota).length,
    vacancyLong: classes.filter((c) => c.vacancyLong).length,
    certMissing: classes.filter((c) => c.certMissing).length,
    dutiesOther: classes.filter((c) => c.dutiesOther || c.dutiesMissing).length,
    concurrent: classes.filter((c) => c.concurrentYes).length,
    noDelegate: classes.filter((c) => c.delegateMissing).length,
    trainingOverdue: classes.filter((c) => c.trainingOverdue || c.trainingMissing).length,
    noRegister: classes.filter((c) => c.registerMissing).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    staffTotal: classes.reduce((s, c) => s + (c.staff || 0), 0),
    filledUnits: classes.filter((c) => c.quota != null && c.present != null && c.quota > 0 && c.present >= c.quota).length,
    noUnit: classes.filter((c) => c.unitMissing).length,
    staffNeeded: classes.reduce((s, c) => s + Math.max(0, (c.quota || 0) - (c.present != null ? c.present : 0)), 0),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, options: o, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, opt = {}) {
  const c = classifyRow(row, opt);
  if (c.orgMissing) return "identity";
  if (c.unitMissing) return "unit";
  if (c.staffNone || c.staffMissing) return "none";
  if (c.belowMin || c.underQuota) return "under";
  if (c.certMissing) return "cert";
  if (c.vacancyLong) return "vacant";
  if (c.dutiesMissing || c.dutiesOther) return "duties";
  if (c.delegateMissing) return "delegate";
  if (c.concurrentYes || c.rotationShort) return "continuity";
  if (c.trainingMissing || c.trainingOverdue) return "training";
  if (c.registerMissing) return "register";
  if (c.dutiesThin || c.certBlank || c.handoverMissing || c.trainingBlank || c.registerThin) return "thin";
  return "clear";
}

const CSV_LABELS = {
  ko: {
    head: ["행", "기관ID", "기관명", "기관유형", "기록관구분", "전문요원수", "정원", "현원", "자격", "공석기간", "업무분장", "겸직", "순환", "인수인계", "대행", "보수교육", "등록", "담당", "비고", "판정", "행 점수"],
    verdict: { identity: "기관·기록관 미비", unit: "기록관 미설치", none: "전문요원 없음", under: "정원 미달", cert: "자격 없음", vacant: "장기 공석", duties: "업무분장 아님", delegate: "대행 없음", continuity: "겸직·잦은 순환", training: "교육 미이수", register: "미등록", thin: "보완 필요", clear: "정상" },
  },
  en: {
    head: ["Row", "Org ID", "Institution", "Type", "Unit", "Specialists", "Posts", "Filled", "Qualification", "Months vacant", "Duties", "Concurrent", "Rotation", "Handover", "Deputy", "Training", "Register", "Owner", "Note", "Verdict", "Row score"],
    verdict: { identity: "no institution or unit", unit: "no records unit", none: "no specialist", under: "below establishment", cert: "no qualification", vacant: "long vacancy", duties: "not records work", delegate: "no deputy", continuity: "concurrent or short rotation", training: "training overdue", register: "not registered", thin: "thin", clear: "clear" },
  },
};

export function toCsv(r, lang = "ko", opt = {}) {
  const L = CSV_LABELS[lang === "en" ? "en" : "ko"];
  const lines = [L.head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.id, row.orgRaw, row.typeRaw, row.unitRaw, row.staffRaw, row.quotaRaw,
      row.presentRaw, row.certRaw, row.vacancyRaw, row.dutiesRaw, row.concurrentRaw, row.rotationRaw,
      row.handoverRaw, row.delegateRaw, row.trainingRaw, row.registerRaw, row.ownerRaw, row.noteRaw,
      L.verdict[rowVerdict(row, opt)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}

export function toJson(r, opt = {}) {
  return JSON.stringify({
    tool: "staffcheck",
    version: r.version,
    ruleDate: r.ruleDate,
    options: r.options || { ...DEFAULTS, ...opt },
    score: r.score,
    grade: r.grade,
    band: r.band,
    axes: AXES.map((a) => ({ key: a.key, ko: a.ko, en: a.en, value: r.axes[a.key], max: a.max })),
    stats: r.stats,
    findings: r.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows, data: f.data })),
    rows: r.rows.map((row) => ({
      row: row.i,
      id: row.id,
      org: row.orgRaw,
      type: row.typeRaw,
      unit: row.unitRaw,
      specialists: row.staffRaw,
      posts: row.quotaRaw,
      filled: row.presentRaw,
      qualification: row.certRaw,
      vacant: row.vacancyRaw,
      duties: row.dutiesRaw,
      concurrent: row.concurrentRaw,
      rotation: row.rotationRaw,
      handover: row.handoverRaw,
      deputy: row.delegateRaw,
      training: row.trainingRaw,
      register: row.registerRaw,
      owner: row.ownerRaw,
      note: row.noteRaw,
      verdict: rowVerdict(row, r.options || opt),
      rowScore: (r.rowScore.find((x) => x.i === row.i) || {}).score,
    })),
  }, null, 2);
}
