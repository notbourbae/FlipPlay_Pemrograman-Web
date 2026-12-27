
const guardLoading = document.getElementById("guard-loading");
const guardMessage = document.getElementById("guard-message");
const creatorContent = document.getElementById("creator-content");
const creatorLogout = document.getElementById("logout-btn");

const mediaForm = document.getElementById("media-form");
const mediaSubmit = document.getElementById("media-submit");
const mediaMessage = document.getElementById("media-message");
const mediaStatus = document.getElementById("media-status");
const mediaList = document.getElementById("creator-media-list");

const refreshMedia = document.getElementById("refresh-media");
const formHeading = document.getElementById("form-heading");
const cancelEdit = document.getElementById("cancel-edit");
const mediaId = document.getElementById("media-id");

let mediaData = [];
let isSubmitting = false;
let isFetching = false;
let editingId = null;

function showMessage(element, message, type = "error") {
  element.textContent = message;

  element.classList.remove(
    "text-red-400",
    "text-emerald-400",
    "text-slate-400",
  );

  const colors = {
    success: "text-emerald-400",
    error: "text-red-400",
    loading: "text-slate-400",
    info: "text-slate-400",
  };

  element.classList.add(colors[type] || colors.info);
}

function redirectToLogin(message) {
  sessionStorage.setItem("authMessage", message);
  sessionStorage.setItem("authMessageType", "error");

  window.location.replace("login.html");
}

async function creatorGuard() {
  creatorContent.hidden = true;

  if (!getToken()) {
    clearSession();

    redirectToLogin("Silakan masuk untuk mengakses Creator Studio.");

    return false;
  }

  try {
    const result = await apiFetch("/auth/me");
    const user = result.user;

    localStorage.setItem("userRole", user.role);
    localStorage.setItem("userName", user.name);
    localStorage.setItem("userId", user.id);

    if (user.role !== "creator") {
      redirectToLogin("Akses ditolak. Creator Studio hanya untuk creator.");

      return false;
    }

    el("user-menu").classList.remove("hidden");
    window.dispatchEvent(new Event("session-updated"));

    guardLoading.hidden = true;
    creatorContent.hidden = false;

    return true;
  } catch (error) {
    if (error.status === 401) {
      clearSession();

      redirectToLogin("Sesi telah berakhir. Silakan masuk kembali.");
    } else if (error.status === 403) {
      redirectToLogin("Anda tidak memiliki hak akses Creator Studio.");
    } else {
      guardMessage.textContent = error.message;

      guardLoading.querySelector(".animate-spin")?.remove();
    }

    return false;
  }
}

function handleCreatorError(error, element) {
  if (error.status === 401) {
    clearSession();

    redirectToLogin("Sesi telah berakhir. Silakan masuk kembali.");

    return;
  }

  if (error.status === 403) {
    showMessage(element, "Anda tidak memiliki hak akses.", "error");

    return;
  }

  showMessage(element, error.message || "Terjadi kesalahan.", "error");
}

function clearValidationErrors() {
  mediaForm.querySelectorAll("[id^='error-']").forEach((element) => {
    element.textContent = "";
  });

  mediaForm.querySelectorAll("input").forEach((input) => {
    input.classList.remove("border-red-500");
  });
}

