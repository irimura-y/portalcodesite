'use strict';

// HeartRails Geo APIのURL
const GEO_API_URL = 'https://geoapi.heartrails.com/api/json';

// 47都道府県の一覧配列
const PREFECTURES = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
  '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
  '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
  '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'
];

// 地方ごとの表示位置・色・含まれる都道府県のデータ
const REGIONS = {
  hokkaido: { label: '北海道', x: 2, y: 0, color: '#dbeafe', prefs: [{ name: '北海道', x: 0, y: 0 }] },
  tohoku: {
    label: '東北', x: 2, y: 1, color: '#e0f2fe',
    prefs: [
      { name: '青森県', x: 1, y: 0 }, { name: '秋田県', x: 0, y: 1 },
      { name: '岩手県', x: 1, y: 1 }, { name: '山形県', x: 0, y: 2 },
      { name: '宮城県', x: 1, y: 2 }, { name: '福島県', x: 1, y: 3 }
    ]
  },
  kanto: {
    label: '関東', x: 2, y: 2, color: '#dcfce7',
    prefs: [
      { name: '栃木県', x: 1, y: 0 }, { name: '茨城県', x: 2, y: 0 },
      { name: '群馬県', x: 0, y: 1 }, { name: '埼玉県', x: 1, y: 1 },
      { name: '千葉県', x: 2, y: 1 }, { name: '東京都', x: 1, y: 2 },
      { name: '神奈川県', x: 0, y: 2 }
    ]
  },
  chubu: {
    label: '中部', x: 1, y: 2, color: '#fef9c3',
    prefs: [
      { name: '新潟県', x: 2, y: 0 }, { name: '石川県', x: 0, y: 1 },
      { name: '富山県', x: 1, y: 1 }, { name: '長野県', x: 2, y: 1 },
      { name: '福井県', x: 0, y: 2 }, { name: '岐阜県', x: 1, y: 2 },
      { name: '山梨県', x: 2, y: 2 }, { name: '静岡県', x: 2, y: 3 },
      { name: '愛知県', x: 1, y: 3 }
    ]
  },
  kinki: {
    label: '近畿', x: 1, y: 3, color: '#fce7f3',
    prefs: [
      { name: '滋賀県', x: 1, y: 0 }, { name: '京都府', x: 0, y: 1 },
      { name: '三重県', x: 2, y: 1 }, { name: '兵庫県', x: 0, y: 2 },
      { name: '大阪府', x: 1, y: 2 }, { name: '奈良県', x: 2, y: 2 },
      { name: '和歌山県', x: 1, y: 3 }
    ]
  },
  chugoku: {
    label: '中国', x: 0, y: 2, color: '#ffedd5',
    prefs: [
      { name: '鳥取県', x: 1, y: 0 }, { name: '島根県', x: 0, y: 0 },
      { name: '岡山県', x: 1, y: 1 }, { name: '広島県', x: 0, y: 1 },
      { name: '山口県', x: 0, y: 2 }
    ]
  },
  shikoku: {
    label: '四国', x: 0, y: 3, color: '#f3e8ff',
    prefs: [
      { name: '香川県', x: 1, y: 0 }, { name: '徳島県', x: 2, y: 0 },
      { name: '愛媛県', x: 0, y: 1 }, { name: '高知県', x: 1, y: 1 }
    ]
  },
  kyushu: {
    label: '九州・沖縄', x: 0, y: 4, color: '#fee2e2',
    prefs: [
      { name: '福岡県', x: 1, y: 0 }, { name: '佐賀県', x: 0, y: 0 },
      { name: '大分県', x: 2, y: 0 }, { name: '長崎県', x: 0, y: 1 },
      { name: '熊本県', x: 1, y: 1 }, { name: '宮崎県', x: 2, y: 1 },
      { name: '鹿児島県', x: 1, y: 2 }, { name: '沖縄県', x: 0, y: 3 }
    ]
  }
};

