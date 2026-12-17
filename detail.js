'use strict';

// HTML上の表示エリアや戻るリンクを取得する
const detailCard = document.getElementById('detailCard');
const mapResult = document.getElementById('mapResult');
const backLink = document.getElementById('detailBackLink');

// 都道府県名（日本語）を英語表記に変換するための対応表
const PREF_EN = {
  '北海道': 'Hokkaido', '青森県': 'Aomori', '岩手県': 'Iwate', '宮城県': 'Miyagi',
  '秋田県': 'Akita', '山形県': 'Yamagata', '福島県': 'Fukushima', '茨城県': 'Ibaraki',
  '栃木県': 'Tochigi', '群馬県': 'Gunma', '埼玉県': 'Saitama', '千葉県': 'Chiba',
  '東京都': 'Tokyo', '神奈川県': 'Kanagawa', '新潟県': 'Niigata', '富山県': 'Toyama',
  '石川県': 'Ishikawa', '福井県': 'Fukui', '山梨県': 'Yamanashi', '長野県': 'Nagano',
  '岐阜県': 'Gifu', '静岡県': 'Shizuoka', '愛知県': 'Aichi', '三重県': 'Mie',
  '滋賀県': 'Shiga', '京都府': 'Kyoto', '大阪府': 'Osaka', '兵庫県': 'Hyogo',
  '奈良県': 'Nara', '和歌山県': 'Wakayama', '鳥取県': 'Tottori', '島根県': 'Shimane',
  '岡山県': 'Okayama', '広島県': 'Hiroshima', '山口県': 'Yamaguchi', '徳島県': 'Tokushima',
  '香川県': 'Kagawa', '愛媛県': 'Ehime', '高知県': 'Kochi', '福岡県': 'Fukuoka',
  '佐賀県': 'Saga', '長崎県': 'Nagasaki', '熊本県': 'Kumamoto', '大分県': 'Oita',
  '宮崎県': 'Miyazaki', '鹿児島県': 'Kagoshima', '沖縄県': 'Okinawa'
};

// ひらがなをローマ字に直すための対応表
const KANA_MAP = [
  ['きゃ', 'kya'], ['きゅ', 'kyu'], ['きょ', 'kyo'],
  ['しゃ', 'sha'], ['しゅ', 'shu'], ['しょ', 'sho'],
  ['ちゃ', 'cha'], ['ちゅ', 'chu'], ['ちょ', 'cho'],
  ['にゃ', 'nya'], ['にゅ', 'nyu'], ['にょ', 'nyo'],
  ['ひゃ', 'hya'], ['ひゅ', 'hyu'], ['ひょ', 'hyo'],
  ['みゃ', 'mya'], ['みゅ', 'myu'], ['みょ', 'myo'],
  ['りゃ', 'rya'], ['りゅ', 'ryu'], ['りょ', 'ryo'],
  ['ぎゃ', 'gya'], ['ぎゅ', 'gyu'], ['ぎょ', 'gyo'],
  ['じゃ', 'ja'],  ['じゅ', 'ju'],  ['じょ', 'jo'],
  ['びゃ', 'bya'], ['びゅ', 'byu'], ['びょ', 'byo'],
  ['ぴゃ', 'pya'], ['ぴゅ', 'pyu'], ['ぴょ', 'pyo'],
  ['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o'],
  ['か', 'ka'], ['き', 'ki'], ['く', 'ku'], ['け', 'ke'], ['こ', 'ko'],
  ['さ', 'sa'], ['し', 'shi'], ['す', 'su'], ['せ', 'se'], ['そ', 'so'],
  ['た', 'ta'], ['ち', 'chi'], ['つ', 'tsu'], ['て', 'te'], ['と', 'to'],
  ['な', 'na'], ['に', 'ni'], ['ぬ', 'nu'], ['ね', 'ne'], ['の', 'no'],
  ['は', 'ha'], ['ひ', 'hi'], ['ふ', 'fu'], ['へ', 'he'], ['ほ', 'ho'],
  ['ま', 'ma'], ['み', 'mi'], ['む', 'mu'], ['め', 'me'], ['も', 'mo'],
  ['や', 'ya'], ['ゆ', 'yu'], ['よ', 'yo'],
  ['ら', 'ra'], ['り', 'ri'], ['る', 'ru'], ['れ', 're'], ['ろ', 'ro'],
  ['わ', 'wa'], ['を', 'o'], ['ん', 'n'],
  ['が', 'ga'], ['ぎ', 'gi'], ['ぐ', 'gu'], ['げ', 'ge'], ['ご', 'go'],
  ['ざ', 'za'], ['じ', 'ji'], ['ず', 'zu'], ['ぜ', 'ze'], ['ぞ', 'zo'],
  ['だ', 'da'], ['ぢ', 'ji'], ['づ', 'zu'], ['で', 'de'], ['ど', 'do'],
  ['ば', 'ba'], ['び', 'bi'], ['ぶ', 'bu'], ['べ', 'be'], ['ぼ', 'bo'],
  ['ぱ', 'pa'], ['ぴ', 'pi'], ['ぷ', 'pu'], ['ぺ', 'pe'], ['ぽ', 'po']
];

