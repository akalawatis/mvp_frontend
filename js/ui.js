class Ui {
  static toast(message, variant = "info") {
    const toastElement = document.createElement("div");
    toastElement.className = "toast";
    toastElement.dataset.variant = variant;
    toastElement.textContent = message;
    document.getElementById("toast-container").append(toastElement);
    setTimeout(() => toastElement.remove(), 3500);
  }
  static todayISO() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
  }
}
