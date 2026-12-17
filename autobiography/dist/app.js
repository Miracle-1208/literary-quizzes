(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const desk = $('desk'), book = $('book'), content = $('content'), page = $('page');
  const openButton = $('open'), verso = $('verso'), printDialog = $('keepsake');
  const noMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const onePage = matchMedia('(max-width:780px), (max-aspect-ratio:9/10)');
  const digits = n => String(n).padStart(2,'0');
  const seal = '<svg aria-hidden="true" viewBox="0 0 30 32" fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M2 2 27 1 28 30 2 29Z" stroke-width="2.5"/><path d="M5 7Q12 4 19 6M6 24 11 13 15 21 19 11 24 24ZM5 26H25" stroke-width="1.6"/><circle r="2" cx="22.5" cy="7" fill="currentColor"/></svg>';
  const clasp = '<button type="button" class="clasp" data-action="close" aria-label="合上书"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20"/></svg></button>';
  let route = 'menu', answer = [], question = 0, portrait = null;
  let busy = false, displayUrl = '';

  // A single physical cover is scaled to the size of the closed book.
  function measure() {
    const h = window.innerHeight, w = document.documentElement.clientWidth;
    const coverW = Math.min(w * (onePage.matches ? .746 : .64), h * .48, 488);
    book.style.setProperty('--sx', coverW / book.offsetWidth);
    book.style.setProperty('--sy', coverW * 1.5 / book.offsetHeight);
  }
  new ResizeObserver(measure).observe(book);
  window.addEventListener('resize', measure);

  function caption(line) {
    $('inscription').innerHTML = line ? line + seal : '';
  }
  function menu() {
    route = 'menu';
    content.innerHTML = '<section class="section menu" aria-label="选择版本">' + clasp +
      '<button class="edition" data-action="short">简约版</button>' +
      '<button class="edition" data-action="long">详细版</button></section>';
    caption('');
  }
  function controls(at, total) {
    const prevLabel = at === 0 ? '扉页' : '上一页';
    return '<nav class="paging" aria-label="翻页">' +
      '<button data-action="back">' + prevLabel + '</button>' +
      '<span aria-label="共' + total + '页，第' + (at+1) + '页">' +
      digits(at+1) + ' / ' + digits(total) + '</span>' +
      '<button data-action="next">跳过</button></nav>';
  }
  function promptPage() {
    route = 'question';
    const q = QUESTIONS[question];
    caption(q.title);
    const options = q.options.map((text,i) => {
      const on = answer[question] === i;
      return '<button class="choice' + (on ? ' chosen' : '') +
        '" data-action="pick" data-value="' + i + '" aria-pressed="' + on + '">' +
        '<i>' + (i ? 'B' : 'A') + '</i><span>' + text + '</span></button>';
    }).join('');
    content.innerHTML = '<section class="section question">' + clasp +
      '<div class="writing"><h1 class="chapter" tabindex="-1">' + q.title +
      '</h1><p class="stem">' + q.stem.replace('？“我最想', '？\n“我最想') +
      '</p><div class="options">' + options + '</div></div>' +
      controls(question,answer.length) + '</section>';
  }
  function resultPage() {
    route = 'result';
    caption('小传');
    const entry = portrait;
    const review = entry ? '<div class="passage">' +
      entry.paragraphs.map(t => '<p>' + t + '</p>').join('') +
      (entry.ending ? '<p class="ending">' + entry.ending + '</p>' : '') + '</div>' : '';
    const saveAction = entry ? '<button data-action="save">保存书页</button>' : '';
    content.innerHTML = '<section class="section afterword">' + clasp +
      '<div class="writing"><h1 class="heading" tabindex="-1">' +
      (entry ? entry.heading : '留白') + '</h1>' + review +
      '</div><div class="actions"><button data-action="back">回看</button>' + saveAction +
      '<button data-action="restart">重写</button></div></section>';
  }

  function returnToTop() {
    if (window.scrollY) window.scrollTo(0,0);
  }
  function focusPage() {
    const target = content.querySelector('h1, .edition');
    if (target) target.focus({preventScroll:true,focusVisible:false});
  }
  function settle(milliseconds, callback) {
    if (noMotion.matches) {callback(); return;}
    window.setTimeout(callback, milliseconds);
  }
  function unfold() {
    if (busy || desk.classList.contains('open')) return;
    busy = true;
    openButton.inert = true;
    desk.classList.add('open', 'unfolding');
    settle(1140, () => {
      desk.classList.remove('unfolding');
      busy = false;
      page.inert = false;
      focusPage();
    });
  }
  function close() {
    busy = true;
    page.inert = true;
    returnToTop();
    desk.classList.remove('open');
    settle(1140, () => {
      openButton.inert = false;
      busy = false;
      openButton.focus({preventScroll:true, focusVisible:false});
    });
  }

  function leafCopy(source) {
    const clone = source.cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    return clone;
  }
  function turn(draw, backwards = false) {
    busy = true;
    returnToTop();
    if (noMotion.matches) {
      draw(); focusPage(); busy = false; return;
    }
    // The top sheet keeps the old text until it crosses the binding.
    const flip = document.createElement('div');
    flip.setAttribute('aria-hidden', 'true');
    flip.inert = true;
    flip.className = 'paper-turn' + (backwards ? ' reverse' : '');
    const face = document.createElement('div');
    face.className = 'paper-face';
    const old = leafCopy(backwards ? verso : content);
    draw();
    const reverseSide = backwards ? old : leafCopy(verso);
    const side = backwards ? leafCopy(content) : old;
    side.className = 'face-content';
    face.append(side);
    flip.append(face, reverseSide);
    book.append(flip);
    const unlock = () => {
      if (!flip.isConnected) return;
      flip.remove();
      busy = false;
      focusPage();
    };
    flip.addEventListener('animationend', e => {if (e.target === flip) unlock();});
    window.setTimeout(unlock, 570);
  }

  function start(length) {
    if (answer.length !== length) answer = Array(length).fill(null);
    question = 0; portrait = null;
    turn(promptPage);
  }
  function choose(value, el) {
    busy = true;
    answer[question] = value;
    content.querySelectorAll('.choice').forEach(node => node.classList.toggle('chosen', node === el));
    settle(value === null ? 0 : 115, () => {
      if (question + 1 === answer.length) {
        portrait = makePortrait(answer);
        turn(resultPage);
      } else {
        question++;
        turn(promptPage);
      }
    });
  }
  function back() {
    if (route === 'question' && question === 0) return turn(menu, true);
    if (route === 'question') question--;
    turn(promptPage, true);
  }
  function restart() {
    answer = []; question = 0; portrait = null;
    turn(menu, true);
  }
  openButton.addEventListener('click', unfold);
  content.addEventListener('click', event => {
    const el = event.target.closest('button[data-action]');
    if (!el || busy || !desk.classList.contains('open')) return;
    switch (el.dataset.action) {
      case 'close': close(); break;
      case 'short': start(10); break;
      case 'long': start(20); break;
      case 'pick': choose(+el.dataset.value, el); break;
      case 'next': choose(null,null); break;
      case 'back': back(); break;
      case 'restart': restart(); break;
      case 'save': poster(); break;
    }
  });
  document.addEventListener('keydown', e => {
    if (busy || printDialog.open || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (!desk.classList.contains('open')) return;
    if (e.key === 'Escape') { close(); return; }
    if (route !== 'menu' && e.key === 'ArrowLeft') {e.preventDefault(); back(); return;}
    if (route === 'question' && /^[ab]$/i.test(e.key)) {
      content.querySelectorAll('.choice')[e.key.toLowerCase()==='a'?0:1].click();
    }
  });

  // Compose a portrait page from actual text. Long passages grow the paper, never shrink the type.
  async function poster() {
    busy = true;
    const entry = portrait;
    try {
      await Promise.all([document.fonts.ready, $('lake').decode().catch(()=>{})]);
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      const ctx = canvas.getContext('2d');
      const bodyFont = '40px "Times New Roman","Zhu Song","Songti SC",SimSun,serif';
      const titleFont = '89px "Times New Roman","Zhu Brush",STKaiti,KaiTi,serif';
      ctx.font = bodyFont;
      function wrap(text) {
        let row = '';
        const result = [];
        for (const c of text) {
          if (ctx.measureText(row + c).width > 840 && !'“（《'.includes(row.at(-1)) && !'。！”，、》）？'.includes(c)) {
            result.push(row); row = '';
          }
          row += c;
        }
        result.push(row);
        return result;
      }
      const parts = entry.paragraphs.map(wrap);
      const last = entry.ending ? wrap(entry.ending) : [];
      const lineCount = parts.reduce((n, p) => n + p.length, last.length);
      const textBottom = 264 + lineCount * 67 + parts.length * 26 + (last.length ? 30 : 0);
      canvas.height = Math.max(1450, textBottom + 445);
      ctx.fillStyle = '#fff6e5';
      ctx.fillRect(0, 0, 1080, canvas.height);
      if ($('lake').naturalWidth) {
        ctx.drawImage($('lake'), 0,canvas.height-1210,1080,1210);
        const wash = ctx.createLinearGradient(0, textBottom - 80,0,canvas.height-250);
        wash.addColorStop(0, '#fff6e5f8');
        wash.addColorStop(1, '#fff6e500');
        ctx.fillStyle = wash; ctx.fillRect(0,0,1080,canvas.height);
      }
      ctx.strokeStyle = '#93693199'; ctx.lineWidth = 2;
      ctx.strokeRect(40,40,1000,canvas.height-80);
      ctx.fillStyle = '#173e3e'; ctx.font = titleFont;
      ctx.textAlign = 'center';
      ctx.fillText(entry.heading,540,174,875);
      ctx.beginPath();ctx.moveTo(458,215);ctx.lineTo(622,215);ctx.stroke();
      ctx.textAlign = 'left'; ctx.font = bodyFont; ctx.fillStyle = '#243837';
      let y = 295;
      function write(lines) {
        for (const line of lines) { ctx.fillText(line,110,y,865); y += 67; }
        y += 26;
      }
      parts.forEach(write);
      if (last.length) {
        ctx.fillStyle='#125754'; y+=30; write(last);
      }
      const png = await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
      if (!png) throw new Error('PNG');
      if (displayUrl) URL.revokeObjectURL(displayUrl);
      displayUrl = URL.createObjectURL(png);
      $('print').src = displayUrl;
      $('save').href = displayUrl;
      $('save').download = '我的自传·' + entry.heading + '.png';
      printDialog.showModal();
    } finally { busy = false; }
  }
  printDialog.addEventListener('click',e => {if (e.target === printDialog) printDialog.close();});
  menu(); measure();
})();
