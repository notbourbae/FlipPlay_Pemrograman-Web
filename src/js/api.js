const API_BASE_URL = "http://127.0.0.1:8000/api";


function getToken() {
  return localStorage.getItem("token");
}

function getUserRole() {
  return localStorage.getItem("userRole");
}

function getUserName() {
  return localStorage.getItem("userName");
}

function isLoggedIn() {
  return Boolean(getToken());
}

function isCreator() {
  return isLoggedIn() && getUserRole() === "creator";
}

function saveSession(result) {
  localStorage.setItem("token", result.token);
  localStorage.setItem("userRole", result.user.role);
  localStorage.setItem("userName", result.user.name);
  localStorage.setItem("userId", result.user.id);
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("userRole");
  localStorage.removeItem("userName");
  localStorage.removeItem("userId");
}

function handleExpiredSession() {
  clearSession();

  sessionStorage.setItem(
    "authMessage",
    "Sesi telah berakhir. Silakan masuk kembali.",
  );

  window.location.href = "login.html";
}

async function apiFetch(endpoint, options = {}) {
  const token = getToken();

  const headers = new Headers(options.headers || {});

  headers.set("Accept", "application/json");

  
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  
  if (options.body instanceof FormData) {
    headers.delete("Content-Type");
  }

  
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    const networkError = new Error(
      "Gagal terhubung ke server. Periksa backend dan CORS.",
    );

    networkError.status = 0;

    throw networkError;
  }

  
  if (response.status === 204) {
    return null;
  }

  const result = await response.json().catch(() => null);

  
  if (!response.ok) {
    const error = new Error(
      result?.message || "Terjadi kesalahan pada server.",
    );

    error.status = response.status;
    error.body = result;

    
    if (
      response.status === 401 &&
      endpoint !== "/auth/login" &&
      endpoint !== "/auth/register" &&
      endpoint !== "/auth/logout"
    ) {
      handleExpiredSession();
    }

    
    if (response.status === 403) {
      error.message = "Anda tidak memiliki hak akses.";
    }

    throw error;
  }

  return result;
}