// HTMLの入力欄・ボタン・表示エリアを取得する
const keywordInput = document.getElementById('address-keyword-input');
const clearKeywordBtn = document.getElementById('clear-address-btn');
const keywordSearchBtn = document.getElementById('address-search-btn');
const mapContainer = document.getElementById('japanMapContainer');
const mapLabel = document.getElementById('selectedMapPrefLabel');
const backToRegionsBtn = document.getElementById('backToRegionsBtn');
const prefSelect = document.getElementById('prefSelect');
const citySelect = document.getElementById('citySelect');
const townSelect = document.getElementById('townSelect');
const areaSearchBtn = document.getElementById('area-search-btn');

// 今選ばれている地方・都道府県・市区町村などを覚えておく変数
let activeRegionKey = null;
let selectedPrefName = '';
let selectedCityName = '';
let prefCities = [];

// キーワード入力欄のクリアボタンを有効化する（common.jsの関数）
setupClearButton(keywordInput, clearKeywordBtn);

// Geo APIに条件をつけて通信し、JSONデータを受け取る関数
async function callGeoApi(params) {
  // オブジェクトをURLのクエリ文字列（?method=...）に変換する
  const query = new URLSearchParams(params).toString();
  // APIへリクエストを送り、返事を待つ
  const res = await fetch(`${GEO_API_URL}?${query}`);
  // 通信がうまくいかなかった場合はエラーを出す
  if (!res.ok) throw new Error('Geo API error');
  // 受け取ったデータをJSONとして読み込む
  return res.json();
}

// 都道府県名から、どの地方（REGIONSのキー）に属するか探す関数
function findRegionByPref(prefName) {
  return Object.entries(REGIONS).find(([, r]) =>
    r.prefs.some((p) => p.name === prefName)
  )?.[0] || null;
}

// SVGで四角いタイル（地方・都道府県ボタン）を作る関数
function makeTile({ x, y, w, h, fill, text, isSelected, onClick }) {
  // SVG要素を作るときの名前空間（決まり文句）
  const ns = 'http://www.w3.org/2000/svg';
  // 四角と文字をまとめるグループ（<g>）を作る
  const g = document.createElementNS(ns, 'g');
  g.setAttribute('class', isSelected ? 'map-pref-group is-selected' : 'map-pref-group');
  g.setAttribute('tabindex', '0');
  g.setAttribute('role', 'button');

  // 四角形（<rect>）を作る
  const rect = document.createElementNS(ns, 'rect');
  rect.setAttribute('x', String(x));
  rect.setAttribute('y', String(y));
  rect.setAttribute('width', String(w));
  rect.setAttribute('height', String(h));
  rect.setAttribute('rx', '8');
  rect.setAttribute('fill', fill);
  rect.setAttribute('class', 'map-pref-rect');

  // タイルの中に表示する文字（<text>）を作る
  const label = document.createElementNS(ns, 'text');
  label.setAttribute('x', String(x + w / 2));
  label.setAttribute('y', String(y + h / 2 + 5));
  label.setAttribute('text-anchor', 'middle');
  label.setAttribute('class', 'map-pref-label');
  label.textContent = text;

  // クリックされたときの動きを登録する
  g.addEventListener('click', onClick);
  // EnterキーやSpaceキーでも押せるようにする
  g.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  });

  g.appendChild(rect);
  g.appendChild(label);
  return g;
}

// 地図パネル右上の案内ラベルを現在の状態に合わせて書き換える関数
function updateMapLabel() {
  if (selectedPrefName && selectedCityName) {
    mapLabel.textContent = `${selectedPrefName} ${selectedCityName}`;
  } else if (selectedPrefName) {
    mapLabel.textContent = `${selectedPrefName}：市区町村を選択`;
  } else if (activeRegionKey) {
    mapLabel.textContent = `${REGIONS[activeRegionKey].label}：都道府県を選択`;
  } else {
    mapLabel.textContent = '地方をクリック';
  }
}

