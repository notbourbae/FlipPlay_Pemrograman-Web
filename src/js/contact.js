(() => {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("contact-result");
  const recipient = document.querySelector('#contact a[href^="mailto:"]').href;
  const value = (key) => document.getElementById("contact-" + key).value.trim();
  const body = () =>
    value("message") + "\r\n\r\n" + value("name") + "\r\n" + value("email");
  form.oninput = (e) => {
    status.textContent = "";
    e.target.setCustomValidity(
      e.target.value.trim() ? "" : "Isi kolom ini terlebih dahulu.",
    );
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    status.textContent =
      "Jika aplikasi email tidak terbuka, salin pesan dan kirim ke alamat yang tertera.";
    location.href =
      recipient +
      "?subject=" +
      encodeURIComponent(value("subject")) +
      "&body=" +
      encodeURIComponent(body());
  };
  document.getElementById("copy-contact").onclick = async () => {
    if (!form.reportValidity()) return;
    const text = value("subject") + "\n\n" + body();
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Pesan disalin. Tempelkan di aplikasi email kamu.";
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.readOnly = true;
      area.setAttribute("aria-label", "Pesan untuk disalin");
      status.textContent =
        "Pilih Salin atau tekan Ctrl+C untuk menyalin teks ini.";
      status.append(area);
      area.select();
    }
  };
})();
