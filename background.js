// Background service worker for Ally extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('Ally extension installed');
});

// Listen for tab updates to apply profile changes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Apply profile when page loads
    chrome.storage.local.get(['activeProfile'], (result) => {
      if (result.activeProfile) {
        chrome.tabs.sendMessage(tabId, {
          action: 'applyProfile',
          profile: result.activeProfile
        }).catch(() => {
          // Content script might not be ready yet
        });
      }
    });
  }
});

