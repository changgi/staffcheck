import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, hasText, numOf, orgType, unitKind, certState, vacancyMonths,
  dutiesState, concurrentState, rotationState, handoverState, delegateState, trainingState,
  registerCoverage, classifyRow, rowVerdict, gradeOf, bandOf, toCsv, toJson, AXES, VERSION, RULE_DATE,
} from "../assets/staffcheck.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN, sample } from "../data/samples.js";

const run = (t, o) => analyze(t, o);
const row = (t, i = 0) => parseTable(t).rows[i];
const codes = (r) => r.findings.map((f) => f.code);
const finding = (r, code) => r.findings.find((f) => f.code === code);
const HEAD = "기관ID,기관명,기관유형,기록관구분,전문요원수,정원,현원,자격,공석기간,업무분장,겸직,순환,인수인계,대행,보수교육,등록,담당,비고";
const line = (over = {}) => {
  const base = {
    id: "H-1", org: "한빛시청 기록관", type: "지방자치단체", unit: "기록관", staff: "1", quota: "1", present: "1",
    cert: "전문요원 자격", vacancy: "없음", duties: "기록물 정리, 평가, 이관", concurrent: "전담", rotation: "4년",
    handover: "인수인계 완료", delegate: "대행 지정", training: "2025 이수", register: "등록, 보고", owner: "김기록", note: "",
  };
  const v = { ...base, ...over };
  return [v.id, v.org, v.type, v.unit, v.staff, v.quota, v.present, v.cert, v.vacancy, v.duties, v.concurrent,
    v.rotation, v.handover, v.delegate, v.training, v.register, v.owner, v.note]
    .map((c) => (/[",]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(",");
};
const one = (over, opt) => run(`${HEAD}\n${line(over)}`, opt);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"계약, 예산",H-01,기록관', ",")).toEqual(["계약, 예산", "H-01", "기록관"]);
  });
  it("탭도 읽는다", () => {
    expect(parseCsvLine("H-01\t한빛시청\t기록관", "\t")).toEqual(["H-01", "한빛시청", "기록관"]);
  });
  it("머리글 이름이 조금 달라도 알아본다", () => {
    const t = parseTable("기관코드,기관,유형,조직형태,전문요원,TO,재직,자격증,결원,분장,겸임,전보,업무인계,직무대리,교육,등록·보고,책임자\nH-1,한빛시청,지방자치단체,기록관,1,1,1,자격증,0,기록물 정리,전담,4년,완료,지정,2025 이수,등록,김기록");
    expect(t.ok).toBe(true);
    expect(t.rows[0].orgRaw).toBe("한빛시청");
    expect(t.rows[0].quotaRaw).toBe("1");
    expect(t.rows[0].delegateRaw).toBe("지정");
    expect(t.rows[0].registerRaw).toBe("등록");
  });
  it("머리글에 기관명도 ID도 없으면 header", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 표는 empty", () => {
    expect(parseTable("").error).toBe("empty");
    expect(parseTable(`${HEAD}\n`).error).toBe("empty");
  });
  it("행 번호는 1부터, 줄 번호는 머리글 다음부터 센다", () => {
    const t = parseTable(`${HEAD}\n${line()}\n${line({ id: "H-2" })}`);
    expect(t.rows.map((r) => [r.i, r.line])).toEqual([[1, 2], [2, 3]]);
  });
  it("없는 열은 건너뛴다", () => {
    const t = parseTable("기관명,전문요원수,정원\n한빛시청,1,1");
    expect(t.ok).toBe(true);
    expect(t.rows[0].orgRaw).toBe("한빛시청");
    expect(t.rows[0].dutiesRaw).toBe("");
  });
});

