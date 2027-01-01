'use strict';
globalThis.KindedKidPage={protected:async()=>{try{const [m,l]=await Promise.all([chrome.storage.managed.get('KidModeEnabled'),KindedPageData.get('kindedManagedKidLatchV1')]);return m.KidModeEnabled===1||l.kindedManagedKidLatchV1===true}catch{return true}}};
