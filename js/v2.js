/* =========================================================
   DDON WIKI V2 – FULL CLEAN STABLE BUILD
========================================================= */

const DATA = {};

const DEBUG = false;

const SPAWN_CHANNELS = [
    { label: "Normal Channel", key: "EnemySpawnNormal" },
    { label: "Boss Rush Channel", key: "EnemySpawnBR" },
    { label: "Custom Channel", key: "EnemySpawnCustom" }
];

const GATHERING_CHANNELS = [
    { label: "Normal Channel", key: "GatheringNormal" },
    { label: "Boss Rush Channel", key: "GatheringBR" },
    { label: "Custom Channel", key: "GatheringCustom" }
];

const SHOP_CHANNELS = [
    { label: "Normal Channel", key: "ShopsNormal" },
    { label: "Boss Rush Channel", key: "ShopsBR" },
    { label: "Custom Channel", key: "ShopsCustom" }
];

let currentTab = "monster";

// Im Wiki ausgeblendete Gegner (wie auf der Karte): Hydra-Kopf-Einheiten
const WIKI_HIDDEN_ENEMIES = new Set(["0x020607"]);
function isHiddenEnemy(id) {
    const n = Number(id);
    if (isNaN(n)) return false;
    return WIKI_HIDDEN_ENEMIES.has("0x" + n.toString(16).padStart(6, "0"));
}
let currentQuestCategory = "All";
let currentLanguage = "en"; // en oder jp
let currentChannelFilter = "all";

const UI = {
    en: {
        tabs: {
            monster: "Monsters",
            item: "Items",
            stage: "Stages",
            shop: "Shops",
            special: "Special",
            gathering: "Gathering",
            quest: "Quests",
            crafting: "Crafting",
            craftingPlus: "Crafting+"
        },
        search: "Search...",
        droppedBy: "Dropped By",
        soldIn: "Sold In Shops",
        exchangedAt: "Exchanged At",
        gatheredAt: "Gathered At",
        craftedFrom: "Crafted From",
        gradeUpFrom: "Grade Up From",
        gradeUpTo: "Grades Up To",
        usedToCraft: "Used To Craft",
        usedForGradeUp: "Used For Grade Up",
        showAll: "Show all",
        rewards: "Rewards",
        baseLevel: "Base Level",
        unknown: "Unknown",
        exp: "EXP"
    },

    jp: {
        tabs: {
            monster: "モンスター",
            item: "アイテム",
            stage: "ステージ",
            shop: "ショップ",
            special: "特別交換",
            gathering: "採集",
            quest: "クエスト",
            crafting: "クラフト",
            craftingPlus: "強化",
            map: "インタラクティブマップ"
        },
        search: "検索...",
        droppedBy: "ドロップ元",
        soldIn: "販売ショップ",
        exchangedAt: "交換場所",
        gatheredAt: "採集場所",
        craftedFrom: "素材",
        gradeUpFrom: "強化元",
        gradeUpTo: "強化先",
        usedToCraft: "クラフトの素材として使用",
        usedForGradeUp: "強化の素材として使用",
        showAll: "すべて表示",
        rewards: "報酬",
        baseLevel: "基本レベル",
        unknown: "不明",
        exp: "経験値"
    }
};

function updateUI() {

    const t = UI[currentLanguage];

    // Tabs
    document.querySelectorAll(".tabs button").forEach(btn => {
        const key = btn.dataset.tab;
        if (t.tabs[key])
            btn.textContent = t.tabs[key];
    });

    // Search Placeholder
    const search = document.getElementById("searchBox");
    if (search)
        search.placeholder = t.search;
}

const WALLET_TYPES = {
    0:  { en:"None", jp:"なし", color:"#888888" },

    1:  { en:"Gold", jp:"ゴールド", color:"#FFD700" },             // Gelb
    2:  { en:"Rift Points", jp:"リム", color:"#0A1E6A" },         // Dunkelblau
    3:  { en:"Blood Orbs", jp:"ブラッドオーブ", color:"#8B0000" }, // Dunkelrot
    4:  { en:"Silver Tickets", jp:"シルバーチケット", color:"#C0C0C0" }, // Silber
    5:  { en:"Golden Gemstones", jp:"ゴールドジェムストーン", color:"#D4AF37" }, // Gold

    6:  { en:"Rental Points", jp:"レンタルポイント", color:"#87CEFA" }, // Hellblau
    7:  { en:"Reset Job Points", jp:"ジョブポイント初期化", color:"#FFFFFF" }, 
    8:  { en:"Reset Craft Skills", jp:"クラフトスキル初期化", color:"#FFFFFF" },
    9:  { en:"High Orbs", jp:"ハイオーブ", color:"#800080" }, // Lila

    10: { en:"Dominion Points", jp:"ドミニオンポイント", color:"#FFFFFF" },
    11: { en:"Adventure Pass Points", jp:"アドベンチャーパスポイント", color:"#FFFFFF" },
    12: { en:"Custom Made Service Tickets", jp:"カスタムメイド券", color:"#FFFFFF" },
    13: { en:"Bitterblack Maze Reset Tickets", jp:"黒呪の迷宮リセット券", color:"#FFFFFF" },

    14: { en:"Golden Dragon Marks", jp:"金竜印", color:"#B87333" }, // Goldrot
    15: { en:"Silver Dragon Marks", jp:"銀竜印", color:"#A0522D" }, // Silberrot
    16: { en:"Red Dragon Marks", jp:"赤竜印", color:"#FF0000" }     // Rot
};

