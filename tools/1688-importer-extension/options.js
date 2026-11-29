const appUrl = document.getElementById("appUrl");
const secret = document.getElementById("secret");
const status = document.getElementById("status");

chrome.storage.sync.get({ appUrl: "http://localhost:3000", secret: "" }, (cfg) => {
  appUrl.value = cfg.appUrl;
  secret.value = cfg.secret;
});

document.getElementById("save").addEventListener("click", () => {
  chrome.storage.sync.set({ appUrl: appUrl.value.trim(), secret: secret.value.trim() }, () => {
    status.textContent = "Saved.";
    setTimeout(() => (status.textContent = ""), 1500);
  });
});
