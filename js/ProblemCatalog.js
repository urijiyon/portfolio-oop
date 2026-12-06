/**
 * ProblemCatalog — 내가 푼 문제 "전체 목록(원본)"을 관리하는 객체
 *
 * 책임
 *  - 문제를 추가하고, 원본 목록을 안전하게 보관한다.
 *  - 문제 수, 전체 태그 목록 같은 "목록 전체에 대한 정보"를 알려준다.
 *
 * 규칙
 *  - 같은 번호의 문제는 두 번 추가할 수 없다 (거부 시 기존 목록 그대로 유지).
 *  - 바깥에는 복사본만 주므로, 밖에서 배열을 바꿔도 원본은 안 바뀐다.
 *  - 목록은 항상 문제 번호 순서로 정렬해서 돌려준다.
 */
class ProblemCatalog {
  #problems = [];

  /** @param {Problem} problem */
  add(problem) {
    if (!(problem instanceof Problem)) {
      throw new Error("Problem 객체만 추가할 수 있습니다.");
    }
    if (this.#problems.some((p) => p.number === problem.number)) {
      throw new Error(`${problem.number}번 문제는 이미 등록되어 있습니다.`);
    }
    this.#problems.push(problem);
  }

  /**
   * 데이터 배열을 한 번에 등록한다.
   * 잘못된 항목은 건너뛰고, 어떤 항목이 왜 거부됐는지 errors로 돌려준다.
   */
  addAll(rawList) {
    const errors = [];
    for (const raw of rawList) {
      try {
        this.add(new Problem(raw));
      } catch (e) {
        errors.push(e.message);
      }
    }
    return errors;
  }

  /** 원본의 복사본을 번호 순으로 */
  getAll() {
    return [...this.#problems].sort((a, b) => a.number - b.number);
  }

  get count() {
    return this.#problems.length;
  }

  /** 등록된 문제들이 가진 태그를 중복 없이, 가나다순으로 */
  allTags() {
    const tags = new Set(this.#problems.flatMap((p) => p.tags));
    return [...tags].sort((a, b) => a.localeCompare(b, "ko"));
  }
}
