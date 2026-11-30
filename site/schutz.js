/* Schutz gegen «Clickjacking»: Die Website darf nicht unsichtbar in einer fremden Seite eingebettet werden.
   Wird sie trotzdem in einem Rahmen geöffnet, springt sie heraus oder bleibt leer. */
(function(){
  if (window.top === window.self) return;
  try{ window.top.location.replace(window.self.location.href); }
  catch(e){ document.documentElement.style.display = "none"; }
})();
