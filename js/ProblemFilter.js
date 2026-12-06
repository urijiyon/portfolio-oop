/**
 * ProblemFilter — "지금 어떤 조건으로 보고 있는지(검색어, 선택한 태그)"를 관리하는 객체
 *
 * 책임
 *  - 현재 검색어와 선택된 태그를 기억한다.
 *  - 문제 목록을 받아서 조건에 맞는 것만 골라 "새 배열"로 돌려준다 (원본은 건드리지 않음).
 *  - 실제로 "이 문제가 조건에 맞는지" 판단은 Problem 객체에게 물어본다.
 *
 * 규칙
 *  - 존재하지 않는 태그를 고르면 거부하고, 이전에 선택한 태그를 그대로 유지한다.
 *  - clear()하면 조건이 모두 풀려서 원래 전체 목록이 다시 보인다.
 */
class ProblemFilter {
  #keyword = "";
  #tag = null; // null = 전체
  #allowedTags;

  /** @param {string[]} allowedTags 고를 수 있는 태그 목록 */
  constructor(allowedTags) {
    this.#allowedTags = new Set(allowedTags);
  }

  get keyword() { return this.#keyword; }
  get tag() { return this.#tag; }

  setKeyword(keyword) {
    this.#keyword = String(keyword ?? "");
  }

  /** @returns {boolean} 변경에 성공하면 true, 거부하면 false */
  setTag(tag) {
    if (tag !== null && !this.#allowedTags.has(tag)) {
      return false; // 잘못된 요청: 기존 상태 유지
    }
    this.#tag = tag;
    return true;
  }

  clear() {
    this.#keyword = "";
    this.#tag = null;
  }

  get isActive() {
    return this.#keyword.trim() !== "" || this.#tag !== null;
  }

  /** @param {Problem[]} problems */
  apply(problems) {
    return problems.filter((p) => p.matchesKeyword(this.#keyword) && p.hasTag(this.#tag));
  }
}