describe("값 해석", () => {
  it("전문요원 수를 숫자로 읽는다", () => {
    expect(numOf("2명")).toBe(2);
    expect(numOf("0")).toBe(0);
    expect(numOf("미배치")).toBe(0);
    expect(numOf("")).toBeNull();
    expect(numOf("1,200")).toBe(1200);
  });
  it("기관유형을 가른다", () => {
    expect(orgType("국가기관")).toBe("national");
    expect(orgType("지방자치단체")).toBe("local");
    expect(orgType("교육청")).toBe("education");
    expect(orgType("공공기관")).toBe("public");
    expect(orgType("")).toBeNull();
  });
  it("기록관 구분을 가른다", () => {
    expect(unitKind("기록관")).toBe("archive");
    expect(unitKind("자료관")).toBe("depository");
    expect(unitKind("특수기록관")).toBe("special");
    expect(unitKind("미설치")).toBe("none");
    expect(unitKind("")).toBeNull();
  });
  it("자격을 세 가지로 읽는다", () => {
    expect(certState("전문요원 자격")).toBe("ok");
    expect(certState("미보유")).toBe("none");
    expect(certState("")).toBe("blank");
  });
  it("공석 기간을 개월로 환산한다", () => {
    expect(vacancyMonths("14개월")).toBe(14);
    expect(vacancyMonths("2년")).toBe(24);
    expect(vacancyMonths("없음")).toBeNull();
    expect(vacancyMonths("6")).toBe(6);
  });
  it("업무분장에서 기록관리 업무를 센다", () => {
    expect(dutiesState("기록물 정리, 평가, 이관").count).toBe(3);
    expect(dutiesState("기록물 정리, 평가, 이관").state).toBe("ok");
    expect(dutiesState("기록물 정리").state).toBe("thin");
    expect(dutiesState("총무·회계 겸임").state).toBe("other");
    expect(dutiesState("").state).toBe("blank");
  });
  it("겸직을 읽는다", () => {
    expect(concurrentState("전담")).toBe("none");
    expect(concurrentState("겸임")).toBe("yes");
    expect(concurrentState("")).toBe("blank");
  });
  it("순환 연수를 기준선과 견준다", () => {
    expect(rotationState("4년").state).toBe("ok");
    expect(rotationState("2년").state).toBe("short");
    expect(rotationState("7년").state).toBe("long");
    expect(rotationState("18개월").state).toBe("short");
    expect(rotationState("7년", 10).state).toBe("ok");
  });
  it("인수인계·대행·교육·등록을 읽는다", () => {
    expect(handoverState("인수인계 완료")).toBe("ok");
    expect(handoverState("미실시")).toBe("missing");
    expect(delegateState("대행 지정")).toBe("ok");
    expect(delegateState("미지정")).toBe("missing");
    expect(trainingState("2025 이수").state).toBe("ok");
    expect(trainingState("2023 이수").state).toBe("overdue");
    expect(trainingState("미이수").state).toBe("missing");
    expect(registerCoverage("등록, 보고").count).toBe(2);
    expect(registerCoverage("등록").state).toBe("thin");
    expect(registerCoverage("미등록").state).toBe("missing");
  });
});

describe("행 판정", () => {
  it("전문요원 0명을 없음으로 본다", () => {
    const c = classifyRow(row(`${HEAD}\n${line({ staff: "0" })}`));
    expect(c.staffNone).toBe(true);
    expect(c.belowMin).toBe(false);
  });
  it("현원이 정원보다 적으면 미달", () => {
    const c = classifyRow(row(`${HEAD}\n${line({ staff: "1", quota: "2", present: "1" })}`));
    expect(c.underQuota).toBe(true);
  });
  it("공석 기준선은 바꿀 수 있다", () => {
    const t = `${HEAD}\n${line({ vacancy: "8개월" })}`;
    expect(classifyRow(row(t)).vacancyLong).toBe(true);
    expect(classifyRow(row(t), { vacancyMonths: 12 }).vacancyLong).toBe(false);
  });
  it("기준선보다 적은 인원을 짚는다", () => {
    const t = `${HEAD}\n${line({ staff: "1", quota: "1", present: "1" })}`;
    expect(classifyRow(row(t), { minStaff: 2 }).belowMin).toBe(true);
  });
  it("판정 이름을 돌려준다", () => {
    expect(rowVerdict(row(`${HEAD}\n${line()}`))).toBe("clear");
    expect(rowVerdict(row(`${HEAD}\n${line({ staff: "0", present: "0" })}`))).toBe("none");
    expect(rowVerdict(row(`${HEAD}\n${line({ unit: "미설치" })}`))).toBe("unit");
    expect(rowVerdict(row(`${HEAD}\n${line({ duties: "총무·회계" })}`))).toBe("duties");
  });
  it("같은 기관 두 줄을 짚는다", () => {
    const r = run(`${HEAD}\n${line()}\n${line()}`);
    expect(codes(r)).toContain("dup_org");
  });
  it("모두 0명이면 기관군 지적을 남긴다", () => {
    const rows = Array.from({ length: 4 }, () => line({ staff: "0", present: "0" })).join("\n");
    const r = run(`${HEAD}\n${rows}`);
    expect(codes(r)).toContain("staff_none_all");
  });
});

