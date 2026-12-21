window.Community = (() => {
  const api = window.CommunityAPI;
  const id = name => document.getElementById(name);
  const view = id('communityView');
  const t = (es, en) => currentLang === 'en' ? en : es;
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  function button(label, action, cls = 'btn') {
    const b = make('button', cls, label);
    b.type = 'button';
    b.onclick = action;
    return b;
  }
  let redraw, request = 0;
  function hide() {
    request++;
    redraw = null;
    view.hidden = true;
    view.replaceChildren();
  }
  function display(heading, render, back) {
    hide();
    redraw = render;
    view.hidden = false;
    view.scrollTop = 0;
    const header = make('div','cv-head');
    if (back) header.append(button(t('← Volver','← Back'), back));
    header.append(make('h2','',heading));
    view.append(header);
    return header;
  }
  function start() {
    display(t('¿Cómo quieres empezar?', 'How would you like to start?'),start);
    const cards = make('div','cv-choices');
    const choices = [
      ['＋',t('Desde cero','Start fresh'),t('Elige la duración, la grilla y tu contenido.','Choose a duration, grid and content.'),()=>configure()],
      ['♡',t('Mis sesiones','My sessions'),t('Tus configuraciones en este navegador.','Your presets on this browser.'),()=>switchAssistantTab('saved')],
      ['◎',t('Comunidad','Community'),t('Explora y adapta sesiones compartidas.','Explore and customize shared sessions.'),()=>library()]
    ];
    for (const [icon,name,desc,fn] of choices) {
      const card = button('',fn,'cv-choice');
      card.append(make('span','cv-icon',icon),make('strong','',name),make('span','cv-note',desc));
      cards.append(card);
    }
    const actions = make('div','cv-actions');
    if (currentJourneyStep > 1 || wizardLocalVideos.length || getWizardUrlList().length) {
      actions.append(button(t('Seguir editando','Continue editing'),()=>switchAssistantTab('new')));
    }
    if (getAutosaveSnapshot()) actions.append(button(appT('btnResumeLast'),resumeLastAutosave,'btn btn-accent'));
    actions.append(button(t('Historial y estadísticas','History and stats'),()=>switchAssistantTab('history')));
    view.append(cards,actions);
  }

  function configure(entry) {
    if ((wizardLocalVideos.length || getWizardUrlList().length || id('presetSaveName').value.trim() ||
         ['left','right'].some(side=>wizardBpState[side].localFiles.length)) &&
        !confirm(t('Esto reemplazará el borrador del asistente. Tus sesiones guardadas se conservan. ¿Continuar?', 'Replace the current draft? Saved sessions will be kept.'))) return;
    switchAssistantTab('new');
    goToJourneyStep(1);
    while (wizardLocalVideos.length) removeWizardLocalVideo(0);
    id('presetSaveName').value = '';
    id('assistantLinksInput').value = entry ? entry.urls.join('\n') : '';
    id('customMinutesInput').value = entry?.durationMin || '';
    selectDuration(entry?.durationMin ?? 30);
    wizardBpmActive = entry?.bpmActive || false;
    id('wizardRate').value = entry?.bpmValue || 110;
    id('wizardTone').value = entry?.beatTone || 'kick';
    id('wizardSprint').checked = entry?.betaPrejac === true;
    wizardAutoFocusActive = entry?.autoFocus || false;
    id('autoFocusSec').value = entry?.autoFocusSec || 15;
    updateWizardBpmButton();
    updateWizardAutoFocusButton();
    wizCaptionsDraft = Object.assign(createDefaultCaptionsState(currentLang),entry?.captions || {});
    for (const side of ['left','right']) {
      clearWizardBodypic(side);
      if (entry?.galleries[side]) selectWizardBpCategory(side,entry.galleries[side]);
    }
    selectWizardGrid(entry?.gridPreset || 1);
    updateSlotMeter();
    if (entry) goToJourneyStep(3);
  }

  const duration = p => p.durationMin ? p.durationMin + ' min' : t('Sin límite','Unlimited');
  function summary(p) {
    return (p.betaPrejac ? "Beta Prejac · " : "") + [duration(p),t('Grilla ','Grid ')+p.gridPreset,p.bpmActive ? p.bpmValue+' BPM · '+appT(p.beatTone==='soft'?'toneSoft':p.beatTone==='wood'?'toneWood':'toneKick') : t('Sin pulso','Pulse off'),
      p.autoFocus ? 'Auto-Focus · '+p.autoFocusSec+' s' : t('Grilla fija','Fixed grid')].join('  ·  ');
  }
  function details(p) {
    const box = make('div','cv-details');
    box.append(make('strong','',summary(p)));
    for (const [side,category] of Object.entries(p.galleries)) {
      box.append(make('p','', (side==='left' ? t('Izquierda','Left') : t('Derecha','Right'))+' · '+category));
    }
    box.append(make('p','',p.urls.length ? t('Enlaces incluidos','Included links') : t('Sin enlaces. Añade tu contenido en el asistente.','No links. Add content in the assistant.')));
    for (const url of p.urls) box.append(make('code','',url));
    for (const [zone,group] of Object.entries(p.captions)) {
      box.append(make('p','',zone+' · '+group.speedSec+' s · '+(group.overlay?'On':'Off')));
      group.messages.forEach(msg=>box.append(make('div','',msg)));
    }
    return box;
  }

  const failure=()=>t('No se pudo confirmar. Revisa Comunidad antes de reintentar.','Could not confirm. Check Community before retrying.');
  function moderation(table,key,refresh) {
    const mine=api.token(key);
    const b=button(mine?t('Eliminar','Delete'):t('Reportar','Report'),async()=>{
      if(!confirm(mine?t('¿Eliminar tu publicación?','Delete your post?'):t('¿Enviar a revisión?','Report for review?'))) return;
      b.disabled=true;
      try {
        if(mine){await api.remove(table,key);refresh()}
        else {await api.report(table,key,'other');b.textContent=t('Reportado','Reported')}
      }catch {b.disabled=false;alert(failure())}
    });
    return b;
  }
  function tabs(active) {
    const bar=make('nav','cv-actions cv-nav');
    ['Playlists',t('Actividad','Activity'),t('Estadísticas','Stats')].forEach((label,i)=>{
      const b=button(label,()=>i?activity(i):library(),i===active?'btn btn-accent':'btn');
      if(i===active)b.setAttribute('aria-current','page');
      bar.append(b);
    });
    view.append(bar);
  }
  function describe(d){
    return [formatSessionTime(d.seconds),d.screens+t(' pantallas',' screens'),d.mode==='beta'?'Beta Prejac':'Classic',
      d.bpm?d.bpm+t(' BPM al terminar',' final BPM'):t('Pulso apagado','Pulse off')].join(' · ');
  }
  function offer(data){
    const box=id('sessionSharing');
    box.replaceChildren();
    if(!data.screens||!data.seconds||data.seconds>86400||data.screens>9)return;
    const open=button(t('¿Compartir esta sesión?','Share this session?'),()=>{
      clearTimeout(summaryTimer);
      const alias=make('input','pro-input');
      alias.maxLength=32;
      alias.value=t('Anónimo','Anonymous');
      const label=make('label','',t('Alias público','Public alias'));
      label.append(alias);
      const note=make('div','cv-note');
      note.setAttribute('role','status');
      const submit=button(t('Publicar en Comunidad','Publish to Community'),async()=>{
        const author=alias.value.trim();
        if(!api.validAuthor(author)){
          note.textContent=t('Usa 2–32 caracteres y un alias distinto de Gooner.','Use 2–32 characters and an alias other than Gooner.');
          return;
        }
        submit.disabled=alias.disabled=true;
        note.textContent=t('Publicando…','Publishing…');
        try{
          const key=await api.publish('Sessions',{...data,author});
          if(!submit.isConnected)return;
          box.replaceChildren(make('strong','cv-author',t('Sesión publicada','Session published')),moderation('Sessions',key,()=>box.replaceChildren()));
        }catch{submit.disabled=alias.disabled=false;note.textContent=failure()}
      },'btn btn-accent');
      box.replaceChildren(label,make('strong','',describe(data)),make('p','cv-note',t(
        'Se publicarán estos datos y la fecha de publicación. Sin enlaces ni historial. Puedes eliminarla desde este navegador.',
        'These details and the posting date will be public. No links or history. Delete from this browser.')),submit,note);
      alias.select();
      submit.scrollIntoView({block:'nearest'});
    });
    open.onfocus=()=>clearTimeout(summaryTimer);
    box.append(open);
  }
  async function activity(section){
    const stats=section===2;
    const refresh=()=>activity(section);
    const head=display(appT('communityTitle'),refresh,start);
    head.append(button(t('Actualizar','Refresh'),refresh));
    tabs(section);
    const seq=request;
    const status=make('div','cv-note',t('Cargando…','Loading…'));
    const cards=make('div','cv-list');
    const filter=make('input','pro-input');
    filter.type='search';
    filter.placeholder=t('Buscar por alias o modo','Search alias or mode');
    filter.setAttribute('aria-label',filter.placeholder);
    filter.hidden=stats;
    const more=button(t('Cargar más','Load more'),load);
    view.append(filter,status,cards,more);
    let rows=[],before;
    filter.oninput=render;
    function render(){
      cards.replaceChildren();
      const found=rows.filter(({data:d})=>(d.author+' '+d.mode).toLowerCase().includes(filter.value.trim().toLowerCase()));
      status.textContent=!rows.length?t('Aún no hay registros compartidos.','No shared records yet.'):
        stats?t('Solo sesiones compartidas','Shared sessions only')+(before?t(' · Resultados parciales',' · Partial results'):''):
        found.length+t(' registros visibles',' visible records');
      if(!found.length)return;
      if(stats){
        const total=rows.reduce((sum,r)=>sum+r.data.seconds,0);
        const counts=rows.reduce((a,r)=>{a[r.data.screens]=(a[r.data.screens]||0)+1;return a},{});
        const metrics=[
          [t('Sesiones','Sessions'),rows.length],
          [t('Horas acumuladas','Total hours'),(total/3600).toFixed(2)],
          [t('Duración media','Average duration'),formatSessionTime(Math.round(total/rows.length))],
          [t('Cantidad de pantallas más usada','Most common screen count'),Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0]],
          [t('Publicadas en 7 días','Posted in 7 days'),rows.filter(r=>Date.parse(r.date)>Date.now()-604800000).length]
        ];
        for(const [name,n] of metrics){
          const card=make('article','cv-card');
          card.append(make('span','cv-note',name),make('h2','cv-author',n));
          cards.append(card);
        }
      }else for(const {data,date,id:key} of found){
        const card=make('article','cv-card');
        card.append(make('h3','cv-author',data.author),make('time','cv-note',new Date(date).toLocaleString()),
          make('strong','',describe(data)),moderation('Sessions',key,refresh));
        cards.append(card);
      }
    }
    async function load(){
      more.hidden=true;
      try{
        let pages=0;
        do{
          const result=await api.read('Sessions',before);
          if(request!==seq)return;
          rows.push(...result.entries);
          before=result.before;
          render();
        }while(stats&&before&&++pages<10);
        more.hidden=!before;
      }catch{
        status.textContent=t('No se pudo cargar. Pulsa Actualizar.','Unable to load. Press Refresh.');
      }
    }
    await load();
  }

  function library(state = {}) {
    const head = display(appT('communityTitle'),()=>library(state), start);
    tabs(0);
    const filters = make('div','cv-filters');
    const search = make('input','pro-input');
    search.type = 'search';
    search.placeholder = t('Buscar por título o autor','Search titles or authors');
    search.setAttribute('aria-label',search.placeholder);
    search.value = state.q || '';
    function filter(label,options,key) {
      const select = make('select','pro-select');
      select.setAttribute('aria-label',label);
      select.add(new Option(label,''));
      options.forEach(([v,l])=>select.add(new Option(l,v)));
      select.value = state[key] || '';
      select.onchange = ()=>{state[key]=select.value;render()};
      return select;
    }
    const grid = filter(t('Todas las grillas','All grids'), GRID_PRESETS.map(p=>[p.num,t(p.labelEs,p.labelEn)]),'grid');
    const time = filter(t('Duración','Duration'),[['short','1–30 min'],['medium','31–60 min'],['long','> 60 min'],['free',t('Sin límite','Unlimited')]],'time');
    search.oninput=()=>{state.q=search.value;render()};
    filters.append(search,grid,time);
    head.append(button(t('Actualizar','Refresh'),()=>library(state)));
    const list = make('div','cv-list');
    const status = make('div','cv-note');
    status.setAttribute('role','status');
    const more = button(t('Cargar más','Load more'),()=>fetchPage(page));
    more.hidden = true;
    const share = button(t('Compartir desde Mis sesiones','Share from My sessions'),()=>switchAssistantTab('saved'));
    view.append(filters, status, list, more, share);
    let page = 0, entries = [], busy = false, failed = false;
    function render() {
      list.replaceChildren();
      const found = entries.filter(p => {
        const bucket = !p.durationMin ? 'free' : p.durationMin<=30?'short':p.durationMin<=60?'medium':'long';
        return (!grid.value || p.gridPreset===Number(grid.value)) && (!time.value || time.value===bucket) &&
          [p.title,p.author,p.login].join(' ').toLowerCase().includes(search.value.trim().toLowerCase());
      });
      status.textContent = busy ? t('Buscando sesiones…','Loading sessions…') : failed ?
        t('Parte de la biblioteca no respondió. Pulsa Actualizar para reintentar.','Part of the library is unavailable. Press Refresh to retry.') :
        !entries.length ? t('Todavía no hay sesiones publicadas. Comparte la primera desde Mis sesiones.','No shared sessions yet. Share the first one from My sessions.') :
        !found.length ? t('Sin resultados para estos filtros.','No results with these filters.') :
        t('Sesiones encontradas: ','Matching sessions: ')+found.length;
      for (const p of found) {
        const card = make('article','cv-card');
        card.append(make('h3','',p.title),make('div','cv-author',p.author+(p.login?' · GitHub @'+p.login:'')),
          make('p','cv-note',summary(p)),make('p','',p.description));
        const expand = document.createElement('details');
        expand.append(make('summary','',t('Vista previa','Preview')),details(p));
        const actions = make('div','cv-actions');
        const source = make('a','btn',t('Ver o reportar en GitHub','View or report on GitHub'));
        source.href=p.source; source.target='_blank'; source.rel='noopener noreferrer';
        actions.append(button(t('Usar en el asistente','Use in assistant'),()=>configure(p),'btn btn-accent'),p.id?moderation('Playlists',p.id,()=>library(state)):source);
        expand.append(actions);
        card.append(expand);
        list.append(card);
      }
    }
    async function fetchPage(n) {
      const seq=++request;
      busy=true; failed=false; more.hidden=true; render();
      try {
        const result=await api.list(n);
        if(seq!==request) return;
        page=result.more; failed=result.partial;
        entries=Array.from(new Map(entries.concat(result.entries).map(p=>[p.number,p])).values());
        more.hidden=!result.more;
      } catch { failed=true; more.hidden=n===1; }
      finally { if(seq===request){busy=false;render()} }
    }
    fetchPage();
  }

  function shareWizard() {
    captureStep4Draft();
    const p=getGridPreset(wizardGridPreset);
    share({
      name:id('presetSaveName').value, durationMin:wizardDurationMin, gridPreset:p.num,
      autoFocus:wizardAutoFocusActive, autoFocusSec:Number(id('autoFocusSec').value),
      betaPrejac:id('wizardSprint').checked,
      beatTone:id('wizardTone').value, bpmActive:wizardBpmActive, bpmValue:normalizeBpm(id('wizardRate').value),
      urls:getWizardUrlList(), captions:wizCaptionsDraft,
      bodypics:{left:getWizardBodypicPresetConfig('left',p.hasLeft),right:getWizardBodypicPresetConfig('right',p.hasRight)}
    });
  }

  function share(item, form = {}) {
    display(appT('sharePreset'),()=>share(item,form),hide);
    const fields = make('div','cv-fields');
    function input(label,key,initial,max) {
      const wrap=make('label','',label);
      const el=make('input','pro-input');
      el.maxLength=max; el.value=form[key] ?? initial; el.name=key;
      el.oninput=()=>{form[key]=el.value; consent.checked=form.consent=false; preview()};
      wrap.append(el);fields.append(wrap);
      return el;
    }
    const title=input(t('Título descriptivo · 6–80 caracteres','Descriptive title · 6–80 characters'),'title',item.name||'',80);
    const author=input(t('Alias público','Public alias'),'author',api.validAuthor(userProfile.name)?userProfile.name:'',32);
    author.placeholder=t('Elige un nombre distinto de Gooner','Choose a name other than Gooner');
    const desc=input(t('Descripción opcional','Optional description'),'description','',220);
    const urls=[...new Set((item.urls||[]).map(api.publicUrl).filter(Boolean))].slice(0,9);
    const galleries={};
    for(const side of ['left','right']){
      const group=item.bodypics?.[side];
      if(group?.active && group.mode==='sheet') galleries[side]=group.category || 'ALL';
    }
    const captions={};
    for(const zone of ['main','left','right']){
      const group=item.captions?.[zone];
      if(group && !group.isDefault && group.messages?.length) captions[zone]=group;
    }
    const options=make('div','cv-options');
    function check(key,label,available=true) {
      const wrap=make('label');
      const el=make('input');
      el.type='checkbox';el.name=key;el.checked=available && !!form[key];
      el.onchange=()=>{form[key]=el.checked; if(key!=='consent') consent.checked=form.consent=false; preview()};
      wrap.append(el,document.createTextNode(label));
      if(available) options.append(wrap);
      return el;
    }
    const links=check('links',t('Incluir enlaces públicos compatibles','Include supported public links')+' ('+urls.length+')',!!urls.length);
    const messages=check('messages',t('Incluir mensajes personalizados','Include custom captions'),!!Object.keys(captions).length);
    const gallery=check('gallery',t('Incluir categorías laterales','Include gallery categories'),!!Object.keys(galleries).length);
    const box=make('div');
    const warning=make('p','cv-note',t(
      'La vista previa y la fecha serán públicas. Sin archivos locales ni historial. Guarda este navegador para poder eliminar la publicación.',
      'The preview and date will be public. No local files or history. You can delete the post from this browser.'));
    const consent=check('consent',t('Revisé la vista previa y quiero compartir estos datos públicamente.','I reviewed the preview and want to share these details publicly.'));
    const note=make('div','cv-note');
    note.setAttribute('role','status');
    let pending=false;
    const submit=button(t('Publicar playlist','Publish playlist'),async()=>{
      const data=preview();
      if(!data||!consent.checked||pending)return;
      pending=true;
      submit.disabled=true;
      const seq=request;
      note.textContent=t('Publicando…','Publishing…');
      try{
        await api.publish('Playlists',data);
        if(seq===request) library();
      }catch{
        pending=false;
        preview();
        note.textContent=failure();
      }
    },'btn btn-accent');
    const actions=make('div','cv-actions');
    actions.append(submit,button(t('Ver comunidad','View community'),()=>library()));
    const consentLabel=options.lastChild;
    view.append(fields,make('div','cv-note',t('Máximo 9 enlaces HTTPS compatibles. Se omiten los no admitidos.','Up to 9 supported HTTPS links. Unsupported ones are skipped.')),
      options,make('h3','',t('Vista previa pública','Public preview')),box,warning, consentLabel,note,actions);
    function preview() {
      const p={
        title:title.value.trim(), author:author.value.trim(), description:desc.value.trim(),
        gridPreset:item.gridPreset||1, durationMin:item.durationMin??30, bpmActive:!!item.bpmActive,
        betaPrejac:item.betaPrejac === true,
        beatTone:item.beatTone, bpmValue:normalizeBpm(item.bpmValue), autoFocus:!!item.autoFocus,
        autoFocusSec:Math.min(120,Math.max(4,parseInt(item.autoFocusSec,10)||15)),
        urls:links.checked?urls:[],galleries:gallery.checked?galleries:{},captions:messages.checked?captions:{}
      };
      box.replaceChildren(make('h3','',p.title),make('div','cv-author',p.author),make('p','',p.description),details(p));
      const valid=api.normalize(p) && (p.urls.length||Object.keys(p.captions).length||Object.keys(p.galleries).length);
      note.textContent=!api.validTitle(p.title)?t('Escribe un título descriptivo de 6 a 80 caracteres.','Enter a descriptive title of 6–80 characters.'):
        !api.validAuthor(p.author)?t('Elige un alias de 2 a 32 caracteres diferente de Gooner.','Choose an alias of 2–32 characters other than Gooner.'):
        !valid?t('Incluye al menos un enlace compatible, mensajes o una categoría y revisa los datos.','Include a supported link, captions or a category and check your inputs.'):'';
      submit.disabled=pending||!valid||!consent.checked;
      return valid?p:null;
    }
    preview();
  }
  return {offer,start,hide,library,share,shareWizard,translate:()=>redraw?.()};
})();
