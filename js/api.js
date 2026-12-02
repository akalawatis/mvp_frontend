class ApiFetch {
  // função base para fazer requisições à API; evita repetição de logica
  static async request(method, path, body = null, filter = null) {
    let url = `${Config.API_BASE_URL}${path}`;
    const options = {
      method,
    };

    if (body) {
      options.body = JSON.stringify(body);
      options.headers = {
        "Content-Type": "application/json",
      };
    }

    if (filter) {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filter)) {
        if (value !== undefined && value !== null && value !== "")
          params.set(key, value);
      }
      if (params.toString()) url += `?${params.toString()}`;
    }

    let response;

    try {
      response = await fetch(url, options);
    } catch (networkError) {
      console.error(`Erro na requisição ${method} para ${url}:`, networkError);
      const error = new Error(
        "Servidor offline. Verifique se a API está rodando.",
      );
      error.status = 0;
      throw error;
    }

    if (response.status === 204) return null; // No Content
    const data = await response.json().catch(() => {
      return null;
    });

    if (!response.ok) {
      const detail = data?.detail;
      let message = `Erro ${response.status} na API`;
      if (detail) {
        message = Array.isArray(detail)
          ? detail.map((d) => d.msg).join("; ")
          : detail;
      }
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }

    return data;
  }

  static healthCheck() {
    return this.request("GET", "/");
  }

  static getProfile() {
    return this.request("GET", "/profile");
  }

  static updateProfile(body) {
    return this.request("PUT", "/profile", body);
  }

  static getCategories() {
    return this.request("GET", "/categories");
  }

  static createCategory(body) {
    return this.request("POST", "/categories", body);
  }

  static getHabits(filter = null) {
    return this.request("GET", "/habits", null, filter);
  }

  static createHabit(body) {
    return this.request("POST", "/habits", body);
  }

  static getHabitById(id) {
    return this.request("GET", `/habits/${id}`);
  }

  static updateHabit(id, body) {
    return this.request("PATCH", `/habits/${id}`, body);
  }

  static deleteHabit(id) {
    return this.request("DELETE", `/habits/${id}`);
  }

  static getHabitStats(id) {
    return this.request("GET", `/habits/${id}/stats`);
  }

  static createCheckin(habitId, body) {
    return this.request("POST", `/habits/${habitId}/checkins`, body);
  }

  static getCheckins(habitId, filter = null) {
    return this.request(
      "GET",
      `/habits/${habitId}/checkins`,
      null,
      filter,
    );
  }

  static deleteCheckin(habitId, date) {
    return this.request("DELETE", `/habits/${habitId}/checkins/${date}`);
  }
}
