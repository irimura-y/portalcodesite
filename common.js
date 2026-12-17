'use strict';

// 各ページで共通して使う関数をまとめたファイル

// 現在のページURLに合わせて、ヘッダーのナビゲーションリンクの見た目を切り替える関数
function syncHeaderNav() {
  // 今のURLの末尾からファイル名を取り出す（例：index.html）
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  // ヘッダー内のナビゲーションリンクをすべて取得する
  const links = document.querySelectorAll('.site-nav .site-nav-link');

  // リンクを1つずつ確認して、今のページと一致するものに目印をつける
  links.forEach((link) => {
    const hrefFile = link.getAttribute('href') || '';
    const isActive = hrefFile === currentFile;
    // is-active クラスを付け外しする
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

// カタカナをひらがなに変換する関数
function katakanaToHiragana(text) {
  // 文字が空ならそのまま空文字を返す
  if (!text) return '';
  // 全角・半角を整え、カタカナの文字コードをひらがなに変換する
  return text.normalize('NFKC').replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

// 郵便番号を「123-4567」のハイフン付き表示に整える関数
function formatPostal(rawPostal) {
  // 数字以外の文字を取り除く
  const digits = String(rawPostal || '').replace(/[^0-9]/g, '');
  // 7桁あれば先頭3桁と後ろ4桁の間にハイフンを入れる
  if (digits.length === 7) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }
  return rawPostal || '';
}

// 漢字の上にひらがなのルビ（<rt>）をつけた要素を作る関数
function createRubyPart(kanji, kana) {
  // ルビ用の <ruby> タグを作る
  const ruby = document.createElement('ruby');
  ruby.className = 'address-part';
  ruby.textContent = kanji || '';

  // よみがなをひらがなにして <rt> タグに入れる
  const hira = katakanaToHiragana(kana);
  if (hira) {
    const rt = document.createElement('rt');
    rt.textContent = hira;
    ruby.appendChild(rt);
  }
  return ruby;
}

// 詳細ページ（detail.html）へ渡すURLを作る関数
function createDetailUrl(item, fromPage) {
  // 住所や郵便番号、戻り元ページ名をクエリパラメータとしてまとめる
  const params = new URLSearchParams({
    postal: item.postalFormatted || '',
    address1: item.prefecture || '',
    address2: item.city || '',
    address3: item.town || '',
    kana1: item.prefKana || '',
    kana2: item.cityKana || '',
    kana3: item.townKana || '',
    from: fromPage
  });
  return `detail.html?${params.toString()}`;
}

// 検索結果の住所カード（クリックで詳細ページへ飛ぶリンク）を作る関数
function createAddressCard(item, fromPage) {
  // カード全体をクリックできる <a> タグを作る
  const link = document.createElement('a');
  link.className = 'result-item';
  link.href = createDetailUrl(item, fromPage);

  // 郵便番号と住所を入れる箱を作る
  const main = document.createElement('div');
  main.className = 'result-item-main';

  // 郵便番号の表示部分を作る
  const postalDiv = document.createElement('div');
  postalDiv.className = 'result-postal';

  const icon = document.createElement('img');
  icon.src = 'postalsearch_icon_post_red.png';
  icon.alt = '';
  icon.setAttribute('aria-hidden', 'true');
  icon.className = 'result-postal-icon';

  const postalText = document.createElement('span');
  postalText.textContent = item.postalFormatted || '郵便番号不明';

  postalDiv.appendChild(icon);
  postalDiv.appendChild(postalText);

  // 都道府県・市区町村・町域をルビ付きで並べる
  const addrDiv = document.createElement('div');
  addrDiv.className = 'result-address';
  if (item.prefecture) addrDiv.appendChild(createRubyPart(item.prefecture, item.prefKana));
  if (item.city) addrDiv.appendChild(createRubyPart(item.city, item.cityKana));
  if (item.town) addrDiv.appendChild(createRubyPart(item.town, item.townKana));

  main.appendChild(postalDiv);
  main.appendChild(addrDiv);

  // 右側の矢印アイコンを作る
  const arrow = document.createElement('i');
  arrow.className = 'fa-solid fa-chevron-right result-item-arrow';
  arrow.setAttribute('aria-hidden', 'true');

  link.appendChild(main);
  link.appendChild(arrow);
  return link;
}

// 入力欄の文字を消すクリアボタンの動作をセットする関数
function setupClearButton(inputEl, clearBtnEl, onClear) {
  // 必要な要素がなければ何もしない
  if (!inputEl || !clearBtnEl) return;

  // 入力欄が空ならボタンを隠し、文字が入っていれば表示する
  const updateButton = () => {
    clearBtnEl.hidden = inputEl.value.length === 0;
  };

  // 文字が入力されるたびにボタンの表示状態を更新する
  inputEl.addEventListener('input', updateButton);

  // クリアボタンを押したときに入力欄を空にして結果もリセットする
  clearBtnEl.addEventListener('click', () => {
    inputEl.value = '';
    updateButton();
    inputEl.focus();
    if (typeof onClear === 'function') onClear();
  });

  // 最初の表示状態を反映する
  updateButton();
}

// 渡された文字列をクリップボードにコピーする関数
async function copyTextToClipboard(text) {
  // ブラウザの新しいクリップボードAPIが使える場合
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // 使えない環境向けの予備処理（一時的なテキストエリアを作ってコピーする）
  const textarea = document.createElement('textarea');
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

// ファイル読み込み時にヘッダーの現在地表示を反映する
syncHeaderNav();