/**
 * 시작점: 데이터로 객체들을 만들고 PortfolioApp에 연결한다.
 */
document.addEventListener("DOMContentLoaded", () => {
  const catalog = new ProblemCatalog();
  const errors = catalog.addAll(SOLVED_PROBLEMS);
  // 잘못된 데이터는 페이지에 올라가지 않고, 이유가 콘솔에 남는다.
  errors.forEach((msg) => console.warn("[데이터 거부]", msg));

  const goal = new Goal(PROBLEM_GOAL.title, PROBLEM_GOAL.target);
  const $ = (id) => document.getElementById(id);

  const app = new PortfolioApp({
    catalog,
    goal,
    elements: {
      list: $("problem-list"),
      summary: $("problem-summary"),
      tagBar: $("tag-bar"),
      search: $("problem-search"),
      reset: $("filter-reset"),
      goalTitle: $("goal-title"),
      goalNum: $("goal-num"),
      goalFill: $("goal-fill"),
      statCount: $("stat-count"),
    },
  });
  app.start();
});
