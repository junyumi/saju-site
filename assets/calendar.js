(() => {
  "use strict";

  const DAY_MS = 86_400_000;
  const MINUTE_MS = 60_000;
  const KST_OFFSET = 9 * 60 * MINUTE_MS;
  const TERM_MARGIN = 90 * MINUTE_MS;
  const RAD = Math.PI / 180;

  const elements = [
    { key: "wood", name: "목", hanja: "木", title: "목(木), 자라나는 힘", description: "봄에 올라오는 새싹처럼 시작과 성장을 상징합니다. 전통 풀이에서는 배움과 변화에 대한 호기심으로 읽기도 합니다." },
    { key: "fire", name: "화", hanja: "火", title: "화(火), 밝히는 힘", description: "여름의 햇빛과 불빛처럼 온기와 표현을 상징합니다. 전통 풀이에서는 열정과 서로를 밝히는 소통에 빗대어 설명합니다." },
    { key: "earth", name: "토", hanja: "土", title: "토(土), 받쳐 주는 힘", description: "씨앗이 기대어 자라는 흙처럼 안정과 돌봄을 상징합니다. 서로 다른 속도와 의견 사이에서 중심을 잡는 모습에 비유합니다." },
    { key: "metal", name: "금", hanja: "金", title: "금(金), 다듬는 힘", description: "가을에 가지를 정리하고 열매를 거두는 때처럼 판단과 정돈을 상징합니다. 무엇을 남기고 내려놓을지 정하는 모습과 연결됩니다." },
    { key: "water", name: "수", hanja: "水", title: "수(水), 흐르는 힘", description: "길을 만나면 돌아 나가는 물처럼 유연함과 깊이를 상징합니다. 관찰하고 생각을 모아 다음 방향을 찾는 모습에 빗댑니다." }
  ];

  const stems = [
    ["甲", "갑", "wood", "곧게 자라는 나무", "큰 나무에 빗대어 방향을 세우고 꾸준히 자라는 모습으로 풀이합니다.", "지금 오래 키워 보고 싶은 일은 무엇인가요?"],
    ["乙", "을", "wood", "길을 찾는 덩굴", "작은 풀이나 덩굴에 빗대어 주변의 환경을 살피며 유연하게 자라는 모습으로 풀이합니다.", "제약이 있을 때 내가 찾아낸 다른 길은 무엇인가요?"],
    ["丙", "병", "fire", "넓게 비추는 햇빛", "햇빛에 빗대어 생각을 밝게 드러내고 주변에 온기를 나누는 모습으로 풀이합니다.", "요즘 다른 사람과 나누고 싶은 생각은 무엇인가요?"],
    ["丁", "정", "fire", "오래 지키는 불빛", "촛불에 빗대어 가까운 곳을 섬세히 살피고 작은 온기를 지키는 모습으로 풀이합니다.", "내가 꾸준히 돌보고 있는 사람이나 일은 무엇인가요?"],
    ["戊", "무", "earth", "든든하게 받치는 산", "큰 산에 빗대어 중심을 잡고 서로 기대어 쉴 자리를 만드는 모습으로 풀이합니다.", "흔들릴 때 나를 붙들어 주는 기준은 무엇인가요?"],
    ["己", "기", "earth", "씨앗을 보듬는 흙", "밭의 흙에 빗대어 작은 가능성을 돌보고 차근차근 열매로 이어 가는 모습으로 풀이합니다.", "요즘 반복할수록 좋아지는 작은 습관은 무엇인가요?"],
    ["庚", "경", "metal", "벼리는 쇠", "두드려 다듬는 쇠에 빗대어 복잡한 일을 정리하고 기준을 세우는 모습으로 풀이합니다.", "지금 더 선명하게 정하고 싶은 기준은 무엇인가요?"],
    ["辛", "신", "metal", "정교하게 다듬은 금속", "다듬은 금속에 빗대어 작은 차이를 알아보고 섬세하게 완성해 가는 모습으로 풀이합니다.", "다른 사람은 놓치기 쉬운데 내가 잘 알아보는 것은 무엇인가요?"],
    ["壬", "임", "water", "넓게 흐르는 강", "큰 강에 빗대어 변화에 맞춰 시야를 넓히고 여러 갈래의 생각을 잇는 모습으로 풀이합니다.", "아직 가 보지 않은 방향 중 가장 궁금한 것은 무엇인가요?"],
    ["癸", "계", "water", "조용히 스며드는 비", "이슬이나 잔비에 빗대어 작은 변화를 알아채고 조용히 깊이를 더하는 모습으로 풀이합니다.", "서두르지 않을 때 비로소 알아차리는 것은 무엇인가요?"]
  ].map(([hanja, name, key, title, reading, question]) => ({ hanja, name, key, title, reading, question }));

  const branches = [
    ["子", "자", "water"], ["丑", "축", "earth"], ["寅", "인", "wood"], ["卯", "묘", "wood"],
    ["辰", "진", "earth"], ["巳", "사", "fire"], ["午", "오", "fire"], ["未", "미", "earth"],
    ["申", "신", "metal"], ["酉", "유", "metal"], ["戌", "술", "earth"], ["亥", "해", "water"]
  ].map(([hanja, name, key]) => ({ hanja, name, key }));

  const mod = (value, period) => ((value % period) + period) % period;

  // The 2026 HKO almanac lists 1 January 2026 as 戊戌 (cycle index 34).
  const ANCHOR_DAY = Date.UTC(2026, 0, 1);
  const ANCHOR_INDEX = 34;

  function pillarsForTerm(instant) {
    // US Naval Observatory's approximate apparent solar longitude algorithm.
    const daysSinceJ2000 = instant / DAY_MS + 2440587.5 - 2451545.0;
    const anomaly = mod(357.529 + 0.98560028 * daysSinceJ2000, 360);
    const mean = mod(280.459 + 0.98564736 * daysSinceJ2000, 360);
    const longitude = mod(mean + 1.915 * Math.sin(anomaly * RAD) + 0.020 * Math.sin(2 * anomaly * RAD), 360);
    const termMonth = Math.floor(mod(longitude - 315, 360) / 30);
    const localDate = new Date(instant + KST_OFFSET);
    const pastSpring = localDate.getUTCMonth() > 1 || longitude < 270 || longitude >= 315;
    const yearCycle = localDate.getUTCFullYear() - (pastSpring ? 4 : 5);
    const yearStem = mod(yearCycle, 10);
    return {
      year: [yearStem, mod(yearCycle, 12)],
      month: [mod(2 * yearStem + 2 + termMonth, 10), mod(termMonth + 2, 12)]
    };
  }

  function atKstDate(now) {
    return new Date(now.getTime() + KST_OFFSET).toISOString().slice(0, 10);
  }

  function validateDate({ year, month, day }, now = new Date()) {
    if (!Number.isInteger(year) || year < 1901 || year > Number(atKstDate(now).slice(0, 4))) return "year";
    if (!Number.isInteger(month) || month < 1 || month > 12) return "month";
    const date = new Date(Date.UTC(year, month - 1, day));
    if (!Number.isInteger(day) || date.getUTCDate() !== day || date.getUTCMonth() !== month - 1) return "day";
    if (date.toISOString().slice(0, 10) > atKstDate(now)) return "future";
    return null;
  }

  function read({ year, month, day, hour, minute }) {
    const midnight = Date.UTC(year, month - 1, day);
    const instant = midnight + ((hour ?? 12) * 60 + minute) * MINUTE_MS - KST_OFFSET;
    const term = pillarsForTerm(instant);
    const early = pillarsForTerm(hour === null ? midnight - KST_OFFSET - TERM_MARGIN : instant - TERM_MARGIN);
    const late = pillarsForTerm(hour === null ? midnight - KST_OFFSET + DAY_MS + TERM_MARGIN : instant + TERM_MARGIN);
    const yearBoundary = early.year[0] !== late.year[0];
    const monthBoundary = early.month[1] !== late.month[1];
    const dayCycle = ANCHOR_INDEX + Math.round((midnight - ANCHOR_DAY) / DAY_MS);
    const dayStem = mod(dayCycle, 10);
    let hourPair = null;
    // Treat late Zi as part of the next day's hour cycle while keeping the date's day pillar.
    if (hour !== null) {
      const hourBranch = Math.floor((hour + 1) / 2) % 12;
      const hourStem = mod((dayStem + (hour === 23 ? 1 : 0)) * 2 + hourBranch, 10);
      hourPair = [hourStem, hourBranch];
    }
    const pairs = [
      hour === null && yearBoundary ? null : term.year,
      hour === null && monthBoundary ? null : term.month,
      [dayStem, mod(dayCycle, 12)],
      hourPair
    ];
    const pillars = pairs.map(pair => pair ? [stems[pair[0]], branches[pair[1]]] : null);
    const counts = Object.fromEntries(elements.map(element => [element.key, 0]));
    const letters = pillars.filter(Boolean).flat();
    for (const letter of letters) counts[letter.key] += 1;
    return { pillars, counts, numberOfLetters: letters.length, reading: stems[dayStem], boundary: yearBoundary || monthBoundary };
  }

  const calendar = { elements, validateDate, atKstDate, read };
  if (typeof module !== "undefined" && module.exports) module.exports = calendar;
  else window.WolryeongCalendar = calendar;
})();
