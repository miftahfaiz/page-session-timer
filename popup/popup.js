const input = document.getElementById("urlInput");
const button = document.getElementById("saveBtn");

// load URL
chrome.storage.sync.get("targetUrl", (data) => {
    if(data.targetUrl) input.value = data.targetUrl;
});

button.addEventListener("click", () => {
    chrome.storage.sync.set({ targetUrl: input.value});
    window.close();
});

