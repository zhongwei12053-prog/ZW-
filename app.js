/* Moenly.Design — interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- chromatic light streaks ---------- */
  var canvas = document.getElementById('fx');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    var parts = [];
    var PALETTE = ['#1677ff', '#ff3d6e', '#8b5cff', '#22d3ee', '#ffb547', '#ffffff'];

    function makePart() {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        len: 6 + Math.random() * 22,
        a: .15 + Math.random() * .38,
        vx: .04 + Math.random() * .16,
        vy: -.02 - Math.random() * .07,
        color: PALETTE[(Math.random() * PALETTE.length) | 0],
        skew: -.5 + Math.random() * .25
      };
    }
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.floor(W * DPR);
      canvas.height = Math.floor(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var count = Math.min(62, Math.max(22, Math.round(W * H / 27000)));
      parts = [];
      for (var i = 0; i < count; i++) parts.push(makePart());
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x > W + 40) { p.x = -40; p.y = Math.random() * H; }
        if (p.y < -40) { p.y = H + 40; p.x = Math.random() * W; }
        var ex = p.x + p.len, ey = p.y + p.len * p.skew;
        ctx.globalAlpha = p.a;
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = p.color;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ex, ey); ctx.stroke();
        /* chromatic offset */
        ctx.globalAlpha = p.a * .5;
        ctx.lineWidth = .8;
        ctx.strokeStyle = p.color === '#ff3d6e' ? '#1677ff' : '#ff3d6e';
        ctx.beginPath(); ctx.moveTo(p.x - 2, p.y + 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (!reduceMotion) requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener('resize', resize);
    draw();
  }

  /* ---------- custom cursor ---------- */
  var cursor = document.getElementById('cursor');
  if (cursor && window.matchMedia('(pointer: fine)').matches) {
    var cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; });
    (function follow() {
      cx += (tx - cx) * .2; cy += (ty - cy) * .2;
      cursor.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
      requestAnimationFrame(follow);
    })();
    document.addEventListener('pointerover', function (e) {
      if (e.target.closest('a, button, .tag, .hcard, .work-card')) cursor.classList.add('hot');
    });
    document.addEventListener('pointerout', function (e) {
      if (e.target.closest('a, button, .tag, .hcard, .work-card')) cursor.classList.remove('hot');
    });
  }

  /* ---------- eyes follow the pointer ---------- */
  var eyes = Array.prototype.slice.call(document.querySelectorAll('.eye'));
  if (eyes.length) {
    window.addEventListener('pointermove', function (e) {
      eyes.forEach(function (eye) {
        var r = eye.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        var d = Math.hypot(dx, dy) || 1;
        var m = Math.min(11, d / 9);
        var pupil = eye.querySelector('.pupil');
        if (pupil) {
          pupil.style.setProperty('--px', (dx / d * m).toFixed(1) + 'px');
          pupil.style.setProperty('--py', (dy / d * m).toFixed(1) + 'px');
        }
      });
    });
  }

  /* ---------- hero flash card parallax ---------- */
  var stage = document.querySelector('.card-stage');
  var flash = document.querySelector('.flash');
  if (stage && flash && !reduceMotion) {
    var bg = flash.querySelector('.layer-bg');
    var subject = flash.querySelector('.layer-subject');
    window.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var nx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1));
      var ny = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
      flash.style.transform = 'rotateY(' + (nx * 11).toFixed(2) + 'deg) rotateX(' + (-ny * 11).toFixed(2) + 'deg)';
      flash.style.setProperty('--gx', (50 + nx * 55).toFixed(1) + '%');
      flash.style.setProperty('--gy', (50 + ny * 55).toFixed(1) + '%');
      if (bg) bg.style.transform = 'scale(1.06) translate(' + (-nx * 9).toFixed(1) + 'px,' + (-ny * 9).toFixed(1) + 'px)';
      if (subject) subject.style.transform = 'scale(1.02) translate(' + (nx * 12).toFixed(1) + 'px,' + (ny * 12).toFixed(1) + 'px)';
    });
  }

  /* ---------- nav state / back to top ---------- */
  var nav = document.querySelector('.nav');
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    if (toTop) toTop.classList.toggle('show', y > 900);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- split title + reveal on scroll ---------- */
  var split = document.querySelector('[data-split]');
  if (split) {
    var text = split.textContent;
    split.innerHTML = Array.prototype.map.call(text, function (c, i) {
      return '<span class="ch" style="transition-delay:' + (i * 24) + 'ms">' +
        (c === ' ' ? '&nbsp;' : c) + '</span>';
    }).join('');
  }
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- draggable capability tags ---------- */
  document.querySelectorAll('.tag').forEach(function (tag) {
    var dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    tag.addEventListener('pointerdown', function (e) {
      dragging = true; sx = e.clientX; sy = e.clientY;
      tag.setPointerCapture(e.pointerId);
    });
    tag.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      tag.style.transform = 'translate(' + (ox + e.clientX - sx) + 'px,' + (oy + e.clientY - sy) + 'px)';
    });
    tag.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      ox += e.clientX - sx; oy += e.clientY - sy;
    });
    tag.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  /* ---------- horizontal reel drag ---------- */
  var hs = document.querySelector('.hscroll');
  if (hs) {
    var down = false, startX = 0, startScroll = 0;
    hs.addEventListener('pointerdown', function (e) {
      down = true; startX = e.clientX; startScroll = hs.scrollLeft;
      hs.dataset.dragged = '0';
      hs.classList.add('dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (Math.abs(e.clientX - startX) > 6) hs.dataset.dragged = '1';
      hs.scrollLeft = startScroll - (e.clientX - startX);
    });
    window.addEventListener('pointerup', function () { down = false; hs.classList.remove('dragging'); });
    hs.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  /* ---------- project lightbox ---------- */
  var modal = document.getElementById('workModal');
  var lbImg = document.getElementById('lbImg');
  var lbVideo = document.getElementById('lbVideo');
  var lbTitle = document.getElementById('lbTitle');
  var lbCat = document.getElementById('lbCat');
  var lbFoot = document.getElementById('lbFoot');
  var lbBox = modal ? modal.querySelector('.lightbox') : null;
  var reel = document.querySelector('.hscroll');

  function stopVideo() {
    if (!lbVideo) return;
    try { lbVideo.pause(); } catch (err) {}
    lbVideo.removeAttribute('src');
    lbVideo.load();
  }

  function closeWork() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (lbImg) lbImg.removeAttribute('src');
    stopVideo();
    if (lbBox) lbBox.classList.remove('video-mode');
    if (lbFoot) lbFoot.textContent = '点击空白区域或按 Esc 关闭 · 长图可滚动查看';
  }

  document.querySelectorAll('[data-full]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      if (!modal) return;
      if (reel && el.closest('.hscroll') && reel.dataset.dragged === '1') return;
      stopVideo();
      if (lbBox) lbBox.classList.remove('video-mode');
      if (lbFoot) lbFoot.textContent = '点击空白区域或按 Esc 关闭 · 长图可滚动查看';
      if (lbImg) lbImg.src = el.getAttribute('data-full');
      if (lbTitle) lbTitle.textContent = el.getAttribute('data-title') || '';
      if (lbCat) lbCat.textContent = el.getAttribute('data-cat') || '';
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  document.querySelectorAll('[data-video]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      if (!modal || !lbVideo) return;
      if (lbImg) lbImg.removeAttribute('src');
      if (lbBox) lbBox.classList.add('video-mode');
      if (lbFoot) lbFoot.textContent = '点击空白区域或按 Esc 关闭 · 可拖动进度条或全屏观看';
      if (lbTitle) lbTitle.textContent = el.getAttribute('data-title') || '';
      if (lbCat) lbCat.textContent = el.getAttribute('data-cat') || '';
      var poster = el.querySelector('img');
      if (poster) lbVideo.poster = poster.getAttribute('src');
      lbVideo.src = el.getAttribute('data-video');
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      var p = lbVideo.play();
      if (p && p.catch) p.catch(function () {});
    });
  });

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('.lb-close')) closeWork();
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeWork();
    });
  }

  /* ---------- category fold / sliding selector ---------- */
  var catRail = document.getElementById('catRail');
  var catGroupsBox = document.getElementById('catGroups');
  var foldAll = document.getElementById('foldAll');

  if (catRail && catGroupsBox) {
    var chips = Array.prototype.slice.call(catRail.querySelectorAll('.cat-chip'));
    var groups = Array.prototype.slice.call(catGroupsBox.querySelectorAll('.cat-group'));

    function setOpen(g, open) {
      g.classList.toggle('open', open);
      var head = g.querySelector('.cat-group-head');
      if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function syncUI() {
      var openList = groups.filter(function (g) { return g.classList.contains('open'); });
      var active = openList.length === groups.length ? 'all'
        : (openList.length === 1 ? openList[0].getAttribute('data-group') : '');
      chips.forEach(function (c) {
        var on = c.getAttribute('data-group') === active;
        c.classList.toggle('active', on);
        c.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (foldAll) {
        var all = openList.length === groups.length;
        foldAll.classList.toggle('all-open', all);
        foldAll.setAttribute('aria-expanded', all ? 'true' : 'false');
        var lbl = foldAll.querySelector('.fold-all-label');
        if (lbl) lbl.textContent = all ? '收起全部' : '展开全部';
      }
    }

    function revealChip(chip) {
      if (!chip) return;
      var cw = catRail.clientWidth, pad = 28;
      var left = chip.offsetLeft, right = left + chip.offsetWidth;
      var sl = catRail.scrollLeft;
      var target = sl;
      if (right > sl + cw - pad) target = right - cw + pad;
      else if (left < sl + pad) target = left - pad;
      var max = Math.max(0, catRail.scrollWidth - cw);
      target = Math.max(0, Math.min(max, target));
      try { catRail.scrollTo({ left: target, behavior: reduceMotion ? 'auto' : 'smooth' }); }
      catch (err) { catRail.scrollLeft = target; }
    }

    function scrollToGroup(g) {
      if (!g) return;
      var y = g.getBoundingClientRect().top + (window.scrollY || document.documentElement.scrollTop) - 118;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    function showGroup(name, doScroll) {
      groups.forEach(function (g) {
        setOpen(g, name === 'all' || g.getAttribute('data-group') === name);
      });
      syncUI();
      if (doScroll) {
        var target = name === 'all' ? groups[0] : groups.filter(function (g) {
          return g.getAttribute('data-group') === name;
        })[0];
        scrollToGroup(target);
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        if (catRail.dataset.dragged === '1') return;
        revealChip(chip);
        showGroup(chip.getAttribute('data-group'), true);
      });
    });

    groups.forEach(function (g) {
      var head = g.querySelector('.cat-group-head');
      if (head) head.addEventListener('click', function () {
        setOpen(g, !g.classList.contains('open'));
        syncUI();
      });
    });

    if (foldAll) {
      foldAll.addEventListener('click', function () {
        var allOpen = groups.every(function (g) { return g.classList.contains('open'); });
        groups.forEach(function (g) { setOpen(g, !allOpen); });
        syncUI();
      });
    }

    var railNext = document.getElementById('railNext');
    if (railNext) {
      railNext.addEventListener('click', function () {
        var max = catRail.scrollWidth - catRail.clientWidth;
        var left = catRail.scrollLeft + 320 >= max ? max : catRail.scrollLeft + 320;
        try { catRail.scrollTo({ left: left, behavior: reduceMotion ? 'auto' : 'smooth' }); }
        catch (err) { catRail.scrollLeft = left; }
      });
    }

    /* drag to slide with mouse / pen; touch keeps native scrolling */
    var railDown = false, railStartX = 0, railStartScroll = 0;
    catRail.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return;
      railDown = true;
      railStartX = e.clientX;
      railStartScroll = catRail.scrollLeft;
      catRail.dataset.dragged = '0';
      catRail.classList.add('dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!railDown) return;
      var d = e.clientX - railStartX;
      if (Math.abs(d) > 6) catRail.dataset.dragged = '1';
      catRail.scrollLeft = railStartScroll - d;
    });
    function endRailDrag() {
      if (!railDown) return;
      railDown = false;
      catRail.classList.remove('dragging');
      window.setTimeout(function () { catRail.dataset.dragged = '0'; }, 90);
    }
    window.addEventListener('pointerup', endRailDrag);
    window.addEventListener('pointercancel', endRailDrag);

    /* keyboard left / right selects a category */
    catRail.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var idx = chips.indexOf(document.activeElement);
      if (idx < 0) idx = 0;
      var next = Math.max(0, Math.min(chips.length - 1, idx + (e.key === 'ArrowRight' ? 1 : -1)));
      chips[next].focus();
      revealChip(chips[next]);
      showGroup(chips[next].getAttribute('data-group'), false);
      e.preventDefault();
    });

    /* let keyboard users open a project preview too */
    document.querySelectorAll('.mini-card').forEach(function (card) {
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
      });
    });

    syncUI();
  }
})();
