/* 화면 테마(2026-11-29): <head> 에서 가장 먼저 html[data-theme] 를 붙여 깜빡임 없이 적용. 저장 키 localStorage 'fst-theme' = light|dark|glass|system, 기본 dark(B 다크 프로) */
(function () {
  var KEY = 'fst-theme', d = document.documentElement, OK = ['light', 'dark', 'glass', 'system'];
  var BAR = { light: '#F2F2F7', dark: '#000000', glass: '#1A0F1F' };
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function pref() { var v = 'dark'; try { v = localStorage.getItem(KEY) || 'dark'; } catch (e) {} return OK.indexOf(v) < 0 ? 'dark' : v; }
  function resolve(v) { return v === 'system' ? (mq && mq.matches ? 'dark' : 'light') : v; }
  function bar(t) { var m = document.querySelectorAll('meta[name="theme-color"]'); if (!m.length && document.head) { var n = document.createElement('meta'); n.name = 'theme-color'; document.head.appendChild(n); m = [n]; } for (var i = 0; i < m.length; i++) m[i].setAttribute('content', BAR[t]); }
  function apply(v) { var t = resolve(v); d.setAttribute('data-theme', t); d.setAttribute('data-theme-pref', v); bar(t); return t; }
  apply(pref());
  document.addEventListener('DOMContentLoaded', function () { bar(resolve(pref())); });
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (pref() === 'system') apply('system'); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(pref()); });
  var NAMES = [['light', '라이트', '흰 카드', 'l'], ['dark', '다크 프로', '기본', 'd'], ['glass', '글래스', '유리 질감', 'g'], ['system', '기기 설정', '따르기', 's']];
  window.FSTTheme = {
    get: pref,
    set: function (v) { if (OK.indexOf(v) < 0) return; try { localStorage.setItem(KEY, v); } catch (e) {} apply(v); document.dispatchEvent(new CustomEvent('fst-theme', { detail: v })); },
    // el 안에 '화면 테마' 고르기 단추 4개를 그림
    picker: function (el) {
      if (!el) return;
      var cur = pref();
      el.className = 'theme-pick'; el.setAttribute('role', 'radiogroup'); el.setAttribute('aria-label', '화면 테마');
      el.innerHTML = NAMES.map(function (n) { return '<button type="button" role="radio" data-theme-v="' + n[0] + '" aria-checked="' + (cur === n[0]) + '"><span class="sw ' + n[3] + '" aria-hidden="true"></span>' + n[1] + '<small>' + n[2] + '</small></button>'; }).join('');
      el.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-theme-v]'); if (!b) return;
        window.FSTTheme.set(b.getAttribute('data-theme-v'));
        [].forEach.call(el.querySelectorAll('[data-theme-v]'), function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
        if (window.KIT && KIT.toast) KIT.toast('화면 테마: ' + b.textContent.replace(/(흰 카드|기본|유리 질감|따르기)$/, ''));
      });
    }
  };
})();
/* 사용 집계: data.json 의 goatcounter 코드가 있으면 GoatCounter 스크립트를 불러오고, data-gc 가 붙은 버튼 클릭을 이벤트로 보낸다. */
(function () {
  var me = document.currentScript;
  var base = me.src.replace(/gc\.js(\?.*)?$/, '');
  var FST = window.FST = { base: base, data: null };
  function load(code) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://' + code + '.goatcounter.com/count');
    document.head.appendChild(s);
  }
  FST.event = function (name) {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: name, title: name, event: true });
    }
  };
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-gc]') : null;
    if (t) FST.event(t.getAttribute('data-gc'));
  });
  fetch(base + 'data.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      FST.data = d;
      if (d.goatcounter) load(d.goatcounter);
      document.dispatchEvent(new CustomEvent('fst-data', { detail: d }));
    })
    .catch(function () { document.dispatchEvent(new CustomEvent('fst-data', { detail: null })); });
})();
