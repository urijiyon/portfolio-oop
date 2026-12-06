/**
 * PortfolioApp — 사용자 요청을 받아서 다른 객체들에게 일을 나눠 맡기는 "조율자"
 *
 * 협력 흐름 (예: 태그 버튼 클릭)
 *  1. TagBarView가 클릭을 받아 app.selectTag("구현") 호출
 *  2. PortfolioApp → ProblemFilter.setTag("구현")   (규칙 검사는 Filter가 함)
 *  3. PortfolioApp → ProblemCatalog.getAll()         (원본 복사본 받기)
 *  4. PortfolioApp → ProblemFilter.apply(목록)        (Filter → 각 Problem.hasTag()에 물어봄)
 *  5. PortfolioApp → ProblemListView.render(결과)     (화면 갱신)
 *
 * PortfolioApp은 직접 판단하거나 그리지 않는다. "누구에게 시킬지"만 안다.
 */
class PortfolioApp {
  #catalog;
  #filter;
  #goal;
  #listView;
  #tagView;
  #goalView;
  #resetButton;
  #statCount;

  constructor({ catalog, goal, elements }) {
    this.#catalog = catalog;
    this.#goal = goal;
    this.#filter = new ProblemFilter(catalog.allTags());

    this.#listView = new ProblemListView(elements.list, elements.summary);
    this.#tagView = new TagBarView(elements.tagBar, (tag) => this.selectTag(tag));
    this.#goalView = new GoalView(elements.goalTitle, elements.goalNum, elements.goalFill);

    elements.search.addEventListener("input", (e) => this.search(e.target.value));
    elements.reset.addEventListener("click", () => {
      elements.search.value = "";
      this.reset();
    });
    this.#resetButton = elements.reset;
    this.#statCount = elements.statCount;
  }

  start() {
    // 목표 진행률과 상단 통계는 "문제 수"에서 자동 계산 → 숫자를 손으로 고칠 필요 없음
    this.#goalView.render(this.#goal, this.#catalog.count);
    this.#statCount.textContent = this.#catalog.count;
    this.#refresh();
  }

  search(keyword) {
    this.#filter.setKeyword(keyword);
    this.#refresh();
  }

  selectTag(tag) {
    // 같은 태그를 다시 누르면 해제(전체)
    const next = this.#filter.tag === tag ? null : tag;
    if (!this.#filter.setTag(next)) {
      console.warn(`존재하지 않는 태그라 무시했습니다: ${tag}`);
    }
    this.#refresh();
  }

  reset() {
    this.#filter.clear();
    this.#refresh();
  }

  #refresh() {
    const all = this.#catalog.getAll();
    const visible = this.#filter.apply(all);
    this.#listView.render(visible, all.length);
    this.#tagView.render(this.#catalog.allTags(), this.#filter.tag);
    this.#resetButton.hidden = !this.#filter.isActive;
  }
}
