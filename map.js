// v40 token-search 1774092273
function tokenMatch(text, query) {
    if (!query) return true;
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const t = (text || '').toLowerCase();
    return tokens.every(tok => t.includes(tok));
}
import enemyPositions     from './datas/enemyPositions.json'     with {type: "json"};
import enemyPositionsTool from './datas/enemyPositionsTool.json' with {type: "json"};
import mapParams          from './datas/map_params.json'          with {type: "json"};
import landmarkData       from './datas/landmarks.json'           with {type: "json"};
import connectionData     from './datas/connections.json'         with {type: "json"};
import stageIdToNo        from './datas/stageIdToNo.json'         with {type: "json"};
import npcShopsData       from './datas/npcShops.json'            with {type: "json"};

// ── Enemy data ────────────────────────────────────────────────────────────────
let _enemyNames  = {};
let _itemNames   = {};
let _stageNames  = {};       // stageNo → {en, jp}
let _ndpById     = {};       // ndpId → {name, type}   (named_param_ndp.json)
let _dropsByDtid = {};
let _spawnByKey     = {};       // 'sno:groupId'        → entries
let _spawnByPos     = {};       // 'sno:groupId:posIdx' → entries
let _enemyDataReady = false;

// ── Language ──────────────────────────────────────────────────────────────────
let _lang = localStorage.getItem('ddon-lang') || 'en';

// ── Spawn filter ──────────────────────────────────────────────────────────────
let _spawnFilter = {
    time:     localStorage.getItem('ddon-filter-time')     || 'all',
    boss:     localStorage.getItem('ddon-filter-boss')     === '1',
    bloodOrb: localStorage.getItem('ddon-filter-bloodorb') === '1',
    highOrb:  localStorage.getItem('ddon-filter-highorb')  === '1',
};
let _enemySearchText = '';

// Auf der Karte ausgeblendete Gegner (nur Anzeige): Hydra-Kopf-Einheiten
const MAP_HIDDEN_ENEMIES = new Set(['0x020607']);
let _hiddenPos = new Set();   // "stageNo:groupId:posIdx" der ausgeblendeten Gegner

// ── Channels ──────────────────────────────────────────────────────────────────
const CHANNELS = {
    normal:   { label: 'Normal',    file: 'EnemySpawn.json',        gather: 'GatheringItem.json',        shop: 'ShopItems_normal.json' },
    custom:   { label: 'Custom',    file: 'EnemySpawnCustom.json',  gather: 'GatheringItemCustom.json',  shop: 'ShopItems_custom.json' },
    bossrush: { label: 'Boss Rush', file: 'EnemySpawnBR.json',      gather: 'GatheringItemBR.json',      shop: 'ShopItems_bossrush.json' },
};
let _activeChannel = localStorage.getItem('ddon-channel') || 'normal';
if (!CHANNELS[_activeChannel]) _activeChannel = 'normal'; // Collab-Channel gibt es nicht mehr

// StageId → StageNo mapping from stageIdToNo.json (561 entries, authoritative)
// Merged with map_params.stage_ids as additional fallback
const _sidToSno = (() => {
    const m = {};
    // Primary: complete StageList mapping
    for (const [sid, sno] of Object.entries(stageIdToNo))
        m[parseInt(sid)] = sno;
    // Secondary: map_params.stage_ids (may have additional entries)
    for (const info of Object.values(mapParams)) {
        const ids = info.stage_ids;
        if (!ids) continue;
        for (const [stid, sid] of Object.entries(ids))
            if (!(sid in m)) m[sid] = parseInt(stid.slice(2), 10);
    }
    return m;
})();

// Reverse: stageNo → stageId (for gathering lookup)
const _snoToSid = (() => {
    const m = {};
    for (const [sid, sno] of Object.entries(_sidToSno)) m[sno] = parseInt(sid);
    return m;
})();

// gatheringSpots.json — world positions for all gathering nodes
// Format: stageNo → [{GroupNo, PosId, GatheringType, Position:{x,y,z}}, ...]
let _gatherSpots = {};
let _gatherChannelData = {};
let _shopItems         = {};   // ShopId → [ItemId, ...]

async function _loadShopFile(fileName) {
    try {
        const r = await fetch('./datas/' + fileName);
        if (r.ok) _shopItems = await r.json();
        else _shopItems = {};
    } catch(e) { _shopItems = {}; }
}

async function _loadChannelFile(fileName) {
    const r = await fetch('./datas/' + fileName);
    if (!r.ok) throw new Error('Failed: ' + fileName);
    const data = await r.json();
    const schema = data.schemas.enemies;
    const idx    = Object.fromEntries(schema.map((k,i) => [k,i]));
    _dropsByDtid = {};
    _spawnByKey  = {};
    _spawnByPos  = {};
    _hiddenPos   = new Set();
    data.dropsTables.forEach(dt => {
        _dropsByDtid[dt.id] = dt.items.map(it => [it[0], it[1], Math.round(it[5]*100*10)/10]);
    });
    data.enemies.forEach(e => {
        const sno = _sidToSno[e[idx.StageId]];
        if (sno === undefined || sno === null) return;
        const groupId  = e[idx.GroupId];
        const posIdx   = e[idx.PositionIndex];
        const entry = {
            eid:      e[idx.EnemyId],
            ndpId:    e[idx.NamedEnemyParamsId] ?? 0,
            lv:       e[idx.Lv],
            dtid:     e[idx.DropsTableId],
            boss:     e[idx.IsAreaBoss],
            spawn:    e[idx.SpawnTime],
            exp:      e[idx.Experience]      ?? 0,
            pp:       e[idx.PPDrop]          ?? 0,
            bloodOrb: e[idx.IsBloodOrbEnemy] ?? false,
            highOrb:  e[idx.IsHighOrbEnemy]  ?? false,
            bloodAmt: e[idx.BloodOrbs]       ?? 0,
            highAmt:  e[idx.HighOrbs]        ?? 0,
        };
        // Ausgeblendete Gegner (MAP_HIDDEN_ENEMIES): Platz merken, nicht in die Listen
        if (MAP_HIDDEN_ENEMIES.has(String(entry.eid).toLowerCase())) {
            _hiddenPos.add(`${sno}:${groupId}:${posIdx}`);
            return;
        }
        // Group-level lookup via mapped stageNo
        const gkey = `${sno}:${groupId}`;
        if (!_spawnByKey[gkey]) _spawnByKey[gkey] = [];
        _spawnByKey[gkey].push(entry);
        // Per-position lookup via mapped stageNo
        const pkey = `${sno}:${groupId}:${posIdx}`;
        if (!_spawnByPos[pkey]) _spawnByPos[pkey] = [];
        _spawnByPos[pkey].push(entry);
    });
}

async function _loadGatherFile(fileName) {
    try {
        const r = await fetch('./datas/' + fileName);
        if (r.ok) _gatherChannelData = await r.json();
        else _gatherChannelData = {};
    } catch(e) { _gatherChannelData = {}; }
}

async function switchChannel(channelId) {
    if (!CHANNELS[channelId]) return;
    _activeChannel = channelId;
    localStorage.setItem('ddon-channel', channelId);
    _updateChannelUI();
    try {
        await _loadChannelFile(CHANNELS[channelId].file);
        await _loadGatherFile(CHANNELS[channelId].gather);
        await _loadShopFile(CHANNELS[channelId].shop);
    } catch(e) { console.warn('Channel load error:', e); return; }
    _invalidateSearchIndex();
    if (_loadedMapName && mapParams[_loadedMapName]) {
        loadEnemySpawns(mapParams[_loadedMapName], _loadedStid);
        loadGathering(mapParams[_loadedMapName], _loadedStid);
    }
}

function _updateChannelUI() {
    document.querySelectorAll('.channel-btn').forEach(btn =>
        btn.classList.toggle('active', btn.dataset.channel === _activeChannel));
}

(async function loadEnemyData() {
    try {
        const r = await fetch('./datas/enemy-names.json');
        if (r.ok) {
            const raw = await r.json();
            _enemyNames = Array.isArray(raw)
                ? Object.fromEntries(raw.filter(e=>e.id).map(e=>[e.id,{en:e.en||e.id,jp:e.jp||e.en||e.id}]))
                : raw;
        }
    } catch(e) {}
    try {
        const r = await fetch('./datas/item_names.json');
        if (r.ok) {
            const raw = await r.json();
            const arr = Array.isArray(raw) ? raw : (raw.item || []);
            arr.forEach(it => { _itemNames[it.id] = {en:it['new']||it.en||'', jp:it['old']||it.jp||''}; });
        }
    } catch(e) {}
    try {
        const r = await fetch('./datas/stage-names.json');
        if (r.ok) _stageNames = await r.json();
    } catch(e) {}
    try {
        const r = await fetch('./datas/gatheringSpots.json');
        if (r.ok) _gatherSpots = await r.json();
    } catch(e) {}
    try {
        // named_param_ndp.json — enemy name modifiers
        const r = await fetch('./datas/named_param_ndp.json');
        if (r.ok) {
            const raw = await r.json();
            const list = raw.namedParamList || [];
            list.forEach(p => {
                _ndpById[p.ID] = { name: p.Name || '', nameJP: p.NameJP || p.Name || '', type: p.TypeName || 'NAMED_TYPE_NONE' };
            });
        }
    } catch(e) {}
    try {
        await _loadChannelFile(CHANNELS[_activeChannel].file);
        await _loadGatherFile(CHANNELS[_activeChannel].gather);
        await _loadShopFile(CHANNELS[_activeChannel].shop);
    } catch(e) { console.warn('EnemySpawn load error:', e); }
    _enemyDataReady = true;
    _invalidateSearchIndex();
    if (_loadedMapName && mapParams[_loadedMapName]) {
        loadEnemySpawns(mapParams[_loadedMapName], _loadedStid);
        loadGathering(mapParams[_loadedMapName], _loadedStid);
    }
    // Re-render search if in enemy/gathering mode
    if (_searchMode !== 'map' && _searchQuery.length >= 2)
        _renderSearchResults(_searchQuery);
})();

function getEnemyName(emId, lang) {
    const l = lang ?? _lang;
    if (!emId) return '?';
    let key = emId.startsWith('em') ? '0x' + emId.slice(2) : emId;
    key = key.toLowerCase();
    const n = _enemyNames[key];
    if (n) return (l === 'jp' ? n.jp : n.en) || n.en || emId;
    return emId;
}

// Apply NamedEnemyParams modifier to produce final display name.
// REPLACE → NDP name replaces base name entirely
// PREFIX  → "NDP name base name"
// SUFFIX  → "base name NDP name"
// NONE / empty name → base name unchanged
function resolveDisplayName(eid, ndpId, lang) {
    const l    = lang ?? _lang;
    const base = getEnemyName(eid, l);
    if (!ndpId) return base;
    const ndp  = _ndpById[ndpId];
    if (!ndp || !ndp.name) return base;
    const ndpName = (l === 'jp' && ndp.nameJP) ? ndp.nameJP : ndp.name;
    switch (ndp.type) {
        case 'NAMED_TYPE_REPLACE': return ndpName;
        case 'NAMED_TYPE_PREFIX':  return `${ndpName} ${base}`;
        case 'NAMED_TYPE_SUFFIX':  return `${base} ${ndpName}`;
        default: return base;
    }
}

function getItemName(id, lang) {
    const l = lang ?? _lang;
    const it = _itemNames[id];
    if (!it) return `Item #${id}`;
    return (l === 'jp' ? it.jp : it.en) || it.en || `Item #${id}`;
}

// Per-position exact lookup for correct name per spawn dot
function getSpawnEntry(stageNo, groupId, posIdx) {
    if (stageNo === null || stageNo === undefined) return null;
    const exact = _spawnByPos[`${stageNo}:${groupId}:${posIdx}`];
    return exact?.[0] ?? null;
}

// Group-level info — exact stageNo match only, null if no data
function getSpawnInfo(stageNo, groupId) {
    if (stageNo === null || stageNo === undefined) return null;
    const entries = _spawnByKey[`${stageNo}:${groupId}`];
    if (!entries?.length) return null;
    const lvs = [...new Set(entries.map(e=>e.lv))].sort((a,b)=>a-b);
    return {
        lvs,
        dtid:     entries[0].dtid,
        boss:     entries.some(e=>e.boss),
        spawn:    entries[0].spawn || '—',
        exp:      entries[0].exp      || 0,
        pp:       entries[0].pp       || 0,
        bloodOrb: entries.some(e=>e.bloodOrb),
        highOrb:  entries.some(e=>e.highOrb),
        bloodAmt: entries[0].bloodAmt || 0,
        highAmt:  entries[0].highAmt  || 0,
        eids:     [...new Set(entries.map(e=>e.eid))],
    };
}

function classifySpawnTime(s) {
    if (!s || s === '00:00,23:59') return 'all';
    const [a, b] = s.split(',');
    if (!a || !b) return 'all';
    const [sh,sm] = a.split(':').map(Number), [eh,em] = b.split(':').map(Number);
    const sv = sh*60+sm, ev = eh*60+em;
    if (sv === 0 && ev >= 23*60+59) return 'all';
    if (sv > ev) return 'night';
    if (sv >= 360 && ev <= 1200) return 'day';
    return 'night';
}

function groupMatchesFilter(groupId, stageNo) {
    if (_spawnFilter.time === 'all' && !_spawnFilter.boss && !_spawnFilter.bloodOrb && !_spawnFilter.highOrb) return true;
    const si = getSpawnInfo(stageNo, groupId);
    if (!si) return false;
    if (_spawnFilter.boss     && !si.boss)     return false;
    if (_spawnFilter.bloodOrb && !si.bloodOrb) return false;
    if (_spawnFilter.highOrb  && !si.highOrb)  return false;
    if (_spawnFilter.time !== 'all') {
        const tc = classifySpawnTime(si.spawn);
        if (tc !== 'all' && tc !== _spawnFilter.time) return false;
    }
    return true;
}

function _groupPassesAllFilters(groupId) {
    const g   = _groupStore.get(groupId);
    const sno = g?.stageNo ?? (_loadedStid ? parseInt(_loadedStid.slice(2),10) : null);
    if (!groupMatchesFilter(groupId, sno)) return false;
    if (_enemySearchText) {
        if (!g) return false;
        return g.items.some(it => {
            const entry = getSpawnEntry(sno, groupId, it.idx);
            const fallback = entry ?? _spawnByKey[`${sno}:${groupId}`]?.[0];
            const name = fallback
                ? resolveDisplayName(fallback.eid, fallback.ndpId, _lang).toLowerCase()
                : getEnemyName(it.spawn.EmName, _lang).toLowerCase();
            return tokenMatch(name, _enemySearchText) || tokenMatch((it.spawn.EmName||''), _enemySearchText);
        });
    }
    return true;
}



// ── Leaflet map setup ──────────────────────────────────────────────────────────
const leafletMap = L.map('map', {
    crs: L.CRS.Simple,
    maxZoom: 6,
    minZoom: -3,
    zoomSnap: 0.5,
});

function xy(x, y) { return L.latLng(y, x); }

// ── Smooth camera (2026-12-25) ─────────────────────────────────────────────────
// The view glides (pans and zooms) to a target instead of jumping there.
// Visitors who ask their system for reduced motion keep the instant jump.
const _reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

function _glideTo(latlng, zoom) {
    if (_reduceMotion) { leafletMap.setView(latlng, zoom); return; }
    leafletMap.flyTo(latlng, zoom, { duration: 0.9, easeLinearity: 0.3 });
}

function _glideToBounds(bounds) {
    if (_reduceMotion) { leafletMap.fitBounds(bounds); return; }
    leafletMap.flyToBounds(bounds, { duration: 0.7, easeLinearity: 0.3 });
}

