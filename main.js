'use strict';

{
const postalcodeInput = document.getElementById("postalcode-input");
const searchBtn = document.getElementById("search-btn");
const addressResult = document.getElementById("addressResult");
const mapResult = document.getElementById("mapResult");

// 地図表示をクリアする関数
function clearMap() {
  mapResult.innerHTML = "";
}

// 住所パーツ（漢字＋カナ）から <ruby> 要素を作る関数
function createRubyPart(kanji, kana) {
  const ruby = document.createElement("ruby");
  ruby.textContent = kanji || "";

  if (kana) {
    const rt = document.createElement("rt");
    rt.textContent = kana;
    ruby.appendChild(rt);
  }

  return ruby;
}

// 郵便番号とふりがな付き住所を描画する関数
function renderAddress(formattedPostalCode, result) {
  addressResult.innerHTML = "";

// 郵便番号の表示
const postalEl = document.createElement("div");
postalEl.className = "result-postal";

const iconEl = document.createElement("img");
iconEl.src = "postalsearch_icon_post_red.png";
iconEl.alt = "郵便番号";
iconEl.className = "result-postal-icon";

const postalTextEl = document.createElement("span");
postalTextEl.textContent = `${formattedPostalCode}`;

postalEl.appendChild(iconEl);
postalEl.appendChild(postalTextEl);

  // ふりがな付き住所（<ruby>）の表示
  const addressEl = document.createElement("div");
  addressEl.className = "result-address";
  addressEl.appendChild(createRubyPart(result.address1, result.kana1));
  addressEl.appendChild(createRubyPart(result.address2, result.kana2));
  addressEl.appendChild(createRubyPart(result.address3, result.kana3));

  // ふりがな一覧（補助テキスト）
  const kanaText = `${result.kana1 || ""}${result.kana2 || ""}${result.kana3 || ""}`;
  const kanaPlainEl = document.createElement("div");
  kanaPlainEl.className = "result-kana-plain";
  kanaPlainEl.textContent = `（${kanaText}）`;

  addressResult.appendChild(postalEl);
  addressResult.appendChild(addressEl);
  addressResult.appendChild(kanaPlainEl);
}

// Googleマップ（埋め込み）を表示する関数
function renderMap(fullAddress) {
  clearMap();

  const iframe = document.createElement("iframe");
  const encodedAddress = encodeURIComponent(fullAddress);
  iframe.src = `https://www.google.com/maps?q=${encodedAddress}&output=embed`;
  iframe.loading = "lazy";
  iframe.referrerPolicy = "no-referrer-when-downgrade";
  iframe.allowFullscreen = true;

  mapResult.appendChild(iframe);
}

// 1. 入力中に半角数字とハイフン以外を自動で消す
postalcodeInput.addEventListener("input", () => {
  const currentValue = postalcodeInput.value;
  const sanitizedValue = currentValue.replace(/[^0-9-]/g, "");

  if (currentValue !== sanitizedValue) {
    postalcodeInput.value = sanitizedValue;
  }
});

// 2. 検索ボタンをクリックしたときの処理
searchBtn.addEventListener("click", async (event) => {
  event.preventDefault();

  const postalCode = postalcodeInput.value.trim();

  if (postalCode === "") {
    clearMap();
    addressResult.textContent = "郵便番号を入力してください。";
    return;
  }

  // 念のため検索時にも7桁の郵便番号形式かチェックする（例：「-」だけや桁不足を弾く）
  if (!/^\d{3}-?\d{4}$/.test(postalCode)) {
    clearMap();
    addressResult.textContent = "郵便番号は7桁の半角数字（例：100-0001 または 1000001）で入力してください。";
    return;
  }

  const digitsOnly = postalCode.replace("-", "");
  const formattedPostalCode = digitsOnly.slice(0, 3) + "-" + digitsOnly.slice(3);
  postalcodeInput.value = formattedPostalCode;

  try {
    clearMap();
    addressResult.textContent = "検索中...";

    const response = await fetch(
      `https://zipcloud.ibsnet.co.jp/api/search?zipcode=${digitsOnly}`
    );

    if (!response.ok) {
      throw new Error("通信に失敗しました");
    }

    const data = await response.json();

    if (data.results === null || data.results.length === 0) {
      addressResult.textContent = "該当する住所が見つかりませんでした。";
      return;
    }

    const result = data.results[0];
    const fullAddress = `${result.address1}${result.address2}${result.address3}`;

    renderAddress(formattedPostalCode, result);
    renderMap(fullAddress);
  } catch (error) {
    console.error("エラーが発生しました:", error);
    clearMap();
    addressResult.textContent = "住所の取得に失敗しました。";
  }
});
}
