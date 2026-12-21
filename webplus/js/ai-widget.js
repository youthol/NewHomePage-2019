/* AI 辅导员浮动组件（仅首页）
   - 单张组合图（气泡+人物一体），透明背景，尺寸随视窗缩放，固定屏幕左下角
   - 指针设备 hover 组件时右上角出现 ×，点击关闭（仅本次生效，不落存储），刷新后重新出现
   - 触屏设备无 hover 概念，× 常显可点；键盘聚焦（focus-visible）也能唤出
   - 图片地址从本脚本自身地址推导（../images/），不依赖页面相对路径 */
(function () {
  var doc = document;
  if (!doc.body || !doc.body.classList.contains('qc-home') || doc.getElementById('qcFloatAi')) return;

  // 自定位资源基址：.../js/ai-widget.js -> .../
  var base = '';
  try {
    var sc = doc.currentScript;
    if (sc && sc.src) base = sc.src.replace(/js\/[^\/?]+(\?.*)?$/, '');
  } catch (e) {}
  var imgSrc = (base || './') + 'images/ai-counselor-home.png?v=home-only-4';

  var css = [
    '#qcFloatAi { position: fixed; left: 0; bottom: 0 !important; z-index: 900; display: block; width: clamp(190px, 20vw, 280px); max-width: 65vw; line-height: 0; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; overflow: visible !important; }',
    '#qcFloatAi .qc-float-ai-link { display: block; width: 100%; line-height: 0; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; overflow: visible !important; }',
    '#qcFloatAi img { display: block; width: 100%; height: auto; max-height: 45vh; max-height: 45svh; object-fit: contain; object-position: left bottom; margin: 0; vertical-align: bottom; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; }',
    '#qcFloatAi .qc-float-ai-close { position: absolute; top: 0; right: 0; z-index: 2; width: 28px; height: 28px; padding: 0; display: flex; align-items: center; justify-content: center; background: #fff; border: 1px solid #cbd5e1; border-radius: 50%; color: #526174; font-size: 20px; line-height: 1; cursor: pointer; opacity: 1; pointer-events: auto; }',
    '#qcFloatAi .qc-float-ai-close:hover { color: #008aff; border-color: #008aff; }',
    '#qcFloatAi :focus-visible { outline: 2px solid #008aff; outline-offset: 3px; }',
    '@media (hover: hover) and (pointer: fine) { #qcFloatAi:not(:hover):not(:focus-within) .qc-float-ai-close { opacity: 0; pointer-events: none; } }',
    '@media (max-width: 768px) { #qcFloatAi { width: clamp(150px, 42vw, 190px); max-width: 55vw; } #qcFloatAi .qc-float-ai-close { width: 32px; height: 32px; } }'
  ].join('\n');

  var style = doc.createElement('style');
  style.textContent = css;
  doc.head.appendChild(style);

  var box = doc.createElement('div');
  box.className = 'qc-float-ai';
  box.id = 'qcFloatAi';

  var btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'qc-float-ai-close';
  btn.setAttribute('aria-label', '关闭AI辅导员提示');
  btn.innerHTML = '&times;';

  var link = doc.createElement('a');
  link.className = 'qc-float-ai-link';
  link.href = 'https://www.aisdut.com/chat.html?t=1797502766.094';
  link.target = '_blank';
  link.rel = 'noopener';
  link.title = 'AI辅导员在线咨询';

  var img = doc.createElement('img');
  img.src = imgSrc;
  img.alt = 'AI辅导员在线咨询';

  link.appendChild(img);
  box.appendChild(btn);
  box.appendChild(link);
  doc.body.appendChild(box);

  btn.addEventListener('click', function () { box.style.display = 'none'; });
})();

