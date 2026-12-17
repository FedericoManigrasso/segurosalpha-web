/* =========================================================
   hero-ondas.js — Fondo animado "Ondas" para el hero del index
   Alpha Group · segurosalpha.com.ar
   - Sin librerías, ~3 KB. No requiere cambios en site.css.
   - Arranca después de que carga la página (no afecta la carga ni el SEO).
   - ~30 fps, se pausa cuando el hero sale de pantalla, durante el scroll o si la pestaña no está visible.
   - Respeta "reducir movimiento": queda una imagen quieta.
   ========================================================= */
(function(){
  'use strict';

  var hero = document.querySelector('.hero');
  if(!hero) return;
  var canvasTest = document.createElement('canvas');
  if(!canvasTest.getContext || !canvasTest.getContext('2d')) return;

  /* ---------- Estilos (inyectados, para no tocar site.css) ---------- */
  var css =
    '.hero-fx{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;}' +
    '.hero-fx canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .9s ease;}' +
    '.hero-fx canvas.is-on{opacity:1;}' +
    '.hero-fx::after{content:"";position:absolute;left:0;right:0;bottom:0;height:90px;' +
      'background:linear-gradient(to bottom,rgba(243,247,250,0),#F3F7FA);}' +
    '@media (prefers-reduced-motion: reduce){.hero-fx canvas{transition:none;}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  if(window.getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
  hero.style.isolation = 'isolate';

  var layer = document.createElement('div');
  layer.className = 'hero-fx';
  layer.setAttribute('aria-hidden', 'true');
  var canvas = document.createElement('canvas');
  layer.appendChild(canvas);
  hero.insertBefore(layer, hero.firstChild);

  var ctx = canvas.getContext('2d');

  /* ---------- Colores de la marca ---------- */
  var SKY = '126,182,246', CYAN = '46,155,214', CORAL = '255,107,74';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var w = 0, h = 0, small = false, raf = 0, last = 0, onScreen = true, t0 = 0;
  var strokes = [], scrolling = false, scrollTimer = 0;

  function rgba(c, a){ return 'rgba(' + c + ',' + a.toFixed(3) + ')'; }

  function build(){
    var r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    if(!w || !h) return;
    small = w < 700;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* Desvanecido hacia la izquierda en escritorio: se pinta en el propio canvas
       (antes era un mask-image de CSS, que obligaba a recomponer cada cuadro) */
    strokes = [];
    var L = lines(), fade = small ? .8 : 1, accent = Math.round(L * .7);
    for(var j = 0; j < L; j++){
      var f = j / (L - 1), isAccent = (j === accent);
      var c = isAccent ? CORAL : (f < .5 ? SKY : CYAN);
      var a = (isAccent ? .45 : .22 + .28 * Math.sin(f * Math.PI)) * fade;
      if(small){ strokes.push(rgba(c, a)); continue; }
      var g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, rgba(c, a * .35));
      g.addColorStop(.35, rgba(c, a * .6));
      g.addColorStop(.6, rgba(c, a));
      strokes.push(g);
    }
  }
  function lines(){ return small ? 11 : 18; }

  function draw(t){
    if(!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    var L = lines();                       // cantidad de líneas
    var step = small ? 10 : 8;             // resolución horizontal
    var A = h * (small ? .08 : .11);       // amplitud
    var gap = small ? 7 : 9;               // separación entre líneas
    var base = h * (small ? .62 : .56);    // altura del haz
    ctx.lineWidth = 1;

    for(var j = 0; j < L; j++){
      ctx.strokeStyle = strokes[j];
      ctx.beginPath();
      for(var x = -step; x <= w + step; x += step){
        var u = x / w;
        var y = base + (j - L / 2) * gap
              - (u - .5) * h * .32
              + A * Math.sin(u * 5.2 + t * .32 + j * .11)
              + A * .55 * Math.sin(u * 9.1 - t * .21 + j * .19);
        if(x === -step) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function loop(now){
    raf = requestAnimationFrame(loop);
    if(now - last < 33) return;            // ~30 fps
    last = now;
    draw((now - t0) / 1000);
  }
  function start(){
    if(!raf && !reduce && onScreen && !scrolling && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function stop(){
    if(raf){ cancelAnimationFrame(raf); raf = 0; }
  }

  function init(){
    t0 = (window.performance && performance.now()) || Date.now();
    build();
    draw(3);
    requestAnimationFrame(function(){ canvas.classList.add('is-on'); });

    if('IntersectionObserver' in window){
      new IntersectionObserver(function(entries){
        onScreen = entries[0].isIntersecting;
        if(onScreen) start(); else stop();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', function(){
      if(document.hidden) stop(); else start();
    });

    /* Mientras la persona hace scroll, las ondas se quedan quietas:
       así el navegador dedica todo a mover la página */
    window.addEventListener('scroll', function(){
      if(!scrolling){ scrolling = true; stop(); }
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function(){ scrolling = false; start(); }, 180);
    }, {passive: true});

    var rt;
    function onResize(){
      clearTimeout(rt);
      rt = setTimeout(function(){ build(); draw((performance.now() - t0) / 1000); }, 150);
    }
    if('ResizeObserver' in window) new ResizeObserver(onResize).observe(hero);
    else window.addEventListener('resize', onResize);

    start();
  }

  /* Arranca recién cuando la página terminó de cargar */
  function whenIdle(){
    if('requestIdleCallback' in window) requestIdleCallback(init, {timeout: 1500});
    else setTimeout(init, 200);
  }
  if(document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle);
})();
