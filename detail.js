'use strict';

{
  const detailCard = document.getElementById("detailCard");
  const mapResult = document.getElementById("mapResult");

  // カタカナ（半角・全角）をひらがなに変換する関数
  function katakanaToHiragana(str) {
    if (!str) return "";
    return str
      .normalize("NFKC")
      .replace(/[\u30a1-\u30f6]/g, (match) =>
        String.fromCharCode(match.charCodeAt(0) - 0x60)
      );
  }

  // 住所パーツ（漢字＋ひらがな）から <ruby> 要素を作る関数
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

  // 文字列をクリップボードにコピーする関数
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

  // 案内表示にアイコン＋テキストをセットする関数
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

  // コピーボタンと完了案内メッセージを作る関数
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
      const textToCopy = getTextToCopy();

      try {
        await copyToClipboard(textToCopy);
        setCopyStatus(copyStatusEl, "fa-check", "コピーしました", false);
      } catch (error) {
        console.error("コピーに失敗しました:", error);
        setCopyStatus(copyStatusEl, "fa-circle-exclamation", "コピーできませんでした", true);
      }

      if (statusTimerId !== null) {
        clearTimeout(statusTimerId);
      }

      statusTimerId = setTimeout(() => {
        copyStatusEl.innerHTML = "";
        copyStatusEl.classList.remove("is-visible", "is-error");
      }, 2000);
    });

    groupEl.appendChild(copyBtn);
    groupEl.appendChild(copyStatusEl);
    return groupEl;
  }

  // Googleマップ（埋め込み）を表示する関数
  function renderMap(fullAddress) {
    mapResult.innerHTML = "";

    const iframe = document.createElement("iframe");
    const encodedAddress = encodeURIComponent(fullAddress);
    iframe.src = `https://www.google.com/maps?q=${encodedAddress}&output=embed`;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.allowFullscreen = true;

    mapResult.appendChild(iframe);
  }

  // URLパラメータから住所情報を取得して描画する
  const params = new URLSearchParams(window.location.search);
  const postal = params.get("postal") || "";
  const address1 = params.get("address1") || "";
  const address2 = params.get("address2") || "";
  const address3 = params.get("address3") || "";
  const kana1 = params.get("kana1") || "";
  const kana2 = params.get("kana2") || "";
  const kana3 = params.get("kana3") || "";

  const fullAddress = `${address1}${address2}${address3}`.trim();

  if (!fullAddress) {
    detailCard.textContent = "住所情報が見つかりませんでした。検索画面から住所を選択してください。";
  } else {
    // 1. 郵便番号行（郵便番号 ＋ コピーボタン）
    const postalRowEl = document.createElement("div");
    postalRowEl.className = "detail-row";

    const postalEl = document.createElement("div");
    postalEl.className = "result-postal";

    const iconEl = document.createElement("img");
    iconEl.src = "postalsearch_icon_post_red.png";
    iconEl.alt = "郵便番号";
    iconEl.className = "result-postal-icon";

    const postalTextEl = document.createElement("span");
    postalTextEl.textContent = postal || "郵便番号なし";

    postalEl.appendChild(iconEl);
    postalEl.appendChild(postalTextEl);

    postalRowEl.appendChild(postalEl);
    if (postal) {
      postalRowEl.appendChild(createCopyControl("郵便番号をコピー", () => postal));
    }

    // 2. 住所行（ふりがな付き住所 ＋ コピーボタン）
    const addressRowEl = document.createElement("div");
    addressRowEl.className = "detail-row detail-row--address";

    const addressEl = document.createElement("div");
    addressEl.className = "result-address";
    addressEl.appendChild(createRubyPart(address1, kana1));
    addressEl.appendChild(createRubyPart(address2, kana2));
    addressEl.appendChild(createRubyPart(address3, kana3));

    addressRowEl.appendChild(addressEl);
    addressRowEl.appendChild(createCopyControl("住所をコピー", () => fullAddress));

    detailCard.appendChild(postalRowEl);
    detailCard.appendChild(addressRowEl);

    // Googleマップを表示
    renderMap(fullAddress);
  }
}