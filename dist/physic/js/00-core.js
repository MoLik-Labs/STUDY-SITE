/* ---- điểm vào ---- */
(function(){
var OK=/^#\/(physics|account|solve|special|calc|build|builder|sim|lab|sheet|flash|qa|discover|papers|exam|review|stats|library|notes|lesson|day)(\/|\?|$)/;
if(!OK.test(location.hash||'')){history.replaceState(null,'',location.pathname+'#/physics');}
window.addEventListener('hashchange',function(e){
  if(!OK.test(location.hash||'')){e.stopImmediatePropagation();location.hash='#/physics';}
},true);
})();