class Habits {
  static list = [];
  static difficultyLabels = {
    easy: "Fácil",
    medium: "Médio",
    hard: "Difícil",
  };
  static frequencyLabels = {
    daily: "Diária",
    weekly: "Semanal",
  };
  static loadFailed = false;
  static stats = {};
  static createCard(habit) {
    const habitStats = this.stats[habit.id];
    const cardElement = document.createElement("article");
    cardElement.className = "habit-card";
    cardElement.dataset.id = habit.id;
    cardElement.dataset.active = habit.active;

    const cardHeaderElement = document.createElement("header");
    cardHeaderElement.className = "card-header";

    const titleElement = document.createElement("h3");
    titleElement.className = "card-title";
    titleElement.textContent = habit.name;

    const badgeElement = document.createElement("span");
    badgeElement.className = "badge";
    badgeElement.style.setProperty("--badge-color", habit.category.color);
    badgeElement.textContent = habit.category.name;

    const metaElement = document.createElement("p");
    metaElement.className = "card-meta";

    const tagElement = document.createElement("span");
    tagElement.className = "tag";
    tagElement.dataset.difficulty = habit.difficulty;
    tagElement.textContent = this.difficultyLabels[habit.difficulty];

    const frequencyElement = document.createElement("span");
    if (habit.frequency === "daily") {
      frequencyElement.textContent = this.frequencyLabels[habit.frequency];
    } else {
      frequencyElement.textContent = `${this.frequencyLabels[habit.frequency]} · meta ${habit.weekly_goal}`;
    }

    const statsElement = document.createElement("p");
    statsElement.className = "card-stats";
    const streak = habitStats.current_streak;
    if (habit.frequency === "daily") {
      const daysLabel = streak === 1 ? "dia seguido" : "dias seguidos";
      statsElement.textContent = `🔥 ${streak} ${daysLabel}`;
    } else {
      const weeksLabel = streak === 1 ? "semana" : "semanas";
      statsElement.textContent = `🔥 ${streak} ${weeksLabel} · ${habitStats.checkins_this_week}/${habit.weekly_goal} nesta semana`;
    }

    const cardBtnElement = document.createElement("div");
    cardBtnElement.className = "card-actions";
    const btnElement = document.createElement("button");
    btnElement.type = "button";

    const detailBtnElement = document.createElement("button");
    detailBtnElement.type = "button";
    detailBtnElement.className = "btn btn-ghost details-btn";
    detailBtnElement.textContent = "Detalhes";

    if (habitStats.done_today) {
      btnElement.className = "btn btn-ghost undo-btn";
      btnElement.textContent = "Desfazer check-in";
      statsElement.textContent = `✔ Feito hoje · ${statsElement.textContent}`;
      cardElement.dataset.done = "true";
    } else {
      btnElement.className = "btn btn-primary checkin-btn";
      btnElement.textContent = "Fazer check-in";
      cardElement.dataset.done = "false";
    }
    cardHeaderElement.append(titleElement, badgeElement);
    metaElement.append(tagElement, frequencyElement);
    if (habit.active) {
      cardBtnElement.append(btnElement, detailBtnElement);
    } else {
      cardBtnElement.append(detailBtnElement);
    }
    cardElement.append(
      cardHeaderElement,
      metaElement,
      statsElement,
      cardBtnElement,
    );

    return cardElement;
  }

  static createMetrics() {
    const activeHabits = this.list.filter((habit) => habit.active);
    const doneCheckins = activeHabits.filter(
      (habit) => this.stats[habit.id].done_today,
    ).length;
    const bestStreaks = activeHabits.map(
      (habit) => this.stats[habit.id].current_streak,
    );
    const bestStreak = Math.max(0, ...bestStreaks);
    const totalWeekCheckins = activeHabits
      .map((habit) => this.stats[habit.id].checkins_this_week)
      .reduce((acc, value) => acc + value, 0);
    const completedHabitsElement = document.getElementById("metric-completed");
    completedHabitsElement.textContent = `${doneCheckins}/${activeHabits.length}`;
    const streakElement = document.getElementById("metric-streak");
    streakElement.textContent = `🔥 ${bestStreak}`;
    const weekCheckinsElement = document.getElementById("metric-week");
    weekCheckinsElement.textContent = `${totalWeekCheckins}`;
  }

