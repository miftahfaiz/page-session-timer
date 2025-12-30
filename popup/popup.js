const urlInput = document.getElementById("urlInput");
const saveBtn = document.getElementById("saveBtn");

// Load saved URL pattern
chrome.storage.sync.get("targetUrl", (data) => {
  if (data.targetUrl) {
    urlInput.value = data.targetUrl;
  }
});

// Save URL pattern
saveBtn.addEventListener("click", () => {
  const url = urlInput.value.trim();
  
  if (!url) {
    alert("Please enter a URL pattern");
    return;
  }

  chrome.storage.sync.set({ targetUrl: url }, () => {
    saveBtn.textContent = "✓ Saved!";
    saveBtn.style.background = "#2196F3";
    
    setTimeout(() => {
      saveBtn.textContent = "Save URL Pattern";
      saveBtn.style.background = "#4CAF50";
      window.close();
    }, 800);
  });
});
