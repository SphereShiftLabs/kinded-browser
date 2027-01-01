// Only automate Kinded's introductory tour, never an ordinary visit to the campaign.
const params=new URLSearchParams(location.search);
if(window.top===window && params.get('onboarding')==='1' && params.get('kinded')==='welcome'){
 const jump=document.querySelector('a[href="/orbits/?kinded=welcome"]');
 if(jump)jump.textContent='Skip demo / Welcome to Kinded';
 const film=document.getElementById('campaignFilm');
 let started=false;
 const timer=setInterval(()=>{
  if(!film||!film.isConnected||started&&film.hidden){clearInterval(timer);return}
  if(document.hidden||film.hidden||document.querySelector('dialog[open]'))return;
  started=true;
  for(const id of ['campaignWindow','campaignNext']){
   const button=document.getElementById(id);
   if(button?.getClientRects().length&&!button.disabled){button.click();break}
  }
 },400);
}
