// Session navigation and screen controls. Preserve player nodes when rearranging.
window.Studio = (() => {
  const id = key => document.getElementById(key);
  const menu = document.createElement('div');
  menu.id = 'screenMenu';
  menu.hidden = true;
  document.body.append(menu);
  const paths = {
    focus:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5 M8 12h8m-4-4v8',
    expand:'M4 10V4h6m4 0h6v6M4 14v6h6m10-6v6h-6',
    shrink:'M10 4v6H4m16 0h-6V4M4 14h6v6m4 0v-6h6',
    muted:'M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5',
    sound:'M11 4 5 9H2v6h3l6 5zM15 9q3 3 0 6m3-9q6 6 0 12',
    mirror:'M12 3v18M8 6v12H2zM16 6v12h6z',
    fit:'M3 5h18v14H3zM8 9h8v6H8z',
    move:'M3 8h17l-4-4M21 16H4l4 4',
    close:'M6 6l12 12M18 6 6 18'
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',paths[name]);
    svg.append(path);
    return svg;
  }
  function label(el, text) {
    el.title = text;
    el.setAttribute('aria-label',text);
  }
  function closeMenus() {
    menu.hidden = true;
    menu.replaceChildren();
    document.querySelectorAll('.screen-toggle[aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'));
    id('topHeader').classList.remove('more-open');
    id('moreTools').setAttribute('aria-expanded','false');
  }
  function more() {
    const open = !id('topHeader').classList.contains('more-open');
    closeMenus();
    id('topHeader').classList.toggle('more-open',open);
    id('moreTools').setAttribute('aria-expanded',String(open));
  }
  function tab(n) {
    document.querySelectorAll('.tool-tabs button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(n===i)));
    document.querySelectorAll('.tool-set').forEach((el,i)=>el.classList.toggle('selected',i===n));
    id('topToolbar').dataset.tab = String(n);
    closeMenus();
  }
  function home() {
    if (isLaunchingSession) return;
    if (!document.body.classList.contains('session-ready')) {
      stopPreview();
      returnToWelcomeHome();
      id('welcomeStartBtn').focus();
      return;
    }
    if (!confirm(appT('leaveStage'))) return;
    flushAutosaveIfPending();
    try {sessionStorage.removeItem('gooncave_welcome_seen_tab_v1')} catch {}
    location.reload();
  }
  function clear() {
    if (getVideoCards().length && confirm(appT('confirmClear'))) clearAll();
  }
  function input() {
    if (uiHidden) toggleFullUI();
    tab(0);
    id('urlInput').focus();
  }
  function translate() {
    for (const el of document.querySelectorAll('.tone')) label(el,appT('beatStyle'));
    for (const key of ['moreTools','clearStage']) label(id(key),appT(key));
    label(id('urlInput'),appT('urlPlaceholder'));
    label(id('autoFocusSec'),appT('seconds'));
    label(id('assistantHome'),appT('backHome'));
    closeMenus();
    getVideoCards().forEach(refresh);
  }
  function actions(card) {
    const uid=card.dataset.uid;
    const video=card.querySelector('video');
    const focused=currentLayoutValue==='grid-focus' && focusSlotOrder[0]===uid && !isAutoFocusActive();
    const large=card.classList.contains('fullscreen-card');
    const options = [
      ['focus',focused?'restoreGrid':'focusHere',()=>{
        if (isAutoFocusActive()) disableAutoFocus();
        focusSpecificCard(uid);
      },focused],
      [large?'shrink':'expand',large?'collapseCard':'expandCard',()=>card.classList.toggle('fullscreen-card'),large]
    ];
    if (video) {
      options.push([video.muted?'muted':'sound',video.muted?'audioVideo':'muteVideo',()=>{
        if (globalVideosMuted) {showToast(appT('soundMuted'));return}
        video.muted=!video.muted;
      }]);
      options.push(['fit',card.classList.contains('fit-media')?'cover':'fit',()=>card.classList.toggle('fit-media')]);
    }
    options.push(['mirror','mirror',()=>card.querySelector('video,iframe').classList.toggle('mirrored'),card.querySelector('.mirrored')!==null]);
    return options;
  }
  function button(name, title, fn, active, full) {
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='screen-action';
    label(btn,title);
    if (active!==undefined) btn.setAttribute('aria-pressed',String(active));
    btn.append(icon(name));
    if(full) btn.append(document.createTextNode(title));
    btn.onclick=e=>{e.stopPropagation();fn()};
    return btn;
  }
  function openMenu(card,toggle) {
    const wasOpen=toggle.getAttribute('aria-expanded')==='true';
    closeMenus();
    if(wasOpen) return;
    toggle.setAttribute('aria-expanded','true');
    const uid=card.dataset.uid;
    function place() {
      menu.hidden=false;
      const r=toggle.getBoundingClientRect();
      menu.style.left=Math.max(6,Math.min(r.left,innerWidth-menu.offsetWidth-6))+'px';
      menu.style.top=Math.max(6,Math.min(r.bottom+4,innerHeight-menu.offsetHeight-6))+'px';
      menu.querySelector('button')?.focus({preventScroll:true});
    }
    for(const [name,key,fn,active] of actions(card)){
      menu.append(button(name,appT(key),()=>{closeMenus();fn();refresh(card);toggle.focus({preventScroll:true})},active,true));
    }
    if(focusSlotOrder.length>1) menu.append(button('move',appT('moveTo'),()=>{
      menu.replaceChildren();
      focusSlotOrder.forEach((target,i)=>{
        if (target!==uid) menu.append(button('move',appT('screen')+' '+(i+1),()=>{
          closeMenus(); swapCardSlots(uid,target);
        },undefined,true));
      });
      place();
    },undefined,true));
    const remove=button('close',appT('removeCard'),()=>{closeMenus();removeVideoCard(uid)},undefined,true);
    remove.classList.add('remove-screen');
    menu.append(remove);
    place();
  }
  function refresh(card) {
    const bar=card.querySelector('.screen-shortcuts');
    if (!bar) return;
    const options=actions(card).slice(0,3);
    const signature=currentLang+options.map(a=>a[1]).join();
    if (bar.dataset.state===signature) return;
    bar.dataset.state=signature;
    bar.replaceChildren(...options.map(([name,key,fn,active])=>button(name,appT(key),()=>{
      fn();refresh(card);
    },active,false)));
  }
  function mount(card) {
    const toggle=document.createElement('button');
    toggle.className='screen-toggle';
    toggle.type='button';
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-controls','screenMenu');
    toggle.onclick=e=>{e.stopPropagation();openMenu(card,toggle)};
    const bar=document.createElement('div');
    bar.className='screen-shortcuts';
    card.append(toggle,bar);
    const video=card.querySelector('video');
    if(video) {
      video.addEventListener('volumechange',()=>refresh(card));
      video.addEventListener('error',()=>{
        if(!card.isConnected || !video.getAttribute('src')) return;
        const retry=document.createElement('button');
        retry.className='retry-video btn';
        retry.textContent=appT('videoError')+' · '+appT('retryVideo');
        retry.onclick=()=>{retry.remove();video.load();video.play().catch(()=>{})};
        if(!card.querySelector('.retry-video')) card.append(retry);
      });
    }
    refresh(card);
  }
  function number(card,n) {
    const toggle=card.querySelector('.screen-toggle');
    toggle.textContent=String(n).padStart(2,'0')+'  ···';
    label(toggle,appT('screen')+' '+n+' · '+appT('moreActions'));
    const frame=card.querySelector('iframe');
    if(frame) frame.title=appT('screen')+' '+n;
  }
  document.addEventListener('focusin', e=>{
    if (!menu.hidden && !menu.contains(e.target) && !e.target.matches('.screen-toggle')) closeMenus();
  });
  document.addEventListener('click',e=>{
    if(!e.target.closest('#screenMenu,.screen-toggle,#moreTools')) closeMenus();
    if(e.target.closest('.journey-stepper, .tab-bar, #assistantFooterNew')) stopPreview();
    if(e.target.id==='assistantModal' && !e.target.classList.contains('open')) stopPreview();
  });
  window.addEventListener('resize',closeMenus);
  window.addEventListener('blur',closeMenus);
  return {tab,clear,home,input,more,closeMenus,translate,mount,number,refresh};
})();
