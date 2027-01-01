// Restored first-run tabs belong on the current home page. Keep the old tour available by explicit request.
if(!new URLSearchParams(location.search).has('replay'))location.replace(chrome.runtime.getURL('orbit.html'));
