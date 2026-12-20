/* Media Center Cards — série de cartes multimédia pour Home Assistant
 * Charte Google Nest : sans ombre, coins 10 px, couleurs hsl, clair/sombre via les variables du thème.
 */
const MCC_VERSION = "1.1.0";

/* ---------- utilitaires ---------- */
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeImg = (u) => (typeof u === "string" && (u.startsWith("/") || u.startsWith("https://")) ? u : "");
const UNAV = ["unavailable", "unknown"];
const isUnav = (s) => !s || UNAV.includes(s.state);
const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const ent = (e) => (typeof e === "string" ? { entity: e } : e || {});
const pad = (n) => String(n).padStart(2, "0");
const toHMS = (sec) => `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(Math.floor(sec % 60))}`;
const parseDur = (d) => { if (!d) return 0; const p = String(d).split(":").map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : Number(d) || 0; };
const fmtDur = (sec) => { sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); if (h) return `${h} h ${pad(m)}`; if (m) return `${m} min`; return `${sec} s`; };
const fmtTime = (d) => `${d.getHours()} h ${pad(d.getMinutes())}`;
const since = (iso) => fmtDur((Date.now() - new Date(iso).getTime()) / 1000);
const STATE_FR = { playing: "Lecture", paused: "Pause", idle: "Veille", standby: "Veille", on: "Allumé", off: "Éteint", buffering: "Chargement", unavailable: "Indisponible", unknown: "Inconnu" };
const PILL = { playing: "green", buffering: "green", paused: "amber", on: "green", idle: "grey", standby: "grey", off: "grey" };
const devIcon = (s) => { const dc = s?.attributes?.device_class; if (s?.attributes?.mass_player_type === "group") return "🔊"; if (dc === "tv") return "📺"; if (dc === "receiver") return "🎚️"; return "🔈"; };
// Nom lisible d'une appli Android TV (« com.orange.owtv.tv » → « Orange TV »).
const APP_FR = { "com.orange.owtv.tv": "Orange TV", "org.droidtv.playtv": "TV", "com.google.android.youtube.tv": "YouTube", "com.teamsmart.videomanager.tv": "SmartTube", "com.liskovsoft.smarttubetv.beta": "SmartTube", "com.netflix.ninja": "Netflix", "com.amazon.amazonvideo.livingroom": "Prime Video", "com.disney.disneyplus": "Disney+", "tv.twitch.android.app": "Twitch", "com.plexapp.android": "Plex", "org.jellyfin.androidtv": "Jellyfin", "org.xbmc.kodi": "Kodi", "com.canal.android.canal": "Canal+", "fr.francetv.pluzz": "france.tv", "com.spotify.tv.android": "Spotify", "com.google.android.tvlauncher": "Accueil", "com.google.android.apps.tv.launcherx": "Accueil", "com.nvidia.shield.ask": "Accueil" };
const appLabel = (s) => { const a = s.attributes, raw = a.app_name || a.app_id || ""; const id = raw.split("-")[0].replace(/\.[A-Z]\w*Activity$/, ""); if (APP_FR[id]) return APP_FR[id]; if (raw && !/^[\w]+(\.[\w]+)+$/.test(raw.split("-")[0])) return raw; if (!raw) return ""; const parts = id.split(".").filter((p) => !["com", "org", "tv", "android", "app", "fr", "net"].includes(p)); const w = parts[parts.length - 1] || id; return w.charAt(0).toUpperCase() + w.slice(1); };
const ICON_COLORS = ["violet", "blue", "amber", "green", "red", "cyan"];
const fname = (hass, id, n) => n || hass.states[id]?.attributes?.friendly_name || id;
const navigate = (path) => { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); };

const CSS = `
:host{--mc-txt:var(--primary-text-color);--mc-sub:var(--secondary-text-color);--mc-line:var(--divider-color,rgba(127,127,127,.25));--mc-soft:color-mix(in srgb,var(--primary-text-color) 6%,transparent);
--mc-blue:hsl(210 80% 50%);--mc-green:hsl(145 60% 40%);--mc-amber:hsl(38 95% 50%);--mc-red:hsl(0 75% 55%);--mc-violet:hsl(265 60% 55%);--mc-cyan:hsl(190 70% 45%)}
ha-card{background:var(--ha-card-background,var(--card-background-color,#fff));box-shadow:none;border-radius:10px;border:1px solid var(--mc-line);padding:12px;display:flex;flex-direction:column;gap:10px;color:var(--mc-txt);overflow:hidden}
.ct{display:flex;align-items:center;gap:8px;font-weight:800;font-size:15px;flex-wrap:wrap}
.ct .r{margin-left:auto}
.row{display:flex;align-items:center;gap:10px;min-width:0}
.click{cursor:pointer}
.art{width:44px;height:44px;border-radius:8px;flex:none;display:grid;place-items:center;font-size:20px;overflow:hidden}
.art img{width:100%;height:100%;object-fit:cover}
.t1{font-weight:700;font-size:14px;overflow-wrap:anywhere}.t2{font-size:12px;color:var(--mc-sub);overflow-wrap:anywhere}
.grow{flex:1;min-width:0}
.pill{font-size:11px;font-weight:800;padding:3px 8px;border-radius:12px;white-space:nowrap}
button.btn,.btn{font:inherit;border:1px solid var(--mc-line);background:var(--mc-soft);color:var(--mc-txt);border-radius:10px;padding:8px 6px;font-size:12px;font-weight:700;text-align:center;cursor:pointer;line-height:1.25}
button.btn:disabled{opacity:.45;cursor:default}
.btn.on{border-color:transparent}
.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.bar{height:8px;border-radius:4px;background:var(--mc-soft);overflow:hidden}.bar i{display:block;height:100%;border-radius:4px}
.hatch{background:repeating-linear-gradient(135deg,var(--mc-soft) 0 6px,transparent 6px 12px);border:1px dashed var(--mc-line)}
.sec{font-size:11px;font-weight:800;color:var(--mc-sub);text-transform:uppercase;letter-spacing:.06em}
.fold{display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:13px;border-top:1px solid var(--mc-line);padding-top:8px;cursor:pointer}
.fold .chev{transition:transform .2s}.fold.open .chev{transform:rotate(90deg)}
.c-blue{background:color-mix(in srgb,var(--mc-blue) 18%,transparent);color:color-mix(in srgb,var(--mc-blue) 80%,var(--mc-txt))}
.c-green{background:color-mix(in srgb,var(--mc-green) 18%,transparent);color:color-mix(in srgb,var(--mc-green) 75%,var(--mc-txt))}
.c-amber{background:color-mix(in srgb,var(--mc-amber) 22%,transparent);color:color-mix(in srgb,var(--mc-amber) 70%,var(--mc-txt))}
.c-red{background:color-mix(in srgb,var(--mc-red) 18%,transparent);color:color-mix(in srgb,var(--mc-red) 80%,var(--mc-txt))}
.c-violet{background:color-mix(in srgb,var(--mc-violet) 18%,transparent);color:color-mix(in srgb,var(--mc-violet) 80%,var(--mc-txt))}
.c-cyan{background:color-mix(in srgb,var(--mc-cyan) 18%,transparent);color:color-mix(in srgb,var(--mc-cyan) 75%,var(--mc-txt))}
.c-grey{background:var(--mc-soft);color:var(--mc-sub)}
.vol{display:flex;align-items:center;gap:8px;font-size:12px}
.vol .n{width:92px;flex:none;overflow-wrap:anywhere}.vol .v{width:46px;text-align:right;font-weight:800;flex:none}
input[type=range]{flex:1;min-width:0;accent-color:var(--mc-blue);height:24px}
select,input[type=text]{font:inherit;font-size:13px;color:var(--mc-txt);background:var(--mc-soft);border:1px solid var(--mc-line);border-radius:10px;padding:8px;min-width:0}
input[type=text]{width:100%;box-sizing:border-box;padding:10px}
.tile{border:1px solid var(--mc-line);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:2px}
.tile b{font-size:15px}.tile span{font-size:11px;color:var(--mc-sub)}
.big{font-size:26px;font-weight:800}
.msg{font-size:12px;font-weight:700}
.empty{font-size:13px;color:var(--mc-sub);padding:4px 0}
svg.spark{width:100%;height:56px;display:block;border-radius:8px;background:var(--mc-soft)}
`;