// Zoom in on a point first, then run `go` (used when a door marker leads to another map).
function _zoomThenGo(latlng, go) {
    if (_reduceMotion) { go(); return; }
    let done = false;
    const run = () => { if (done) return; done = true; go(); };
    const zoom = Math.min(leafletMap.getMaxZoom(), leafletMap.getZoom() + 1.5);
    leafletMap.once('moveend', run);
    leafletMap.flyTo(latlng, zoom, { duration: 0.45, easeLinearity: 0.3 });
    setTimeout(run, 800);   // safety net: never get stuck if the flight is interrupted
}

// A freshly loaded map image fades in instead of popping in.
function _fadeIn(overlay) {
    if (_reduceMotion || !overlay) return;
    const img = overlay.getElement();
    if (!img) return;
    overlay.setOpacity(0);
    img.style.transition = 'opacity 0.35s ease';
    let shown = false;
    const show = () => {
        if (shown) return;
        shown = true;
        overlay.setOpacity(1);
        setTimeout(() => { img.style.transition = ''; }, 400);
    };
    overlay.once('load', show);
    overlay.once('error', show);
    setTimeout(show, 1500);   // safety net: the map must never stay invisible
}

// ── Reset-view control (appears below zoom +/−) ────────────────────────────────
L.Control.ResetView = L.Control.extend({
    options: { position: 'topleft' },
    onAdd() {
        const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
        const btn = L.DomUtil.create('a', 'leaflet-control-reset-view', container);
        btn.innerHTML = '&#8962;';  // ⌂ home symbol
        btn.title = 'Reset view';
        btn.href = '#';
        btn.setAttribute('role', 'button');
        btn.setAttribute('aria-label', 'Reset view');
        L.DomEvent.on(btn, 'click', (e) => { L.DomEvent.preventDefault(e); resetView(); });
        return container;
    },
});
new L.Control.ResetView().addTo(leafletMap);


// ── World → pixel conversion ───────────────────────────────────────────────────
// Formula from GMP data + engine scale constant (derived from PS4 disassembly):
//   pixelX = worldX * scale   + center_x
//   pixelY = (imgHeight - center_y) - worldZ * scale_z
// scale_z may differ from scale when empirically calibrated (see map_params.json).
//
// For pd (parts-dungeon) maps, pd_pieces stores per-piece pixel boundaries so
// each piece can have its own scale (piecewise-linear mapping).
function worldToPixel(worldX, worldZ, info) {
    let png_y;
    if (info.pd_pieces?.length) {
        // Piecewise-linear. Image stacked deepest-first: top=deepest, bottom=entrance.
        // Each piece slot: entrance at pixel_y_entrance (bottom), deepest at pixel_y_start (top).
        const pieces = info.pd_pieces;
        let piece = pieces[0]; // default: shallowest (entrance)
        for (const p of pieces) {
            // Use full_size (original Z range) for lookup so there are no Z gaps.
            const rangeSize = p.full_size ?? p.size;
            if (worldZ >= p.connect_z + rangeSize && worldZ <= p.connect_z) {
                piece = p;
                break;
            }
        }
        const localZ  = worldZ - piece.connect_z;                          // ≤ 0
        const fsz    = Math.abs(piece.full_size ?? piece.size);
        // Trimmed scale: maps the full Z range of the piece linearly to the visible
        // pixel slot [pixel_y_start, pixel_y_entrance].  Consistent with the inverse
        // mapping in the mousemove handler.  Avoids clamping enemies that fall in the
        // transparent trimmed region of a piece's source image.
        const pscale = fsz > 0 ? (piece.pixel_height / fsz) : (info.scale);
        png_y = piece.pixel_y_entrance + localZ * pscale;
        png_y = Math.max(piece.pixel_y_start, Math.min(piece.pixel_y_entrance, png_y));
    } else {
        const scaleZ = info.scale_z ?? info.scale;
        png_y = (info.img_height - info.center_y) - worldZ * scaleZ;
        // above is lat; convert to png_y
        png_y = info.img_height - png_y;
    }
    const py = info.img_height - png_y;   // lat (Leaflet y from bottom)
    const px = worldX * info.scale + info.center_x;
    return xy(px, py);
}

// ── Layer groups ───────────────────────────────────────────────────────────────
let imageOverlay    = null;
let enemyLayer      = L.layerGroup().addTo(leafletMap);  // group chip labels
let gatheringLayer  = L.layerGroup().addTo(leafletMap);  // gathering nodes
let landmarkLayer   = L.layerGroup().addTo(leafletMap);
let connectionLayer = L.layerGroup().addTo(leafletMap);
let gridLayer       = L.layerGroup();
let territoryLayer  = L.layerGroup();
let pdBoundaryLayer = L.layerGroup().addTo(leafletMap);
let spawnRadiiLayer   = L.layerGroup().addTo(leafletMap);
let _spreadOverlay    = L.layerGroup().addTo(leafletMap);
let npcLayer          = L.layerGroup().addTo(leafletMap);   // on by default
let areaLabelLayer    = L.layerGroup().addTo(leafletMap);   // on by default

// Canvas renderer — all spawn circleMarkers share one <canvas> element (huge perf win).
const spawnRenderer = L.canvas({ padding: 0.5 });

// ── Group expand/collapse state ───────────────────────────────────────────────
// One entry per group; detailsLayer is lazily created on first expand.
const _groupStore = new Map(); // groupId string → { groupId, color, territory, items, pts,
                               //   centroid, labelMarker, detailsLayer, isExpanded }
let _currentMapInfo  = null;   // stored at loadEnemySpawns time; used by lazy expand
let _currentFloorObbs = null;

function updateEnemyVisibility() {
    const checked = document.getElementById('layer-enemies').checked;
    if (checked) {
        leafletMap.addLayer(enemyLayer);
        leafletMap.addLayer(_spreadOverlay);
        for (const g of _groupStore.values())
            if (g.isExpanded && g.detailsLayer) g.detailsLayer.addTo(leafletMap);
    } else {
        leafletMap.removeLayer(enemyLayer);
        leafletMap.removeLayer(_spreadOverlay);
        for (const g of _groupStore.values())
            if (g.isExpanded && g.detailsLayer) leafletMap.removeLayer(g.detailsLayer);
    }
}

// ── Layer preference persistence ───────────────────────────────────────────────
// ── Layer state — URL hash + localStorage ─────────────────────────────────────
// Hash format extension: …@zoom/y/x!elcgt
//   Each letter present = that layer is ON: e=enemies l=landmarks c=connections
//   g=grid t=territory.  Absent = OFF.
// URL state takes priority over localStorage (enables sharing exact views).

const LAYER_PREFS_KEY = 'ddon-maps-layers';

// Returns the !-suffix string: layer flags + optional ;groupId,groupId,...
// Format: !elcgt;0,3,80
function getLayersHash() {
    let s = '';
    if (document.getElementById('layer-enemies').checked)     s += 'e';
    if (document.getElementById('layer-landmarks').checked)   s += 'l';
    if (document.getElementById('layer-connections').checked) s += 'c';
    if (document.getElementById('layer-grid').checked)        s += 'g';
    if (document.getElementById('layer-territory').checked)   s += 't';
    const openIds = [..._groupStore.values()]
        .filter(g => g.isExpanded)
        .map(g => g.groupId)
        .sort((a, b) => parseInt(a) - parseInt(b));
    if (openIds.length) s += ';' + openIds.join(',');
    return s;
}

// Update only the layer portion of the current hash without triggering hashchange.
function updateLayersInHash() {
    const { name, stid } = parseHash();
    const mapName = name || _loadedMapName;
    if (!mapName) return;
    const z = leafletMap.getZoom().toFixed(2);
    const c = leafletMap.getCenter();
    const frag = (stid ? `${mapName}:${stid}` : mapName)
               + `@${z}/${c.lat.toFixed(1)}/${c.lng.toFixed(1)}`
               + `!${getLayersHash()}`;
    history.replaceState(null, '', '#' + frag);
}

function saveLayerPrefs() {
    const prefs = {
        enemies:     document.getElementById('layer-enemies').checked,
        gathering:   document.getElementById('layer-gathering')?.checked ?? true,
        npcs:        document.getElementById('layer-npcs')?.checked ?? true,
        arealabels:  document.getElementById('layer-arealabels')?.checked ?? true,
        landmarks:   document.getElementById('layer-landmarks').checked,
        connections: document.getElementById('layer-connections').checked,
        grid:        document.getElementById('layer-grid').checked,
        territory:   document.getElementById('layer-territory').checked,
    };
    try { localStorage.setItem(LAYER_PREFS_KEY, JSON.stringify(prefs)); } catch (_) {}
    updateLayersInHash();
}

