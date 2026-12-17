'use strict';

// 1ページに表示する件数
const ITEMS_PER_PAGE = 20;
// HeartRails Geo APIのURL
const GEO_API_URL = 'https://geoapi.heartrails.com/api/json';

// HTML上の表示エリアを取得する
const conditionEl = document.getElementById('postalSearchCondition');
const badgeEl = document.getElementById('postalResultCountBadge');
const resultEl = document.getElementById('postalResult');

// 検索結果の配列と現在のページ番号を覚えておく変数
let allResults = [];
let filteredResults = [];
let currentPage = 1;

// Geo APIにパラメータをつけてリクエストを送り、JSONデータを返す関数
async function callGeoApi(params) {
  // パラメータをURLのクエリ文字列（?method=...）に変換する
  const query = new URLSearchParams(params).toString();
  // APIに通信して返事を待つ
  const res = await fetch(`${GEO_API_URL}?${query}`);
  // 通信エラーがあれば例外を投げる
  if (!res.ok) throw new Error('Geo API error');
  // レスポンスの中身をJSONとして読み込む
  return res.json();
}

// APIから返ってきた1件分のデータを、カード表示用の形に整える関数
function toResultItem(loc) {
  return {
    postalFormatted: formatPostal(loc.postal),
    prefecture: loc.prefecture || '',
    city: loc.city || '',
    town: loc.town || '',
    prefKana: '',
    cityKana: katakanaToHiragana(loc['city-kana'] || loc.city_kana || ''),
    townKana: katakanaToHiragana(loc['town-kana'] || loc.town_kana || '')
  };
}

// 入力されたキーワードから住所候補を検索する関数
async function searchLocationsByKeyword(rawKeyword) {
  // 全角・半角を整えて前後の空白を取る
  const normalized = rawKeyword.normalize('NFKC').trim();
  if (!normalized) return [];

  // 「港区南青山」のように市区町村と町名が続く場合、後ろの町名部分を取り出す
  const splitMatch = normalized.match(/^(.+?(?:市.+?区|市|区|郡|町|村))(.+)$/);
  const searchWord = splitMatch ? splitMatch[2].trim() : normalized;

  // 部分一致検索（suggest + matching=like）でAPIから候補を取得する
  const data = await callGeoApi({
    method: 'suggest',
    matching: 'like',
    keyword: searchWord
  });

  // 住所データの配列を取り出す（なければ空配列にする）
  const locs = data?.response?.location || [];

  // 市区町村＋町名のように先頭部分も入っていた場合は、結合した住所でさらに絞り込む
  if (splitMatch) {
    const narrow = locs.filter((loc) => {
      const full = `${loc.prefecture || ''}${loc.city || ''}${loc.town || ''}`;
      return full.includes(normalized);
    });
    if (narrow.length > 0) return narrow;
  }

  return locs;
}

