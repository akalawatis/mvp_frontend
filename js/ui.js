class Ui {
  static toast(message, variant = "info") {
    const toastElement = document.createElement("div");
    toastElement.className = "toast";
    toastElement.dataset.variant = variant;
    toastElement.textContent = message;
    const containerElement = document.getElementById("toast-container");
    containerElement.append(toastElement);
    if (containerElement.matches(":popover-open"))
      containerElement.hidePopover();
    containerElement.showPopover();
    setTimeout(() => toastElement.remove(), 3500);
  }
  static toISODate(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }
  static todayISO() {
    return this.toISODate(new Date());
  }

  static formatShortDate(iso) {
    const [year, month, day] = iso.split("-");
    return `${day}/${month}`;
  }

  static daysAgo(days) {
    const today = new Date();
    return new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - days,
    );
  }

  static formatLongDate(date) {
    const text = date.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });

    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