function loadLayerPrefs() {
    try {
        const raw = localStorage.getItem(LAYER_PREFS_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
}

// Apply layer state from URL hash (if present) or localStorage, then fall back to defaults.
// Must run after layers are declared but before first loadMap.
(function applyLayerPrefs() {
    const { layers: urlLayers } = parseHash();
    const stored = loadLayerPrefs();
    // URL hash wins over localStorage; localStorage wins over hardcoded defaults.
    const prefs = urlLayers ?? stored ?? {};
    const isOn = (key, defaultOn) => key in prefs ? prefs[key] : defaultOn;

    document.getElementById('layer-enemies').checked     = isOn('enemies',     true);
    const gatherEl = document.getElementById('layer-gathering');
    if (gatherEl) gatherEl.checked = isOn('gathering', true);
    const npcsEl = document.getElementById('layer-npcs');
    if (npcsEl) npcsEl.checked = isOn('npcs', true);
    const areaEl = document.getElementById('layer-arealabels');
    if (areaEl) areaEl.checked = isOn('arealabels', true);
    document.getElementById('layer-landmarks').checked   = isOn('landmarks',   true);
    document.getElementById('layer-connections').checked = isOn('connections', true);
    document.getElementById('layer-grid').checked        = isOn('grid',        false);
    document.getElementById('layer-territory').checked   = isOn('territory',   false);

    if (!document.getElementById('layer-landmarks').checked)
        leafletMap.removeLayer(landmarkLayer);
    if (!document.getElementById('layer-connections').checked)
        leafletMap.removeLayer(connectionLayer);
    if (document.getElementById('layer-grid').checked)
        leafletMap.addLayer(gridLayer);
    if (document.getElementById('layer-territory').checked)
        leafletMap.addLayer(territoryLayer);
    if (!document.getElementById('layer-enemies').checked)
        updateEnemyVisibility();
})();

// ── Layer toggles ──────────────────────────────────────────────────────────────
document.getElementById('layer-enemies').addEventListener('change', () => {
    updateEnemyVisibility(); saveLayerPrefs();
});
document.getElementById('layer-landmarks').addEventListener('change', e => {
    e.target.checked ? leafletMap.addLayer(landmarkLayer) : leafletMap.removeLayer(landmarkLayer);
    saveLayerPrefs();
});
document.getElementById('layer-connections').addEventListener('change', e => {
    e.target.checked ? leafletMap.addLayer(connectionLayer) : leafletMap.removeLayer(connectionLayer);
    saveLayerPrefs();
});
document.getElementById('layer-grid').addEventListener('change', e => {
    e.target.checked ? leafletMap.addLayer(gridLayer) : leafletMap.removeLayer(gridLayer);
    saveLayerPrefs();
});
document.getElementById('layer-territory').addEventListener('change', e => {
    if (e.target.checked) {
        leafletMap.addLayer(territoryLayer);
        // Populate with any already-expanded groups
        for (const g of _groupStore.values())
            if (g.isExpanded && g.territoryRect) territoryLayer.addLayer(g.territoryRect);
    } else {
        territoryLayer.clearLayers();
        leafletMap.removeLayer(territoryLayer);
    }
    saveLayerPrefs();
});

document.getElementById('btn-expand-collapse').addEventListener('click', () => {
    const anyCollapsed = [..._groupStore.values()].some(g => !g.isExpanded);
    if (anyCollapsed) _expandAllGroups(); else _collapseAllGroups();
});

// ── Spawn filter apply ────────────────────────────────────────────────────────
function _applySpawnFilter() {
    for (const g of _groupStore.values()) {
        const show = _groupPassesAllFilters(g.groupId);
        if (show) {
            if (g.isExpanded && g.detailsLayer && !leafletMap.hasLayer(g.detailsLayer))
                g.detailsLayer.addTo(leafletMap);
            if (!enemyLayer.hasLayer(g.labelMarker)) enemyLayer.addLayer(g.labelMarker);
        } else {
            if (g.detailsLayer && leafletMap.hasLayer(g.detailsLayer))
                leafletMap.removeLayer(g.detailsLayer);
            if (enemyLayer.hasLayer(g.labelMarker)) enemyLayer.removeLayer(g.labelMarker);
        }
    }
    _cullChips();
}

function setSpawnFilter(key, value) {
    _spawnFilter[key] = value;
    localStorage.setItem('ddon-filter-'+key, value===true?'1':value===false?'0':value);
    _updateFilterUI();
    _applySpawnFilter();
}

function _updateFilterUI() {
    document.querySelectorAll('.filter-time-btn').forEach(btn => {
        const a = btn.dataset.time === _spawnFilter.time;
        btn.classList.toggle('active', a);
    });
    document.querySelectorAll('.filter-toggle-btn').forEach(btn => {
        const key = btn.dataset.filter;
        btn.classList.toggle('active-red', !!_spawnFilter[key]);
    });
}

// ── Viewport culling ──────────────────────────────────────────────────────────
let _cullTimer = null;
function _cullChips() {
    clearTimeout(_cullTimer);
    _cullTimer = setTimeout(() => {
        const bounds = leafletMap.getBounds().pad(0.6);
        for (const g of _groupStore.values()) {
            if (!_groupPassesAllFilters(g.groupId)) continue;
            const ll = g.labelMarker.getLatLng();
            const inView = bounds.contains(ll) || g.isExpanded;
            if (inView && !enemyLayer.hasLayer(g.labelMarker)) enemyLayer.addLayer(g.labelMarker);
            else if (!inView && enemyLayer.hasLayer(g.labelMarker)) enemyLayer.removeLayer(g.labelMarker);
        }
    }, 80);
}
leafletMap.on('moveend zoomend', _cullChips);

// ── Language toggle ────────────────────────────────────────────────────────────
function setLang(lang) {
    _lang = lang;
    localStorage.setItem('ddon-lang', lang);
    document.querySelectorAll('.lang-btn').forEach(btn =>
        btn.classList.toggle('active', btn.dataset.lang === lang));

    // Translate UI strings
    const UI = {
        en: {
            'tab-maps': 'Maps', 'tab-enemy': 'Enemy', 'tab-gathering': 'Gather', 'tab-drops': 'Drops',
            'lbl-enemy-spawns': 'Enemy Spawns', 'lbl-gathering': 'Gathering Nodes',
            'lbl-npcs': 'NPCs & Shops', 'lbl-arealabels': 'Area Names',
            'lbl-channel': 'Channel', 'lbl-spawntime': 'Spawn Time', 'lbl-type': 'Type',
            'lbl-enemysearch': 'Enemy Search',
            'btn-time-all': 'All', 'btn-time-day': '☀ Day', 'btn-time-night': '🌙 Night',
            'btn-boss': 'Boss', 'btn-bloodorb': 'Blood Orb', 'btn-highorb': 'High Orb',
            'btn-expand': 'Expand All', 'btn-collapse': 'Collapse All',
            'ch-normal': 'Normal', 'ch-collab': 'Collab', 'ch-custom': 'Custom', 'ch-bossrush': 'Boss Rush',
            'search-placeholder': 'Search enemy name...',
        },
        jp: {
            'tab-maps': 'マップ', 'tab-enemy': '敵', 'tab-gathering': '採集', 'tab-drops': 'ドロップ',
            'lbl-enemy-spawns': '敵スポーン', 'lbl-gathering': '採集ポイント',
            'lbl-npcs': 'NPC・ショップ', 'lbl-arealabels': 'エリア名',
            'lbl-channel': 'チャンネル', 'lbl-spawntime': 'スポーン時間', 'lbl-type': 'タイプ',
            'lbl-enemysearch': '敵検索',
            'btn-time-all': '全て', 'btn-time-day': '☀ 昼', 'btn-time-night': '🌙 夜',
            'btn-boss': 'ボス', 'btn-bloodorb': 'ブラッドオーブ', 'btn-highorb': 'ハイオーブ',
            'btn-expand': '全展開', 'btn-collapse': '全折りたたみ',
            'ch-normal': 'ノーマル', 'ch-collab': 'コラボ', 'ch-custom': 'カスタム', 'ch-bossrush': 'ボスラッシュ',
            'search-placeholder': '敵の名前を検索...',
        }
    };
    const t = UI[lang] || UI.en;
    Object.entries(t).forEach(([id, text]) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (el.tagName === 'INPUT') el.placeholder = text;
        else el.textContent = text;
    });

    // Rebuild expanded groups
    const exp = [..._groupStore.values()].filter(g=>g.isExpanded);
    for (const g of exp) { leafletMap.removeLayer(g.detailsLayer); g.detailsLayer=null; g.sgMarkers={}; }
    _sgMarkers = {};
    for (const g of exp) {
        buildGroupDetails(g);
        if (document.getElementById('layer-enemies').checked) g.detailsLayer.addTo(leafletMap);
    }
    reapplySpread();
    if (_loadedMapName) loadMap(_loadedMapName);
    buildSidebar(document.getElementById('map-search')?.value || '');
    _invalidateSearchIndex();
}

// ── Global cross-map search index ─────────────────────────────────────────────
let _enemyIndex   = null;
let _gatherIndex  = null;
let _dropIndex    = null;  // [{itemName, enemyName, mapName, stid, groupId, lv, cx, cy}]

// Build reverse: stageNo → [{mapName, stid}]
function _buildSnoToMap() {
    const m = {};
    for (const [mapName, info] of Object.entries(mapParams)) {
        if (!info.stages?.length) continue;
        for (const stid of info.stages) {
            const sno = parseInt(stid.slice(2), 10);
            if (!m[sno]) m[sno] = [];
            m[sno].push({ mapName, stid });
        }
    }
    return m;
}


function _mapHasImage(info) {
    if (!info) return false;
    if (info.img_exists) return true;
    return (info.layers || []).some(l => l.img_exists);
}

function _buildGlobalEnemyIndex() {
    const results = [];

    for (const [mapName, info] of Object.entries(mapParams)) {
        if (!_mapHasImage(info) || !info.stages?.length) continue;

        for (const stid of info.stages) {
            const sno    = parseInt(stid.slice(2), 10);
            const snoStr = String(sno);

            const annuateGroups = enemyPositions[snoStr] ? Object.keys(enemyPositions[snoStr]) : [];
            const toolGroups    = enemyPositionsTool[snoStr] ? Object.keys(enemyPositionsTool[snoStr]) : [];
            const allGroupIds   = [...new Set([...annuateGroups, ...toolGroups])];

            for (const groupId of allGroupIds) {
                const si = getSpawnInfo(sno, groupId);
                if (!si) continue;

                const pd = enemyPositions[snoStr]?.[groupId];
                let pos = null;
                if (pd) {
                    const sp = pd.spawns ?? pd;
                    if (sp.length) pos = sp[0].Position;
                } else {
                    const tp = enemyPositionsTool[snoStr]?.[groupId];
                    if (tp?.length) pos = { x: tp[0].x, z: tp[0].z };
                }
                if (!pos) continue;

                const latlng  = worldToPixel(pos.x, pos.z, info);
                const entries = _spawnByKey[`${sno}:${groupId}`] || [];
                const seenEids = new Set();
                for (const entry of entries) {
                    if (seenEids.has(entry.eid)) continue;
                    seenEids.add(entry.eid);
                    const displayName   = resolveDisplayName(entry.eid, entry.ndpId, 'en');
                    const displayNameJP = resolveDisplayName(entry.eid, entry.ndpId, 'jp');
                    const baseName      = resolveDisplayName(entry.eid, 0, 'en');
                    const baseNameJP    = resolveDisplayName(entry.eid, 0, 'jp');
                    const name          = displayName.toLowerCase();
                    const nameJP        = displayNameJP.toLowerCase();
                    const baseLower     = baseName.toLowerCase();
                    const baseLowerJP   = baseNameJP.toLowerCase();
                    if (!name || name === '?') continue;
                    const base = { mapName, stid, groupId, lv: entry.lv, boss: si.boss, cx: latlng.lng, cy: latlng.lat };
                    // Ein Eintrag pro Gegner. Der Grundname (z.B. "Hydra" bei "Archydra") ist nur
                    // ein Suchbegriff, damit kein zweiter Eintrag fuer denselben Gegner entsteht.
                    results.push({ ...base, name, nameJP, displayName, displayNameJP,
                                   alias: baseLower !== name ? baseLower : '',
                                   aliasJP: baseLowerJP !== nameJP ? baseLowerJP : '' });
                }
            }
        }
    }

    const seen = new Set();
    return results.filter(r => {
        const k = `${r.mapName}:${r.stid}:${r.groupId}:${r.name}`;
        if (seen.has(k)) return false;
        seen.add(k); return true;
    });
}

function _buildGlobalGatherIndex() {
    const snoToMap = _buildSnoToMap();
    const results  = [];
    for (const [snoStr, spots] of Object.entries(_gatherSpots)) {
        const sno  = parseInt(snoStr, 10);
        const maps = snoToMap[sno];
        if (!maps) continue;
        const sid  = _snoToSid[sno];
        const stageItems = sid !== undefined ? (_gatherChannelData[String(sid)] || {}) : {};

        for (const spot of spots) {
            if (SKIP_GATHER_TYPES.has(spot.GatheringType)) continue;
            if (spot.Position.x === 0 && spot.Position.z === 0) continue;

            const posItems = stageItems[String(spot.GroupNo)]?.[String(spot.PosId)];
            if (!posItems?.i?.length) continue;

            const names = posItems.i.map(it => getItemName(it.id, 'en').toLowerCase());

            for (const { mapName, stid } of maps) {
                const info = mapParams[mapName];
                if (!_mapHasImage(info)) continue;
                const latlng = worldToPixel(spot.Position.x, spot.Position.z, info);
                // One result per item so filter button knows which itemId
                for (const it of posItems.i) {
                    const name   = getItemName(it.id, 'en');
                    const nameJP = getItemName(it.id, 'jp');
                    results.push({
                        names,
                        displayNames: posItems.i.map(i => getItemName(i.id, 'en')),
                        itemId: it.id,
                        itemName: name,
                        itemNameLower: name.toLowerCase(),
                        itemNameJP: nameJP,
                        itemNameJPLower: nameJP.toLowerCase(),
                        nodeType: GATHER_TYPE_MAP[spot.GatheringType] || 'gather',
                        mapName, stid,
                        cx: latlng.lng, cy: latlng.lat,
                    });
                }
            }
        }
    }
    return results;
}

// ── Search UI state ───────────────────────────────────────────────────────────
let _searchMode  = 'map';   // 'map' | 'enemy' | 'gathering'
let _gatherItemFilter = null;  // itemId to filter gather nodes, null = show all
let _searchQuery = '';

function setSearchMode(mode) {
    _searchMode  = mode;
    _searchQuery = '';
    // Clear gather filter when leaving gathering mode
    if (mode !== 'gathering' && _gatherItemFilter !== null) {
        _gatherItemFilter = null;
        const info = mapParams[_loadedMapName];
        if (info) loadGathering(info, _loadedStid);
    }
    const inp = document.getElementById('map-search');
    if (inp) {
        inp.placeholder = mode === 'enemy'     ? '⚔ Search enemy name...'
            : mode === 'gathering'             ? '🌿 Search item name...'
            : mode === 'drops'                 ? '💧 Search drop item...'
            : '🗺 Search maps...';
        inp.value = '';
    }
    document.querySelectorAll('.search-tab').forEach(t =>
        t.classList.toggle('active', t.dataset.mode === mode));
    if (mode === 'map') {
        buildSidebar('');
    } else {
        _renderSearchResults('');
    }
}

function _renderSearchResults(q) {
    _searchQuery = q.toLowerCase().trim();
    const listEl = document.getElementById('map-list');
    listEl.innerHTML = '';

    if (_searchMode === 'enemy') {
        if (!_enemyIndex) _enemyIndex = _buildGlobalEnemyIndex();
        const matches = _searchQuery.length < 2 ? []
            : _enemyIndex.filter(r => tokenMatch(r.name, _searchQuery) || tokenMatch(r.nameJP, _searchQuery)
                                   || (r.alias && tokenMatch(r.alias, _searchQuery))
                                   || (r.aliasJP && tokenMatch(r.aliasJP, _searchQuery))).slice(0, 60);

        if (!_searchQuery || _searchQuery.length < 2) {
            listEl.innerHTML = '<div style="padding:12px 14px;font-size:0.78rem;color:var(--text-dim)">Type at least 2 characters...</div>';
            return;
        }
        if (!matches.length) {
            listEl.innerHTML = '<div style="padding:12px 14px;font-size:0.78rem;color:var(--text-dim)">No results</div>';
            return;
        }

        // Group by enemy name
        const byName = new Map();
        for (const r of matches) {
            const dn = (_lang === 'jp' && r.displayNameJP) ? r.displayNameJP : r.displayName;
            if (!byName.has(dn)) byName.set(dn, []);
            byName.get(dn).push(r);
        }

        for (const [eName, entries] of byName) {
            const header = document.createElement('div');
            header.className = 'map-group-header';
            header.textContent = eName + (entries[0].boss ? ' ★' : '');
            listEl.appendChild(header);

            // Deduplicate by mapName+stid — show each location once
            const seen = new Map();
            for (const r of entries) {
                const k = `${r.mapName}:${r.stid}`;
                if (!seen.has(k)) seen.set(k, r);
            }
            const unique = [...seen.values()];
            const SHOW = 12;

            const renderEntry = (r) => {
                const info = mapParams[r.mapName];
                const label = _lang === 'jp' ? (info?.name_jp || (info?.name_en ? splitPascalCase(info.name_en) : r.mapName)) : (info?.name_en ? splitPascalCase(info.name_en) : r.mapName);
                const el = document.createElement('div');
                el.className = 'map-entry';
                el.innerHTML = `<span class="img-dot ${_mapHasImage(info) ? 'has-img' : 'no-img'}"></span><span>${label}</span><span style="margin-left:auto;font-size:0.7rem;color:var(--text-dim)">Lv${r.lv}</span>`;
                el.addEventListener('click', () => _navigateToResult(r));
                listEl.appendChild(el);
            };

            unique.slice(0, SHOW).forEach(renderEntry);

            if (unique.length > SHOW) {
                const more = document.createElement('div');
                more.style.cssText = 'padding:4px 14px;font-size:0.72rem;color:var(--gold-dim);cursor:pointer;text-decoration:underline';
                more.textContent = `+${unique.length - SHOW} more locations`;
                more.addEventListener('click', () => {
                    more.remove();
                    unique.slice(SHOW).forEach(renderEntry);
                });
                listEl.appendChild(more);
            }
        }
    } else if (_searchMode === 'gathering') {
        if (!_gatherIndex) _gatherIndex = _buildGlobalGatherIndex();
        if (!_searchQuery || _searchQuery.length < 2) {
            listEl.innerHTML = '<div style="padding:12px 14px;font-size:0.78rem;color:var(--text-dim)">Type at least 2 characters...</div>';
            return;
        }

        const matches = _gatherIndex.filter(r =>
            tokenMatch(r.itemNameLower, _searchQuery) || tokenMatch(r.itemNameJPLower, _searchQuery)
        );

        if (!matches.length) {
            listEl.innerHTML = '<div style="padding:12px 14px;font-size:0.78rem;color:var(--text-dim)">No results</div>';
            return;
        }

        // Group by itemId
        const byItem = new Map();
        for (const r of matches) {
            if (!byItem.has(r.itemId)) byItem.set(r.itemId, []);
            byItem.get(r.itemId).push(r);
        }

        for (const [itemName, entries] of byItem) {
            const header = document.createElement('div');
            header.className = 'map-group-header';
            header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px';
            const nameSpan = document.createElement('span');
            nameSpan.textContent = _lang === 'jp' ? (entries[0].itemNameJP || entries[0].itemName) : entries[0].itemName;
            header.appendChild(nameSpan);
            const sampleEntry = entries[0];
            const isActive = _gatherItemFilter === sampleEntry.itemId;
            const filterBtn = document.createElement('button');
            filterBtn.textContent = isActive ? '✕' : '🔍';
            filterBtn.title = isActive ? 'Clear filter' : 'Show only on map';
            filterBtn.style.cssText = `font-size:0.7rem;padding:1px 5px;border-radius:4px;border:1px solid ${isActive?'#e88':'var(--border)'};background:${isActive?'#5a2020':'transparent'};color:${isActive?'#faa':'var(--text-dim)'};cursor:pointer;flex-shrink:0`;
            filterBtn.addEventListener('click', e => {
                e.stopPropagation();
                _gatherItemFilter = isActive ? null : sampleEntry.itemId;
                const info = mapParams[_loadedMapName];
                if (info) loadGathering(info, _loadedStid);
                _renderSearchResults(_searchQuery);
            });
            header.appendChild(filterBtn);
            listEl.appendChild(header);

            const unique = new Map();
            for (const r of entries) {
                const mk = `${r.mapName}:${r.stid}`;
                if (!unique.has(mk)) unique.set(mk, r);
            }

            for (const r of [...unique.values()].slice(0, 8)) {
                const info = mapParams[r.mapName];
                const label = _lang === 'jp' ? (info?.name_jp || (info?.name_en ? splitPascalCase(info.name_en) : r.mapName)) : (info?.name_en ? splitPascalCase(info.name_en) : r.mapName);
                const typeIcon = r.nodeType === 'chest' ? '📦' : r.nodeType === 'ore' ? '💎' : r.nodeType === 'rare' ? '⭐' : '🌿';
                const el = document.createElement('div');
                el.className = 'map-entry';
                el.innerHTML = `<span>${typeIcon}</span><span>${label}</span>`;
                el.addEventListener('click', () => _navigateToResult(r));
                listEl.appendChild(el);
            }
            if (unique.size > 8) {
                const more = document.createElement('div');
                more.style.cssText = 'padding:3px 14px;font-size:0.72rem;color:var(--text-dim)';
                more.textContent = `+${unique.size - 8} more locations`;
                listEl.appendChild(more);
            }
        }
    } else if (_searchMode === 'drops') {
        if (!_dropIndex) _dropIndex = _buildGlobalDropIndex();
        if (!_searchQuery || _searchQuery.length < 2) {
            listEl.innerHTML = '<div style="padding:12px 14px;font-size:0.78rem;color:var(--text-dim)">Type at least 2 characters...</div>';
            return;
        }
        const matches = _dropIndex.filter(r => tokenMatch(r.itemNameLower, _searchQuery) || tokenMatch(r.itemNameJPLower, _searchQuery)).slice(0, 100);
        if (!matches.length) {
            listEl.innerHTML = '<div style="padding:12px 14px;font-size:0.78rem;color:var(--text-dim)">No results</div>';
            return;
        }
        const byItem = new Map();
        for (const r of matches) {
            const key = r.itemName; // group by EN name for dedup
            if (!byItem.has(key)) byItem.set(key, []);
            byItem.get(key).push(r);
        }
        for (const [itemName, entries] of byItem) {
            const header = document.createElement('div');
            header.className = 'map-group-header';
            header.textContent = _lang === 'jp' ? (entries[0].itemNameJP || itemName) : itemName;
            listEl.appendChild(header);
            // Group by enemy, show each map as separate clickable row
            const byEnemy = new Map();
            for (const r of entries) {
                const eKey = r.enemyName;
                if (!byEnemy.has(eKey)) byEnemy.set(eKey, []);
                byEnemy.get(eKey).push(r);
            }
            let rowCount = 0;
            for (const [eName, ers] of byEnemy) {
                const seenMaps = new Map();
                for (const r of ers) {
                    const k = `${r.mapName}:${r.stid}`;
                    if (!seenMaps.has(k)) seenMaps.set(k, r);
                }
                for (const r of seenMaps.values()) {
                    if (rowCount >= 12) break;
                    const info = mapParams[r.mapName];
                    const mapLabel = _lang === 'jp' ? (info?.name_jp || (info?.name_en ? splitPascalCase(info.name_en) : r.mapName)) : (info?.name_en ? splitPascalCase(info.name_en) : r.mapName);
                    const displayEnemy = _lang === 'jp' ? (r.enemyNameJP || eName) : eName;
                    const el = document.createElement('div');
                    el.className = 'map-entry';
                    el.innerHTML = `<span class="img-dot ${_mapHasImage(info)?'has-img':'no-img'}"></span><span>${displayEnemy} <span style="font-size:0.7rem;color:var(--text-dim)">@ ${mapLabel}</span></span><span style="margin-left:auto;font-size:0.7rem;color:${r.rate>=80?'#6dbb55':r.rate>=30?'#c9a84c':'var(--text-dim)'}">${r.rate}%</span>`;
                    el.addEventListener('click', () => _navigateToResult(r));
                    listEl.appendChild(el);
                    rowCount++;
                }
                if (rowCount >= 12) break;
            }
            const total = [...byEnemy.values()].reduce((s,ers) => s + new Set(ers.map(r=>`${r.mapName}:${r.stid}`)).size, 0);
            if (total > 12) {
                const more = document.createElement('div');
                more.style.cssText = 'padding:3px 14px;font-size:0.72rem;color:var(--gold-dim)';
                more.textContent = `+${total - 12} more locations`;
                listEl.appendChild(more);
            }
        }
    }
}

function _navigateToResult(r) {
    // Navigate to map
    const currentMap  = currentMapName();
    const currentStid = currentStageName();
    if (r.mapName !== currentMap || (r.stid && r.stid !== currentStid)) {
        navigateTo(r.mapName, r.stid || null);
        // Pan after short delay to let map load
        setTimeout(() => {
            _glideTo(L.latLng(r.cy, r.cx), 2);
            _flashPosition(r.cx, r.cy);
        }, 600);
    } else {
        _glideTo(L.latLng(r.cy, r.cx), 2);
        _flashPosition(r.cx, r.cy);
    }
}

function _flashPosition(cx, cy) {
    // Briefly show a pulsing circle at the target position
    const circle = L.circleMarker(L.latLng(cy, cx), {
        radius: 18, color: '#c8a84b', fillColor: '#c8a84b',
        fillOpacity: 0.3, weight: 3, opacity: 0.9,
        interactive: false,
    }).addTo(leafletMap);
    let n = 0;
    const timer = setInterval(() => {
        n++;
        circle.setStyle({ opacity: n % 2 === 0 ? 0.9 : 0.2, fillOpacity: n % 2 === 0 ? 0.3 : 0.05 });
        if (n >= 6) { clearInterval(timer); circle.remove(); }
    }, 300);
}

function _buildGlobalDropIndex() {
    const results = [];

    for (const [mapName, info] of Object.entries(mapParams)) {
        if (!_mapHasImage(info) || !info.stages?.length) continue;

        for (const stid of info.stages) {
            const sno    = parseInt(stid.slice(2), 10);
            const snoStr = String(sno);
            const ownSid = _snoToSid[sno] ?? 0;

            const annuateGroups = enemyPositions[snoStr] ? Object.keys(enemyPositions[snoStr]) : [];
            const toolGroups    = enemyPositionsTool[snoStr] ? Object.keys(enemyPositionsTool[snoStr]) : [];
            const allGroupIds   = [...new Set([...annuateGroups, ...toolGroups])];

            for (const groupId of allGroupIds) {
                // Try exact match first, then closest-StageId fallback for tool groups
                let entries = _spawnByKey[`${sno}:${groupId}`];
                if (!entries?.length) {
                    const allKeys = Object.keys(_spawnByKey).filter(k => k.endsWith(':' + groupId));
                    if (!allKeys.length) continue;
                    const bestKey = allKeys.reduce((best, k) => {
                        const kSid = _snoToSid[parseInt(k.split(':')[0], 10)] ?? 0;
                        const bSid = _snoToSid[parseInt(best.split(':')[0], 10)] ?? 0;
                        return Math.abs(kSid - ownSid) < Math.abs(bSid - ownSid) ? k : best;
                    });
                    entries = _spawnByKey[bestKey];
                }
                if (!entries?.length) continue;

                const pd = enemyPositions[snoStr]?.[groupId];
                let pos = null;
                if (pd) {
                    const sp = pd.spawns ?? pd;
                    if (sp.length) pos = sp[0].Position;
                } else {
                    const tp = enemyPositionsTool[snoStr]?.[groupId];
                    if (tp?.length) pos = { x: tp[0].x, z: tp[0].z };
                }
                if (!pos) continue;

                const latlng    = worldToPixel(pos.x, pos.z, info);
                const seenDtids = new Set();

                for (const entry of entries) {
                    if (!entry.dtid || seenDtids.has(entry.dtid)) continue;
                    seenDtids.add(entry.dtid);
                    if (!_dropsByDtid[entry.dtid]?.length) continue;
                    const enemyName   = resolveDisplayName(entry.eid, entry.ndpId, 'en');
                    const enemyNameJP = resolveDisplayName(entry.eid, entry.ndpId, 'jp');
                    for (const [itemId, qty, rate] of _dropsByDtid[entry.dtid]) {
                        const itemName   = getItemName(itemId, 'en');
                        const itemNameJP = getItemName(itemId, 'jp');
                        if (itemName.startsWith('Item #')) continue;
                        results.push({
                            itemName,
                            itemNameLower:   itemName.toLowerCase(),
                            itemNameJP,
                            itemNameJPLower: itemNameJP.toLowerCase(),
                            enemyName,
                            enemyNameJP,
                            mapName, stid, groupId,
                            lv: entry.lv,
                            rate,
                            cx: latlng.lng, cy: latlng.lat,
                        });
                    }
                }
            }
        }
    }

    const seen = new Set();
    return results.filter(r => {
        const k = `${r.itemName}:${r.enemyName}:${r.mapName}:${r.stid}`;
        if (seen.has(k)) return false;
        seen.add(k); return true;
    });
}

function _invalidateSearchIndex() {
    _enemyIndex  = null;
    _gatherIndex = null;
    _dropIndex   = null;
}

// ── Sidebar map list ───────────────────────────────────────────────────────────
function splitPascalCase(s) {
    // Pre-split pass: handle "to" preposition glued to the next PascalCase word
    // (e.g. "PathtoMorrow" → "Path to Morrow"). Must be done before basic split
    // so "to" at word-end (e.g. "Grotto") is not incorrectly split.
    // Handle "tothe" compound first ("PathtotheX" → "Path to the X").
    let result = s.replace(/([a-z])(to)(the)(?=[A-Z])/g, '$1 $2 $3 ');
    result = result.replace(/([a-z])(to)(?=[A-Z])/g, '$1 $2 ');
    // Insert space before each uppercase letter that follows a lowercase letter,
    // e.g. "TheWhiteDragonTemple" → "The White Dragon Temple"
    result = result.replace(/([a-z])([A-Z])/g, '$1 $2');
    // Insert space before "of"/"the"/"by" when glued to the preceding word (lowercase
    // prepositions embedded in PascalCase enum names), e.g. "Forestof Mist" → "Forest of Mist",
    // "Altarofthe Black Curse" → "Altar of the Black Curse",
    // "Wildernessby Castle" → "Wilderness by Castle".
    result = result.replace(/([a-z])(of)(?=the\b|[A-Z\s]|$)/g, '$1 $2');
    result = result.replace(/([a-z])(the)(?=[A-Z\s]|$)/g, '$1 $2');
    result = result.replace(/([ac-z])(by)(?=\s|$)/g, '$1 $2');
    // Insert space before a digit sequence, e.g. "Netherworld1" → "Netherworld 1"
    result = result.replace(/([a-zA-Z])(\d+)/g, '$1 $2');
    return result.replace(/  +/g, ' ').trim();
}

function displayName(mapName, info) {
    if (_lang === 'jp' && info.name_jp) return info.name_jp;
    if (info.name_en) return splitPascalCase(info.name_en);
    return mapName;
}

function appendMapEntry(listEl, name, info, label, stid, currentMap, currentStage) {
    const isActive = name === currentMap && (stid === null ? !currentStage : stid === currentStage);
    const el = document.createElement('div');
    el.className = 'map-entry' + (isActive ? ' active' : '');
    el.dataset.map = name;

    const dot = document.createElement('span');
    dot.className = 'img-dot ' + (info.img_exists ? 'has-img' : 'no-img');
    el.appendChild(dot);

    const text = document.createElement('span');
    text.textContent = label + (info.name_en ? '' : ` (${name})`);
    el.appendChild(text);

    el.addEventListener('click', () => navigateTo(name, stid));
    listEl.appendChild(el);
}

// Render a collapsible row for multiple entries sharing the same display label.
// group: Array<{name, info, stid}> — each entry navigates independently.
function appendCollapsibleGroup(listEl, label, group, currentMap, currentStage) {
    const anyActive = group.some(e =>
        e.name === currentMap && (e.stid === null ? !currentStage : e.stid === currentStage)
    );
    const startOpen = anyActive;

    const el = document.createElement('div');
    el.className = 'map-entry' + (anyActive ? ' active' : '') + (startOpen ? ' expanded' : '');

    const arrow = document.createElement('span');
    arrow.className = 'expand-arrow';
    arrow.textContent = '▶';
    el.appendChild(arrow);

    const text = document.createElement('span');
    text.textContent = label;
    el.appendChild(text);

    const subList = document.createElement('div');
    subList.className = 'map-sublist' + (startOpen ? ' open' : '');

    for (const e of group) {
        const sub = document.createElement('div');
        const isActiveSub = e.name === currentMap &&
            (e.stid === null ? !currentStage : e.stid === currentStage);
        sub.className = 'map-subentry' + (isActiveSub ? ' active' : '');

        const subDot = document.createElement('span');
        subDot.className = 'img-dot ' + (e.info.img_exists ? 'has-img' : 'no-img');
        sub.appendChild(subDot);

        sub.appendChild(document.createTextNode(e.stid ?? e.name));
        sub.addEventListener('click', ev => { ev.stopPropagation(); navigateTo(e.name, e.stid); });
        subList.appendChild(sub);
    }

    el.addEventListener('click', () => {
        const open = subList.classList.toggle('open');
        el.classList.toggle('expanded', open);
    });

    listEl.appendChild(el);
    listEl.appendChild(subList);
}

function appendGroupHeader(listEl, text) {
    const header = document.createElement('div');
    header.className = 'map-group-header';
    header.textContent = text;
    listEl.appendChild(header);
}

function stageLabel(info, stid) {
    if (_lang === 'jp' && info.name_jp) return info.name_jp;
    const raw = info.stage_names?.[stid] || info.name_en || '';
    return raw ? splitPascalCase(raw) : stid;
}

// Parse special key=value tokens out of a search string.
// Recognised keys: stageid, stageno, area (case-insensitive).
// Returns { conditions: [{key, value}], text: remainingLowercase }.
function parseSearchQuery(raw) {
    const tokens = raw.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const conditions = [];
    const textParts = [];
    for (const tok of tokens) {
        const m = tok.match(/^(stageid|stageno|area)=(.+)$/);
        if (m) conditions.push({ key: m[1], value: m[2] });
        else    textParts.push(tok);
    }
    return { conditions, text: textParts.join(' ') };
}

function matchesQuery(name, info, label, stid, { conditions, text }) {
    // Structured conditions (all must match)
    for (const { key, value } of conditions) {
        if (key === 'stageid') {
            const sid = stid ? info.stage_ids?.[stid] : undefined;
            if (sid === undefined || String(sid) !== value) return false;
        } else if (key === 'stageno') {
            if (!stid) return false;
            // Accept "100" or "0100" — compare numerically
            if (parseInt(stid.slice(2), 10) !== parseInt(value, 10)) return false;
        } else if (key === 'area') {
            const aname = (info.quest_area_name ?? '').toLowerCase();
            if (!aname.includes(value)) return false;
        }
    }
    // Free-text substring (against name, label, stid)
    if (text && !name.includes(text) && !label.toLowerCase().includes(text) && !(stid && stid.includes(text))) return false;
    return true;
}

function buildSidebar(filter = '') {
    const listEl = document.getElementById('map-list');
    listEl.innerHTML = '';
    const currentMap = currentMapName();
    const currentStage = currentStageName();
    const query = parseSearchQuery(filter);
    const hasFilter = query.conditions.length > 0 || query.text.length > 0;

    // Build one entry per (name, stid) pair — stid suffix intentionally omitted from label.
    // Skip pd piece models (pd###_m##) — internal tileset pieces, not navigable locations.
    const pdPieceRe = /^pd\d+_m\d+$/;
    const entries = [];
    for (const [name, info] of Object.entries(mapParams)) {
        if (pdPieceRe.test(name)) continue;
        const stages = info.stages?.length ? info.stages : [null];
        for (const stid of stages) {
            // Label never includes the stid suffix — multi-stage maps are collapsed below
            const label = stid ? stageLabel(info, stid) : displayName(name, info);
            if (hasFilter && !matchesQuery(name, info, label, stid, query)) continue;
            entries.push({ name, info, label, stid });
        }
    }

    if (hasFilter) {
        entries.sort((a, b) => a.label.localeCompare(b.label));
        const byLabel = new Map();
        for (const e of entries) {
            if (!byLabel.has(e.label)) byLabel.set(e.label, []);
            byLabel.get(e.label).push(e);
        }
        for (const [label, group] of byLabel) {
            if (group.length === 1) {
                const e = group[0];
                appendMapEntry(listEl, e.name, e.info, label, e.stid, currentMap, currentStage);
            } else {
                appendCollapsibleGroup(listEl, label, group, currentMap, currentStage);
            }
        }
        return;
    }

    // No search: group by quest area (sorted by quest_area_id), then alphabetically within
    const areaMap = new Map(); // area_id -> { name, entries[] }
    for (const e of entries) {
        let aid   = e.info.quest_area_id  ?? 0;
        let aname = e.info.quest_area_name ?? 'Unknown';
        if (e.label.toLowerCase().includes('bitterblack')) {
            aid   = 24;
            aname = 'Bitterblack Maze';
        }
        if (!areaMap.has(aid)) areaMap.set(aid, { name: aname, entries: [] });
        areaMap.get(aid).entries.push(e);
    }

    const sortedAreas = [...areaMap.entries()].sort(([a], [b]) => {
        if (a === 0) return 1;
        if (b === 0) return -1;
        return a - b;
    });

    for (const [, area] of sortedAreas) {
        area.entries.sort((a, b) => a.label.localeCompare(b.label));
        appendGroupHeader(listEl, area.name);

        // Collapse entries that share the same display label into one expandable row.
        // This handles: same map model with multiple stages AND different models with identical names.
        const byLabel = new Map();
        for (const e of area.entries) {
            if (!byLabel.has(e.label)) byLabel.set(e.label, []);
            byLabel.get(e.label).push(e);
        }

        for (const [label, group] of byLabel) {
            if (group.length === 1) {
                const e = group[0];
                appendMapEntry(listEl, e.name, e.info, label, e.stid, currentMap, currentStage);
            } else {
                appendCollapsibleGroup(listEl, label, group, currentMap, currentStage);
            }
        }
    }
}

document.getElementById('map-search').addEventListener('input', e => {
    if (_searchMode === 'map') {
        buildSidebar(e.target.value);
    } else {
        _renderSearchResults(e.target.value);
    }
});

// ── URL hash navigation ────────────────────────────────────────────────────────
// Hash format: #mapname  or  #mapname:stid  or either suffixed with @zoom/y/x
// e.g. #rm000_m02:st0301@2.50/1024.0/800.0
function parseHash() {
    const raw = window.location.hash.slice(1);
    // Split off optional !layers suffix before everything else
    const [beforeLayers, layersPart = null] = raw.split('!');
    const [nameStid, viewPart = null] = beforeLayers.split('@');
    const [name, stid = null] = nameStid.split(':');
    let view = null;
    if (viewPart) {
        const [z, y, x] = viewPart.split('/').map(Number);
        if (!isNaN(z) && !isNaN(y) && !isNaN(x)) view = { zoom: z, center: L.latLng(y, x) };
    }
    let layers = null, openGroups = null;
    if (layersPart !== null) {
        const [flagStr, groupsStr = ''] = layersPart.split(';');
        layers = {
            enemies:     flagStr.includes('e'),
            landmarks:   flagStr.includes('l'),
            connections: flagStr.includes('c'),
            grid:        flagStr.includes('g'),
            territory:   flagStr.includes('t'),
        };
        openGroups = groupsStr ? groupsStr.split(',').filter(Boolean) : [];
    }
    return { name, stid, view, layers, openGroups };
}

function currentMapName() {
    const { name } = parseHash();
    return (name && mapParams[name]) ? name : 'field000_m00';
}

function currentStageName() {
    return parseHash().stid;
}

function navigateTo(mapName, stid = null) {
    window.location.hash = stid ? `${mapName}:${stid}` : mapName;
}

// Track last-loaded map+stid so hashchange can skip reloads on view-only updates.
let _loadedMapName = null;
let _loadedStid = null;

window.addEventListener('hashchange', () => {
    const newMap  = currentMapName();
    const newStid = currentStageName();
    if (newMap !== _loadedMapName || newStid !== _loadedStid) {
        loadMap(newMap);
        buildSidebar(document.getElementById('map-search').value);
    }
});

// Persist zoom+pan in the hash via replaceState (no extra history entries).
let _viewUpdateTimer = null;
leafletMap.on('moveend zoomend', () => {
    clearTimeout(_viewUpdateTimer);
    _viewUpdateTimer = setTimeout(() => {
        const { name, stid } = parseHash();
        const mapName = name || _loadedMapName;
        if (!mapName) return;
        const z = leafletMap.getZoom().toFixed(2);
        const c = leafletMap.getCenter();
        const frag = (stid ? `${mapName}:${stid}` : mapName)
                   + `@${z}/${c.lat.toFixed(1)}/${c.lng.toFixed(1)}`
                   + `!${getLayersHash()}`;
        history.replaceState(null, '', '#' + frag);
    }, 200);
});

// ── Overlapping marker spread ──────────────────────────────────────────────────
// When multiple markers share the exact same pixel position they stack invisibly.
// This detects such groups and fans them out into a small ring.
// Spokes and anchor dots are written to `overlayLayer` so they can be cleared
// independently (cross-group recompute on expand/collapse).
const OVERLAP_SPREAD_R = 9;   // ring radius in world-pixels (visible at zoom ≥ 0)

// Reset a spread marker back to its natural position and style.
function _resetMarkerSpread(m) {
    if (m._naturalLatLng) m.setLatLng(m._naturalLatLng);
    if (m._origStyle)     m.setStyle(m._origStyle);
    if (m._naturalTooltip) m.bindTooltip(m._naturalTooltip, { direction: 'top', offset: [0, -8] });
}

function _doSpread(markers, overlayLayer) {
    const byPos = new Map();
    for (const m of markers) {
        const ll  = m.getLatLng();
        const key = `${ll.lat.toFixed(2)}:${ll.lng.toFixed(2)}`;
        if (!byPos.has(key)) byPos.set(key, []);
        byPos.get(key).push(m);
    }

    for (const group of byPos.values()) {
        if (group.length < 2) continue;
        const origin = group[0].getLatLng();
        const N = group.length;

        const stackLines = group.map(m => {
            const c = m.options.color;
            return `<span style="color:${c};font-weight:bold">&#x25CF;</span> ${m._label ?? '?'}`;
        });
        // Create anchor first so spread markers can reference it in their hover handlers.
        const anchor = L.circleMarker(origin, {
            radius: 4, color: '#fff', fillColor: '#fff',
            fillOpacity: 0.85, weight: 1.5, opacity: 1.0, className: 'enemy-marker',
        })
            .bindTooltip(`<b>${N} stacked here:</b><br>${stackLines.join('<br>')}`,
                         { direction: 'top', offset: [0, -8] })
            .addTo(overlayLayer);
        anchor.on('mouseover', function() { _applyHighlight(group); });
        anchor.on('mouseout',  _unhighlightSG);

        group.forEach((m, i) => {
            const angle = (i / N) * 2 * Math.PI - Math.PI / 2;
            m.setLatLng(L.latLng(
                origin.lat + OVERLAP_SPREAD_R * Math.sin(angle),
                origin.lng + OVERLAP_SPREAD_R * Math.cos(angle),
            ));
            m.setStyle({ dashArray: '4 3' });
            m._origStyle = { ...m._origStyle, dashArray: '4 3' };
            m.bindTooltip(
                `${m._naturalTooltip} <span style="opacity:0.7">[×${N} stacked]</span>`,
                { direction: 'top', offset: [0, -8] },
            );
            // Store anchor ref so SG-highlight can also enlarge it (task 1).
            m._spreadAnchor = anchor;
            // Hovering a spread node enlarges the anchor so the real position is easy to find.
            m.on('mouseover', () => { anchor.setRadius(8); anchor.setStyle({ weight: 2.5, fillOpacity: 1.0 }); });
            m.on('mouseout',  () => { anchor.setRadius(4); anchor.setStyle({ weight: 1.5, fillOpacity: 0.85 }); });
        });

        // Spokes: thin dashed lines that brighten when their spread node or the anchor is hovered.
        group.forEach(m => {
            const spoke = L.polyline([m.getLatLng(), origin], {
                color: m.options.color, weight: 1, opacity: 0.4,
                dashArray: '3 3', interactive: false,
            }).addTo(overlayLayer);
            m._spokeLine = spoke;

            m.on('mouseover', () => spoke.setStyle({ weight: 2.5, opacity: 1.0, dashArray: null }));
            m.on('mouseout',  () => spoke.setStyle({ weight: 1,   opacity: 0.4,  dashArray: '3 3' }));
        });

        // Hovering the anchor highlights all spokes in the group.
        anchor.on('mouseover', () => {
            for (const m of group) if (m._spokeLine)
                m._spokeLine.setStyle({ weight: 2.5, opacity: 1.0, dashArray: null });
        });
        anchor.on('mouseout', () => {
            for (const m of group) if (m._spokeLine)
                m._spokeLine.setStyle({ weight: 1, opacity: 0.4, dashArray: '3 3' });
        });
    }
}

// Recompute cross-group spread across all currently-expanded groups.
// Called after any expand or collapse so collisions between groups are always current.
function reapplySpread() {
    _spreadOverlay.clearLayers();
    const allMarkers = [];
    for (const g of _groupStore.values()) {
        if (!g.isExpanded || !g.detailsLayer) continue;
        for (const m of g.detailsLayer.getLayers()) {
            if (!m._spawn) continue;
            _resetMarkerSpread(m);
            allMarkers.push(m);
        }
    }
    _doSpread(allMarkers, _spreadOverlay);
}

// ── Group hull helpers ─────────────────────────────────────────────────────────
// Andrew's monotone chain — returns the convex hull of pts as [x,y] pairs.
function convexHull(pts) {
    if (pts.length < 3) return pts.slice();
    const s = [...pts].sort((a, b) => a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]);
    const cross = (o, a, b) => (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0]);
    const lo = [], hi = [];
    for (const p of s) {
        while (lo.length >= 2 && cross(lo.at(-2), lo.at(-1), p) <= 0) lo.pop();
        lo.push(p);
    }
    for (let i = s.length - 1; i >= 0; i--) {
        const p = s[i];
        while (hi.length >= 2 && cross(hi.at(-2), hi.at(-1), p) <= 0) hi.pop();
        hi.push(p);
    }
    hi.pop(); lo.pop();
    return [...lo, ...hi];
}

