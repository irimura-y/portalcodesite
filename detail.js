'use strict';

{
  const detailCard = document.getElementById("detailCard");
  const mapResult = document.getElementById("mapResult");

  const PREFECTURE_EN_MAP = {
    "北海道": "Hokkaido",
    "青森県": "Aomori",
    "岩手県": "Iwate",
    "宮城県": "Miyagi",
    "秋田県": "Akita",
    "山形県": "Yamagata",
    "福島県": "Fukushima",
    "茨城県": "Ibaraki",
    "栃木県": "Tochigi",
    "群馬県": "Gunma",
    "埼玉県": "Saitama",
    "千葉県": "Chiba",
    "東京都": "Tokyo",
    "神奈川県": "Kanagawa",
    "新潟県": "Niigata",
    "富山県": "Toyama",
    "石川県": "Ishikawa",
    "福井県": "Fukui",
    "山梨県": "Yamanashi",
    "長野県": "Nagano",
    "岐阜県": "Gifu",
    "静岡県": "Shizuoka",
    "愛知県": "Aichi",
    "三重県": "Mie",
    "滋賀県": "Shiga",
    "京都府": "Kyoto",
    "大阪府": "Osaka",
    "兵庫県": "Hyogo",
    "奈良県": "Nara",
    "和歌山県": "Wakayama",
    "鳥取県": "Tottori",
    "島根県": "Shimane",
    "岡山県": "Okayama",
    "広島県": "Hiroshima",
    "山口県": "Yamaguchi",
    "徳島県": "Tokushima",
    "香川県": "Kagawa",
    "愛媛県": "Ehime",
    "高知県": "Kochi",
    "福岡県": "Fukuoka",
    "佐賀県": "Saga",
    "長崎県": "Nagasaki",
    "熊本県": "Kumamoto",
    "大分県": "Oita",
    "宮崎県": "Miyazaki",
    "鹿児島県": "Kagoshima",
    "沖縄県": "Okinawa"
  };

  const HIRAGANA_TO_ROMAJI = [
    ["きゃ", "kya"], ["きゅ", "kyu"], ["きょ", "kyo"],
    ["しゃ", "sha"], ["しゅ", "shu"], ["しょ", "sho"],
    ["ちゃ", "cha"], ["ちゅ", "chu"], ["ちょ", "cho"],
    ["にゃ", "nya"], ["にゅ", "nyu"], ["にょ", "nyo"],
    ["ひゃ", "hya"], ["ひゅ", "hyu"], ["ひょ", "hyo"],
    ["みゃ", "mya"], ["みゅ", "myu"], ["みょ", "myo"],
    ["りゃ", "rya"], ["りゅ", "ryu"], ["りょ", "ryo"],
    ["ぎゃ", "gya"], ["ぎゅ", "gyu"], ["ぎょ", "gyo"],
    ["じゃ", "ja"],  ["じゅ", "ju"],  ["じょ", "jo"],
    ["びゃ", "bya"], ["びゅ", "byu"], ["びょ", "byo"],
    ["ぴゃ", "pya"], ["ぴゅ", "pyu"], ["ぴょ", "pyo"],
    ["ぁ", "a"], ["ぃ", "i"], ["ぅ", "u"], ["ぇ", "e"], ["ぉ", "o"],
    ["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"],
    ["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"],
    ["さ", "sa"], ["し", "shi"], ["す", "su"], ["せ", "se"], ["そ", "so"],
    ["た", "ta"], ["ち", "chi"], ["つ", "tsu"], ["て", "te"], ["と", "to"],
    ["な", "na"], ["に", "ni"], ["ぬ", "nu"], ["ね", "ne"], ["の", "no"],
    ["は", "ha"], ["ひ", "hi"], ["ふ", "fu"], ["へ", "he"], ["ほ", "ho"],
    ["ま", "ma"], ["み", "mi"], ["む", "mu"], ["め", "me"], ["も", "mo"],
    ["や", "ya"], ["ゆ", "yu"], ["よ", "yo"],
    ["ら", "ra"], ["り", "ri"], ["る", "ru"], ["れ", "re"], ["ろ", "ro"],
    ["わ", "wa"], ["ゐ", "wi"], ["ゑ", "we"], ["を", "o"], ["ん", "n"],
    ["が", "ga"], ["ぎ", "gi"], ["ぐ", "gu"], ["げ", "ge"], ["ご", "go"],
    ["ざ", "za"], ["じ", "ji"], ["ず", "zu"], ["ぜ", "ze"], ["ぞ", "zo"],
    ["だ", "da"], ["ぢ", "ji"], ["づ", "zu"], ["で", "de"], ["ど", "do"],
    ["ば", "ba"], ["び", "bi"], ["ぶ", "bu"], ["べ", "be"], ["ぼ", "bo"],
    ["ぱ", "pa"], ["ぴ", "pi"], ["ぷ", "pu"], ["ぺ", "pe"], ["ぽ", "po"],
    ["ゔ", "vu"]
  ];

  function katakanaToHiragana(str) {
    if (!str) return "";
    return str
      .normalize("NFKC")
      .replace(/[\u30a1-\u30f6]/g, (match) =>
        String.fromCharCode(match.charCodeAt(0) - 0x60)
      );
  }

  function normalizeHalfWidth(str) {
    if (!str) return "";
    return str
      .normalize("NFKC")
      .replace(/[－ー−‐]/g, "-")
      .trim();
  }

  function lookupKanaRomaji(str) {
    if (!str) return null;
    const two = str.slice(0, 2);
    const foundTwo = HIRAGANA_TO_ROMAJI.find(([kana]) => kana === two);
    if (foundTwo) return { romaji: foundTwo[1], len: 2 };

    const one = str.slice(0, 1);
    const foundOne = HIRAGANA_TO_ROMAJI.find(([kana]) => kana === one);
    if (foundOne) return { romaji: foundOne[1], len: 1 };

    return { romaji: one, len: 1 };
  }

  function hiraganaToRomaji(hira) {
    if (!hira) return "";
    const normalized = katakanaToHiragana(hira);
    let result = "";
    let i = 0;

    while (i < normalized.length) {
      const ch = normalized[i];

      if (ch === "っ") {
        const nextUnit = lookupKanaRomaji(normalized.slice(i + 1));
        if (nextUnit && nextUnit.romaji) {
          const firstChar = nextUnit.romaji[0];
          result += firstChar === "c" ? "t" : firstChar;
        }
        i += 1;
        continue;
      }

      if (ch === "ー") {
        i += 1;
        continue;
      }

      const unit = lookupKanaRomaji(normalized.slice(i));
      let romaji = unit.romaji;

      if (ch === "ん" && i + 1 < normalized.length) {
        const afterUnit = lookupKanaRomaji(normalized.slice(i + 1));
        if (afterUnit && /^[aiueoynmw]/i.test(afterUnit.romaji)) {
          romaji += "'";
        }
      }

      result += romaji;
      i += unit.len;
    }

    return result;
  }

  function capitalizeFirst(str) {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function parseJapaneseAddressParts(
    customAddressText,
    defaultPref,
    defaultCity,
    defaultTown,
    defaultKana1,
    defaultKana2,
    defaultKana3
  ) {
    const trimmed = (customAddressText || "").trim();
    const baseDefault = `${defaultPref}${defaultCity}${defaultTown}`.trim();

    if (!trimmed || trimmed === baseDefault) {
      return {
        prefKanji: defaultPref,
        cityKanji: defaultCity,
        townKanji: defaultTown,
        kana1: defaultKana1,
        kana2: defaultKana2,
        kana3: defaultKana3
      };
    }

    const prefMatch = trimmed.match(
      /^(北海道|青森県|岩手県|宮城県|秋田県|山形県|福島県|茨城県|栃木県|群馬県|埼玉県|千葉県|東京都|神奈川県|新潟県|富山県|石川県|福井県|山梨県|長野県|岐阜県|静岡県|愛知県|三重県|滋賀県|京都府|大阪府|兵庫県|奈良県|和歌山県|鳥取県|島根県|岡山県|広島県|山口県|徳島県|香川県|愛媛県|高知県|福岡県|佐賀県|長崎県|熊本県|大分県|宮崎県|鹿児島県|沖縄県)(.*)$/
    );

    const prefKanji = prefMatch ? prefMatch[1] : defaultPref;
    const afterPref = prefMatch ? prefMatch[2].trim() : trimmed;
    const cityMatch = afterPref.match(/^(.+?(?:市.+?区|市|区|町|村|郡))(.*)$/);

    const cityKanji = cityMatch ? cityMatch[1] : afterPref;
    const townKanji = cityMatch ? cityMatch[2].trim() : "";

    return {
      prefKanji,
      cityKanji,
      townKanji,
      kana1: prefKanji === defaultPref ? defaultKana1 : "",
      kana2: cityKanji === defaultCity ? defaultKana2 : "",
      kana3: townKanji === defaultTown ? defaultKana3 : ""
    };
  }

  function formatSingleAdminUnit(kanji, kana) {
    const hira = katakanaToHiragana(kana);
    const suffixes = [
      { ja: "市", en: "-shi", hiraRe: /し$/ },
      { ja: "区", en: "-ku", hiraRe: /く$/ },
      { ja: "町", en: "-cho", hiraRe: /(ちょう|まち)$/ },
      { ja: "村", en: "-mura", hiraRe: /(むら|そん)$/ },
      { ja: "郡", en: "-gun", hiraRe: /ぐん$/ }
    ];

    for (const s of suffixes) {
      if (kanji.endsWith(s.ja) && kanji.length > 1) {
        const baseKanji = kanji.slice(0, -1);
        const baseHira = hira.replace(s.hiraRe, "");
        return `${capitalizeFirst(hiraganaToRomaji(baseHira || baseKanji))}${s.en}`;
      }
    }

    return capitalizeFirst(hiraganaToRomaji(hira || kanji));
  }

  function formatCityEnglish(kanjiCity, kanaCity) {
    if (!kanjiCity) return "";

    const wardMatch = kanjiCity.match(/^(.+?[市郡])(.+?区)$/);
    if (wardMatch) {
      const cityPart = wardMatch[1];
      const wardPart = wardMatch[2];
      const cityEn = formatSingleAdminUnit(cityPart, "");
      const wardEn = formatSingleAdminUnit(wardPart, "");
      return `${wardEn}, ${cityEn}`;
    }

    return formatSingleAdminUnit(kanjiCity, kanaCity);
  }

  function formatTownEnglish(kanjiTown, kanaTown) {
    if (!kanjiTown || kanjiTown.includes("以下に掲載がない場合")) {
      return "";
    }
    const hira = katakanaToHiragana(kanaTown);
    return capitalizeFirst(hiraganaToRomaji(hira || kanjiTown));
  }

  function formatRoomEnglish(rawRoom) {
    const cleaned = normalizeHalfWidth(rawRoom);
    if (!cleaned) return "";
    return `#${cleaned.replace(/^[#♯]+/, "")}`;
  }

  function buildEnglishAddressLines(
    postalText,
    customAddressText,
    defaultPref,
    defaultCity,
    defaultTown,
    defaultKana1,
    defaultKana2,
    defaultKana3,
    chiban = "",
    building = "",
    room = ""
  ) {
    const parsed = parseJapaneseAddressParts(
      customAddressText,
      defaultPref,
      defaultCity,
      defaultTown,
      defaultKana1,
      defaultKana2,
      defaultKana3
    );

    const cleanPostal = normalizeHalfWidth(postalText);
    const prefEn =
      PREFECTURE_EN_MAP[parsed.prefKanji] ||
      capitalizeFirst(hiraganaToRomaji(katakanaToHiragana(parsed.kana1 || parsed.prefKanji)));
    const cityEn = formatCityEnglish(parsed.cityKanji, parsed.kana2);
    const townEn = formatTownEnglish(parsed.townKanji, parsed.kana3);

    const cleanChiban = normalizeHalfWidth(chiban);
    const cleanBuilding = normalizeHalfWidth(building);
    const cleanRoom = formatRoomEnglish(room);

    const buildingWithRoom = [cleanRoom, cleanBuilding].filter(Boolean).join(" ");
    const line1 = [buildingWithRoom, cleanChiban, townEn].filter(Boolean).join(", ");
    const prefAndPostal = cleanPostal ? `${prefEn} ${cleanPostal}` : prefEn;
    const line2 = [cityEn, prefAndPostal].filter(Boolean).join(", ");

    return [line1, line2, "JAPAN"].filter(Boolean);
  }

  function buildJapaneseAddress(addressText, chiban = "", building = "", room = "") {
    return [(addressText || "").trim(), chiban.trim(), building.trim(), room.trim()]
      .filter(Boolean)
      .join(" ");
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

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  function setCopyStatus(statusEl, iconClass, message, isError = false) {
    statusEl.innerHTML = "";

    const iconEl = document.createElement("i");
    iconEl.className = `fa-solid ${iconClass}`;
    iconEl.setAttribute("aria-hidden", "true");

    const textEl = document.createElement("span");
    textEl.textContent = message;

    statusEl.appendChild(iconEl);
    statusEl.appendChild(textEl);

    statusEl.classList.toggle("is-error", isError);
    statusEl.classList.add("is-visible");
  }

  function createCopyControl(buttonLabel, getTextToCopy) {
    const groupEl = document.createElement("div");
    groupEl.className = "copy-control";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";

    const btnIconEl = document.createElement("i");
    btnIconEl.className = "fa-regular fa-copy";
    btnIconEl.setAttribute("aria-hidden", "true");

    const btnTextEl = document.createElement("span");
    btnTextEl.textContent = buttonLabel;

    copyBtn.appendChild(btnIconEl);
    copyBtn.appendChild(btnTextEl);

    const copyStatusEl = document.createElement("span");
    copyStatusEl.className = "copy-status";
    copyStatusEl.setAttribute("aria-live", "polite");

    let statusTimerId = null;

    copyBtn.addEventListener("click", async () => {
      try {
        await copyToClipboard(getTextToCopy());
        setCopyStatus(copyStatusEl, "fa-check", "コピーしました", false);
      } catch (error) {
        console.error("コピーに失敗しました:", error);
        setCopyStatus(copyStatusEl, "fa-circle-exclamation", "コピーできませんでした", true);
      }

      if (statusTimerId !== null) clearTimeout(statusTimerId);
      statusTimerId = setTimeout(() => {
        copyStatusEl.innerHTML = "";
        copyStatusEl.classList.remove("is-visible", "is-error");
      }, 2000);
    });

    groupEl.appendChild(copyBtn);
    groupEl.appendChild(copyStatusEl);
    return groupEl;
  }

  function renderMapInto(containerEl, queryAddress) {
    if (!containerEl || !queryAddress) return;
    containerEl.style.display = "block";

    const nextSrc = `https://www.google.com/maps?q=${encodeURIComponent(queryAddress)}&output=embed`;
    const existingIframe = containerEl.querySelector("iframe");

    if (existingIframe) {
      if (existingIframe.getAttribute("src") !== nextSrc) {
        existingIframe.setAttribute("src", nextSrc);
      }
      return;
    }

    containerEl.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.src = nextSrc;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.allowFullscreen = true;
    containerEl.appendChild(iframe);
  }

  const params = new URLSearchParams(window.location.search);
  const initialPostal = params.get("postal") || "";
  const address1 = params.get("address1") || "";
  const address2 = params.get("address2") || "";
  const address3 = params.get("address3") || "";
  const kana1 = params.get("kana1") || "";
  const kana2 = params.get("kana2") || "";
  const kana3 = params.get("kana3") || "";

  const baseAddress = `${address1}${address2}${address3}`.trim();

  if (!baseAddress) {
    detailCard.textContent = "住所情報が見つかりませんでした。検索画面から住所を選択してください。";
    if (mapResult) mapResult.style.display = "none";
  } else {
    const state = {
      postal: initialPostal,
      addressText: baseAddress,
      chiban: "",
      building: "",
      room: ""
    };
    let mapUpdateTimerId = null;

    const splitGridEl = document.createElement("div");
    splitGridEl.className = "detail-split-grid";

    // 左枠：日本語住所表示
    const jpCardEl = document.createElement("div");
    jpCardEl.className = "detail-card--jp";

    const postalRowEl = document.createElement("div");
    postalRowEl.className = "detail-row";

    const postalEl = document.createElement("div");
    postalEl.className = "result-postal";

    const iconEl = document.createElement("img");
    iconEl.src = "postalsearch_icon_post_red.png";
    iconEl.alt = "郵便番号";
    iconEl.className = "result-postal-icon";

    const postalTextEl = document.createElement("span");
    postalTextEl.textContent = state.postal || "郵便番号なし";

    postalEl.appendChild(iconEl);
    postalEl.appendChild(postalTextEl);
    postalRowEl.appendChild(postalEl);
    postalRowEl.appendChild(createCopyControl("郵便番号をコピー", () => state.postal));

    const addressRowEl = document.createElement("div");
    addressRowEl.className = "detail-row detail-row--address";

    const addressEl = document.createElement("div");
    addressEl.className = "result-address";

    const defaultRubyGroupEl = document.createElement("span");
    defaultRubyGroupEl.className = "address-default-group";
    defaultRubyGroupEl.appendChild(createRubyPart(address1, kana1));
    defaultRubyGroupEl.appendChild(createRubyPart(address2, kana2));
    if (address3) defaultRubyGroupEl.appendChild(createRubyPart(address3, kana3));

    const jpExtraSpanEl = document.createElement("span");
    jpExtraSpanEl.className = "address-extra-text";

    addressEl.appendChild(defaultRubyGroupEl);
    addressEl.appendChild(jpExtraSpanEl);

    const addressCopyControlEl = createCopyControl("住所をコピー", () =>
      buildJapaneseAddress(state.addressText, state.chiban, state.building, state.room)
    );
    addressCopyControlEl.classList.add("copy-control--bottom-right");

    addressRowEl.appendChild(addressEl);
    addressRowEl.appendChild(addressCopyControlEl);
    jpCardEl.appendChild(postalRowEl);
    jpCardEl.appendChild(addressRowEl);

    // 右枠：英語変換コーナー
    const enPanelEl = document.createElement("section");
    enPanelEl.className = "detail-panel detail-panel--en";
    enPanelEl.setAttribute("aria-label", "英語住所への変換");

    const enHeaderEl = document.createElement("div");
    enHeaderEl.className = "detail-panel-header detail-panel-header--en";
    enHeaderEl.innerHTML = `<i class="fa-solid fa-earth-americas" aria-hidden="true"></i> 英語表記（海外発送向け）`;

    const extraBoxEl = document.createElement("div");
    extraBoxEl.className = "extra-address-box";

    const extraTitleEl = document.createElement("div");
    extraTitleEl.className = "extra-address-title";
    extraTitleEl.innerHTML =
      `<i class="fa-solid fa-pen-to-square" aria-hidden="true"></i> 郵便番号・住所・番地・建物名・部屋番号を入力`;

    const topInputsGridEl = document.createElement("div");
    topInputsGridEl.className = "extra-inputs-grid extra-inputs-grid--top";

    const bottomInputsGridEl = document.createElement("div");
    bottomInputsGridEl.className = "extra-inputs-grid extra-inputs-grid--bottom";

    const convertArrowWrapEl = document.createElement("div");
    convertArrowWrapEl.className = "convert-arrow-wrap";
    convertArrowWrapEl.setAttribute("aria-label", "英語表記へ変換");
    convertArrowWrapEl.innerHTML = `
      <i class="fa-solid fa-circle-down convert-arrow-icon" aria-hidden="true"></i>
      <span class="convert-arrow-label">英語表記に変換</span>
    `;

    const englishBoxEl = document.createElement("div");
    englishBoxEl.className = "english-address-box";

    const englishTextEl = document.createElement("div");
    englishTextEl.className = "english-address-text";

    const englishNoteEl = document.createElement("p");
    englishNoteEl.className = "english-address-note";
    englishNoteEl.textContent =
      "※ 郵便番号・住所・番地・建物名・部屋番号の入力内容が英語表記にリアルタイムで反映されます（特殊な読み方の地名は必要に応じて調整してください）。";

    function getCurrentEnglishLines() {
      return buildEnglishAddressLines(
        state.postal,
        state.addressText,
        address1,
        address2,
        address3,
        kana1,
        kana2,
        kana3,
        state.chiban,
        state.building,
        state.room
      );
    }

    function refreshJapaneseDisplay() {
      postalTextEl.textContent = state.postal.trim() || "郵便番号なし";

      const trimmedAddr = state.addressText.trim();
      const extras = [state.chiban.trim(), state.building.trim(), state.room.trim()].filter(Boolean);
      const isDefaultAddr = !trimmedAddr || trimmedAddr === baseAddress;

      defaultRubyGroupEl.style.display = isDefaultAddr ? "" : "none";
      jpExtraSpanEl.textContent = isDefaultAddr
        ? (extras.length > 0 ? ` ${extras.join(" ")}` : "")
        : [trimmedAddr, ...extras].join(" ");
    }

    function refreshEnglishAddress() {
      englishTextEl.innerHTML = "";
      getCurrentEnglishLines().forEach((line) => {
        const lineDiv = document.createElement("div");
        lineDiv.className = "english-address-line";
        lineDiv.textContent = line;
        englishTextEl.appendChild(lineDiv);
      });
    }

    function scheduleMapUpdate() {
      if (mapUpdateTimerId !== null) clearTimeout(mapUpdateTimerId);
      mapUpdateTimerId = setTimeout(() => {
        renderMapInto(
          mapResult,
          buildJapaneseAddress(state.addressText, state.chiban, state.building, state.room)
        );
      }, 350);
    }

    function syncAllViews({ updateMap = false } = {}) {
      refreshJapaneseDisplay();
      refreshEnglishAddress();
      if (updateMap) scheduleMapUpdate();
    }

    function createField(id, labelText, placeholderText, initialValue, key, updateMap) {
      const wrap = document.createElement("div");
      wrap.className = "extra-field";

      const lbl = document.createElement("label");
      lbl.htmlFor = id;
      lbl.className = "extra-field-label";
      lbl.textContent = labelText;

      const inp = document.createElement("input");
      inp.type = "text";
      inp.id = id;
      inp.className = "extra-field-input";
      inp.placeholder = placeholderText;
      inp.value = initialValue || "";
      inp.addEventListener("input", () => {
        state[key] = inp.value;
        syncAllViews({ updateMap });
      });

      wrap.appendChild(lbl);
      wrap.appendChild(inp);
      return wrap;
    }

    topInputsGridEl.appendChild(
      createField("postalEditInput", "郵便番号", "例：107-0062", state.postal, "postal", false)
    );
    topInputsGridEl.appendChild(
      createField(
        "addressEditInput",
        "住所（都道府県・市区町村・町域）",
        "例：東京都港区南青山",
        state.addressText,
        "addressText",
        true
      )
    );
    bottomInputsGridEl.appendChild(
      createField("chibanInput", "番地・号", "例：1-2-3", "", "chiban", true)
    );
    bottomInputsGridEl.appendChild(
      createField("buildingInput", "建物名・マンション名", "例：Sakura Heights", "", "building", true)
    );
    bottomInputsGridEl.appendChild(
      createField("roomInput", "部屋番号", "例：101 または #101", "", "room", true)
    );

    extraBoxEl.appendChild(extraTitleEl);
    extraBoxEl.appendChild(topInputsGridEl);
    extraBoxEl.appendChild(bottomInputsGridEl);

    englishBoxEl.appendChild(englishTextEl);
    englishBoxEl.appendChild(englishNoteEl);

    const enActionRowEl = document.createElement("div");
    enActionRowEl.className = "detail-row detail-row--end";
    enActionRowEl.appendChild(
      createCopyControl("英語住所をコピー", () => getCurrentEnglishLines().join("\n"))
    );

    enPanelEl.appendChild(enHeaderEl);
    enPanelEl.appendChild(extraBoxEl);
    enPanelEl.appendChild(convertArrowWrapEl);
    enPanelEl.appendChild(englishBoxEl);
    enPanelEl.appendChild(enActionRowEl);

    splitGridEl.appendChild(jpCardEl);
    splitGridEl.appendChild(enPanelEl);

    detailCard.innerHTML = "";
    detailCard.appendChild(splitGridEl);

    syncAllViews({ updateMap: false });
    renderMapInto(mapResult, baseAddress);
  }
}