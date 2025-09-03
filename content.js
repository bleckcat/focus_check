let focusLog = [];
let focusOverlay = null;

function createFocusOverlay() {
  if (focusOverlay) return;
  
  focusOverlay = document.createElement('div');
  focusOverlay.id = 'focus-check-overlay';
  focusOverlay.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    padding: 10px 15px;
    border-radius: 8px;
    font-family: Arial, sans-serif;
    font-size: 14px;
    font-weight: bold;
    color: white;
    min-width: 120px;
    text-align: center;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    transition: all 0.3s ease;
    user-select: none;
    opacity: 0.9;
  `;
  
  focusOverlay.addEventListener('dblclick', () => {
    focusOverlay.style.display = focusOverlay.style.display === 'none' ? 'block' : 'none';
  });
  
  document.body.appendChild(focusOverlay);
}

function updateOverlay(isFocused) {
  if (!focusOverlay) createFocusOverlay();
  
  if (isFocused) {
    focusOverlay.textContent = '✓ FOCUSED';
    focusOverlay.style.backgroundColor = '#4CAF50';
    focusOverlay.style.border = '2px solid #45a049';
  } else {
    focusOverlay.textContent = '✗ NOT FOCUSED';
    focusOverlay.style.backgroundColor = '#f44336';
    focusOverlay.style.border = '2px solid #da190b';
  }
}

document.addEventListener("visibilitychange", function() {
  const timestamp = new Date().toLocaleTimeString();
  let message, status;
  
  if (document.hidden) {
    message = `${timestamp}: Browser window/tab lost focus (visibilitychange)`;
    status = 'unfocused';
    console.log("The browser window has lost focus (visibilitychange).");
  } else {
    message = `${timestamp}: Browser window/tab gained focus (visibilitychange)`;
    status = 'focused';
    console.log("The browser window has regained focus (visibilitychange).");
  }
  
  const logEntry = { message, status, timestamp: Date.now() };
  focusLog.push(logEntry);
  
  updateOverlay(status === 'focused');
  
  if (focusLog.length > 50) {
    focusLog = focusLog.slice(-50);
  }
  
  chrome.storage.local.set({ 
    focusLog: focusLog,
    currentStatus: status
  });
  
  chrome.runtime.sendMessage({
    type: 'FOCUS_CHANGE',
    status: status,
    message: message,
    method: 'visibilitychange'
  });
});

window.addEventListener('focus', function() {
  const timestamp = new Date().toLocaleTimeString();
  const message = `${timestamp}: Window gained focus (window.onfocus)`;
  const status = 'focused';
  
  console.log("The browser window has regained focus (window.onfocus).");
  
  const logEntry = { message, status, timestamp: Date.now() };
  focusLog.push(logEntry);
  
  updateOverlay(status === 'focused');
  
  if (focusLog.length > 50) {
    focusLog = focusLog.slice(-50);
  }
  
  chrome.storage.local.set({ 
    focusLog: focusLog,
    currentStatus: status
  });
  
  chrome.runtime.sendMessage({
    type: 'FOCUS_CHANGE',
    status: status,
    message: message,
    method: 'window.onfocus'
  });
});

window.addEventListener('blur', function() {
  const timestamp = new Date().toLocaleTimeString();
  const message = `${timestamp}: Window lost focus (window.onblur)`;
  const status = 'unfocused';
  
  console.log("The browser window has lost focus (window.onblur).");
  
  const logEntry = { message, status, timestamp: Date.now() };
  focusLog.push(logEntry);
  
  updateOverlay(status === 'focused');
  
  if (focusLog.length > 50) {
    focusLog = focusLog.slice(-50);
  }
  
  chrome.storage.local.set({ 
    focusLog: focusLog,
    currentStatus: status
  });
  
  chrome.runtime.sendMessage({
    type: 'FOCUS_CHANGE',
    status: status,
    message: message,
    method: 'window.onblur'
  });
});

function updateFocusStatus() {
  const isCurrentlyFocused = !document.hidden && document.hasFocus();
  
  updateOverlay(isCurrentlyFocused);
  
  chrome.storage.local.set({ 
    currentStatus: isCurrentlyFocused ? 'focused' : 'unfocused',
    lastUpdated: Date.now()
  });
  return isCurrentlyFocused;
}

document.addEventListener('DOMContentLoaded', () => {
  createFocusOverlay();
  updateFocusStatus();
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initializeOverlay();
  });
} else {
  initializeOverlay();
}

function initializeOverlay() {
  chrome.storage.local.get(['showOverlay'], function(data) {
    const shouldShow = data.showOverlay !== false;
    if (shouldShow) {
      createFocusOverlay();
    }
    updateFocusStatus();
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_FOCUS_STATUS') {
    const focusStatus = updateFocusStatus();
    sendResponse({
      focused: focusStatus,
      hidden: document.hidden,
      hasFocus: document.hasFocus(),
      timestamp: Date.now()
    });
  } else if (request.type === 'TOGGLE_OVERLAY') {
    if (request.show) {
      if (focusOverlay) {
        focusOverlay.style.display = 'block';
      } else {
        createFocusOverlay();
        updateFocusStatus();
      }
    } else {
      if (focusOverlay) {
        focusOverlay.style.display = 'none';
      }
    }
  }
  return true; 
});