// Ray-casting point-in-polygon test.  pts: [[x,y], ...] (Leaflet [lng,lat] pairs).
function pointInPolygon(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi)
            inside = !inside;
    }
    return inside;
}

// Middle-click anywhere inside an expanded group's hull collapses it.
// Hull polygons are non-interactive (pointer-events:none) so this map-level
// handler is the only way to catch middle-clicks in the hull area.
leafletMap.on('mousedown', (e) => {
    if (e.originalEvent.button !== 1) return;
    e.originalEvent.preventDefault();
    for (const g of _groupStore.values()) {
        if (!g.isExpanded || !g.hullPts || g.hullPts.length < 3) continue;
        if (pointInPolygon(e.latlng.lng, e.latlng.lat, g.hullPts)) {
            collapseGroup(g.groupId);
            return;
        }
    }
});

// ── Group chip / expand-collapse helpers ──────────────────────────────────────

function makeChipIcon(groupId, color, count, expanded, yOffset = 10) {
    // Chips are hidden from players but kept for collapse/expand click target
    return L.divIcon({
        className: '',
        html: `<div class="group-chip" style="opacity:0;pointer-events:auto;width:10px;height:10px"></div>`,
        iconSize:   [10, 10],
        iconAnchor: [5, 5],
    });
}

// Build the details layer (hull + territory + spawn dots) for a group entry.
// Does NOT add the layer to the map — that is done by expandGroup.
function buildGroupDetails(g) {
    const info    = _currentMapInfo;
    const layer   = L.layerGroup();
    // stageNo is stored directly on the group — resolved at collection time,
    // guaranteed to match the EnemySpawn stage that actually has this groupId.
    const stageNo = g.stageNo;

    // Hull
    if (g.pts.length >= 3) {
        const hull = convexHull(g.pts);
        if (hull.length >= 3) {
            const poly = L.polygon(hull.map(([px, py]) => xy(px, py)), {
                color:       g.color,
                weight:      1.5,
                opacity:     0.75,
                fillColor:   g.color,
                fillOpacity: 0.10,
                dashArray:   '6 4',
                interactive: false,  // pointer-events:none so canvas markers stay clickable
            });
            layer.addLayer(poly);
            g.hullPts = hull;  // stored for map-level middle-click collapse
        }
    } else if (g.pts.length === 2) {
        L.polyline(g.pts.map(([px, py]) => xy(px, py)), {
            color: g.color, weight: 1.5, opacity: 0.65, dashArray: '4 3', interactive: false,
        }).addTo(layer);
    }

    // Territory rectangle — stored separately so it respects the territory layer toggle
    g.territoryRect = null;
    if (g.territory) {
        const { xMin, xMax, zMin, zMax } = g.territory;
        const sw = worldToPixel(xMin, zMin, info);
        const ne = worldToPixel(xMax, zMax, info);
        g.territoryRect = L.rectangle([sw, ne], {
            color:       g.color,
            weight:      2,
            opacity:     0.85,
            fillColor:   g.color,
            fillOpacity: 0.08,
            dashArray:   '8 4',
            interactive: false,
        });
    }

    // Spawn circleMarkers
    g.sgMarkers = {};
    // Group-level info (level range, drops, flags) — used for popup details
    const si = getSpawnInfo(stageNo, g.groupId);

    for (const { spawn, idx, sg, latlng } of g.items) {
        const fillColor = spawnGroupColor(sg);
        const sgKey     = `${sg}:${g.groupId}`;

        // Per-position exact lookup for correct name (NDP-aware)
        const posEntry  = getSpawnEntry(stageNo, g.groupId, idx);
        const eName     = posEntry
            ? resolveDisplayName(posEntry.eid, posEntry.ndpId, _lang)
            : null; // No EnemySpawn match for this position — don't render dot

        // Skip positions with no EnemySpawn match — these are empty/unassigned slots
        if (eName === null) continue;
        const badge      = `<span class="pp-sg-badge" style="background:${fillColor};color:#111">Set ${sg}</span>`;
        const groupLabel = `<span style="color:${g.color};font-weight:700">G${g.groupId}</span>`;

        const lvStr = si?.lvs?.length
            ? (si.lvs.length>1 ? `${si.lvs[0]}–${si.lvs[si.lvs.length-1]}` : `${si.lvs[0]}`) : '?';
        const badges = [
            si?.boss     ? `<span class="pp-badge pp-boss">BOSS</span>` : '',
            si?.bloodOrb ? `<span class="pp-badge pp-blood">Blood Orb${si.bloodAmt ? ' ×'+si.bloodAmt : ''}</span>` : '',
            si?.highOrb  ? `<span class="pp-badge pp-high">High Orb${si.highAmt ? ' ×'+si.highAmt : ''}</span>` : '',
        ].filter(Boolean).join('');
        const timeIcon = si?.spawn && si.spawn !== '—' && si.spawn !== '00:00,23:59'
            ? (classifySpawnTime(si.spawn)==='day' ? '☀' : '🌙') + ' ' : '';
        // Use per-position drop table when available (correct for mixed-enemy groups)
        // Fall back to group-level dtid only if no position entry exists
        const dtid = posEntry?.dtid ?? si?.dtid;
        const dropRows = (dtid && _dropsByDtid[dtid]?.length)
            ? _dropsByDtid[dtid].slice(0,8).map(([id,qty,rate]) => {
                const cls = rate>=80?'hi':rate>=30?'mid':'lo';
                return `<div class="pp-drop"><span class="pp-drop-name">${getItemName(id,_lang)}${qty>1?' ×'+qty:''}</span><span class="pp-rate ${cls}">${rate}%</span></div>`;
              }).join('') : '';

        // Per-position level (more accurate than group-level if available)
        const posLv  = posEntry?.lv ?? si?.lvs?.[0];
        const lvShow = posEntry
            ? `${posEntry.lv}`
            : (si?.lvs?.length > 1 ? `${si.lvs[0]}–${si.lvs[si.lvs.length-1]}` : `${si?.lvs?.[0] ?? '?'}`);

        const popupHtml = `
<div class="dd-popup">
  <div class="dd-popup-top">${badge} ${groupLabel} <span class="dd-popup-idx">#${idx}</span></div>
  <div class="dd-popup-name">${eName}</div>
  <div class="dd-popup-lv">Lv ${lvShow}${badges ? ' '+badges : ''}${si?.spawn && si.spawn !== '—' && si.spawn !== '00:00,23:59' ? `<span class="dd-spawn-time">${timeIcon}${si.spawn}</span>` : ''}</div>
  ${si?.exp||si?.pp ? `<div class="dd-popup-stats">${si.exp?`<span>EXP ${si.exp}</span>`:''}${si.pp?`<span>PP ${si.pp}</span>`:''}</div>` : ''}
  ${dropRows ? `<div class="dd-drops"><div class="dd-drops-title">Drops</div>${dropRows}</div>` : ''}
</div>`;
        const tooltipText = `${eName} Lv${posLv ?? '?'}`;

        const marker = L.circleMarker(latlng, {
            renderer:    spawnRenderer,
            className:   'enemy-marker',
            color:       g.color,
            fillColor,
            fillOpacity: 0.85,
            weight:      2.5,
            radius:      5,
        })
            .bindPopup(popupHtml)
            .bindTooltip(tooltipText, { direction: 'top', offset: [0, -8] });

        marker._sgKey          = sgKey;
        marker._label          = tooltipText;
        marker._origStyle      = { color: g.color, weight: 2.5, fillOpacity: 0.85 };
        marker._spawn          = spawn;
        marker._info           = info;
        marker._naturalLatLng  = latlng;    // saved for spread reset
        marker._naturalTooltip = tooltipText;

        if (!g.sgMarkers[sgKey]) g.sgMarkers[sgKey] = [];
        g.sgMarkers[sgKey].push(marker);

        marker
            .on('mouseover', function() { _highlightSG(this._sgKey); })
            .on('mouseout',  _unhighlightSG)
            .on('click',     function() { _radiiClickConsumed = true; showSpawnRadii(this); });
        layer.addLayer(marker);
    }

    g.detailsLayer = layer;
}

