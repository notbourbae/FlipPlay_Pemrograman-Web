const el = (id) => document.getElementById(id);
const brand =
  '<a class="brand" href="index.html"><i></i>Flip<span>Play</span></a>';
const demo = document.body.hasAttribute("data-demo");
const inStudio = document.body.classList.contains("studio");
const links = inStudio
  ? '<a href="index.html#explore">Katalog</a><a href="#library">Daftar konten</a>'
  : '<a href="#home">Beranda</a><a href="#explore">Katalog</a><a href="#contact">Kontak</a>';
document.querySelector("header").innerHTML =
  `<div class="wrap bar">${brand}<nav>${links}</nav>
<div id="guest-menu" class="hidden"><a href="login.html">Masuk</a><a class="mint" href="register.html">Daftar</a></div>
<details id="user-menu" class="hidden">
<summary aria-label="Menu profil"><span class="pic"></span><span id="nav-user-name"></span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg></summary>
<div class="panel">
<div class="identity"><span class="pic"></span><div><strong id="profile-name"></strong><span id="role-label"></span></div></div>
<a id="creator-menu" class="hidden" href="creator-studio.html"><i class="ico film"></i>Creator Studio</a>
<button id="prefs">Warna avatar</button>
<button id="logout-btn">Keluar</button>
</div></details>
<dialog id="palette" aria-labelledby="pref-title">
<h2 id="pref-title">Pengaturan akun</h2>
<label for="tone">Warna avatar</label>
<select id="tone"><option value="mint">Mint</option><option value="sky">Biru langit</option><option value="peach">Persik</option><option value="lilac">Ungu muda</option></select>
<p>Warna tersimpan di browser ini untuk akunmu.</p>
<form method="dialog"><button class="mint">Selesai</button></form></dialog>
<button id="menu-btn" aria-expanded="false" aria-controls="mobile-menu" aria-label="Menu"><i class="ico menu"></i></button>
</div><nav id="mobile-menu" class="hidden">${links}</nav><div id="nav-message" role="status"></div>`;
function toggleNav(open) {
  el("mobile-menu").classList.toggle("hidden", !open);
  el("menu-btn").setAttribute("aria-expanded", String(open));
}
document.addEventListener("click", (e) =>
  toggleNav(
    !!e.target.closest("#menu-btn") &&
      el("mobile-menu").classList.contains("hidden"),
  ),
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !el("mobile-menu").classList.contains("hidden")) {
    toggleNav(false);
    el("menu-btn").focus();
  }
});
function highlight() {
  if (inStudio) return;
  let active =
    el("explore").getBoundingClientRect().top < 135 ? "#explore" : "#home";
  if (
    el("contact").getBoundingClientRect().top < 135 ||
    window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3
  )
    active = "#contact";
  document.querySelectorAll("header nav a").forEach((a) => {
    if (a.hash === active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", highlight, { passive: true });
addEventListener("resize", () => {
  toggleNav(false);
  highlight();
});
addEventListener("pageshow", (event) => {
  if (event.persisted) location.reload();
  else highlight();
});
