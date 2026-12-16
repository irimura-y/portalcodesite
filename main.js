'use strict';

{
  const FETCH_LIMIT = 1000;
  const ITEMS_PER_PAGE = 20;
  const GEO_API_BASE = "https://geoapi.heartrails.com/api/json";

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
    if (digits.length === 7) {
      return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    }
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

  function getVisiblePageNumbers(currentPage, totalPages) {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

    const result = [];
    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
        result.push("...");
      }
      result.push(sorted[i]);
    }
    return result;
  }

  function createPaginationNav({ currentPage, totalPages, ariaLabel, onPageChange }) {
    const navEl = document.createElement("nav");
    navEl.className = "pagination-nav";
    navEl.setAttribute("aria-label", ariaLabel);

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
    prevBtn.addEventListener("click", () => {
      if (currentPage > 1) onPageChange(currentPage - 1);
    });
    buttonsWrap.appendChild(prevBtn);

    getVisiblePageNumbers(currentPage, totalPages).forEach((entry) => {
      if (entry === "...") {
        const dots = document.createElement("span");
        dots.className = "pagination-ellipsis";
        dots.textContent = "…";
        buttonsWrap.appendChild(dots);
        return;
      }

      const pageBtn = document.createElement("button");
      pageBtn.type = "button";
      pageBtn.className = "page-btn";
      pageBtn.textContent = String(entry);

      if (entry === currentPage) {
        pageBtn.classList.add("is-active");
        pageBtn.setAttribute("aria-current", "page");
      }

      pageBtn.addEventListener("click", () => onPageChange(entry));
      buttonsWrap.appendChild(pageBtn);
    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "page-btn";
    nextBtn.textContent = "次へ →";
    nextBtn.disabled = currentPage >= totalPages;
    nextBtn.addEventListener("click", () => {
      if (currentPage < totalPages) onPageChange(currentPage + 1);
    });
    buttonsWrap.appendChild(nextBtn);

    navEl.appendChild(buttonsWrap);
    return navEl;
  }

  function setupClearButton(inputEl, clearBtnEl, onAfterClear = null) {
    if (!inputEl || !clearBtnEl) return;

    const syncVisibility = () => {
      clearBtnEl.hidden = inputEl.value.length === 0;
    };

    inputEl.addEventListener("input", syncVisibility);

    clearBtnEl.addEventListener("click", () => {
      inputEl.value = "";
      syncVisibility();
      inputEl.focus();
      inputEl.dispatchEvent(new Event("input", { bubbles: true }));
      if (typeof onAfterClear === "function") {
        onAfterClear();
      }
    });

    syncVisibility();
  }

  // =========================================================
  // 1. 郵便番号 → 住所検索（zipcloud）
  // =========================================================
  const postalcodeInput = document.getElementById("postalcode-input");
  const clearPostalBtn = document.getElementById("clear-postal-btn");
  const searchBtn = document.getElementById("search-btn");
  const addressResult = document.getElementById("addressResult");
  const resultCountBadge = document.getElementById("resultCountBadge");

  const zipState = {
    all: [],
    filtered: [],
    query: "",
    page: 1
  };

  function updateZipBadge(text = "") {
    if (resultCountBadge) resultCountBadge.textContent = text;
  }

  function resetZipSearch() {
    zipState.all = [];
    zipState.filtered = [];
    zipState.query = "";
    zipState.page = 1;
    updateZipBadge("");
    if (addressResult) addressResult.innerHTML = "";
  }

  function normalizeZipcloudItem(raw, formattedPostal) {
    return {
      postalFormatted: formattedPostal,
      prefecture: raw.address1 || "",
      city: raw.address2 || "",
      town: raw.address3 || "",
      prefKana: raw.kana1 || "",
      cityKana: raw.kana2 || "",
      townKana: raw.kana3 || ""
    };
  }

  function renderZipListOnly(listEl) {
    listEl.innerHTML = "";
    const total = zipState.filtered.length;

    if (total === 0) {
      updateZipBadge("0件見つかりました");
      listEl.textContent = "絞り込み条件に一致する住所が見つかりませんでした。";
      return;
    }

    const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
    if (zipState.page > totalPages) zipState.page = 1;

    const start = (zipState.page - 1) * ITEMS_PER_PAGE;
    const pageItems = zipState.filtered.slice(start, start + ITEMS_PER_PAGE);

    updateZipBadge(
      zipState.query.trim()
        ? `${total}件ヒット（全${zipState.all.length}件中）`
        : `${total}件見つかりました`
    );

    const countEl = document.createElement("div");
    countEl.className = "result-count";
    countEl.textContent = `全${total}件中 ${start + 1}〜${start + pageItems.length}件を表示`;
    listEl.appendChild(countEl);

    if (totalPages > 1) {
      listEl.appendChild(
        createPaginationNav({
          currentPage: zipState.page,
          totalPages,
          ariaLabel: "住所検索結果ページ目次",
          onPageChange: (p) => {
            zipState.page = p;
            renderZipListOnly(listEl);
            addressResult.scrollTop = 0;
          }
        })
      );
    }

    pageItems.forEach((item) => listEl.appendChild(createAddressCard(item)));

    if (totalPages > 1) {
      listEl.appendChild(
        createPaginationNav({
          currentPage: zipState.page,
          totalPages,
          ariaLabel: "住所検索結果ページ目次",
          onPageChange: (p) => {
            zipState.page = p;
            renderZipListOnly(listEl);
            addressResult.scrollTop = 0;
          }
        })
      );
    }
  }

  function applyZipFilter(query) {
    zipState.query = query;
    const q = katakanaToHiragana(query).trim().toLowerCase();

    zipState.filtered = !q
      ? [...zipState.all]
      : zipState.all.filter((item) => {
          const hay = katakanaToHiragana(
            `${item.prefecture}${item.city}${item.town}${item.prefKana}${item.cityKana}${item.townKana}`
          ).toLowerCase();
          return hay.includes(q);
        });

    zipState.page = 1;
    const listEl = document.getElementById("addressResultList");
    if (listEl) renderZipListOnly(listEl);
  }

  function renderZipView() {
    addressResult.innerHTML = "";

    if (zipState.all.length > 1) {
      const wrap = document.createElement("div");
      wrap.className = "result-filter-box";

      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "result-filter-input";
      inp.placeholder = "検索結果から町名・よみがななどで絞り込み";
      inp.value = zipState.query;
      inp.setAttribute("aria-label", inp.placeholder);

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "result-filter-clear-btn";
      resetBtn.textContent = "絞り込み解除";
      resetBtn.hidden = zipState.query.trim() === "";

      let isComposing = false;
      const commit = () => {
        resetBtn.hidden = inp.value.trim() === "";
        applyZipFilter(inp.value);
      };

      inp.addEventListener("compositionstart", () => { isComposing = true; });
      inp.addEventListener("compositionend", () => { isComposing = false; commit(); });
      inp.addEventListener("input", () => { if (!isComposing) commit(); });
      resetBtn.addEventListener("click", () => {
        isComposing = false;
        inp.value = "";
        resetBtn.hidden = true;
        applyZipFilter("");
        inp.focus();
      });

      wrap.appendChild(inp);
      wrap.appendChild(resetBtn);
      addressResult.appendChild(wrap);
    }

    const listEl = document.createElement("div");
    listEl.id = "addressResultList";
    addressResult.appendChild(listEl);
    renderZipListOnly(listEl);
  }

  postalcodeInput.addEventListener("input", () => {
    const normalized = postalcodeInput.value.normalize("NFKC");
    const sanitized = normalized.replace(/[^0-9-]/g, "");
    if (postalcodeInput.value !== sanitized) {
      postalcodeInput.value = sanitized;
    }
  });

  setupClearButton(postalcodeInput, clearPostalBtn, resetZipSearch);

  searchBtn.addEventListener("click", async (event) => {
    event.preventDefault();
    const raw = postalcodeInput.value.normalize("NFKC").trim();

    if (!raw) {
      resetZipSearch();
      addressResult.textContent = "郵便番号を入力してください。";
      return;
    }

    if (!/^\d{3}-?\d{4}$/.test(raw)) {
      resetZipSearch();
      addressResult.textContent =
        "郵便番号は7桁の半角数字（例：100-0001 または 1000001）で入力してください。";
      return;
    }

    const digits = raw.replace("-", "");
    const formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
    postalcodeInput.value = formatted;
    if (clearPostalBtn) clearPostalBtn.hidden = false;

    try {
      resetZipSearch();
      addressResult.textContent = "検索中...";

      const res = await fetch(
        `https://zipcloud.ibsnet.co.jp/api/search?zipcode=${digits}&limit=${FETCH_LIMIT}`
      );
      if (!res.ok) throw new Error("通信に失敗しました");

      const data = await res.json();
      if (!data.results || data.results.length === 0) {
        updateZipBadge("0件見つかりました");
        addressResult.textContent = "該当する住所が見つかりませんでした。";
        return;
      }

      zipState.all = data.results.map((r) => normalizeZipcloudItem(r, formatted));
      zipState.filtered = [...zipState.all];
      renderZipView();
    } catch (err) {
      console.error("郵便番号検索エラー:", err);
      resetZipSearch();
      addressResult.textContent = "住所の取得に失敗しました。";
    }
  });

  // =========================================================
  // 2. 住所 → 郵便番号検索（別ページ postal-results.html へ遷移）
  // =========================================================
  const addressKeywordInput = document.getElementById("address-keyword-input");
  const clearAddressBtn = document.getElementById("clear-address-btn");
  const addressSearchBtn = document.getElementById("address-search-btn");
  const japanMapContainer = document.getElementById("japanMapContainer");
  const selectedMapPrefLabel = document.getElementById("selectedMapPrefLabel");
  const backToRegionsBtn = document.getElementById("backToRegionsBtn");
  const prefSelect = document.getElementById("prefSelect");
  const citySelect = document.getElementById("citySelect");
  const townSelect = document.getElementById("townSelect");
  const areaSearchBtn = document.getElementById("area-search-btn");
  const postalResult = document.getElementById("postalResult");
  const postalResultCountBadge = document.getElementById("postalResultCountBadge");

  const PREFECTURES = [
    "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
    "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
    "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県",
    "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
    "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
    "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
    "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"
  ];

  const REGION_META = {
    hokkaido: { label: "北海道", x: 2, y: 0 },
    tohoku:   { label: "東北",     x: 2, y: 1 },
    kanto:    { label: "関東",     x: 2, y: 2 },
    chubu:    { label: "中部",     x: 1, y: 2 },
    kinki:    { label: "近畿",     x: 1, y: 3 },
    chugoku:  { label: "中国",     x: 0, y: 2 },
    shikoku:  { label: "四国",     x: 0, y: 3 },
    kyushu:   { label: "九州・沖縄", x: 0, y: 4 }
  };

  const REGION_PREF_LAYOUT = {
    hokkaido: [{ name: "北海道", x: 0, y: 0 }],
    tohoku: [
      { name: "青森県", x: 1, y: 0 }, { name: "秋田県", x: 0, y: 1 },
      { name: "岩手県", x: 1, y: 1 }, { name: "山形県", x: 0, y: 2 },
      { name: "宮城県", x: 1, y: 2 }, { name: "福島県", x: 1, y: 3 }
    ],
    kanto: [
      { name: "栃木県", x: 1, y: 0 }, { name: "茨城県", x: 2, y: 0 },
      { name: "群馬県", x: 0, y: 1 }, { name: "埼玉県", x: 1, y: 1 },
      { name: "千葉県", x: 2, y: 1 }, { name: "東京都", x: 1, y: 2 },
      { name: "神奈川県", x: 0, y: 2 }
    ],
    chubu: [
      { name: "新潟県", x: 2, y: 0 }, { name: "石川県", x: 0, y: 1 },
      { name: "富山県", x: 1, y: 1 }, { name: "長野県", x: 2, y: 1 },
      { name: "福井県", x: 0, y: 2 }, { name: "岐阜県", x: 1, y: 2 },
      { name: "山梨県", x: 2, y: 2 }, { name: "静岡県", x: 2, y: 3 },
      { name: "愛知県", x: 1, y: 3 }
    ],
    kinki: [
      { name: "滋賀県", x: 1, y: 0 }, { name: "京都府", x: 0, y: 1 },
      { name: "三重県", x: 2, y: 1 }, { name: "兵庫県", x: 0, y: 2 },
      { name: "大阪府", x: 1, y: 2 }, { name: "奈良県", x: 2, y: 2 },
      { name: "和歌山県", x: 1, y: 3 }
    ],
    chugoku: [
      { name: "鳥取県", x: 1, y: 0 }, { name: "島根県", x: 0, y: 0 },
      { name: "岡山県", x: 1, y: 1 }, { name: "広島県", x: 0, y: 1 },
      { name: "山口県", x: 0, y: 2 }
    ],
    shikoku: [
      { name: "香川県", x: 1, y: 0 }, { name: "徳島県", x: 2, y: 0 },
      { name: "愛媛県", x: 0, y: 1 }, { name: "高知県", x: 1, y: 1 }
    ],
    kyushu: [
      { name: "福岡県", x: 1, y: 0 }, { name: "佐賀県", x: 0, y: 0 },
      { name: "大分県", x: 2, y: 0 }, { name: "長崎県", x: 0, y: 1 },
      { name: "熊本県", x: 1, y: 1 }, { name: "宮崎県", x: 2, y: 1 },
      { name: "鹿児島県", x: 1, y: 2 }, { name: "沖縄県", x: 0, y: 3 }
    ]
  };

  const PREF_TO_REGION = Object.entries(REGION_PREF_LAYOUT).reduce((acc, [regionKey, list]) => {
    list.forEach((item) => { acc[item.name] = regionKey; });
    return acc;
  }, {});

  const REGION_COLORS = {
    hokkaido: "#dbeafe",
    tohoku: "#e0f2fe",
    kanto: "#dcfce7",
    chubu: "#fef9c3",
    kinki: "#fce7f3",
    chugoku: "#ffedd5",
    shikoku: "#f3e8ff",
    kyushu: "#fee2e2"
  };

  let activeMapRegion = null;
  let currentSelectedPref = "";

  function resetPostalSearchDisplay() {
    if (postalResultCountBadge) postalResultCountBadge.textContent = "";
    if (postalResult) postalResult.innerHTML = "";
  }

  setupClearButton(addressKeywordInput, clearAddressBtn, resetPostalSearchDisplay);

  async function fetchGeoApi(paramsObj) {
    const query = new URLSearchParams(paramsObj).toString();
    const res = await fetch(`${GEO_API_BASE}?${query}`);
    if (!res.ok) throw new Error("住所検索APIとの通信に失敗しました");
    return res.json();
  }

  function initPrefectureSelect() {
    PREFECTURES.forEach((pref) => {
      const opt = document.createElement("option");
      opt.value = pref;
      opt.textContent = pref;
      prefSelect.appendChild(opt);
    });
  }

  function createSvgTile({ x, y, width, height, fill, label, ariaLabel, isSelected, onActivate }) {
    const svgNS = "http://www.w3.org/2000/svg";
    const g = document.createElementNS(svgNS, "g");
    g.setAttribute("class", isSelected ? "map-pref-group is-selected" : "map-pref-group");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", ariaLabel);

    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", String(x));
    rect.setAttribute("y", String(y));
    rect.setAttribute("width", String(width));
    rect.setAttribute("height", String(height));
    rect.setAttribute("rx", "8");
    rect.setAttribute("fill", fill);
    rect.setAttribute("class", "map-pref-rect");

    const text = document.createElementNS(svgNS, "text");
    text.setAttribute("x", String(x + width / 2));
    text.setAttribute("y", String(y + height / 2 + 5));
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("class", "map-pref-label");
    text.textContent = label;

    g.addEventListener("click", onActivate);
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onActivate();
      }
    });

    g.appendChild(rect);
    g.appendChild(text);
    return g;
  }

  function syncMapHeaderStatus() {
    if (backToRegionsBtn) backToRegionsBtn.hidden = !activeMapRegion;
    if (!selectedMapPrefLabel) return;

    if (currentSelectedPref) {
      selectedMapPrefLabel.textContent = `選択中：${currentSelectedPref}`;
    } else if (activeMapRegion && REGION_META[activeMapRegion]) {
      selectedMapPrefLabel.textContent = `${REGION_META[activeMapRegion].label}の都道府県を選択`;
    } else {
      selectedMapPrefLabel.textContent = "地方をクリック";
    }
  }

  function renderJapanMap() {
    if (!japanMapContainer) return;
    japanMapContainer.innerHTML = "";
    syncMapHeaderStatus();

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "japan-map-svg");
    svg.setAttribute("role", "img");
    svg.setAttribute(
      "aria-label",
      activeMapRegion ? `${REGION_META[activeMapRegion]?.label || ""}の都道府県地図` : "地方選択マップ"
    );

    const tileW = 128;
    const tileH = 48;
    const gapX = 10;
    const gapY = 10;
    const pad = 10;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    if (!activeMapRegion) {
      Object.entries(REGION_META).forEach(([regionKey, meta]) => {
        const px = meta.x * (tileW + gapX);
        const py = meta.y * (tileH + gapY);
        minX = Math.min(minX, px);
        minY = Math.min(minY, py);
        maxX = Math.max(maxX, px + tileW);
        maxY = Math.max(maxY, py + tileH);

        svg.appendChild(
          createSvgTile({
            x: px,
            y: py,
            width: tileW,
            height: tileH,
            fill: REGION_COLORS[regionKey] || "#f1f5f9",
            label: meta.label,
            ariaLabel: `${meta.label}地方を選択`,
            isSelected: PREF_TO_REGION[currentSelectedPref] === regionKey,
            onActivate: () => {
              activeMapRegion = regionKey;
              renderJapanMap();
            }
          })
        );
      });
    } else {
      const prefList = REGION_PREF_LAYOUT[activeMapRegion] || [];
      prefList.forEach((item) => {
        const px = item.x * (tileW + gapX);
        const py = item.y * (tileH + gapY);
        minX = Math.min(minX, px);
        minY = Math.min(minY, py);
        maxX = Math.max(maxX, px + tileW);
        maxY = Math.max(maxY, py + tileH);

        svg.appendChild(
          createSvgTile({
            x: px,
            y: py,
            width: tileW,
            height: tileH,
            fill: REGION_COLORS[activeMapRegion] || "#f1f5f9",
            label: item.name.replace(/(都|府|県)$/, ""),
            ariaLabel: `${item.name}を選択`,
            isSelected: item.name === currentSelectedPref,
            onActivate: () => {
              currentSelectedPref = item.name;
              prefSelect.value = item.name;
              handlePrefectureChange(item.name);
              renderJapanMap();
            }
          })
        );
      });
    }

    svg.setAttribute(
      "viewBox",
      `${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`
    );
    japanMapContainer.appendChild(svg);
  }

  function highlightMapPref(prefName) {
    currentSelectedPref = prefName || "";
    if (prefName && PREF_TO_REGION[prefName] && !activeMapRegion) {
      activeMapRegion = PREF_TO_REGION[prefName];
    }
    renderJapanMap();
  }

  if (backToRegionsBtn) {
    backToRegionsBtn.addEventListener("click", () => {
      activeMapRegion = null;
      currentSelectedPref = "";
      prefSelect.value = "";
      handlePrefectureChange("");
      resetPostalSearchDisplay();
      backToRegionsBtn.hidden = true;
    });
  }

  async function handlePrefectureChange(prefName) {
    highlightMapPref(prefName);

    citySelect.innerHTML = "";
    townSelect.innerHTML = `<option value="">すべての町域</option>`;
    townSelect.disabled = true;

    if (!prefName) {
      citySelect.innerHTML = `<option value="">先に都道府県を選択してください</option>`;
      citySelect.disabled = true;
      areaSearchBtn.disabled = true;
      return;
    }

    citySelect.disabled = true;
    citySelect.innerHTML = `<option value="">市区町村を読み込み中...</option>`;
    areaSearchBtn.disabled = true;

    try {
      const data = await fetchGeoApi({ method: "getCities", prefecture: prefName });
      const locations = data?.response?.location || [];
      const uniqueCities = [...new Set(locations.map((item) => item.city).filter(Boolean))];

      citySelect.innerHTML = `<option value="">市区町村を選択してください</option>`;
      uniqueCities.forEach((city) => {
        const opt = document.createElement("option");
        opt.value = city;
        opt.textContent = city;
        citySelect.appendChild(opt);
      });
      citySelect.disabled = false;
    } catch (error) {
      console.error("市区町村の取得に失敗:", error);
      citySelect.innerHTML = `<option value="">取得に失敗しました（直接入力をご利用ください）</option>`;
      citySelect.disabled = true;
    }
  }

  async function handleCityChange() {
    const prefName = prefSelect.value;
    const cityName = citySelect.value;

    townSelect.innerHTML = `<option value="">すべての町域</option>`;
    townSelect.disabled = true;

    if (!prefName || !cityName) {
      areaSearchBtn.disabled = true;
      return;
    }

    areaSearchBtn.disabled = false;

    try {
      const data = await fetchGeoApi({ method: "getTowns", prefecture: prefName, city: cityName });
      const locations = data?.response?.location || [];
      const uniqueTowns = [...new Set(locations.map((item) => item.town).filter(Boolean))];

      townSelect.innerHTML = `<option value="">すべての町域（${uniqueTowns.length}件）</option>`;
      uniqueTowns.forEach((town) => {
        const opt = document.createElement("option");
        opt.value = town;
        opt.textContent = town;
        townSelect.appendChild(opt);
      });
      townSelect.disabled = false;
    } catch (error) {
      console.error("町域の取得に失敗:", error);
      townSelect.disabled = true;
    }
  }

  function openPostalResultsTab(params) {
    const url = `postal-results.html?${params.toString()}`;
    window.open(url, "_blank", "noopener");
  }

  addressSearchBtn.addEventListener("click", () => {
    const keyword = addressKeywordInput.value.trim();
    if (!keyword) {
      resetPostalSearchDisplay();
      if (postalResult) {
        postalResult.textContent =
          "検索したい住所（例：港区南青山、千代田区丸の内）を入力してください。";
      } else {
        addressKeywordInput.focus();
      }
      return;
    }
    const params = new URLSearchParams({ mode: "keyword", q: keyword });
    openPostalResultsTab(params);
  });

  addressKeywordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addressSearchBtn.click();
    }
  });

  areaSearchBtn.addEventListener("click", () => {
    const prefName = prefSelect.value;
    const cityName = citySelect.value;
    const townName = townSelect.value;

    if (!prefName || !cityName) {
      resetPostalSearchDisplay();
      if (postalResult) {
        postalResult.textContent = "都道府県と市区町村を選択してください。";
      }
      return;
    }

    const params = new URLSearchParams({
      mode: "area",
      pref: prefName,
      city: cityName
    });
    if (townName) params.set("town", townName);
    openPostalResultsTab(params);
  });

  // addressSearchBtn.addEventListener("click", () => {
  //   const keyword = addressKeywordInput.value.trim();
  //   if (!keyword) {
  //     resetPostalSearchDisplay();
  //     if (postalResult) {
  //       postalResult.textContent =
  //         "検索したい住所（例：港区南青山、千代田区丸の内）を入力してください。";
  //     } else {
  //       addressKeywordInput.focus();
  //     }
  //     return;
  //   }
  //   const params = new URLSearchParams({ mode: "keyword", q: keyword });
  //   window.location.href = `postal-results.html?${params.toString()}`;
  // });

  // addressKeywordInput.addEventListener("keydown", (e) => {
  //   if (e.key === "Enter") {
  //     e.preventDefault();
  //     addressSearchBtn.click();
  //   }
  // });

  // areaSearchBtn.addEventListener("click", () => {
  //   const prefName = prefSelect.value;
  //   const cityName = citySelect.value;
  //   const townName = townSelect.value;

  //   if (!prefName || !cityName) {
  //     resetPostalSearchDisplay();
  //     if (postalResult) {
  //       postalResult.textContent = "都道府県と市区町村を選択してください。";
  //     }
  //     return;
  //   }

  //   const params = new URLSearchParams({
  //     mode: "area",
  //     pref: prefName,
  //     city: cityName
  //   });
  //   if (townName) params.set("town", townName);
  //   window.location.href = `postal-results.html?${params.toString()}`;
  // });

  prefSelect.addEventListener("change", () => {
    handlePrefectureChange(prefSelect.value);
  });

  citySelect.addEventListener("change", handleCityChange);

  initPrefectureSelect();
  renderJapanMap();
}