// _expandGroupCore / _collapseGroupCore do the state change without triggering
// reapplySpread or updateLayersInHash — used by bulk operations.
function _expandGroupCore(g) {
    if (!g.detailsLayer) buildGroupDetails(g);
    const enemiesOn = document.getElementById('layer-enemies').checked;
    if (enemiesOn) g.detailsLayer.addTo(leafletMap);
    if (document.getElementById('layer-territory').checked && g.territoryRect)
        territoryLayer.addLayer(g.territoryRect);
    g.isExpanded = true;
    // Move chip to just above the topmost spawn so it doesn't cover any enemies.
    // Use the topmost spawn's own X so the chip stays directly above the hull, not the centroid.
    let topPx = g.pts[0][0], topPy = g.pts[0][1];
    for (const [px, py] of g.pts) { if (py > topPy) { topPy = py; topPx = px; } }
    g.labelMarker.setLatLng(xy(topPx, topPy + 10));
    g.labelMarker.setIcon(makeChipIcon(g.groupId, g.color, g.items.length, true, g.yOffset));
    for (const [sgKey, markers] of Object.entries(g.sgMarkers)) {
        if (!_sgMarkers[sgKey]) _sgMarkers[sgKey] = [];
        _sgMarkers[sgKey].push(...markers);
    }
}

