class Drawer {
  static habitId = null;

  static habit = null;

  static async load() {
    const [habit, stats, checkins] = await Promise.all([
      ApiFetch.getHabitById(this.habitId),
      ApiFetch.getHabitStats(this.habitId),
      ApiFetch.getCheckins(this.habitId, {
        start_date: Ui.toISODate(Ui.daysAgo(29)),
        end_date: Ui.toISODate(Ui.daysAgo(0)),
      }),
    ]);
    this.habit = habit;
    this.render(habit, stats, checkins);
  }
  static setup() {
    const checkinFormElement = document.getElementById("drawer-checkin-form");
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
    document
      .getElementById("drawer-history")
      .addEventListener("click", (event) => {
        const btnElement = event.target.closest(".history-undo-btn");
        if (!btnElement) return;
        this.undoCheckin(btnElement);
      });

    checkinFormElement.addEventListener("submit", async (event) => {
      event.preventDefault();
      const errorElement = document.getElementById("drawer-checkin-error");
      const submitButton = checkinFormElement.querySelector(
        "button[type=submit]",
      );
      const data = new FormData(checkinFormElement);
      const checkinDate = data.get("checkin_date");
      const observation = data.get("observation");
      submitButton.disabled = true;
      try {
        const result = await ApiFetch.createCheckin(this.habitId, {
          checkin_date: checkinDate,
          observation: observation || null,
        });
        Checkins.showXpToast(result);
        checkinFormElement.reset();
        errorElement.hidden = true;
        await this.load();
        await Habits.load();
        await Profile.load();
      } catch (error) {
        console.error("Erro ao fazer checkin do habito", error);
        errorElement.textContent = error.message;
        errorElement.hidden = false;
      } finally {
        submitButton.disabled = false;
      }
    });
    document.getElementById("drawer-edit").addEventListener("click", () => {
      Habits.openHabitDialog(this.habit);
    });
    document
      .getElementById("drawer-archive")
      .addEventListener("click", (event) => {
        this.toggleArchive(event.currentTarget);
      });
    document.getElementById("drawer-delete").addEventListener("click", () => {
      this.deleteHabit();
    });
  }

  static async toggleArchive(button) {
    const wasActive = this.habit.active;
    button.disabled = true;
    try {
      await ApiFetch.updateHabit(this.habitId, { active: !wasActive });
      Ui.toast(wasActive ? "Hábito arquivado" : "Hábito reativado");
      await this.load();
      await Habits.load();
    } catch (error) {
      console.error("Erro ao arquivar/reativar hábito", error);
      Ui.toast(error.message, "error");
    } finally {
      button.disabled = false;
    }
  }

  static async deleteHabit() {
    const confirmed = confirm(
      `Excluir "${this.habit.name}"? O histórico e o XP ganho com este hábito serão apagados. ` +
        "Para só tirar da lista, use Arquivar.",
    );
    if (!confirmed) return;
    try {
      await ApiFetch.deleteHabit(this.habitId);
      document.getElementById("habit-drawer").close();
      Ui.toast("Hábito excluído");
      this.habitId = null;
      this.habit = null;
      await Habits.load();
      await Profile.load();
    } catch (error) {
      console.error("Erro ao excluir hábito", error);
      Ui.toast(error.message, "error");
    }
  }

  static async undoCheckin(button) {
    button.disabled = true;
    try {
      await ApiFetch.deleteCheckin(this.habitId, button.dataset.date);
      Ui.toast("Check-in desfeito");
      await this.load();
      await Habits.load();
      await Profile.load();
    } catch (error) {
      console.error("Erro ao desfazer checkin do habito", error);
      Ui.toast(error.message, "error");
      button.disabled = false;
    }
  }

  static async openDrawer(habitId) {
    try {
      this.habitId = habitId;
      document.getElementById("drawer-checkin-form").reset();
      document.getElementById("drawer-checkin-error").hidden = true;
      await this.load();
      document.getElementById("habit-drawer").showModal();
    } catch (error) {
      console.error("Erro ao abrir detalhes", error);
      Ui.toast(error.message, "error");
    }
  }

  static renderHeatmap(checkins) {
    const doneDates = new Set(checkins.map((checkin) => checkin.checkin_date));
    const cells = [];
    for (let i = 29; i >= 0; i--) {
      const iso = Ui.toISODate(Ui.daysAgo(i));
      const cellElement = document.createElement("span");
      cellElement.className = "heatmap-cell";
      cellElement.dataset.done = doneDates.has(iso);
      cellElement.title = Ui.formatShortDate(iso);
      cells.push(cellElement);
    }
    const mapElement = document.getElementById("drawer-heatmap");
    mapElement.replaceChildren(...cells);
    mapElement.setAttribute(
      "aria-label",
      `${doneDates.size} dias com check-in nos últimos 30 dias`,
    );
  }

  static renderHistory(checkins) {
    const listElement = document.getElementById("drawer-history");

    if (checkins.length === 0) {
      const emptyElement = document.createElement("li");
      emptyElement.className = "history-empty";
      emptyElement.textContent = "Nenhum check-in nos últimos 30 dias.";
      listElement.replaceChildren(emptyElement);
      return;
    }

    const items = checkins.map((checkin) => {
      const itemElement = document.createElement("li");
      itemElement.className = "history-item";

      const dateElement = document.createElement("span");
      dateElement.className = "history-date";
      dateElement.textContent = Ui.formatShortDate(checkin.checkin_date);

      const descriptionElement = document.createElement("span");
      descriptionElement.className = "history-description";
      descriptionElement.textContent = checkin.observation || "Sem observação";

      const undoCheckinElement = document.createElement("button");
      undoCheckinElement.type = "button";
      undoCheckinElement.className = "btn btn-ghost history-undo-btn";
      undoCheckinElement.dataset.date = checkin.checkin_date;
      undoCheckinElement.textContent = "Desfazer";
      undoCheckinElement.ariaLabel = `Desfazer check-in de ${Ui.formatShortDate(checkin.checkin_date)}`;

      itemElement.append(dateElement, descriptionElement, undoCheckinElement);
      return itemElement;
    });

    listElement.replaceChildren(...items);
  }

  static render(habit, stats, checkins) {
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
    this.renderHeatmap(checkins);
    this.renderHistory(checkins);
    const dateInput = document.getElementById("drawer-checkin-date");
    dateInput.min = Ui.toISODate(Ui.daysAgo(3));
    dateInput.max = Ui.todayISO();
    dateInput.value = Ui.todayISO();

    document.getElementById("drawer-checkin-section").hidden = !habit.active;

    const archiveElement = document.getElementById("drawer-archive");
    const archiveLabel = habit.active ? "Arquivar hábito" : "Reativar hábito";
    archiveElement.textContent = habit.active ? "🗄" : "↺";
    archiveElement.ariaLabel = archiveLabel;
    archiveElement.title = archiveLabel;
  }
}