/* ---------- base ---------- */
class MCBase extends HTMLElement {
  static getStubConfig() { return {}; }
  setConfig(c) { if (!c) throw new Error("Configuration invalide"); this._cfg = c; this._last = null; this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  get hass() { return this._hass; }
  connectedCallback() { if (this.tick && !this._iv) this._iv = setInterval(() => { this._last = null; this._render(); }, this.tick); }
  disconnectedCallback() { clearInterval(this._iv); this._iv = null; }
  getCardSize() { return 4; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }
  _root() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (e) => { const t = e.target.closest("[data-a]"); if (t && !t.disabled) this.onAction(t.dataset.a, t.dataset.v, t, e); });
      this.shadowRoot.addEventListener("change", (e) => { const t = e.target.closest("[data-c]"); if (t) this.onChange(t.dataset.c, t.value, t, e); });
      this.shadowRoot.addEventListener("input", (e) => { const t = e.target.closest("[data-i]"); if (t) this.onInput(t.dataset.i, t.value, t, e); });
    }
    return this.shadowRoot;
  }
  _render() {
    if (!this._hass || !this._cfg) return;
    const root = this._root();
    const act = root.activeElement;
    if (this._hold || (act && (act.tagName === "INPUT" || act.tagName === "SELECT"))) return;
    let body; try { body = this.html(); } catch (err) { body = `<div class="empty">Erreur : ${esc(err.message)}</div>`; }
    const html = `<style>${CSS}</style><ha-card>${body}</ha-card>`;
    if (html === this._last) return;
    this._last = html; root.innerHTML = html;
  }
  refresh() { this._last = null; this._render(); }
  call(domain, service, data) { return this._hass.callService(domain, service, data).catch((e) => this.flash(`Erreur : ${e.message || e}`, true)); }
  more(entityId) { this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true })); }
  flash(text, bad) { this._msg = { text, bad }; this.refresh(); clearTimeout(this._mt); this._mt = setTimeout(() => { this._msg = null; this.refresh(); }, 3500); }
  msgHtml() { return this._msg ? `<div class="msg ${this._msg.bad ? "c-red" : "c-green"}" style="padding:6px 8px;border-radius:8px">${esc(this._msg.text)}</div>` : ""; }
  title(def, icon) { const t = this._cfg.title ?? def; return t === "" ? "" : `<div class="ct">${esc(this._cfg.icon ?? icon)} ${esc(t)}${this.titleRight ? `<span class="r">${this.titleRight()}</span>` : ""}</div>`; }
  onAction() {} onChange() {} onInput() {}
  st(id) { return this._hass.states[id]; }
}

/* ---------- éditeur générique (ha-form) ---------- */
class MCEditor extends HTMLElement {
  setConfig(c) { this._cfg = c; this._go(); }
  set hass(h) { this._hass = h; this._go(); }
  _go() {
    if (!this._hass || !this._cfg) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => s.label || s.name;
      this._form.computeHelper = (s) => s.helper;
      this._form.addEventListener("value-changed", (e) => { e.stopPropagation(); this._cfg = e.detail.value; this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._cfg }, bubbles: true, composed: true })); });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass; this._form.schema = this.constructor.schema; this._form.data = this._cfg;
  }
}
const mkEditor = (tag, schema) => { const C = class extends MCEditor {}; C.schema = schema; if (!customElements.get(tag)) customElements.define(tag, C); return tag; };
const S = {
  title: { name: "title", label: "Titre", selector: { text: {} } },
  icon: { name: "icon", label: "Emoji du titre", selector: { text: {} } },
  mp: (name, label, multiple) => ({ name, label, selector: { entity: { domain: "media_player", multiple: !!multiple } } }),
  e: (name, label, domain) => ({ name, label, selector: { entity: domain ? { domain } : {} } }),
  obj: (name, label, helper) => ({ name, label, helper, selector: { object: {} } }),
  txt: (name, label) => ({ name, label, selector: { text: {} } }),
  bool: (name, label) => ({ name, label, selector: { boolean: {} } }),
  num: (name, label, min, max) => ({ name, label, selector: { number: { min, max, mode: "box" } } }),
};

/* ===================================================================
 * 1. media-now-card — ce qui joue partout
 * =================================================================== */
