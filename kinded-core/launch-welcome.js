if(window.top===window && location.pathname==='/orbits/' && new URLSearchParams(location.search).get('kinded')==='welcome'){
 chrome.runtime.sendMessage({type:'solar-finished'}).catch(()=>{});
}
