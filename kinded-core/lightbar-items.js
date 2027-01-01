// The Lightbar's kits and items (Nov 17, 2026). def = shown when the bar is folded (Joe's red boxes); people change these.
// kind: 'run' (does something), 'toggle' (an on/off switch saved in settings), 'soon' (shown honestly as coming).
window.LIGHTBAR_KITS = [
  { id: 'go', title: 'Go', items: [
    { id: 'search', icon: '⌕', label: 'Kinded Search', def: true, kind: 'run' },
    { id: 'engines', icon: '⇄', label: 'Other engines', kind: 'run' },
    { id: 'youtube', icon: '▶', label: 'YouTube', def: true, kind: 'run' },
    { id: 'live', icon: '◉', label: 'Kinded Pulse', def:true, kind: 'run' },
    { id: 'mine', icon: '◎', label: 'My Kinded', kind: 'run' },
    { id: 'dashboard', icon: '⌂', label: 'Home dashboard', kind: 'run' },
    { id: 'bookmarks', icon: '☆', label: 'Bookmarks', kind: 'run' },
    { id: 'tour', icon: '?', label: 'Lightbar tour', kind: 'run' },
  ] },
  { id: 'spaces', title: 'Spaces', items: [
    { id: 'workspaces', icon: '▦', label: 'Workspaces', def: true, kind: 'run' },
    { id: 'whereWasI', icon: '↺', label: 'Where was I?', kind: 'run' },
    { id: 'sleepTabs', icon: '☾', label: 'Sleep idle tabs', kind: 'toggle', tool: 'sleepTabs' },
  ] },
  { id: 'calm', title: 'Calm', items: [
    { id: 'kinded', icon: '✧', label: 'Kinded', def: true, kind: 'toggle', pref: 'on' },
    { id: 'peek', icon: '◐', label: 'Tap to peek', kind: 'toggle', pref: 'peek' },
    { id: 'heat', icon: '♨', label: 'Heat check', kind: 'run' },
    { id: 'quiet', icon: '⊘', label: 'Quiet mode', def: true, kind: 'toggle', tool: 'quiet' },
    { id: 'brake', icon: '⏸', label: 'Doomscroll brake', kind: 'toggle', tool: 'brake' },
    { id: 'weight', icon: '◌', label: 'Weight lifted', kind: 'run' },
  ] },
  { id: 'speak', title: 'Speak', items: [
    { id: 'sayKinder', icon: '✎', label: 'Say it kinder', def: true, kind: 'run' },
    { id: 'makeKinder', icon: '✦', label: 'Make it kinder for all', kind: 'run' },
    { id: 'coolOff', icon: '❄', label: 'Cool-off send', kind: 'toggle', tool: 'coolOff' },
  ] },
  { id: 'shield', title: 'Shield', items: [
    { id: 'clean', icon: '✓', label: 'Clean web', def: true, kind: 'run' },
    { id: 'adblock', icon: '⛨', label: 'Ad & tracker blocker', def: true, kind: 'toggle', tool: 'adblock' },
    { id: 'scamGuard', icon: '⚑', label: 'Scam guard', kind: 'toggle', tool: 'scamGuard' },
    { id: 'kidWalls', icon: '⛉', label: 'Kid walls', kind: 'run' },
    { id: 'vpn', icon: '⌁', label: 'VPN', kind: 'soon' },
  ] },
  { id: 'make', title: 'Make', items: [
    { id: 'kindCard', icon: '❝', label: 'Kind card', kind: 'run' },
    { id: 'reader', icon: '☰', label: 'Reader view', kind: 'run' },
    { id: 'translate', icon: '文', label: 'Translate', kind: 'soon' },
  ] },
  { id: 'together', title: 'Together', items: [
    { id: 'space', icon: '◎', label: 'Space for this page', kind: 'social' },
    { id: 'messages', icon: '✉', label: 'Messages', kind: 'social' },
    { id: 'rooms', icon: '⌂', label: 'Rooms', kind: 'social' },
  ] },
];
