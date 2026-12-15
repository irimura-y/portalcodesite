'use strict';

{
  const postalcodeInput = document.getElementById("postalcode-input");
  const searchBtn = document.getElementById("search-btn");
  const addressResult = document.getElementById("addressResult");
  const resultCountBadge = document.getElementById("resultCountBadge");

  const FETCH_LIMIT = 1000;        // 全件取得するための大きめの上限値
  const ITEMS_PER_PAGE = 20;       // 1ページあたりの最大表示件数

  // 検索結果と現在の表示状態を保持する変数
  let allResults = [];
  let currentPostalCode = "";
  let currentPage = 1;

  // ラベル横の件数表示を更新する関数
  function updateFoundCount(countText = "") {
    if (!resultCountBadge) return;
    resultCountBadge.textContent = countText;
  }

  // カタカナ（半角・全角）をひらがなに変換する関数
  function katakanaToHiragana(str) {
    if (!str) return "";
    return str
      .normalize("NFKC")
      .replace(/[\u30a1-\u30f6]/g, (match) =>
        String.fromCharCode(match.charCodeAt(0) - 0x60)
      );
  }

  // 詳細ページ（detail.html）へのURLを作る関数
  function createAddressDetailUrl(formattedPostalCode, result) {
    const params = new URLSearchParams({
      postal: formattedPostalCode,
      address1: result.address1 || "",
      address2: result.address2 || "",
      address3: result.address3 || "",
      kana1: result.kana1 || "",
      kana2: result.kana2 || "",
      kana3: result.kana3 || ""
    });
    return `detail.html?${params.toString()}`;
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

  // 郵便番号と住所を1つにまとめたリンクカード要素を作る関数
  function createAddressItem(formattedPostalCode, result) {
    const itemEl = document.createElement("a");
    itemEl.className = "result-item";
    itemEl.href = createAddressDetailUrl(formattedPostalCode, result);

    const mainEl = document.createElement("div");
    mainEl.className = "result-item-main";

    // 郵便番号の表示
    const postalEl = document.createElement("div");
    postalEl.className = "result-postal";

    const iconEl = document.createElement("img");
    iconEl.src = "postalsearch_icon_post_red.png";
    iconEl.alt = "郵便番号";
    iconEl.className = "result-postal-icon";

    const postalTextEl = document.createElement("span");
    postalTextEl.textContent = formattedPostalCode;

    postalEl.appendChild(iconEl);
    postalEl.appendChild(postalTextEl);

    // ふりがな付き住所（<ruby>）の表示
    const addressEl = document.createElement("div");
    addressEl.className = "result-address";
    addressEl.appendChild(createRubyPart(result.address1, result.kana1));
    addressEl.appendChild(createRubyPart(result.address2, result.kana2));
    addressEl.appendChild(createRubyPart(result.address3, result.kana3));

    mainEl.appendChild(postalEl);
    mainEl.appendChild(addressEl);

    // 右端の遷移矢印アイコン
    const arrowEl = document.createElement("i");
    arrowEl.className = "fa-solid fa-chevron-right result-item-arrow";
    arrowEl.setAttribute("aria-hidden", "true");

    itemEl.appendChild(mainEl);
    itemEl.appendChild(arrowEl);

    return itemEl;
  }

  // ページ目次（前へ・ページ番号・次へ）を作る関数
  function createPaginationNav(totalPages) {
    const navEl = document.createElement("nav");
    navEl.className = "pagination-nav";
    navEl.setAttribute("aria-label", "検索結果ページ目次");

    const titleEl = document.createElement("div");
    titleEl.className = "pagination-title";
    titleEl.textContent = `目次（${currentPage} / ${totalPages} ページ）`;
    navEl.appendChild(titleEl);

    const buttonsWrap = document.createElement("div");
    buttonsWrap.className = "pagination-buttons";

    // 「前へ」ボタン
    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "page-btn";
    prevBtn.textContent = "← 前へ";
    prevBtn.disabled = currentPage <= 1;
    prevBtn.addEventListener("click", () => {
      if (currentPage > 1) {
        goToPage(currentPage - 1);
      }
    });
    buttonsWrap.appendChild(prevBtn);

    // 各ページ番号ボタン（1, 2, 3...）
    for (let page = 1; page <= totalPages; page++) {
      const pageBtn = document.createElement("button");
      pageBtn.type = "button";
      pageBtn.className = "page-btn";
      pageBtn.textContent = String(page);

      if (page === currentPage) {
        pageBtn.classList.add("is-active");
        pageBtn.setAttribute("aria-current", "page");
      }

      pageBtn.addEventListener("click", () => {
        goToPage(page);
      });

      buttonsWrap.appendChild(pageBtn);
    }

    // 「次へ」ボタン
    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "page-btn";
    nextBtn.textContent = "次へ →";
    nextBtn.disabled = currentPage >= totalPages;
    nextBtn.addEventListener("click", () => {
      if (currentPage < totalPages) {
        goToPage(currentPage + 1);
      }
    });
    buttonsWrap.appendChild(nextBtn);

    navEl.appendChild(buttonsWrap);
    return navEl;
  }

  // 指定ページに切り替えて再描画する関数
  function goToPage(page) {
    const totalPages = Math.ceil(allResults.length / ITEMS_PER_PAGE);
    if (page < 1 || page > totalPages) {
      return;
    }

    currentPage = page;
    renderCurrentPage();
  }

  // 現在のページ（最大20件）を描画する関数
  function renderCurrentPage() {
    addressResult.innerHTML = "";

    const totalCount = allResults.length;
    const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const pageResults = allResults.slice(startIndex, endIndex);

    // ラベル横に総件数を表示
    updateFoundCount(`${totalCount}件見つかりました`);

    // 件数の案内を表示
    const countEl = document.createElement("div");
    countEl.className = "result-count";
    const displayStart = startIndex + 1;
    const displayEnd = startIndex + pageResults.length;
    countEl.textContent = `全${totalCount}件中 ${displayStart}〜${displayEnd}件を表示`;
    addressResult.appendChild(countEl);

    // 2ページ以上ある場合は上部に目次を表示
    if (totalPages > 1) {
      addressResult.appendChild(createPaginationNav(totalPages));
    }

    // 現在のページの住所一覧を描画
    pageResults.forEach((result) => {
      const itemEl = createAddressItem(currentPostalCode, result);
      addressResult.appendChild(itemEl);
    });

    // 2ページ以上ある場合は下部にも目次を表示
    if (totalPages > 1) {
      addressResult.appendChild(createPaginationNav(totalPages));
    }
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
      allResults = [];
      updateFoundCount("");
      addressResult.textContent = "郵便番号を入力してください。";
      return;
    }

    // 念のため検索時にも7桁の郵便番号形式かチェックする（例：「-」だけや桁不足を弾く）
    if (!/^\d{3}-?\d{4}$/.test(postalCode)) {
      allResults = [];
      updateFoundCount("");
      addressResult.textContent = "郵便番号は7桁の半角数字（例：100-0001 または 1000001）で入力してください。";
      return;
    }

    const digitsOnly = postalCode.replace("-", "");
    const formattedPostalCode = digitsOnly.slice(0, 3) + "-" + digitsOnly.slice(3);
    postalcodeInput.value = formattedPostalCode;

    try {
      allResults = [];
      updateFoundCount("");
      addressResult.textContent = "検索中...";

      const response = await fetch(
        `https://zipcloud.ibsnet.co.jp/api/search?zipcode=${digitsOnly}&limit=${FETCH_LIMIT}`
      );

      if (!response.ok) {
        throw new Error("通信に失敗しました");
      }

      const data = await response.json();

      if (data.results === null || data.results.length === 0) {
        updateFoundCount("0件見つかりました");
        addressResult.textContent = "該当する住所が見つかりませんでした。";
        return;
      }

      allResults = data.results;
      currentPostalCode = formattedPostalCode;
      currentPage = 1;

      renderCurrentPage();
    } catch (error) {
      console.error("エラーが発生しました:", error);
      allResults = [];
      updateFoundCount("");
      addressResult.textContent = "住所の取得に失敗しました。";
    }
  });
}