function _collapseGroupCore(g) {
    if (g.detailsLayer) leafletMap.removeLayer(g.detailsLayer);
    if (g.territoryRect) territoryLayer.removeLayer(g.territoryRect);
    g.isExpanded = false;
    g.labelMarker.setLatLng(xy(g.centroid.px, g.centroid.py));
    g.labelMarker.setIcon(makeChipIcon(g.groupId, g.color, g.items.length, false, g.yOffset));
    for (const sgKey of Object.keys(g.sgMarkers)) delete _sgMarkers[sgKey];
    if (_activeRadiiMarker && g.items.some(it => it.spawn === _activeRadiiMarker._spawn))
        clearSpawnRadii();
}

function expandGroup(groupId) {
    const g = _groupStore.get(groupId);
    if (!g || g.isExpanded) return;
    _expandGroupCore(g);
    _updateExpandCollapseBtn();
    reapplySpread();
}

function collapseGroup(groupId) {
    const g = _groupStore.get(groupId);
    if (!g || !g.isExpanded) return;
    _collapseGroupCore(g);
    _updateExpandCollapseBtn();
    reapplySpread();
}

function toggleGroup(groupId) {
    const g = _groupStore.get(groupId);
    if (!g) return;
    if (g.isExpanded) collapseGroup(groupId); else expandGroup(groupId);
}

function _expandAllGroups() {
    for (const g of _groupStore.values()) if (!g.isExpanded) _expandGroupCore(g);
    _updateExpandCollapseBtn();
    reapplySpread();
}

function _collapseAllGroups() {
    for (const g of _groupStore.values()) if (g.isExpanded) _collapseGroupCore(g);
    _updateExpandCollapseBtn();
    reapplySpread();
}

function _updateExpandCollapseBtn() {
    const btn = document.getElementById('btn-expand-collapse');
    if (!btn) return;
    const anyCollapsed = [..._groupStore.values()].some(g => !g.isExpanded);
    btn.textContent = anyCollapsed ? 'Expand All' : 'Collapse All';
    updateLayersInHash();
}

// ── Enemy spawn markers ────────────────────────────────────────────────────────

// Registry of circleMarkers keyed by "sg:groupId", rebuilt on each loadEnemySpawns call.
// Used to highlight all markers sharing the same SG within the same group on hover.
let _sgMarkers = {};
let _unhighlightTimer = null;
let _highlightedSet   = new Set();  // all markers currently in highlighted state

function _clearHighlight() {
    for (const m of _highlightedSet) {
        m.setStyle(m._origStyle);
        m.setRadius(5);
        m.closeTooltip();
        if (m._spreadAnchor) {
            m._spreadAnchor.setRadius(4);
            m._spreadAnchor.setStyle({ weight: 1.5, fillOpacity: 0.85 });
        }
        if (m._spokeLine) m._spokeLine.setStyle({ weight: 1, opacity: 0.4, dashArray: '3 3' });
    }
    _highlightedSet.clear();
}

function _applyHighlight(markers) {
    clearTimeout(_unhighlightTimer);
    _clearHighlight();                  // synchronously reset any previously lit markers
    for (const m of markers) {
        m.setStyle({ weight: 4, fillOpacity: 1.0, color: '#ffffff' });
        m.setRadius(9);
        m.openTooltip();
        _highlightedSet.add(m);
        if (m._spreadAnchor) {
            m._spreadAnchor.setRadius(8);
            m._spreadAnchor.setStyle({ weight: 2.5, fillOpacity: 1.0 });
        }
        if (m._spokeLine) m._spokeLine.setStyle({ weight: 2.5, opacity: 1.0, dashArray: null });
    }
}

function _highlightSG(sgKey) {
    _applyHighlight(_sgMarkers[sgKey] || []);
}

function _unhighlightSG() {
    _unhighlightTimer = setTimeout(_clearHighlight, 160);
}

// ── Spawn aggro/link radius circles ───────────────────────────────────────────
let _activeRadiiMarker = null;   // the marker whose circles are currently shown

function clearSpawnRadii() {
    spawnRadiiLayer.clearLayers();
    _activeRadiiMarker = null;
}

function showSpawnRadii(marker) {
    // Aggro/link circles disabled — kept in code for potential future use
    return;
}

// Dismiss circles when clicking the map background (not a marker).
// _radiiClickConsumed is set by the marker click handler so the map-level
// click that Leaflet always fires afterwards doesn't immediately clear them.
let _radiiClickConsumed = false;
leafletMap.on('click', () => {
    if (_radiiClickConsumed) { _radiiClickConsumed = false; return; }
    clearSpawnRadii();
});

// Each distinct SpawnGroup value (0–255) gets its own deterministic fill colour.
// Same SpawnGroup value = same spawn condition = same colour everywhere on the map.
// Uses OKLCH so perceived brightness is uniform across all hues (unlike HSL where
// yellow looks nearly white and blue looks dark at the same L value).
function spawnGroupColor(sg) {
    const hue = (sg * 137) % 360;
    const L = sg < 50 ? 0.80 : 0.72;    // perceptual lightness (0–1)
    const C = sg < 50 ? 0.10 : 0.17;    // chroma: softer for common spawns
    return `oklch(${L} ${C} ${hue})`;
}

// Deterministic OKLCH colour from a file group ID (GroupNo).
function groupBorderColor(groupId) {
    const hue = (groupId * 137) % 360;
    return `oklch(0.72 0.20 ${hue})`;
}

// ── Floor OBB test ────────────────────────────────────────────────────────────
// Returns the FloorId (= layer index) for a world position using the GMP OBBs,
// or null if no OBB contains the point.
// OBB test: translate to local space via dot products with the two XZ axes,
// then test each local coordinate against the half-extents.
// The Y axis is always world-vertical (M2=[0,1,0]), so |dy| <= ey directly.
function getEnemyFloor(worldX, worldY, worldZ, floorObbs) {
    for (const o of floorObbs) {
        const dx = worldX - o.cx;
        const dy = worldY - o.cy;
        const dz = worldZ - o.cz;
        const lx = dx * o.ax + dz * o.az;   // project onto local X axis
        const lz = dx * o.bx + dz * o.bz;   // project onto local Z axis
        if (Math.abs(lx) <= o.ex && Math.abs(dy) <= o.ey && Math.abs(lz) <= o.ez)
            return o.floor_id;
    }
    return null;
}

function loadEnemySpawns(info, stid = null) {
    // Tear down all previous group state
    enemyLayer.clearLayers();
    for (const g of _groupStore.values()) {
        if (g.detailsLayer) leafletMap.removeLayer(g.detailsLayer);
    }
    _groupStore.clear();
    _sgMarkers = {};
    _spreadOverlay.clearLayers();
    territoryLayer.clearLayers();
    clearSpawnRadii();
    _currentMapInfo   = info;
    _currentFloorObbs = info.floor_obbs ?? null;
    if (!info.stages?.length) return;

    const floorObbs     = _currentFloorObbs;
    // Only filter by floor if user has explicitly clicked a floor button
    // (indicated by _floorExplicitlySelected). Default view shows all floors.
    const filterByFloor = floorObbs !== null && _floorExplicitlySelected;

    const stagesToLoad = (stid && info.stages.includes(stid)) ? [stid] : info.stages;

    // Collect all groups, merging across stages if multiple are loaded
    const byGroupId = new Map();
    for (const stageId of stagesToLoad) {
        const stageNoInt = parseInt(stageId.slice(2), 10);
        const stageNoStr = String(stageNoInt);
        const stageData  = enemyPositions[stageNoStr];
        if (!stageData) continue;
        for (const [groupId, groupData] of Object.entries(stageData)) {
            const spawns    = groupData.spawns    ?? groupData;
            const territory = groupData.territory ?? null;
            const resolvedSno = _enemyDataReady && getSpawnInfo(stageNoInt, groupId)
                ? stageNoInt : null;
            if (!byGroupId.has(groupId)) {
                byGroupId.set(groupId, { territory, items: [], pts: [], sourceStageNo: resolvedSno ?? stageNoInt });
            } else if (resolvedSno !== null) {
                // Override sourceStageNo if we found a better (confirmed) match
                // This prevents st0100 (Lestania) from claiming groups that belong to st0872
                const existing = byGroupId.get(groupId);
                if (!getSpawnInfo(existing.sourceStageNo, groupId)) {
                    existing.sourceStageNo = resolvedSno;
                }
            }
            const entry = byGroupId.get(groupId);
            for (let i = 0; i < spawns.length; i++) {
                const spawn = spawns[i];
                const pos   = spawn.Position;
                if (filterByFloor) {
                    const floor = getEnemyFloor(pos.x, pos.y, pos.z, floorObbs);
                    if (floor !== null && floor !== currentLayer) continue;
                }
                const latlng = worldToPixel(pos.x, pos.z, info);
                entry.pts.push([latlng.lng, latlng.lat]);
                entry.items.push({ spawn, idx: spawn.posIdx ?? i, sg: spawn.SpawnGroup ?? 0, latlng });
            }
        }
    }

    // Supplement with DDON tool positions for groups that exist in EnemySpawn
    // but are MISSING from Annuate's enemyPositions (e.g. Group 10 in stage 872)
    if (_enemyDataReady) {
        for (const stageId of stagesToLoad) {
            const stageNoInt = parseInt(stageId.slice(2), 10);
            const stageNoStr = String(stageNoInt);
            const toolData   = enemyPositionsTool[stageNoStr];
            if (!toolData) continue;
            for (const [groupId, positions] of Object.entries(toolData)) {
                // Only add if: not already in byGroupId
                if (byGroupId.has(groupId)) continue;
                // Find the stageNo whose StageId is closest to this map's own StageId
                const ownSid = _snoToSid[stageNoInt] ?? 0;
                let resolvedSno = null;
                if (getSpawnInfo(stageNoInt, groupId)) {
                    resolvedSno = stageNoInt;
                } else {
                    const allKeys = Object.keys(_spawnByKey).filter(k => k.endsWith(':' + groupId));
                    if (allKeys.length) {
                        const bestKey = allKeys.reduce((best, k) => {
                            const kSno = parseInt(k.split(':')[0], 10);
                            const kSid = _snoToSid[kSno] ?? 0;
                            const bSno = parseInt(best.split(':')[0], 10);
                            const bSid = _snoToSid[bSno] ?? 0;
                            return Math.abs(kSid - ownSid) < Math.abs(bSid - ownSid) ? k : best;
                        });
                        resolvedSno = parseInt(bestKey.split(':')[0], 10);
                    }
                }
                if (!resolvedSno) continue;
                // Create minimal spawn entries compatible with our format
                const toolItems = [];
                const toolPts   = [];
                positions.forEach((p, i) => {
                    if (filterByFloor) {
                        const floor = getEnemyFloor(p.x, p.y, p.z, floorObbs ?? []);
                        if (floor !== null && floor !== currentLayer) return;
                    }
                    const latlng = worldToPixel(p.x, p.z, info);
                    toolPts.push([latlng.lng, latlng.lat]);
                    // Minimal spawn object — no EmName, resolved via EnemySpawn
                    toolItems.push({
                        spawn: { EmName: '', SpawnGroup: p.sg, Position: {x:p.x,y:p.y,z:p.z}, AggroRadius: 0, LinkRadius: 0 },
                        idx: i, sg: p.sg, latlng,
                    });
                });
                if (toolPts.length) {
                    byGroupId.set(groupId, {
                        territory: null, items: toolItems, pts: toolPts,
                        sourceStageNo: resolvedSno,
                    });
                }
            }
        }
    }

    // Karte: Gegner aus MAP_HIDDEN_ENEMIES nicht als eigene Punkte zeigen (z. B. Hydra-Koepfe,
    // der Koerper reicht). Nur Anzeige -- EnemySpawn.json bleibt unveraendert.
    if (_enemyDataReady) {
        for (const [groupId, g] of byGroupId) {
            const sno = g.sourceStageNo;
            const kept = [], keptPts = [];
            g.items.forEach((it, n) => {
                if (_hiddenPos.has(`${sno}:${groupId}:${it.idx}`)) return;
                kept.push(it); keptPts.push(g.pts[n]);
            });
            if (kept.length !== g.items.length) { g.items = kept; g.pts = keptPts; }
        }
    }

    // Detect centroid collisions so stacked chips can be offset
    const centroidBuckets = new Map();
    for (const [groupId, { pts }] of byGroupId) {
        if (!pts.length) continue;
        const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
        const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
        const key = `${Math.round(cx)}:${Math.round(cy)}`;
        if (!centroidBuckets.has(key)) centroidBuckets.set(key, []);
        centroidBuckets.get(key).push(groupId);
    }

    // Create one chip label marker per group
    for (const [groupId, { territory, items, pts, sourceStageNo }] of byGroupId) {
        if (!pts.length) continue;
        const hasSpawnData = !!getSpawnInfo(sourceStageNo, groupId);
        if (_enemyDataReady && !hasSpawnData) continue;
        if (!_enemyDataReady) {
            const hasRealEnemies = items.some(it => {
                const em = it.spawn.EmName;
                return em && em !== 'em000000' && em !== '';
            });
            if (!hasRealEnemies) continue;
        }
        const color = groupBorderColor(parseInt(groupId, 10));
        const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
        const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;

        // Offset chip vertically if multiple groups share the same centroid
        const bucketKey = `${Math.round(cx)}:${Math.round(cy)}`;
        const bucket    = centroidBuckets.get(bucketKey);
        const slotIdx   = bucket.indexOf(groupId);
        const yOffset   = 10 + slotIdx * 20;

        const chipIcon    = makeChipIcon(groupId, color, items.length, false, yOffset);
        const labelMarker = L.marker(xy(cx, cy), { icon: chipIcon, zIndexOffset: 100 });

        const g = { groupId, color, territory, items, pts,
                    stageNo: sourceStageNo,
                    centroid: { px: cx, py: cy }, yOffset,
                    labelMarker, detailsLayer: null, isExpanded: false, sgMarkers: {} };
        _groupStore.set(groupId, g);

        labelMarker.on('click', (e) => { L.DomEvent.stopPropagation(e); toggleGroup(groupId); });
        labelMarker.addTo(enemyLayer);
    }

    _updateExpandCollapseBtn();

    // Auto-expand all groups so enemies are visible without clicking
    _expandAllGroups();
    _applySpawnFilter();
}