function showValidationErrors(errors) {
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





async function getMedia() {
  if (isFetching) return;

  isFetching = true;
  refreshMedia.disabled = true;

  showMessage(mediaStatus, "Memuat daftar konten...", "loading");

  try {
    let page = 1;
    let lastPage = 1;

    const allMedia = [];

    do {
      const result = await apiFetch(`/media?page=${page}`);

      allMedia.push(...result.data);

      lastPage = result.meta?.last_page || 1;

      page++;
    } while (page <= lastPage);

    mediaData = allMedia;

    updateLibrary();

    showMessage(
      mediaStatus,
      `${mediaData.length} konten berhasil dimuat.`,
      "success",
    );
  } catch (error) {
    handleCreatorError(error, mediaStatus);
  } finally {
    isFetching = false;
    refreshMedia.disabled = false;
  }
}





function createCell(value) {
  const cell = document.createElement("td");

  cell.className = "p-4";
  cell.textContent = value ?? "-";

  return cell;
}

function renderMedia(items) {
  mediaList.replaceChildren();

  if (items.length === 0) {
    const row = document.createElement("tr");
    const cell = createCell(
      mediaData.length ? "Tidak ada judul yang cocok." : "Belum ada konten.",
    );

    cell.colSpan = 6;
    cell.className = "p-6 text-center text-slate-400";

    row.appendChild(cell);
    mediaList.appendChild(row);

    return;
  }

  items.forEach((media) => {
    const row = document.createElement("tr");

    row.className = "border-b border-slate-800 hover:bg-slate-800/40";

    
    const coverCell = document.createElement("td");

    coverCell.className = "p-4";

    if (media.cover_url) {
      const image = document.createElement("img");

      image.src = new URL(media.cover_url, API_BASE_URL).href;
      image.width = 48;
      image.height = 64;
      image.alt = media.title;
      image.className = "w-12 h-16 object-cover rounded-lg";

      image.loading = "lazy";

      image.addEventListener("error", () => {
        coverCell.textContent = "Tanpa sampul";
      });

      coverCell.appendChild(image);
    } else {
      coverCell.textContent = "Tanpa sampul";

      coverCell.classList.add("text-slate-500", "text-xs");
    }

    
    const actionCell = document.createElement("td");

    actionCell.className = "p-4";

    const actionWrapper = document.createElement("div");

    actionWrapper.className = "flex gap-2";

    
    const editButton = document.createElement("button");

    editButton.type = "button";
    editButton.textContent = "Ubah";
    editButton.setAttribute("aria-label", "Ubah " + media.title);
    editButton.title = "Ubah";

    editButton.className =
      "bg-blue-600 hover:bg-blue-500 px-3 py-2 " +
      "rounded-lg text-xs text-white";

    editButton.addEventListener("click", () => {
      editMedia(media.id);
    });

    
    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.textContent = "Hapus";
    deleteButton.setAttribute("aria-label", "Hapus " + media.title);
    deleteButton.title = "Hapus";

    deleteButton.className =
      "bg-red-600 hover:bg-red-500 px-3 py-2 " +
      "rounded-lg text-xs text-white disabled:opacity-50";

    deleteButton.addEventListener("click", () => {
      deleteMedia(media.id, media.title, deleteButton);
    });

    actionWrapper.append(editButton, deleteButton);

    actionCell.appendChild(actionWrapper);

    row.append(
      coverCell,
      createCell(media.title),
      createCell(media.type),
      createCell(media.genre),
      createCell(media.rating),
      actionCell,
    );

    mediaList.appendChild(row);
  });
}





function createMediaFormData() {
  const formData = new FormData();

  formData.append("title", document.getElementById("title").value.trim());

  formData.append("type", document.getElementById("type").value.trim());

  formData.append("genre", document.getElementById("genre").value.trim());

  formData.append("rating", document.getElementById("rating").value);

  formData.append("episodes", document.getElementById("episodes").value);

  formData.append("studio", document.getElementById("studio").value.trim());

  const cover = document.getElementById("cover_path");

  if (cover.files.length > 0) {
    formData.append("cover_path", cover.files[0]);
  }

  return formData;
}





function resetMediaForm() {
  mediaForm.reset();
  showThumb();

  editingId = null;
  mediaId.value = "";

  formHeading.textContent = "Tambah Konten";
  mediaSubmit.textContent = "Simpan Konten";

  cancelEdit.hidden = true;

  clearValidationErrors();
}





mediaForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isSubmitting) return;

  clearValidationErrors();

  isSubmitting = true;
  mediaSubmit.disabled = true;
  cancelEdit.disabled = true;

  const isEditing = editingId !== null;

  mediaSubmit.textContent = "Menyimpan...";

  showMessage(mediaMessage, "Sedang menyimpan konten...", "loading");

  try {
    const formData = createMediaFormData();

    if (isEditing) {
      
      formData.append("_method", "PATCH");

      await apiFetch(`/media/${editingId}`, {
        method: "POST",
        body: formData,
      });
    } else {
      await apiFetch("/media", {
        method: "POST",
        body: formData,
      });
    }

    resetMediaForm();

    showMessage(mediaMessage, "", "success");
    el("editor").close();
    el("find").value = "";
    el("category").value = "";
    await getMedia();
    if (!mediaStatus.classList.contains("text-red-400"))
      showMessage(
        mediaStatus,
        isEditing ? "Perubahan disimpan." : "Konten ditambahkan.",
        "success",
      );
  } catch (error) {
    if (error.status === 422) {
      showValidationErrors(error.body?.errors || {});

      showMessage(
        mediaMessage,
        "Silakan perbaiki data yang belum valid.",
        "error",
      );
    } else {
      handleCreatorError(error, mediaMessage);
    }
  } finally {
    isSubmitting = false;

    mediaSubmit.disabled = false;
    cancelEdit.disabled = false;

    mediaSubmit.textContent =
      editingId !== null ? "Simpan Perubahan" : "Simpan Konten";
  }
});





function editMedia(id) {
  if (isSubmitting) return;

  const media = mediaData.find((item) => String(item.id) === String(id));

  if (!media) return;

  clearValidationErrors();

  editingId = media.id;
  mediaId.value = media.id;

  document.getElementById("title").value = media.title ?? "";

  document.getElementById("type").value = media.type ?? "";

  document.getElementById("genre").value = media.genre ?? "";

  document.getElementById("rating").value = media.rating ?? "";

  document.getElementById("episodes").value = media.episodes ?? "";

  document.getElementById("studio").value = media.studio ?? "";

  document.getElementById("cover_path").value = "";

  formHeading.textContent = "Edit Konten";
  mediaSubmit.textContent = "Simpan Perubahan";

  cancelEdit.hidden = false;

  showMessage(mediaMessage, "Sedang mengedit: " + media.title, "info");

  showThumb(media.cover_url);
  el("editor").showModal();
  el("title").focus();
}





