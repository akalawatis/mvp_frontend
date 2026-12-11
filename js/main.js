async function checkServer() {
  const status = document.getElementById("server-status");
  const today = document.getElementById("today");
  today.textContent = Ui.formatLongDate(new Date());
  const previousState = status.dataset.state;
  try {
    await ApiFetch.healthCheck();
    status.textContent = "Servidor online";
    status.dataset.state = "online";
  } catch (error) {
    status.textContent = "Servidor offline";
    status.dataset.state = "offline";
    console.error("Erro ao verificar o status do servidor:", error);
  }
  const offline = status.dataset.state === "offline";
  document.body.toggleAttribute("data-offline", offline);
  document
    .querySelectorAll(".metrics, .toolbar, .habits, .profile, .categories-nav")
    .forEach((element) => (element.inert = offline));
  if (previousState && previousState !== status.dataset.state) {
    if (status.dataset.state === "offline") {
      Ui.toast("Servidor desconectado", "error");
    } else {
      Ui.toast("Servidor conectado", "success");
      await loadAll();
    }
  }
}

async function loadAll() {
  await Promise.all([Profile.load(), Categories.load(), Habits.load()]);
}

async function init() {
  Profile.setupEdit();
  Categories.setupSelect();
  Categories.setupCreate();
  Habits.setupFilters();
  Habits.setupCreate();
  Checkins.setupActions();
  Drawer.setup();
  await checkServer();
  await loadAll();
  delete document.body.dataset.loading;
  setInterval(checkServer, 5000);
}

init();
