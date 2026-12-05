/* «Рули сюда!» демо: рендер из window.RULI (data.js) и сборка сообщений Антону.
   Ничего не отправляется с сайта: текст уходит в WhatsApp (ссылкой), в ВК (копированием)
   или остаётся на экране шпаргалкой для звонка. */
(function () {
  'use strict';
  var D = window.RULI, P = window.PHOTOS || {};
  var B = D.business;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rub = function (n) { return 'от ' + n.toLocaleString('ru-RU') + ' ₽'; };
  var postUrl = function (n) { return B.vkWall + n; };
  var caseBy = function (n) { for (var i = 0; i < D.cases.length; i++) if (D.cases[i].post === n) return D.cases[i]; return null; };
  var postDate = function (n) { var c = caseBy(n); return c ? c.date : ''; };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- фото ---------- */
  function srcset(key, ext) {
    var m = P[key]; if (!m) return '';
    return m[2].map(function (w) { return '' + key + '-' + w + '.' + ext + ' ' + w + 'w'; }).join(', ');
  }
  function jpg(key) { var m = P[key]; var ws = m[2]; return '' + key + '-' + (ws.indexOf(960) >= 0 ? 960 : ws[ws.length - 1]) + '.jpg'; }
  function pic(key, o) {
    o = o || {}; var m = P[key];
    if (!m) return '';
    return '<picture><source type="image/avif" srcset="' + srcset(key, 'avif') + '" sizes="' + (o.sizes || '100vw') + '">' +
      '<source type="image/webp" srcset="' + srcset(key, 'webp') + '" sizes="' + (o.sizes || '100vw') + '">' +
      '<img src="' + jpg(key) + '" width="' + m[0] + '" height="' + m[1] + '" alt="' + esc(o.alt || '') + '"' +
      (o.eager ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"') + '></picture>';
  }
  function cap(text) { return '<figcaption class="figcap"><span>' + text + '</span></figcaption>'; }

  /* ---------- лайтбокс ---------- */
  var lb = $('#lb');
  function openLb(key, caption) {
    if (!lb || !P[key]) return;
    var img = $('#lb-img');
    if (!img) { img = document.createElement('img'); img.id = 'lb-img'; $('.lb-in', lb).insertBefore(img, $('.lb-bar', lb)); }
    img.srcset = srcset(key, 'webp'); img.sizes = '100vw'; img.src = jpg(key);
    img.alt = caption.replace(/<[^>]+>/g, '');
    $('#lb-cap').innerHTML = caption;
    if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
  }
  if (lb) {
    $('#lb-close').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-in')) lb.close(); });
  }
  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('[data-zoom]');
    if (f) openLb(f.getAttribute('data-zoom'), f.getAttribute('data-cap') || '');
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-zoom]')) { e.preventDefault(); e.target.click(); }
  });
  function zoomAttrs(key, caption) { return ' data-zoom="' + key + '" data-cap="' + esc(caption) + '" tabindex="0" role="button" aria-label="Открыть фото крупно: ' + esc(caption.replace(/<[^>]+>/g, '')) + '"'; }

  /* ---------- иконки ---------- */
  var ICO = {
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z"/></svg>',
    vk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.8 17.5c-5.5 0-8.6-3.8-8.7-10h2.8c.1 4.6 2.1 6.5 3.7 6.9V7.5h2.6v3.9c1.6-.2 3.3-2 3.8-3.9h2.6a7.8 7.8 0 0 1-3.5 5.1 8.1 8.1 0 0 1 4.1 4.9h-2.9a5 5 0 0 0-4.1-3.6v3.6z"/></svg>',
    tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.6l1.4 4.2-1.9 1.3a12 12 0 0 0 6.3 6.3l1.3-1.9 4.2 1.4v2.6a2 2 0 0 1-2.1 2A16.6 16.6 0 0 1 4.6 5.6a2 2 0 0 1 2-2.1z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3l1.6-2.2h6.8L17 7.5h3a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>'
  };

  /* ---------- хранение правок ---------- */
  var store = {
    get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };

  /* =================================================================
     Тексты сообщений (их же использует owner.html для примеров)
     ================================================================= */
  function joinRu(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' и ' + a[a.length - 1]; }

  function estimateText(s) {
    var L = ['Здравствуйте, Антон! Хочу узнать стоимость перетяжки по фото.'];
    if (s.car) L.push('Машина: ' + s.car + '.');
    var subj = ['wheel', 'knob', 'boot'].filter(function (k) { return s.subj.indexOf(k) >= 0; });
    if (subj.length) L.push('Перетянуть: ' + joinRu(subj.map(function (k) { return D.subjects[k].acc; })) + '.');
    if (s.mat && D.materials[s.mat]) L.push('Материал: ' + D.materials[s.mat].short + '.');
    if (s.wish) L.push('Что не нравится или чего хочется: ' + s.wish.replace(/\s+$/, '') + (/[.!?]$/.test(s.wish.trim()) ? '' : '.'));
    if (s.spare && subj.indexOf('wheel') >= 0) L.push('Есть ли подменный руль на время работы?');
    L.push('Сколько это будет стоить? Фото приложу в чате.');
    return L.join('\n');
  }

  var BUILD_GROUPS = ['material', 'texture', 'perforation', 'insert', 'stitch', 'thread', 'mark'];
  function buildWishes(s) {
    var w = [], V = D.vocab;
    if (s.material !== 'adv') {
      var m = D.materials[s.material];
      w.push((s.material === 'eco' ? 'экокожу Швайцер' : 'натуральную кожу WollsDorf') + (s.texture !== 'adv' ? ' ' + s.texture : ''));
    }
    ['perforation', 'insert', 'stitch', 'thread', 'mark'].forEach(function (g) {
      if (s[g] !== 'adv') { var o = optOf(g, s[g]); if (o) w.push(o.msg); }
    });
    (s.extras || []).forEach(function (id) { var o = optOf('extras', id); if (o) w.push(o.msg); });
    return w;
  }
  function optOf(g, id) { var L = D.vocab[g].options; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function buildText(s) {
    var L = ['Здравствуйте, Антон! Хочу перетянуть руль.'];
    if (s.car) L.push('Машина: ' + s.car + '.');
    var c = s.sample ? caseBy(s.sample) : null;
    if (c) L.push('Нравится эта работа: ' + c.title + ' (пост ' + c.date + ') ' + postUrl(c.post));
    var w = buildWishes(s);
    if (w.length) L.push((c ? 'Для моей машины хочу: ' : 'Хочу: ') + w.join(', ') + '.');
    var eq = [];
    if (s.heat) eq.push('подогрев руля — ' + { yes: 'есть', no: 'нет', unknown: 'не знаю, есть ли' }[s.heat]);
    if (s.buttons) eq.push('кнопки на руле — ' + { yes: 'есть', no: 'нет', unknown: 'не знаю, есть ли' }[s.buttons]);
    if (eq.length) L.push('Оснащение: ' + eq.join('; ') + '.');
    var left = BUILD_GROUPS.filter(function (g) { return g !== 'texture' && s[g] === 'adv'; }).length;
    if (w.length && left) L.push('Остальное на ваш совет.');
    if (!w.length && !c) L.push('Материал, шов и нить хочу подобрать с вашей помощью.');
    if (s.spare) L.push('Есть ли подменный руль на время работы?');
    L.push('Сколько это будет стоить? Фото руля приложу в чате.');
    return L.join('\n');
  }
  window.RuliMsg = { estimateText: estimateText, buildText: buildText };

  /* =================================================================
     Редактор сообщения (общий для оценки и сборки)
     ================================================================= */
  function Composer(root, cfg) {
    var key = cfg.key, saved = store.get(key + '-msg') || {};
    root.innerHTML =
      '<div class="msg">' +
      '<div class="msg-head"><h3 id="' + key + '-mh">Сообщение Антону</h3><label class="msg-edit" for="' + key + '-ta">' + ICO.pen + 'текст можно править</label></div>' +
      '<div class="spare" data-spare hidden>' +
      '<label class="check"><input type="checkbox" data-spare-cb><span>Спросить, есть ли подменный руль на время работы</span></label>' +
      '<blockquote class="quote-mini">«' + esc(D.spareReview.text) + '» <b>' + esc(D.spareReview.name) + '</b>, отзыв на Яндекс Картах</blockquote>' +
      '</div>' +
      '<textarea class="ta" id="' + key + '-ta" spellcheck="true" aria-label="Текст сообщения Антону"></textarea>' +
      '<div class="msg-stale" data-stale><span>Вы поправили текст вручную, а выбор изменился.</span><button class="btn-quiet" type="button" data-refresh>Обновить текст</button></div>' +
      '<p class="photo-hint">' + ICO.cam + '<span data-hint></span></p>' +
      '<div class="channels">' +
      '<a class="btn btn-main" data-ch="wa" target="_blank" rel="noopener" href="#">' + ICO.wa + '<span>Отправить через WhatsApp</span></a>' +
      '<div class="row2"><button class="btn-quiet" type="button" data-ch="vk" aria-label="Через ВК: скопировать текст и открыть сообщения группы">' + ICO.vk + '<span>Через ВК</span></button>' +
      '<a class="btn-quiet" data-ch="tel" href="' + B.phoneHref + '">' + ICO.tel + '<span>Позвонить</span></a></div>' +
      '</div>' +
      '<p class="msg-status" role="status" data-status></p>' +
      '<div class="cheat" data-cheat><h4>Шпаргалка для звонка</h4><a class="tel-big" href="' + B.phoneHref + '">' + esc(B.phone) + '</a><pre data-cheat-text></pre></div>' +
      '</div>';
    var ta = $('textarea', root), stale = $('[data-stale]', root), status = $('[data-status]', root);
    var wa = $('[data-ch=wa]', root), spareBox = $('[data-spare]', root), spareCb = $('[data-spare-cb]', root);
    var cheat = $('[data-cheat]', root), cheatText = $('[data-cheat-text]', root);
    var api = { generated: '', dirty: !!saved.dirty };
    if (saved.dirty && saved.text) ta.value = saved.text;

    function save() { store.set(key + '-msg', { dirty: api.dirty, text: ta.value }); }
    function syncLinks() {
      wa.href = 'https://wa.me/' + B.wa + '?text=' + encodeURIComponent(ta.value);
      if (cheat.classList.contains('on')) cheatText.textContent = ta.value;
      ta.style.height = 'auto'; ta.style.height = Math.max(170, ta.scrollHeight + 2) + 'px';
    }
    api.update = function (text, hint, spareOn, spareChecked) {
      api.generated = text;
      if (!api.dirty) { ta.value = text; stale.classList.remove('on'); }
      else stale.classList.toggle('on', ta.value !== text && ta.value.trim() !== text.trim());
      $('[data-hint]', root).textContent = hint;
      spareBox.hidden = !spareOn; spareCb.checked = !!spareChecked;
      syncLinks(); save();
    };
    ta.addEventListener('input', function () { api.dirty = ta.value !== api.generated; if (!api.dirty) stale.classList.remove('on'); syncLinks(); save(); status.textContent = ''; });
    $('[data-refresh]', root).addEventListener('click', function () { api.dirty = false; ta.value = api.generated; stale.classList.remove('on'); syncLinks(); save(); ta.focus(); });
    spareCb.addEventListener('change', function () { cfg.onSpare(spareCb.checked); });

    wa.addEventListener('click', function (e) {
      if (!cfg.validate()) { e.preventDefault(); return; }
      wa.href = 'https://wa.me/' + B.wa + '?text=' + encodeURIComponent(ta.value);
      status.textContent = 'Открыли WhatsApp с вашим текстом. Заявка уйдёт, когда вы приложите фото и нажмёте «Отправить» в чате.';
    });
    $('[data-ch=vk]', root).addEventListener('click', function () {
      if (!cfg.validate()) return;
      var text = ta.value, done = function () {
        status.textContent = 'Текст скопирован. В ВК откроется чат сообщества: вставьте текст, приложите фото и отправьте сами.';
        window.open(B.vkMessages, '_blank', 'noopener');
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { legacyCopy(); done(); });
      else { legacyCopy(); done(); }
      function legacyCopy() { ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) { } }
    });
    $('[data-ch=tel]', root).addEventListener('click', function () {
      cheatText.textContent = ta.value; cheat.classList.add('on');
      status.textContent = 'Звоним Антону. Сообщение осталось на экране, шпаргалка ниже.';
    });
    return api;
  }

  /* =================================================================
     Первый экран
     ================================================================= */
  function renderHero() {
    var h = $('#hero'); if (!h) return;
    var c = caseBy(686);
    h.innerHTML = '<div class="wrap">' +
      '<div class="hero-txt">' +
      '<h1 id="h1">Перетяжка руля в&nbsp;Липецке</h1>' +
      '<p class="hero-by">Мастер <b>' + esc(B.master) + '</b> · руль ' + rub(D.prices.wheel.eco) + '</p>' +
      '<p class="proof"><span><span class="star" aria-hidden="true">★</span> <b>' + D.rating.value + '</b> на Яндекс Картах · ' + D.rating.count + '&nbsp;' + D.rating.countWord + '</span><span class="award-h">«' + esc(D.rating.award) + '»</span></p>' +
      '</div>' +
      '<div class="hero-pair">' +
      '<figure class="f-gen"' + zoomAttrs(c.gen, 'Весь руль: ' + c.car + ', синяя нулевая метка. Пост ' + c.date) + '>' + pic(c.cover || c.gen, { eager: true, sizes: '(min-width:1024px) 30vw, 57vw', alt: 'Руль LADA, перетянутый Антоном: чёрная Vienna, синяя нулевая метка на 12 часов, синяя строчка' }) +
      cap('Работа Антона · ' + esc(c.car)) + '</figure>' +
      '<figure class="f-macro"' + zoomAttrs(c.macro, 'Шов крупно: спортивный, синяя нить. ' + c.car + ', пост ' + c.date) + '>' + pic(c.macro, { eager: true, sizes: '(min-width:1024px) 28vw, 43vw', alt: 'Спортивный шов синей нитью крупно, рядом синяя нулевая метка' }) +
      cap('Спортивный шов крупно') + '</figure>' +
      '</div>' +
      '<p class="spec-line" aria-label="Спецификация работы из поста"><span class="sl-h">На фото работа из поста ' + c.date + '</span><span>' + esc(c.car) + '</span><span>Vienna, псевдо­перфорация в зоне хвата</span><span>метка <b>синяя</b></span><span><b>' + esc(c.spec.time) + '</b> работы</span></p>' +
      '<div class="hero-act"><a class="btn btn-main" href="#estimate" data-go="est-car">Узнать стоимость по фото</a><a class="btn btn-line" href="#build" data-go="b-car">Собрать свой руль</a></div>' +
      '</div>';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-go]');
    if (!a) return;
    var id = a.getAttribute('data-go'), t = document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    var subj = a.getAttribute('data-subj');
    if (subj && est) est.setSubj(subj);
    document.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { t.focus({ preventScroll: true }); }, reduce ? 0 : 450);
    history.replaceState(null, '', a.getAttribute('href'));
  });

  /* =================================================================
     Стоимость по фото
     ================================================================= */
  var est = null;
  function initEstimate() {
    var form = $('#est'); if (!form) return;
    var s = store.get('ruli-est') || { car: '', subj: [], mat: '', wish: '', spare: false };
    $('#est-subj').innerHTML = ['wheel', 'knob', 'boot'].map(function (k) {
      return '<label class="chip"><input type="checkbox" name="subj" value="' + k + '"' + (s.subj.indexOf(k) >= 0 ? ' checked' : '') + '><span>' + D.subjects[k].label + '</span></label>';
    }).join('');
    $('#est-mat').innerHTML = [['eco', D.materials.eco.label], ['natural', D.materials.natural.label], ['', 'Не знаю, посоветуйте']].map(function (m) {
      return '<label class="chip' + (m[0] ? '' : ' advice') + '"><input type="radio" name="mat" value="' + m[0] + '"' + (s.mat === m[0] ? ' checked' : '') + '><span>' + m[1] + '</span></label>';
    }).join('');
    $('#est-car').value = s.car; $('#est-wish').value = s.wish;
    var comp = Composer($('#est-msg'), {
      key: 'est', onSpare: function (v) { s.spare = v; render(); },
      validate: function () {
        var ok = true, first = null;
        var fc = form.querySelector('[data-f=car]'), fs = form.querySelector('[data-f=subj]');
        fc.classList.toggle('has-err', !s.car); if (!s.car) { ok = false; first = first || $('#est-car'); }
        fs.classList.toggle('has-err', !s.subj.length); if (!s.subj.length) { ok = false; first = first || $('input', fs); }
        $('#est-car').setAttribute('aria-invalid', !s.car);
        if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
        return ok;
      }
    });
    function read() {
      s.car = $('#est-car').value.trim();
      s.subj = $$('input[name=subj]:checked', form).map(function (i) { return i.value; });
      var m = $('input[name=mat]:checked', form); s.mat = m ? m.value : '';
      s.wish = $('#est-wish').value.trim();
    }
    function render() {
      store.set('ruli-est', s);
      var hasWheel = s.subj.indexOf('wheel') >= 0;
      var hint = s.subj.length ? 'Приложите фото в чате: ' + s.subj.map(function (k) { return D.subjects[k].photoHint; }).join('; ') + '.' : 'Приложите фото в чате: руля целиком или ручки КПП.';
      comp.update(estimateText(s), hint, hasWheel, s.spare);
      if (s.car) form.querySelector('[data-f=car]').classList.remove('has-err');
      if (s.subj.length) form.querySelector('[data-f=subj]').classList.remove('has-err');
      // цена «от»
      var rows = [];
      s.subj.forEach(function (k) {
        var p = D.prices[D.subjects[k].price];
        if (!p) { rows.push(['Юбка КПП', 'по фото']); return; }
        var mats = s.mat ? [s.mat] : ['eco', 'natural'];
        mats.forEach(function (mk) { rows.push([D.subjects[k].label + ', ' + D.materials[mk].short, rub(p[D.materials[mk].priceKey])]); });
      });
      var box = $('#est-price');
      if (!rows.length) {
        box.innerHTML = '<p class="pb-h">Цены «от», экокожа <span class="mut">· Яндекс Карты</span></p>' +
          [['Руль', rub(D.prices.wheel.eco)], ['Ручка КПП', rub(D.prices.knob.eco)], ['Юбка КПП', 'по фото']].map(function (r) { return '<div class="price-row"><span class="what">' + r[0] + '</span><span class="price">' + r[1] + '</span></div>'; }).join('') +
          '<p class="factors">Отметьте, что перетянуть: останутся нужные строки и цена в натуральной коже.</p>';
        return;
      }
      box.innerHTML = '<p class="pb-h">Цена «от» <span class="mut">· Яндекс Карты</span></p>' + rows.map(function (r) { return '<div class="price-row"><span class="what">' + esc(r[0]) + '</span><span class="price">' + r[1] + '</span></div>'; }).join('') +
        '<div class="factors">Итог зависит от (пост Антона «Как оформить заказ»):<ol>' +
        D.priceFactors.filter(function (f, i) { return i < 2 || hasWheel; }).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ol></div>' +
        '<p><b>Точную стоимость Антон назовёт по фото.</b></p>';
    }
    form.addEventListener('input', function () { read(); render(); });
    form.addEventListener('change', function () { read(); render(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    est = { setSubj: function (k) { $$('input[name=subj]', form).forEach(function (i) { i.checked = i.value === k; }); read(); render(); } };
    render();
  }

  /* =================================================================
     Работы
     ================================================================= */
  var SPEC_LABELS = [['material', 'Материал'], ['stitch', 'Шов'], ['thread', 'Нить'], ['mark', 'Нулевая метка'], ['time', 'Время работы']];
  function caseHtml(c, i) {
    var macroCap = 'Шов крупно' + (c.spec.stitch ? ': ' + c.spec.stitch : '') + (c.spec.thread ? ', нить ' + c.spec.thread : '');
    var genCap = 'Работа Антона · ' + c.car, fullCap = 'Весь руль: ' + c.car + ', пост ' + c.date;
    var spec = '<dt>Машина</dt><dd>' + esc(c.car) + '</dd>' + SPEC_LABELS.filter(function (l) { return c.spec[l[0]]; }).map(function (l) { return '<dt>' + l[1] + '</dt><dd>' + esc(c.spec[l[0]]) + '</dd>'; }).join('');
    var q = '';
    if (c.story) q += '<p class="case-quote">' + esc(c.story) + '</p>';
    if (c.quote) q += '<p class="case-quote">' + (c.quoteLead ? esc(c.quoteLead) + ' ' : '') + '«' + esc(c.quote) + '»' + (c.quoteAfter ? ' ' + esc(c.quoteAfter) : '') + ' <span class="src">— из поста</span></p>';
    return '<article class="case" data-tags="' + c.tags.join(' ') + '" data-i="' + i + '" aria-labelledby="c' + c.post + '">' +
      '<div class="case-pair' + (c.macro ? '' : ' single') + '">' +
      '<figure class="case-frame f-gen"' + zoomAttrs(c.gen, c.cover ? fullCap : genCap + ', пост ' + c.date) + '>' + pic(c.thumb || c.cover || c.gen, { sizes: '(min-width:760px) 48vw, 100vw', alt: 'Руль ' + c.car + ' после перетяжки, общий вид' }) + cap(esc(genCap)) + '</figure>' +
      (c.macro ? '<figure class="case-frame f-macro"' + zoomAttrs(c.macro, macroCap + '. ' + c.car + ', пост ' + c.date) + '>' + pic(c.macro, { sizes: '(min-width:1700px) 14vw, (min-width:1024px) 21vw, (min-width:760px) 48vw, 100vw', alt: macroCap + ', ' + c.car }) + cap(esc(macroCap)) + '</figure>' : '') +
      (c.macro ? '<button class="btn-macro" type="button" aria-pressed="false" data-macro>Рассмотреть шов</button>' : '') +
      '</div>' +
      // компактная обложка для сетки на ПК: весь руль; на телефоне скрыта и не грузится (lazy в display:none)
      '<span class="case-card" aria-hidden="true">' + pic(c.card || c.gen, { sizes: '(min-width:1700px) 15vw, (min-width:1280px) 19vw, 24vw', alt: '' }) + '</span>' +
      '<h3 id="c' + c.post + '">' + esc(c.title) + '</h3>' +
      '<p class="case-sum">' + esc(caseSum(c)) + '</p>' +
      '<p class="case-meta">Пост от <time>' + c.date + '</time></p>' +
      '<dl class="spec">' + spec + '</dl>' + q +
      '<div class="case-act">' +
      '<button class="btn btn-line" type="button" data-like="' + c.post + '">Хочу так же</button>' +
      (c.cover ? '<button class="btn btn-text" type="button" data-zoom="' + c.gen + '" data-cap="' + esc(fullCap) + '">Весь руль</button>' : '') +
      '<a class="post link-ext" href="' + postUrl(c.post) + '" target="_blank" rel="noopener">Пост в ВК</a>' +
      '</div>' +
      '<button class="case-more" type="button" data-more="' + i + '" aria-label="Подробнее: ' + esc(c.title) + '">Подробнее</button>' +
      '</article>';
  }
  function caseSum(c) {
    var x = c.spec, a = [];
    if (x.material) a.push(x.material);
    if (x.stitch) a.push('шов ' + x.stitch);
    if (x.thread && a.length < 2) a.push('нить ' + x.thread);
    return a.join(' · ');
  }

  /* Подробнее о работе (ПК): общий кадр, макро, спецификация, пост, «Хочу так же». Фильтр и место в сетке не меняются. */
  var wd = $('#wd'), wdFrom = null, wdY = 0;
  function openCase(i, from) {
    var c = D.cases[i]; if (!wd || !c) return;
    wdFrom = from || null; wdY = window.scrollY;
    var macroCap = 'Шов крупно' + (c.spec.stitch ? ': ' + c.spec.stitch : '') + (c.spec.thread ? ', нить ' + c.spec.thread : '');
    var genCap = 'Весь руль: ' + c.car + ', пост ' + c.date;
    var spec = '<dt>Машина</dt><dd>' + esc(c.car) + '</dd>' + SPEC_LABELS.filter(function (l) { return c.spec[l[0]]; }).map(function (l) { return '<dt>' + l[1] + '</dt><dd>' + esc(c.spec[l[0]]) + '</dd>'; }).join('');
    var q = '';
    if (c.story) q += '<p class="case-quote">' + esc(c.story) + '</p>';
    if (c.quote) q += '<p class="case-quote">' + (c.quoteLead ? esc(c.quoteLead) + ' ' : '') + '«' + esc(c.quote) + '»' + (c.quoteAfter ? ' ' + esc(c.quoteAfter) : '') + ' <span class="src">— из поста</span></p>';
    function ph(key, capt, cls) { return '<figure class="wd-ph ' + cls + '"' + zoomAttrs(key, capt) + '>' + pic(key, { sizes: '(min-width:1024px) 34vw, 90vw', alt: capt }) + '<figcaption>' + esc(capt) + '</figcaption></figure>'; }
    $('#wd-in').innerHTML =
      '<div class="wd-photos' + (c.macro ? '' : ' single') + '">' + ph(c.gen, genCap, 'wd-gen') + (c.macro ? ph(c.macro, macroCap + '. ' + c.car + ', пост ' + c.date, 'wd-macro') : '') + '</div>' +
      '<div class="wd-info"><button class="wd-close btn-quiet" type="button" data-wd-close>Закрыть</button>' +
      '<h3 id="wd-h">' + esc(c.title) + '</h3><p class="case-meta">Пост от <time>' + c.date + '</time></p>' +
      '<dl class="spec">' + spec + '</dl>' + q +
      (c.macro ? '' : '<p class="case-meta">Макро шва в этом посте нет.</p>') +
      '<div class="wd-act"><button class="btn btn-main" type="button" data-wd-like="' + c.post + '">Хочу так же</button>' +
      '<a class="btn-quiet link-ext" href="' + postUrl(c.post) + '" target="_blank" rel="noopener">Пост в ВК</a></div></div>';
    wd.showModal();
    $('[data-wd-like]', wd).focus();
  }
  if (wd) {
    wd.addEventListener('click', function (e) {
      if (e.target === wd || e.target.closest('[data-wd-close]')) { wd.close(); return; }
      var l = e.target.closest('[data-wd-like]');
      if (l) { wdFrom = null; wd.close(); if (build) build.setSample(+l.getAttribute('data-wd-like')); }
    });
    wd.addEventListener('close', function () {
      if (!wdFrom) return;
      window.scrollTo(0, wdY);
      wdFrom.focus({ preventScroll: true }); wdFrom = null;
    });
  }
  function initWorks() {
    var box = $('#cases'); if (!box) return;
    box.innerHTML = D.cases.map(caseHtml).join('');
    var LIMIT = 8, filter = 'all', expanded = false, more = $('#more'), count = $('#w-count');
    var wide = window.matchMedia('(min-width:1024px)'); // на ПК сетка показывает все работы сразу
    $('#filters').innerHTML = D.filters.map(function (f) {
      var n = f.id === 'all' ? D.cases.length : D.cases.filter(function (c) { return c.tags.indexOf(f.id) >= 0; }).length;
      return '<button class="fbtn" type="button" data-filter="' + f.id + '" aria-pressed="' + (f.id === 'all') + '">' + f.label + '<span class="fcount">' + n + '</span></button>';
    }).join('');
    function apply() {
      var shown = 0, total = 0;
      $$('.case', box).forEach(function (el) {
        var ok = filter === 'all' || el.getAttribute('data-tags').split(' ').indexOf(filter) >= 0;
        if (ok) total++;
        var vis = ok && (wide.matches || expanded || filter !== 'all' || shown < LIMIT);
        if (vis) shown++;
        el.hidden = !vis;
      });
      var rest = total - shown;
      more.parentNode.hidden = rest <= 0;
      more.textContent = 'Показать ещё ' + rest + ' ' + plural(rest, 'работу', 'работы', 'работ');
      var N = D.cases.length;
      count.textContent = filter !== 'all' ? 'Найдено ' + total + ' из ' + N : shown < N ? 'Показано ' + shown + ' из ' + N : N + ' ' + plural(N, 'работа', 'работы', 'работ');
    }
    // после смены фильтра счётчик и начало сетки остаются в поле зрения
    function keepInView() {
      var bar = $('.w-bar'), top = box.getBoundingClientRect().top, bh = bar.getBoundingClientRect().height;
      if (top < bh + 8 || top > innerHeight * 0.6) {
        var y = bar.parentNode.querySelector('.sec-head').getBoundingClientRect().bottom + scrollY - 8;
        window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
      }
      if (!reduce) { box.classList.remove('refresh'); void box.offsetWidth; box.classList.add('refresh'); }
    }
    if (wide.addEventListener) wide.addEventListener('change', function () { apply(); });
    $('#filters').addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      filter = b.getAttribute('data-filter');
      $$('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      apply(); keepInView();
    });
    more.addEventListener('click', function () { expanded = true; apply(); });
    box.addEventListener('click', function (e) {
      var m = e.target.closest('[data-macro]');
      if (m) {
        var card = m.closest('.case'), on = !card.classList.contains('show-macro');
        card.classList.toggle('show-macro', on); m.setAttribute('aria-pressed', on); m.textContent = on ? 'Общий вид' : 'Рассмотреть шов';
      }
      var l = e.target.closest('[data-like]');
      if (l && build) build.setSample(+l.getAttribute('data-like'));
      var mo = e.target.closest('[data-more]');
      if (mo) openCase(+mo.getAttribute('data-more'), mo);
    });
    apply();
  }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }

  /* =================================================================
     Материалы, ручки КПП, доработки, сертификат
     ================================================================= */
  function initMaterials() {
    var m = $('#mat'); if (!m) return;
    var E = D.materials.eco, N = D.materials.natural;
    function priceTbl(mk) {
      return '<table class="prices-tbl"><caption>Цены «от», Яндекс Карты</caption><tbody>' +
        '<tr><th scope="row">Руль</th><td>' + rub(D.prices.wheel[mk]) + '</td></tr>' +
        '<tr><th scope="row">Ручка КПП</th><td>' + rub(D.prices.knob[mk]) + '</td></tr></tbody></table>';
    }
    function fig(key, txt) { return '<figure' + zoomAttrs(key, txt) + '>' + pic(key, { sizes: '(min-width:1024px) 22vw, 50vw', alt: txt }) + cap(esc(txt)) + '</figure>'; }
    m.innerHTML =
      '<article class="mat-item">' +
      '<div class="mat-photos">' + fig('p681_4', 'Dakota, Kia Rio 4') + fig('p653_7', 'Nappa, Lada Vesta NG') + '</div>' +
      '<h3>' + E.label + '</h3>' +
      '<p class="mat-q">Трёхслойный материал: ' + E.layers.join(', ') + '. «' + esc(E.quote) + '»; «' + esc(E.wearQuote) + '».<span class="src">Пост #Швайцер, 2023</span></p>' +
      '<ul class="tex" aria-label="Фактуры в постах">' + E.textures.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<p class="mat-q">«' + esc(E.yandex) + '»<span class="src">Описание услуги на Яндекс Картах</span></p>' +
      priceTbl('eco') + '</article>' +
      '<article class="mat-item">' +
      '<div class="mat-photos">' + fig('p644_7', 'Натуральная Nora, ручка КПП Kia') + fig('p644_8', 'Та же ручка, другой ракурс') + '</div>' +
      '<h3>' + N.label + '</h3>' +
      '<p class="mat-q">Фактуры по карточке на Яндекс Картах. На фото ручка КПП в натуральной Nora из поста 07.04.2025.</p>' +
      '<ul class="tex" aria-label="Фактуры WollsDorf">' + N.textures.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<p class="mat-q">«Перетянул руль в натуральную кожу за один день… Большой выбор материала и цвета нити.»<span class="src">Nastya S., отзыв на Яндекс Картах</span></p>' +
      priceTbl('natural') + '</article>';

    $('#kpp').innerHTML = '<div class="kpp-txt"><h3 style="font-size:24px">Ручки и юбки КПП</h3>' +
      '<p class="mat-q">«Перетяжка ручек и юбок КПП от 1 часа.»<span class="src">Шапка группы ВК</span></p>' +
      '<table class="prices-tbl"><tbody><tr><th scope="row">Ручка КПП, экокожа</th><td>' + rub(D.prices.knob.eco) + '</td></tr><tr><th scope="row">Ручка КПП, натуральная кожа</th><td>' + rub(D.prices.knob.natural) + '</td></tr><tr><th scope="row">Юбка КПП</th><td>по фото</td></tr></tbody></table>' +
      '<a class="btn btn-line" href="#estimate" data-go="est-car" data-subj="knob" style="justify-self:start">Узнать стоимость ручки по фото</a></div>' +
      '<div class="knob-row">' + D.knobs.map(function (k) { var t = 'Ручка КПП, ' + k.note + ', пост ' + postDate(k.post); return '<figure' + zoomAttrs(k.photo, t) + '>' + pic(k.photo, { sizes: '(min-width:1024px) 13vw, 50vw', alt: t }) + cap(esc(k.note)) + '</figure>'; }).join('') + '</div>';

    $('#extras').innerHTML = '<h3 style="font-size:24px;padding-bottom:14px;grid-column:1/-1">Доработки</h3>' + D.extrasShow.map(function (x) {
      return '<div class="extra"><h4 style="margin:0;font-size:17px">' + esc(x.title) + '</h4><p>' + esc(x.text) + ' <a href="' + postUrl(x.post) + '" target="_blank" rel="noopener" class="link-ext">пост</a></p>' +
        (x.voice ? '<p class="voice">«' + esc(x.voice) + '» <span class="src">— из постов Антона в ВК</span></p>' : '') + '</div>';
    }).join('');

    var certText = 'Здравствуйте, Антон! Хочу подарочный сертификат на перетяжку. Как его оформить?';
    $('#cert').innerHTML = '<div><h3 style="font-size:22px">Подарочный сертификат</h3><p class="mat-q" style="margin-top:6px">«' + esc(D.certificate.quote) + '».<span class="src">Пост 2025</span></p></div>' +
      '<a class="btn btn-line" target="_blank" rel="noopener" href="https://wa.me/' + B.wa + '?text=' + encodeURIComponent(certText) + '">' + ICO.wa + '<span>Спросить о сертификате</span></a>';
  }

  /* =================================================================
     Собрать свой руль
     ================================================================= */
  var build = null;
  var BASE_VIEW = 653; // работа по умолчанию в окне сборки (не повторяет первый экран)
  function rimSvg(s, idp) {
    idp = idp || 'v';
    // Схема обода, вид спереди: только подтверждённые положения зон (перфорация, вставки) и метка на 12.
    // Нить на схеме не рисуется: её цвет показан подписанным образцом. Пока зон нет, схема скрыта.
    var R = 36, cx = 50, cy = 50, W = 15;
    function pt(a, r) { var t = (a - 90) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }
    function arc(a1, a2, r) { var p1 = pt(a1, r), p2 = pt(a2, r), large = (a2 - a1) > 180 ? 1 : 0; return 'M' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2); }
    var Z = { top: [-50, 50], bottom: [130, 230], left: [230, 310], right: [50, 130] };
    var body = '', leg = [], n = 0;
    var perf = s.perforation !== 'adv' ? optOf('perforation', s.perforation) : null;
    if (perf && perf.rim && perf.rim.length) {
      perf.rim.forEach(function (z) { body += '<path d="' + arc(Z[z][0] + 4, Z[z][1] - 4, R) + '" fill="none" stroke="url(#' + idp + 'rp)" stroke-width="' + W + '" stroke-linecap="butt"/>'; n++; });
      leg.push('тёмное — перфорация ' + perf.label.toLowerCase());
    } else if (perf && !perf.rim) leg.push('перфорация «' + perf.label.toLowerCase() + '»: зоны по вашему рулю, на схеме не показаны');
    var ins = s.insert !== 'adv' ? optOf('insert', s.insert) : null;
    if (ins && ins.rim && ins.rim.length) {
      ins.rim.forEach(function (z) { body += '<path d="' + arc(Z[z][0] + 8, Z[z][1] - 8, R) + '" fill="none" stroke="' + (ins.tex === 'wood' ? '#7a4a28' : 'url(#' + idp + 'rc)') + '" stroke-width="' + W + '"/>'; n++; });
      leg.push((ins.tex === 'wood' ? 'коричневое' : 'штриховка') + ' — ' + ins.label.toLowerCase());
    }
    var mk = s.mark !== 'adv' ? optOf('mark', s.mark) : null;
    if (mk && mk.id !== 'none') {
      body += '<path d="' + arc(-6, 6, R) + '" fill="none" stroke="' + (mk.hex === 'carbon' ? 'url(#' + idp + 'rc)' : mk.hex || '#17181a') + '" stroke-width="' + (W + 3) + '"/>'; n++;
      leg.push(mk.hex ? 'метка на 12 часов' : 'метка на 12 часов, цвет обсудите');
    }
    var svg = '<svg viewBox="0 0 100 100" role="img" aria-label="Схема обода, вид спереди: ' + esc(leg.join('; ')) + '">' +
      '<defs><pattern id="' + idp + 'rp" width="3.2" height="3.2" patternUnits="userSpaceOnUse"><rect width="3.2" height="3.2" fill="#2b2c2f"/><circle cx="1.6" cy="1.6" r=".7" fill="#8e9094"/></pattern>' +
      '<pattern id="' + idp + 'rc" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="3" fill="#2a2b2e"/><rect width="1.5" height="3" fill="#5a5c61"/></pattern></defs>' +
      '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="#d6d7d3" stroke-width="' + W + '"/>' +
      '<circle cx="50" cy="50" r="' + (R + W / 2) + '" fill="none" stroke="#9a9c9f" stroke-width=".6"/><circle cx="50" cy="50" r="' + (R - W / 2) + '" fill="none" stroke="#9a9c9f" stroke-width=".6"/>' +
      body + '</svg>';
    return { svg: svg, show: n > 0, legend: leg.length ? leg.join('; ') + '.' : '' };
  }
  function initBuild() {
    var form = $('#bform'); if (!form) return;
    var def = { car: '', heat: '', buttons: '', material: 'adv', texture: 'adv', perforation: 'adv', insert: 'adv', stitch: 'adv', thread: 'adv', mark: 'adv', extras: [], spare: false, sample: null };
    var s = Object.assign({}, def, store.get('ruli-build') || {});
    var view = null; // {photo, kind, caption, post}
    var lastNote = '';

    function chip(name, val, label, checked, extra, type) {
      return '<label class="chip' + (val === 'adv' ? ' advice' : '') + (extra && extra.indexOf('class="frag"') >= 0 ? ' has-frag' : '') + '"><input type="' + (type || 'radio') + '" name="' + name + '" value="' + esc(val) + '"' + (checked ? ' checked' : '') + '><span>' + (extra || '') + esc(label) + '</span></label>';
    }
    function swatch(o) {
      if (!o.hex) return '';
      if (o.hex === 'multi') return '<i class="sw sw-multi" aria-hidden="true"></i>';
      if (o.hex === 'carbon') return '<i class="sw sw-carbon" aria-hidden="true"></i>';
      return '<i class="sw" style="background:' + o.hex + '" aria-hidden="true"></i>';
    }
    // фрагмент настоящего фото из поста, где этот материал или шов виден; без него вариант остаётся текстовым
    function frag(o) { return o.frag ? '<i class="frag" aria-hidden="true">' + pic(o.frag, { sizes: '40px', alt: '' }) + '</i>' : ''; }
    function group(g, title, opts, note) {
      var fr = opts.filter(function (o) { return o.frag; });
      return '<fieldset class="b-group" data-g="' + g + '"><legend class="legend">' + title + '</legend>' +
        '<div class="chips">' + chip(g, 'adv', 'На совет мастера', s[g] === 'adv') + opts.map(function (o) { return chip(g, o.id, o.label, s[g] === o.id, frag(o) || swatch(o)); }).join('') + '</div>' +
        (fr.length ? '<p class="depends">На образцах фрагменты фото из постов: ' + fr.map(function (o) { return esc(o.short || o.label.toLowerCase()) + ' — ' + esc(o.fragNote); }).join('; ') + '.</p>' : '') +
        '<p class="hint-sample" data-hint-for="' + g + '" hidden></p>' + (note ? '<p class="depends">' + note + '</p>' : '') +
        '<div class="g-ex" data-ex-for="' + g + '" hidden></div></fieldset>';
    }
    function eqRow(k) {
      var e = D.equipment[k];
      return '<div class="equip-row"><span class="legend" id="eq-' + k + '">' + e.title + '</span><div class="chips" role="radiogroup" aria-labelledby="eq-' + k + '">' +
        e.options.map(function (o) { return chip(k, o[0], o[1], s[k] === o[0]); }).join('') + '</div></div>';
    }
    function renderForm() {
      var V = D.vocab;
      form.innerHTML =
        '<div class="field" data-f="car"><label for="b-car">Ваша машина</label><input class="input" id="b-car" autocomplete="off" placeholder="Например, Toyota Camry 2016" value="' + esc(s.car) + '" aria-describedby="b-car-err b-car-note"><p class="depends" id="b-car-note">Машина из работы-образца сюда не подставляется: укажите свою.</p><p class="err-msg" id="b-car-err">Напишите марку и модель вашей машины.</p></div>' +
        '<fieldset class="b-group equip"><legend class="legend">Оснащение вашего руля <span class="opt">по желанию</span></legend>' + eqRow('heat') + eqRow('buttons') +
        '<p class="depends">Подогрев влияет на стоимость (пост «Как оформить заказ»). Сохранить его работу просили на Kia Rio 4, и его сохранили; в отзыве Nastya S. «Подогрев и кнопки после перетяжки и установки руля работают исправно».</p></fieldset>' +
        group('material', 'Материал', ['eco', 'natural'].map(function (k) { var m = D.materials[k]; return { id: k, label: m.label, short: m.short, frag: m.frag, fragNote: m.fragNote }; })) +
        '<fieldset class="b-group" data-g="texture"' + (s.material === 'adv' ? ' hidden' : '') + '><legend class="legend">Фактура</legend><div class="chips" data-tex></div><div class="g-ex" data-ex-for="texture" hidden></div></fieldset>' +
        group('perforation', V.perforation.title, V.perforation.options, V.perforation.depends) +
        group('insert', V.insert.title, V.insert.options.filter(function (o) { return o.id !== 'none'; }).concat([V.insert.options[0]]), V.insert.depends) +
        group('stitch', V.stitch.title, V.stitch.options) +
        group('thread', V.thread.title, V.thread.options, 'Чёрная — по умолчанию в постах. Светлая нить на светлой коже и цветная на чёрной видны на фото примеров.') +
        group('mark', V.mark.title, V.mark.options, V.mark.note) +
        '<fieldset class="b-group" data-g="extras"><legend class="legend">Доработки <span class="opt">по желанию, можно несколько</span></legend><div class="chips">' +
        V.extras.options.map(function (o) { return chip('extras', o.id, o.label, s.extras.indexOf(o.id) >= 0, '', 'checkbox'); }).join('') + '</div>' +
        '<p class="depends">Применимость зависит от конкретного руля: мастер скажет по фото.</p><div class="g-ex" data-ex-for="extras" hidden></div></fieldset>';
      renderTex();
    }
    function renderTex() {
      var box = $('[data-tex]', form), g = $('[data-g=texture]', form);
      g.hidden = s.material === 'adv';
      if (s.material === 'adv') { s.texture = 'adv'; box.innerHTML = ''; return; }
      var list = D.materials[s.material].textures;
      if (list.indexOf(s.texture) < 0) s.texture = 'adv';
      box.innerHTML = chip('texture', 'adv', 'На совет мастера', s.texture === 'adv') + list.map(function (t) { return chip('texture', t, t, s.texture === t); }).join('');
    }

    /* окно просмотра: фото, подпись и кнопка не двигаются при смене параметра */
    $('#viewer').innerHTML =
      '<figure class="v-frame" tabindex="0" role="button" aria-label="Открыть фото крупно"></figure>' +
      '<div class="v-side"><span class="v-state" data-s="work"></span><p class="v-cap"></p><p class="v-cap" data-note></p>' +
      '<button class="v-back btn-quiet" type="button" hidden></button><div class="v-rim"></div></div>' +
      '<dl class="v-spec"></dl>';
    var vf = $('.v-frame'), vstate = $('.v-state'), vcap = $('.v-cap'), vnote = $('[data-note]'), vback = $('.v-back'), vrim = $('.v-rim'), vspec = $('.v-spec');
    function baseView() {
      var c = s.sample ? caseBy(s.sample) : caseBy(BASE_VIEW);
      return { photo: c.cover || c.gen, full: c.gen, kind: s.sample ? 'sample' : 'work', caption: c.title + ', пост ' + c.date, post: c.post };
    }
    function showView(v) {
      var same = view && view.photo === v.photo;
      view = v;
      vstate.setAttribute('data-s', v.kind === 'match' ? 'match' : 'work');
      vstate.textContent = v.kind === 'match' ? 'Совпадение с вашим выбором' : v.kind === 'sample' ? 'Образец — работа Антона' : 'Работа Антона';
      vcap.innerHTML = esc(v.caption) + ' <a href="' + postUrl(v.post) + '" target="_blank" rel="noopener" class="link-ext">пост</a>';
      vf.setAttribute('data-zoom', v.full || v.photo); vf.setAttribute('data-cap', (v.full && v.full !== v.photo ? 'Весь руль: ' : '') + v.caption);
      var b = baseView();
      vback.hidden = v.photo === b.photo;
      vback.textContent = s.sample ? 'Вернуться к образцу' : 'Вернуться к работе';
      if (same) return;
      var html = pic(v.photo, { sizes: '(min-width:1024px) 54vw, 100vw', alt: v.caption, eager: false });
      if (reduce || !vf.firstChild) { vf.innerHTML = html; return; }
      vf.classList.add('swap');
      setTimeout(function () { vf.innerHTML = html; var im = $('img', vf); var done = function () { vf.classList.remove('swap'); }; if (im.complete) done(); else { im.onload = done; im.onerror = done; } }, 140);
    }
    vback.addEventListener('click', function () { showView(baseView()); vnote.textContent = ''; active = null; renderEx(); });

    /* Пример под группой (телефон, планшет): что подтверждает фото для текущего выбора, рядом с вариантами */
    var active = null; // {g, ex, label}
    var RIM_G = { perforation: 1, insert: 1, mark: 1 };
    function renderEx() {
      $$('.g-ex', form).forEach(function (b) { b.hidden = true; b.innerHTML = ''; });
      if (!active) return;
      var box = $('[data-ex-for=' + active.g + ']', form); if (!box) return;
      var r = RIM_G[active.g] ? rimSvg(s, 'x') : { show: false };
      var rim = r.show ? '<span class="ex-rim">' + r.svg + '</span>' : '';
      box.hidden = false;
      if (active.ex) {
        var e = active.ex, capt = 'На фото ' + e.note + ', пост ' + postDate(e.post);
        box.innerHTML = '<figure><span class="ex-img"' + zoomAttrs(e.photo, capt) + '>' + pic(e.photo, { sizes: '(min-width:700px) 60vw, 100vw', alt: capt }) + '</span>' +
          '<figcaption><span class="ex-state">Совпадение с вашим выбором «' + esc(active.label) + '»</span>' + rim +
          '<span class="ex-what">' + esc(capt) + ' <a href="' + postUrl(e.post) + '" target="_blank" rel="noopener" class="link-ext">пост</a></span></figcaption></figure>';
      } else {
        box.innerHTML = '<div class="ex-none-row"><p class="ex-none">«' + esc(active.label) + '»: примера на фото нет. Пожелание будет в спецификации и в сообщении.</p>' + rim + '</div>';
      }
    }

    function specRows(changed) {
      var rows = [], c = s.sample ? caseBy(s.sample) : null;
      function val(g) {
        if (g === 'material') return s.material === 'adv' ? null : D.materials[s.material].label + (s.texture !== 'adv' ? ', ' + s.texture : '');
        if (g === 'extras') return s.extras.length ? s.extras.map(function (id) { return optOf('extras', id).label; }).join(', ') : null;
        var o = s[g] === 'adv' ? null : optOf(g, s[g]); return o ? o.label : null;
      }
      function hasEx(g) {
        if (g === 'material') return s.material !== 'adv' && !!D.materials[s.material].example;
        if (g === 'extras') return s.extras.some(function (id) { return optOf('extras', id).example; });
        var o = optOf(g, s[g]); return !!(o && o.example);
      }
      [['material', 'Материал'], ['perforation', 'Перфорация'], ['insert', 'Вставки'], ['stitch', 'Шов'], ['thread', 'Нить'], ['mark', 'Метка'], ['extras', 'Доработки']].forEach(function (r) {
        var v = val(r[0]);
        rows.push('<dt>' + r[1] + '</dt><dd class="' + (v ? '' : 'adv') + (changed === r[0] ? ' chg' : '') + '">' + (v ? esc(v) + (hasEx(r[0]) ? '' : '<small>без фото-примера</small>') : 'на совет мастера') + '</dd>');
      });
      vspec.innerHTML = rows.join('');
    }

    function sampleHints() {
      var c = s.sample ? caseBy(s.sample) : null;
      $$('[data-hint-for]', form).forEach(function (p) {
        var g = p.getAttribute('data-hint-for'), v = c && c.spec[{ material: 'material', stitch: 'stitch', thread: 'thread', mark: 'mark' }[g]];
        p.hidden = !v; if (v) p.innerHTML = 'В образце: <b>' + esc(v) + '</b>. Выберите, только если хотите иначе или так же.';
      });
      var bar = $('#sample');
      if (!c) { bar.hidden = true; bar.innerHTML = ''; return; }
      bar.hidden = false;
      bar.innerHTML = '<span class="sb-img">' + pic(c.cover || c.gen, { sizes: '48px', alt: '' }) + '</span><span class="sb-txt">Образец: <b>' + esc(c.title) + '</b>, пост ' + c.date + '</span><button class="btn-quiet" type="button" data-unsample>Убрать образец</button>';
    }
    $('#sample').addEventListener('click', function (e) { if (e.target.closest('[data-unsample]')) { s.sample = null; sampleHints(); showView(baseView()); vnote.textContent = ''; update(); } });

    var comp = Composer($('#b-msg'), {
      key: 'build', onSpare: function (v) { s.spare = v; update(); },
      validate: function () {
        var f = form.querySelector('[data-f=car]'), ok = !!s.car;
        f.classList.toggle('has-err', !ok); $('#b-car').setAttribute('aria-invalid', !ok);
        if (!ok) { $('#b-car').focus(); $('#b-car').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
        return ok;
      }
    });

    function update(changed) {
      store.set('ruli-build', s);
      if (s.car) form.querySelector('[data-f=car]').classList.remove('has-err');
      comp.update(buildText(s), 'Приложите фото в чате: ' + D.subjects.wheel.photoHint + '.', true, s.spare);
      var r = rimSvg(s);
      vrim.hidden = !r.show;
      vrim.innerHTML = r.show ? r.svg + '<p class="rim-legend">' + esc(r.legend) + '</p>' : '';
      specRows(changed);
      renderEx();
      var mk = s.material === 'adv' ? ['eco', 'natural'] : [s.material];
      $('#b-price').innerHTML = mk.map(function (k) { return '<div class="price-row"><span class="what">Руль, ' + D.materials[k].short + '</span><span class="price">' + rub(D.prices.wheel[D.materials[k].priceKey]) + '</span></div>'; }).join('') +
        '<div class="factors">Итог зависит от (пост Антона «Как оформить заказ»):<ol>' + D.priceFactors.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ol>' +
        (s.heat === 'yes' ? '<p style="margin-top:6px">Вы отметили подогрев: он влияет на цену.</p>' : '') + '</div><p><b>Точную стоимость Антон назовёт по фото.</b></p>';
    }

    function onChange(e) {
      var t = e.target; if (!t.name) { if (t.id === 'b-car') { s.car = t.value.trim(); update(); } return; }
      var g = t.name, v = t.value;
      if (g === 'extras') { s.extras = $$('input[name=extras]:checked', form).map(function (i) { return i.value; }); }
      else s[g] = v;
      if (g === 'material') renderTex();
      // фото: подтверждённое совпадение или прежний кадр
      var ex = null, label = '';
      if (g === 'material' && v !== 'adv') { ex = D.materials[v].example; label = D.materials[v].label; }
      else if (g === 'texture') { ex = null; label = v; }
      else if (g === 'extras') { var o = t.checked ? optOf('extras', v) : null; ex = o && o.example; label = o ? o.label : ''; }
      else if (D.vocab[g] && v !== 'adv') { var oo = optOf(g, v); ex = oo && oo.example; label = oo ? oo.label : ''; }
      if (!(g in D.equipment)) active = (v === 'adv' || (g === 'extras' && !t.checked)) ? null : { g: g, ex: ex, label: label };
      if (ex) {
        showView({ photo: ex.photo, kind: 'match', group: g, caption: 'На фото ' + ex.note + ', пост ' + postDate(ex.post), post: ex.post });
        vnote.textContent = 'Выбор «' + label + '» совпадает с фото.';
      } else if ((g in D.equipment)) {
        vnote.textContent = '';
      } else if (v === 'adv' || (g === 'extras' && !t.checked)) {
        // совпадение больше не с чем: возвращаем образец или работу, а не оставляем чужое «совпадение»
        if (view && view.kind === 'match' && (view.group === g || (g === 'material' && view.group === 'texture'))) showView(baseView());
        vnote.textContent = '«' + ({ material: 'Материал', texture: 'Фактура', perforation: 'Перфорация', insert: 'Вставки', stitch: 'Шов', thread: 'Нить', mark: 'Метка', extras: 'Доработки' }[g]) + '» — на совет мастера.';
      } else {
        vnote.textContent = '«' + label + '»: примера на фото нет, пожелание есть в спецификации и в сообщении.';
      }
      var fs = t.closest('.b-group'); if (fs && !reduce) { fs.classList.remove('flash'); void fs.offsetWidth; fs.classList.add('flash'); }
      update(g === 'texture' ? 'material' : g);
    }
    renderForm();
    form.addEventListener('change', onChange);
    form.addEventListener('input', function (e) { if (e.target.id === 'b-car') { s.car = e.target.value.trim(); update(); } });
    form.addEventListener('submit', function (e) { e.preventDefault(); });

    build = {
      setSample: function (post) {
        s.sample = post; sampleHints(); showView(baseView());
        vnote.textContent = 'Работа выбрана образцом. Отметьте, что для вашей машины хотите иначе.';
        update();
        var sec = $('#build');
        sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        setTimeout(function () { $('#b-car').focus({ preventScroll: true }); }, reduce ? 0 : 500);
      }
    };
    sampleHints(); showView(baseView()); update();
  }

  /* =================================================================
     Отзывы, порядок работы, контакты
     ================================================================= */
  function rv(id) { for (var i = 0; i < D.reviews.length; i++) if (D.reviews[i].id === id) return D.reviews[i]; }
  function initReviews() {
    var box = $('#rv'); if (!box) return;
    var groups = [
      ['Подменный руль на время работы', ['artem', 'natalia', 'vladimir']],
      ['Приезжает к машине', ['lilia', 'yuri', 'inkognito']],
      ['Утром отдали, вечером забрали', ['nastya', 'artemb']],
      ['Через год и через пару лет', ['alexeyr', 'alexk', 'nadezhda']]
    ];
    box.innerHTML = '<div class="sec-head"><h2 id="rv-h">Отзывы на Яндекс Картах</h2>' +
      '<div class="rating"><span class="big">' + D.rating.value + '</span><span class="stars" aria-hidden="true">★★★★★</span><span>' + D.rating.count + ' ' + D.rating.countWord + '</span><span class="award">' + esc(D.rating.award) + '</span></div></div>' +
      '<div class="rv-groups" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))">' + groups.map(function (g) {
        return '<div class="rv-group"><h3>' + g[0] + '</h3>' + g[1].map(function (id) {
          var r = rv(id);
          return '<figure class="rv"><blockquote><p>«' + esc(r.text) + '»</p></blockquote><figcaption class="who"><b>' + esc(r.name) + '</b>, <time>' + esc(r.date) + '</time>' + (r.fragment ? ' <span class="frag">· фрагменты длинного отзыва</span>' : '') + '</figcaption></figure>';
        }).join('') + '</div>';
      }).join('') + '</div>' +
      '<div class="rv-more"><a class="btn btn-line link-ext" href="' + B.reviewsUrl + '" target="_blank" rel="noopener">Все отзывы на Яндекс Картах</a><span class="mut small">Отзывы приведены дословно, с сохранением орфографии.</span></div>';
  }
  function initSteps() {
    var box = $('#steps'); if (!box) return;
    box.innerHTML = D.steps.map(function (st) { return '<li class="step"><h3>' + esc(st.title) + '</h3><p>' + esc(st.text) + '</p><p class="src">Источник: ' + esc(st.src) + '</p></li>'; }).join('');
  }
  function initContacts() {
    var box = $('#ct'); if (!box) return;
    var hello = 'Здравствуйте, Антон! Хочу записаться на перетяжку руля.';
    box.innerHTML = '<div class="c-act"><h2 id="ct-h">Контакты</h2>' +
      '<a class="c-tel" href="' + B.phoneHref + '">' + esc(B.phone) + '</a>' +
      '<p class="mut">Антон Балмочных, ' + esc(B.role) + '. Работает ' + esc(B.booking) + '.</p>' +
      '<div class="channels" style="max-width:520px"><a class="btn btn-main" href="https://wa.me/' + B.wa + '?text=' + encodeURIComponent(hello) + '" target="_blank" rel="noopener">' + ICO.wa + '<span>Написать в WhatsApp</span></a>' +
      '<div class="row2"><a class="btn btn-line" href="' + B.vkMessages + '" target="_blank" rel="noopener">' + ICO.vk + '<span>Сообщения ВК</span></a><a class="btn btn-line" href="' + B.phoneHref + '">' + ICO.tel + '<span>Позвонить</span></a></div></div></div>' +
      '<dl class="c-list">' +
      '<div class="c-row"><dt>Адрес</dt><dd>' + esc(B.address) + ', ' + esc(B.floor) + '<br><span class="mut" style="font-weight:450">' + esc(B.district) + '</span></dd></div>' +
      '<div class="c-row"><dt>Запись</dt><dd>' + esc(B.booking[0].toUpperCase() + B.booking.slice(1)) + '. Дату согласуете с Антоном.</dd></div>' +
      '<div class="c-row"><dt>Парковка</dt><dd>Закрытая парковка для авто <span class="mut" style="font-weight:450">(пост 2023)</span></dd></div>' +
      '<div class="c-row"><dt>Оплата</dt><dd>' + esc(B.payment[0].toUpperCase() + B.payment.slice(1)) + '</dd></div>' +
      '<div class="c-row"><dt>Гарантия</dt><dd>' + esc(B.warranty) + '</dd></div>' +
      '<div class="c-row"><dt>На картах</dt><dd><a class="link-ext" href="' + B.mapUrl + '" target="_blank" rel="noopener">Яндекс Карты</a> · <a class="link-ext" href="' + B.gisUrl + '" target="_blank" rel="noopener">2ГИС</a></dd></div>' +
      '<div class="c-row"><dt>ВК</dt><dd><a class="link-ext" href="' + B.vk + '" target="_blank" rel="noopener">vk.ru/rylisyda</a></dd></div>' +
      '</dl>';
  }

  renderHero();
  initEstimate();
  initWorks();
  initMaterials();
  initBuild();
  initReviews();
  initSteps();
  initContacts();
})();
