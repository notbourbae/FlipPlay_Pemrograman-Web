
const guestMenu = document.getElementById("guest-menu");
const userMenu = document.getElementById("user-menu");

const creatorMenu = document.getElementById("creator-menu");
const navUserName = document.getElementById("nav-user-name");

const logoutButton = document.getElementById("logout-btn");
const navMessage = document.getElementById("nav-message");

function updateNavigation() {
  const loggedIn = isLoggedIn();
  const creator = isCreator();

  if (guestMenu) {
    guestMenu.classList.toggle("hidden", loggedIn);
  }

  if (userMenu) {
    userMenu.classList.toggle("hidden", !loggedIn);
  }

  if (creatorMenu) {
    creatorMenu.classList.toggle("hidden", !creator);
  }

  if (navUserName && loggedIn) {
    navUserName.textContent = getUserName();
    window.dispatchEvent(new Event("session-updated"));
  }
}

async function validateSession() {
  if (!getToken()) {
    clearSession();
    updateNavigation();
    return false;
  }

  try {
    const result = await apiFetch("/auth/me");

    localStorage.setItem("userName", result.user.name);
    localStorage.setItem("userRole", result.user.role);
    localStorage.setItem("userId", result.user.id);

    updateNavigation();

    return true;
  } catch (error) {
    if (error.status === 401) {
      clearSession();
    }

    updateNavigation();

    if (navMessage && error.status !== 401) {
      navMessage.textContent = error.message;
    }

    return false;
  }
}

async function logout() {
  if (logoutButton?.disabled) return;

  if (logoutButton) {
    logoutButton.disabled = true;
    logoutButton.textContent = "Memproses...";
  }

  try {
    if (getToken()) {
      await apiFetch("/auth/logout", {
        method: "POST",
      });
    }

    sessionStorage.setItem("authMessage", "Berhasil keluar.");

    sessionStorage.setItem("authMessageType", "success");
  } catch (error) {
    sessionStorage.setItem(
      "authMessage",
      "Sesi lokal dihapus. Gagal mengakhiri sesi di server.",
    );

    sessionStorage.setItem("authMessageType", "error");
  } finally {
    clearSession();

    updateNavigation();

    window.location.replace("login.html");
  }
}

if (logoutButton) {
  logoutButton.addEventListener("click", logout);
}

async function initNavigation() {
  updateNavigation();

  await validateSession();
}

initNavigation();