function getWalletDisplay(walletType) {

    const type = Number(walletType); 

    const wallet = WALLET_TYPES[type] || WALLET_TYPES[1];

    return `
        <span style="
            color:${wallet.color};
            font-weight:600;
            text-shadow:0 0 6px ${wallet.color}55;
        ">
            ${wallet[currentLanguage]}
        </span>
    `;
}

/* =========================================================
   LOAD DATA
========================================================= */

async function loadJSON(name, path) {
    try {
        const res = await fetch(path);

        if (DEBUG)
            console.log("Loading:", path, "Status:", res.status);

        const text = await res.text();

        if (DEBUG)
            console.log("Raw response for", name, ":", text.slice(0,100));

        DATA[name] = JSON.parse(text);

        if (DEBUG)
            console.log(name, "loaded keys:", Object.keys(DATA[name]).length);

    } catch (e) {
        console.error("FAILED loading", path, e);
        DATA[name] = {};
    }
}

async function loadCSV(name, path) {
    try {
        const res = await fetch(path);
        const text = await res.text();
        DATA[name] = text.split("\n").slice(1).map(r => r.split(","));
    } catch {
        DATA[name] = [];
    }
}

async function loadAll() {

    await loadJSON("EnemySpawnNormal", "/datas/EnemySpawn.json");
    await loadJSON("EnemySpawnBR", "/datas/EnemySpawnBR.json");
    await loadJSON("EnemySpawnCustom", "/datas/EnemySpawnCustom.json");
    await loadJSON("EnemyNames", "/datas/enemy-names.json");
    await loadJSON("NamedParams", "/datas/named_param_ndp.json");
    await loadJSON("StageNames", "/datas/stage-names.json");
    await loadJSON("Items", "/datas/item_names.json");
    await loadJSON("ShopsNormal", "/datas/Shop.json");
	await loadJSON("ShopsBR", "/datas/ShopBR.json");
	await loadJSON("ShopsCustom", "/datas/ShopCustom.json");
    await loadCSV("NpcNamesRaw", "/datas/npc_names.csv");
	await loadCSV("MapDimensions", "/maps/dimensions.csv");
    await loadJSON("ShopFunctions", "/datas/shops_function.json");
    await loadJSON("Special", "/datas/SpecialShops.json");
    await loadJSON("Crafting", "/datas/CraftingRecipes.json");
    await loadJSON("CraftingPlus", "/datas/CraftingRecipesGradeUp.json");
    await loadCSV("GatheringNormal", "/datas/GatheringItem.csv");
    await loadCSV("GatheringBR", "/datas/GatheringItemBR.csv");
    await loadCSV("GatheringCustom", "/datas/GatheringItemCustom.csv");

    await loadQuests();

    buildItemMap();
    buildNpcMap();       // ✅ hier
    buildShopNpcMap();   // ✅ hier

    router();
}

loadAll();

/* =========================================================
   QUEST LOADER
========================================================= */

async function loadQuests() {
    try {
        // Bundle zuerst (eine Anfrage statt tausend)
        try {
            const b = await fetch("questwiki/all.json");
            if (b.ok) {
                const all = await b.json();
                DATA.Quests = all.map(q => { q._fileId = (q._file || "").replace(".json",""); return q; });
                return;
            }
        } catch {}

        const res = await fetch("questwiki/index.json");
        const list = await res.json();
        DATA.Quests = [];

        for (const file of list) {
            const r = await fetch("questwiki/" + file);
            const json = await r.json();

            // 🔥 Dateiname als eindeutige ID speichern
            json._fileId = file.replace(".json","");

            DATA.Quests.push(json);
        }
    } catch {
        DATA.Quests = [];
    }
}

/* =========================================================
   HELPERS
========================================================= */

function getItemName(id) {

    const found = DATA._itemMap?.[String(id)];
    if (!found) return String(id);

    if (typeof found === "string")
        return found;

    if (currentLanguage === "jp" && found.old)
        return String(found.old);

    if (found.new)
        return String(found.new);

    return String(id);
}

function getEnemyName(id) {

    let num = Number(id);

    if (isNaN(num)) return id;

    const hexUpper = "0x" + num.toString(16).padStart(6, "0").toUpperCase();
    const hexLower = hexUpper.toLowerCase();

    const enemy =
        DATA.EnemyNames?.[hexUpper] ||
        DATA.EnemyNames?.[hexLower];

    if (!enemy) return hexUpper;

    if (typeof enemy === "string")
        return enemy;

    if (currentLanguage === "jp" && enemy.jp)
        return enemy.jp;

    return enemy.en || hexUpper;
}

