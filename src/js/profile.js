(() => {
  const byId = (id) => document.getElementById(id);
  const menu = byId("user-menu");
  const palette = byId("palette");
  const tone = byId("tone");
  const key = () =>
    "flipplay.avatar." +
    (typeof getToken === "undefined"
      ? "demo"
      : localStorage.getItem("userId") || getUserName());
  function paint() {
    menu.dataset.tone = tone.value;
  }
  function refresh() {
    if (!isLoggedIn()) {
      menu.open = false;
      return;
    }
    const name = (getUserName() || "").trim() || "Pengguna";
    byId("nav-user-name").textContent = name;
    byId("profile-name").textContent = name;
    byId("role-label").textContent = isCreator() ? "Creator" : "Pengguna";
    menu.querySelectorAll(".pic").forEach((pic) => {
      pic.textContent = name
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => Array.from(word)[0])
        .join("")
        .toUpperCase();
    });
    tone.value = localStorage.getItem(key()) || "mint";
    paint();
  }
  refresh();
  window.addEventListener("session-updated", refresh);
  tone.onchange = () => {
    paint();
    localStorage.setItem(key(), tone.value);
  };
  byId("prefs").onclick = () => {
    menu.open = false;
    palette.showModal();
  };
  palette.onclose = () => menu.querySelector("summary").focus();
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener("focusin", (e) => {
    if (!menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  menu.ontoggle = () => {
    if (menu.open) {
      byId("mobile-menu").classList.add("hidden");
      byId("menu-btn").setAttribute("aria-expanded", "false");
    }
  };
})();
