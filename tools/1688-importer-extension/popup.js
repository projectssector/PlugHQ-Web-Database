const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");
const sendBtn = document.getElementById("send");

function setStatus(msg, cls = "") {
  statusEl.className = cls;
  statusEl.textContent = msg;
}

async function getConfig() {
  return chrome.storage.sync.get({ appUrl: "http://localhost:3000", secret: "" });
}

document.getElementById("options").addEventListener("click", async (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

sendBtn.addEventListener("click", async () => {
  sendBtn.disabled = true;
  resultEl.hidden = true;
  setStatus("Extracting from current tab...");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error("No active tab.");
    const extracted = await chrome.tabs.sendMessage(tab.id, { type: "PLUGHQ_EXTRACT_1688" });
    if (!extracted?.ok) throw new Error(extracted?.error || "Extraction failed. Make sure you are on a 1688 offer page.");

    const { appUrl, secret } = await getConfig();
    if (!secret) throw new Error("Missing shared secret. Open extension options first.");
    setStatus("Sending draft to Plug HQ...");
    const res = await fetch(`${appUrl.replace(/\/$/, "")}/api/import/ingest`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-importer-secret": secret },
      body: JSON.stringify(extracted.payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Ingest failed (${res.status})`);
    setStatus(`Draft sent. Job: ${data.job?.id || "created"}`, "ok");
    resultEl.hidden = false;
    resultEl.textContent = JSON.stringify(data.job, null, 2);
  } catch (err) {
    setStatus(err.message || String(err), "err");
  } finally {
    sendBtn.disabled = false;
  }
});