// 住所カード一覧とページボタンを描画する関数
function renderResultList(listContainer) {
  // 前の表示を空にする
  listContainer.innerHTML = '';

  // 0件のときの表示
  if (filteredResults.length === 0) {
    badgeEl.textContent = '0件';
    listContainer.textContent = '該当する郵便番号が見つかりませんでした。';
    return;
  }

  // 総ページ数を計算し、現在のページ番号が超えていたら1ページ目に戻す
  const totalPages = Math.ceil(filteredResults.length / ITEMS_PER_PAGE);
  if (currentPage > totalPages) currentPage = 1;

  // 今ページで表示するデータの開始位置と切り出し配列を決める
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = filteredResults.slice(start, start + ITEMS_PER_PAGE);

  // 件数バッジと表示範囲テキストを更新する
  badgeEl.textContent = `${filteredResults.length}件`;
  const countText = document.createElement('div');
  countText.className = 'result-count';
  countText.textContent = `全${filteredResults.length}件中 ${start + 1}〜${start + pageItems.length}件を表示`;
  listContainer.appendChild(countText);

  // 1件ずつカード（詳細ページへのリンク）を作って追加する
  pageItems.forEach((item) => {
    listContainer.appendChild(createAddressCard(item, 'postal-results'));
  });

  // ページが複数あるときはページ切り替えボタンを作る
  if (totalPages > 1) {
    const nav = document.createElement('div');
    nav.className = 'pagination-nav';

    const title = document.createElement('div');
    title.className = 'pagination-title';
    title.textContent = `${currentPage} / ${totalPages} ページ`;
    nav.appendChild(title);

    const btns = document.createElement('div');
    btns.className = 'pagination-buttons';

    for (let p = 1; p <= totalPages; p++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = p === currentPage ? 'page-btn is-active' : 'page-btn';
      btn.textContent = String(p);
      btn.addEventListener('click', () => {
        currentPage = p;
        renderResultList(listContainer);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      btns.appendChild(btn);
    }

    nav.appendChild(btns);
    listContainer.appendChild(nav);
  }
}

// 絞り込み入力欄と結果一覧全体を画面に表示する関数
function renderResultsView() {
  resultEl.innerHTML = '';

  // 検索結果が2件以上あるときだけ絞り込み入力欄を表示する
  if (allResults.length > 1) {
    const filterBox = document.createElement('div');
    filterBox.className = 'result-filter-box';

    const filterInput = document.createElement('input');
    filterInput.type = 'text';
    filterInput.className = 'result-filter-input';
    filterInput.placeholder = '町名・郵便番号で絞り込み';

    // 入力されるたびにひらがな・小文字にそろえて絞り込む
    filterInput.addEventListener('input', () => {
      const q = katakanaToHiragana(filterInput.value).trim().toLowerCase();
      filteredResults = q
        ? allResults.filter((item) => {
            const hay = katakanaToHiragana(
              `${item.postalFormatted} ${item.prefecture} ${item.city} ${item.town} ${item.townKana}`
            ).toLowerCase();
            return hay.includes(q);
          })
        : [...allResults];
      currentPage = 1;
      const listContainer = document.getElementById('postalResultList');
      if (listContainer) renderResultList(listContainer);
    });

    filterBox.appendChild(filterInput);
    resultEl.appendChild(filterBox);
  }

  // 一覧を表示するdivを作り、描画する
  const listContainer = document.createElement('div');
  listContainer.id = 'postalResultList';
  resultEl.appendChild(listContainer);
  renderResultList(listContainer);
}

// ページを開いたときにURLの条件（mode）を見て検索を実行する処理
(async function init() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode') || '';

  // キーワード検索（mode=keyword）の場合
  if (mode === 'keyword') {
    const q = (params.get('q') || '').trim();
    conditionEl.textContent = q ? `キーワード：「${q}」` : '';
    if (!q) {
      resultEl.textContent = '検索キーワードが指定されていません。';
      return;
    }

    resultEl.textContent = '検索中...';
    try {
      const locs = await searchLocationsByKeyword(q);
      allResults = locs.map(toResultItem);
      filteredResults = [...allResults];
      renderResultsView();
    } catch (err) {
      console.error(err);
      badgeEl.textContent = '';
      resultEl.textContent = '検索結果の取得に失敗しました。';
    }
    return;
  }

  // エリア検索（mode=area）の場合
  if (mode === 'area') {
    const pref = (params.get('pref') || '').trim();
    const city = (params.get('city') || '').trim();
    const town = (params.get('town') || '').trim();
    conditionEl.textContent = `エリア：${pref} ${city}${town ? ` ${town}` : ''}`;

    if (!pref || !city) {
      resultEl.textContent = '都道府県と市区町村が指定されていません。';
      return;
    }

    resultEl.textContent = '検索中...';
    try {
      // 指定した都道府県・市区町村の町域一覧をAPIから取得する
      const data = await callGeoApi({ method: 'getTowns', prefecture: pref, city });
      let locs = data?.response?.location || [];
      // 町域も選ばれている場合はその町域だけに絞る
      if (town) {
        locs = locs.filter((loc) => loc.town === town);
      }
      allResults = locs.map(toResultItem);
      filteredResults = [...allResults];
      renderResultsView();
    } catch (err) {
      console.error(err);
      badgeEl.textContent = '';
      resultEl.textContent = '検索結果の取得に失敗しました。';
    }
    return;
  }

  // modeがない場合
  resultEl.textContent = '検索条件が指定されていません。';
})();