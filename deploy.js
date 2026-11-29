/* 发布版脚本：图片以 base64 文本形式存放，运行时组装 data URI */
(function () {
  'use strict';

  var cache = {};
  function loadAsset(path) {
    if (cache[path]) return Promise.resolve(cache[path]);
    var mime = path.indexOf('.png') > -1 ? 'image/png' : 'image/webp';
    return fetch(path).then(function (response) {
      if (!response.ok) throw new Error('asset load failed: ' + path);
      return response.text();
    }).then(function (text) {
      var uri = 'data:' + mime + ';base64,' + text.replace(/\s/g, '');
      cache[path] = uri;
      return uri;
    });
  }

  var imageNodes = document.querySelectorAll('[data-b64]');
  Array.prototype.forEach.call(imageNodes, function (node) {
    loadAsset(node.getAttribute('data-b64')).then(function (uri) {
      if (node.tagName === 'LINK') node.href = uri;
      else node.src = uri;
    }).catch(function () {});
  });

  // 顶部导航状态
  var header = document.querySelector('.site-header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 移动端导航
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');
  function closeNav() {
    nav.classList.remove('is-open');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', '打开导航菜单');
  }
  toggle.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  });
  nav.addEventListener('click', function (event) { if (event.target.closest('a')) closeNav(); });
  document.addEventListener('click', function (event) {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) closeNav();
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 760) closeNav(); });

  // 界面预览切换
  var assetsMap = JSON.parse(document.getElementById('preview-assets').textContent);
  var content = {
    grid: {
      title: '一屏装下所有应用',
      desc: '默认七列五行，图标与两侧留白按 2560×1440 真机截图实测还原。背景取当前壁纸做高斯模糊，叠一层轻薄玻璃与可调暗度遮罩。',
      points: ['系统 Launchpad 式左右滑动翻页', '图标 75%–125% 无级可调', '点空白或 Esc 立即收起'],
      image: assetsMap.hero,
      alt: 'LaunchBox 全屏网格界面'
    },
    search: {
      title: '打几个字母，应用自己跳出来',
      desc: '顶部搜索框实时过滤：中文名、英文名、单词首字母与 Bundle ID 都能命中。gc → Google Chrome，回车直接启动第一个结果。',
      points: ['中文 / 英文 / 首字母 / Bundle ID', '放大镜与文字共线对齐', '占位、预置词与超长文本同样居中'],
      image: assetsMap.search,
      alt: 'LaunchBox 搜索框实时过滤应用'
    },
    folder: {
      title: '应用多了，就分个组',
      desc: '把一个应用拖到另一个上停 0.5 秒即可合并成文件夹。浅色毛玻璃浮层，7×5 分页，支持圆点、滚轮和方向键翻页。',
      points: ['3×3 九宫格文件夹图标', '重命名、移出、空组自动展开', '浮层内拖出应用也走同一套落点换算'],
      image: assetsMap.folder,
      alt: 'LaunchBox 文件夹浮层'
    },
    edit: {
      title: '按住，就能整理',
      desc: '长按图标 0.5 秒或按住 ⌥ 进入编辑态：图标按黄金角错相轻微抖动，可卸载应用左上角出现小号叉号。系统应用与文件夹不显示叉号。',
      points: ['⌥ 松开立即恢复常态', '⌘ / Shift 多选批量操作', '叉号与右键菜单共用卸载资格判定'],
      image: assetsMap.edit,
      alt: 'LaunchBox 长按编辑态'
    }
  };
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.showcase-tab'));
  var title = document.getElementById('showcase-title');
  var desc = document.getElementById('showcase-desc');
  var points = document.getElementById('showcase-points');
  var image = document.getElementById('showcase-image');

  function activateTab(tab) {
    if (!tab || tab.classList.contains('is-active')) return;
    tabs.forEach(function (item) {
      var active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    var data = content[tab.getAttribute('data-tab')];
    if (!data) return;
    title.textContent = data.title;
    desc.textContent = data.desc;
    points.innerHTML = data.points.map(function (point) { return '<li>' + point + '</li>'; }).join('');
    image.classList.add('is-swapping');
    loadAsset(data.image).then(function (uri) {
      image.src = uri;
      image.alt = data.alt;
      image.classList.remove('is-swapping');
    }).catch(function () { image.classList.remove('is-swapping'); });
  }

  tabs.forEach(function (tab, index) {
    tab.tabIndex = tab.classList.contains('is-active') ? 0 : -1;
    tab.addEventListener('click', function () { activateTab(tab); });
    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
      if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (next) { event.preventDefault(); activateTab(next); next.focus(); }
    });
  });

  // 滚动渐入
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
    reveals.forEach(function (element) { observer.observe(element); });
  } else {
    reveals.forEach(function (element) { element.classList.add('is-visible'); });
  }
})();
