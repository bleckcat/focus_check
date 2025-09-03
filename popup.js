document.addEventListener("DOMContentLoaded", function () {
  const currentStatusDiv = document.getElementById("currentStatus");
  const focusLogDiv = document.getElementById("focusLog");
  const clearLogBtn = document.getElementById("clearLog");
  const showOverlayCheckbox = document.getElementById("showOverlay");

  chrome.storage.local.get(["showOverlay"], function (data) {
    showOverlayCheckbox.checked = data.showOverlay !== false; // Default to true
  });

  showOverlayCheckbox.addEventListener("change", function () {
    const showOverlay = showOverlayCheckbox.checked;
    chrome.storage.local.set({ showOverlay: showOverlay });

    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: "TOGGLE_OVERLAY",
          show: showOverlay,
        });
      }
    });
  });

  function checkCurrentFocusStatus() {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(
          tabs[0].id,
          { type: "GET_FOCUS_STATUS" },
          (response) => {
            if (chrome.runtime.lastError) {
              chrome.scripting.executeScript(
                {
                  target: { tabId: tabs[0].id },
                  func: () => {
                    return {
                      documentHidden: document.hidden,
                      windowFocused: document.hasFocus(),
                      timestamp: Date.now(),
                    };
                  },
                },
                (results) => {
                  if (results && results[0] && results[0].result) {
                    const focusData = results[0].result;
                    const isActuallyFocused =
                      !focusData.documentHidden && focusData.windowFocused;

                    chrome.storage.local.set(
                      {
                        currentStatus: isActuallyFocused
                          ? "focused"
                          : "unfocused",
                        lastChecked: focusData.timestamp,
                      },
                      () => {
                        loadData();
                      }
                    );
                  } else {
                    loadData();
                  }
                }
              );
            } else if (response) {
              const isActuallyFocused = response.focused;
              chrome.storage.local.set(
                {
                  currentStatus: isActuallyFocused ? "focused" : "unfocused",
                  lastChecked: response.timestamp,
                },
                () => {
                  loadData();
                }
              );
            } else {
              loadData();
            }
          }
        );
      } else {
        loadData();
      }
    });
  }

  function loadData() {
    chrome.storage.local.get(
      ["currentStatus", "focusLog", "lastChecked"],
      function (data) {
        const status = data.currentStatus || "unknown";

        if (status === "focused") {
          currentStatusDiv.textContent = "Tab/Window is FOCUSED";
          currentStatusDiv.className = "status focused";
        } else if (status === "unfocused") {
          currentStatusDiv.textContent = "Tab/Window is NOT FOCUSED";
          currentStatusDiv.className = "status unfocused";
        } else {
          currentStatusDiv.textContent = "Checking focus status...";
          currentStatusDiv.className = "status";
        }

        const log = data.focusLog || [];
        if (log.length === 0) {
          focusLogDiv.innerHTML =
            '<div style="text-align: center; color: #666;">No focus events logged yet. Try switching between browser tabs or windows.</div>';
        } else {
          const logHtml = log
            .slice()
            .reverse()
            .map((entry) => {
              const statusClass =
                entry.status === "focused" ? "focused" : "unfocused";
              return `<div class="${statusClass}" style="margin: 5px 0; padding: 5px; border-radius: 3px;">${entry.message}</div>`;
            })
            .join("");
          focusLogDiv.innerHTML = logHtml;
        }
      }
    );
  }

  clearLogBtn.addEventListener("click", function () {
    chrome.storage.local.set({ focusLog: [] }, function () {
      loadData();
    });
  });

  checkCurrentFocusStatus();

  const refreshInterval = setInterval(checkCurrentFocusStatus, 2000);

  window.addEventListener("beforeunload", function () {
    clearInterval(refreshInterval);
  });
});