class MediaNowCard extends MCBase {
  get tick() { return 30000; }
  static getConfigElement() { return document.createElement(mkEditor("media-now-card-editor", [S.title, S.icon, S.mp("entities", "Lecteurs suivis (vide = tous)", true), S.obj("exclude", "Lecteurs à ignorer (liste)"), S.e("timer", "Minuterie à afficher", "timer"), S.txt("timer_label", "Libellé de la minuterie"), S.e("alert_entity", "Capteur « en marche » (alerte si arrêté)", "binary_sensor"), S.txt("alert_text", "Texte de l'alerte"), S.bool("show_paused", "Afficher aussi les pauses"), S.bool("show_on", "Afficher aussi les écrans allumés (TV, Shield…)")])); }
  static getStubConfig() { return { title: "En cours", show_paused: true, show_on: true }; }
  html() {
    const h = this._hass, c = this._cfg;
    const ids = c.entities?.length ? c.entities.map((e) => ent(e).entity) : Object.keys(h.states).filter((k) => k.startsWith("media_player."));
    const ex = asList(c.exclude);
    const want = ["playing", "buffering"].concat(c.show_paused === false ? [] : ["paused"]);
    // Écran allumé (Android TV, Shield…) : état « on » avec une appli ou un titre connu.
    const isOn = (s) => c.show_on !== false && s.state === "on" && !!(s.attributes.app_name || s.attributes.app_id || s.attributes.media_title);
    let rows = ids.map((id) => h.states[id]).filter((s) => s && (want.includes(s.state) || isOn(s)) && !ex.includes(s.entity_id));
    const members = new Set(); rows.forEach((s) => { if (s.attributes.mass_player_type === "group") asList(s.attributes.group_members).forEach((m) => members.add(m)); });
    rows = rows.filter((s) => !members.has(s.entity_id));
    const rank = (s) => (s.state === "playing" || s.state === "buffering" ? 0 : s.state === "paused" ? 1 : 2);
    const rich = (s) => (s.attributes.media_title ? 2 : 0) + (s.attributes.entity_picture ? 1 : 0);
    rows.sort((a, b) => rank(a) - rank(b) || rich(b) - rich(a));
    // Un seul affichage par appareil (plusieurs intégrations pour la même TV) puis par nom|titre.
    const seen = new Set(); rows = rows.filter((s) => { const dev = h.entities?.[s.entity_id]?.device_id; const k = dev ? "d:" + dev : (s.attributes.friendly_name || "") + "|" + appLabel(s); if (seen.has(k)) return false; seen.add(k); return true; });
    // Même écran vu par deux intégrations (« Tv salon » et « Tv salon Android tv ») : même appli et nom qui commence pareil.
    const kept = []; rows = rows.filter((s) => { const nm = (s.attributes.friendly_name || "").toLowerCase(), ap = appLabel(s); const dup = kept.some((k) => { const kn = (k.attributes.friendly_name || "").toLowerCase(); return rank(k) === rank(s) && appLabel(k) === ap && kn && nm && (kn.startsWith(nm) || nm.startsWith(kn)); }); if (!dup) kept.push(s); return !dup; });
    let out = this.title("En cours", "▶️");
    if (!rows.length) out += `<div class="empty">Rien en lecture.</div>`;
    rows.forEach((s, i) => {
      const a = s.attributes, img = safeImg(a.entity_picture_local || a.entity_picture);
      const on = s.state === "on", app = appLabel(s);
      const t = on ? (app || "Allumé") : a.media_title || app || a.source || STATE_FR[s.state];
      const n = a.mass_player_type === "group" && a.group_members?.length ? `${a.friendly_name} · ${a.group_members.length} enceintes` : a.friendly_name || s.entity_id;
      const sub = [n, on ? "Allumé" : a.media_artist || app, since(s.last_changed)].filter(Boolean).filter((v, j, arr) => arr.indexOf(v) === j).join(" · ");
      out += `<div class="row"><div class="row grow click" data-a="more" data-v="${esc(s.entity_id)}"><div class="art c-${ICON_COLORS[i % 6]}">${img ? `<img src="${esc(img)}" alt="">` : devIcon(s)}</div><div class="grow"><div class="t1">${esc(t)}</div><div class="t2">${esc(sub)}</div></div></div>${on ? "" : `<button class="btn" data-a="pp" data-v="${esc(s.entity_id)}" aria-label="Lecture/pause">${s.state === "paused" ? "▶" : "⏸"}</button>`}</div>`;
    });
    const tm = c.timer && h.states[c.timer];
    if (tm && tm.state !== "idle") {
      const rem = tm.state === "active" ? (new Date(tm.attributes.finishes_at) - Date.now()) / 1000 : parseDur(tm.attributes.remaining);
      out += `<div class="row click" data-a="more" data-v="${esc(c.timer)}"><div class="art c-violet" style="width:28px;height:28px;font-size:14px">🌙</div><div class="grow t2">${esc(c.timer_label || fname(h, c.timer))} : ${fmtDur(rem)} restante${tm.state === "paused" ? " (en pause)" : ""}</div></div>`;
    }
    const al = c.alert_entity && h.states[c.alert_entity];
    if (al && al.state !== "on") out += `<div class="row click" data-a="more" data-v="${esc(c.alert_entity)}"><div class="art c-red" style="width:28px;height:28px;font-size:14px">⚠️</div><div class="grow t2">${esc(c.alert_text || "Music Assistant est arrêté")}</div></div>`;
    return out + this.msgHtml();
  }
  onAction(a, v) { if (a === "more") this.more(v); if (a === "pp") this.call("media_player", "media_play_pause", { entity_id: v }); }
}

/* ===================================================================
 * 2. media-transfer-card — envoyer / grouper la musique
 * =================================================================== */
class MediaTransferCard extends MCBase {
  static getConfigElement() { return document.createElement(mkEditor("media-transfer-card-editor", [S.title, S.icon, S.mp("sources", "Lecteurs sources possibles (vide = tous ceux de Music Assistant)", true), S.obj("groups", "Cibles par groupe", "Liste : - name: 1er étage / entities: [media_player.cuisine, {entity: media_player.salon, name: Salon}]"), S.bool("hide_playing", "Masquer les cibles déjà en lecture")])); }
  static getStubConfig() { return { title: "Envoyer la musique", groups: [{ name: "Lecteurs", entities: [] }] }; }
  sources() { const h = this._hass, c = this._cfg; const l = c.sources?.length ? c.sources.map((e) => ent(e).entity) : Object.keys(h.states).filter((k) => h.states[k].attributes.mass_player_type); return l.filter((id) => h.states[id] && !isUnav(h.states[id])); }
  html() {
    const h = this._hass, c = this._cfg, src = this.sources();
    if (!this._src || !src.includes(this._src)) this._src = src.find((id) => h.states[id].state === "playing") || src[0];
    const mode = this._mode || c.mode || "transfer";
    let out = this.title("Envoyer la musique", "🔀");
    if (!src.length) return out + `<div class="empty">Aucun lecteur Music Assistant disponible.</div>`;
    out += `<div class="row"><span class="t2">Depuis</span><select data-c="src" class="grow">${src.map((id) => `<option value="${esc(id)}" ${id === this._src ? "selected" : ""}>${esc(fname(h, id))} · ${esc(STATE_FR[h.states[id].state] || h.states[id].state)}</option>`).join("")}</select></div>`;
    out += `<div class="g2"><button class="btn ${mode === "transfer" ? "on c-blue" : ""}" data-a="mode" data-v="transfer">Déplacer ici</button><button class="btn ${mode === "join" ? "on c-blue" : ""}" data-a="mode" data-v="join">Ajouter au groupe</button></div>`;
    asList(c.groups).forEach((g) => {
      const tg = asList(g.entities).map(ent).filter((e) => e.entity && e.entity !== this._src && h.states[e.entity] && !isUnav(h.states[e.entity]) && !(c.hide_playing && h.states[e.entity].state === "playing"));
      if (!tg.length) return;
      out += `<div class="sec">${esc(g.name || "")}</div><div class="g3">${tg.map((e) => { const p = h.states[e.entity].state === "playing"; return `<button class="btn ${p ? "on c-green" : ""}" data-a="go" data-v="${esc(e.entity)}">${esc(fname(h, e.entity, e.name))}${p ? " ♪" : ""}</button>`; }).join("")}</div>`;
    });
    return out + this.msgHtml();
  }
  onChange(k, v) { if (k === "src") { this._src = v; this.refresh(); } }
  onAction(a, v) {
    if (a === "mode") { this._mode = v; this.refresh(); return; }
    if (a !== "go" || !this._src) return;
    const name = fname(this._hass, v, asList(this._cfg.groups).flatMap((g) => asList(g.entities).map(ent)).find((e) => e.entity === v)?.name);
    if ((this._mode || this._cfg.mode || "transfer") === "join") this.call("media_player", "join", { entity_id: this._src, group_members: [v] }).then(() => this.flash(`${name} ajouté au groupe`));
    else this.call("music_assistant", "transfer_queue", { entity_id: v, source_player: this._src, auto_play: true }).then(() => this.flash(`Musique déplacée vers ${name}`));
  }
}

/* ===================================================================
 * 3. media-zone-card — les appareils d'une pièce (+ minuterie)
 * =================================================================== */