cancelEdit.addEventListener("click", () => {
  resetMediaForm();
  el("editor").close();

  showMessage(mediaMessage, "Pengeditan dibatalkan.", "info");
});





async function deleteMedia(id, title, button) {
  if (isSubmitting) return;

  const confirmed = await askRemoval(title);

  if (!confirmed) return;

  button.disabled = true;
  button.textContent = "Menghapus...";

  showMessage(mediaStatus, "Sedang menghapus konten...", "loading");

  try {
    await apiFetch(`/media/${id}`, {
      method: "DELETE",
    });

    if (String(editingId) === String(id)) {
      resetMediaForm();
    }

    await getMedia();

    if (!mediaStatus.classList.contains("text-red-400")) {
      showMessage(mediaStatus, "Konten berhasil dihapus.", "success");
    }
  } catch (error) {
    handleCreatorError(error, mediaStatus);
  } finally {
    button.disabled = false;
    button.textContent = "Hapus";
  }
}





creatorLogout.addEventListener("click", async () => {
  if (creatorLogout.disabled) return;

  creatorLogout.disabled = true;
  creatorLogout.textContent = "Memproses...";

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

    window.location.replace("login.html");
  }
});





refreshMedia.addEventListener("click", getMedia);





async function initCreator() {
  const authorized = await creatorGuard();

  if (!authorized) return;

  mediaSubmit.disabled = false;
  refreshMedia.disabled = false;

  await getMedia();
}

initCreator();

function filterLibrary() {
  const subset = mediaData.filter(
    (item) =>
      (!el("category").value || item.type === el("category").value) &&
      String(item.title)
        .toLowerCase()
        .includes(el("find").value.trim().toLowerCase()),
  );
  renderMedia(subset);
  if (!mediaStatus.classList.contains("text-red-400") && !isFetching)
    showMessage(
      mediaStatus,
      subset.length + " dari " + mediaData.length + " judul",
      "info",
    );
}
function updateLibrary() {
  const category = el("category"),
    previous = category.value;
  const types = [
    ...new Set(mediaData.map((item) => item.type).filter(Boolean)),
  ].sort();
  category.replaceChildren(
    new Option("Semua jenis", ""),
    ...types.map((t) => new Option(t, t)),
  );
  if (types.includes(previous)) category.value = previous;
  const stats = el("stats");
  stats.replaceChildren();
  for (const [name, value] of [
    ["Total judul", mediaData.length],
    ["Jenis konten", types.length],
    ["Dengan sampul", mediaData.filter((m) => m.cover_url).length],
  ]) {
    const group = document.createElement("div"),
      label = document.createElement("dt"),
      number = document.createElement("dd");
    label.textContent = name;
    number.textContent = value;
    group.append(label, number);
    stats.append(group);
  }
  filterLibrary();
}
el("find").oninput = filterLibrary;
el("category").onchange = filterLibrary;
el("add").onclick = () => {
  resetMediaForm();
  showMessage(mediaMessage, "", "info");
  el("editor").showModal();
  el("title").focus();
};
el("editor").oncancel = (e) => {
  if (isSubmitting) e.preventDefault();
};
el("close-editor").onclick = () => {
  if (!isSubmitting) el("editor").close();
};
function askRemoval(title) {
  const box = el("remove");
  el("warning").textContent =
    "“" +
    title +
    "” akan dihapus dari katalog. Tindakan ini tidak dapat dibatalkan.";
  box.returnValue = "";
  box.showModal();
  return new Promise(
    (resolve) => (box.onclose = () => resolve(box.returnValue === "delete")),
  );
}
let previewUrl;
const fileField = el("cover_path"),
  zone = el("drop");
function showThumb(url) {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  const thumb = el("thumb");
  thumb.hidden = !url;
  thumb.onerror = () => {
    thumb.hidden = true;
  };
  if (url) thumb.src = new URL(url, API_BASE_URL).href;
  else thumb.removeAttribute("src");
  fileField.setCustomValidity("");
}
fileField.onchange = () => {
  const file = fileField.files[0];
  showThumb();
  const issue =
    file &&
    (file.size > 10485760 || !/^(image\/(jpeg|png|webp))$/.test(file.type))
      ? "Pilih JPG, PNG atau WebP hingga 10 MB."
      : "";
  el("error-cover_path").textContent = issue;
  fileField.setCustomValidity(issue);
  if (file && !issue) {
    previewUrl = URL.createObjectURL(file);
    el("thumb").src = previewUrl;
    el("thumb").hidden = false;
  }
};
zone.ondragover = (e) => {
  e.preventDefault();
  zone.classList.add("drag");
};
zone.ondragleave = () => zone.classList.remove("drag");
zone.ondrop = (e) => {
  e.preventDefault();
  zone.classList.remove("drag");
  if (!e.dataTransfer.files.length) return;
  const dt = new DataTransfer();
  dt.items.add(e.dataTransfer.files[0]);
  fileField.files = dt.files;
  fileField.onchange();
};
