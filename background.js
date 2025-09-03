chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type === "FOCUS_CHANGE") {
    console.log(`Background: ${message.message} (via ${message.method})`);

    if (message.status === "focused") {
      chrome.action.setBadgeText({ text: "✓", tabId: sender.tab.id });
      chrome.action.setBadgeBackgroundColor({
        color: "#4CAF50",
        tabId: sender.tab.id,
      });
    } else {
      chrome.action.setBadgeText({ text: "✗", tabId: sender.tab.id });
      chrome.action.setBadgeBackgroundColor({
        color: "#F44336",
        tabId: sender.tab.id,
      });
    }
  }
});

chrome.runtime.onStartup.addListener(() => {
  chrome.action.setBadgeText({ text: "" });
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({ text: "" });
  console.log("Focus Check extension installed and ready!");
});
