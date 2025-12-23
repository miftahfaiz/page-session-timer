const STORAGE_KEY = "page_session_timer_logs";

// ===== URL MATCHER =====
function matchUrl(pattern, url) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp("^" + escaped.replace(/\*/g, ".*") + "$");
  return regex.test(url);
}

chrome.storage.sync.get("targetUrl", (data) => {
  if (!data.targetUrl) return;
  if (!matchUrl(data.targetUrl, location.href)) return;

  // ===== START SESSION =====
  const start = Date.now();
  const startISO = new Date(start).toISOString();

  // ===== CONTAINER =====
  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.bottom = "20px";
  container.style.right = "20px";
  container.style.width = "300px";
  container.style.background = "rgba(0,0,0,0.85)";
  container.style.color = "#fff";
  container.style.fontFamily = "monospace";
  container.style.fontSize = "12px";
  container.style.borderRadius = "8px";
  container.style.zIndex = "999999";
  container.style.boxShadow = "0 2px 10px rgba(0,0,0,.4)";
  document.body.appendChild(container);

  // ===== HEADER =====
  const header = document.createElement("div");
  header.style.display = "flex";
  header.style.justifyContent = "space-between";
  header.style.padding = "8px";
  header.style.borderBottom = "1px solid #444";
  header.innerHTML = `
    <span>⏱ <span id="timerText">00:00</span></span>
    <span>
      <button id="toggleHistory">📋</button>
      <button id="closePanel">✖</button>
    </span>
  `;
  container.appendChild(header);

  header.querySelectorAll("button").forEach((b) => {
    b.style.background = "none";
    b.style.border = "none";
    b.style.color = "#fff";
    b.style.cursor = "pointer";
  });

  // ===== HISTORY PANEL =====
  const historyPanel = document.createElement("div");
  historyPanel.style.display = "none";
  historyPanel.style.maxHeight = "200px";
  historyPanel.style.overflowY = "auto";
  historyPanel.style.padding = "6px";
  container.appendChild(historyPanel);

  // ===== TOTAL TIME =====
  const totalDiv = document.createElement("div");
  totalDiv.style.padding = "6px";
  totalDiv.style.borderTop = "1px solid #444";
  totalDiv.style.fontWeight = "bold";
  totalDiv.style.textAlign = "right";
  historyPanel.appendChild(totalDiv);

  // ===== FOOTER =====
  const footer = document.createElement("div");
  footer.style.padding = "6px";
  footer.style.borderTop = "1px solid #444";
  footer.style.textAlign = "center";
  footer.innerHTML = `<button id="clearHistory">Clear</button>`;
  container.appendChild(footer);

  footer.querySelector("button").style.cssText =
    "background:#c62828;border:none;color:#fff;padding:4px 8px;border-radius:4px;cursor:pointer";

  // ===== FORMAT =====
  function fmt(ms) {
    const s = Math.floor(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function time(t) {
    return new Date(t).toLocaleTimeString();
  }

  // ===== LOAD HISTORY =====
  function loadHistory() {
    historyPanel.innerHTML = "";
    historyPanel.appendChild(totalDiv);

    const logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
      .filter((l) => l.url === location.href)
      .reverse();

    if (!logs.length) {
      historyPanel.innerHTML = "<div style='opacity:.6'>Belum ada sesi</div>";
      return;
    }

    let totalMs = 0;

    logs.forEach((l) => {
      const row = document.createElement("div");
      row.style.padding = "4px 0";
      row.style.borderBottom = "1px dashed #555";
      row.textContent = `${time(l.start)} → ${time(l.end)} | ${fmt(l.durationMs)}`;
      historyPanel.appendChild(row);
      totalMs += l.durationMs;
    });

    totalDiv.textContent = `Total Time: ${fmt(totalMs)}`;
  }

  // ===== TIMER =====
  const timerText = header.querySelector("#timerText");
  const interval = setInterval(() => {
    timerText.textContent = fmt(Date.now() - start);
  }, 1000);

  // ===== EVENTS =====
  header.querySelector("#toggleHistory").onclick = () => {
    historyPanel.style.display =
      historyPanel.style.display === "none" ? "block" : "none";
    loadHistory();
  };

  header.querySelector("#closePanel").onclick = () => {
    container.remove();
  };

  footer.querySelector("#clearHistory").onclick = () => {
    if (!confirm("Hapus semua sesi untuk URL ini?")) return;
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]").filter(
      (l) => l.url !== location.href,
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    loadHistory();
  };

  // ===== SAVE SESSION =====
  function saveSession() {
    const end = Date.now();
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    logs.push({
      url: location.href,
      start: startISO,
      end: new Date(end).toISOString(),
      durationMs: end - start,
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }

  window.addEventListener("beforeunload", () => {
    clearInterval(interval);
    saveSession();
  });
});
