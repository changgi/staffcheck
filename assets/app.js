/*!
 * app.js — Staffcheck 화면. 셈은 staffcheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, toJson, AXES, classifyRow, rowVerdict, DEFAULTS, RULE_YEAR } from "./staffcheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const UNIT = {
  ko: { archive: "기록관", depository: "자료관", special: "특수기록관", none: "미설치", other: "기타" },
  en: { archive: "Records office", depository: "Records centre", special: "Special archives", none: "Not established", other: "Other" },
};

const T = {
  ko: {
    ready: (s) => `기관 ${NF.format(s.stats.rows)}곳 · 정원 충족 ${NF.format(s.stats.filledUnits)} · 전문요원 없음 ${NF.format(s.stats.noStaff)} · 장기 공석 ${NF.format(s.stats.vacancyLong)} · 기준 ${s.ruleDate}`,
    empty: "기록물관리 배치 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 기관명(또는 기관ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 여덟 신호`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 사람이 바뀔 때 같은 자리가 다시 비지 않도록 인수인계를 남기는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      org_missing: { title: () => "기관명이 없습니다", text: (d) => `${NF.format(d.n)}행에 기관명이 없습니다. 어느 기관의 자리인지 남지 않으면 배치 현황으로 쓸 수 없습니다.` },
      id_missing: { title: () => "기관ID가 없습니다", text: (d) => `${NF.format(d.n)}행에 기관ID가 없습니다. 기관코드가 있으면 같은 기관을 여러 해에 걸쳐 견줄 수 있습니다.` },
      unit_blank: { title: () => "기록관 구분이 비어 있습니다", text: (d) => `${NF.format(d.n)}행에 기록관·자료관 구분이 없습니다(예: “${d.sample || "—"}”). 구분에 따라 배치 기준이 달라집니다.` },
      unit_missing: { title: () => "기록관이 설치되지 않았습니다", text: (d) => `${NF.format(d.n)}곳이 “미설치”입니다(예: “${d.sample || "—"}”). 기록물을 맡을 부서 자체가 없으면 전문요원을 배치할 자리도 없습니다.` },
      type_missing: { title: () => "기관유형이 없습니다", text: (d) => `${NF.format(d.n)}행에 기관유형이 없습니다(예: “${d.sample || "—"}”). 국가기관·지방자치단체·교육청·공공기관에 따라 배치 기준이 다릅니다.` },
      staff_none: { title: () => "전문요원이 없습니다", text: (d) => `${NF.format(d.n)}곳에 기록물관리 전문요원이 0명입니다(예: “${d.sample || "—"}”). 평가·이관·공개·폐기를 판단할 사람이 없는 자리입니다.` },
      staff_missing: { title: () => "전문요원 수가 적히지 않았습니다", text: (d) => `${NF.format(d.n)}행에 전문요원 수가 없습니다(예: “${d.sample || "—"}”). 0명인지 모르는 것인지 구분되지 않습니다.` },
      staff_below_min: { title: () => "기준선보다 적습니다", text: (d) => `${NF.format(d.n)}곳이 기관이 정한 기준선 ${NF.format(d.min)}명보다 적습니다(예: “${d.sample || "—"}”). 기준선은 위 입력칸에서 바꿀 수 있습니다.` },
      cert_missing: { title: () => "전문요원 자격이 없습니다", text: (d) => `${NF.format(d.n)}곳의 자격란이 “미보유”입니다(예: “${d.sample || "—"}”). 기록물관리 전문요원 자격 없이 그 자리를 채우면 법정 배치로 보기 어렵습니다.` },
      cert_blank: { title: () => "자격이 적히지 않았습니다", text: (d) => `${NF.format(d.n)}행의 자격란이 비어 있습니다(예: “${d.sample || "—"}”). 자격증 종류와 취득 연도를 함께 적어 주세요.` },
      vacancy_long: { title: () => "오래 비어 있는 자리입니다", text: (d) => `${NF.format(d.n)}곳이 ${NF.format(d.months || 0)}개월째 공석입니다(예: “${d.sample || "—"}”). 기준선(기본 6개월)을 넘으면 업무가 멈춘 자리로 봅니다.` },
      vacancy_some: { title: () => "공석이 있습니다", text: (d) => `${NF.format(d.n)}곳이 ${NF.format(d.months || 0)}개월 공석입니다(예: “${d.sample || "—"}”). 채용 절차가 진행 중인지 확인해 비고에 남기세요.` },
      under_quota: { title: () => "정원보다 적게 채워졌습니다", text: (d) => `${NF.format(d.n)}곳의 현원이 정원보다 적습니다(예: “${d.sample || "—"}”). 정원은 있는데 사람이 없으면 그만큼 업무가 다른 사람에게 얹힙니다.` },
      quota_missing: { title: () => "정원이 적히지 않았습니다", text: (d) => `${NF.format(d.n)}행에 정원이 없습니다(예: “${d.sample || "—"}”). 정원이 없으면 몇 명이어야 하는지 견줄 기준이 없습니다.` },
      duties_missing: { title: () => "업무분장이 없습니다", text: (d) => `${NF.format(d.n)}행에 업무분장이 없습니다(예: “${d.sample || "—"}”). 어떤 기록관리 업무를 맡았는지 남아야 배치가 증명됩니다.` },
      duties_other: { title: () => "기록관리 업무가 아닙니다", text: (d) => `${NF.format(d.n)}곳의 업무분장에 기록물 정리·평가·이관·공개·폐기가 없습니다(예: “${d.sample || "—"}”). 이름만 기록관이고 실제로는 다른 업무를 맡은 자리입니다.` },
      duties_thin: { title: () => "업무분장이 한 가지만입니다", text: (d) => `${NF.format(d.n)}곳은 기록관리 업무가 한 항목뿐입니다(예: “${d.sample || "—"}”). 평가·이관·공개 가운데 무엇을 맡는지 함께 적으세요.` },
      concurrent: { title: () => "다른 업무를 겸합니다", text: (d) => `${NF.format(d.n)}곳이 겸임입니다(예: “${d.sample || "—"}”). 겸임은 나쁘지 않지만 겸임 업무와 기록관리 업무의 비중을 비고에 남겨야 합니다.` },
      concurrent_blank: { title: () => "겸직 여부가 적히지 않았습니다", text: (d) => `${NF.format(d.n)}행에 겸직란이 비어 있습니다(예: “${d.sample || "—"}”). 전담인지 겸임인지에 따라 배치의 무게가 달라집니다.` },
      rotation_short: { title: () => "너무 자주 바뀝니다", text: (d) => `${NF.format(d.n)}곳의 순환이 2년 이하입니다(예: “${d.sample || "—"}”). 기록관리 업무는 한 해 주기로 도는 일이 많아 2년이면 손에 익기 전에 떠납니다.` },
      rotation_long: { title: () => "한 사람에게 오래 묶여 있습니다", text: (d) => `${NF.format(d.n)}곳의 재직이 ${NF.format(d.limit)}년을 넘습니다(예: “${d.sample || "—"}”). 그 사람이 없을 때를 대비한 인수인계 문서가 필요합니다.` },
      handover_missing: { title: () => "인수인계가 없습니다", text: (d) => `${NF.format(d.n)}곳에 인수인계 기록이 없습니다(예: “${d.sample || "—"}”). 사람이 바뀔 때 무엇을 어디까지 했는지 남지 않습니다.` },
      delegate_missing: { title: () => "대행이 지정되지 않았습니다", text: (d) => `${NF.format(d.n)}곳은 자리가 비었는데 직무대행이 없습니다(예: “${d.sample || "—"}”). 결재·평가·공개 결정이 멈춥니다.` },
      delegate_blank: { title: () => "대행란이 비어 있습니다", text: (d) => `${NF.format(d.n)}행에 대행란이 비어 있습니다(예: “${d.sample || "—"}”). “해당 없음”인지 “미지정”인지 적어 주세요.` },
      training_overdue: { title: () => "보수교육이 오래됐습니다", text: (d) => `${NF.format(d.n)}곳의 보수교육이 ${NF.format(RULE_YEAR - 1)}년 이전입니다(예: “${d.sample || "—"}”). 제도와 판정 기준이 바뀌므로 최근 2년 안의 이수 기록이 필요합니다.` },
      training_missing: { title: () => "보수교육을 받지 않았습니다", text: (d) => `${NF.format(d.n)}곳이 “미이수”입니다(예: “${d.sample || "—"}”). 새로 배치된 사람이라면 다음 교육 일정을 비고에 적으세요.` },
      training_blank: { title: () => "교육 이력이 없습니다", text: (d) => `${NF.format(d.n)}행에 보수교육란이 비어 있습니다(예: “${d.sample || "—"}”). 이수 연도를 적으면 다음 주기를 계산할 수 있습니다.` },
      register_missing: { title: () => "배치 현황이 등록되지 않았습니다", text: (d) => `${NF.format(d.n)}곳의 배치 현황이 등록·보고되지 않았습니다(예: “${d.sample || "—"}”). 대장만 있고 위로 올라가지 않으면 정원 조정의 근거가 없습니다.` },
      register_thin: { title: () => "등록과 보고 가운데 하나만 있습니다", text: (d) => `${NF.format(d.n)}행은 “${d.sample || "—"}”만 있습니다. 등록한 뒤 상급기관에 보고한 날짜를 함께 적으세요.` },
      owner_missing: { title: () => "담당이 없습니다", text: (d) => `${NF.format(d.n)}행에 담당이 없습니다(예: “${d.sample || "—"}”). 이 대장을 최신으로 유지할 사람이 정해져야 합니다.` },
      dup_org: { title: () => "같은 기관이 두 줄", text: (d) => `${NF.format(d.n)}행은 기관명이 같은 줄이 둘 이상입니다(“${d.sample || "—"}”). 본청과 소속기관을 나눈 것인지, 같은 기관을 두 번 적은 것인지 확인하세요.` },
      staff_none_all: { title: () => "전문요원이 한 명도 없습니다", text: (d) => `${NF.format(d.n)}곳 모두 전문요원이 0명입니다. 한 곳이라도 먼저 채워 견줄 기준을 만들고, 나머지는 겸임 대행이라도 지정하세요.` },
      vacancy_all: { title: () => "모든 자리가 비어 있습니다", text: (d) => `${NF.format(d.n)}곳 가운데 채워진 자리가 없습니다. 정원 조정 요구의 근거로 이 대장을 그대로 올릴 수 있습니다.` },
      register_none: { title: () => "등록된 배치가 하나도 없습니다", text: (d) => `${NF.format(d.n)}곳 가운데 배치 현황이 등록된 곳이 없습니다. 기관별 인원과 공석을 표 하나로 모아 등록부터 시작하세요.` },
      duties_none: { title: () => "기록관리 업무를 맡은 곳이 없습니다", text: (d) => `${NF.format(d.n)}곳 모두 업무분장에 기록관리 업무가 없습니다. 이름만 기록관인 조직이 여럿이라는 뜻입니다.` },
      delegate_none: { title: () => "대행이 한 곳도 없습니다", text: (d) => `${NF.format(d.n)}곳 모두 직무대행이 지정되지 않았습니다. 결재가 필요한 날 한 곳은 정해 두어야 합니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 사람이 바뀔 때를 대비한 인수인계 문서입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      identify: "기관명·기관유형·기록관 구분을 먼저 채웁니다. 기록관이 없는 기관은 “미설치”로 적고, 설치 계획이 있는지 비고에 남깁니다.",
      posting: "빈 자리는 채용 공고 일정과 함께 적고, 채우기 전까지는 자격을 갖춘 사람을 직무대행으로 지정합니다. 자격증 종류와 취득 연도를 함께 적습니다.",
      establishment: "정원과 현원을 같은 해 기준으로 맞춰 적고, 공석이 6개월을 넘으면 그 사유를 비고에 남깁니다. 정원 조정이 필요하면 이 대장이 근거가 됩니다.",
      duties: "업무분장에 기록물 정리·평가·이관·공개·폐기 가운데 무엇을 맡는지 항목으로 적습니다. 다른 업무와 겸임이면 비중을 함께 적습니다.",
      continuity: "순환 주기와 인수인계 시점을 함께 적습니다. 2년 이하로 자주 바뀌는 자리는 인수인계 문서를 표준 서식으로 남기세요.",
      delegation: "자리가 비어 있는 기관에는 직무대행을 이름으로 지정하고, 대행 기간과 권한 범위를 적습니다.",
      training: "최근 2년 안의 보수교육 이수 연도를 적고, 다음 교육 일정을 비고에 둡니다. 새로 배치된 사람은 첫해 교육을 먼저 잡습니다.",
      register: "배치 현황을 등록한 뒤 상급기관 보고일을 함께 적습니다. 반기마다 같은 대장을 다시 넣어 공석이 늘었는지 봅니다.",
    },
    report: (r) => [
      `기관 ${NF.format(r.stats.rows)}곳의 기록물관리 전문요원 배치를 기관·기록관 식별, 배치·자격, 정원·공석, 업무분장, 겸직·순환, 대행·위임, 교육·역량, 등록·보고의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}, 기준선 최소 ${NF.format(r.options.minStaff)}명·공석 ${NF.format(r.options.vacancyMonths)}개월·순환 ${NF.format(r.options.rotationYears)}년).`,
      `전문요원이 없는 기관은 ${NF.format(r.stats.noStaff)}곳, 정원보다 적게 채워진 기관은 ${NF.format(r.stats.underQuota)}곳, 6개월을 넘겨 비어 있는 기관은 ${NF.format(r.stats.vacancyLong)}곳입니다. 자격이 없는 기관은 ${NF.format(r.stats.certMissing)}곳입니다.`,
      `업무분장에 기록관리 업무가 없는 기관은 ${NF.format(r.stats.dutiesOther)}곳, 겸임인 기관은 ${NF.format(r.stats.concurrent)}곳, 직무대행이 없는 기관은 ${NF.format(r.stats.noDelegate)}곳입니다. 보수교육이 2년을 넘긴 기관은 ${NF.format(r.stats.trainingOverdue)}곳, 배치 현황이 등록되지 않은 기관은 ${NF.format(r.stats.noRegister)}곳입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 기관 평균은 ${d1(r.stats.avgRow)}점입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 글자만 셉니다. 실제 재직·자격·교육 이수 여부는 판단하지 않으며, 배치 기준선은 화면에서 바꾼 값입니다. 배치 의무는 「공공기록물 관리에 관한 법률」 제41조와 그 시행령, 국가기록원 기준을 따르며, 기관의 기록관리 지침이 다르면 그 지침이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedCsv: "CSV를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedTxt: "TXT를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “배치·자격”은 전문요원이 없거나 정원·자격이 빠진 행, “정원·공석”은 공석이 길거나 현원이 모자란 행, “업무분장”은 기록관리 업무가 없거나 한 항목뿐인 행, “겸직·대행”은 겸임·잦은 순환·대행 없음, “등록·보고”는 배치 현황이 등록되지 않은 행입니다.` : "—"),
    band: {
      ready: "자리가 채워진 대장 — 남은 것은 인수인계와 교육 주기",
      partial: "비어 가는 자리가 섞인 대장 — 공석과 업무분장부터",
      poor: "이름만 남은 기록관 — 사람과 업무분장부터",
    },
    verdict: { identity: "기관·기록관 없음", unit: "기록관 미설치", none: "전문요원 없음", under: "정원 미달", cert: "자격 없음", vacant: "장기 공석", duties: "업무분장 아님", delegate: "대행 없음", continuity: "겸직·잦은 순환", training: "교육 미이수", register: "미등록", thin: "보완 필요", clear: "정상" },
    unitCell: (k) => (k ? UNIT.ko[k] || k : "—"),
    staffCell: (c) => `${c.present == null ? "—" : NF.format(c.present)} / ${c.quota == null ? "—" : NF.format(c.quota)}`,
    filledKpi: (a, b) => `${NF.format(a)} / ${NF.format(b)}`,
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} institutions · at establishment ${NF.format(s.stats.filledUnits)} · no specialist ${NF.format(s.stats.noStaff)} · long vacancy ${NF.format(s.stats.vacancyLong)} · rules ${s.ruleDate}`,
    empty: "Waiting for a staffing register.",
    noDoc: "No register to check.",
    badHeader: "No institution (or org ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v) => `rules ${v} · eight signals`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is recording a handover so the same post does not empty again when the person changes.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      org_missing: { title: () => "No institution name", text: (d) => `${NF.format(d.n)} rows name no institution. Without knowing whose post this is, the register cannot show a posting.` },
      id_missing: { title: () => "No org ID", text: (d) => `${NF.format(d.n)} rows carry no org ID. An institution code lets the same body be compared across years.` },
      unit_blank: { title: () => "Records unit left blank", text: (d) => `${NF.format(d.n)} rows do not say records office or records centre (e.g. “${d.sample || "—"}”). The posting baseline differs by unit type.` },
      unit_missing: { title: () => "No records unit", text: (d) => `${NF.format(d.n)} institutions are marked “not established” (e.g. “${d.sample || "—"}”). Without a unit there is no post to fill.` },
      type_missing: { title: () => "No institution type", text: (d) => `${NF.format(d.n)} rows give no type (e.g. “${d.sample || "—"}”). National, local, education and public bodies follow different baselines.` },
      staff_none: { title: () => "No specialist", text: (d) => `${NF.format(d.n)} institutions have zero records specialists (e.g. “${d.sample || "—"}”). No one is there to decide appraisal, transfer, access or disposal.` },
      staff_missing: { title: () => "Specialist count not stated", text: (d) => `${NF.format(d.n)} rows do not say how many specialists there are (e.g. “${d.sample || "—"}”). Zero and unknown cannot be told apart.` },
      staff_below_min: { title: () => "Below your baseline", text: (d) => `${NF.format(d.n)} institutions are below the baseline of ${NF.format(d.min)} (e.g. “${d.sample || "—"}”). Change the baseline in the fields above.` },
      cert_missing: { title: () => "No specialist qualification", text: (d) => `${NF.format(d.n)} institutions mark the qualification as “not certified” (e.g. “${d.sample || "—"}”). A post filled without the records specialist qualification is hard to count as a lawful posting.` },
      cert_blank: { title: () => "Qualification left blank", text: (d) => `${NF.format(d.n)} rows leave the qualification blank (e.g. “${d.sample || "—"}”). Record the certificate and the year it was obtained.` },
      vacancy_long: { title: () => "Post empty too long", text: (d) => `${NF.format(d.n)} institutions have been vacant ${NF.format(d.months || 0)} months (e.g. “${d.sample || "—"}”). Past the baseline (6 months by default) the work has stopped.` },
      vacancy_some: { title: () => "Post is vacant", text: (d) => `${NF.format(d.n)} institutions are ${NF.format(d.months || 0)} months vacant (e.g. “${d.sample || "—"}”). Note whether recruitment is under way.` },
      under_quota: { title: () => "Filled below establishment", text: (d) => `${NF.format(d.n)} institutions have fewer staff than posts (e.g. “${d.sample || "—"}”). Posts without people push the work onto someone else.` },
      quota_missing: { title: () => "Establishment not stated", text: (d) => `${NF.format(d.n)} rows give no establishment (e.g. “${d.sample || "—"}”). Without it there is nothing to measure the staffing against.` },
      duties_missing: { title: () => "No assignment of duties", text: (d) => `${NF.format(d.n)} rows give no duties (e.g. “${d.sample || "—"}”). The records work assigned is what proves the posting.` },
      duties_other: { title: () => "Not records work", text: (d) => `${NF.format(d.n)} institutions assign no arrangement, appraisal, transfer, access or disposal (e.g. “${d.sample || "—"}”). The post carries the name but does other work.` },
      duties_thin: { title: () => "Only one records duty", text: (d) => `${NF.format(d.n)} institutions list a single records duty (e.g. “${d.sample || "—"}”). Add which of appraisal, transfer and access is included.` },
      concurrent: { title: () => "Held with another job", text: (d) => `${NF.format(d.n)} institutions are concurrent posts (e.g. “${d.sample || "—"}”). Concurrency is not wrong, but the share of records work needs recording.` },
      concurrent_blank: { title: () => "Concurrency not stated", text: (d) => `${NF.format(d.n)} rows leave the concurrency field blank (e.g. “${d.sample || "—"}”). Dedicated and concurrent weigh differently.` },
      rotation_short: { title: () => "Rotated too often", text: (d) => `${NF.format(d.n)} institutions rotate within two years (e.g. “${d.sample || "—"}”). Records work runs on an annual cycle, so two years ends before it is learned.` },
      rotation_long: { title: () => "One person too long", text: (d) => `${NF.format(d.n)} institutions exceed ${NF.format(d.limit)} years in post (e.g. “${d.sample || "—"}”). A handover document is needed for the day they leave.` },
      handover_missing: { title: () => "No handover", text: (d) => `${NF.format(d.n)} institutions record no handover (e.g. “${d.sample || "—"}”). When the person changes, nothing says how far the work went.` },
      delegate_missing: { title: () => "No deputy designated", text: (d) => `${NF.format(d.n)} institutions are vacant with no deputy (e.g. “${d.sample || "—"}”). Approval, appraisal and access decisions stall.` },
      delegate_blank: { title: () => "Deputy field left blank", text: (d) => `${NF.format(d.n)} rows leave the deputy field blank (e.g. “${d.sample || "—"}”). Say whether it is “not applicable” or “not designated”.` },
      training_overdue: { title: () => "Refresher training is old", text: (d) => `${NF.format(d.n)} institutions last trained before ${NF.format(RULE_YEAR - 1)} (e.g. “${d.sample || "—"}”). Rules and appraisal criteria change, so the last two years matter.` },
      training_missing: { title: () => "Training not attended", text: (d) => `${NF.format(d.n)} institutions are marked “not attended” (e.g. “${d.sample || "—"}”). For a new posting, note the next course in the remark.` },
      training_blank: { title: () => "No training record", text: (d) => `${NF.format(d.n)} rows leave the training field blank (e.g. “${d.sample || "—"}”). The year attended lets the next cycle be calculated.` },
      register_missing: { title: () => "Posting not registered", text: (d) => `${NF.format(d.n)} institutions neither register nor report the posting (e.g. “${d.sample || "—"}”). Without a report upward, a register cannot support a change of establishment.` },
      register_thin: { title: () => "Registered or reported, not both", text: (d) => `${NF.format(d.n)} rows record only “${d.sample || "—"}”. Add the date it was reported to the supervising body.` },
      owner_missing: { title: () => "No owner", text: (d) => `${NF.format(d.n)} rows name no owner (e.g. “${d.sample || "—"}”). Someone must be named to keep the register current.` },
      dup_org: { title: () => "Same institution twice", text: (d) => `${NF.format(d.n)} rows repeat an institution (“${d.sample || "—"}”). Check whether a headquarters and a branch were split, or the body entered twice.` },
      staff_none_all: { title: () => "No specialist anywhere", text: (d) => `All ${NF.format(d.n)} institutions have zero specialists. Fill one first to create a comparison, and designate a deputy elsewhere.` },
      vacancy_all: { title: () => "Every post is empty", text: (d) => `None of the ${NF.format(d.n)} institutions has a filled post. This register is the evidence for a request to adjust establishment.` },
      register_none: { title: () => "No posting registered", text: (d) => `None of the ${NF.format(d.n)} institutions registers its posting. Bring staff and vacancies into one table and start there.` },
      duties_none: { title: () => "No institution does records work", text: (d) => `None of the ${NF.format(d.n)} institutions assigns records work. Several are records offices in name only.` },
      delegate_none: { title: () => "No deputy anywhere", text: (d) => `None of the ${NF.format(d.n)} institutions designates a deputy. One must be named for the days approval is needed.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a handover document for when the person changes.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      identify: "Fill institution, type and unit first. Mark institutions with no unit as “not established” and note any plan to create one.",
      posting: "Add the recruitment schedule for empty posts, and designate a qualified deputy until the post is filled. Record the certificate and the year obtained.",
      establishment: "Record establishment and filled posts for the same year, and note why a post has been vacant past six months. This register becomes the evidence for adjusting establishment.",
      duties: "List which of arrangement, appraisal, transfer, access and disposal the post handles. Where it is concurrent, record the share of records work.",
      continuity: "Record the rotation cycle and the handover point. For posts that change within two years, keep the handover in a standard form.",
      delegation: "Name a deputy for each vacant institution and record the period and scope of authority.",
      training: "Record the year of refresher training within the last two years and note the next course. For a new posting, book the first-year course.",
      register: "Register the posting, then record the date it was reported upward. Run the same register each half year to see whether vacancies grew.",
    },
    report: (r) => [
      `The posting of records specialists in ${NF.format(r.stats.rows)} institutions was judged on institution and unit, posting and qualification, establishment and vacancy, assignment of duties, continuity, deputising, training and registration (rules ${r.ruleDate}; baseline ${NF.format(r.options.minStaff)} specialist, ${NF.format(r.options.vacancyMonths)} months vacant, ${NF.format(r.options.rotationYears)} years rotation).`,
      `${NF.format(r.stats.noStaff)} institutions have no specialist, ${NF.format(r.stats.underQuota)} are filled below establishment and ${NF.format(r.stats.vacancyLong)} have been vacant past six months. ${NF.format(r.stats.certMissing)} have no qualified holder.`,
      `${NF.format(r.stats.dutiesOther)} institutions assign no records work, ${NF.format(r.stats.concurrent)} are concurrent posts and ${NF.format(r.stats.noDelegate)} have no deputy. ${NF.format(r.stats.trainingOverdue)} last trained more than two years ago and ${NF.format(r.stats.noRegister)} do not register the posting.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average institution scores ${d1(r.stats.avgRow)}. The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the register says. It does not verify employment, qualification or training, and the baseline is the value set on screen. The duty to post specialists follows article 41 of the Public Records Management Act, its decree and National Archives criteria; institutional records guidance prevails where it differs. This page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedCsv: "CSV saved.",
    savedJson: "JSON saved.",
    savedTxt: "TXT saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Posting and qualification” means no specialist, below establishment or missing qualification; “establishment and vacancy” a long vacancy or unfilled post; “duties” no records work or a single duty; “continuity and deputy” a concurrent post, short rotation or no deputy; “registration” a posting never registered.` : "—"),
    band: {
      ready: "Posts filled — what remains is handover and the training cycle",
      partial: "Some posts emptying — start with vacancies and duties",
      poor: "Records offices in name only — start with people and duties",
    },
    verdict: { identity: "no institution or unit", unit: "no records unit", none: "no specialist", under: "below establishment", cert: "no qualification", vacant: "long vacancy", duties: "not records work", delegate: "no deputy", continuity: "concurrent or short rotation", training: "training overdue", register: "not registered", thin: "thin", clear: "clear" },
    unitCell: (k) => (k ? UNIT.en[k] || k : "—"),
    staffCell: (c) => `${c.present == null ? "—" : NF.format(c.present)} / ${c.quota == null ? "—" : NF.format(c.quota)}`,
    filledKpi: (a, b) => `${NF.format(a)} / ${NF.format(b)}`,
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function readOpts() {
  const num = (sel, fallback) => {
    const v = Number($(sel).value);
    return Number.isFinite(v) && v >= 0 ? v : fallback;
  };
  return {
    minStaff: num("#opt-min", DEFAULTS.minStaff),
    vacancyMonths: num("#opt-vac", DEFAULTS.vacancyMonths),
    rotationYears: num("#opt-rot", DEFAULTS.rotationYears),
  };
}

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-unit"]) $(id).textContent = "0";
  for (const id of ["#k-filled", "#k-worst"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, readOpts());
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-filled").textContent = t.filledKpi(r.stats.filledUnits, r.stats.rows);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-unit").textContent = NF.format(r.stats.noUnit);
}

function flagsOf(row) {
  const s = {};
  const c = classifyRow(row, state && state.options ? state.options : DEFAULTS);
  s.staff = c.staffNone || c.staffMissing || c.belowMin || c.underQuota || c.certMissing || c.certBlank;
  s.vacant = c.vacancyLong || c.vacancySome || c.underQuota || c.quotaMissing;
  s.duties = c.dutiesMissing || c.dutiesOther || c.dutiesThin;
  s.run = c.concurrentYes || c.concurrentBlank || c.rotationShort || c.rotationLong || c.handoverMissing || c.delegateMissing || c.delegateBlank || c.trainingOverdue || c.trainingMissing || c.trainingBlank;
  s.record = c.registerMissing || c.registerThin || c.ownerMissing;
  return s;
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row, r.options);
    const c = classifyRow(row, r.options);
    const who = clip(row.orgRaw || row.id || "—", 26);
    const cells = [
      [who, ""],
      [t.unitCell(c.unit), c.unitMissing || c.unitBlank ? "bad" : ""],
      [t.staffCell(c), c.staffNone || c.underQuota || c.belowMin ? "bad" : ""],
      [clip(row.dutiesRaw, 20) || "—", flagsOf(row).duties ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function txtReport() {
  if (!state || state.ok === false) return "";
  const head = EN ? ["Staffcheck — records specialist posting", `Rules ${state.ruleDate} · verdict ${state.score.toFixed(1)} ${state.grade}`, ""] : ["Staffcheck — 기록물관리 전문요원 배치 점검", `규칙 ${state.ruleDate} · 판정 ${state.score.toFixed(1)} ${state.grade}`, ""];
  const body = t.report(state).map((l, i) => `${i + 1}. ${l}`);
  const findings = state.findings.map((f) => {
    const { title, text } = findingText(f);
    return `- [${t.sev[f.severity]}] ${title} — ${text}`;
  });
  return [...head, ...body, "", EN ? "Findings" : "지적 사항", ...findings, ""].join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  for (const id of ["#opt-min", "#opt-vac", "#opt-rot"]) {
    $(id).addEventListener("change", () => {
      if (state && state.ok !== false) run();
    });
  }

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("staffcheck-report.txt", txtReport(), "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("staffcheck-register.csv", toCsv(state, EN ? "en" : "ko", state.options), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("staffcheck-report.json", toJson(state, state.options), "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