// かな文字をローマ字に変換する関数
function toRomaji(kanaText) {
  // カタカナをひらがなにし、伸ばし棒「ー」は取り除く
  const hira = katakanaToHiragana(kanaText).replace(/ー/g, '');
  // 変換したローマ字をためる変数
  let out = '';
  // 今見ている文字の位置
  let i = 0;

  // 文字の最後まで順番に調べる
  while (i < hira.length) {
    // 小さい「っ」はスキップして次の文字へ進む
    if (hira[i] === 'っ') {
      i += 1;
      continue;
    }
    // 2文字の組み合わせ（きゃ・しゃ など）に合うか探す
    const two = KANA_MAP.find(([k]) => k === hira.slice(i, i + 2));
    if (two) {
      out += two[1];
      i += 2;
      continue;
    }
    // 1文字に合うか探す
    const one = KANA_MAP.find(([k]) => k === hira[i]);
    if (one) {
      out += one[1];
    } else {
      // 表にない文字はそのまま残す
      out += hira[i];
    }
    i += 1;
  }
  return out;
}

// 英単語の先頭を大文字にする関数
function cap(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

// コピーボタンと「コピーしました」表示を作る関数
function createCopyButton(label, getText) {
  // ボタンとメッセージをまとめる箱を作る
  const wrap = document.createElement('div');
  wrap.className = 'copy-control';

  // コピー用ボタンを作る
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'copy-btn';
  btn.innerHTML = `<i class="fa-regular fa-copy" aria-hidden="true"></i><span>${label}</span>`;

  // コピー結果を表示する要素を作る
  const status = document.createElement('span');
  status.className = 'copy-status';
  status.setAttribute('aria-live', 'polite');

  // ボタンをクリックしたときの処理
  btn.addEventListener('click', async () => {
    try {
      // クリップボードに文字をコピーする
      await copyTextToClipboard(getText());
      status.textContent = 'コピーしました';
      status.classList.remove('is-error');
      status.classList.add('is-visible');
    } catch (err) {
      console.error(err);
      status.textContent = 'コピーできませんでした';
      status.classList.add('is-error', 'is-visible');
    }
    // 2秒後にメッセージを消す
    setTimeout(() => {
      status.textContent = '';
      status.classList.remove('is-visible', 'is-error');
    }, 2000);
  });

  wrap.appendChild(btn);
  wrap.appendChild(status);
  return wrap;
}

// Googleマップの埋め込み表示を更新する関数
function renderMap(query) {
  // 検索する住所が空なら何もしない
  if (!query) return;
  // 住所をURLに埋め込める形にしてGoogleマップのURLを作る
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  // すでにiframeがあればsrcだけ書き換える
  const iframe = mapResult.querySelector('iframe');
  if (iframe) {
    iframe.src = src;
    return;
  }
  // まだiframeがなければ新しく作って追加する
  mapResult.innerHTML = '';
  const newIframe = document.createElement('iframe');
  newIframe.src = src;
  newIframe.loading = 'lazy';
  newIframe.referrerPolicy = 'no-referrer-when-downgrade';
  newIframe.allowFullscreen = true;
  mapResult.appendChild(newIframe);
}

// URLの後ろ（?postal=... など）から住所データを取り出す
const params = new URLSearchParams(window.location.search);
const fromPage = params.get('from') || 'index';
const initialPostal = params.get('postal') || '';
const address1 = params.get('address1') || '';
const address2 = params.get('address2') || '';
const address3 = params.get('address3') || '';
const kana1 = params.get('kana1') || '';
const kana2 = params.get('kana2') || '';
const kana3 = params.get('kana3') || '';

// どこから来たかに合わせて「戻る」リンクの文字や動きを変える
if (fromPage === 'postal-results') {
  backLink.href = 'postal-results.html';
  backLink.querySelector('span').textContent = '検索結果一覧に戻る';
  backLink.addEventListener('click', (e) => {
    if (window.history.length > 1) {
      e.preventDefault();
      window.history.back();
    }
  });
}

// 都道府県・市区町村・町域をつなげた基本の住所を作る
const baseAddress = `${address1}${address2}${address3}`.trim();

// 住所データがない場合の表示
if (!baseAddress) {
  detailCard.textContent = '住所情報が見つかりませんでした。検索画面から住所を選択してください。';
  mapResult.style.display = 'none';
} else {
  // 画面で編集できる入力値をまとめて管理するオブジェクト
  const state = {
    postal: initialPostal,
    addressText: baseAddress,
    chiban: '',
    building: '',
    room: ''
  };

  // 番地や建物名も含めた日本語の住所を作る関数
  function getJpFullAddress() {
    return [state.addressText.trim(), state.chiban.trim(), state.building.trim(), state.room.trim()]
      .filter(Boolean)
      .join(' ');
  }

  // 英語住所の各行を作る関数
  function getEnLines() {
    const prefEn = PREF_EN[address1] || cap(toRomaji(kana1 || address1));
    const cityBase = address2.replace(/(市|区|町|村)$/, '');
    const cityEn = cap(toRomaji(kana2 || cityBase));
    const townEn = address3 && !address3.includes('以下に掲載がない場合')
      ? cap(toRomaji(kana3 || address3))
      : '';

    const roomPart = state.room.trim() ? `#${state.room.trim().replace(/^#/, '')}` : '';
    const bldgPart = [roomPart, state.building.trim()].filter(Boolean).join(' ');
    const line1 = [bldgPart, state.chiban.trim(), townEn].filter(Boolean).join(', ');
    const prefPostal = [prefEn, state.postal.trim()].filter(Boolean).join(' ');
    const line2 = [cityEn, prefPostal].filter(Boolean).join(', ');

    return [line1, line2, 'JAPAN'].filter(Boolean);
  }

  // 詳細カードのHTMLの骨組みを作る
  detailCard.innerHTML = `
    <div class="detail-split-grid">
      <div class="detail-card--jp">
        <div class="detail-row">
          <div class="result-postal">
            <img src="postalsearch_icon_post_red.png" alt="" aria-hidden="true" class="result-postal-icon">
            <span id="detailPostalText"></span>
          </div>
          <div id="postalCopySlot"></div>
        </div>

        <div class="detail-row detail-row--address">
          <div class="result-address" id="detailAddressText"></div>
          <div id="addressCopySlot" class="copy-control--bottom-right"></div>
        </div>
      </div>

      <section class="detail-panel detail-panel--en" aria-label="英語住所への変換">
        <div class="detail-panel-header detail-panel-header--en">
          <i class="fa-solid fa-earth-americas" aria-hidden="true"></i>
          <span>英語表記（海外発送向け）</span>
        </div>

        <div class="extra-address-box">
          <div class="extra-address-title">番地・建物名・部屋番号を追加</div>
          <div class="extra-inputs-grid extra-inputs-grid--top">
            <div class="extra-field">
              <label for="editPostal" class="extra-field-label">郵便番号</label>
              <input type="text" id="editPostal" class="extra-field-input">
            </div>
            <div class="extra-field">
              <label for="editAddress" class="extra-field-label">住所</label>
              <input type="text" id="editAddress" class="extra-field-input">
            </div>
          </div>
          <div class="extra-inputs-grid extra-inputs-grid--bottom">
            <div class="extra-field">
              <label for="editChiban" class="extra-field-label">番地・号</label>
              <input type="text" id="editChiban" class="extra-field-input" placeholder="例：1-2-3">
            </div>
            <div class="extra-field">
              <label for="editBuilding" class="extra-field-label">建物名</label>
              <input type="text" id="editBuilding" class="extra-field-input" placeholder="例：Sakura Heights">
            </div>
            <div class="extra-field">
              <label for="editRoom" class="extra-field-label">部屋番号</label>
              <input type="text" id="editRoom" class="extra-field-input" placeholder="例：101">
            </div>
          </div>
        </div>

        <div class="english-address-box">
          <div class="english-address-text" id="englishAddressOut"></div>
        </div>

        <div class="detail-row detail-row--end" id="enCopySlot"></div>
      </section>
    </div>
  `;

  // 作った要素を取得してコピーボタンを配置する
  const postalTextEl = document.getElementById('detailPostalText');
  const addressTextEl = document.getElementById('detailAddressText');
  const englishOutEl = document.getElementById('englishAddressOut');

  document.getElementById('postalCopySlot').appendChild(
    createCopyButton('郵便番号をコピー', () => state.postal.trim())
  );
  document.getElementById('addressCopySlot').appendChild(
    createCopyButton('住所をコピー', getJpFullAddress)
  );
  document.getElementById('enCopySlot').appendChild(
    createCopyButton('英語住所をコピー', () => getEnLines().join('\n'))
  );

  // 入力欄を取得して初期値を入れる
  const editPostal = document.getElementById('editPostal');
  const editAddress = document.getElementById('editAddress');
  const editChiban = document.getElementById('editChiban');
  const editBuilding = document.getElementById('editBuilding');
  const editRoom = document.getElementById('editRoom');

  editPostal.value = state.postal;
  editAddress.value = state.addressText;

  // 日本語住所と英語住所の表示を最新にする関数
  function updateView() {
    postalTextEl.textContent = state.postal.trim() || '郵便番号なし';

    addressTextEl.innerHTML = '';
    if (state.addressText.trim() === baseAddress) {
      addressTextEl.appendChild(createRubyPart(address1, kana1));
      addressTextEl.appendChild(createRubyPart(address2, kana2));
      if (address3) addressTextEl.appendChild(createRubyPart(address3, kana3));
    } else {
      const span = document.createElement('span');
      span.textContent = state.addressText.trim();
      addressTextEl.appendChild(span);
    }

    const extra = [state.chiban.trim(), state.building.trim(), state.room.trim()].filter(Boolean).join(' ');
    if (extra) {
      const extraSpan = document.createElement('span');
      extraSpan.className = 'address-extra-text';
      extraSpan.textContent = ` ${extra}`;
      addressTextEl.appendChild(extraSpan);
    }

    englishOutEl.innerHTML = getEnLines()
      .map((line) => `<div class="english-address-line">${line}</div>`)
      .join('');
  }

  // 入力欄が変わったときに画面と地図を更新する処理
  let mapTimer = null;
  function handleInput() {
    state.postal = editPostal.value;
    state.addressText = editAddress.value;
    state.chiban = editChiban.value;
    state.building = editBuilding.value;
    state.room = editRoom.value;
    updateView();

    // 入力のたびにすぐ通信しないよう、少し待ってから地図を更新する
    clearTimeout(mapTimer);
    mapTimer = setTimeout(() => {
      renderMap(getJpFullAddress());
    }, 350);
  }

  // すべての入力欄にinputイベントを登録する
  [editPostal, editAddress, editChiban, editBuilding, editRoom].forEach((inp) => {
    inp.addEventListener('input', handleInput);
  });

  // 最初の表示と地図の描画を行う
  updateView();
  renderMap(baseAddress);
  mapResult.classList.add('detail-card-map');
  detailCard.querySelector('.detail-card--jp').appendChild(mapResult);
}