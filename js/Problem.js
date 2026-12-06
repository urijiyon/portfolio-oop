/**
 * Problem — 백준 문제 "한 개"를 나타내는 객체
 *
 * 책임
 *  - 자기 정보(번호, 제목, 태그, 언어)를 가진다.
 *  - 만들어질 때 규칙을 검사해서, 잘못된 문제는 아예 만들어지지 않게 한다.
 *  - "이 검색어/태그에 해당하나요?"라는 질문에 스스로 답한다.
 *
 * 규칙
 *  - 번호는 1 이상의 정수
 *  - 제목은 공백이 아닌 글자가 있어야 함
 *  - 태그는 빈 문자열이 아니어야 함 (중복 태그는 하나로 합침)
 *  - 만들어진 뒤에는 값이 바뀌지 않음 (Object.freeze)
 */
class Problem {
  #number;
  #title;
  #tags;
  #language;

  constructor({ number, title, tags = [], language = "C99" }) {
    if (!Number.isInteger(number) || number < 1) {
      throw new Error(`문제 번호는 1 이상의 정수여야 합니다: ${number}`);
    }
    if (typeof title !== "string" || title.trim() === "") {
      throw new Error(`${number}번 문제의 제목이 비어 있습니다.`);
    }
    if (!Array.isArray(tags) || tags.some((t) => typeof t !== "string" || t.trim() === "")) {
      throw new Error(`${number}번 문제의 태그가 올바르지 않습니다.`);
    }

    this.#number = number;
    this.#title = title.trim();
    this.#tags = Object.freeze([...new Set(tags.map((t) => t.trim()))]);
    this.#language = language;
    Object.freeze(this);
  }

  get number() { return this.#number; }
  get title() { return this.#title; }
  get tags() { return this.#tags; }
  get language() { return this.#language; }
  get url() { return `https://www.acmicpc.net/problem/${this.#number}`; }

  /** 검색어가 번호나 제목에 들어 있으면 true. 빈 검색어는 모두 통과. */
  matchesKeyword(keyword) {
    const k = keyword.trim().toLowerCase();
    if (k === "") return true;
    return String(this.#number).includes(k) || this.#title.toLowerCase().includes(k);
  }

  /** 태그가 null(=전체)이면 true, 아니면 그 태그를 가졌는지 확인. */
  hasTag(tag) {
    return tag === null || this.#tags.includes(tag);
  }
}
