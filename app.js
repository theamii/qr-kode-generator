const STORAGE_KEY = "qr-generator-sites";

const addForm = document.getElementById("add-form");
const siteNameInput = document.getElementById("site-name");
const siteUrlInput = document.getElementById("site-url");
const siteList = document.getElementById("site-list");
const emptyState = document.getElementById("empty-state");
const siteCount = document.getElementById("site-count");

let sites = loadSites();

addForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = siteNameInput.value.trim();
  const url = normalizeUrl(siteUrlInput.value.trim());

  if (!isValidUrl(url)) {
    alert("Skriv inn en gyldig nettadresse, f.eks. https://eksempel.no");
    return;
  }

  sites.push({
    id: crypto.randomUUID(),
    name: name || url,
    url,
    createdAt: Date.now(),
  });

  saveSites();
  render();
  addForm.reset();
  siteUrlInput.focus();
});

siteList.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "delete") {
    if (!confirm("Vil du slette denne QR-koden?")) return;
    sites = sites.filter((site) => site.id !== id);
    saveSites();
    render();
    return;
  }

  if (action === "download") {
    const site = sites.find((entry) => entry.id === id);
    if (!site) return;
    await downloadQr(site);
  }
});

function loadSites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSites() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
}

function normalizeUrl(value) {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
}

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function render() {
  siteCount.textContent = String(sites.length);
  const hasSites = sites.length > 0;

  emptyState.hidden = hasSites;
  siteList.hidden = !hasSites;
  siteList.innerHTML = "";

  if (!hasSites) return;

  sites
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt)
    .forEach((site) => {
      const item = document.createElement("li");
      item.className = "site-item";
      item.innerHTML = `
        <div class="qr-wrap" id="qr-${site.id}"></div>
        <div class="site-info">
          <p class="site-name">${escapeHtml(site.name)}</p>
          <p class="site-url">${escapeHtml(site.url)}</p>
          <div class="site-actions">
            <button type="button" class="btn btn-secondary" data-action="download" data-id="${site.id}">
              Last ned PNG
            </button>
            <button type="button" class="btn btn-danger" data-action="delete" data-id="${site.id}">
              Slett
            </button>
          </div>
        </div>
      `;
      siteList.appendChild(item);
      renderQr(site);
    });
}

function renderQr(site) {
  const container = document.getElementById(`qr-${site.id}`);
  if (!container) return;

  QRCode.toCanvas(site.url, {
    width: 120,
    margin: 1,
    color: {
      dark: "#1a1f2e",
      light: "#ffffff",
    },
  }, (error, canvas) => {
    if (error) {
      container.textContent = "Kunne ikke generere QR-kode";
      return;
    }
    container.appendChild(canvas);
  });
}

async function downloadQr(site) {
  const dataUrl = await QRCode.toDataURL(site.url, {
    width: 512,
    margin: 2,
    color: {
      dark: "#1a1f2e",
      light: "#ffffff",
    },
  });

  const link = document.createElement("a");
  const safeName = site.name
    .toLowerCase()
    .replace(/[^a-z0-9æøå]+/gi, "-")
    .replace(/^-|-$/g, "") || "qr-kode";

  link.href = dataUrl;
  link.download = `${safeName}.png`;
  link.click();
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

render();
