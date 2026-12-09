/*!
 * samples.js — Staffcheck 표본 두 벌(손이 빈 대장 / 자리가 채워진 대장)을 한국어·영어로.
 * 표본은 전부 가상 기관이며 실제 배치 현황이 아니다.
 */

const HEAD_KO = "기관ID,기관명,기관유형,기록관구분,전문요원수,정원,현원,자격,공석기간,업무분장,겸직,순환,인수인계,대행,보수교육,등록,담당,비고";
const HEAD_EN = "Org ID,Institution,Type,Unit,Specialists,Posts,Filled,Qualification,Months vacant,Duties,Concurrent,Rotation,Handover,Deputy,Training,Register,Owner,Note";

export const SAMPLE_BAD_KO = `${HEAD_KO}
H-01,한빛시청 본청 기록관,지방자치단체,기록관,0,1,0,—,14개월,총무·회계 겸임,겸임,2년,미실시,미지정,2023 이수,미등록,김총무,전문요원 정원은 있으나 14개월째 공석
H-02,한빛시설관리공단 기록관,공공기관,기록관,1,1,1,전문요원 자격,없음,"기록물 정리, 이관",전담,4년,인수인계 완료,대행 지정,2025 이수,"등록, 보고",박기록,표본 가운데 기준을 갖춘 행
H-03,한빛도서관 자료관,공공기관,자료관,0,1,0,미보유,8개월,도서 대출·열람,겸임,3년,미실시,미지정,2022 이수,미등록,이사서,자료관인데 사서가 겸임
H-04,한빛구청 기록관,지방자치단체,기록관,1,2,1,전문요원 자격,8개월,"기록물 평가, 이관",전담,4년,인수인계 완료,대행 지정,2025 이수,"등록, 보고",최기록,정원 2명 중 1명만 재직
H-05,한빛교육지원청 기록관,교육청,기록관,0,1,0,—,20개월,기록물 정리,겸임,6년,미실시,미지정,2021 이수,미등록,장사무,20개월 공석·겸임
H-06,한빛보건소,지방자치단체,미설치,0,0,0,—,없음,민원·예방접종,겸임,3년,미실시,미지정,미이수,미등록,한보건,기록관 자체가 없음
H-07,한빛문화재단 기록관,공공기관,기록관,1,1,1,자격증,없음,"기록물 정리, 평가, 이관",전담,4년,인수인계 완료,대행 지정,2026 이수,등록,윤문화,등록만 하고 보고는 없음
H-08,한빛시설관리공단 기록관,공공기관,기록관,1,1,1,전문요원 자격,없음,"기록물 정리, 공개",전담,4년,인수인계 완료,대행 지정,2025 이수,"등록, 보고",박기록,같은 기관이 두 줄로 적힘
H-09,한빛농업기술센터 기록관,지방자치단체,기록관,0,1,0,전문요원 자격,6개월,"기록물 등록, 이관",겸임,3년,미실시,대행 지정,2024 이수,"등록, 보고",서농업,자격자는 있으나 자리가 비어 있음
H-10,한빛체육회 기록관,공공기관,기록관,1,1,1,—,없음,기록물 정리,전담,4년,인수인계 완료,대행 지정,2025 이수,"등록, 보고",정체육,자격 기재가 비어 있음`;

export const SAMPLE_CLEAN_KO = `${HEAD_KO}
H-01,한빛시청 본청 기록관,지방자치단체,기록관,1,1,1,전문요원 자격,없음,"기록물 정리, 평가, 이관",전담,4년,인수인계 완료,대행 지정,2025 이수,"등록, 보고",김기록,정원·현원 일치
H-02,한빛구청 기록관,지방자치단체,기록관,2,2,2,전문요원 자격,없음,"기록물 평가, 공개, 폐기",전담,3년,인수인계 완료,대행 지정,2026 이수,"등록, 보고",최기록,2명 체제
H-03,한빛교육지원청 기록관,교육청,기록관,1,1,1,전문요원 자격,없음,"기록물 정리, 등록, 이관",전담,5년,인수인계 완료,대행 지정,2025 이수,"등록, 보고",장기록,교육청 단독 배치
H-04,한빛시설관리공단 기록관,공공기관,기록관,1,1,1,전문요원 자격,없음,"기록물 정리, 보존, 열람",전담,4년,인수인계 완료,대행 지정,2026 이수,"등록, 보고",박기록,공단 기록관
H-05,한빛도서관 자료관,공공기관,자료관,1,1,1,전문요원 자격,없음,"기록물 정리, 공개",전담,4년,인수인계 완료,대행 지정,2025 이수,"등록, 보고",이기록,자료관 전담
H-06,한빛보건소 기록관,지방자치단체,기록관,1,1,1,전문요원 자격,없음,"기록물 등록, 보존",전담,3년,인수인계 완료,대행 지정,2026 이수,"등록, 보고",한기록,소규모 기관
H-07,한빛문화재단 기록관,공공기관,기록관,1,1,1,전문요원 자격,없음,"기록물 평가, 이관, 폐기",전담,4년,인수인계 완료,대행 지정,2025 이수,"등록, 보고",윤기록,재단 기록관
H-08,한빛농업기술센터 기록관,지방자치단체,기록관,1,1,1,전문요원 자격,없음,"기록물 정리, 등록, 공개",전담,5년,인수인계 완료,대행 지정,2026 이수,"등록, 보고",서기록,센터 기록관`;