function getNamedEnemyName(id, ndpId) {
    const base = getEnemyName(id);
    if (!ndpId || ndpId === "0") return base;
    if (!DATA._ndp) {
        DATA._ndp = {};
        (DATA.NamedParams?.namedParamList || []).forEach(p => DATA._ndp[p.ID] = p);
    }
    const p = DATA._ndp[Number(ndpId)];
    if (!p) return base;
    const n = (currentLanguage === "jp" && p.NameJP && p.NameJP.trim() && p.NameJP !== "\u200b") ? p.NameJP.trim() : (p.Name || "").trim();
    if (!n) return base;
    if (p.TypeName === "NAMED_TYPE_REPLACE") return n;
    if (p.TypeName === "NAMED_TYPE_PREFIX") return n + " " + base;
    if (p.TypeName === "NAMED_TYPE_SUFFIX") return base + " " + n;
    return base;
}

function getStageName(id) {

    if (id === undefined || id === null) return "";

    const key = String(Number(id)); // wichtig: dezimaler Key

    const stage = DATA.StageNames?.[key];

    if (!stage) return key;

    if (typeof stage === "string")
        return stage;

    if (currentLanguage === "jp" && stage.jp)
        return stage.jp;

    return stage.en || key;
}

function getQuestName(q) {

    if (!q.comment) return "";

    // alter Stil (String)
    if (typeof q.comment === "string")
        return q.comment;

    // neuer Stil (Objekt)
    if (currentLanguage === "jp" && q.comment.jp)
        return q.comment.jp;

    return q.comment.en || "";
}

function getChannelBadge(channelLabel) {

    let cls = "badge-normal";

    if (channelLabel.includes("Boss"))
        cls = "badge-br";

    if (channelLabel.includes("Collab"))
        cls = "badge-collab";

    if (channelLabel.includes("Custom"))
        cls = "badge-custom";

    return `<div class="channel-badge ${cls}">${channelLabel}</div>`;
}


function card(title, html) {
    return `
        <div class="card">
            <div class="card-title">${title}</div>
            <div class="card-body">
                ${html || ""}
            </div>
        </div>
    `;
}

function buildItemMap() {
    DATA._itemMap = {};

    DATA.Items?.item?.forEach(i => {
        DATA._itemMap[String(i.id)] = i;
    });
}

function getNpcName(id) {

    const npc = DATA._npcMap?.[String(id)];

    if (!npc) return "NPC " + id;

    if (currentLanguage === "jp" && npc.jp)
        return npc.jp;

    return npc.en || id;
}

function buildNpcMap() {

    DATA._npcMap = {};

    DATA.NpcNamesRaw?.forEach(row => {

        if (!row || row.length < 3) return;

        const raw = row[0];
        if (!raw) return;

        const id = raw.replace("NPC_NAME_", "").trim();

        DATA._npcMap[id] = {
            en: row[1]?.trim(),
            jp: row[2]?.trim()
        };
    });
}

function buildShopNpcMap() {

    DATA._shopNpcMap = {};

    if (!DATA.ShopFunctions) return;

    Object.values(DATA.ShopFunctions).forEach(list => {

        list.forEach(entry => {

            const shopId = String(entry.ShopId);
            const npcId = String(entry.NpcId);

            if (!DATA._shopNpcMap[shopId])
                DATA._shopNpcMap[shopId] = new Set();

            DATA._shopNpcMap[shopId].add(npcId);
        });
    });
}

function getShopNames(shopId) {

    const npcSet = DATA._shopNpcMap?.[String(shopId)];
    if (!npcSet) return [];

    const names = [];

    npcSet.forEach(npcId => {
        names.push(getNpcName(npcId));
    });

    return names;
}

/* =========================================================
   ROUTING
========================================================= */

function navigate(url) {
    history.pushState({}, "", url);
    router();
}

window.addEventListener("popstate", router);

function router() {

    updateUI(); // 🔥 DAS FEHLT

    const p = new URLSearchParams(window.location.search);

    if (p.has("monster")) return openMonster(p.get("monster"));
    if (p.has("item")) return openItem(p.get("item"));
    if (p.has("stage")) return openStage(p.get("stage"));
    if (p.has("shop")) return openShop(p.get("shop"));
    if (p.has("quest")) return openQuest(p.get("quest"));

    renderHome();
}

/* =========================================================
   TAB SWITCH
========================================================= */

document.querySelectorAll(".tabs button").forEach(btn => {
    btn.onclick = () => {
        if (btn.dataset.tab === "map") {
            window.open("map.html", "_blank");
            return;
        }
        document.querySelectorAll(".tabs button")
            .forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentTab = btn.dataset.tab;
        navigate("?");
    };
});

/* =========================================================
   SEARCH LISTENER
========================================================= */

function tokenMatch(text, query) {
    if (!query) return true;
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const t = (text || '').toLowerCase();
    return tokens.every(tok => t.includes(tok));
}



