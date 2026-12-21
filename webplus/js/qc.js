/* 青春在线 · 政务青春版 交互脚本（原生 JS，无第三方依赖） */
(function () {
  'use strict';
  var doc = document;
  var body = doc.body;
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn, false); }
  /* 线上链接是 /6961/list.htm（翻页 list2.htm），后台预览是 /_s49/_t2586/6961/list.psp：按栏目目录名比较 */
  function colKey(h) {
    h = (h || '').replace(/^https?:\/\/[^\/]+/, '');
    var m = h.match(/\/([^\/?#]+)\/list\d*\.(?:htm|psp)/);
    return m ? m[1] : h;
  }

  /* 后台经 WebVPN 编辑时写进来的链接（xxx-sdut-edu-cn-s.newvpn…），公网访客打不开，还原为原域名 */
  function publicUrl(href) {
    var m = href && href.match(/^https?:\/\/([a-z0-9-]+?)(?:-s)?\.newvpn\.sdut\.edu\.cn(?::\d+)?(\/.*)?$/i);
    return m ? 'https://' + m[1].replace(/-/g, '.') + (m[2] || '/') : href;
  }
  $$('a[href*=".newvpn.sdut.edu.cn"]').forEach(function (a) { a.setAttribute('href', publicUrl(a.getAttribute('href'))); });
  /* 后台“模板预览”地址是 /_s49/_t模板号/…：模板里写死的站内链接（页脚的加入我们、关于我们，首页的“更多”等）
     不会被系统改写，直接点会到后台域名下找不到栏目。只在预览时补上前缀；现网地址不含 /_t，保持原样 */
  var preview = location.pathname.match(/^\/_s\d+\/_t\d+(?=\/)/);
  if (preview) {
    $$('a[href^="/"]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (h === '/') h = '/main.htm';
      if (/^\/[\/_]/.test(h) || !/\.htm([?#]|$)/.test(h)) return;
      a.setAttribute('href', preview[0] + h.replace(/\.htm(?=[?#]|$)/, '.psp'));
    });
  }
  /* WebPlus 后台可视化编辑状态下不改动窗口内容 */
  var editing = (/\/_web\//.test(location.href) && /design|config|template|edit/i.test(location.href)) ||
    !!$('.wp_panel_config, .sudy-edit-mask, #wp_config_bar');

  /* 带窗口的页面，系统会把 <title> 换成站点名；加入我们、关于我们现网标签页显示的是栏目名，这里保持 */
  if (!editing && body.classList.contains('qc-join')) doc.title = '加入我们';
  if (!editing && body.classList.contains('qc-about')) doc.title = '关于我们';

  /* 1. 首页大图：WebPlus 的 tpl2_dtjt2 窗口会输出 .featured 并调用 jQuery Orbit（固定 824x435 像素）。
        这里收集其中的图片链接，改用自适应的淡入轮播，并让 Orbit 失效。 */
  try { if (window.jQuery && window.jQuery.fn) { window.jQuery.fn.orbit = function () { return this; }; } } catch (e) { /* ignore */ }

  /* 线上 tpl2_dtjt2 有两种输出：全部图片都在 DOM 里；或 DOM 只有首图，完整列表在 w3imgJsons 变量里 */
  function slideData(host) {
    var seen = {}, list = [];
    function add(src, href, title, target) {
      src = (src || '').trim();
      if (!src || src.indexOf('{') > -1 || seen[src]) return;
      seen[src] = true;
      list.push({ src: src, href: publicUrl((href || '').trim()), title: (title || '').replace(/<[^>]+>/g, '').trim(), target: target || '_blank' });
    }
    $$('img', host).forEach(function (img) {
      var a = img.closest('a');
      add(img.getAttribute('src'), a && a.getAttribute('href'), (a && a.getAttribute('title')) || img.getAttribute('alt'), a && a.getAttribute('target'));
    });
    if (list.length > 1) return list;
    var name = Object.keys(window).filter(function (k) { return /^w\d+imgJsons$/.test(k) && window[k] && window[k].length > 1; })[0];
    if (!name) return list;
    seen = {};
    list = [];
    Array.prototype.forEach.call(window[name], function (it) {
      if (it) add(it.src || it.original || it.pic, it.url || it.href, it.title);
    });
    return list;
  }

  /* 通栏首屏：图片放进随视差移动的 .qc-hero-media，标题、计数、指示条、箭头放进静止的 .qc-hero-ui */
  function el(tag, cls, html) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function buildSlider() {
    var host = $('.qc-hero-main');
    var hero = $('.qc-hero');
    var ui = $('[data-qc-hero-ui]');
    if (!host || editing) return;
    var slides = slideData(host);
    if (!slides.length) return;

    var box = el('div', 'qc-slider');
    box.setAttribute('aria-roledescription', 'carousel');
    slides.forEach(function (s, i) {
      var slide = el('div', 'qc-slide' + (i === 0 ? ' is-active' : ''));
      var link = el(s.href ? 'a' : 'div', 'qc-slide-link');
      if (s.href) {
        link.href = s.href;
        link.target = s.target;
        if (s.target === '_blank') link.rel = 'noopener';
        link.tabIndex = -1; /* 键盘用户通过标题链接进入，避免重复焦点 */
      }
      var img = doc.createElement('img');
      img.src = s.src;
      img.alt = s.title;
      if (i > 0) img.loading = 'lazy';
      link.appendChild(img);
      slide.appendChild(link);
      box.appendChild(slide);
    });

    /* WebPlus 的输出结构不固定：原始内容整体设为不显示，再追加新轮播 */
    Array.prototype.forEach.call(host.children, function (c) { c.style.display = 'none'; });
    host.appendChild(box);
    if (!ui) return;

    var cap = el('div', 'qc-hero-cap');
    var tag = el('span', 'qc-hero-tag');
    tag.textContent = '头条';
    var title = el('a', 'qc-hero-title');
    cap.appendChild(tag);
    cap.appendChild(title);
    ui.appendChild(cap);

    var items = $$('.qc-slide', box), cur = 0, timer = null, dotBtns = [], count = null;
    function setCaption(i) {
      var s = slides[i];
      title.textContent = s.title || '';
      if (s.href) {
        title.href = s.href;
        title.target = s.target;
        if (s.target === '_blank') title.rel = 'noopener';
      } else {
        title.removeAttribute('href');
      }
      cap.style.display = s.title ? '' : 'none';
      /* 标题换入动画从头播放 */
      cap.classList.toggle('is-swap', false);
      void cap.offsetWidth;
      cap.classList.toggle('is-swap', true);
      if (count) count.firstChild.textContent = pad2(i + 1);
    }
    if (slides.length > 1) {
      var ctrl = el('div', 'qc-hero-ctrl');
      count = el('span', 'qc-hero-count', '<b>01</b>/ ' + pad2(slides.length));
      var dots = el('div', 'qc-slider-dots');
      items.forEach(function (_, i) {
        var b = el('button', i === 0 ? 'is-active' : '');
        b.type = 'button';
        b.setAttribute('aria-label', '第 ' + (i + 1) + ' 张');
        on(b, 'click', function () { go(i); start(); });
        dots.appendChild(b);
      });
      dotBtns = $$('button', dots);
      var arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
      var arrows = el('div', 'qc-hero-arrows');
      var prev = el('button', 'qc-slider-arrow qc-slider-prev', arrow);
      prev.type = 'button'; prev.setAttribute('aria-label', '上一张');
      var next = el('button', 'qc-slider-arrow qc-slider-next', arrow.replace('M15 5l-7 7 7 7', 'M9 5l7 7-7 7'));
      next.type = 'button'; next.setAttribute('aria-label', '下一张');
      arrows.appendChild(prev);
      arrows.appendChild(next);
      ctrl.appendChild(count);
      ctrl.appendChild(dots);
      ctrl.appendChild(arrows);
      ui.appendChild(ctrl);
      on(prev, 'click', function () { go(cur - 1); start(); });
      on(next, 'click', function () { go(cur + 1); start(); });
    }
    setCaption(0);
    if (slides.length < 2) return;

    function go(i) {
      items[cur].classList.toggle('is-active', false); dotBtns[cur].classList.toggle('is-active', false);
      cur = (i + items.length) % items.length;
      items[cur].classList.toggle('is-active', true); dotBtns[cur].classList.toggle('is-active', true);
      setCaption(cur);
    }
    /* 指示条上的进度动画与计时器同步：重新开始计时时让动画也从头播放 */
    function restartBar() {
      var b = dotBtns[cur];
      b.classList.toggle('is-active', false);
      void b.offsetWidth;
      b.classList.toggle('is-active', true);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } if (hero) hero.classList.toggle('is-paused', true); }
    function start() { stop(); if (hero) hero.classList.toggle('is-paused', false); restartBar(); timer = setInterval(function () { go(cur + 1); }, 5000); }
    var hoverBox = hero || box;
    on(hoverBox, 'mouseenter', stop);
    on(hoverBox, 'mouseleave', start);
    var x0 = null;
    on(hoverBox, 'touchstart', function (e) { x0 = e.touches[0].clientX; stop(); });
    on(hoverBox, 'touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      x0 = null;
      start();
    });
    start();
  }
  buildSlider();

  /* 2. 主导航：有下级栏目的一级项加箭头标记；移动端导航抽屉 */
  $$('.qc-nav .wp_nav > .nav-item').forEach(function (li) {
    /* 个别页面（如 wenmingOnline.htm）的导航窗口绑定里多了“/学校首页”栏目，
       页头已有固定的“首页”链接，顶部服务条也有“学校主页”，这里隐藏重复项 */
    if (/^(学校)?首页$/.test(txt($('a', li)))) { li.classList.add('qc-nav-dup'); return; }
    var sub = $('.sub-nav', li);
    if (sub && $('a', sub)) li.classList.add('qc-has-sub');
  });
  /* 导航链接的 title 与文字相同，悬停时浏览器提示条会压在下拉菜单上，去掉 */
  $$('.qc-nav a[title]').forEach(function (a) { a.removeAttribute('title'); });
  /* 手机菜单：有下级栏目的一级项右侧加“+”按钮，点开/收起下级（一级栏目名本身仍是链接） */
  $$('.qc-nav .wp_nav > .nav-item.qc-has-sub').forEach(function (li) {
    var btn = el('button', 'qc-sub-toggle');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', '展开“' + txt($('a', li)) + '”的下级栏目');
    on(btn, 'click', function () {
      var open = li.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    li.appendChild(btn);
  });
  var burger = $('.qc-burger');
  function setNav(open) {
    body.classList.toggle('qc-nav-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    /* 打开时展开当前频道的下级栏目 */
    var cur = open && $('.qc-nav .wp_nav > .nav-item.is-current.qc-has-sub');
    if (cur && !$('.qc-nav .nav-item.is-open')) $('.qc-sub-toggle', cur).click();
  }
  on(burger, 'click', function () { setNav(!body.classList.contains('qc-nav-open')); });
  on(doc, 'keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('qc-nav-open')) { setNav(false); burger.focus(); } });
  /* 菜单打开时把窗口拉宽到桌面宽度，自动收起，避免桌面版留着“禁止滚动” */
  on(window, 'resize', function () { if (window.innerWidth > 1024 && body.classList.contains('qc-nav-open')) setNav(false); });

  function crumbLinks() { return $$('.Column_Position a'); }

  /* 3. 子页面：头图、左侧栏目目录、列表框标签与面包屑
        频道页的目录是原来的子栏目窗口；通用列表页、正文页没有该窗口，取主导航里当前频道的下级栏目生成 */
  var BANNERS = { '学工频道': 'xuegong', '思政园地': 'sizheng', '信息公开': 'xinxi', '青春栏目': 'youth' };
  (function () {
    if (!body.classList.contains('qc-sub') || editing) return;
    var links = crumbLinks();
    var chanA = links.length > 1 ? links[1] : null;
    var lastA = links.length > 1 ? links[links.length - 1] : null;
    var chanHref = body.getAttribute('data-qc-channel') || (chanA ? chanA.getAttribute('href') : '');
    var navTop = null;
    if (chanHref) {
      $$('.qc-nav .wp_nav > .nav-item').forEach(function (li) {
        var a = li.querySelector(':scope > a') || $('a', li);
        if (!navTop && a && colKey(a.getAttribute('href')) === colKey(chanHref)) navTop = li;
      });
    }
    var navA = navTop ? (navTop.querySelector(':scope > a') || $('a', navTop)) : null;
    var chanLink = navA ? navA.getAttribute('href') : chanHref;
    var chanName = chanA ? txt(chanA) : (txt($('.qc-side-head [data-qc-fill]')) || txt(navA));
    var curKey = colKey(lastA ? lastA.getAttribute('href') : location.pathname);

    /* 头图：频道名 + 该频道的头图（其他栏目保留校园照片） */
    $$('[data-qc-fill="channel"]').forEach(function (n) { if (!txt(n) && chanName) n.textContent = chanName; });
    var ban = $('[data-qc-banner]');
    if (ban && BANNERS[chanName]) {
      ban.classList.remove('qc-banner--campus');
      ban.classList.add('qc-banner--' + BANNERS[chanName]);
    }

    /* 左侧目录 */
    var side = $('.qc-side:not(.qc-side--static)'); /* 关于我们的目录由 qc-about.js 生成 */
    if (side) {
      var head = $('.qc-side-head', side);
      if (head && chanLink && chanName && !$('a', head)) {
        var ha = el('a');
        ha.href = chanLink;
        ha.textContent = chanName;
        head.textContent = '';
        head.appendChild(ha);
      }
      var win = $('.qc-side-win', side);
      var winLinks = win ? $$('.wp_listcolumn a, .wp_column a', win) : [];
      var dirCount = 0, dirOnlyCurrent = false;
      if (winLinks.length) {
        winLinks.forEach(function (a) { if (colKey(a.getAttribute('href')) === curKey) a.classList.add('selected'); });
        dirCount = winLinks.length;
        dirOnlyCurrent = dirCount === 1 && (winLinks[0].classList.contains('selected') || txt(winLinks[0]) === chanName);
      } else {
        if (win) win.classList.add('is-empty');
        var items = [], sub = null;
        if (navTop) {
          Array.prototype.forEach.call(navTop.children, function (c) { if (c.classList.contains('sub-nav')) sub = c; });
        }
        if (sub) {
          $$('a', sub).forEach(function (a) {
            var depth = 0, n = a.parentNode;
            while (n && n !== sub) { if (n.classList && n.classList.contains('sub-nav')) depth++; n = n.parentNode; }
            if (txt(a)) items.push({ href: a.getAttribute('href'), text: txt(a), target: a.getAttribute('target'), sub: depth > 0 });
          });
        }
        /* 当前栏目没有出现在导航的下级菜单里（如“辅导员之家”导航直接指向“匠心筑梦”），补到目录最前面 */
        var lastName = lastA ? txt(lastA) : '';
        if (lastA && links.length > 2 && !items.some(function (it) { return colKey(it.href) === curKey || it.text === lastName; })) {
          items.unshift({ href: lastA.getAttribute('href'), text: lastName });
        }
        var ul = el('ul', 'qc-side-ul');
        items.forEach(function (it) {
          var li = el('li', 'qc-side-li' + (it.sub ? ' is-sub' : ''));
          var a = el('a');
          a.href = it.href || '#';
          if (it.target === '_blank') { a.target = '_blank'; a.rel = 'noopener'; }
          a.textContent = it.text;
          if (it.self || colKey(it.href) === curKey) a.classList.add('is-on');
          li.appendChild(a);
          ul.appendChild(li);
        });
        if (items.length) $('.qc-side-list', side).appendChild(ul);
        dirCount = items.length;
        dirOnlyCurrent = dirCount === 1 && colKey(items[0].href) === curKey;
      }
      /* 没有下级栏目（或只有当前栏目自己）时不放目录：否则目录标题、目录项、列表标签是同一个名字 */
      var lay = $('.qc-layout');
      if (lay) lay.classList.toggle('qc-layout--noside', !dirCount || dirOnlyCurrent);
    }

    /* 列表框标签：当前栏目名 */
    var onA = $('.qc-side .wp_column a.selected, .qc-side .wp_column.selected > a, .qc-side-li > a.is-on');
    var curName = lastA ? txt(lastA) : (onA ? txt(onA) : '');
    $$('[data-qc-fill="current"]').forEach(function (n) { if (curName) n.textContent = curName; else if (!txt(n)) n.textContent = chanName; });
    if (!curName) curName = txt($('.qc-box-tab')) || chanName;

    /* 栏目名与头图标题相同时，列表标题不再重复（只留面包屑） */
    var tabEl = $('.qc-box-tab'), banT = $('.qc-banner-title');
    var banName = banT ? (txt(banT) || ($('img', banT) ? $('img', banT).getAttribute('alt') : '')) : '';
    if (tabEl && banName && txt(tabEl) === banName) tabEl.parentNode.classList.add('is-notab');

    /* 青春栏目头图下的横排子栏目：没有下级栏目时整条隐藏 */
    $$('.qc-subnav').forEach(function (n) { if (!$('.wp_column a', n)) n.classList.add('is-empty'); });

    /* 频道页没有面包屑窗口：按“首页 › 频道 › 当前栏目”生成 */
    var cr = $('[data-qc-crumb]');
    if (cr) {
      var home = $('.qc-nav-home');
      var parts = [['首页', home ? home.getAttribute('href') : '/']];
      if (chanName) parts.push([chanName, chanLink]);
      if (curName && curName !== chanName) parts.push([curName, '']);
      parts.forEach(function (pt, i) {
        if (i) cr.appendChild(el('span', 'possplit'));
        var a = el(pt[1] ? 'a' : 'span', i === parts.length - 1 ? 'qc-crumb-cur' : '');
        if (pt[1]) a.href = pt[1];
        a.textContent = pt[0];
        cr.appendChild(a);
      });
    }
  })();

  /* 3b. 手机上目录、青春栏目子栏目是横向滑动的一排：把当前项滚到中间 */
  function centerIn(box, item) {
    if (!box || !item || box.scrollWidth <= box.clientWidth + 2) return;
    var bl = box.getBoundingClientRect().left, il = item.getBoundingClientRect().left;
    box.scrollLeft += il - bl - (box.clientWidth - item.offsetWidth) / 2;
  }
  window.qcCenterIn = centerIn;
  var sideSel = $('.qc-side-list a.selected, .qc-side-list .selected > a, .qc-side-list a.is-on');
  if (sideSel && sideSel.offsetParent && $('.qc-layout')) $('.qc-layout').classList.add('qc-layout--sel');
  centerIn($('.qc-side-list'), sideSel);
  centerIn($('.qc-subnav .wp_listcolumn'), $('.qc-subnav a.selected'));

  /* 4. 当前频道在主导航中高亮 */
  (function () {
    if (body.classList.contains('qc-home')) {
      var home = $('.qc-nav-home');
      if (home) home.classList.add('is-on');
      return;
    }
    var key = body.getAttribute('data-qc-channel') || '';
    var links = crumbLinks();
    if (!key && links.length > 1) key = links[1].getAttribute('href') || '';
    if (!key) return;
    key = colKey(key);
    $$('.qc-nav .wp_nav > .nav-item > a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href && colKey(href) === key) a.parentNode.classList.add('is-current');
    });
  })();

  /* 5. 后台按字数截断的标题（以“...”结尾）换回完整标题，由 CSS 按宽度自适应省略 */
  $$('.qc-li-title a[title], .qc-notice .news_title a[title], .qc-pic-title a[title]').forEach(function (a) {
    var full = (a.getAttribute('title') || '').trim();
    if (full && /(\.\.\.|…)$/.test(txt(a)) && !a.children.length) a.textContent = full;
  });

  /* 5b. 首页图文窗口（8/9/10）线上只有图片带链接，标题是被截断的纯文本：用图片链接补全 */
  $$('.qc-feature, .qc-photo, .qc-video').forEach(function (card) {
    var cap = $('.qc-feature-title, .qc-photo-cap, .qc-video-title', card);
    var thumb = $('a[href]', card);
    if (!cap || !thumb || $('a', cap)) return;
    var full = (thumb.getAttribute('title') || '').trim() || txt(cap);
    if (!full) return;
    var link = doc.createElement('a');
    link.href = thumb.getAttribute('href');
    link.target = thumb.getAttribute('target') || '_self';
    if (link.target === '_blank') link.rel = 'noopener';
    link.title = full;
    link.textContent = full;
    cap.textContent = '';
    cap.appendChild(link);
  });

  /* 5c. 首页要闻和子页面列表的日期拆成“日 + 年-月”日期块；格式不符时保留原样（右侧纯文本日期） */
  function pad(n) { return (n.length < 2 ? '0' : '') + n; }
  $$('.qc-news-col .qc-li, .qc-table .qc-li').forEach(function (li) {
    var d = $('.qc-li-date', li);
    var m = d && txt(d).match(/^(\d{4})\s*[-\/.年]\s*(\d{1,2})\s*[-\/.月]\s*(\d{1,2})/);
    if (!m) return;
    var day = doc.createElement('b');
    day.textContent = pad(m[3]);
    var ym = doc.createElement('span');
    ym.textContent = m[1] + '-' + pad(m[2]);
    d.setAttribute('datetime', m[1] + '-' + pad(m[2]) + '-' + pad(m[3]));
    d.textContent = '';
    d.appendChild(day);
    d.appendChild(ym);
    d.classList.add('is-block');
    li.classList.add('has-dateblock');
  });

  /* 6. 正文信息栏：隐藏为空的“来源 / 作者 / 责编” */
  $$('[data-qc-optional]').forEach(function (el) {
    if (!txt($('.qc-meta-v', el))) el.style.display = 'none';
  });

  /* 7. 图文列表：作者为空时隐藏“作者：”；没有缩略图的文章和原站一样只显示文字（做成文字卡片） */
  $$('.qc-pic-author').forEach(function (a) { if (!txt(a).replace(/^作者[:：]\s*/, '')) a.classList.add('is-empty'); });
  $$('.qc-pic').forEach(function (card) {
    var thumb = $('.qc-pic-thumb', card);
    if (thumb && !$('img', thumb)) card.classList.add('is-text');
  });

  /* 8. 页脚二维码：触屏点击展开 */
  $$('.qc-social-btn').forEach(function (btn) {
    on(btn, 'click', function (e) {
      e.stopPropagation();
      var item = btn.parentNode, open = !item.classList.contains('is-open');
      $$('.qc-social-item.is-open').forEach(function (x) { x.classList.remove('is-open'); });
      if (open) item.classList.add('is-open');
    });
  });
  on(doc, 'click', function () { $$('.qc-social-item.is-open').forEach(function (x) { x.classList.remove('is-open'); }); });

  /* 9. 正文表格横向滚动 */
  $$('.qc-prose table, .qc-page .wp_articlecontent table').forEach(function (t) {
    if (t.parentNode.classList.contains('qc-table-wrap')) return;
    var w = doc.createElement('div');
    w.className = 'qc-table-wrap';
    t.parentNode.insertBefore(w, t);
    w.appendChild(t);
  });

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 9c. 专题翻页：左右按钮按一个条目的宽度滚动，到头时按钮置灰；不需要翻页时隐藏按钮 */
  $$('[data-qc-carousel]').forEach(function (box) {
    var track = $('.qc-carousel-track', box), nav = $('.qc-carousel-nav', box);
    var prev = $('.qc-cbtn-prev', box), next = $('.qc-cbtn-next', box);
    if (!track || !nav || !prev || !next) return;
    box.classList.add('is-ready');
    function step() {
      var it = track.children;
      return it.length > 1 ? it[1].offsetLeft - it[0].offsetLeft : track.clientWidth;
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      nav.classList.toggle('is-hidden', max <= 2);
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
    }
    function move(d) {
      if (track.scrollBy) track.scrollBy({ left: d * step(), behavior: 'smooth' });
      else track.scrollLeft += d * step();
    }
    on(prev, 'click', function () { move(-1); });
    on(next, 'click', function () { move(1); });
    on(track, 'scroll', function () { (window.requestAnimationFrame || setTimeout)(update); });
    on(window, 'resize', update);
    update();
  });

  /* 9d. 视差（仅首页）：Rellax 让首屏大图层、波浪层、青春栏目卡片以不同速度移动；jarallax 做照片色带的背景视差。
         两个库都是本地 js/vendor 下的 MIT 开源文件。后台编辑、减少动态效果、窄屏（≤768px）时不启用，
         此时照片按 cover 静态铺满，版面不变。 */
  var wide = !window.matchMedia || window.matchMedia('(min-width: 769px)').matches;
  if (!editing && !reduce && wide && body.classList.contains('qc-home')) {
    try {
      if (window.jarallax && $('.jarallax')) window.jarallax(doc.querySelectorAll('.jarallax')); /* 速度、取景位置写在元素的 data-speed / data-img-position 上 */
    } catch (e) { /* 视差不可用时保持静态 */ }
    try {
      if (window.Rellax && $('[data-rellax-speed]')) {
        /* center:true —— 元素位于视口正中时偏移为 0，版面按设计位置呈现 */
        var rellax = new window.Rellax('[data-rellax-speed]', { center: true, round: true });
        var pending = false;
        var parallaxRefresh = function () {
          if (pending) return;
          pending = true;
          (window.requestAnimationFrame || setTimeout)(function () { pending = false; try { rellax.refresh(); } catch (e) { /* ignore */ } });
        };
        on(window, 'load', parallaxRefresh);
      }
    } catch (e) { /* ignore */ }
  }

  /* 10. 入场淡入：区块滚动进入视口时上浮显现，同一组内依次错开；后台编辑、减少动态效果时不启用 */
  if (!editing && !reduce && 'IntersectionObserver' in window) {
    var groups = ['.qc-notice-in', '.qc-news-col', '.qc-topics-box', '.qc-band-in', '.qc-feature', '.qc-visual-block', '.qc-pic'];
    var targets = $$(groups.join(','));
    if (targets.length) {
      doc.documentElement.classList.add('qc-js-reveal');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          el.classList.add('is-in');
          io.unobserve(el);
          setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
        });
      }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
      targets.forEach(function (el) {
        var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.classList.add('qc-reveal');
        if (sib > 0) el.style.transitionDelay = (Math.min(sib, 5) * 80) + 'ms';
        io.observe(el);
      });
    }
  }
  var top = $('.qc-totop');
  if (top) {
    var onScroll = function () { top.classList.toggle('is-show', (window.pageYOffset || doc.documentElement.scrollTop) > 480); };
    on(window, 'scroll', onScroll);
    onScroll();
    on(top, 'click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
})();
