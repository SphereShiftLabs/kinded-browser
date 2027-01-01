'use strict';
// J137 Pass 09: configure the Electron-ported Reddit social script (tags, opt-in hiding of flagged people) from the worker.
chrome.runtime.sendMessage({ type: 'kinded-reddit-social' }, (r) => { void chrome.runtime.lastError; if (r?.ok && globalThis.__kindedSocial) globalThis.__kindedSocial.configure(r.value); });
