class Profile {
  static render(profile) {
    const { name, level, xp_in_level, xp_to_next_level, total_xp, title } =
      profile;
    document.getElementById("profile-name").textContent = name;
    document.getElementById("profile-level").textContent = `${level}`;
    document.getElementById("profile-title").textContent = title;
    document.getElementById("metric-points").textContent = `${total_xp}`;
    
    const totalXpLevelUp = xp_in_level + xp_to_next_level;
    const progressPercentage =
      totalXpLevelUp > 0 ? Math.round((xp_in_level / totalXpLevelUp) * 100) : 0;
    document.getElementById("profile-progress").style.width =
      `${progressPercentage}%`;
    document.getElementById("profile-xp").textContent =
      `XP: ${xp_in_level}/${totalXpLevelUp}`;
  }

  static async load() {
    try {
      const profile = await ApiFetch.getProfile();
      this.render(profile);
    } catch (error) {
      console.error("Erro ao carregar o perfil do usuario", error);
      document.getElementById("profile-name").textContent = "-----";
    }
  }

  static setupEdit() {
    const profileNameElement = document.getElementById("profile-name");
    const editButton = document.getElementById("profile-edit");
    const form = document.getElementById("profile-form");
    const input = document.getElementById("profile-input");
    const errorElement = document.getElementById("profile-error");

    const toggle = (editing) => {
      form.hidden = !editing;
      profileNameElement.hidden = editing;
      editButton.hidden = editing;
      errorElement.hidden = true;
    };

    editButton.addEventListener("click", () => {
      input.value = profileNameElement.textContent;
      toggle(true);
      input.focus();
    });

    document
      .getElementById("profile-edit-cancel")
      .addEventListener("click", () => toggle(false));
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const profile = await ApiFetch.updateProfile({ name: input.value });
        Profile.render(profile);
        toggle(false);
      } catch (error) {
        errorElement.textContent = error.message;
        errorElement.hidden = false;
      }
    });
  }
}
