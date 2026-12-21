/* 青春在线 · 关于我们（历届建设团队）。名单数据仍是模板里的 js/team-data.txt，更新名单只改那个文件。 */
(function () {
  'use strict';
  var doc = document;
  var me = doc.currentScript;
  var navBox = doc.querySelector('[data-qc-team-nav]');
  var box = doc.querySelector('[data-qc-team-box]');
  var title = doc.querySelector('[data-qc-team-title]');
  var body = doc.querySelector('[data-qc-team-body]');
  if (!navBox || !body || !me) return;

  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function clean(s) { return String(s == null ? '' : s).trim(); }
  function list(v) { return (Array.isArray(v) ? v : [v]).map(clean).filter(Boolean); }

  /* “姓名（班级）”拆成两部分；写法不同的条目原样独占一行 */
  function person(text) {
    var li = el('li');
    var m = text.match(/^([^（()）：:、，,]+?)\s*[（(]([^（()）]+)[)）]$/);
    if (m) {
      li.appendChild(el('span', '', m[1]));
      li.appendChild(el('small', '', m[2]));
    } else {
      li.textContent = text;
      if (text.length > 8) li.className = 'is-raw';
    }
    return li;
  }
  function names(items) {
    var ul = el('ul', 'qc-names');
    items.forEach(function (t) { ul.appendChild(person(t)); });
    return ul;
  }
  function row(label, content) {
    var r = el('div', 'qc-row');
    r.appendChild(el('dt', '', label));
    var dd = el('dd');
    dd.appendChild(content);
    r.appendChild(dd);
    return r;
  }

  /* 成员名单里夹着分组标记（“(2012年)”“程序：”）和负责人行（“程序主任：某某”），单独排版 */
  function members(items) {
    var frag = doc.createDocumentFragment(), run = [];
    function flush() {
      if (run.length) frag.appendChild(names(run));
      run = [];
    }
    list(items).forEach(function (t) {
      var role = t.match(/^((?:程序|闪客|美工)(?:主任|负责人)|副?主任)\s*[：:]\s*(.+)$/);
      if (/^[（(]\d{4}年[)）]$/.test(t) || /^(程序|闪客|美工|成员)\s*[：:]$/.test(t)) {
        flush();
        frag.appendChild(el('p', 'qc-group', t.replace(/\s*[：:]$/, '')));
      } else if (role) {
        flush();
        var p = el('p', 'qc-role');
        p.appendChild(el('b', '', role[1]));
        var who = person(role[2]), line = el('span');
        while (who.firstChild) line.appendChild(who.firstChild);
        p.appendChild(line);
        frag.appendChild(p);
      } else {
        run.push(t);
      }
    });
    flush();
    return frag;
  }

  var DEPT_ROLES = [['dedirector', '副主任'], ['deputy_director', '副主任'], ['deputyDirector', '副主任'], ['deputydirector', '副主任'],
                    ['chiefReporter', '首席记者'], ['EditorInChief', '首席编辑']];

  function teachers(data) {
    var ol = el('ol', 'qc-mentors');
    data.teachers.forEach(function (t) {
      var li = el('li', 'qc-mentor');
      var who = el('div');
      who.appendChild(el('b', 'qc-mentor-name', t.name));
      who.appendChild(el('span', 'qc-mentor-term', t.period));
      var info = el('div');
      info.appendChild(el('p', 'qc-mentor-pos', t.position));
      info.appendChild(el('p', 'qc-mentor-ach', t.achievements));
      li.appendChild(who);
      li.appendChild(info);
      ol.appendChild(li);
    });
    return ol;
  }

  function team(t) {
    var frag = doc.createDocumentFragment();
    var lead = el('dl', 'qc-team-lead');
    [['指导老师', t.teacher], ['站长', t.leader], ['副站长', t.deputyLeaders], ['站长助理', t.assistants], ['技术顾问', t.techAdvisor]]
      .forEach(function (pair) {
        var v = pair[1] ? list(pair[1]) : [];
        if (v.length) lead.appendChild(row(pair[0], names(v)));
      });
    if (lead.children.length) frag.appendChild(lead);
    (t.departments || []).forEach(function (d) {
      var sec = el('section', 'qc-dept');
      sec.appendChild(el('h3', 'qc-dept-name', clean(d.name).replace(/[：:]$/, '')));
      var dl = el('dl', 'qc-dept-body');
      var director = clean(d.director);
      if (director) {
        director.split(' 副主任：').forEach(function (part, i) {
          dl.appendChild(row(i ? '副主任' : '主任', names(list(part.split('、')))));
        });
      }
      DEPT_ROLES.forEach(function (r) {
        var v = d[r[0]] ? list(d[r[0]]) : [];
        /* 原页面不显示 team-data 里的 deputyDirectors / correspondent 字段，这里保持一致 */
        if (v.length) dl.appendChild(row(r[1], names(v)));
      });
      if (d.members && d.members.length) dl.appendChild(row('成员', members(d.members)));
      sec.appendChild(dl);
      frag.appendChild(sec);
    });
    return frag;
  }

  function init(data) {
    var views = [{ name: data.teacherData.title, short: data.teacherData.title, render: function () { return teachers(data.teacherData); } }];
    data.teamsData.forEach(function (t) {
      views.push({ name: t.title, short: t.title.replace(/建设团队$/, ''), render: function () { return team(t); } });
    });

    var ul = el('ul', 'qc-team-nav'), buttons = [];
    views.forEach(function (v, i) {
      var li = el('li'), b = el('button', '', v.short);
      b.type = 'button';
      b.addEventListener('click', function () { show(i, true); });
      li.appendChild(b);
      ul.appendChild(li);
      buttons.push(b);
    });
    navBox.appendChild(ul);
    var layout = navBox.closest ? navBox.closest('.qc-layout') : null;
    if (layout) layout.classList.add('qc-layout--sel'); /* 手机上届次横排已标出当前项，列表标题不再重复 */

    function show(i, clicked) {
      buttons.forEach(function (b, j) {
        b.classList.toggle('is-on', i === j);
        if (i === j) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      title.textContent = views[i].name;
      if (window.qcCenterIn) window.qcCenterIn(ul, buttons[i]); /* 手机上届次是横滑的一排 */
      body.textContent = '';
      body.appendChild(views[i].render());
      if (!clicked) return;
      /* 地址里记下当前这一届，刷新或转发后还停在这里 */
      if (window.history.replaceState) window.history.replaceState(null, '', location.pathname + location.search + (i ? '#t' + i : ''));
      /* 名单开头不在屏幕里时（手机上目录在上方，桌面端翻到了长名单下面）滚过去 */
      var top = box.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) window.scrollTo({ top: window.pageYOffset + top - 80, behavior: 'smooth' });
    }

    var m = location.hash.match(/^#t(\d+)$/);
    show(m && +m[1] < views.length ? +m[1] : 0, false);
  }

  /* 数据和脚本放在同一个目录，换模板编号后不用改路径 */
  fetch(new URL('team-data.txt', me.src).href)
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(init)
    .catch(function (err) {
      body.textContent = '';
      body.appendChild(el('p', 'qc-team-msg', '加载数据失败，请刷新页面重试。（' + err.message + '）'));
    });
})();
