/**
 * Goal — "백준 100문제 풀기" 같은 숫자 목표를 나타내는 객체
 *
 * 책임
 *  - 목표 이름과 목표 개수를 가진다.
 *  - 현재 개수를 받으면 진행률(%)과 달성 여부를 계산한다.
 *
 * 규칙
 *  - 목표 개수는 1 이상의 정수
 *  - 현재 개수는 0 이상의 정수
 *  - 진행률은 0~100 사이로 제한 (목표를 넘겨도 100%)
 */
class Goal {
  #title;
  #target;

  constructor(title, target) {
    if (typeof title !== "string" || title.trim() === "") {
      throw new Error("목표 이름이 비어 있습니다.");
    }
    if (!Number.isInteger(target) || target < 1) {
      throw new Error(`목표 개수는 1 이상의 정수여야 합니다: ${target}`);
    }
    this.#title = title.trim();
    this.#target = target;
  }

  get title() { return this.#title; }
  get target() { return this.#target; }

  #check(current) {
    if (!Number.isInteger(current) || current < 0) {
      throw new Error(`현재 개수는 0 이상의 정수여야 합니다: ${current}`);
    }
  }

  percentOf(current) {
    this.#check(current);
    return Math.min(100, Math.floor((current / this.#target) * 100));
  }

  isAchieved(current) {
    this.#check(current);
    return current >= this.#target;
  }
}
