async function checkServer() {
  const status = document.getElementById("server-status");
  try {
    await ApiFetch.healthCheck();
    status.textContent = "Servidor online";
    status.dataset.state = "online";
  } catch (error) {
    status.textContent = "Servidor offline";
    status.dataset.state = "offline";
    console.error("Erro ao verificar o status do servidor:", error);
  }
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
  await Profile.load();
  await Categories.load();
  await Habits.load();
  setInterval(checkServer, 10000);
}

init();