class MediaZoneCard extends MCBase {
  get tick() { return this._cfg?.sleep?.timer ? 20000 : 0; }
  static getConfigElement() { return document.createElement(mkEditor("media-zone-card-editor", [S.title, S.icon, S.obj("entities", "Appareils", "Liste d'entités, ou {entity, name, icon}"), S.bool("hide_unavailable", "Masquer les indisponibles"), S.obj("sleep", "Minuterie sommeil (optionnelle)", "timer, switch, switch_label, durations: [60, 90, 120, 150], add: 15, end_text")])); }
  static getStubConfig() { return { title: "Pièce", icon: "🏠", entities: [] }; }
  html() {
    const h = this._hass, c = this._cfg;
    let out = this.title("Pièce", "🏠");
    const list = asList(c.entities).map(ent).filter((e) => e.entity);
    const unav = [];
    list.forEach((e, i) => {
      const s = h.states[e.entity];
      if (isUnav(s)) { unav.push(fname(h, e.entity, e.name)); return; }
      const a = s.attributes, play = ["playing", "paused"].includes(s.state);
      const sub = play ? [a.app_name, a.media_title].filter(Boolean).join(" · ") || STATE_FR[s.state] : [a.source, a.is_volume_muted ? "sourdine" : ""].filter(Boolean).join(" · ") || STATE_FR[s.state] || s.state;
      const pill = a.is_volume_muted && !play ? ["Muet", "grey"] : [STATE_FR[s.state] || s.state, PILL[s.state] || "grey"];
      out += `<div class="row click" data-a="more" data-v="${esc(e.entity)}"><div class="art c-${ICON_COLORS[i % 6]}">${esc(e.icon || devIcon(s))}</div><div class="grow"><div class="t1">${esc(fname(h, e.entity, e.name))}</div><div class="t2">${esc(sub)}</div></div><span class="pill c-${pill[1]}">${esc(pill[0])}</span></div>`;
    });
    if (unav.length && !c.hide_unavailable) out += `<div class="row"><div class="art hatch"></div><div class="grow"><div class="t1" style="color:var(--mc-sub)">${esc(unav.join(" · "))}</div><div class="t2">Indisponible${unav.length > 1 ? "s" : ""}</div></div></div>`;
    if (!list.length) out += `<div class="empty">Ajoute des appareils dans l'éditeur.</div>`;
    const sl = c.sleep, tm = sl?.timer && h.states[sl.timer];
    if (tm) {
      const dur = parseDur(tm.attributes.duration), act = tm.state === "active";
      const rem = act ? (new Date(tm.attributes.finishes_at) - Date.now()) / 1000 : tm.state === "paused" ? parseDur(tm.attributes.remaining) : 0;
      const sw = sl.switch && h.states[sl.switch];
      out += `<div class="sec">🌙 Minuterie sommeil</div>`;
      out += tm.state === "idle" ? `<div class="t2">Arrêtée · durée prévue ${fmtDur(dur)}</div>` : `<div><div class="t1">${fmtDur(rem)} restante</div><div class="t2">${act ? `Fin à ${fmtTime(new Date(tm.attributes.finishes_at))}` : "En pause"}${sl.end_text ? " · " + esc(sl.end_text) : ""}</div></div><div class="bar"><i style="width:${dur ? Math.min(100, (rem / dur) * 100) : 0}%;background:var(--mc-violet)"></i></div>`;
      const durs = asList(sl.durations || [60, 90, 120, 150]);
      out += `<div class="g4">${durs.map((m) => `<button class="btn ${dur === m * 60 && tm.state !== "idle" ? "on c-violet" : ""}" data-a="start" data-v="${m}">${m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? " " + (m % 60) : ""}` : m + " min"}</button>`).join("")}</div>`;
      out += `<div class="g2"><button class="btn" data-a="add" ${act ? "" : "disabled"}>+ ${sl.add || 15} min</button><button class="btn ${tm.state !== "idle" ? "on c-red" : ""}" data-a="stop" ${tm.state === "idle" ? "disabled" : ""}>⏹ Arrêter</button></div>`;
      if (sw) out += `<button class="btn ${sw.state === "on" ? "on c-amber" : ""}" data-a="sw">${esc(sl.switch_label || fname(h, sl.switch))} : ${sw.state === "on" ? "oui" : "non"}</button>`;
    }
    return out + this.msgHtml();
  }
  onAction(a, v) {
    const sl = this._cfg.sleep || {}, h = this._hass;
    if (a === "more") return this.more(v);
    if (a === "start") return this.call("timer", "start", { entity_id: sl.timer, duration: toHMS(Number(v) * 60) });
    if (a === "stop") return this.call("timer", "cancel", { entity_id: sl.timer });
    if (a === "sw") return this.call("homeassistant", "toggle", { entity_id: sl.switch });
    if (a === "add") { const tm = h.states[sl.timer]; const rem = (new Date(tm.attributes.finishes_at) - Date.now()) / 1000; return this.call("timer", "start", { entity_id: sl.timer, duration: toHMS(rem + (sl.add || 15) * 60) }); }
  }
}

/* ===================================================================
 * 4. media-volume-card — mixeur + raccourcis + rétablir
 * =================================================================== */
class MediaVolumeCard extends MCBase {
  static getConfigElement() { return document.createElement(mkEditor("media-volume-card-editor", [S.title, S.icon, S.obj("presets", "Raccourcis", "Liste : - name: Parler / icon: 🗣️ / volume: 30 / entities: [...]"), S.bool("restore", "Bouton « Rétablir » (remet les volumes d'avant le raccourci)"), S.obj("groups", "Lecteurs par groupe", "- name: 1er étage / entities: [...]"), S.bool("show_unavailable", "Afficher les indisponibles")])); }
  static getStubConfig() { return { title: "Mixeur", restore: true, presets: [{ name: "Parler", icon: "🗣️", volume: 30, entities: [] }], groups: [{ name: "Lecteurs", entities: [] }] }; }
  get key() { return "mcc-vol-" + (this._cfg.title || "mixeur"); }
  saved() { try { return JSON.parse(localStorage.getItem(this.key) || "null"); } catch (e) { return null; } }
  html() {
    const h = this._hass, c = this._cfg;
    let out = this.title("Mixeur", "🎛️");
    const pr = asList(c.presets);
    if (pr.length || c.restore !== false) {
      const btns = pr.map((p, i) => `<button class="btn" data-a="preset" data-v="${i}">${esc(p.icon || "🔉")} ${esc(p.name || "")}<br>${esc(p.volume)} %</button>`);
      if (c.restore !== false) btns.push(`<button class="btn" data-a="restore" ${this.saved() ? "" : "disabled"}>↩️ Rétablir</button>`);
      out += `<div class="sec">Raccourcis</div><div class="g3">${btns.join("")}</div>`;
    }
    const colors = ["var(--mc-blue)", "var(--mc-green)", "var(--mc-amber)", "var(--mc-violet)"];
    asList(c.groups).forEach((g, gi) => {
      const rows = asList(g.entities).map(ent).filter((e) => e.entity && (c.show_unavailable || !isUnav(h.states[e.entity])));
      if (!rows.length) return;
      out += `<div class="sec">${esc(g.name || "")}</div>`;
      rows.forEach((e) => {
        const s = h.states[e.entity], vl = s?.attributes?.volume_level;
        const has = typeof vl === "number", pct = has ? Math.round(vl * 100) : 0, mute = s?.attributes?.is_volume_muted;
        out += `<div class="vol"><span class="n click" data-a="more" data-v="${esc(e.entity)}">${esc(fname(h, e.entity, e.name))}</span><input type="range" min="0" max="100" step="1" value="${pct}" ${has ? "" : "disabled"} data-i="vol" data-c="vol" data-e="${esc(e.entity)}" style="accent-color:${colors[gi % 4]}" aria-label="Volume ${esc(fname(h, e.entity, e.name))}"><button class="btn" style="padding:4px 6px" data-a="mute" data-v="${esc(e.entity)}" ${has ? "" : "disabled"}>${mute ? "🔇" : "🔉"}</button><span class="v">${has ? pct : "—"}</span></div>`;
      });
    });
    return out + this.msgHtml();
  }
  onInput(k, v, t) { if (k === "vol") { this._hold = true; t.parentElement.querySelector(".v").textContent = v; clearTimeout(this._ht); this._ht = setTimeout(() => { this._hold = false; this.refresh(); }, 4000); } }
  onChange(k, v, t) { if (k === "vol") { this._hold = false; clearTimeout(this._ht); this.call("media_player", "volume_set", { entity_id: t.dataset.e, volume_level: Number(v) / 100 }); } }
  onAction(a, v) {
    const h = this._hass, c = this._cfg;
    if (a === "more") return this.more(v);
    if (a === "mute") { const s = h.states[v]; return this.call("media_player", "volume_mute", { entity_id: v, is_volume_muted: !s.attributes.is_volume_muted }); }
    if (a === "preset") {
      const p = asList(c.presets)[Number(v)]; const ids = asList(p.entities).map((e) => ent(e).entity).filter((id) => h.states[id] && !isUnav(h.states[id]));
      if (c.restore !== false && !this.saved()) { const snap = {}; ids.forEach((id) => { const vl = h.states[id].attributes.volume_level; if (typeof vl === "number") snap[id] = vl; }); localStorage.setItem(this.key, JSON.stringify(snap)); }
      if (ids.length) this.call("media_player", "volume_set", { entity_id: ids, volume_level: Number(p.volume) / 100 }).then(() => this.flash(`${p.name} : ${p.volume} %`));
      return;
    }
    if (a === "restore") {
      const snap = this.saved() || {}; Object.entries(snap).forEach(([id, vl]) => this.call("media_player", "volume_set", { entity_id: id, volume_level: vl }));
      localStorage.removeItem(this.key); this.flash("Volumes rétablis");
    }
  }
}

/* ===================================================================
 * 5. av-receiver-card — ampli home cinéma
 * =================================================================== */
const DEC_FR = { auto: "Auto", dolby_pl: "Dolby PL", dolby_plii_game: "Dolby PLII Jeu", dolby_plii_movie: "Dolby PLII Film", dolby_plii_music: "Dolby PLII Musique", dolby_surround: "Dolby Surround", dts_neo_6_cinema: "DTS Neo:6 Cinéma", dts_neo_6_music: "DTS Neo:6 Musique", dts_neural_x: "DTS Neural:X", auro_3d: "Auro-3D", off: "Arrêt", "30_min": "30 min", "60_min": "60 min", "90_min": "90 min", "120_min": "120 min", configured_initial_volume: "Volume réglé", last_value: "Dernière valeur", mute: "Muet" };
class AvReceiverCard extends MCBase {
  static getConfigElement() { return document.createElement(mkEditor("av-receiver-card-editor", [S.title, S.icon, S.mp("entity", "Ampli (media_player)"), S.e("volume_entity", "Volume en dB (number)", "number"), S.e("initial_volume_entity", "Volume au démarrage (number)", "number"), S.e("decoder_entity", "Décodeur (select)", "select"), S.obj("sources", "Sources en raccourci", "Liste de noms de sources"), S.obj("scenes", "Scènes", "- name: TV / entity: button.xxx"), S.obj("switches", "Options", "- name: HDMI Out / entity: switch.xxx"), S.obj("history_entities", "Historique (entités)"), S.bool("graph", "Courbe du volume (24 h)")])); }
  static getStubConfig() { return { title: "Ampli", graph: true }; }
  html() {
    const h = this._hass, c = this._cfg, s = h.states[c.entity];
    let out = this.title(c.entity ? fname(h, c.entity) : "Ampli", "🎚️");
    if (!s) return out + `<div class="empty">Choisis l'ampli dans l'éditeur.</div>`;
    const a = s.attributes, off = s.state === "off" || isUnav(s);
    const vs = c.volume_entity && h.states[c.volume_entity];
    const vol = vs && !isUnav(vs) ? `${Number(vs.state).toLocaleString("fr-FR", { minimumFractionDigits: 1 })} ${vs.attributes.unit_of_measurement || ""}` : typeof a.volume_level === "number" ? `${Math.round(a.volume_level * 100)} %` : "—";
    const iv = c.initial_volume_entity && h.states[c.initial_volume_entity];
    out += `<div class="row"><div class="grow"><div class="big">${esc(vol)}</div><div class="t2">${off ? (isUnav(s) ? "Indisponible" : "Éteint") : "Allumé"}${iv && !isUnav(iv) ? ` · au démarrage ${esc(iv.state)} ${esc(iv.attributes.unit_of_measurement || "")}` : ""}</div></div><button class="btn" data-a="vdown" ${off ? "disabled" : ""} aria-label="Baisser">−</button><button class="btn" data-a="vup" ${off ? "disabled" : ""} aria-label="Monter">+</button><button class="btn ${off ? "" : "on c-green"}" data-a="power" aria-label="Marche/arrêt">⏻</button></div>`;
    const dec = c.decoder_entity && h.states[c.decoder_entity];
    const pills = [[a.source, "amber"], [a.sound_mode, "blue"], [dec && !isUnav(dec) ? DEC_FR[dec.state] || dec.state : "", "violet"]].filter((p) => p[0]);
    if (pills.length) out += `<div class="row" style="flex-wrap:wrap;gap:6px">${pills.map((p) => `<span class="pill c-${p[1]}">${esc(p[0])}</span>`).join("")}</div>`;
    const srcs = asList(c.sources).length ? asList(c.sources) : asList(a.source_list).slice(0, 4);
    const all = asList(a.source_list);
    if (srcs.length) {
      out += `<div class="sec">Source</div><div class="g4">${srcs.map((x) => `<button class="btn ${a.source === x ? "on c-amber" : ""}" data-a="src" data-v="${esc(x)}" ${off ? "disabled" : ""}>${esc(x)}</button>`).join("")}</div>`;
      if (all.length > srcs.length) out += `<select data-c="src" ${off ? "disabled" : ""}><option value="">Autre source…</option>${all.filter((x) => !srcs.includes(x)).map((x) => `<option ${a.source === x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>`;
    }
    const modes = asList(a.sound_mode_list);
    if (modes.length || dec) {
      out += `<div class="sec">Son</div><div class="g2">`;
      if (modes.length) out += `<select data-c="mode" ${off ? "disabled" : ""}>${modes.map((m) => `<option ${a.sound_mode === m ? "selected" : ""}>${esc(m)}</option>`).join("")}</select>`;
      if (dec) out += `<select data-c="dec" ${isUnav(dec) ? "disabled" : ""}>${asList(dec.attributes.options).map((o) => `<option value="${esc(o)}" ${dec.state === o ? "selected" : ""}>${esc(DEC_FR[o] || o)}</option>`).join("")}</select>`;
      out += `</div>`;
    }
    const sc = asList(c.scenes).map(ent).filter((e) => h.states[e.entity]);
    if (sc.length) out += `<div class="sec">Scènes</div><div class="g4">${sc.map((e) => `<button class="btn" data-a="scene" data-v="${esc(e.entity)}">${esc(fname(h, e.entity, e.name))}</button>`).join("")}</div>`;
    const sw = asList(c.switches).map(ent).filter((e) => h.states[e.entity]);
    if (sw.length) out += `<div class="sec">Options</div><div class="g2">${sw.map((e) => { const st = h.states[e.entity]; return `<button class="btn ${st.state === "on" ? "on c-green" : ""}" data-a="sw" data-v="${esc(e.entity)}" ${isUnav(st) ? "disabled" : ""}>${esc(fname(h, e.entity, e.name))}${st.state === "on" ? " ✓" : ""}</button>`; }).join("")}</div>`;
    if (c.graph !== false && c.volume_entity) { this._loadGraph(); out += `<div class="sec">Volume (24 h)</div>${this._graph || `<svg class="spark"></svg>`}`; }
    const he = asList(c.history_entities);
    if (he.length) {
      out += `<div class="fold ${this._open ? "open" : ""}" data-a="fold"><span>Historique des réglages</span><span class="chev">›</span></div>`;
      if (this._open) { this._loadLog(); out += this._log || `<div class="t2">Chargement…</div>`; }
    }
    return out + this.msgHtml();
  }
  async _loadGraph() {
    if (this._gAt && Date.now() - this._gAt < 600000) return; this._gAt = Date.now();
    const id = this._cfg.volume_entity, start = new Date(Date.now() - 864e5);
    try {
      const r = await this._hass.callApi("GET", `history/period/${start.toISOString()}?filter_entity_id=${encodeURIComponent(id)}&minimal_response&no_attributes`);
      const pts = (r[0] || []).map((p) => ({ t: new Date(p.last_changed || p.lu * 1000).getTime(), v: parseFloat(p.state) }));
      const st = this._hass.states[id]; const mn = st?.attributes?.min ?? Math.min(...pts.filter((p) => !isNaN(p.v)).map((p) => p.v)), mx = st?.attributes?.max ?? Math.max(...pts.filter((p) => !isNaN(p.v)).map((p) => p.v));
      const W = 300, H = 56, t0 = start.getTime(), X = (t) => ((Math.max(t, t0) - t0) / 864e5) * W, Y = (v) => H - 4 - ((v - mn) / (mx - mn || 1)) * (H - 8);
      let path = "", hatch = "", prev = null;
      pts.concat([{ t: Date.now(), v: pts.length ? pts[pts.length - 1].v : NaN }]).forEach((p, i, arr) => {
        if (prev) { if (isNaN(prev.v)) hatch += `<rect x="${X(prev.t).toFixed(1)}" y="0" width="${Math.max(1, X(p.t) - X(prev.t)).toFixed(1)}" height="${H}" fill="url(#mcH)"/>`; else path += `M${X(prev.t).toFixed(1)},${Y(prev.v).toFixed(1)}H${X(p.t).toFixed(1)}` + (!isNaN(p.v) ? `V${Y(p.v).toFixed(1)}` : ""); }
        prev = p;
      });
      this._graph = `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><pattern id="mcH" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="var(--mc-line)"/></pattern></defs>${hatch}<path d="${path}" fill="none" stroke="var(--mc-amber)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
    } catch (e) { this._graph = `<svg class="spark"></svg>`; }
    this.refresh();
  }
  async _loadLog() {
    if (this._lAt && Date.now() - this._lAt < 120000) return; this._lAt = Date.now();
    const start = new Date(Date.now() - 7 * 864e5).toISOString(); let items = [];
    for (const id of asList(this._cfg.history_entities)) {
      try { const r = await this._hass.callApi("GET", `logbook/${start}?entity=${encodeURIComponent(id)}`); items = items.concat(r.filter((x) => x.state && !UNAV.includes(x.state)).map((x) => ({ t: new Date(x.when), n: fname(this._hass, id).replace(/^.*MAIN /, ""), s: DEC_FR[x.state] || x.state }))); } catch (e) {}
    }
    items.sort((a, b) => b.t - a.t);
    this._log = items.length ? items.slice(0, 10).map((x) => `<div class="row"><span class="t2" style="width:92px;flex:none">${x.t.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })} ${fmtTime(x.t)}</span><span class="t2 grow"><b>${esc(x.n)}</b> : ${esc(x.s)}</span></div>`).join("") : `<div class="t2">Aucun changement sur 7 jours.</div>`;
    this.refresh();
  }
  onChange(k, v) {
    const e = this._cfg.entity;
    if (k === "src" && v) this.call("media_player", "select_source", { entity_id: e, source: v });
    if (k === "mode") this.call("media_player", "select_sound_mode", { entity_id: e, sound_mode: v });
    if (k === "dec") this.call("select", "select_option", { entity_id: this._cfg.decoder_entity, option: v });
  }
  onAction(a, v) {
    const e = this._cfg.entity;
    if (a === "vup") this.call("media_player", "volume_up", { entity_id: e });
    if (a === "vdown") this.call("media_player", "volume_down", { entity_id: e });
    if (a === "power") this.call("media_player", "toggle", { entity_id: e });
    if (a === "src") this.call("media_player", "select_source", { entity_id: e, source: v });
    if (a === "scene") this.call("button", "press", { entity_id: v });
    if (a === "sw") this.call("homeassistant", "toggle", { entity_id: v });
    if (a === "fold") { this._open = !this._open; this._lAt = 0; this.refresh(); }
  }
}

/* ===================================================================
 * 6. stream-launcher-card — diffuser un lien
 * =================================================================== */
const parseLink = (raw) => {
  const t = String(raw || "").trim(); if (!t) return null;
  if (/^https?:\/\//i.test(t)) return { url: t, kind: /twitch\.tv/i.test(t) ? "Twitch" : /youtu\.?be/i.test(t) ? "YouTube" : "Lien" };
  if (/^(www\.)?(twitch\.tv|youtube\.com|youtu\.be)\//i.test(t)) return parseLink("https://" + t);
  if (/^[\w-]{11}$/.test(t) && /[A-Z0-9_-]/.test(t)) return { url: `https://www.youtube.com/watch?v=${t}`, kind: "YouTube" };
  if (/^[\w]{3,25}$/.test(t)) return { url: `https://www.twitch.tv/${t}`, kind: "Twitch" };
  return null;
};
class StreamLauncherCard extends MCBase {
  static getConfigElement() { return document.createElement(mkEditor("stream-launcher-card-editor", [S.title, S.icon, S.obj("targets", "Écrans", "- entity: media_player.xxx / name: TV salon"), S.num("recents", "Nombre de récents", 0, 20)])); }
  static getStubConfig() { return { title: "Diffuser", targets: [] }; }
  get key() { return "mcc-stream-recents"; }
  rec() { try { return JSON.parse(localStorage.getItem(this.key) || "[]"); } catch (e) { return []; } }
  html() {
    const h = this._hass, c = this._cfg, tg = asList(c.targets).map(ent).filter((e) => h.states[e.entity]);
    if (!this._tgt || !tg.find((e) => e.entity === this._tgt)) this._tgt = tg[0]?.entity;
    let out = this.title("Diffuser", "📡");
    out += `<input type="text" data-i="txt" placeholder="Colle un lien YouTube, Twitch, une URL, un ID…" value="${esc(this._txt || "")}" aria-label="Lien à diffuser">`;
    out += `<div class="row"><span class="t2">Sur</span><select data-c="tgt" class="grow">${tg.map((e) => `<option value="${esc(e.entity)}" ${e.entity === this._tgt ? "selected" : ""}>${esc(fname(h, e.entity, e.name))}${isUnav(h.states[e.entity]) ? " (indisponible)" : ""}</option>`).join("")}</select><button class="btn on c-blue" data-a="send">Envoyer</button></div>`;
    const r = this.rec(), n = c.recents ?? 5;
    if (n && r.length) {
      out += `<div class="fold ${this._open ? "open" : ""}" data-a="fold"><span>Récents (${Math.min(n, r.length)})</span><span class="chev">›</span></div>`;
      if (this._open) out += r.slice(0, n).map((x, i) => `<div class="row"><span class="pill c-${x.kind === "Twitch" ? "violet" : x.kind === "YouTube" ? "red" : "grey"}">${esc(x.kind)}</span><span class="t2 grow">${esc(x.label)} · ${esc(new Date(x.t).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }))}</span><button class="btn" data-a="again" data-v="${i}" aria-label="Relancer">↻</button></div>`).join("");
    }
    if (!tg.length) out += `<div class="empty">Ajoute au moins un écran dans l'éditeur.</div>`;
    return out + this.msgHtml();
  }
  onInput(k, v) { if (k === "txt") this._txt = v; }
  onChange(k, v) { if (k === "tgt") this._tgt = v; }
  send(link, label) {
    if (!this._tgt) return this.flash("Choisis un écran", true);
    this.call("media_extractor", "play_media", { entity_id: this._tgt, media_content_id: link.url, media_content_type: "VIDEO" }).then(() => {
      const r = this.rec().filter((x) => x.url !== link.url); r.unshift({ url: link.url, kind: link.kind, label, t: Date.now() }); localStorage.setItem(this.key, JSON.stringify(r.slice(0, 20)));
      this._txt = ""; this.flash(`Envoyé sur ${fname(this._hass, this._tgt)}`);
    });
  }
  onAction(a, v) {
    if (a === "fold") { this._open = !this._open; return this.refresh(); }
    if (a === "send") { const inp = this.shadowRoot.querySelector("input"); inp?.blur(); const l = parseLink(this._txt); if (!l) return this.flash("Lien non reconnu", true); return this.send(l, l.kind === "Twitch" ? l.url.split("/").filter(Boolean).pop() : l.url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40)); }
    if (a === "again") { const x = this.rec()[Number(v)]; if (x) this.send(x, x.label); }
  }
}