let searchTimeout = null; // fehlte -> Suche warf "searchTimeout is not defined"
document.getElementById("searchBox")
?.addEventListener("input", () => {

    clearTimeout(searchTimeout);

    searchTimeout = setTimeout(() => {
        renderHome();
    }, 250); // wartet 250ms nach dem Tippen
});
	
document.getElementById("languageSelect")
?.addEventListener("change", (e) => {
    currentLanguage = e.target.value;
    router(); // 🔥 wichtig!
});

document.getElementById("channelSelect")
?.addEventListener("change", (e) => {
    currentChannelFilter = e.target.value;
    router();
});

/* =========================================================
   HOME
========================================================= */

function renderHome() {

    const filter =
        document.getElementById("searchBox")
        ?.value?.toLowerCase() || "";

    if (currentTab === "monster") return renderMonsters(filter);
    if (currentTab === "item") return renderItems(filter);
    if (currentTab === "stage") return renderStages(filter);
    if (currentTab === "shop") return renderShops(filter);
    if (currentTab === "special") return renderSpecial(filter);
    if (currentTab === "gathering") return renderGathering(filter);
    if (currentTab === "quest") return renderQuests(filter);
    if (currentTab === "crafting") return renderCrafting(filter);
    if (currentTab === "craftingPlus") return renderCraftingPlus(filter);
    if (currentTab === "map") return renderMap();
}

/* =========================================================
   MONSTERS
========================================================= */

function renderMonsters(filter="") {

    const ids = new Set();
    const namedVariants = new Map();

    SPAWN_CHANNELS.forEach(channel => {

    if (
        currentChannelFilter !== "all" &&
        currentChannelFilter !== channel.label
    ) return;
        const data = DATA[channel.key];
        data?.enemies?.forEach(e => {
            ids.add(e[5]);
            if (e[6] && !isHiddenEnemy(e[5])) {
                const nm = getNamedEnemyName(e[5], e[6]);
                if (nm !== getEnemyName(e[5])) namedVariants.set(nm, e[5]);
            }
        });
    });

    let html = "";

    ids.forEach(id => {
        if (isHiddenEnemy(id)) return;
        const name = getEnemyName(id);
        if (!name || !tokenMatch(name, filter)) return;

        html += `
            <div class="card">
                <h3 onclick="navigate('?monster=${id}')"
                    style="cursor:pointer">
                    ${name}
                </h3>
            </div>
        `;
    });

    namedVariants.forEach((id, name) => {
        if (!tokenMatch(name, filter)) return;
        html += `
            <div class="card">
                <h3 onclick="navigate('?monster=${id}')"
                    style="cursor:pointer">
                    ${name}
                </h3>
            </div>
        `;
    });

    document.getElementById("content").innerHTML = html;
}

function openMonster(id) {

    let body = "";

    SPAWN_CHANNELS.forEach(channel => {

    if (
        currentChannelFilter !== "all" &&
        currentChannelFilter !== channel.label
    ) return;

        const data = DATA[channel.key];
        if (!data?.enemies) return;

        const stageMap = new Map();
        const dropIds = new Set();

        data.enemies.forEach(e => {
            if (String(e[5]) !== String(id)) return;

            if (!stageMap.has(e[0])) stageMap.set(e[0], []);
            stageMap.get(e[0]).push(e[9]);

            if (e[27]) dropIds.add(e[27]);
        });

body += getChannelBadge(channel.label);

if (stageMap.size === 0 && dropIds.size === 0) {
    body += `<div style="opacity:.5">No spawn in this channel</div><br>`;
    return;
}

        stageMap.forEach((levels, stageId) => {

            levels.sort((a,b)=>a-b);
            const min = levels[0];
            const max = levels[levels.length-1];

            body += `
                <div onclick="navigate('?stage=${stageId}')"
                     style="cursor:pointer">
                    ${getStageName(stageId)}
                    (Lv ${min}${min!==max?"-"+max:""})
                </div>
            `;
        });

        if (dropIds.size > 0) {

            body += "<br><em>Drops</em>";

            dropIds.forEach(dropId=>{
                const table =
                    data?.dropsTables
                        ?.find(t => t.id == dropId);

                table?.items?.forEach(i=>{
                    body += `
                        <div onclick="navigate('?item=${i[0]}')"
                             style="cursor:pointer">
                            ${getItemName(i[0])}
                            (${i[1]}-${i[2]})
                            - ${Math.round(i[5]*100)}%
                        </div>
                    `;
                });
            });
        }

        body += "<br>";
    });

    document.getElementById("content").innerHTML =
        card(getEnemyName(id), body);
}

/* =========================================================
   ITEMS
========================================================= */

function renderItems(filter="") {

    let html = "";

    DATA.Items?.item?.forEach(i => {

        const rawName = getItemName(i.id);

        if (!rawName) return;

        const name = String(rawName);   // 🔥 FIX

        if (!tokenMatch(name, filter)) return;

        html += `
            <div class="card">
                <h3 onclick="navigate('?item=${i.id}')"
                    style="cursor:pointer">
                    ${name}
                </h3>
            </div>
        `;
    });

    document.getElementById("content").innerHTML = html;
}

