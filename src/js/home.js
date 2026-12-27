const container = el("animeContainer"),
  statusLine = el("catalog-status");
let data = [],
  state = "idle",
  kind = "semua";
function node(tag, text, cls = "") {
  const n = document.createElement(tag);
  n.className = cls;
  n.textContent = text;
  return n;
}
function cover(item) {
  const frame = node("div", "Tanpa sampul", "poster");
  if (demo && Number.isInteger(item.sample)) {
    frame.textContent = "";
    frame.style.backgroundImage = "url(sample.png)";
    frame.style.backgroundPosition = item.sample * 25 + "% center";
  } else if (item.cover_url) {
    try {
      const url = new URL(item.cover_url, API_BASE_URL);
      if (["https:", "http:"].includes(url.protocol)) {
        const image = new Image(360, 480);
        image.alt = "";
        image.loading = "lazy";
        image.onerror = () => {
          frame.textContent = "Tanpa sampul";
        };
        image.src = url.href;
        frame.replaceChildren(image);
      }
    } catch {
      
    }
  }
  return frame;
}
function detail(item) {
  el("detail-title").textContent = item.title || "Tanpa judul";
  el("detail-cover").replaceChildren(cover(item));
  const list = el("detail-info");
  list.replaceChildren();
  for (const [key, val] of Object.entries({
    Jenis: item.type,
    Genre: item.genre,
    Rating: item.rating == null ? null : item.rating + "%",
    Episode: item.episodes,
    Studio: item.studio,
  })) {
    if (val != null && val !== "")
      list.append(node("dt", key), node("dd", val));
  }
  el("media-detail").showModal();
}
function render() {
  if (state !== "ready") return;
  const query = el("searchAnime").value.trim().toLowerCase(),
    filter = el("mood").value;
  const items = data.filter(
    (m) =>
      String(m.title ?? "")
        .toLowerCase()
        .includes(query) &&
      (kind === "semua" || String(m.type).trim().toLowerCase() === kind) &&
      (filter === "all" ||
        (filter === "binge" ? m.episodes > 12 : m.rating > 80)),
  );
  container.replaceChildren();
  statusLine.textContent = items.length + " dari " + data.length + " judul";
  for (const item of items) {
    const card = node("article", ""),
      title = item.title || "Tanpa judul";
    const heading = node("h3", ""),
      button = node("button", title);
    button.setAttribute("aria-label", "Lihat detail " + title);
    button.onclick = () => detail(item);
    heading.append(button);
    const poster = cover(item);
    if (item.rating != null)
      poster.append(node("span", item.rating + "%", "score"));
    card.append(
      poster,
      heading,
      node("p", [item.type, item.genre].filter(Boolean).join(" · ")),
    );
    container.append(card);
  }
  if (!items.length) {
    const empty = node(
      "div",
      data.length ? "Tidak ada judul yang cocok." : "Katalog masih kosong.",
      "empty",
    );
    if (data.length) {
      const reset = node("button", "Hapus filter", "secondary");
      reset.onclick = () => {
        el("searchAnime").value = "";
        el("mood").value = "all";
        el("semua").click();
        el("searchAnime").focus();
      };
      empty.append(reset);
    }
    container.append(empty);
  }
}
async function load() {
  if (state === "loading") return;
  state = "loading";
  el("catalog-refresh").disabled = true;
  statusLine.textContent = "Memuat katalog…";
  container.replaceChildren(
    ...Array.from({ length: 5 }, () => node("div", "", "skeleton")),
  );
  try {
    const all = [];
    let page = 1,
      last = 1;
    do {
      const response = await apiFetch("/media?page=" + page++);
      if (!Array.isArray(response?.data))
        throw Error("Format data tidak sesuai.");
      all.push(...response.data);
      last = Number(response.meta?.last_page) || 1;
    } while (page <= last);
    data = all;
    state = "ready";
    render();
  } catch {
    state = "failed";
    statusLine.textContent =
      "Katalog gagal dimuat. Periksa koneksi lalu coba lagi.";
    const retry = node("button", "Coba lagi", "secondary");
    retry.onclick = load;
    container.replaceChildren(retry);
  } finally {
    el("catalog-refresh").disabled = false;
    highlight();
  }
}
document.querySelectorAll(".types button").forEach(
  (b) =>
    (b.onclick = () => {
      el(kind).setAttribute("aria-pressed", "false");
      kind = b.id;
      b.setAttribute("aria-pressed", "true");
      render();
    }),
);
el("searchAnime").oninput = render;
el("mood").onchange = render;
el("catalog-refresh").onclick = load;
load();
