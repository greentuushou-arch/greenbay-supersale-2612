/* グリーンベイ 12月スーパーSALE 共通データと動き (advent.html / market.html) */
(function(){
  "use strict";

  /* ===== ここを差し替え ===== */
  var ENTRY_URL = "";   // エントリーページのURL
  var CG = "https://coupon.rakuten.co.jp/getCoupon?getkey=";
  var T = function(s){ return new Date(s + ":00+09:00").getTime(); };
  var SALE_START = T("2026-12-04T20:00"), SALE_END = T("2026-12-11T01:59") + 59000;
  var ITEMS = {
    pm08:{name:"マヌカハニー", umf:"UMF8+"},
    gb10:{name:"プレミアムマヌカハニー", umf:"UMF10+"},
    gb15:{name:"プレミアムマヌカハニー", umf:"UMF15+"},
    gb20:{name:"プレミアムマヌカハニー", umf:"UMF20+"},
    gb05:{name:"プレミアムマヌカハニー", umf:"UMF5+"}
  };
  // 日替わりクーポン【仮】 key=getkey(空なら準備中)
  var DAYS = [
    {d:"12/4", wk:"金", from:"2026-12-04T20:00", to:"2026-12-04T23:59", ttl:"スタート記念", cp:[{id:"gb10", off:1500, cond:"1個から使えます", key:""},{id:"gb20", off:3000, cond:"1個から使えます", key:""}]},
    {d:"12/5", wk:"土", from:"2026-12-05T00:00", to:"2026-12-05T23:59", ttl:"5のつく日", cp:[{id:"gb15", off:2000, cond:"1個から使えます", key:""},{id:"pm08", off:1000, cond:"1個から使えます", key:""}]},
    {d:"12/6", wk:"日", from:"2026-12-06T00:00", to:"2026-12-06T23:59", ttl:"週末クーポン", cp:[{id:"gb10", off:1200, cond:"1個から使えます", key:""}]},
    {d:"12/7", wk:"月", from:"2026-12-07T00:00", to:"2026-12-07T23:59", ttl:"UMF15+の日", cp:[{id:"gb15", off:1800, cond:"1個から使えます", key:""}]},
    {d:"12/8", wk:"火", from:"2026-12-08T00:00", to:"2026-12-08T23:59", ttl:"UMF20+の日", cp:[{id:"gb20", off:2800, cond:"1個から使えます", key:""}]},
    {d:"12/9", wk:"水", from:"2026-12-09T00:00", to:"2026-12-09T23:59", ttl:"UMF8+の日", cp:[{id:"pm08", off:900, cond:"1個から使えます", key:""}]},
    {d:"12/10", wk:"木", from:"2026-12-10T00:00", to:"2026-12-10T23:59", ttl:"ラストスパート", cp:[{id:"gb10", off:1500, cond:"1個から使えます", key:""},{id:"gb15", off:2000, cond:"1個から使えます", key:""}]},
    {d:"12/11", wk:"金", from:"2026-12-11T00:00", to:"2026-12-11T01:59", ttl:"最後の2時間", cp:[{id:"gb20", off:3000, cond:"1個から使えます", key:""}]}
  ];
  var MENU = [
    {href:"#entry", name:"エントリーでポイント<em>10</em>倍"},
    {href:"#candy", name:"<em>3</em>点購入でキャンディー"},
    {href:"#daily", name:"日替わりクーポン"},
    {href:"#fuku",  name:"食べ比べ福袋・OUTLET"},
    {href:"#teiki", name:"定期購入キャンペーン"}
  ];
  /* ========================== */

  // 確認用: ?now=2026-12-06T10:00
  var q = location.search.match(/now=([\dT:-]+)/);
  var offset = q ? T(q[1]) - Date.now() : 0;
  var now = function(){ return Date.now() + offset; };
  var $ = function(s){ return document.querySelector(s); };
  var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var yen = function(n){ return n.toLocaleString("ja-JP"); };
  var pad = function(n){ return (n < 10 ? "0" : "") + n; };
  var offYen = function(n){ return '<b>' + yen(n) + '</b><span class="off__u"><i class="y">円</i><i class="o">OFF</i></span>'; };
  var hm = function(s){ return s.slice(11).replace(/^0/, ""); };
  DAYS.forEach(function(d){ d.s = T(d.from); d.e = T(d.to) + 59000; });

  function st(d){ var t = now(); return t < d.s ? "soon" : (t > d.e ? "end" : "live"); }
  function autoDay(){ var t = now(); for (var i = 0; i < DAYS.length; i++) if (t <= DAYS[i].e) return i; return DAYS.length - 1; }

  function saleCd(){
    var t = now(), target, lbl;
    if (t < SALE_START) { target = SALE_START; lbl = "開始まで"; }
    else if (t <= SALE_END) { target = SALE_END; lbl = "終了まで"; }
    else return "スーパーSALEは終了しました";
    var r = Math.max(0, Math.floor((target - t) / 1000));
    var d = Math.floor(r / 86400), h = Math.floor(r % 86400 / 3600), m = Math.floor(r % 3600 / 60), s = r % 60;
    return lbl + ' ' + (d ? '<b>' + d + '</b>日' : '') + '<b>' + pad(h) + '</b>時間<b>' + pad(m) + '</b>分<b>' + pad(s) + '</b>秒';
  }
  function dayCd(d){
    var r = Math.max(0, Math.floor((d.e - now()) / 1000));
    return pad(Math.floor(r / 3600)) + ':' + pad(Math.floor(r % 3600 / 60)) + ':' + pad(r % 60);
  }
  function lampText(){ var t = now(); return t < SALE_START ? "まもなく開始" : (t <= SALE_END ? "開催中" : "終了しました"); }

  // 1枚のクーポン(ボタンの状態つき)
  function couponBtn(d, c, cls){
    var s = st(d);
    if (s === "end") return '<a class="btn dis">終了しました</a>';
    if (s === "soon") return '<a class="btn dis">' + d.d + '(' + d.wk + ') ' + hm(d.from) + 'から獲得できます</a>';
    return c.key ? '<a class="btn ' + (cls || "") + '" href="' + CG + c.key + '&rt=">クーポンを獲得する</a>' : '<a class="btn dis">クーポン準備中</a>';
  }

  function initEntry(){
    $$("[data-entry]").forEach(function(a){
      if (ENTRY_URL) a.href = ENTRY_URL;
      else a.addEventListener("click", function(e){ e.preventDefault(); a.textContent = "エントリーURL準備中"; });
    });
  }

  // パタパタ掲示板
  var POOL = "マヌカハニーグリーンベイスーパーSALEクーポンポイント福袋定期キャンディー12345";
  function rnd(len){ var s = ""; for (var i = 0; i < len; i++) s += POOL.charAt(Math.floor(Math.random() * POOL.length)); return s; }
  function plainLen(h){ return h.replace(/<[^>]+>/g, "").length; }
  function spin(el, finalHTML, steps, ms, len){
    return new Promise(function(res){
      var n = 0;
      (function step(){
        el.classList.remove("is-flip"); void el.offsetWidth; el.classList.add("is-flip");
        if (n >= steps) { el.innerHTML = finalHTML; res(); return; }
        el.textContent = len ? rnd(len) : String(Math.floor(Math.random() * 9) + 1);
        n++; setTimeout(step, ms);
      })();
    });
  }
  function initBoard(){
    var box = $("[data-rows]");
    if (!box) return;
    box.innerHTML = MENU.map(function(m, i){
      return '<li><a href="' + m.href + '"><span class="flap flap--no">' + (i + 1) + '</span><span class="flap flap--name">' + m.name + '</span><span class="flap flap--go" aria-hidden="true"></span></a></li>';
    }).join("");
    function play(){
      $$("[data-rows] a").forEach(function(a, i){
        setTimeout(function(){
          Promise.all([spin(a.querySelector(".flap--no"), String(i + 1), 6, 60), spin(a.querySelector(".flap--name"), MENU[i].name, 9 + i * 2, 60, plainLen(MENU[i].name))]).then(function(){
            a.classList.remove("is-set"); void a.offsetWidth; a.classList.add("is-set");
          });
        }, i * 160);
      });
    }
    function idle(){
      var rows = $$("[data-rows] a"), i = Math.floor(Math.random() * rows.length);
      spin(rows[i].querySelector(".flap--name"), MENU[i].name, 5, 60, plainLen(MENU[i].name));
    }
    if (!("IntersectionObserver" in window)) return;
    var played = false;
    new IntersectionObserver(function(es){
      if (es[0].isIntersecting && !played) { played = true; play(); setInterval(idle, 5200); }
    }, {threshold:.3}).observe(box);
  }

  function initReveal(){
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, {threshold:.15}) : null;
    var all = /[?&]shot/.test(location.search); // 確認用: ?shot で最初から全部表示
    $$(".rv").forEach(function(el){ io && !all ? io.observe(el) : el.classList.add("in"); });
  }

  // 一定量スクロールしたら追従ボタンを出す
  function initFab(sel, after){
    var fab = $(sel), ref = $(after);
    if (!fab || !ref) return;
    window.addEventListener("scroll", function(){ fab.classList.toggle("show", window.scrollY > ref.offsetTop + 300); }, {passive:true});
  }

  window.SS = {DAYS:DAYS, ITEMS:ITEMS, MENU:MENU, now:now, $:$, $$:$$, yen:yen, pad:pad, offYen:offYen, hm:hm,
    st:st, autoDay:autoDay, saleCd:saleCd, dayCd:dayCd, lampText:lampText, couponBtn:couponBtn,
    initEntry:initEntry, initBoard:initBoard, initReveal:initReveal, initFab:initFab};
})();
