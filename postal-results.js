'use strict';

{
  const ITEMS_PER_PAGE = 20;
  const GEO_API_BASE = "https://geoapi.heartrails.com/api/json";

  const PREFECTURE_KANA_MAP = {
    "北海道": "ほっかいどう", "青森県": "あおもりけん", "岩手県": "いわてけん",
    "宮城県": "みやぎけん", "秋田県": "あきたけん", "山形県": "やまがたけん",
    "福島県": "ふくしまけん", "茨城県": "いばらきけん", "栃木県": "とちぎけん",
    "群馬県": "ぐんまけん", "埼玉県": "さいたまけん", "千葉県": "ちばけん",
    "東京都": "とうきょうと", "神奈川県": "かながわけん", "新潟県": "にいがたけん",
    "富山県": "とやまけん", "石川県": "いしかわけん", "福井県": "ふくいけん",
    "山梨県": "やまなしけん", "長野県": "ながのけん", "岐阜県": "ぎふけん",
    "静岡県": "しずおかけん", "愛知県": "あいちけん", "三重県": "みえけん",
    "滋賀県": "しがけん", "京都府": "きょうとふ", "大阪府": "おおさかふ",
    "兵庫県": "ひょうごけん", "奈良県": "ならけん", "和歌山県": "わかやまけん",
    "鳥取県": "とっとりけん", "島根県": "しまねけん", "岡山県": "おかやまけん",
    "広島県": "ひろしまけん", "山口県": "やまぐちけん", "徳島県": "とくしまけん",
    "香川県": "かがわけん", "愛媛県": "えひめけん", "高知県": "こうちけん",
    "福岡県": "ふくおかけん", "佐賀県": "さがけん", "長崎県": "ながさきけん",
    "熊本県": "くまもとけん", "大分県": "おおいたけん", "宮崎県": "みやざきけん",
    "鹿児島県": "かごしまけん", "沖縄県": "おきなわけん"
  };

  const CITY_KANA_MAP = {
    "千代田区": "ちよだく", "中央区": "ちゅうおうく", "港区": "みなとく",
    "新宿区": "しんじゅくく", "文京区": "ぶんきょうく", "台東区": "たいとうく",
    "墨田区": "すみだく", "江東区": "こうとうく", "品川区": "しながわく",
    "目黒区": "めぐろく", "大田区": "おおたく", "世田谷区": "せたがやく",
    "渋谷区": "しぶやく", "中野区": "なかのく", "杉並区": "すぎなみく",
    "豊島区": "としまく", "北区": "きたく", "荒川区": "あらかわく",
    "板橋区": "いたばしく", "練馬区": "ねりまく", "足立区": "あだちく",
    "葛飾区": "かつしかく", "江戸川区": "えどがわく",
    "札幌市": "さっぽろし", "函館市": "はこだてし", "旭川市": "あさひかわし",
    "青森市": "あおもりし", "弘前市": "ひろさきし", "八戸市": "はちのへし",
    "盛岡市": "もりおかし", "仙台市": "せんだいし", "秋田市": "あきたし",
    "山形市": "やまがたし", "福島市": "ふくしまし", "郡山市": "こおりやまし",
    "いわき市": "いわきし", "水戸市": "みとし", "つくば市": "つくばし",
    "宇都宮市": "うつのみやし", "前橋市": "まえばしし", "高崎市": "たかさきし",
    "さいたま市": "さいたまし", "川越市": "かわごえし", "川口市": "かわぐちし",
    "所沢市": "ところざわし", "千葉市": "ちばし", "船橋市": "ふなばしし",
    "松戸市": "まつどし", "市川市": "いちかわし", "柏市": "かしわし",
    "八王子市": "はちおうじし", "立川市": "たちかわし", "武蔵野市": "むさしのし",
    "三鷹市": "みたかし", "府中市": "ふちゅうし", "調布市": "ちょうふし",
    "町田市": "まちだし", "横浜市": "よこはまし", "川崎市": "かわさきし",
    "相模原市": "さがみはらし", "横須賀市": "よこすかし", "藤沢市": "ふじさわし",
    "新潟市": "にいがたし", "富山市": "とやまし", "金沢市": "かなざわし",
    "福井市": "ふくいし", "甲府市": "こうふし", "長野市": "ながのし",
    "松本市": "まつもとし", "岐阜市": "ぎふし", "静岡市": "しずおかし",
    "浜松市": "はままつし", "名古屋市": "なごやし", "豊田市": "とよたし",
    "岡崎市": "おかざきし", "一宮市": "いちのみやし", "津市": "つし",
    "四日市市": "よっかいちし", "大津市": "おおつし", "京都市": "きょうとし",
    "大阪市": "おおさかし", "堺市": "さかいし", "東大阪市": "ひがしおおさかし",
    "豊中市": "とよなかし", "吹田市": "すいたし", "枚方市": "ひらかたし",
    "神戸市": "こうべし", "姫路市": "ひめじし", "西宮市": "にしのみやし",
    "尼崎市": "あまがさきし", "奈良市": "ならし", "和歌山市": "わかやまし",
    "鳥取市": "とっとりし", "松江市": "まつえし", "岡山市": "おかやまし",
    "倉敷市": "くらしきし", "広島市": "ひろしまし", "福山市": "ふくやまし",
    "山口市": "やまぐちし", "下関市": "しものせきし", "徳島市": "とくしまし",
    "高松市": "たかまつし", "松山市": "まつやまし", "高知市": "こうちし",
    "福岡市": "ふくおかし", "北九州市": "きたきゅうしゅうし", "久留米市": "くるめし",
    "佐賀市": "さがし", "長崎市": "ながさきし", "熊本市": "くまもとし",
    "大分市": "おおいたし", "宮崎市": "みやざきし", "鹿児島市": "かごしまし",
    "那覇市": "なはし"
  };

  const PREFECTURES = Object.keys(PREFECTURE_KANA_MAP);

  const conditionEl = document.getElementById("postalSearchCondition");
  const badgeEl = document.getElementById("postalResultCountBadge");
  const resultEl = document.getElementById("postalResult");

  const state = {
    all: [],
    filtered: [],
    query: "",
    areaChip: "",
    sortBy: "default",
    page: 1
  };

  function katakanaToHiragana(str) {
    if (!str) return "";
    return str
      .normalize("NFKC")
      .replace(/[\u30a1-\u30f6]/g, (match) =>
        String.fromCharCode(match.charCodeAt(0) - 0x60)
      );
  }

  function formatPostalWithHyphen(rawPostal) {
    const digits = String(rawPostal || "").replace(/[^0-9]/g, "");
    if (digits.length === 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    return rawPostal || "";
  }

  function createAddressDetailUrl(formattedPostalCode, item) {
    const params = new URLSearchParams({
      postal: formattedPostalCode,
      address1: item.prefecture || "",
      address2: item.city || "",
      address3: item.town || "",
      kana1: item.prefKana || "",
      kana2: item.cityKana || "",
      kana3: item.townKana || ""
    });
    return `detail.html?${params.toString()}`;
  }

  function createRubyPart(kanji, kana) {
    const ruby = document.createElement("ruby");
    ruby.className = "address-part";
    ruby.textContent = kanji || "";

    const hiragana = katakanaToHiragana(kana);
    if (hiragana) {
      const rt = document.createElement("rt");
      rt.textContent = hiragana;
      ruby.appendChild(rt);
    }
    return ruby;
  }

  function createAddressCard(item) {
    const itemEl = document.createElement("a");
    itemEl.className = "result-item";
    itemEl.href = createAddressDetailUrl(item.postalFormatted, item);

    const mainEl = document.createElement("div");
    mainEl.className = "result-item-main";

    const postalEl = document.createElement("div");
    postalEl.className = "result-postal";

    const iconEl = document.createElement("img");
    iconEl.src = "postalsearch_icon_post_red.png";
    iconEl.alt = "郵便番号";
    iconEl.className = "result-postal-icon";

    const postalTextEl = document.createElement("span");
    postalTextEl.textContent = item.postalFormatted || "郵便番号不明";

    postalEl.appendChild(iconEl);
    postalEl.appendChild(postalTextEl);

    const addrEl = document.createElement("div");
    addrEl.className = "result-address";
    if (item.prefecture) addrEl.appendChild(createRubyPart(item.prefecture, item.prefKana));
    if (item.city) addrEl.appendChild(createRubyPart(item.city, item.cityKana));
    if (item.town) addrEl.appendChild(createRubyPart(item.town, item.townKana));

    mainEl.appendChild(postalEl);
    mainEl.appendChild(addrEl);

    const arrowEl = document.createElement("i");
    arrowEl.className = "fa-solid fa-chevron-right result-item-arrow";
    arrowEl.setAttribute("aria-hidden", "true");

    itemEl.appendChild(mainEl);
    itemEl.appendChild(arrowEl);
    return itemEl;
  }

  function getCityKana(loc) {
    const apiCityKana = loc["city-kana"] || loc.city_kana || "";
    if (apiCityKana) return katakanaToHiragana(apiCityKana);
    const cityName = (loc.city || "").trim();
    if (!cityName) return "";
    if (CITY_KANA_MAP[cityName]) return CITY_KANA_MAP[cityName];
    if (/^[ぁ-んァ-ンー\s・]+$/.test(cityName)) return katakanaToHiragana(cityName);
    return "";
  }

  function getTownKana(loc) {
    const raw = loc["town-kana"] || loc.town_kana || loc.kana || "";
    if (raw) return katakanaToHiragana(raw);
    const town = loc.town || "";
    if (/^[ぁ-んー\s0-9０-９一-龠]*[ぁ-ん]+[ぁ-んー\s0-9０-９]*$/.test(town)) {
      return katakanaToHiragana(town);
    }
    return "";
  }

  function normalizeGeoItem(loc) {
    const pref = loc.prefecture || "";
    const city = loc.city || "";
    const town = loc.town || "";
    return {
      postalFormatted: formatPostalWithHyphen(loc.postal),
      postalRaw: String(loc.postal || ""),
      prefecture: pref,
      city,
      town,
      prefKana: PREFECTURE_KANA_MAP[pref] || "",
      cityKana: getCityKana(loc),
      townKana: getTownKana(loc)
    };
  }

  async function fetchGeoApi(paramsObj) {
    const query = new URLSearchParams(paramsObj).toString();
    const res = await fetch(`${GEO_API_BASE}?${query}`);
    if (!res.ok) throw new Error("住所検索APIとの通信に失敗しました");
    return res.json();
  }

  async function searchByKeywordParam(rawKeyword) {
    const normalized = rawKeyword.normalize("NFKC").replace(/[\s ]+/g, " ").trim();
    if (!normalized) return [];

    const matchedPref = PREFECTURES.find((p) => normalized.startsWith(p));
    const afterPref = matchedPref ? normalized.slice(matchedPref.length).trim() : normalized;
    const withoutChome = afterPref
      .replace(/[0-9０-９一二三四五六七八九十百千]+(丁目|番地|番|号).*$/, "")
      .trim();

    const cityMatch = afterPref.match(/^(.+?(?:市.+?区|市|区|郡|町|村))(.*)$/);
    const cityCandidate = cityMatch ? cityMatch[1].trim() : "";
    const townCandidate = cityMatch
      ? cityMatch[2].replace(/[0-9０-９一二三四五六七八九十百千]+(丁目|番地|番|号).*$/, "").trim()
      : "";

    const resultsMap = new Map();
    const addLocations = (locs) => {
      if (!Array.isArray(locs)) return;
      locs.forEach((loc) => {
        if (!loc || !loc.postal) return;
        const key = `${loc.postal}_${loc.prefecture || ""}_${loc.city || ""}_${loc.town || ""}`;
        if (!resultsMap.has(key)) resultsMap.set(key, loc);
      });
    };

    if (matchedPref && cityCandidate) {
      const townData = await fetchGeoApi({ method: "getTowns", prefecture: matchedPref, city: cityCandidate });
      const townLocs = townData?.response?.location || [];
      if (townLocs.length > 0) {
        if (townCandidate) {
          const narrowed = townLocs.filter((loc) => (loc.town || "").includes(townCandidate));
          addLocations(narrowed.length > 0 ? narrowed : townLocs);
        } else {
          addLocations(townLocs);
        }
      }
    }

    const keywordQueries = [];
    if (townCandidate) {
      keywordQueries.push(
        matchedPref
          ? { method: "searchByKeyword", prefecture: matchedPref, keyword: townCandidate }
          : { method: "searchByKeyword", keyword: townCandidate }
      );
    }
    if (withoutChome && withoutChome !== townCandidate) {
      keywordQueries.push(
        matchedPref
          ? { method: "searchByKeyword", prefecture: matchedPref, keyword: withoutChome }
          : { method: "searchByKeyword", keyword: withoutChome }
      );
    }
    if (cityCandidate && !matchedPref) {
      keywordQueries.push({ method: "searchByKeyword", keyword: cityCandidate });
    }

    for (const params of keywordQueries) {
      if (resultsMap.size > 0) break;
      const data = await fetchGeoApi(params);
      const locs = data?.response?.location || [];
      if (locs.length > 0) {
        if (cityCandidate) {
          const cityFiltered = locs.filter((loc) => (loc.city || "").includes(cityCandidate));
          addLocations(cityFiltered.length > 0 ? cityFiltered : locs);
        } else {
          addLocations(locs);
        }
      }
    }

    if (resultsMap.size === 0 && withoutChome) {
      const suggestParams = matchedPref
        ? { method: "suggest", prefecture: matchedPref, keyword: withoutChome, matching: "like" }
        : { method: "suggest", keyword: withoutChome, matching: "like" };
      const suggestData = await fetchGeoApi(suggestParams);
      addLocations(suggestData?.response?.location || []);
    }

    return [...resultsMap.values()];
  }

  function getVisiblePageNumbers(currentPage, totalPages) {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) out.push("...");
      out.push(sorted[i]);
    }
    return out;
  }

  function createPaginationNav({ currentPage, totalPages, onPageChange }) {
    const navEl = document.createElement("nav");
    navEl.className = "pagination-nav";

    const titleEl = document.createElement("div");
    titleEl.className = "pagination-title";
    titleEl.textContent = `目次（${currentPage} / ${totalPages} ページ）`;
    navEl.appendChild(titleEl);

    const buttonsWrap = document.createElement("div");
    buttonsWrap.className = "pagination-buttons";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "page-btn";
    prevBtn.textContent = "← 前へ";
    prevBtn.disabled = currentPage <= 1;
    prevBtn.addEventListener("click", () => { if (currentPage > 1) onPageChange(currentPage - 1); });
    buttonsWrap.appendChild(prevBtn);

    getVisiblePageNumbers(currentPage, totalPages).forEach((entry) => {
      if (entry === "...") {
        const dots = document.createElement("span");
        dots.className = "pagination-ellipsis";
        dots.textContent = "…";
        buttonsWrap.appendChild(dots);
        return;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "page-btn";
      btn.textContent = String(entry);
      if (entry === currentPage) {
        btn.classList.add("is-active");
        btn.setAttribute("aria-current", "page");
      }
      btn.addEventListener("click", () => onPageChange(entry));
      buttonsWrap.appendChild(btn);
    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "page-btn";
    nextBtn.textContent = "次へ →";
    nextBtn.disabled = currentPage >= totalPages;
    nextBtn.addEventListener("click", () => { if (currentPage < totalPages) onPageChange(currentPage + 1); });
    buttonsWrap.appendChild(nextBtn);

    navEl.appendChild(buttonsWrap);
    return navEl;
  }

  function sortPostalItems(items, sortBy) {
    const arr = [...items];
    if (sortBy === "postal-asc") {
      arr.sort((a, b) => a.postalFormatted.localeCompare(b.postalFormatted, "ja"));
    } else if (sortBy === "kana-asc") {
      arr.sort((a, b) => `${a.townKana}${a.town}`.localeCompare(`${b.townKana}${b.town}`, "ja"));
    }
    return arr;
  }

  function recomputeFiltered() {
    const q = katakanaToHiragana(state.query).trim().toLowerCase();
    const matched = state.all.filter((item) => {
      if (state.areaChip && `${item.prefecture}${item.city}` !== state.areaChip) return false;
      if (!q) return true;
      const hay = katakanaToHiragana(
        `${item.postalFormatted} ${item.postalRaw} ${item.prefecture} ${item.prefKana} ${item.city} ${item.cityKana} ${item.town} ${item.townKana}`
      ).toLowerCase();
      return hay.includes(q);
    });
    state.filtered = sortPostalItems(matched, state.sortBy);
    state.page = 1;
  }

  function renderListOnly(listEl) {
    listEl.innerHTML = "";
    const total = state.filtered.length;
    const hasFilter = Boolean(state.query.trim() || state.areaChip);

    if (total === 0) {
      badgeEl.textContent = "0件見つかりました";
      listEl.textContent = "該当する郵便番号が見つかりませんでした。条件を変えてお試しください。";
      return;
    }

    const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
    if (state.page > totalPages) state.page = 1;

    const start = (state.page - 1) * ITEMS_PER_PAGE;
    const pageItems = state.filtered.slice(start, start + ITEMS_PER_PAGE);

    badgeEl.textContent = hasFilter ? `${total}件ヒット（全${state.all.length}件中）` : `${total}件見つかりました`;

    const noteEl = document.createElement("div");
    noteEl.className = "result-count";
    noteEl.textContent = `全${total}件中 ${start + 1}〜${start + pageItems.length}件を表示（クリックすると詳細・英語住所・地図を表示）`;
    listEl.appendChild(noteEl);

    if (totalPages > 1) {
      listEl.appendChild(createPaginationNav({
        currentPage: state.page,
        totalPages,
        onPageChange: (p) => { state.page = p; renderListOnly(listEl); window.scrollTo({ top: 0, behavior: "smooth" }); }
      }));
    }

    pageItems.forEach((item) => listEl.appendChild(createAddressCard(item)));

    if (totalPages > 1) {
      listEl.appendChild(createPaginationNav({
        currentPage: state.page,
        totalPages,
        onPageChange: (p) => { state.page = p; renderListOnly(listEl); window.scrollTo({ top: 0, behavior: "smooth" }); }
      }));
    }
  }

  function renderView() {
    resultEl.innerHTML = "";

    if (state.all.length > 1) {
      const bar = document.createElement("div");
      bar.className = "result-filter-box";

      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "result-filter-input";
      inp.placeholder = "町名・よみがな・郵便番号などで絞り込み";
      inp.value = state.query;

      const sortSel = document.createElement("select");
      sortSel.className = "result-sort-select";
      [
        { value: "default", label: "並び順：標準" },
        { value: "postal-asc", label: "郵便番号順" },
        { value: "kana-asc", label: "町名五十音順" }
      ].forEach((o) => {
        const opt = document.createElement("option");
        opt.value = o.value;
        opt.textContent = o.label;
        opt.selected = state.sortBy === o.value;
        sortSel.appendChild(opt);
      });

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "result-filter-clear-btn";
      resetBtn.textContent = "絞り込み解除";
      resetBtn.hidden = !(state.query.trim() || state.areaChip);

      const syncAndRender = () => {
        resetBtn.hidden = !(inp.value.trim() || state.areaChip);
        recomputeFiltered();
        const listEl = document.getElementById("postalResultList");
        if (listEl) renderListOnly(listEl);
      };

      inp.addEventListener("input", () => { state.query = inp.value; syncAndRender(); });
      sortSel.addEventListener("change", () => { state.sortBy = sortSel.value; recomputeFiltered(); const listEl = document.getElementById("postalResultList"); if (listEl) renderListOnly(listEl); });
      resetBtn.addEventListener("click", () => { inp.value = ""; state.query = ""; state.areaChip = ""; renderView(); });

      bar.appendChild(inp);
      bar.appendChild(sortSel);
      bar.appendChild(resetBtn);
      resultEl.appendChild(bar);

      const areaCounts = new Map();
      state.all.forEach((item) => {
        const key = `${item.prefecture}${item.city}`;
        if (key) areaCounts.set(key, (areaCounts.get(key) || 0) + 1);
      });
      if (areaCounts.size > 1) {
        const chipsEl = document.createElement("div");
        chipsEl.className = "area-filter-chips";
        const makeChip = (label, value) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = state.areaChip === value ? "area-chip is-active" : "area-chip";
          btn.textContent = label;
          btn.addEventListener("click", () => { state.areaChip = value; renderView(); });
          return btn;
        };
        chipsEl.appendChild(makeChip(`すべて (${state.all.length})`, ""));
        areaCounts.forEach((cnt, key) => chipsEl.appendChild(makeChip(`${key} (${cnt})`, key)));
        resultEl.appendChild(chipsEl);
      }
    }

    const listEl = document.createElement("div");
    listEl.id = "postalResultList";
    resultEl.appendChild(listEl);
    renderListOnly(listEl);
  }

  (async function init() {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode") || "";

    resultEl.textContent = "郵便番号を検索中...";

    try {
      let locations = [];
      if (mode === "keyword") {
        const q = (params.get("q") || "").trim();
        conditionEl.textContent = q ? `検索キーワード：「${q}」` : "";
        if (!q) {
          resultEl.textContent = "検索キーワードが指定されていません。";
          return;
        }
        locations = await searchByKeywordParam(q);
      } else if (mode === "area") {
        const pref = (params.get("pref") || "").trim();
        const city = (params.get("city") || "").trim();
        const town = (params.get("town") || "").trim();
        conditionEl.textContent = `エリア：${pref} ${city}${town ? ` ${town}` : ""}`;
        if (!pref || !city) {
          resultEl.textContent = "都道府県と市区町村が指定されていません。";
          return;
        }
        const data = await fetchGeoApi({ method: "getTowns", prefecture: pref, city });
        locations = data?.response?.location || [];
        if (town) locations = locations.filter((loc) => loc.town === town);
      } else {
        resultEl.textContent = "検索条件が指定されていません。";
        return;
      }

      state.all = locations.map(normalizeGeoItem);
      state.filtered = [...state.all];
      renderView();
    } catch (err) {
      console.error("検索結果取得エラー:", err);
      badgeEl.textContent = "";
      resultEl.textContent = "検索結果の取得に失敗しました。時間をおいて再度お試しください。";
    }
  })();
}