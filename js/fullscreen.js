// fullscreen.js — fullscreen enter/exit and input locking on iPad.
    // Double-taps on anything interactive must never toggle fullscreen — a fast
    // tapping child would otherwise resize the app mid-game (buttons cover the
    // cards, letters, mode tiles; .pill covers the tappable streak pills).
    const FULLSCREEN_TAP_IGNORE="button,input,textarea,select,a,label,.pill,.dialog-card,.complete-card";
    function fullscreenElement(){return document.fullscreenElement||document.webkitFullscreenElement||document.webkitCurrentFullScreenElement||null}
    function requestAppFullscreen(){const el=document.documentElement;const fn=el.requestFullscreen||el.webkitRequestFullscreen||el.webkitRequestFullScreen;return fn?Promise.resolve(fn.call(el)):Promise.reject(new Error("fullscreen-unsupported"))}
    function exitAppFullscreen(){const fn=document.exitFullscreen||document.webkitExitFullscreen||document.webkitCancelFullScreen;return fn?Promise.resolve(fn.call(document)):Promise.reject(new Error("exit-fullscreen-unsupported"))}
    // Every text field (including the name-dialog input) must be locked in
    // fullscreen: focusing any of them makes iPadOS show the "did you try to use
    // the keyboard" banner, which breaks the game. Checkbox/radio inputs (the
    // setting switches) stay usable.
    function allTextInputs(){return Array.from(document.querySelectorAll("input,textarea")).filter(el=>el.type!=="checkbox"&&el.type!=="radio")}
    function setTextInputsLocked(locked){allTextInputs().forEach(input=>{if(locked){input.blur();input.readOnly=true;input.disabled=true}else{input.readOnly=false;input.disabled=false}})}
    function syncFullscreenUI(){const isFullscreen=!!fullscreenElement();document.body.classList.toggle("fullscreen-mode",isFullscreen);setTextInputsLocked(isFullscreen);if(isFullscreen){document.activeElement?.blur?.();els.adultPanel.classList.remove("open");els.adultBtn.textContent="Voksenmeny";els.gateDialog?.classList.remove("show");if(els.nameDialog?.classList.contains("show"))closeNameDialog()}if(els.fullscreenBtn)els.fullscreenBtn.textContent=isFullscreen?"Lukk fullskjerm":"Fullskjerm"}
    let lastFullscreenToggle=0,lastTapInfo={time:0,x:0,y:0};
    async function toggleFullscreen(showTip=false){const now=Date.now();if(now-lastFullscreenToggle<450)return;lastFullscreenToggle=now;try{document.activeElement?.blur?.();if(!fullscreenElement()){els.adultPanel.classList.remove("open");await requestAppFullscreen()}else{await exitAppFullscreen()}syncFullscreenUI()}catch{syncFullscreenUI();if(showTip)setMessage("iPad tips","Bruk Del-knappen og Legg til på Hjem-skjerm for best fullskjerm.")}}
    // Belt and braces: stop text fields from ever gaining focus in fullscreen.
    // preventDefault on pointerdown blocks the focus (and thus the iPad keyboard
    // banner) before it happens; the focusin blur guard is only a fallback.
    document.addEventListener("pointerdown",event=>{const t=event.target;if(fullscreenElement()&&t?.matches?.("input,textarea,select")&&t.type!=="checkbox"&&t.type!=="radio")event.preventDefault()},true);

// Prevent browser zoom at the start of a pinch, including Safari's nonstandard
// gesture events. Leave single-finger taps and scrolling to their normal handlers.
let multiTouchGesture=false;
function installViewportZoomGuard(){
  const capture={capture:true,passive:false};
  function blockPinch(event){
    if(event.touches?.length>1||(typeof event.scale==="number"&&event.scale!==1)){
      multiTouchGesture=true;
      lastTapInfo.time=0;
      if(event.cancelable)event.preventDefault();
    }
  }
  ["touchstart","touchmove"].forEach(type=>document.addEventListener(type,blockPinch,capture));
  document.addEventListener("touchcancel",event=>{
    lastTapInfo.time=0;
    if(!event.touches?.length)multiTouchGesture=false;
  },true);
  ["gesturestart","gesturechange","gestureend"].forEach(type=>document.addEventListener(type,event=>{
    lastTapInfo.time=0;
    if(event.cancelable)event.preventDefault();
  },capture));
}
