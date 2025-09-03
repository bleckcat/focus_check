# Focus Check Chrome Extension

A simple Google Chrome extension that monitors browser window focus status using JavaScript.

## Features

- **Real-time focus monitoring**: Tracks when the browser window gains or loses focus
- **Dual detection methods**: Uses both `visibilitychange` and `window.onfocus/onblur` events for better accuracy
- **Visual status indicator**: Shows current focus status in the popup
- **Focus event log**: Maintains a log of focus changes with timestamps
- **Badge indicator**: Extension icon shows ✓ for focused and ✗ for unfocused tabs
- **Console logging**: Logs focus events to browser console for debugging

## Implementation

The extension uses two complementary approaches to detect focus changes:

### Method 1: Document Visibility API
```javascript
document.addEventListener("visibilitychange", function() {
  if (document.hidden) {
    console.log("The browser window has lost focus.");
  } else {
    console.log("The browser window has regained focus.");
  }
});
```

### Method 2: Window Focus/Blur Events
```javascript
window.onfocus = function() {
  console.log("The browser window has regained focus.");
};

window.onblur = function() {
  console.log("The browser window has lost focus.");
};
```

## Files Structure

- `manifest.json` - Extension configuration and permissions
- `popup.html` - Extension popup interface
- `popup.js` - Popup functionality and display logic
- `content.js` - Content script that runs on all web pages to monitor focus
- `background.js` - Background service worker for extension management
- `icons/` - Extension icons (you'll need to add your own icon files)

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension directory
5. The extension icon will appear in your Chrome toolbar

## Usage

1. Click the extension icon in the Chrome toolbar to open the popup
2. The popup shows:
   - Current focus status (focused/unfocused)
   - Real-time log of focus change events
   - Clear log button to reset the event history
3. Switch between browser tabs or applications to see focus changes
4. Check the browser console for additional logging

## Permissions

- `activeTab` - Access to the currently active tab
- `storage` - Store focus event logs locally
- `content_scripts` with `<all_urls>` - Monitor focus on all websites

## Browser Compatibility

This extension is built for Chrome using Manifest V3 and should work with:
- Google Chrome 88+
- Microsoft Edge 88+
- Other Chromium-based browsers

## Notes

- Focus detection works differently depending on the context (tab switching vs. window switching)
- The `visibilitychange` event is more reliable for tab switching
- The `focus/blur` events are better for detecting when the entire browser window loses focus
- Both methods are used together for comprehensive focus monitoring