/* ===================================================================
 * 7. creators-card — favoris YouTube / Twitch
 * =================================================================== */
class CreatorsCard extends MCBase {
  get tick() { return 60000; }
  static getConfigElement() { return document.createElement(mkEditor("creators-card-editor", [S.title, S.icon, S.bool("auto_youtube", "Trouver seul les capteurs YouTube (video_id + published_at)"), S.bool("auto_twitch", "Trouver seul les chaînes Twitch suivies"), S.obj("creators", "Créateurs en plus", "- entity: sensor.xxx / name: Nemellia / kind: twitch|youtube / channel: login"), S.obj("exclude", "Capteurs à ignorer (liste)"), S.mp("target", "Écran pour ▶"), S.txt("target_label", "Libellé du bouton (ex. TV)"), S.num("new_hours", "« Nouvelle vidéo » si publiée depuis moins de (heures)", 1, 168)])); }
  static getStubConfig() { return { title: "Créateurs", auto_youtube: true, auto_twitch: true }; }
  list() {
    const h = this._hass, c = this._cfg, ex = asList(c.exclude), out = asList(c.creators).map(ent), seen = new Set(out.map((e) => e.entity));
    Object.values(h.states).forEach((s) => {
      const id = s.entity_id, a = s.attributes; if (!id.startsWith("sensor.") || seen.has(id) || ex.includes(id)) return;
      if (c.auto_youtube && a.video_id && a.published_at) out.push({ entity: id, kind: "youtube" });
      else if (c.auto_twitch && asList(a.options).includes("streaming") && "following" in a) out.push({ entity: id, kind: "twitch" });
    });
    return out;
  }
  label(cr) {
    if (cr.name) return cr.name; const s = this._hass.states[cr.entity]; let n = s?.attributes?.friendly_name || cr.entity;
    n = n.replace(/ (Derni[eè]re mise en ligne|Latest (video|short|upload|stream)|Dernier short|Derni[eè]re vid[eé]o)$/i, ""); const obj = cr.entity.split(".")[1]; if (n.startsWith(obj + " ")) n = n.slice(obj.length + 1); return n;
  }
  info(cr) {
    const s = this._hass.states[cr.entity]; if (!s || isUnav(s)) return null; const a = s.attributes;
    const kind = cr.kind || (asList(a.options).includes("streaming") ? "twitch" : "youtube");
    const pub = new Date(a.published_at || a.started_at || s.last_changed);
    const live = kind === "twitch" ? s.state === "streaming" : (String(s.state).includes("🔴") || a.live === true) && Date.now() - pub < 12 * 3600e3;
    const chan = cr.channel || a.channel || a.user_login || cr.entity.split(".")[1];
    const url = a.url || a.video_url || (kind === "youtube" ? (a.video_id ? `https://www.youtube.com/watch?v=${a.video_id}` : "") : `https://www.twitch.tv/${chan}`);
    const title = kind === "twitch" ? a.title : s.state;
    return { s, live, kind, url, pub, title: title ? String(title).replace(/^🔴\s*/, "") : "", game: a.game, img: safeImg(a.entity_picture || a.channel_picture) };
  }
  html() {
    const c = this._cfg, list = this.list();
    let out = this.title("Créateurs", "⭐");
    if (!list.length) return out + `<div class="empty">Aucune source : active la recherche YouTube/Twitch ou ajoute des capteurs dans l'éditeur.</div>`;
    const lim = (c.new_hours || 24) * 3600e3, live = [], fresh = [], rest = [], miss = [];
    // Une seule ligne par chaîne : l'intégration YouTube crée « Dernière mise en ligne », « Latest video » et « Latest short » ; on garde la plus récente.
    const best = new Map(), missSet = new Set();
    list.forEach((cr) => { const i = this.info(cr), key = (cr.kind || "") + "|" + this.label(cr).toLowerCase(); if (!i) return missSet.add(this.label(cr)); const o = best.get(key); if (!o || (i.live && !o[1].live) || (i.live === o[1].live && i.pub > o[1].pub)) best.set(key, [cr, i]); });
    const vids = new Set(); best.forEach(([cr, i]) => { const v = i.s.attributes.video_id; if (v && vids.has(v)) return; if (v) vids.add(v); missSet.delete(this.label(cr)); (i.live ? live : i.kind === "youtube" && Date.now() - i.pub < lim ? fresh : rest).push([cr, i]); });
    miss.push(...missSet);
    fresh.sort((a, b) => b[1].pub - a[1].pub); rest.sort((a, b) => b[1].pub - a[1].pub);
    const row = ([cr, i]) => `<div class="row"><div class="row grow click" data-a="more" data-v="${esc(cr.entity)}"><div class="art c-${i.live ? "red" : i.kind === "twitch" ? "violet" : "grey"}">${i.img ? `<img src="${esc(i.img)}" alt="" loading="lazy">` : i.live ? "🔴" : i.kind === "twitch" ? "🟣" : "▶️"}</div><div class="grow"><div class="t1">${i.live ? "🔴 " : ""}${esc(this.label(cr))}</div><div class="t2">${esc([i.live && i.kind === "twitch" ? i.game || "En direct" : "", i.title, i.live ? `depuis ${since(i.pub)}` : i.kind === "youtube" ? `il y a ${since(i.pub)}` : "hors ligne"].filter(Boolean).join(" · "))}</div></div></div>${i.url && c.target ? `<button class="btn" data-a="play" data-v="${esc(i.url)}">▶ ${esc(c.target_label || "TV")}</button>` : ""}</div>`;
    if (live.length) out += `<div class="sec">En direct</div>` + live.map(row).join("");
    if (fresh.length) out += `<div class="sec">Nouvelles vidéos (${c.new_hours || 24} h)</div>` + fresh.map(row).join("");
    if (!live.length && !fresh.length) out += `<div class="empty">Personne en direct, rien de nouveau.</div>`;
    if (rest.length) { out += `<div class="fold ${this._open ? "open" : ""}" data-a="fold"><span>Les autres (${rest.length})</span><span class="chev">›</span></div>`; if (this._open) out += rest.map(row).join(""); }
    if (miss.length) out += `<div class="row"><div class="art hatch" style="width:28px;height:28px"></div><div class="t2 grow">Source indisponible : ${esc(miss.join(", "))}</div></div>`;
    return out + this.msgHtml();
  }
  onAction(a, v) {
    if (a === "more") return this.more(v);
    if (a === "fold") { this._open = !this._open; return this.refresh(); }
    if (a === "play") this.call("media_extractor", "play_media", { entity_id: this._cfg.target, media_content_id: v, media_content_type: "VIDEO" }).then(() => this.flash("Lancé"));
  }
}