function openItem(id) {

    let body = "";

    /* =========================
       DROPPED BY (CHANNEL AWARE)
    ========================== */

    SPAWN_CHANNELS.forEach(channel => {

    if (
        currentChannelFilter !== "all" &&
        currentChannelFilter !== channel.label
    ) return;

        const data = DATA[channel.key];
        if (!data?.enemies) return;

        const droppedSet = new Set();

        data.enemies.forEach(e => {

            const table =
                data?.dropsTables
                    ?.find(t => t.id == e[27]);

            table?.items?.forEach(i => {
                if (String(i[0]) === String(id)) {
                    droppedSet.add(e[5]);
                }
            });
        });

        if (droppedSet.size === 0) return;

        body += `<strong>${UI[currentLanguage].droppedBy} – ${channel.label}</strong>`;

        droppedSet.forEach(enemyId => {
            body += `
                <div onclick="navigate('?monster=${enemyId}')"
                     style="cursor:pointer">
                    ${getEnemyName(enemyId)}
                </div>
            `;
        });

        body += "<br>";
    });

    /* =========================
       SOLD IN
    ========================== */

    body += `<strong>${UI[currentLanguage].soldIn}</strong>`;

SHOP_CHANNELS.forEach(channel => {

    if (
        currentChannelFilter !== "all" &&
        currentChannelFilter !== channel.label
    ) return;

    const shops = DATA[channel.key];
    if (!shops) return;

    shops.forEach(shop => {
        shop?.Data?.GoodsParamList?.forEach(g => {
            if (String(g.ItemId) === String(id)) {

                getShopNames(shop.ShopId)
                    .forEach(name => {

                        body += `
                            <div onclick="navigate('?shop=${shop.ShopId}&npc=${encodeURIComponent(name)}&channel=${channel.key}')"
                                 style="cursor:pointer">
                                ${name} - ${g.Price} ${getWalletDisplay(g.WalletType)}
                            </div>
                        `;
                    });
            }
        });
    });

});

/* =========================
   GATHERED (CHANNEL AWARE)
========================= */

GATHERING_CHANNELS.forEach(channel => {

    if (
        currentChannelFilter !== "all" &&
        currentChannelFilter !== channel.label
    ) return;

    const data = DATA[channel.key];
    if (!data || data.length === 0) return;

    const gatheredStages = new Set();

    data.forEach(r => {
        if (String(r[4]) === String(id)) {
            gatheredStages.add(r[0]);
        }
    });

    if (gatheredStages.size === 0) return;

    body += `<br><strong>${UI[currentLanguage].gatheredAt} – ${channel.label}</strong>`;

    gatheredStages.forEach(stage => {
        body += `
            <div onclick="navigate('?stage=${stage}')"
                 style="cursor:pointer">
                ${getStageName(stage)}
            </div>
        `;
    });
});

    /* =========================
       CRAFTED FROM
    ========================== */

    let craftedFound = false;

    DATA.Crafting?.forEach(cat => {
        cat.RecipeList?.forEach(r => {

            if (String(r.ItemID) === String(id)) {

                if (!craftedFound) {
                    body += `<br><strong>${UI[currentLanguage].craftedFrom}</strong>`;
                    craftedFound = true;
                }

                r.CraftMaterialList?.forEach(m => {
                    body += `
                        <div onclick="navigate('?item=${m.ItemId}')"
                             style="cursor:pointer">
                            ${getItemName(m.ItemId)} x${m.Num}
                        </div>
                    `;
                });
            }
        });
    });

    /* =========================
       GRADE UP FROM
    ========================== */

    let gradeFound = false;

    DATA.CraftingPlus?.forEach(cat => {
        cat.RecipeList?.forEach(r => {

            if (String(r.GradeupItemID) === String(id)) {

                if (!gradeFound) {
                    body += `<br><strong>${UI[currentLanguage].gradeUpFrom}</strong>`;
                    gradeFound = true;
                }

                body += `
                    <div onclick="navigate('?item=${r.ItemID}')"
                         style="cursor:pointer">
                        ${getItemName(r.ItemID)}
                    </div>
                `;
            }
        });
    });

    /* =========================
       GRADES UP TO / USED TO CRAFT / USED FOR GRADE UP
    ========================== */

    const usage = getItemUsage(id);

    if (usage.gradeTo.length) {
        body += `<br><strong>${UI[currentLanguage].gradeUpTo}</strong>`;
        body += usageRows(usage.gradeTo.map(u => ({
            target: u.result,
            text: getItemName(u.result)
        })));
    }

    if (usage.craft.length) {
        body += `<br><strong>${UI[currentLanguage].usedToCraft} (${usage.craft.length})</strong>`;
        body += usageRows(usage.craft.map(u => ({
            target: u.result,
            text: `${getItemName(u.result)} (x${u.num})`
        })));
    }

    if (usage.grade.length) {
        body += `<br><strong>${UI[currentLanguage].usedForGradeUp} (${usage.grade.length})</strong>`;
        body += usageRows(usage.grade.map(u => ({
            target: u.result,
            text: `${getItemName(u.base)} → ${getItemName(u.result)} (x${u.num})`
        })));
    }

    document.getElementById("content").innerHTML =
        card(getItemName(id), body);
}