describe("표본", () => {
  it("손이 빈 표본은 53.4 D", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBe(53.4);
    expect(r.grade).toBe("D");
    expect(r.stats.rows).toBe(10);
    expect(r.findings.length).toBe(18);
  });
  it("지적은 높음 8·보통 6·낮음 4", () => {
    const r = run(SAMPLE_BAD_KO);
    expect([r.stats.highCount, r.stats.medCount, r.stats.lowCount]).toEqual([8, 6, 4]);
  });
  it("가장 약한 행과 평균", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.worst.score).toBe(30);
    expect(r.stats.avgRow).toBe(67.2);
  });
  it("전문요원 없음 5곳·장기 공석 5곳·미등록 4곳", () => {
    const r = run(SAMPLE_BAD_KO);
    expect([r.stats.noStaff, r.stats.vacancyLong, r.stats.noRegister]).toEqual([5, 5, 4]);
  });
  it("채워진 표본은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.stats.filledUnits).toBe(8);
  });
  it("영문 표본도 같은 수치", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(53.4);
    expect(run(SAMPLE_BAD_EN).findings.length).toBe(18);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("sample() 은 언어와 종류를 따른다", () => {
    expect(sample("bad", "ko")).toBe(SAMPLE_BAD_KO);
    expect(sample("clean", "en")).toBe(SAMPLE_CLEAN_EN);
  });
  it("축 여덟 개의 배점 합은 100", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(AXES.length).toBe(8);
  });
  it("기준선을 올리면 점수가 내려간다", () => {
    const base = run(SAMPLE_BAD_KO);
    const strict = run(SAMPLE_BAD_KO, { minStaff: 3 });
    expect(strict.score).toBeLessThan(base.score);
    expect(strict.options.minStaff).toBe(3);
  });
  it("규칙 날짜·버전을 남긴다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.ruleDate).toBe(RULE_DATE);
    expect(r.version).toBe(VERSION);
  });
  it("등급·구간 경계", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69.9)).toBe("poor");
  });
});

describe("내보내기", () => {
  it("CSV 머리글과 행 수", () => {
    const r = run(SAMPLE_BAD_KO);
    const csv = toCsv(r, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(11);
    expect(lines[0].startsWith("행,기관ID,기관명")).toBe(true);
    expect(lines[1]).toContain("한빛시청 본청 기록관");
    expect(csv).toContain('"기록물 정리, 이관"');
  });
  it("영문 CSV 머리글", () => {
    const csv = toCsv(run(SAMPLE_BAD_EN), "en");
    expect(csv.split("\n")[0]).toContain("Row,Org ID,Institution");
    expect(csv).toContain("no specialist");
  });
  it("JSON 은 점수·신호·행을 담는다", () => {
    const j = JSON.parse(toJson(run(SAMPLE_BAD_KO)));
    expect(j.tool).toBe("staffcheck");
    expect(j.score).toBe(53.4);
    expect(j.axes.length).toBe(8);
    expect(j.rows.length).toBe(10);
    expect(j.findings.length).toBe(18);
    expect(j.options.minStaff).toBe(1);
  });
  it("CSV 판정 이름이 비어 있지 않다", () => {
    const r = run(SAMPLE_BAD_KO);
    const csv = toCsv(r, "ko");
    expect(csv).toContain("전문요원 없음");
    expect(csv).toContain("정상");
  });
});