/* ===================================================================
 * 8. ma-status-card — statut de Music Assistant
 * =================================================================== */
class MaStatusCard extends MCBase {
  static getConfigElement() { return document.createElement(mkEditor("ma-status-card-editor", [S.title, S.e("running_entity", "En cours d'exécution (binary_sensor)", "binary_sensor"), S.e("update_entity", "Mise à jour (update)", "update"), S.e("cpu_entity", "Processeur (%)", "sensor"), S.e("memory_entity", "Mémoire (%)", "sensor"), S.obj("extra_entities", "Autres lignes", "- entity: binary_sensor.xxx / name: Pont Sendspin"), S.txt("url", "Lien « Ouvrir Music Assistant »"), S.bool("show_players", "Compter les lecteurs Music Assistant")])); }
  static getStubConfig() { return { title: "Music Assistant", show_players: true }; }
  html() {
    const h = this._hass, c = this._cfg;
    const run = c.running_entity && h.states[c.running_entity], up = c.update_entity && h.states[c.update_entity];
    const ok = run ? run.state === "on" : true;
    let out = `<div class="ct">${ok ? "🟢" : "🔴"} ${esc(c.title ?? "Music Assistant")}</div>`;
    const pills = [];
    if (run) pills.push([ok ? "En marche" : isUnav(run) ? "Inconnu" : "Arrêté", ok ? "green" : "red"]);
    if (up && !isUnav(up)) { const iv = up.attributes.installed_version, lv = up.attributes.latest_version; pills.push([up.state === "on" ? `${iv} → ${lv} disponible` : `${iv} · à jour`, up.state === "on" ? "amber" : "blue"]); if (/b\d|beta/i.test(iv || "")) pills.push(["Bêta", "grey"]); }
    if (pills.length) out += `<div class="row" style="flex-wrap:wrap;gap:6px">${pills.map((p) => `<span class="pill c-${p[1]}">${esc(p[0])}</span>`).join("")}</div>`;
    const tiles = [];
    let unav = [];
    if (c.show_players !== false) {
      const ma = Object.values(h.states).filter((s) => s.entity_id.startsWith("media_player.") && s.attributes.mass_player_type);
      const ready = ma.filter((s) => !isUnav(s)); unav = ma.filter((s) => isUnav(s));
      tiles.push([ready.length, `lecteur${ready.length > 1 ? "s" : ""} prêt${ready.length > 1 ? "s" : ""}`]);
    }
    const num = (id) => { const s = id && h.states[id]; return s && !isUnav(s) ? `${Number(s.state).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %` : "—"; };
    if (c.cpu_entity) tiles.push([num(c.cpu_entity), "processeur"]);
    if (c.memory_entity) tiles.push([num(c.memory_entity), "mémoire"]);
    if (tiles.length) out += `<div class="g3">${tiles.map((t) => `<div class="tile"><b>${esc(t[0])}</b><span>${esc(t[1])}</span></div>`).join("")}</div>`;
    asList(c.extra_entities).map(ent).forEach((e) => {
      const s = h.states[e.entity]; if (!s) return;
      const v = isUnav(s) ? "indisponible" : h.formatEntityState ? h.formatEntityState(s) : s.state;
      out += `<div class="row click" data-a="more" data-v="${esc(e.entity)}"><div class="art ${isUnav(s) ? "hatch" : s.state === "off" ? "c-red" : "c-green"}" style="width:12px;height:12px;border-radius:6px"></div><span class="t2 grow">${esc(fname(h, e.entity, e.name))} : ${esc(v)}</span></div>`;
    });
    if (unav.length) {
      out += `<div class="fold ${this._open ? "open" : ""}" data-a="fold"><span>Lecteurs indisponibles (${unav.length})</span><span class="chev">›</span></div>`;
      if (this._open) out += `<div class="t2">${unav.map((s) => esc(s.attributes.friendly_name || s.entity_id)).join(" · ")}</div>`;
    }
    out += `<div class="g2"><button class="btn" data-a="refresh">↻ Actualiser</button>${c.url ? `<button class="btn" data-a="open">Ouvrir Music Assistant</button>` : ""}</div>`;
    return out + this.msgHtml();
  }
  onAction(a, v) {
    const c = this._cfg;
    if (a === "more") return this.more(v);
    if (a === "fold") { this._open = !this._open; return this.refresh(); }
    if (a === "open") return navigate(c.url);
    if (a === "refresh") { const ids = [c.running_entity, c.update_entity, c.cpu_entity, c.memory_entity, ...asList(c.extra_entities).map((e) => ent(e).entity)].filter(Boolean); if (ids.length) this.call("homeassistant", "update_entity", { entity_id: ids }).then(() => this.flash("Actualisé")); }
  }
}

