// The browser never holds a GitHub token. Only the author can submit the prefilled issue.
window.CommunityAPI = (() => {
  const repo = 'gooner2743/mycave';
  const issueRoot = 'https://github.com/' + repo + '/issues/';
  const prefix = '[MyCave] ';
  const marker = 'MyCave · v1';
  const opts = () => ({
    referrerPolicy: 'no-referrer', credentials: 'omit', cache: 'no-store',
    signal: AbortSignal.timeout(10000)
  });

  async function getVisitorCount(register) {
    const key = 'mycave_counted_v1';
    async function count() {
      let increment = false;
      try { increment = register && !localStorage.getItem(key); } catch {}
      // Only the aggregate counter key goes over the wire. No visitor IDs.
      const op = increment ? 'hit' : 'get';
      const response = await fetch('https://abacus.jasoncameron.dev/' + op + '/mc1500098198/browsers', opts());
      if (!response.ok) return null;
      const { value } = await response.json();
      if (!Number.isSafeInteger(value) || value < 0) return null;
      if (increment) {
        try { localStorage.setItem(key, '1'); } catch {}
      }
      return value;
    }
    return navigator.locks ? navigator.locks.request(key, count) : count();
  }

  const plain = (v, max, min = 0) => typeof v === 'string' && v.trim().length >= min &&
    v.length <= max && !/[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u.test(v);
  const number = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  function validAuthor(name) {
    return plain(name, 32, 2) && /[\p{L}\p{N}]/u.test(name) &&
      name.normalize('NFKC').replace(/[\s@._-]/g, '').toLowerCase() !== 'gooner';
  }
  function validTitle(title) {
    return plain(title, 80, 6) && /[\p{L}]{3}/u.test(title) && !/[<>@\x60]/.test(title);
  }
  // Accept only links the player can convert to a known embed. Exclude private
  // URLs, signed files, unrecognized hosts and arbitrary query parameters.
  function publicUrl(raw) {
    try {
      if (!plain(raw, 450, 10)) return null;
      const u = new URL(raw);
      if (u.protocol !== 'https:' || u.username || u.password || u.port || u.hash) return null;
      if (!/^(www\.)?(eporner|spankbang|pornhub|xvideos|redtube|xhamster)\.com$/.test(u.hostname)) return null;
      if (u.search && !/^\?viewkey=[a-zA-Z0-9]+$/.test(u.search)) return null;
      const media = normalizeUrlToEmbed(u.href);
      if (media?.type !== 'iframe' || media.src === u.href) return null;
      return u.href;
    } catch { return null; }
  }

  function normalize(data) {
    if (!data || !validTitle(data.title) || !validAuthor(data.author) || !plain(data.description, 220)) return null;
    if (!number(data.gridPreset,1,9) || !number(data.durationMin,0,600) ||
        !number(data.bpmValue,40,200) || !number(data.autoFocusSec,4,120) ||
        typeof data.autoFocus !== 'boolean' || typeof data.bpmActive !== 'boolean') return null;
    if (!Array.isArray(data.urls) || data.urls.length > 9 || !data.urls.every(publicUrl)) return null;
    const galleries = {};
    const captions = {};
    for (const zone of ['main','left','right']) {
      if (zone !== 'main' && data.galleries?.[zone]) {
        if (!plain(data.galleries[zone],64,1)) return null;
        galleries[zone] = data.galleries[zone];
      }
      const group = data.captions?.[zone];
      if (!group) continue;
      if (!Array.isArray(group.messages) || group.messages.length > 20 ||
          !group.messages.every(msg => plain(msg,180,1)) || !number(group.speedSec,1,120)) return null;
      captions[zone] = {messages:group.messages, speedSec:group.speedSec, overlay:group.overlay === true};
    }
    return {
      title:data.title.trim(), author:data.author.trim(), description:data.description.trim(),
      durationMin:data.durationMin, gridPreset:data.gridPreset, autoFocus:data.autoFocus,
      autoFocusSec:data.autoFocusSec, bpmActive:data.bpmActive, bpmValue:data.bpmValue,
      betaPrejac:data.betaPrejac === true,
      beatTone:['wood','soft'].includes(data.beatTone) ? data.beatTone : 'kick',
      urls:data.urls.map(publicUrl), galleries, captions
    };
  }

  function draftURL(data) {
    const safe = normalize(data);
    if (!safe) return null;
    const url = new URL(issueRoot + 'new');
    url.searchParams.set('title', prefix + safe.title);
    const fence = '\x60\x60\x60';
    url.searchParams.set('body', marker + '\n\n' + fence + 'json\n' +
      JSON.stringify(safe,null,2).replaceAll('\x60','\\u0060') + '\n' + fence);
    return url.href.length <= 7500 ? url.href : null;
  }

  function parseIssue(issue) {
    if (issue.pull_request || issue.state !== 'open' || issue.locked || !issue.title?.startsWith(prefix) ||
        !issue.body?.startsWith(marker) || issue.body.length > 12000 || !Number.isSafeInteger(issue.number)) return null;
    const match = issue.body.match(/\x60{3}json\s+([\s\S]+?)\s*\x60{3}/);
    try {
      const data = match && normalize(JSON.parse(match[1]));
      if (!data || issue.title !== prefix + data.title) return null;
      return {...data, number:issue.number, login:issue.user.login, source:issueRoot + issue.number};
    } catch { return null; }
  }

  async function list(page = 1) {
    const url = 'https://api.github.com/repos/' + repo + '/issues?state=open&per_page=100&page=' + page;
    const r = await fetch(url, opts());
    if (!r.ok) throw Error('GitHub ' + r.status);
    const issues = await r.json();
    return {entries:issues.map(parseIssue).filter(Boolean), more:issues.length === 100};
  }
  return {getVisitorCount, list, draftURL, validAuthor, validTitle, publicUrl};
})();
