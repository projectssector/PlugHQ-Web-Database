function text(el) {
  return (el?.textContent || "").replace(/\s+/g, " ").trim();
}

function collectImages() {
  const urls = new Set();
  document.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("data-lazy-src") || img.getAttribute("data-src") || img.currentSrc || img.src;
    if (!src) return;
    const clean = src.split("?")[0];
    if (/alicdn|1688/.test(clean) && /\.(jpg|jpeg|png|webp)/i.test(clean)) urls.add(clean.startsWith("//") ? `https:${clean}` : clean);
  });
  return [...urls].slice(0, 20);
}

function collectSpecs() {
  const specs = [];
  document.querySelectorAll("table tr").forEach((row) => {
    const cells = [...row.querySelectorAll("th,td")].map(text).filter(Boolean);
    if (cells.length >= 2) specs.push({ label: cells[0], value: cells.slice(1).join(" ") });
  });
  document.querySelectorAll("[class*=attr], [class*=sku], [class*=feature]").forEach((el) => {
    const t = text(el);
    if (t.includes(":") || t.includes("：")) {
      const [label, ...rest] = t.split(/[:：]/);
      if (label && rest.length) specs.push({ label: label.trim(), value: rest.join(":").trim() });
    }
  });
  const seen = new Set();
  return specs.filter((s) => {
    const k = `${s.label}|${s.value}`;
    if (seen.has(k) || !s.label || !s.value) return false;
    seen.add(k);
    return true;
  }).slice(0, 40);
}

function extract1688() {
  const offerId = location.pathname.match(/offer\/(\d+)/)?.[1] || new URL(location.href).searchParams.get("id") || undefined;
  const title = text(document.querySelector("h1")) || document.title.replace(/-1688.*$/i, "").trim();
  const description = text(document.querySelector("[class*=description], [class*=detail], [id*=description]")) || "";
  return {
    sourceUrl: location.href,
    offerId,
    titleOriginal: title,
    title,
    descriptionOriginal: description,
    description,
    specs: collectSpecs(),
    images: collectImages().map((url) => ({ url, selected: true })),
    raw: { extractedAt: new Date().toISOString(), pageTitle: document.title },
  };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "PLUGHQ_EXTRACT_1688") {
    try { sendResponse({ ok: true, payload: extract1688() }); }
    catch (e) { sendResponse({ ok: false, error: String(e) }); }
  }
  return true;
});