/* ---------- enregistrement ---------- */
const CARDS = [
  ["media-now-card", MediaNowCard, "Média · En cours", "Ce qui joue partout, sans doublons, avec minuterie et alerte."],
  ["media-transfer-card", MediaTransferCard, "Média · Envoyer la musique", "Déplacer la file Music Assistant ou ajouter un lecteur au groupe."],
  ["media-zone-card", MediaZoneCard, "Média · Pièce", "Les appareils d'une pièce, avec minuterie sommeil optionnelle."],
  ["media-volume-card", MediaVolumeCard, "Média · Mixeur", "Tous les volumes, raccourcis et bouton Rétablir."],
  ["av-receiver-card", AvReceiverCard, "Média · Ampli", "Ampli home cinéma : volume, sources, son, scènes, options, historique."],
  ["stream-launcher-card", StreamLauncherCard, "Média · Diffuser", "Coller un lien YouTube/Twitch et l'envoyer sur un écran."],
  ["creators-card", CreatorsCard, "Média · Créateurs", "Favoris YouTube et Twitch en direct ou avec une nouvelle vidéo."],
  ["ma-status-card", MaStatusCard, "Média · Statut Music Assistant", "État, version, ressources et lecteurs de Music Assistant."],
];
window.customCards = window.customCards || [];
CARDS.forEach(([tag, cls, name, description]) => {
  if (!customElements.get(tag)) customElements.define(tag, cls);
  if (!window.customCards.find((c) => c.type === tag)) window.customCards.push({ type: tag, name, description, preview: false, documentationURL: "https://github.com/lunita38/media-center-cards" });
});
console.info(`%c MEDIA-CENTER-CARDS %c ${MCC_VERSION} `, "background:hsl(265 60% 55%);color:#fff;font-weight:700", "background:#546e7a;color:#fff");