/* =========================================================
   ITEM USAGE (which recipes need this item)
   Built once from the crafting data, then looked up by item id.
========================================================= */

let ITEM_USAGE = null;

function buildItemUsage() {

    const map = new Map();

    function entry(itemId) {
        const key = String(itemId);
        if (!map.has(key)) map.set(key, { craft: [], grade: [], gradeTo: [] });
        return map.get(key);
    }

    function addOnce(list, row) {
        const same = list.find(x =>
            x.result === row.result && x.base === row.base && x.num === row.num);
        if (!same) list.push(row);
    }

    DATA.Crafting?.forEach(cat => {
        cat.RecipeList?.forEach(r => {
            r.CraftMaterialList?.forEach(m => {
                addOnce(entry(m.ItemId).craft,
                    { result: r.ItemID, base: null, num: m.Num });
            });
        });
    });

    DATA.CraftingPlus?.forEach(cat => {
        cat.RecipeList?.forEach(r => {
            addOnce(entry(r.ItemID).gradeTo,
                { result: r.GradeupItemID, base: r.ItemID, num: 1 });
            r.CraftMaterialList?.forEach(m => {
                addOnce(entry(m.ItemId).grade,
                    { result: r.GradeupItemID, base: r.ItemID, num: m.Num });
            });
        });
    });

    return map;
}

function getItemUsage(id) {
    if (!ITEM_USAGE) ITEM_USAGE = buildItemUsage();
    return ITEM_USAGE.get(String(id)) || { craft: [], grade: [], gradeTo: [] };
}

function usageRows(rows) {

    const LIMIT = 40;

    const line = r => `
        <div onclick="navigate('?item=${r.target}')"
             style="cursor:pointer">
            ${r.text}
        </div>
    `;

    let html = rows.slice(0, LIMIT).map(line).join("");

    if (rows.length > LIMIT) {
        html += `
            <div style="cursor:pointer;opacity:.8"
                 onclick="this.nextElementSibling.style.display='block';this.style.display='none'">
                ${UI[currentLanguage].showAll} (+${rows.length - LIMIT})
            </div>
            <div style="display:none">
                ${rows.slice(LIMIT).map(line).join("")}
            </div>
        `;
    }

    return html;
}

/* =========================================================
   STAGES
========================================================= */

function renderStages(filter="") {

    let html="";

    Object.keys(DATA.StageNames || {}).forEach(id=>{
        const name = getStageName(id);
        if (!tokenMatch(String(name), filter)) return;

        html += `
            <div class="card">
                <h3 onclick="navigate('?stage=${id}')"
                    style="cursor:pointer">
                    ${name}
                </h3>
            </div>
        `;
    });

    document.getElementById("content").innerHTML = html;
}

function openStage(id) {

    let body = "";

    SPAWN_CHANNELS.forEach(channel => {

    if (
        currentChannelFilter !== "all" &&
        currentChannelFilter !== channel.label
    ) return;

        const data = DATA[channel.key];
        if (!data?.enemies) return;

        const map = new Map();

        data.enemies.forEach(e => {
            if (String(e[0]) !== String(id)) return;

            const k = e[5] + "|" + (e[6] || 0);
            if (!map.has(k)) map.set(k, []);
            map.get(k).push(e[9]);
        });

        if (map.size === 0) return;

        body += getChannelBadge(channel.label);

        map.forEach((levels, key) => {
            const [enemyId, ndpId] = key.split("|");
            if (isHiddenEnemy(enemyId)) return;

            levels.sort((a,b)=>a-b);
            const min = levels[0];
            const max = levels[levels.length-1];

            body += `
                <div onclick="navigate('?monster=${enemyId}')"
                     style="cursor:pointer">
                    ${getNamedEnemyName(enemyId, ndpId)}
                    (Lv ${min}${min!==max?"-"+max:""})
                </div>
            `;
        });

        body += "<br>";
    });

    document.getElementById("content").innerHTML =
        card(getStageName(id), body);
}

/* =========================================================
   SHOPS
========================================================= */

