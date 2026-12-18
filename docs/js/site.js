const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const sound = $('.sound'),
  menu = $('.menu'),
  header = $('header');
let audio,
  enabled = false;
function tone(hz = 480, length = 0.08) {
  if (!enabled || !audio) return;
  const o = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime;
  o.type = 'triangle';
  o.frequency.value = hz;
  gain.gain.setValueAtTime(0.055, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(gain).connect(audio.destination);
  o.start();
  o.stop(t + length);
}
sound.onclick = () => {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  enabled = !enabled;
  sound.setAttribute('aria-pressed', enabled);
  $('b', sound).textContent = enabled ? 'On' : 'Off';
  tone(660, 0.24);
};
function toggleMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(!header.classList.contains('open'));
document.addEventListener('click', (e) => {
  if (!header.contains(e.target)) toggleMenu(false);
  if (e.target.closest('button:not(.sound),nav a')) tone();
});
$$('nav a').forEach((a, i) => {
  a.onmouseenter = () => tone(330 + i * 110);
  a.onclick = (e) => {
    if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('leaving');
      setTimeout(() => document.body.classList.remove('leaving'), 350);
    }
  };
});
window.addEventListener('pageshow', () => document.body.classList.remove('leaving'));
const wave = $('.wave');
if (wave) {
  let n = 0;
  wave.onclick = () => {
    const notes = [330, 392, 440, 494, 660, 784, 880, 988];
    tone(notes[n++ % 8], 0.4);
    wave.classList.remove('jump');
    void wave.offsetWidth;
    wave.classList.add('jump');
    if (n % 4 === 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('.brand img').animate(
        [{ transform: 'scaleX(-1)' }, { transform: 'translateY(-12px)' }, { transform: 'none' }],
        400,
      );
  };
}
const viewer = $('.viewer');
if (viewer) {
  const model = $('.model'),
    poster = $('img', model),
    detail = $('.detail'),
    slider = $('#amount');
  const modes = ['本体', '分解', 'メイン基板', '操作基板'],
    images = ['front', 'layers', 'board', 'control'];
  const parts = [
    [
      ['液晶', '表示領域は 42 × 31 mm。画面内のパッチは表示例です。'],
      ['ボタン', '手で押すための、独立した角丸正方形のボタンが5つ。'],
      ['エンコーダ', '3つのつまみに純正ノブキャップを使います。'],
    ],
    [
      ['ケース', '半透明のアイスブルー。ネジを使わない設計です。'],
      ['操作基板', '入力、出力、ボタン、エンコーダを 56 × 28 mm に集約。'],
      ['メイン基板', 'MS-60B から取り出した 60 × 75 mm の基板です。'],
    ],
    [
      ['メイン基板', 'ベース機種は ZOOM MS-60B。基板の外形は 60 × 75 mm です。'],
      ['信号処理', '中央の大きなチップがZFX-IVです。楽器の音にエフェクトをかける処理を担います。'],
      ['操作基板との接続', '入出力と手元の操作は、別の自作基板にまとめています。配線図は準備中です。'],
    ],
    [
      ['フレキの接続部', '白いコネクタが2つ並んでいます。左が8ピンのJ1です。'],
      ['5つのスイッチ', '中央と上下左右のスイッチに、ケースの独立したボタンを重ねます。'],
      ['エンコーダ', '斜めに並ぶ3本の軸に、元のノブキャップを取り付けます。'],
    ],
  ];
  let mode = +viewer.dataset.view,
    api,
    custom,
    loading;
  const points = $$('.point');
  function close() {
    detail.hidden = true;
    points.forEach((el) => el.setAttribute('aria-expanded', 'false'));
  }
  function moved() {
    viewer.classList.add('moved');
    close();
  }
  points.forEach(
    (el, j) =>
      (el.onclick = () => {
        const active = el.getAttribute('aria-expanded') === 'true';
        close();
        if (active) return;
        el.setAttribute('aria-expanded', true);
        detail.hidden = false;
        const [name, copy] = parts[mode][j];
        $('strong', detail).textContent = name;
        $('p', detail).textContent = copy;
        $('button', detail).focus({ preventScroll: true });
      }),
  );
  $('button', detail).onclick = () => {
    const active = $('.point[aria-expanded=true]');
    close();
    active?.focus();
  };
  const turn = $('#turn');
  const photo = $('.board-photo');
  const choices = $$('[data-inspect]');
  function showPhoto(side) {
    if (!photo) return;
    close();
    viewer.classList.toggle('show-photo', !!side);
    photo.hidden = !side;
    $('.legend').textContent = side
      ? (side === 'front' ? 'メイン基板の表面。中央の黒いチップがZFX-IVです。' : 'メイン基板の裏面。左側に細長いメモリICがあります。')
      : ['Ice10　ノブと端子を含む設計モデル', 'Ice10　ケースと基板の重なり', 'D237　60 × 75 mm　写真から作成した3Dモデル', '操作基板　56 × 28 mm　Ice10の設計モデル'][mode];
    model.inert = !!side;
    const reset = $('.reset');
    reset.title = side ? '3Dに戻る' : '向きをリセット';
    reset.setAttribute('aria-label', reset.title);
    if (side) {
      photo.src = './assets/main-' + side + '.webp';
      photo.alt = side === 'front' ? '中央にZFX-IVがあるメイン基板の表面' : '長いメモリICがあるメイン基板の裏面';
      $('.mode').firstChild.nodeValue = side === 'front' ? '表面の写真 ' : '裏面の写真 ';
      $('.mode i').textContent = '・ D237';
    }
    choices.forEach(el => el.setAttribute('aria-pressed', el.dataset.inspect === (side || String(mode))));
  }
  choices.forEach(el => el.onclick = () => {
    const value = el.dataset.inspect;
    if (value === 'front' || value === 'back') {
      select(2);
      showPhoto(value);
    } else select(+value);
  });
  function syncTurn(degrees) {
    if (!turn) return;
    turn.value = Math.round(degrees);
    $('output[for=turn]').value = turn.value + '°';
  }
  if (turn) {
    model.addEventListener('turn', e => syncTurn(Math.atan2(Math.sin(e.detail), Math.cos(e.detail)) * 180 / Math.PI));
    turn.oninput = () => {
      syncTurn(+turn.value);
      api?.angle(+turn.value * Math.PI / 180);
    };
  }
  function select(i, t) {
    close();
    mode = i;
    showPhoto(null);
    syncTurn(0);
    custom = t;
    viewer.dataset.view = i;
    viewer.classList.toggle('moved', t !== undefined && t !== 0.87 && t !== 0);
    if (!api) model.classList.remove('rendered');
    poster.src = './assets/' + images[i] + '.webp';
    poster.alt =
      [
        '半透明の本体と3つのつまみ、5つのボタン',
        '上蓋、操作部、メイン基板、底面の分解図',
        'MS-60B メイン基板',
        'Ice10 自作操作基板と3つのエンコーダ',
      ][i] + '（設計イメージ）';
    const label = $('.mode i');
    if (label) label.textContent = i === 2 ? '・ D237' : '・ Ice10';
    $('.counter').firstChild.nodeValue = '0' + (i + 1) + ' ';
    $('.mode').firstChild.nodeValue = modes[i] + ' ';
    points.forEach((el, j) => el.setAttribute('aria-label', parts[i][j][0] + 'の解説'));
    if (slider?.isConnected) {
      slider.value = t === undefined ? (i === 1 ? 87 : 0) : Math.round(t * 100);
      $('output').value = slider.value + '%';
    }
    api?.view(i, t);
  }
  select(mode);
  $('.prev').onclick = () => select((mode + modes.length - 1) % modes.length);
  $('.next').onclick = () => select((mode + 1) % modes.length);
  $('.reset').onclick = () => select(mode);
  if (slider) slider.oninput = () => select(+slider.value ? 1 : 0, +slider.value / 100);
  const expand = $('.expand');
  function enlarge(open) {
    viewer.classList.toggle('expanded', open);
    document.body.classList.toggle('locked', open);
    expand.setAttribute('aria-pressed', open);
    expand.title = open ? '元のサイズに戻す' : '拡大表示';
    expand.setAttribute('aria-label', expand.title);
    for (let node = viewer; node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement.children) if (sibling !== node) sibling.inert = open;
    }
    if (!open) expand.focus({ preventScroll: true });
  }
  expand.onclick = () => enlarge(!viewer.classList.contains('expanded'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!detail.hidden) $('button', detail).click();
      else if (viewer.classList.contains('expanded')) enlarge(false);
    }
  });
  function init() {
    return (loading ??= import('./viewer.js')
      .then((m) => m.mount(model, mode, moved))
      .then((instance) => {
        api = instance;
        api.view(mode, custom);
        if (turn && +turn.value) api.angle(+turn.value * Math.PI / 180);
      })
      .catch(() => {
        viewer.classList.add('fallback');
        $('.drag').textContent = '静止画表示';
        if (slider) {
          $('.assembly').hidden = true;
          $('.assembly').replaceWith(
            Object.assign(document.createElement('p'), {
              className: 'note fallback-note',
              textContent: '静止画のため、スライダーの代わりに矢印で分解図と本体を切り替えてください。',
            }),
          );
        }
      }));
  }
  model.onkeydown = async (e) => {
    if (e.key === 'Home') {
      e.preventDefault();
      select(mode);
      return;
    }
    const d = { ArrowLeft: [-0.22, 0], ArrowRight: [0.22, 0], ArrowUp: [0, -0.22], ArrowDown: [0, 0.22] }[
      e.key
    ];
    if (d) {
      e.preventDefault();
      await init();
      api?.rotate(...d);
    }
  };
  // Keep gestures during a slow GPU startup instead of dropping the first drag.
  let pending = null;
  model.addEventListener('pointerdown', (e) => {
    if (!api) pending = [e.clientX, e.clientY];
  });
  model.addEventListener('pointerup', async (e) => {
    if (!pending) return;
    const dx = e.clientX - pending[0],
      dy = e.clientY - pending[1];
    pending = null;
    if (Math.hypot(dx, dy) > 5) {
      await init();
      api?.rotate(dx * 0.012, dy * 0.012);
    }
  });
  model.addEventListener('pointercancel', () => (pending = null));
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    init();
  });
  observer.observe(model);
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
if ($('.patch')) {
  const fx = ['COMP', 'DRIVE', 'AMP', 'EQ', 'DLY', 'REV', 'OCT', 'OFF'];
  const banks = [
    [0, 1, 2, 3, 4, 5],
    [6, 0, 3, 2, 1, 7],
  ];
  function draw(index) {
    const bank = banks[index];
    $('.lcd b').textContent = index ? 'BASS' : 'GUITAR';
    $('.lcd span').textContent = 'PATCH 0' + (index + 1);
    $('.slots').replaceChildren();
    function count() {
      $('.lcd output').value = bank.filter((n) => n !== 7).length + ' / 6 ACTIVE';
    }
    bank.forEach((id, j) => {
      const button = document.createElement('button');
      function refresh() {
        button.textContent = fx[bank[j]];
        button.setAttribute('aria-label', j + 1 + '枠目 ' + button.textContent + ' を変更');
        button.classList.toggle('off', bank[j] === 7);
        count();
      }
      refresh();
      button.onclick = () => {
        bank[j] = (bank[j] + 1) % fx.length;
        refresh();
        tone(180 + 60 * bank[j], 0.25);
      };
      $('.slots').append(button);
    });
    $$('.patchButtons button').forEach((el, i) => {
      el.setAttribute('aria-pressed', i === index);
      el.onclick = () => draw(i);
    });
  }
  draw(0);
}
const dialog = $('.macros dialog');
if (dialog) {
  $$('.macros>div button').forEach(
    (el) =>
      (el.onclick = () => {
        const image = $('img', el);
        $('img', dialog).src = image.src;
        $('img', dialog).alt = image.alt;
        $('p', dialog).textContent = el.textContent.trim() + (el.hasAttribute('data-photo') ? '　/　実物写真' : '　/　説明用CG');
        dialog.showModal();
      }),
  );
  $('button', dialog).onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
}
