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
  await checkServer();
  setInterval(checkServer, 5000);
}

init();
