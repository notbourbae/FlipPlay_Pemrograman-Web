
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

const authSubmit = document.getElementById("auth-submit");
const authMessage = document.getElementById("auth-message");

function showAuthMessage(message, type = "error") {
  authMessage.textContent = message;

  authMessage.className = "text-sm";

  if (type === "success") {
    authMessage.classList.add("text-emerald-400");
  } else if (type === "loading") {
    authMessage.classList.add("text-slate-400");
  } else {
    authMessage.classList.add("text-red-400");
  }
}

function setAuthLoading(isLoading, defaultText) {
  authSubmit.disabled = isLoading;

  authSubmit.textContent = isLoading ? "Memproses..." : defaultText;
}

function clearAuthErrors() {
  document.querySelectorAll("[id^='error-']").forEach((element) => {
    element.textContent = "";
  });

  document.querySelectorAll("input").forEach((input) => {
    input.classList.remove("border-red-500");
  });

  showAuthMessage("");
}

function showAuthErrors(errors) {
  Object.entries(errors).forEach(([field, messages]) => {
    const errorElement = document.getElementById(`error-${field}`);

    const inputElement = document.getElementById(field);

    if (errorElement) {
      errorElement.textContent = messages.join(", ");
    }

    if (inputElement) {
      inputElement.classList.add("border-red-500");
    }
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (authSubmit.disabled) return;

    clearAuthErrors();

    setAuthLoading(true, "Masuk");

    showAuthMessage("Memeriksa akun…", "loading");

    try {
      const result = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: document.getElementById("email").value.trim(),
          password: document.getElementById("password").value,
        }),
      });

      saveSession(result);

      showAuthMessage("Berhasil masuk.", "success");

      
      window.location.replace("index.html");
    } catch (error) {
      if (error.status === 422) {
        showAuthErrors(error.body?.errors || {});

        showAuthMessage("Periksa kembali email dan kata sandi.");
      } else if (error.status === 401) {
        showAuthMessage("Email atau kata sandi salah.");
      } else {
        showAuthMessage(error.message);
      }
    } finally {
      setAuthLoading(false, "Masuk");
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (authSubmit.disabled) return;

    clearAuthErrors();

    setAuthLoading(true, "Daftar");

    showAuthMessage("Sedang membuat akun...", "loading");

    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("name").value.trim(),
          email: document.getElementById("email").value.trim(),
          password: document.getElementById("password").value,
        }),
      });

      sessionStorage.setItem(
        "authMessage",
        "Pendaftaran berhasil. Silakan masuk.",
      );

      sessionStorage.setItem("authMessageType", "success");

      window.location.replace("login.html");
    } catch (error) {
      if (error.status === 422) {
        showAuthErrors(error.body?.errors || {});

        showAuthMessage("Silakan perbaiki data registrasi.");
      } else {
        showAuthMessage(error.message);
      }
    } finally {
      setAuthLoading(false, "Daftar");
    }
  });
}

function initAuth() {
  const message = sessionStorage.getItem("authMessage");

  const messageType = sessionStorage.getItem("authMessageType");

  if (message) {
    showAuthMessage(message, messageType || "error");

    sessionStorage.removeItem("authMessage");
    sessionStorage.removeItem("authMessageType");
  }
}

initAuth();
document.getElementById("reveal").onclick = (event) => {
  const input = document.getElementById("password");
  const visible = input.type === "password";
  input.type = visible ? "text" : "password";
  event.currentTarget.setAttribute("aria-pressed", String(visible));
};