// 市区町村をHTMLボタン一覧（2列・スクロール可）で表示する関数
function renderCityButtons(regionColor) {
  // 2列グリッドの入れ物を作る
  const grid = document.createElement('div');
  grid.className = 'city-tile-grid';

  // 取得した市区町村ごとにボタンを作る
  prefCities.forEach((city) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = city === selectedCityName ? 'city-tile-btn is-selected' : 'city-tile-btn';
    btn.style.setProperty('--tile-bg', regionColor);
    btn.textContent = city;

    // 市区町村ボタンを押したらプルダウンと連動して町域を読み込む
    btn.addEventListener('click', () => {
      selectedCityName = city;
      citySelect.value = city;
      onCityChange();
      renderMap();
    });

    grid.appendChild(btn);
  });

  mapContainer.appendChild(grid);
}

// 現在の選択段階に合わせて地図（または市区町村ボタン）を描画する関数
function renderMap() {
  // 前の表示を消す
  mapContainer.innerHTML = '';
  // 地方一覧にいるときは「戻る」ボタンを隠す
  backToRegionsBtn.hidden = !activeRegionKey && !selectedPrefName;
  updateMapLabel();

  // 都道府県が選ばれているときは市区町村ボタン一覧を表示する
  if (selectedPrefName) {
    const regionKey = activeRegionKey || findRegionByPref(selectedPrefName);
    const baseColor = REGIONS[regionKey]?.color || '#e0f2fe';
    renderCityButtons(baseColor);
    return;
  }

  // 地方または都道府県を選ぶときはSVGタイルを表示する
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'japan-map-svg');

  const tileW = 128;
  const tileH = 48;
  const gap = 10;
  const pad = 10;
  let maxX = 0;
  let maxY = 0;

  // 1段階目：地方タイルを並べる
  if (!activeRegionKey) {
    Object.entries(REGIONS).forEach(([key, r]) => {
      const px = r.x * (tileW + gap);
      const py = r.y * (tileH + gap);
      maxX = Math.max(maxX, px + tileW);
      maxY = Math.max(maxY, py + tileH);

      svg.appendChild(makeTile({
        x: px, y: py, w: tileW, h: tileH,
        fill: r.color, text: r.label,
        isSelected: false,
        onClick: () => {
          activeRegionKey = key;
          renderMap();
        }
      }));
    });
  } else {
    // 2段階目：選んだ地方の都道府県タイルを並べる
    const region = REGIONS[activeRegionKey];
    region.prefs.forEach((p) => {
      const px = p.x * (tileW + gap);
      const py = p.y * (tileH + gap);
      maxX = Math.max(maxX, px + tileW);
      maxY = Math.max(maxY, py + tileH);

      svg.appendChild(makeTile({
        x: px, y: py, w: tileW, h: tileH,
        fill: region.color,
        text: p.name.replace(/(都|府|県)$/, ''),
        isSelected: false,
        onClick: () => {
          selectedPrefName = p.name;
          selectedCityName = '';
          prefSelect.value = p.name;
          onPrefChange(p.name);
        }
      }));
    });
  }

  svg.setAttribute('viewBox', `${-pad} ${-pad} ${maxX + pad * 2} ${maxY + pad * 2}`);
  mapContainer.appendChild(svg);
}

// 都道府県が変わったときに市区町村一覧を取得してプルダウンと地図を更新する関数
async function onPrefChange(prefName) {
  selectedPrefName = prefName || '';
  selectedCityName = '';
  prefCities = [];

  if (prefName && !activeRegionKey) {
    activeRegionKey = findRegionByPref(prefName);
  }

  // 一旦、市区町村・町域のプルダウンと検索ボタンを初期状態・無効状態にする
  citySelect.innerHTML = '<option value="">市区町村を選択してください</option>';
  citySelect.disabled = true;
  townSelect.innerHTML = '<option value="">すべての町域</option>';
  townSelect.disabled = true;
  areaSearchBtn.disabled = true;

  renderMap();

  if (!prefName) return;

  citySelect.innerHTML = '<option value="">読み込み中...</option>';
  try {
    // APIから指定した都道府県の市区町村データを取得する
    const data = await callGeoApi({ method: 'getCities', prefecture: prefName });
    // 重複を除いて市区町村名の配列を作る
    const cities = [...new Set((data?.response?.location || []).map((x) => x.city).filter(Boolean))];
    prefCities = cities;

    // 市区町村プルダウンに選択肢を追加する
    citySelect.innerHTML = '<option value="">市区町村を選択してください</option>';
    cities.forEach((city) => {
      const opt = document.createElement('option');
      opt.value = city;
      opt.textContent = city;
      citySelect.appendChild(opt);
    });
    citySelect.disabled = false;

    // 取得した市区町村ボタンを地図エリアに表示する
    renderMap();
  } catch (err) {
    console.error(err);
    citySelect.innerHTML = '<option value="">取得に失敗しました</option>';
  }
}

