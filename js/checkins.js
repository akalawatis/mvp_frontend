class Checkins {
  static setupActions() {
    document
      .getElementById("habits-grid")
      .addEventListener("click", (event) => {
        const buttonElement = event.target.closest(".checkin-btn, .undo-btn");
        if (!buttonElement) return;
        if (buttonElement.classList.contains("undo-btn")) {
          this.undoCheckinBtn(buttonElement);
        } else {
          this.checkinBtn(buttonElement);
        }
      });
  }

  static async checkinBtn(button) {
    const habitId = button.closest(".habit-card").dataset.id;
    button.disabled = true;
    try {
      const result = await ApiFetch.createCheckin(habitId, {});
      this.showXpToast(result);
      await Habits.load();
      await Profile.load();
    } catch (error) {
      console.error("Erro ao fazer checkin do habito", error);
      Ui.toast(error.message, "error");
      button.disabled = false;
      await Habits.load();
    }
  }

  static showXpToast(data) {
    const lines = [
      `+${data.xp_earned} XP`,
      ...data.xp_gains.map((xpGain) => xpGain.description),
    ];
    if (data.level_up) {
      Ui.toast(`🏆 Você agora é nível ${data.level}!`, "levelup");
    }
    Ui.toast(lines.join("\n"), "success");
  }

  static async undoCheckinBtn(button) {
    const habitId = button.closest(".habit-card").dataset.id;
    button.disabled = true;
    try {
      await ApiFetch.deleteCheckin(habitId, Ui.todayISO());
      Ui.toast("Check-in desfeito");
      await Habits.load();
      await Profile.load();
    } catch (error) {
      console.error("Erro ao desfazer checkin do habito", error);
      Ui.toast(error.message, "error");
      button.disabled = false;
      await Habits.load();
    }
  }
}
