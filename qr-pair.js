(function () {
  const STORAGE_KEY = "audiobridge_pair_token_v1";

  function getOrCreateToken() {
    let token = localStorage.getItem(STORAGE_KEY);
    if (!token) {
      token = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      localStorage.setItem(STORAGE_KEY, token);
    }
    return token;
  }

  function buildPairUrl(ipOrHost) {
    const cleanHost = (ipOrHost || "").trim();
    const token = getOrCreateToken();
    if (cleanHost) {
      const base = cleanHost.startsWith("http") ? cleanHost : `http://${cleanHost}`;
      return `${base.replace(/\/+$/, "")}/?pair=${encodeURIComponent(token)}`;
    }
    const url = new URL(window.location.href);
    url.searchParams.set("pair", token);
    return url.toString();
  }

  function renderQR(ipInputId = "pair-ip-input", imgId = "qr-preview", textId = "pair-url-text") {
    const inputEl = document.getElementById(ipInputId);
    const imgEl = document.getElementById(imgId);
    const textEl = document.getElementById(textId);

    const pairUrl = buildPairUrl(inputEl ? inputEl.value : "");
    // Fallback QR publik via endpoint gambar (tanpa npm install)
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(pairUrl)}`;

    if (imgEl) imgEl.src = qrApiUrl;
    if (textEl) textEl.textContent = pairUrl;
  }

  // Cek jika halaman dibuka dari HP lewat hasil scan ?pair=
  const params = new URLSearchParams(window.location.search);
  if (params.has("pair")) {
    localStorage.setItem("audiobridge_paired_from_qr", params.get("pair"));
    document.body.classList.add("device-connected");
  }

  window.AudioBridgeQR = { renderQR, buildPairUrl };
  document.addEventListener("DOMContentLoaded", () => renderQR());
})();
