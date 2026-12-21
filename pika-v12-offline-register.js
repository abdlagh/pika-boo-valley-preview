if((location.protocol==='https:' || location.hostname==='127.0.0.1') && 'serviceWorker' in navigator && location.hostname!=='appassets.androidplatform.net'){
  const mark=()=>{if(navigator.serviceWorker.controller)document.documentElement.dataset.offlineReady='yes';};
  navigator.serviceWorker.addEventListener('controllerchange',mark);mark();
  // Cache in the background after the first screen is usable, without delaying play.
  window.addEventListener('load',()=>navigator.serviceWorker.register('./pika-v12-offline-worker.js',{scope:'./'}).then(mark).catch(()=>{}),{once:true});
}