export const SAMPLE_BAD_EN = `${HEAD_EN}
H-01,Hanbit City Hall records office,Local government,Records office,0,1,0,—,14 months,"General affairs, finance",Concurrent duty,2 years,Not done,Not designated,Attended 2023,Not registered,J. Kim,Vacant for 14 months with a post on the books
H-02,Hanbit Facilities Corporation records office,Public body,Records office,1,1,1,Certified records specialist,None,"Records arrangement, transfer",Dedicated,4 years,Handover done,Deputy designated,Attended 2025,"Registered, reported",P. Park,The one row that meets the baseline
H-03,Hanbit Library records centre,Public body,Records centre,0,1,0,Not certified,8 months,Library loans and reading,Concurrent duty,3 years,Not done,Not designated,Attended 2022,Not registered,S. Lee,A librarian covers it as an extra duty
H-04,Hanbit District Office records office,Local government,Records office,1,2,1,Certified records specialist,8 months,"Records appraisal, transfer",Dedicated,4 years,Handover done,Deputy designated,Attended 2025,"Registered, reported",C. Choi,One of two posts filled
H-05,Hanbit Education Office records office,Education office,Records office,0,1,0,—,20 months,Records arrangement,Concurrent duty,6 years,Not done,Not designated,Attended 2021,Not registered,J. Jang,Vacant 20 months and covered as an extra duty
H-06,Hanbit Health Centre,Local government,Not established,0,0,0,—,None,"Complaints, vaccination",Concurrent duty,3 years,Not done,Not designated,Not attended,Not registered,H. Han,No records unit at all
H-07,Hanbit Culture Foundation records office,Public body,Records office,1,1,1,Certificate,None,"Records arrangement, appraisal, transfer",Dedicated,4 years,Handover done,Deputy designated,Attended 2026,Registered,Y. Yoon,Registered but never reported
H-08,Hanbit Facilities Corporation records office,Public body,Records office,1,1,1,Certified records specialist,None,"Records arrangement, access",Dedicated,4 years,Handover done,Deputy designated,Attended 2025,"Registered, reported",P. Park,The same institution entered twice
H-09,Hanbit Agricultural Centre records office,Local government,Records office,0,1,0,Certified records specialist,6 months,"Records registration, transfer",Concurrent duty,3 years,Not done,Deputy designated,Attended 2024,"Registered, reported",S. Seo,Qualified person exists but the post is empty
H-10,Hanbit Sports Council records office,Public body,Records office,1,1,1,—,None,Records arrangement,Dedicated,4 years,Handover done,Deputy designated,Attended 2025,"Registered, reported",J. Jeong,Qualification left blank`;

export const SAMPLE_CLEAN_EN = `${HEAD_EN}
H-01,Hanbit City Hall records office,Local government,Records office,1,1,1,Certified records specialist,None,"Records arrangement, appraisal, transfer",Dedicated,4 years,Handover done,Deputy designated,Attended 2025,"Registered, reported",K. Kim,Posts and filled match
H-02,Hanbit District Office records office,Local government,Records office,2,2,2,Certified records specialist,None,"Records appraisal, access, disposal",Dedicated,3 years,Handover done,Deputy designated,Attended 2026,"Registered, reported",C. Choi,Two specialists
H-03,Hanbit Education Office records office,Education office,Records office,1,1,1,Certified records specialist,None,"Records arrangement, registration, transfer",Dedicated,5 years,Handover done,Deputy designated,Attended 2025,"Registered, reported",J. Jang,Single post in an education office
H-04,Hanbit Facilities Corporation records office,Public body,Records office,1,1,1,Certified records specialist,None,"Records arrangement, preservation, reading",Dedicated,4 years,Handover done,Deputy designated,Attended 2026,"Registered, reported",P. Park,Corporation records office
H-05,Hanbit Library records centre,Public body,Records centre,1,1,1,Certified records specialist,None,"Records arrangement, access",Dedicated,4 years,Handover done,Deputy designated,Attended 2025,"Registered, reported",S. Lee,Dedicated post in the records centre
H-06,Hanbit Health Centre records office,Local government,Records office,1,1,1,Certified records specialist,None,"Records registration, preservation",Dedicated,3 years,Handover done,Deputy designated,Attended 2026,"Registered, reported",H. Han,A small institution
H-07,Hanbit Culture Foundation records office,Public body,Records office,1,1,1,Certified records specialist,None,"Records appraisal, transfer, disposal",Dedicated,4 years,Handover done,Deputy designated,Attended 2025,"Registered, reported",Y. Yoon,Foundation records office
H-08,Hanbit Agricultural Centre records office,Local government,Records office,1,1,1,Certified records specialist,None,"Records arrangement, registration, access",Dedicated,5 years,Handover done,Deputy designated,Attended 2026,"Registered, reported",S. Seo,Centre records office`;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}
