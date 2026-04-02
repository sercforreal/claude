"use strict";

const originalInput = document.getElementById("original-url");
const shortenBtn = document.getElementById("shorten-btn");
const resultBox = document.getElementById("result-box");
const shortInput = document.getElementById("short-url");
const copyBtn = document.getElementById("copy-btn");
const statusEl = document.getElementById("status");

// Load the current tab URL on open
chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  if (tab?.url) {
    originalInput.value = tab.url;
  } else {
    originalInput.value = "";
    setStatus("Could not read the current tab URL.", "error");
    shortenBtn.disabled = true;
  }
});

shortenBtn.addEventListener("click", async () => {
  const url = originalInput.value.trim();
  if (!url) return;

  shortenBtn.disabled = true;
  resultBox.classList.add("hidden");
  setStatus("Shortening…");

  try {
    const short = await shortenUrl(url);
    shortInput.value = short;
    resultBox.classList.remove("hidden");
    setStatus("");
  } catch (err) {
    setStatus(err.message || "Failed to shorten URL.", "error");
  } finally {
    shortenBtn.disabled = false;
  }
});

copyBtn.addEventListener("click", async () => {
  const text = shortInput.value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    setStatus("Copied!", "success");
    setTimeout(() => setStatus(""), 2000);
  } catch {
    setStatus("Copy failed.", "error");
  }
});

/**
 * Shorten a URL using the TinyURL API (no auth required).
 * @param {string} url
 * @returns {Promise<string>} shortened URL
 */
async function shortenUrl(url) {
  const endpoint = `https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`;
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  const short = await response.text();
  if (!short.startsWith("https://") && !short.startsWith("http://")) {
    throw new Error("Unexpected API response.");
  }
  return short;
}

function setStatus(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = "status" + (type ? ` ${type}` : "");
}
