// Old profiles may still embed welcome.html as the browser's special New Tab page.
location.replace(chrome.runtime.getURL('orbit.html'));
