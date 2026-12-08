class Categories {
  static list = [];
  static selectedId = null;
  static createItem(id, name, color) {
    const liElement = document.createElement("li");
    const buttonElement = document.createElement("button");
    buttonElement.type = "button";
    buttonElement.className = "categories-btn";
    if (id) {
      buttonElement.dataset.id = id;
    }
    if (id === this.selectedId) {
      buttonElement.setAttribute("aria-current", "true");
    }

    const dotElement = document.createElement("span");
    dotElement.className = "dot";
    dotElement.style.setProperty("--dot-color", color);

    buttonElement.append(dotElement, name);
    liElement.append(buttonElement);
    return liElement;
  }

  static render() {
    const items = [this.createItem(null, "Todas", "var(--color-muted)")];
    for (const item of this.list) {
      items.push(this.createItem(item.id, item.name, item.color));
    }
    document.getElementById("categories-list").replaceChildren(...items);
  }

  static async load() {
    try {
      this.list = await ApiFetch.getCategories();
    } catch (error) {
      console.error("Erro ao carregar categorias", error);
      this.list = [];
    }
    this.render();
  }
  static setupSelect() {
    document
      .getElementById("categories-list")
      .addEventListener("click", (event) => {
        const categoryBtn = event.target.closest(".categories-btn");
        if (!categoryBtn) return;
        this.selectedId = categoryBtn.dataset.id ?? null;
        this.render();
        Habits.load();
      });
  }

  static setupCreate() {
    const dialogElement = document.getElementById("new-category-dialog");
    const formElement = document.getElementById("category-dialog-form");
    const errorElement = document.getElementById("category-error");

    document.getElementById("new-category").addEventListener("click", () => {
      formElement.reset();
      errorElement.hidden = true;
      dialogElement.showModal();
    });

    document.getElementById("category-cancel").addEventListener("click", () => {
      dialogElement.close();
    });

    formElement.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = new FormData(formElement);
      try {
        await ApiFetch.createCategory({
          name: data.get("name"),
          color: data.get("color"),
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