function renderShops(filter="") {

    let html = "";
    const renderedNpc = new Set();

    SHOP_CHANNELS.forEach(channel => {

        if (
            currentChannelFilter !== "all" &&
            currentChannelFilter !== channel.label
        ) return;

        const shops = DATA[channel.key];
        if (!shops) return;

        shops.forEach(shop => {

            const shopId = String(shop.ShopId);
            const npcSet = DATA._shopNpcMap?.[shopId];
            if (!npcSet) return;

            npcSet.forEach(npcId => {

                const npcName = getNpcName(npcId);

                if (!tokenMatch(npcName, filter)) return;

                // 🔥 Verhindert Duplikate
                const uniqueKey = npcId + "_" + shopId;

                if (renderedNpc.has(uniqueKey)) return;
                renderedNpc.add(uniqueKey);

                html += `
                    <div class="card">
                        <h3 onclick="navigate('?shop=${shopId}&npc=${npcId}')"
                            style="cursor:pointer">
                            ${npcName}
                        </h3>
                    </div>
                `;
            });
        });
    });

    document.getElementById("content").innerHTML = html;
}

function openShop(id) {

    const params = new URLSearchParams(window.location.search);
    const npcId = params.get("npc");
    const channelKey = params.get("channel");

    let body = "";

    SHOP_CHANNELS.forEach(channel => {

        if (
            currentChannelFilter !== "all" &&
            currentChannelFilter !== channel.label
        ) return;

        // Wenn URL channel gesetzt ist → nur diesen anzeigen
        if (channelKey && channel.key !== channelKey)
            return;

        const shops = DATA[channel.key];
        if (!shops) return;

        const shop =
            shops.find(s => String(s.ShopId) === String(id));

        if (!shop) return;

        body += getChannelBadge(channel.label);

        shop.Data?.GoodsParamList?.forEach(i => {
            body += `
                <div onclick="navigate('?item=${i.ItemId}')"
                     style="cursor:pointer">
                    ${getItemName(i.ItemId)}
                    - ${i.Price} ${getWalletDisplay(shop.Data.WalletType)}
                </div>
            `;
        });

        body += "<br>";
    });

    const title = npcId ? getNpcName(npcId) : "Shop " + id;

    document.getElementById("content").innerHTML =
        card(title, body);
}

/* =========================================================
   SPECIAL
========================================================= */

function renderSpecial(filter=""){

    let html="";

    DATA.Special?.shops?.forEach(shop=>{
        shop.categories?.forEach(cat=>{

            if (!tokenMatch(cat.label, filter)) return;

            let body="";
            cat.appraisals?.forEach(app=>{
                app.pool?.forEach(p=>{
body += `
    <div onclick="navigate('?item=${p.item_id}')"
         style="cursor:pointer">
        ${getItemName(p.item_id)}
    </div>
`;
                });
            });

            html+=card(cat.label, body);
        });
    });

    document.getElementById("content").innerHTML=html;
}

/* =========================================================
   GATHERING
========================================================= */

function renderGathering(filter="") {

    let html = "";

    GATHERING_CHANNELS.forEach(channel => {

    if (
        currentChannelFilter !== "all" &&
        currentChannelFilter !== channel.label
    ) return;

        const data = DATA[channel.key];
        if (!data || data.length === 0) return;

        const map = new Map();

        data.forEach(r => {

            const stage = r[0];
            const item = r[4];

            const itemName = (getItemName(item) || "").toLowerCase();
            const stageName = (getStageName(stage) || "").toLowerCase();

            if (
                filter &&
                !tokenMatch(itemName, filter) &&
                !tokenMatch(stageName, filter)
            ) return;

            if (!map.has(stage)) map.set(stage, new Set());
            map.get(stage).add(item);
        });

        if (map.size === 0) return;

        html += getChannelBadge(channel.label);

        map.forEach((items, stage) => {

            let body = "";

            items.forEach(i => {
                body += `
                    <div onclick="navigate('?item=${i}')"
                         style="cursor:pointer">
                        ${getItemName(i)}
                    </div>`;
            });

            html += card(getStageName(stage), body);
        });

        html += "<br>";
    });

    document.getElementById("content").innerHTML = html;
}

/* =========================================================
   QUESTS
========================================================= */

function renderQuests(filter=""){

    let html="";

    DATA.Quests?.forEach(q=>{

        // 🔎 Search Filter
        const questName = getQuestName(q);

if (!tokenMatch(questName, filter)) return;

        // 🏷 Category Filter
        if (
            currentQuestCategory !== "All" &&
            q.type !== currentQuestCategory
        ) return;

        html+=`
            <div class="card">
                <h3 onclick="navigate('?quest=${q._fileId}')"
                    style="cursor:pointer">
                    ${getQuestName(q)}
                </h3>
                <div style="font-size:12px;opacity:.6">
                    ${q.type || UI[currentLanguage].unknown}
                </div>
            </div>
        `;
    });

    document.getElementById("content").innerHTML=html;
}