// ── Landmark markers ──────────────────────────────────────────────────────────
const LANDMARK_COLORS = {
    TYPE_DOOR:       '#ffd700',
    TYPE_CAVE:       '#ff8c00',
    TYPE_BASEMENT:   '#cd853f',
    TYPE_CATACOMB:   '#9b59b6',
    TYPE_ELF_RUIN:   '#1abc9c',
    TYPE_AREA_WARP:  '#00bcd4',
    TYPE_SHRINE:     '#ffffff',
    TYPE_OUTPOST:    '#4caf50',
    TYPE_WATER_LINE: '#4fc3f7',
    TYPE_WELL:       '#81d4fa',
    TYPE_TEXT:       '#888888',
    TYPE_NONE:       '#444444',
};

// Types that clutter the map without being useful landmarks
const HIDDEN_LANDMARK_TYPES = new Set(['TYPE_TEXT', 'TYPE_WATER_LINE', 'TYPE_NONE']);

function loadLandmarks(mapName, info) {
    landmarkLayer.clearLayers();
    const entries = landmarkData[mapName];
    if (!entries) return;

    for (const lm of entries) {
        if (HIDDEN_LANDMARK_TYPES.has(lm.type)) continue;
        const latlng = worldToPixel(lm.x, lm.z, info);
        const color = LANDMARK_COLORS[lm.type] ?? '#aaaaaa';
        const label = lm.type.replace('TYPE_', '').replace(/_/g, ' ');
        L.circleMarker(latlng, {
            color,
            fillColor: color,
            fillOpacity: 0.85,
            radius: 6,
            weight: 1.5,
        })
        .bindTooltip(label, { permanent: false, direction: 'top', offset: [0, -6] })
        .addTo(landmarkLayer);
    }
}

// ── Stage connection markers ───────────────────────────────────────────────────
function loadConnections(mapName, info) {
    connectionLayer.clearLayers();
    const entries = connectionData[mapName];
    if (!entries) return;

    for (const conn of entries) {
        const latlng = worldToPixel(conn.x, conn.z, info);
        // Navigate to the destination map if we have it; otherwise try next_stage
        const navMap = (conn.to_map && mapParams[conn.to_map])
            ? conn.to_map
            : (conn.next_stage !== conn.to_stage
                ? Object.entries(mapParams).find(([, v]) => v.stages?.includes(`st${String(conn.next_stage).padStart(4, '0')}`))?.[0]
                : null);
        const hasMap = !!navMap;
        const stageId = `st${String(conn.to_stage).padStart(4, '0')}`;
        const destNameText = _lang === 'jp'
            ? (conn.name_jp || conn.name_en || `Stage ${conn.to_stage}`)
            : (conn.name_en || `Stage ${conn.to_stage}`);
        const destName = destNameText;
        const color = hasMap ? '#ff6b35' : '#666666';

        const icon = L.divIcon({
            className: '',
            html: `<div style="
                width:14px;height:14px;
                background:${color};
                border:2px solid #fff;
                border-radius:3px;
                transform:rotate(45deg);
                box-shadow:0 0 4px rgba(0,0,0,0.7);
            "></div>`,
            iconSize: [14, 14],
            iconAnchor: [7, 7],
        });

        const marker = L.marker(latlng, { icon });
        marker.bindTooltip(destName, { permanent: false, direction: 'top', offset: [0, -10] });
        if (hasMap) {
            marker.on('click', () => _zoomThenGo(latlng, () => navigateTo(navMap)));
        } else {
            marker.bindPopup(`No map data for Stage ${conn.to_stage}<br>${destName}`);
        }
        marker.addTo(connectionLayer);
    }
}

// ── Grid overlay ──────────────────────────────────────────────────────────────
// Grid unit = 10 pixels.  Major lines every GRID_MAJOR units.
// Coordinate displayed: gx = floor(pixel_x / 10), gy = floor(pixel_y_from_top / 10)
const GRID_UNIT  = 10;
const GRID_MAJOR = 50;   // major grid line every 50 units = 500 px

function pixelToGrid(px, py, imgH) {
    return [Math.floor(px / GRID_UNIT), Math.floor((imgH - py) / GRID_UNIT)];
}

function loadGrid(info) {
    gridLayer.clearLayers();
    const lineStyle   = { color: '#ffffff', weight: 0.5, opacity: 0.2, interactive: false };
    const maxGX = Math.floor(info.img_width  / GRID_UNIT);
    const maxGY = Math.floor(info.img_height / GRID_UNIT);

    // Vertical lines + X-axis labels (along top edge)
    for (let gx = 0; gx <= maxGX; gx += GRID_MAJOR) {
        const px = gx * GRID_UNIT;
        L.polyline([xy(px, 0), xy(px, info.img_height)], lineStyle).addTo(gridLayer);
        L.marker(xy(px, info.img_height), {
            icon: L.divIcon({
                className: 'grid-label',
                html: `${gx}`,
                iconSize: [40, 14],
                iconAnchor: [-2, 7],
            }),
            interactive: false,
        }).addTo(gridLayer);
    }

    // Horizontal lines + Y-axis labels (along left edge)
    for (let gy = 0; gy <= maxGY; gy += GRID_MAJOR) {
        const py = info.img_height - gy * GRID_UNIT;   // Leaflet y from bottom
        L.polyline([xy(0, py), xy(info.img_width, py)], lineStyle).addTo(gridLayer);
        L.marker(xy(0, py), {
            icon: L.divIcon({
                className: 'grid-label',
                html: `${gy}`,
                iconSize: [40, 14],
                iconAnchor: [42, 7],
            }),
            interactive: false,
        }).addTo(gridLayer);
    }
}

// ── Floor selector ────────────────────────────────────────────────────────────
let currentLayer = 0;
let _floorExplicitlySelected = false;  // true only after user clicks a floor button

function buildFloorSelector(info) {
    const el = document.getElementById('floor-selector');
    el.innerHTML = '';
    const layers = (info.layers || []).filter(l => l.img_exists);
    if (layers.length <= 1) return;

    for (const { layer, img_file } of layers) {
        const btn = document.createElement('button');
        btn.textContent = `Floor ${layer}`;
        if (layer === currentLayer) btn.classList.add('active');
        btn.addEventListener('click', () => {
            currentLayer = layer;
            _floorExplicitlySelected = true;
            swapMapImage(info, img_file);
            el.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.textContent === `Floor ${layer}`));
            // Re-filter enemy markers for the new floor (only matters on multi-floor maps)
            if (info.floor_obbs) loadEnemySpawns(info, currentStageName());
        });
        el.appendChild(btn);
    }
}

function swapMapImage(info, imgFile) {
    if (imageOverlay) imageOverlay.remove();
    const bounds = [xy(0, 0), xy(info.img_width, info.img_height)];
    imageOverlay = L.imageOverlay('images/maps/' + imgFile, bounds).addTo(leafletMap);
}

// ── Tile-layer selector (pd maps with multi-layer pieces) ─────────────────────
let _tileLayerSel = null;   // id of currently shown tile-layer image, null = merged default

