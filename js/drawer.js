class Drawer {
  static habitId = null;

  static setup() {
    const drawerElement = document.getElementById("habit-drawer");
    document
      .getElementById("habits-grid")
      .addEventListener("click", (event) => {
        const buttonElement = event.target.closest(".details-btn");
        if (!buttonElement) return;
        this.openDrawer(buttonElement.closest(".habit-card").dataset.id);
      });
    document.getElementById("drawer-close").addEventListener("click", () => {
      drawerElement.close();
    });
  }

  static async openDrawer(habitId) {
    try {
      const [habit, stats] = await Promise.all([
        ApiFetch.getHabitById(habitId),
        ApiFetch.getHabitStats(habitId),
      ]);
      this.habitId = habitId;
      this.render(habit, stats);
      document.getElementById("habit-drawer").showModal();
    } catch (error) {
      console.error("Erro ao abrir detalhes", error);
      Ui.toast(error.message, "error");
    }
  }

  static render(habit, stats) {
    document.getElementById("drawer-title").textContent = habit.name;
    document.getElementById("drawer-badge").textContent = habit.category.name;
    document
      .getElementById("drawer-badge")
      .style.setProperty("--badge-color", habit.category.color);
    document.getElementById("drawer-difficulty").dataset.difficulty =
      habit.difficulty;
    document.getElementById("drawer-difficulty").textContent =
      Habits.difficultyLabels[habit.difficulty];

    if (habit.frequency === "daily") {
      document.getElementById("drawer-frequency").textContent =
        Habits.frequencyLabels[habit.frequency];

      const currentDaysLabel = stats.current_streak === 1 ? "dia" : "dias";
      const bestDaysLabel = stats.best_streak === 1 ? "dia" : "dias";
      document.getElementById("drawer-current-streak").textContent =
        `🔥 ${stats.current_streak} ${currentDaysLabel}`;
      document.getElementById("drawer-best-streak").textContent =
        `🔥 ${stats.best_streak} ${bestDaysLabel}`;
      document.getElementById("drawer-week").textContent =
        `${stats.checkins_this_week}`;
    } else {
      document.getElementById("drawer-frequency").textContent =
        `${Habits.frequencyLabels[habit.frequency]} · meta ${habit.weekly_goal}`;
      const currentWeeksLabel =
        stats.current_streak === 1 ? "semana" : "semanas";
      const bestWeekLabel = stats.best_streak === 1 ? "semana" : "semanas";
      document.getElementById("drawer-current-streak").textContent =
        `🔥 ${stats.current_streak} ${currentWeeksLabel}`;
      document.getElementById("drawer-best-streak").textContent =
        `🔥 ${stats.best_streak} ${bestWeekLabel}`;
      document.getElementById("drawer-week").textContent =
        `${stats.checkins_this_week}/${habit.weekly_goal}`;
    }
    if (habit.description) {
      document.getElementById("drawer-description").textContent =
        habit.description;
    } else {
      document.getElementById("drawer-description").textContent =
        "Hábito sem descrição";
    }
    document.getElementById("drawer-rate").textContent =
      `${stats.completion_rate_30d}%`;
  }
}
