'use strict';

// 1ページに表示する件数
const ITEMS_PER_PAGE = 20;

// 使うHTML要素を取得する
const form = document.getElementById('postalSearchForm');
const postalInput = document.getElementById('postalcode-input');
const clearBtn = document.getElementById('clear-postal-btn');
const resultArea = document.getElementById('addressResult');
const countBadge = document.getElementById('resultCountBadge');

// 検索結果と現在のページ番号を覚えておく変数
let allResults = [];
let filteredResults = [];
let currentPage = 1;

// カタカナをひらがなに変換する関数
function toHiragana(str) {
  // 空文字ならそのまま空文字を返す
  if (!str) return '';
  // 全角カタカナの文字コードをずらしてひらがなにする
  return str.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

// 漢字とよみがな（ルビ）の要素を作る関数
function createRuby(kanji, kana) {
  // <ruby>タグを作る
  const ruby = document.createElement('ruby');
  // 漢字を入れる
  ruby.textContent = kanji;
  // よみがなをひらがなにする
  const hira = toHiragana(kana);
  // よみがながあれば<rt>タグで上に表示する
  if (hira) {
    const rt = document.createElement('rt');
    rt.textContent = hira;
    ruby.appendChild(rt);
  }
  return ruby;
}

// 住所1件分のリンクカードを作る関数
function createCard(item) {
  // 詳細ページへ飛ぶリンクを作る
  const link = document.createElement('a');
  link.className = 'result-item';
  // URLの後ろに住所データをくっつける
  const query = new URLSearchParams({
    postal: item.postal,
    address1: item.address1,
    address2: item.address2,
    address3: item.address3,
    kana1: item.kana1,
    kana2: item.kana2,
    kana3: item.kana3,
    from: 'index'
  });
  link.href = `detail.html?${query.toString()}`;

  // 郵便番号の表示部分を作る
  const postalDiv = document.createElement('div');
  postalDiv.className = 'result-postal';
  postalDiv.textContent = `〒${item.postal}`;

  // 住所（ルビ付き）の表示部分を作る
  const addrDiv = document.createElement('div');
  addrDiv.className = 'result-address';
  addrDiv.appendChild(createRuby(item.address1, item.kana1));
  addrDiv.appendChild(createRuby(item.address2, item.kana2));
  addrDiv.appendChild(createRuby(item.address3, item.kana3));

  // カードの中身をまとめる
  const mainDiv = document.createElement('div');
  mainDiv.className = 'result-item-main';
  mainDiv.appendChild(postalDiv);
  mainDiv.appendChild(addrDiv);
  link.appendChild(mainDiv);

  return link;
}

// 画面のリスト部分を表示する関数
function showList() {
  // 前の表示を消す
  const oldList = document.getElementById('resultList');
  if (oldList) oldList.remove();

  // 新しいリスト用のdivを作る
  const list = document.createElement('div');
  list.id = 'resultList';

  // 0件のときの表示
  if (filteredResults.length === 0) {
    countBadge.textContent = '0件';
    list.textContent = '該当する住所が見つかりませんでした。';
    resultArea.appendChild(list);
    return;
  }

  // 総ページ数を計算して、表示する範囲を決める
  const totalPages = Math.ceil(filteredResults.length / ITEMS_PER_PAGE);
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = filteredResults.slice(start, start + ITEMS_PER_PAGE);

  // 件数バッジと件数テキストを更新する
  countBadge.textContent = `${filteredResults.length}件`;
  const countText = document.createElement('div');
  countText.className = 'result-count';
  countText.textContent = `全${filteredResults.length}件中 ${start + 1}〜${start + pageItems.length}件を表示`;
  list.appendChild(countText);

  // 今ページのカードを順番に追加する
  for (const item of pageItems) {
    list.appendChild(createCard(item));
  }

  // ページが複数あるときはページボタンを作る
  if (totalPages > 1) {
    const nav = document.createElement('div');
    nav.className = 'pagination-nav';
    for (let p = 1; p <= totalPages; p++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = p === currentPage ? 'page-btn is-active' : 'page-btn';
      btn.textContent = String(p);
      btn.addEventListener('click', () => {
        currentPage = p;
        showList();
      });
      nav.appendChild(btn);
    }
    list.appendChild(nav);
  }

  resultArea.appendChild(list);
}

// 絞り込み欄を含めた結果エリア全体を表示する関数
function showResultArea() {
  // 一旦中身を空にする
  resultArea.innerHTML = '';

  // 結果が2件以上あるときだけ絞り込み入力欄を出す
  if (allResults.length > 1) {
    const filterInput = document.createElement('input');
    filterInput.type = 'text';
    filterInput.className = 'result-filter-input';
    filterInput.placeholder = '町名やよみがなで絞り込み';

    // 入力されるたびに絞り込む
    filterInput.addEventListener('input', () => {
      const word = toHiragana(filterInput.value).trim();
      filteredResults = allResults.filter((item) => {
        const text = toHiragana(`${item.address1}${item.address2}${item.address3}${item.kana3}`);
        return text.includes(word);
      });
      currentPage = 1;
      showList();
    });

    resultArea.appendChild(filterInput);
  }

  // 一覧を表示する
  showList();
}

// 入力欄の文字数に合わせてクリアボタンの表示を切り替える
postalInput.addEventListener('input', () => {
  clearBtn.hidden = postalInput.value.length === 0;
});

// クリアボタンを押したときの処理
clearBtn.addEventListener('click', () => {
  postalInput.value = '';
  clearBtn.hidden = true;
  allResults = [];
  filteredResults = [];
  countBadge.textContent = '';
  resultArea.innerHTML = '';
  postalInput.focus();
});

// 検索フォームを送信したときの処理
form.addEventListener('submit', async (event) => {
  // ページが再読み込みされないようにする
  event.preventDefault();

  // ハイフンを除いて7桁の数字を取り出す
  const digits = postalInput.value.trim().replace(/-/g, '');

  // 7桁の数字でない場合はメッセージを出して終了する
  if (!/^\d{7}$/.test(digits)) {
    countBadge.textContent = '';
    resultArea.textContent = '7桁の数字（例：107-0062）を入力してください。';
    return;
  }

  // 3桁-4桁の形に整えて入力欄に戻す
  const formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
  postalInput.value = formatted;
  clearBtn.hidden = false;

  // 検索中メッセージを出す
  countBadge.textContent = '';
  resultArea.textContent = '検索中...';

  // zipcloudのAPIにリクエストを送ってデータを取得する
  const response = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${digits}`);
  const data = await response.json();

  // 該当データがない場合の処理
  if (!data.results) {
    countBadge.textContent = '0件';
    resultArea.textContent = '該当する住所が見つかりませんでした。';
    return;
  }

  // 使いやすい形に整えて配列に入れる
  allResults = data.results.map((r) => ({
    postal: formatted,
    address1: r.address1,
    address2: r.address2,
    address3: r.address3,
    kana1: r.kana1,
    kana2: r.kana2,
    kana3: r.kana3
  }));
  filteredResults = [...allResults];
  currentPage = 1;

  // 画面に表示する
  showResultArea();
});