function buildTileLayerSelector(info) {
    const el = document.getElementById('tile-layer-selector');
    if (!el) return;
    el.innerHTML = '';
    _tileLayerSel = null;
    const tlImages = info.tile_layer_images;
    if (!tlImages || Object.keys(tlImages).length === 0) return;

    const makeBtn = (label, key, imgFile) => {
        const btn = document.createElement('button');
        btn.textContent = label;
        if (key === null) btn.classList.add('active');
        btn.addEventListener('click', () => {
            _tileLayerSel = key;
            swapMapImage(info, imgFile);
            el.querySelectorAll('button').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
        el.appendChild(btn);
    };

    makeBtn('Merged', null, info.img_file);
    for (const [tl, imgFile] of Object.entries(tlImages).sort((a, b) => a[0] - b[0])) {
        makeBtn(`Tile L${tl}`, Number(tl), imgFile);
    }
}

// ── Piece image lightbox ──────────────────────────────────────────────────────
const _lb = (() => {
    const overlay = document.createElement('div');
    overlay.style.cssText = [
        'position:fixed;inset:0;z-index:9999',
        'background:rgba(0,0,0,0.82)',
        'display:none;align-items:center;justify-content:center;flex-direction:column',
        'gap:10px;cursor:zoom-out',
    ].join(';');

    const title = document.createElement('div');
    title.style.cssText = 'color:#ffcc44;font-family:monospace;font-size:0.85rem;font-weight:700;user-select:none';

    const img = document.createElement('img');
    img.style.cssText = 'max-width:90vw;max-height:78vh;object-fit:contain;image-rendering:pixelated;border:1px solid #0f3460';

    const nav = document.createElement('div');
    nav.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;justify-content:center;cursor:default';

    overlay.append(title, img, nav);
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => {
        if (e.target === overlay) overlay.style.display = 'none';
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') overlay.style.display = 'none'; });

    let _activeLayer = null;  // currently shown layer index (null = primary/merged)

    const layerNav = document.createElement('div');
    layerNav.style.cssText = 'display:none;gap:4px;align-items:center;cursor:default';
    overlay.insertBefore(layerNav, nav);

    function showLayer(piece, pieceIdx, layer) {
        // layer === null means "merged / as used in composite"
        _activeLayer = layer;
        let src, tag;
        if (layer === null) {
            if (piece.has_merged) {
                src = `images/maps/${piece.model}_merged.png`;
                tag = 'merged';
            } else {
                const lyr = piece.layer ?? 0;
                src = `images/maps/${piece.model}_l${lyr}.png`;
                tag = `l${lyr}`;
            }
        } else {
            src = `images/maps/${piece.model}_l${layer}.png`;
            tag = `l${layer}`;
        }
        title.textContent = `${pieceIdx}: ${piece.model}_${tag}.png`;
        img.src = src;
        layerNav.querySelectorAll('button').forEach(btn => {
            const active = String(btn.dataset.layer) === String(layer);
            btn.style.background  = active ? '#4a90d9' : '#0f3460';
            btn.style.borderColor = active ? '#4a90d9' : '#1a4a7a';
            btn.style.color       = active ? '#fff'    : '#ccd';
        });
    }

    function showPiece(piece, idx) {
        // Build layer sub-buttons when the piece has multiple layers
        const allLayers = piece.layers ?? [piece.layer ?? 0];
        if (allLayers.length > 1) {
            layerNav.innerHTML = '';
            layerNav.style.display = 'flex';
            const label = document.createElement('span');
            label.textContent = 'Layers:';
            label.style.cssText = 'color:#888;font-family:monospace;font-size:0.75rem';
            layerNav.appendChild(label);
            // "Composite" button = primary layer image (what's used in the map)
            const btnC = document.createElement('button');
            btnC.textContent = 'composite';
            btnC.dataset.layer = 'null';
            btnC.style.cssText = 'background:#0f3460;color:#ccd;border:1px solid #1a4a7a;border-radius:4px;padding:2px 7px;font-size:0.72rem;font-family:monospace;cursor:pointer';
            btnC.addEventListener('click', e => { e.stopPropagation(); showLayer(piece, idx, null); });
            layerNav.appendChild(btnC);
            // One button per individual layer
            for (const lyr of allLayers) {
                const btn = document.createElement('button');
                btn.textContent = `l${lyr}`;
                btn.dataset.layer = lyr;
                btn.style.cssText = 'background:#0f3460;color:#ccd;border:1px solid #1a4a7a;border-radius:4px;padding:2px 7px;font-size:0.72rem;font-family:monospace;cursor:pointer';
                btn.addEventListener('click', e => { e.stopPropagation(); showLayer(piece, idx, lyr); });
                layerNav.appendChild(btn);
            }
        } else {
            layerNav.style.display = 'none';
        }
        // Update active state on piece nav chips
        nav.querySelectorAll('button').forEach((btn, i) => {
            btn.style.background  = i === idx ? '#4a90d9' : '#0f3460';
            btn.style.borderColor = i === idx ? '#4a90d9' : '#1a4a7a';
            btn.style.color       = i === idx ? '#fff'    : '#ccd';
        });
        showLayer(piece, idx, null);  // default: show composite (primary layer)
    }

    return {
        show(pieces, idx) {
            // Build piece nav buttons
            nav.innerHTML = '';
            pieces.forEach((p, i) => {
                const btn = document.createElement('button');
                btn.textContent = `${i}: ${p.model.replace(/^pd\d+_/, '')}`;
                btn.style.cssText = [
                    'background:#0f3460;color:#ccd;border:1px solid #1a4a7a',
                    'border-radius:4px;padding:3px 8px;font-size:0.75rem',
                    'font-family:monospace;cursor:pointer',
                ].join(';');
                btn.addEventListener('click', e => { e.stopPropagation(); showPiece(p, i); });
                nav.appendChild(btn);
            });
            showPiece(pieces[idx], idx);
            overlay.style.display = 'flex';
        },
    };
})();

// ── Pd piece boundaries ───────────────────────────────────────────────────────
function loadPdBoundaries(info) {
    pdBoundaryLayer.clearLayers();
    if (!info.pd_pieces) return;
    const pieces = info.pd_pieces;
    pieces.forEach((piece, i) => {
        // Seam: entrance of this piece at the bottom of its slot
        const png_y = piece.pixel_y_entrance;
        const py = info.img_height - png_y;   // lat (Leaflet y from bottom)
        const label = piece.model.replace(/^pd\d+_/, '');
        const line = L.polyline(
            [xy(0, py), xy(info.img_width, py)],
            { color: '#ffcc44', weight: 1, opacity: 0.7, dashArray: '4 4', interactive: false }
        );
        const marker = L.marker(xy(info.img_width, py), {
            icon: L.divIcon({
                className: 'pd-label pd-label-btn',
                html: `${i}: ${label}`,
                iconSize: [80, 14],
                iconAnchor: [-4, 7],
            }),
            interactive: true,
        });
        marker.on('click', () => _lb.show(pieces, i));
        pdBoundaryLayer.addLayer(line);
        pdBoundaryLayer.addLayer(marker);
    });
}

// ── Gathering nodes ────────────────────────────────────────────────────────────
// GatheringType → icon config
// Type 30 = shop/warp marker (UnitId 520170) — skip, no item drops
const GATHER_TYPE_MAP = {
    0:  'gather', 1:  'gather', 2:  'gather', 5:  'gather', 6:  'gather',
    8:  'ore',    9:  'gather', 12: 'ore',    13: 'ore',    15: 'ore',
    16: 'gather', 17: 'gather', 18: 'ore',    19: 'gather', 20: 'gather',
    21: 'gather', 23: 'gather', 24: 'gather', 25: 'rare',   26: 'gather',
    27: 'ore',    28: 'ore',    29: 'gather', 31: 'chest',  32: 'chest',
    33: 'gather', 34: 'gather', 36: 'special',
};
const SKIP_GATHER_TYPES = new Set([30]); // shop/warp, no items

const GATHER_ICONS = {
    gather:  { svg: `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="9" fill="#1a3d1a" stroke="#6dbf67" stroke-width="1.5"/><path d="M10 4C7 7 7 10 10 14C13 10 13 7 10 4Z" fill="#6dbf67"/><path d="M6 9C8 8 10 10 12 9" fill="none" stroke="#5aaa55" stroke-width="1"/></svg>`, color: '#6dbf67', label: 'Gathering' },
    rare:    { svg: `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="9" fill="#0d2a3d" stroke="#67b5df" stroke-width="1.5"/><polygon points="10,3 12,8 17,8 13,12 14.5,17 10,14 5.5,17 7,12 3,8 8,8" fill="#67b5df"/></svg>`, color: '#67b5df', label: 'Rare Gather' },
    chest:   { svg: `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="9" fill="#3a2800" stroke="#c8a84b" stroke-width="1.5"/><rect x="5" y="8" width="10" height="6" rx="1" fill="#c8a84b"/><rect x="5" y="6" width="10" height="4" rx="1" fill="#9a7a30"/><rect x="8.5" y="10" width="3" height="2" rx="0.5" fill="#3a2800"/></svg>`, color: '#c8a84b', label: 'Chest' },
    ore:     { svg: `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="9" fill="#1e1230" stroke="#bf88df" stroke-width="1.5"/><polygon points="10,5 14,9 13,14 7,14 6,9" fill="#bf88df" opacity="0.9"/><polygon points="10,7 12.5,10 11,13 9,13 7.5,10" fill="#7a44af"/></svg>`, color: '#bf88df', label: 'Ore' },
    special: { svg: `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="9" fill="#3a1400" stroke="#ff8040" stroke-width="1.5"/><text x="10" y="15" text-anchor="middle" font-size="12" fill="#ff8040" font-weight="bold">!</text></svg>`, color: '#ff8040', label: 'Special' },
};

function _makeGatherIcon(type) {
    const def = GATHER_ICONS[type] || GATHER_ICONS.gather;
    return L.divIcon({
        className: '',
        html: `<div class="gather-marker">${def.svg}</div>`,
        iconSize:   [20, 20],
        iconAnchor: [10, 10],
        popupAnchor:[0, -12],
    });
}

function loadGathering(info, stid = null) {
    gatheringLayer.clearLayers();
    if (!document.getElementById('layer-gathering')?.checked) return;
    if (!info.stages?.length) return;

    const stagesToLoad = (stid && info.stages.includes(stid)) ? [stid] : info.stages;

    for (const stageId of stagesToLoad) {
        const sno   = parseInt(stageId.slice(2), 10);
        const sid   = _snoToSid[sno];
        const spots = _gatherSpots[String(sno)];
        if (!spots) continue;

        // Build item lookup for this stage: groupNo:posId → node data
        const stageItems = _gatherChannelData[String(sid)] || {};

        for (const spot of spots) {
            // Skip shop/warp markers (no items)
            if (SKIP_GATHER_TYPES.has(spot.GatheringType)) continue;
            // Skip zero-position placeholders
            if (spot.Position.x === 0 && spot.Position.z === 0) continue;

            const { x, z }  = spot.Position;
            const latlng     = worldToPixel(x, z, info);
            const nodeType   = GATHER_TYPE_MAP[spot.GatheringType] || 'gather';
            const icon       = _makeGatherIcon(nodeType);
            const typeDef    = GATHER_ICONS[nodeType];

            // Look up items from channel gathering data
            const groupItems = stageItems[String(spot.GroupNo)];
            const posItems   = groupItems?.[String(spot.PosId)];
            const items      = posItems?.i || [];

            // If item filter active, skip nodes that don't contain the item
            if (_gatherItemFilter !== null && !items.some(it => it.id === _gatherItemFilter)) continue;

            const itemRows = items.map(it => {
                const name = getItemName(it.id, _lang);
                const qty  = it.qty[0] === it.qty[1]
                    ? (it.qty[1] > 0 ? ` ×${it.qty[1]}` : '')
                    : ` ×${it.qty[0]}–${it.qty[1]}`;
                return `<div class="pp-drop"><span class="pp-drop-name">${name}${qty}</span></div>`;
            }).join('');

            const tooltipText = items.length
                ? items.map(it => getItemName(it.id, _lang)).join(', ')
                : typeDef.label;

            const popupHtml = `
<div class="dd-popup">
  <div class="dd-popup-top"><span class="pp-sg-badge" style="background:${typeDef.color};color:#111">${typeDef.label}</span></div>
  ${items.length ? `<div class="dd-drops"><div class="dd-drops-title">Items</div>${itemRows}</div>` : `<div style="font-size:0.78rem;color:var(--text-dim,#888);margin-top:4px">No item data</div>`}
</div>`;

            L.marker(latlng, { icon })
                .bindPopup(popupHtml)
                .bindTooltip(tooltipText, { direction: 'top', offset: [0, -12] })
                .addTo(gatheringLayer);
        }
    }
}

// ── Map loader ────────────────────────────────────────────────────────────────
function resetView() {
    const info = mapParams[_loadedMapName];
    if (!info) return;
    if (info.img_exists) {
        _glideToBounds([xy(0, 0), xy(info.img_width, info.img_height)]);
    } else {
        _glideTo(xy(info.img_width / 2, info.img_height / 2), 0);
    }
}

// ── NPC / Shop markers ────────────────────────────────────────────────────────
const NPC_TYPE_ICONS = {
    'Shop':       { emoji: '🛒', color: '#c8a84b' },
    'Equipment':  { emoji: '⚔',  color: '#b87333' },
    'Inn':        { emoji: '🏠', color: '#6dbb55' },
    'Storage':    { emoji: '📦', color: '#8888cc' },
    'Craft':      { emoji: '🔨', color: '#cc8844' },
    'Dye':        { emoji: '🎨', color: '#cc55cc' },
    'Rift Shop':  { emoji: '💠', color: '#55aaee' },
    'Pawn Guild': { emoji: '🤝', color: '#ddbb44' },
    'Special':    { emoji: '⭐', color: '#ffffff' },
    'NPC':        { emoji: '👤', color: '#aaaaaa' },
};

function loadNpcShops(info, stid = null) {
    npcLayer.clearLayers();
    if (!info.stages?.length) return;
    const stagesToLoad = (stid && info.stages.includes(stid)) ? [stid] : info.stages;

    for (const stageId of stagesToLoad) {
        const sno  = parseInt(stageId.slice(2), 10);
        const npcs = npcShopsData[String(sno)];
        if (!npcs) continue;

        for (const npc of npcs) {
            const latlng = worldToPixel(npc.x, npc.z, info);
            const { emoji, color } = NPC_TYPE_ICONS[npc.t] || NPC_TYPE_ICONS['NPC'];
            const icon = L.divIcon({
                className: '',
                html: `<div style="font-size:14px;line-height:1;filter:drop-shadow(0 1px 2px #000a)">${emoji}</div>`,
                iconSize:   [18, 18],
                iconAnchor: [9, 9],
                popupAnchor:[0, -14],
            });

            // Build shop items list for popup - all items with price + currency
            const itemEntries = npc.sid ? (_shopItems[String(npc.sid)] || []) : [];
            const itemRows = itemEntries.map(([id, price, currency]) => {
                const name = getItemName(id, _lang);
                const priceStr = price > 0 ? `<span class="pp-rate" style="color:var(--gold,#c8a84b);min-width:unset;margin-left:auto;white-space:nowrap">${price.toLocaleString()} ${currency}</span>` : '';
                return `<div class="pp-drop"><span class="pp-drop-name">${name}</span>${priceStr}</div>`;
            }).join('');

            const popupHtml = `
<div class="dd-popup">
  <div class="dd-popup-top"><span class="pp-sg-badge" style="background:${color};color:#111">${emoji} ${npc.t}</span></div>
  <div class="dd-popup-name">${_lang === 'jp' ? (npc.nj || npc.n) : npc.n}</div>
  ${itemRows ? `<div class="dd-drops" style="max-height:260px;overflow-y:auto"><div class="dd-drops-title">Items (${itemEntries.length})</div>${itemRows}</div>` : '<div style="font-size:0.78rem;color:var(--text-dim,#888);margin-top:4px">No items</div>'}
</div>`;

            L.marker(latlng, { icon })
                .bindTooltip(`${_lang === 'jp' ? (npc.nj || npc.n) : npc.n} (${npc.t})`, { direction: 'top', offset: [0, -10] })
                .bindPopup(popupHtml)
                .addTo(npcLayer);
        }
    }
}

// ── Area / Spot name labels ───────────────────────────────────────────────────
function loadAreaLabels(info) {
    areaLabelLayer.clearLayers();
    const labels = info.stage_labels;
    if (!labels?.length) return;

    for (const label of labels) {
        const latlng = worldToPixel(label.x, label.z, info);
        const fontSize = label.radius > 30000 ? '0.85rem'
                       : label.radius > 8000  ? '0.72rem' : '0.6rem';
        const icon = L.divIcon({
            className: '',
            html: `<div class="area-label" style="font-size:${fontSize}">${_lang === 'jp' ? (label.name_jp || label.name) : label.name}</div>`,
            iconSize:   [0, 0],
            iconAnchor: [0, 0],
        });
        L.marker(latlng, { icon, interactive: false }).addTo(areaLabelLayer);
    }
}

function loadMap(mapName) {
    const info = mapParams[mapName];
    if (!info) return;

    _loadedMapName = mapName;
    _loadedStid = currentStageName();
    currentLayer = 0;
    _floorExplicitlySelected = false;

    // Update title
    const stid = currentStageName();
    const baseName = _lang === 'jp'
        ? (info.name_jp || splitPascalCase(info.name_en || mapName))
        : (info.name_en ? splitPascalCase(info.name_en) : mapName);
    const title = baseName;
    document.getElementById('map-title').textContent = title;
    document.title = `${title} — DDON Maps`;

    // Replace image overlay
    if (imageOverlay) imageOverlay.remove();
    const savedView = parseHash().view;
    if (info.img_exists) {
        const bounds = [xy(0, 0), xy(info.img_width, info.img_height)];
        imageOverlay = L.imageOverlay('./maps/' + info.img_file, bounds).addTo(leafletMap);
        _fadeIn(imageOverlay);
        if (savedView) {
            leafletMap.setView(savedView.center, savedView.zoom);
        } else {
            leafletMap.fitBounds(bounds);
        }
    } else {
        imageOverlay = null;
        leafletMap.setView(xy(info.img_width / 2, info.img_height / 2), 0);
    }

    // Build floor selector for multi-floor maps
    buildFloorSelector(info);
    buildTileLayerSelector(info);

    // Reload layers
    loadGrid(info);
    loadPdBoundaries(info);
    loadLandmarks(mapName, info);
    loadConnections(mapName, info);
    // Read openGroups BEFORE loadEnemySpawns — that function calls _updateExpandCollapseBtn
    // → updateLayersInHash which would overwrite the hash (erasing the group list) if read after.
    const { openGroups } = parseHash();

    loadEnemySpawns(info, currentStageName());
    loadGathering(info, currentStageName());
    loadNpcShops(info, currentStageName());
    if (!leafletMap.hasLayer(npcLayer)) leafletMap.addLayer(npcLayer);
    loadAreaLabels(info);
    if (!leafletMap.hasLayer(areaLabelLayer)) leafletMap.addLayer(areaLabelLayer);

    if (openGroups?.length) {
        for (const id of openGroups) if (_groupStore.has(id)) _expandGroupCore(_groupStore.get(id));
        _updateExpandCollapseBtn();
        reapplySpread();
    }
}

// ── Coordinate readout ────────────────────────────────────────────────────────
// Shows pixel and world coordinates under the cursor, useful for calibration.
(function () {
    const el = document.getElementById('coord-display');
    if (!el) return;

    let currentInfo = null;

    // Keep a reference to the current map info so we can invert the transform
    window._setCurrentInfo = (info) => { currentInfo = info; };

    leafletMap.on('mousemove', (e) => {
        if (!currentInfo) return;
        const px = e.latlng.lng;
        const py = e.latlng.lat;
        const wx = (px - currentInfo.center_x) / currentInfo.scale;
        let wz;
        if (currentInfo.pd_pieces?.length) {
            const png_y = currentInfo.img_height - py;
            const pieces = currentInfo.pd_pieces;
            let piece = pieces[0];
            for (const p of pieces) {
                if (png_y >= p.pixel_y_start && png_y <= p.pixel_y_entrance) {
                    piece = p; break;
                }
            }
            // t=0 at entrance (pixel_y_entrance/bottom), t=1 at deepest visible (pixel_y_start/top)
            const t = piece.pixel_height > 0 ? (piece.pixel_y_entrance - png_y) / piece.pixel_height : 0;
            const fsz = piece.full_size ?? piece.size;
            wz = piece.connect_z + t * fsz;  // full_size → maps full Z range
        } else {
            const scaleZ = currentInfo.scale_z ?? currentInfo.scale;
            wz = ((currentInfo.img_height - currentInfo.center_y) - py) / scaleZ;
        }
        const [gx, gy] = pixelToGrid(px, py, currentInfo.img_height);
        el.textContent = `(${gx}, ${gy})   world (${wx.toFixed(0)}, ${wz.toFixed(0)})`;
    });

    leafletMap.on('mouseout', () => { el.textContent = ''; });
})();

// Patch loadMap to keep currentInfo updated
const _origLoadMap = loadMap;
loadMap = function (mapName) {
    _origLoadMap(mapName);
    if (window._setCurrentInfo) window._setCurrentInfo(mapParams[mapName]);
};

// ── Init ──────────────────────────────────────────────────────────────────────
buildSidebar();
loadMap(currentMapName());

// Gathering layer toggle
document.getElementById('layer-gathering')?.addEventListener('change', e => {
    if (e.target.checked) {
        const info = mapParams[_loadedMapName];
        if (info) loadGathering(info, _loadedStid);
    } else {
        gatheringLayer.clearLayers();
    }
    saveLayerPrefs();
});

// NPC layer toggle
document.getElementById('layer-npcs')?.addEventListener('change', e => {
    if (e.target.checked) {
        const info = mapParams[_loadedMapName];
        if (info) {
            loadNpcShops(info, _loadedStid);
            leafletMap.addLayer(npcLayer);
        }
    } else {
        npcLayer.clearLayers();
        leafletMap.removeLayer(npcLayer);
    }
});

// Area labels toggle
document.getElementById('layer-arealabels')?.addEventListener('change', e => {
    if (e.target.checked) {
        const info = mapParams[_loadedMapName];
        if (info) {
            loadAreaLabels(info);
            leafletMap.addLayer(areaLabelLayer);
        }
    } else {
        areaLabelLayer.clearLayers();
        leafletMap.removeLayer(areaLabelLayer);
    }
});

// Search mode tabs
document.querySelectorAll('.search-tab').forEach(btn =>
    btn.addEventListener('click', () => setSearchMode(btn.dataset.mode)));

// Lang buttons
document.querySelectorAll('.lang-btn').forEach(btn =>
    btn.addEventListener('click', () => setLang(btn.dataset.lang)));

// Spawn time filter
document.querySelectorAll('.filter-time-btn').forEach(btn =>
    btn.addEventListener('click', () => setSpawnFilter('time', btn.dataset.time)));

// Type toggles
document.querySelectorAll('.filter-toggle-btn').forEach(btn =>
    btn.addEventListener('click', () => setSpawnFilter(btn.dataset.filter, !_spawnFilter[btn.dataset.filter])));

// Enemy name search
document.getElementById('enemy-search')?.addEventListener('input', e => {
    _enemySearchText = e.target.value.toLowerCase().trim();
    _applySpawnFilter();
});

// Channel selector
document.querySelectorAll('.channel-btn').forEach(btn =>
    btn.addEventListener('click', () => switchChannel(btn.dataset.channel)));

// Init UI state
(function () {
    const l = _lang;
    document.querySelectorAll('.channel-btn').forEach(b => b.classList.toggle('active', b.dataset.channel===_activeChannel));
    _updateFilterUI();
    // Apply language translations on load (incl. JP if stored)
    setLang(l);
})();
