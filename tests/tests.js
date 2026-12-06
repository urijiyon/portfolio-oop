/**
 * 확인 사례 (테스트)
 * 각 사례는 [분류, 이름, 입력/조건, 예상 결과, 실행 함수]로 구성됩니다.
 * 실행 함수가 에러 없이 끝나면 PASS, 에러가 나면 FAIL입니다.
 */

function assert(condition, message) {
  if (!condition) throw new Error(message || "assert 실패");
}
function assertThrows(fn, includes) {
  try {
    fn();
  } catch (e) {
    if (includes && !e.message.includes(includes)) {
      throw new Error(`에러는 났지만 메시지가 다름: ${e.message}`);
    }
    return e.message;
  }
  throw new Error("에러가 나야 하는데 나지 않음");
}

/** 테스트마다 새 목록을 만든다 (테스트끼리 서로 영향 X) */
function makeCatalog() {
  const c = new ProblemCatalog();
  c.addAll([
    { number: 2739, title: "구구단", tags: ["수학", "구현"] },
    { number: 2884, title: "알람 시계", tags: ["수학", "사칙연산"] },
    { number: 10807, title: "개수 세기", tags: ["구현"] },
  ]);
  return c;
}

const TESTS = [
  // ───────── 정상 동작 ─────────
  ["정상", "실제 데이터 9문제가 모두 등록된다",
    "data.js의 SOLVED_PROBLEMS", "9문제 등록, 거부 0건",
    () => {
      const c = new ProblemCatalog();
      const errors = c.addAll(SOLVED_PROBLEMS);
      assert(errors.length === 0, `거부된 항목: ${errors}`);
      assert(c.count === 9, `count=${c.count}`);
    }],
  ["정상", "태그 '구현'을 고르면 구현 문제만 남는다",
    "setTag('구현')", "2739, 10807",
    () => {
      const c = makeCatalog();
      const f = new ProblemFilter(c.allTags());
      assert(f.setTag("구현") === true);
      const nums = f.apply(c.getAll()).map((p) => p.number);
      assert(nums.join() === "2739,10807", nums.join());
    }],
  ["정상", "검색어로 제목·번호를 찾는다",
    "setKeyword('시계'), setKeyword('108')", "2884 / 10807",
    () => {
      const c = makeCatalog();
      const f = new ProblemFilter(c.allTags());
      f.setKeyword("시계");
      assert(f.apply(c.getAll()).map((p) => p.number).join() === "2884");
      f.setKeyword("108");
      assert(f.apply(c.getAll()).map((p) => p.number).join() === "10807");
    }],
  ["정상", "검색어 + 태그를 함께 적용한다 (AND)",
    "setTag('수학') + setKeyword('구구')", "2739만",
    () => {
      const c = makeCatalog();
      const f = new ProblemFilter(c.allTags());
      f.setTag("수학");
      f.setKeyword("구구");
      assert(f.apply(c.getAll()).map((p) => p.number).join() === "2739");
    }],
  ["정상", "목표 진행률을 문제 수로 계산한다",
    "Goal(100), 현재 9", "9%",
    () => {
      const g = new Goal("백준 100문제 풀기", 100);
      assert(g.percentOf(9) === 9);
      assert(g.isAchieved(9) === false);
    }],

  // ───────── 경계·예외 ─────────
  ["경계", "검색 결과가 없으면 빈 배열",
    "setKeyword('없는문제')", "[] (화면엔 안내 문구)",
    () => {
      const c = makeCatalog();
      const f = new ProblemFilter(c.allTags());
      f.setKeyword("없는문제");
      assert(f.apply(c.getAll()).length === 0);
    }],
  ["경계", "빈 목록이어도 오류 없이 동작",
    "문제 0개인 Catalog", "count 0, 태그 [], 결과 []",
    () => {
      const c = new ProblemCatalog();
      const f = new ProblemFilter(c.allTags());
      assert(c.count === 0 && c.allTags().length === 0 && f.apply(c.getAll()).length === 0);
    }],
  ["경계", "목표를 넘겨도 진행률은 100%에서 멈춤",
    "Goal(100), 현재 130", "100%, 달성",
    () => {
      const g = new Goal("백준 100문제 풀기", 100);
      assert(g.percentOf(130) === 100 && g.isAchieved(130) === true);
      assert(g.percentOf(0) === 0);
    }],
  ["예외", "제목이 비어 있으면 Problem 생성 거부",
    "{number: 1000, title: '   '}", "에러",
    () => assertThrows(() => new Problem({ number: 1000, title: "   " }), "제목")],
  ["예외", "번호가 0·음수·소수·문자면 거부",
    "number: 0, -5, 1.5, '1000'", "모두 에러",
    () => {
      for (const n of [0, -5, 1.5, "1000"]) {
        assertThrows(() => new Problem({ number: n, title: "A+B" }), "번호");
      }
    }],
  ["예외", "목표 개수가 0이면 Goal 생성 거부",
    "new Goal('x', 0)", "에러",
    () => assertThrows(() => new Goal("x", 0), "목표 개수")],

  // ───────── 상태 유지 ─────────
  ["상태 유지", "중복 번호 추가를 거부하고 기존 목록 유지",
    "2739 한 번 더 add", "에러, count 3 그대로, 제목도 그대로",
    () => {
      const c = makeCatalog();
      assertThrows(() => c.add(new Problem({ number: 2739, title: "가짜" })), "이미 등록");
      assert(c.count === 3);
      assert(c.getAll().find((p) => p.number === 2739).title === "구구단");
    }],
  ["상태 유지", "잘못된 데이터가 섞여도 올바른 것만 등록",
    "정상 1 + 제목없음 1 + 중복 1", "1개 등록, 거부 2건",
    () => {
      const c = new ProblemCatalog();
      const errors = c.addAll([
        { number: 1000, title: "A+B" },
        { number: 1001, title: "" },
        { number: 1000, title: "A+B 중복" },
      ]);
      assert(c.count === 1 && errors.length === 2, `count=${c.count}, errors=${errors.length}`);
    }],
  ["상태 유지", "없는 태그 선택은 거부하고 이전 태그 유지",
    "setTag('수학') → setTag('그래프')", "false 반환, tag는 '수학' 그대로",
    () => {
      const c = makeCatalog();
      const f = new ProblemFilter(c.allTags());
      f.setTag("수학");
      assert(f.setTag("그래프") === false);
      assert(f.tag === "수학");
    }],
  ["상태 유지", "조건 해제(clear)하면 원래 전체 목록",
    "태그+검색 적용 → clear()", "3문제 전부, isActive false",
    () => {
      const c = makeCatalog();
      const f = new ProblemFilter(c.allTags());
      f.setTag("구현");
      f.setKeyword("개수");
      assert(f.apply(c.getAll()).length === 1);
      f.clear();
      assert(f.apply(c.getAll()).length === 3 && f.isActive === false);
    }],
  ["상태 유지", "필터링해도 원본 목록은 안 바뀜",
    "apply 후 반환 배열 비우기", "catalog.count 3 그대로",
    () => {
      const c = makeCatalog();
      const f = new ProblemFilter(c.allTags());
      f.setTag("구현");
      const result = f.apply(c.getAll());
      result.length = 0;
      c.getAll().pop();
      assert(c.count === 3 && c.getAll().length === 3);
    }],
  ["상태 유지", "Problem은 만든 뒤 값이 바뀌지 않음",
    "p.tags.push('해킹'), p.number = 1", "태그·번호 그대로",
    () => {
      const p = new Problem({ number: 2739, title: "구구단", tags: ["수학"] });
      try { p.tags.push("해킹"); } catch (e) { /* frozen 배열이라 에러 가능 */ }
      try { p.number = 1; } catch (e) { /* getter만 있어서 에러 가능 */ }
      assert(p.tags.join() === "수학" && p.number === 2739);
    }],

  // ───────── 확장·변경 ─────────
  ["확장", "새 문제·새 태그를 추가하면 태그 목록과 목표가 자동 반영",
    "1000번 'A+B' #입출력 추가", "count 4, 태그에 '입출력', 진행률 4%",
    () => {
      const c = makeCatalog();
      c.add(new Problem({ number: 1000, title: "A+B", tags: ["입출력"] }));
      assert(c.count === 4);
      assert(c.allTags().includes("입출력"));
      assert(new Goal("x", 100).percentOf(c.count) === 4);
      assert(c.getAll()[0].number === 1000, "번호순 정렬");
    }],
];