  static render() {
    const gridElement = document.getElementById("habits-grid");

    if (this.loadFailed) {
      const emptyGridElement = document.createElement("p");
      emptyGridElement.className = "empty-state";
      emptyGridElement.dataset.state = "error";
      emptyGridElement.textContent =
        "Não foi possível carregar os hábitos. Verifique se o servidor está ligado.";
      document.getElementById("metric-completed").textContent = "--/--";
      document.getElementById("metric-streak").textContent = "🔥 --";
      document.getElementById("metric-week").textContent = "----";
      gridElement.replaceChildren(emptyGridElement);
      return;
    }

    if (this.list.length === 0) {
      const emptyGridElement = document.createElement("p");
      emptyGridElement.className = "empty-state";
      emptyGridElement.textContent = Categories.selectedId
        ? "Nenhum hábito nesta categoria."
        : "Nenhum hábito cadastrado.";

      this.createMetrics();
      gridElement.replaceChildren(emptyGridElement);
      return;
    }
    this.createMetrics();

    gridElement.replaceChildren(
      ...this.list.map((habit) => this.createCard(habit)),
    );
  }
  static async load() {
    const filter = {
      active: document.getElementById("show-deactivated").checked
        ? undefined
        : true,
      category_id: Categories.selectedId,
    };
    try {
      this.list = await ApiFetch.getHabits(filter);
      const results = await Promise.all(
        this.list.map((habit) => ApiFetch.getHabitStats(habit.id)),
      );
      this.stats = {};
      this.list.forEach((habit, index) => {
        // como se fosse um hashMap para saber de qual habito é o progresso, na função createCard eu consigo acessar o progresso pelo id do habito
        this.stats[habit.id] = results[index];
      });
      this.loadFailed = false;
    } catch (error) {
      console.error("Erro ao carregar hábitos", error);
      this.list = [];
      this.stats = {};
      this.loadFailed = true;
    }
    this.render();
  }

  static setupFilters() {
    document
      .getElementById("show-deactivated")
      .addEventListener("change", () => {
        this.load();
      });
  }

  static setupCreate() {
    const dialogElement = document.getElementById("new-habit-dialog");
    const formElement = document.getElementById("habit-dialog-form");
    const errorElement = document.getElementById("habit-error");
    const categorySelectElement = document.getElementById("habit-category");
    const frequencySelectElement = document.getElementById("habit-frequency");
    const habitGoalLabelElement = document.getElementById("habit-goal");
    const habitGoalInputElement = habitGoalLabelElement.querySelector("input");
    const syncGoalField = () => {
      const isWeeklyHabit = frequencySelectElement.value === "weekly";
      habitGoalLabelElement.hidden = !isWeeklyHabit;
      habitGoalInputElement.disabled = !isWeeklyHabit;
    };

    document.getElementById("new-habit").addEventListener("click", () => {
      formElement.reset();

      const options = Categories.list.map((category) => {
        const optionElement = document.createElement("option");
        optionElement.value = category.id;
        optionElement.textContent = category.name;
        optionElement.selected = category.id === Categories.selectedId;
        return optionElement;
      });
      categorySelectElement.replaceChildren(...options);
      syncGoalField();
      errorElement.hidden = true;
      dialogElement.showModal();
    });
    formElement.addEventListener("change", () => {
      syncGoalField();
    });

    document
      .getElementById("habit-create-cancel")
      .addEventListener("click", () => {
        dialogElement.close();
      });

    formElement.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = new FormData(formElement);
      const weeklyGoal = data.get("weekly_goal");
      try {
        await ApiFetch.createHabit({
          name: data.get("name"),
          description: data.get("description") || null,
          category_id: data.get("category_id"),
          difficulty: data.get("difficulty"),
          frequency: data.get("frequency"),
          weekly_goal: weeklyGoal ? Number(weeklyGoal) : null,
        });
        dialogElement.close();
        await this.load();
      } catch (error) {
        errorElement.textContent = error.message;
        errorElement.hidden = false;
      }
    });
  }
}
