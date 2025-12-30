(function() {
  'use strict';
  
  // Prevent multiple executions
  if (window.pageTimerLoaded) return;
  window.pageTimerLoaded = true;

  const STORAGE_KEY = "page_session_timer_logs";

  // Check if URL matches pattern
  function urlMatches(pattern, url) {
    const regex = new RegExp("^" + pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
    return regex.test(url);
  }

  // Format milliseconds to MM:SS
  function formatTime(ms) {
    const sec = Math.floor(ms / 1000);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // Get logs from storage
  function getLogs(callback) {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      callback(result[STORAGE_KEY] || []);
    });
  }

  // Save logs to storage
  function saveLogs(logs) {
    chrome.storage.local.set({ [STORAGE_KEY]: logs });
  }

  // Initialize timer
  chrome.storage.sync.get("targetUrl", (data) => {
    if (!data.targetUrl) return;
    if (!urlMatches(data.targetUrl, window.location.href)) return;

    // Remove any existing timer
    const existing = document.getElementById("pageTimer");
    if (existing) existing.remove();

    const startTime = Date.now();
    const startISO = new Date(startTime).toISOString();
    let sessionSaved = false;

    // Create timer panel
    const timer = document.createElement("div");
    timer.id = "pageTimer";
    timer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:18px;">⏱ <span id="timerDisplay">00:00</span></span>
        <button id="closeTimer" style="background:none;border:none;color:#fff;cursor:pointer;font-size:16px;">✖</button>
      </div>
    `;
    Object.assign(timer.style, {
      position: "fixed",
      bottom: "20px",
      right: "20px",
      width: "200px",
      padding: "12px",
      background: "rgba(0,0,0,0.9)",
      color: "#fff",
      fontFamily: "monospace",
      fontSize: "14px",
      borderRadius: "8px",
      zIndex: "2147483647",
      boxShadow: "0 4px 12px rgba(0,0,0,0.5)"
    });
    document.body.appendChild(timer);

    // Update timer display
    const timerDisplay = document.getElementById("timerDisplay");
    const interval = setInterval(() => {
      timerDisplay.textContent = formatTime(Date.now() - startTime);
    }, 1000);

    // Save session
    function saveSession() {
      if (sessionSaved) return;
      sessionSaved = true;

      const duration = Date.now() - startTime;
      if (duration < 3000) return; // Minimum 3 seconds

      getLogs((logs) => {
        logs.push({
          url: window.location.href,
          start: startISO,
          end: new Date().toISOString(),
          duration: duration
        });
        saveLogs(logs);
      });
    }

    // Event listener
    document.getElementById("closeTimer").onclick = () => {
      clearInterval(interval);
      saveSession();
      timer.remove();
    };

    // Save only on page unload/navigation (not tab switch)
    window.addEventListener("pagehide", saveSession);
  });
})();