function openQuest(id){

    const q = DATA.Quests?.find(x => x._fileId === id);
    if(!q) return;

    let body = `
        <div style="font-size:12px;opacity:.6">
<div class="quest-badge">${q.type || "Unknown"}</div>
        ${q.base_level != null ? `<div>${UI[currentLanguage].baseLevel}: ${q.base_level}</div>` : ""}
        <br>
    `;

    if (q.description) {
        const d = typeof q.description === "string" ? q.description
            : ((currentLanguage === "jp" && q.description.jp) ? q.description.jp : (q.description.en || ""));
        if (d) body += `<div style="white-space:pre-line;opacity:.85">${d.replace(/</g,"&lt;")}</div><br>`;
    }

    if(q.rewards){
        body += `<strong>${UI[currentLanguage].rewards}:</strong>`;

        q.rewards.forEach(r=>{

            if(r.type==="select"){
                r.loot_pool?.forEach(i=>{
                    body+=`
                        <div>
                            ${getItemName(i.item_id)}
                            x${i.num}
                        </div>`;
                });
            }

            if(r.type==="item"){
                body+=`
                    <div>
                        ${getItemName(r.item_id)}
                        x${r.num}
                    </div>`;
            }

            if(r.type==="wallet"){
                body+=`<div>${r.wallet_type}: ${r.amount}</div>`;
            }

            if(r.type==="exp"){
                body+=`<div>${UI[currentLanguage].exp}: ${r.amount}</div>`;
            }
        });
    }
	
	body += `</div>`;

    document.getElementById("content").innerHTML =
        card(getQuestName(q), body);
}

/* =========================================================
   CRAFTING
========================================================= */

function renderCrafting(filter=""){

    let html="";

    DATA.Crafting?.forEach(cat=>{
        cat.RecipeList?.forEach(r=>{

const name = String(getItemName(r.ItemID) || "");
if (!tokenMatch(name, filter)) return;


            let mats="";
            r.CraftMaterialList?.forEach(m=>{
                mats+=`
                    <div onclick="navigate('?item=${m.ItemId}')"
                         style="cursor:pointer">
                        ${getItemName(m.ItemId)} x${m.Num}
                    </div>`;
            });

            html+=card(name,mats);
        });
    });

    document.getElementById("content").innerHTML=html;
}

function renderCraftingPlus(filter=""){

    let html="";

    DATA.CraftingPlus?.forEach(cat=>{
        cat.RecipeList?.forEach(r=>{

const name = String(getItemName(r.ItemID) || "");
if (!tokenMatch(name, filter)) return;

            let mats="";
            r.CraftMaterialList?.forEach(m=>{
                mats+=`
                    <div onclick="navigate('?item=${m.ItemId}')"
                         style="cursor:pointer">
                        ${getItemName(m.ItemId)} x${m.Num}
                    </div>`;
            });

            html+=card(
                name + " → " + getItemName(r.GradeupItemID),
                mats
            );
        });
    });

    document.getElementById("content").innerHTML=html;
}

function renderMap(){

let stageOptions="";

Object.keys(DATA.StageNames||{}).forEach(id=>{

stageOptions+=`
<option value="${id}">
${getStageName(id)}
</option>
`;

});

const html=`

<div class="card">

<div class="card-title">Interactive Map</div>

<select id="mapStageSelect">

${stageOptions}

</select>

<div id="mapContainer"
style="
position:relative;
margin-top:10px;
">

<img id="mapImage"
style="
width:100%;
display:block;
">

</div>

</div>

`;

document.getElementById("content").innerHTML=html;

document
.getElementById("mapStageSelect")
.onchange=e=>loadStageMap(e.target.value);

const firstStage=Object.keys(DATA.StageNames)[0];

loadStageMap(firstStage);

}

function loadStageMap(stageId){

const stageNum = Math.floor(Number(stageId) / 100) - 1;

const stageStr = stageNum.toString().padStart(3,"0");

const mapRow = DATA.MapDimensions.find(r =>
    r[0].match(new RegExp(stageStr + "$"))
);

if(!mapRow) return;

const mapWidth = Number(mapRow[1]);
const mapHeight = Number(mapRow[2]);

const mapName=mapRow[0]+"_l0.png";

document
.getElementById("mapImage")
.src="/maps/"+mapName;

spawnStageEnemies(stageId,mapWidth,mapHeight);

}

function spawnStageEnemies(stageId,mapWidth,mapHeight){

const container=document.getElementById("mapContainer");

container
.querySelectorAll(".enemy-marker")
.forEach(m=>m.remove());

SPAWN_CHANNELS.forEach(channel=>{

const data=DATA[channel.key];

data?.enemies?.forEach(e=>{

if(String(e[0])!==String(stageId)) return;

const pos = Number(e[4]);

const gridWidth = 64;
const gridHeight = 64;

const gridX = pos % gridWidth;
const gridY = Math.floor(pos / gridWidth);

const x = (gridX / gridWidth) * mapWidth;
const y = (gridY / gridHeight) * mapHeight;

spawnMarker(x,y,mapWidth,mapHeight,getEnemyName(e[5]),e[9]);

});

});

}

function spawnMarker(x,y,mapWidth,mapHeight,name,level){

const marker=document.createElement("div");

marker.className="enemy-marker";

marker.style.left=(x/mapWidth*100)+"%";
marker.style.top=(y/mapHeight*100)+"%";

marker.title=name+" Lv"+level;

marker.onclick=()=>{
alert(name+" Lv "+level);
};

document.getElementById("mapContainer")
.appendChild(marker);

}