// 市区町村が変わったときに町域一覧を取得して検索ボタンを有効にする関数
async function onCityChange() {
  const prefName = prefSelect.value;
  const cityName = citySelect.value;

  selectedCityName = cityName || '';
  // 市区町村が選ばれていればエリア検索ボタンを押せるようにする
  areaSearchBtn.disabled = !cityName;

  townSelect.innerHTML = '<option value="">すべての町域</option>';
  townSelect.disabled = true;

  if (selectedPrefName) {
    renderMap();
  }

  if (!prefName || !cityName) return;

  try {
    // APIから指定した市区町村の町域データを取得する
    const data = await callGeoApi({ method: 'getTowns', prefecture: prefName, city: cityName });
    const towns = [...new Set((data?.response?.location || []).map((x) => x.town).filter(Boolean))];
    towns.forEach((town) => {
      const opt = document.createElement('option');
      opt.value = town;
      opt.textContent = town;
      townSelect.appendChild(opt);
    });
    townSelect.disabled = towns.length === 0;
  } catch (err) {
    console.error(err);
  }
}

// 最初に都道府県プルダウンへ47都道府県を追加する
PREFECTURES.forEach((pref) => {
  const opt = document.createElement('option');
  opt.value = pref;
  opt.textContent = pref;
  prefSelect.appendChild(opt);
});

// 「戻る」ボタンを押したときの処理（市区町村→都道府県→地方の順に戻る）
backToRegionsBtn.addEventListener('click', () => {
  if (selectedPrefName) {
    selectedPrefName = '';
    selectedCityName = '';
    prefCities = [];
    prefSelect.value = '';
    citySelect.innerHTML = '<option value="">先に都道府県を選択してください</option>';
    citySelect.disabled = true;
    townSelect.innerHTML = '<option value="">すべての町域</option>';
    townSelect.disabled = true;
    areaSearchBtn.disabled = true;
    renderMap();
    return;
  }

  activeRegionKey = null;
  renderMap();
});

// プルダウンの変更イベントを登録する
prefSelect.addEventListener('change', () => onPrefChange(prefSelect.value));
citySelect.addEventListener('change', onCityChange);

// キーワード検索ボタンを押したときに検索結果ページへ移動する
keywordSearchBtn.addEventListener('click', () => {
  const q = keywordInput.value.trim();
  if (!q) {
    keywordInput.focus();
    return;
  }
  const params = new URLSearchParams({ mode: 'keyword', q });
  window.location.href = `postal-results.html?${params.toString()}`;
});

// キーワード入力欄でEnterキーを押したときも検索ボタンを押したのと同じ動きにする
keywordInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    keywordSearchBtn.click();
  }
});

// 「このエリアの郵便番号を検索」ボタンを押したときに検索結果ページへ移動する
areaSearchBtn.addEventListener('click', () => {
  if (!prefSelect.value || !citySelect.value) return;
  const params = new URLSearchParams({
    mode: 'area',
    pref: prefSelect.value,
    city: citySelect.value
  });
  if (townSelect.value) params.set('town', townSelect.value);
  window.location.href = `postal-results.html?${params.toString()}`;
});

// ページを開いたときに最初の地図（地方一覧）を描画する
renderMap();