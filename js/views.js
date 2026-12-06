/**
 * 화면 표시 담당 객체들 (View)
 *
 * View는 "받은 데이터를 화면에 그리는 일"만 한다.
 * 어떤 문제를 보여줄지 판단하지 않는다 → 그건 ProblemFilter의 책임.
 */

/** 문제 카드 목록 + "N문제 중 M개" 문구를 그린다. 결과가 없으면 안내 문구를 보여준다. */
class ProblemListView {
  #listEl;
  #summaryEl;

  constructor(listEl, summaryEl) {
    this.#listEl = listEl;
    this.#summaryEl = summaryEl;
  }

  render(problems, totalCount) {
    this.#listEl.replaceChildren();

    if (problems.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "조건에 맞는 문제가 없어요. 검색어나 태그를 바꿔 보세요.";
      this.#listEl.append(empty);
    }

    for (const p of problems) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = p.url;
      a.target = "_blank";
      a.rel = "noopener";

      const no = document.createElement("span");
      no.className = "no";
      no.textContent = p.number;

      const body = document.createElement("span");
      body.className = "body";
      const title = document.createElement("span");
      title.textContent = p.title;
      const tags = document.createElement("span");
      tags.className = "tags";
      tags.textContent = p.tags.map((t) => `#${t}`).join(" ");
      body.append(title, tags);

      a.append(no, body);
      li.append(a);
      this.#listEl.append(li);
    }

    this.#summaryEl.textContent =
      problems.length === totalCount
        ? `전체 ${totalCount}문제`
        : `${totalCount}문제 중 ${problems.length}개 표시`;
  }
}

/** 태그 버튼 줄을 그린다. 버튼을 누르면 onSelect(tag)를 호출한다. */
class TagBarView {
  #el;
  #onSelect;

  constructor(el, onSelect) {
    this.#el = el;
    this.#onSelect = onSelect;
  }

  render(tags, selectedTag) {
    this.#el.replaceChildren();
    const make = (label, value) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tag-btn" + (value === selectedTag ? " active" : "");
      btn.textContent = label;
      btn.setAttribute("aria-pressed", String(value === selectedTag));
      btn.addEventListener("click", () => this.#onSelect(value));
      return btn;
    };
    this.#el.append(make("전체", null), ...tags.map((t) => make(`#${t}`, t)));
  }
}

/** 목표 진행 바를 그린다. 숫자는 Goal 객체가 계산한 값을 그대로 쓴다. */
class GoalView {
  #titleEl;
  #numEl;
  #fillEl;

  constructor(titleEl, numEl, fillEl) {
    this.#titleEl = titleEl;
    this.#numEl = numEl;
    this.#fillEl = fillEl;
  }

  render(goal, current) {
    const percent = goal.percentOf(current);
    this.#titleEl.textContent = `🧩 ${goal.title}`;
    this.#numEl.textContent = goal.isAchieved(current)
      ? `${current} / ${goal.target} 달성! 🎉`
      : `${current} / ${goal.target}`;
    this.#fillEl.style.width = `${percent}%`;
  }
}
