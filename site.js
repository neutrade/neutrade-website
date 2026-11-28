(function(){
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var head = document.querySelector('.nav'), mb = document.getElementById('menu-btn');
  if (mb) mb.addEventListener('click', function(){
    var open = head.classList.toggle('menu-open');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  var hero = document.getElementById('hero'), heroTop = document.getElementById('heroTop');
  var rows = [].slice.call(document.querySelectorAll('#lay .row'));
  var tour = document.getElementById('services');
  var stick = tour && tour.querySelector('.tour-stick');
  var stops = [].slice.call(document.querySelectorAll('#stops .stop'));
  var bar = document.getElementById('bar');
  var pxs = [].slice.call(document.querySelectorAll('[data-px]'));
  var cur = 0;
  if (!reduce && stick) root.classList.add('pin');

  function clamp(v){ return Math.min(1, Math.max(0, v)); }
  var ticking = false;
  function frame(){
    ticking = false;
    if (reduce) return;
    var vh = innerHeight, y = scrollY, small = innerWidth < 700;

    if (hero && heroTop && y < hero.offsetHeight + 200){
      heroTop.style.transform = 'translate3d(0,' + (-y*0.10).toFixed(1) + 'px,0)';
      if (rows.length === 2){
        if (small){
          var p = clamp(y / (hero.offsetHeight*0.8)), w = innerWidth;
          rows[0].style.transform = 'translate3d(' + (-p*w*0.9).toFixed(1) + 'px,0,0)';
          rows[1].style.transform = 'translate3d(' + (p*w*0.9).toFixed(1) + 'px,0,0)';
        } else {
          rows[0].style.transform = 'translate3d(0,' + (y*0.05).toFixed(1) + 'px,0)';
          rows[1].style.transform = 'translate3d(0,' + (y*0.22).toFixed(1) + 'px,0)';
        }
      }
    }

    if (stick && stops.length){
      var r = tour.getBoundingClientRect(), top = stick.getBoundingClientRect().top;
      var total = r.height - stick.offsetHeight;
      if (total > 0 && r.top < vh && r.bottom > 0){
        var tp = clamp((top - r.top) / total);
        var idx = Math.min(stops.length - 1, Math.floor(tp * stops.length));
        var local = tp * stops.length - idx;
        if (idx !== cur){ stops[cur].classList.remove('on'); stops[idx].classList.add('on'); cur = idx; }
        if (bar) bar.style.transform = 'scaleX(' + tp.toFixed(3) + ')';
        var k = (local - 0.5) * (small ? 0.5 : 1);
        var fig = stops[idx].querySelector('.fig');
        fig.querySelector('.num').style.transform = 'translate3d(0,' + (k*110).toFixed(1) + 'px,0)';
        [].forEach.call(fig.querySelectorAll('img'), function(im){
          im.style.transform = 'translate3d(0,' + (k*parseFloat(im.dataset.d)).toFixed(1) + 'px,0)';
        });
      }
    }

    pxs.forEach(function(el){
      var b = el.parentElement.getBoundingClientRect();
      if (b.bottom < -100 || b.top > vh + 100) return;
      var c = b.top + b.height/2 - vh/2;
      el.style.transform = 'translate3d(0,' + (c*parseFloat(el.dataset.px)).toFixed(1) + 'px,0)';
    });
  }
  function req(){ if(!ticking){ ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, {passive:true}); addEventListener('resize', req); frame();

  var fades = [].slice.call(document.querySelectorAll('.fade'));
  if ('IntersectionObserver' in window && !reduce){
    fades.forEach(function(el){ if (el.getBoundingClientRect().top > innerHeight) el.classList.add('pre'); });
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.remove('pre'); io.unobserve(e.target);} }); }, {rootMargin:'0px 0px -8% 0px'});
    fades.forEach(function(el){ io.observe(el); });
  }

  // Quote form: posts to Web3Forms, which forwards to Neutrade's inbox (address held there, not in this code)
  var f = document.getElementById('qf');
  if (f){
    var msg = document.getElementById('q-msg'), btn = f.querySelector('button[type=submit]');
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var missing = [].filter.call(f.querySelectorAll('[required]'), function(i){ return !i.value.trim(); });
      if (missing.length){ msg.className = 'err'; msg.textContent = 'Please fill in your name, company, email and what you need.'; missing[0].focus(); return; }
      var key = f.getAttribute('data-key');
      if (!key){ msg.className = 'err'; msg.textContent = 'Sorry, online enquiries are being set up and this form cannot send yet. Please try again shortly.'; return; }
      var data = new FormData(f);
      data.append('access_key', key);
      data.append('subject', 'New quote request from neutrade website');
      data.append('from_name', 'Neutrade website');
      btn.disabled = true; msg.className = ''; msg.textContent = 'Sending…';
      fetch('https://api.web3forms.com/submit', {method:'POST', body:data, headers:{Accept:'application/json'}})
        .then(function(r){ return r.json(); })
        .then(function(j){
          if (j.success){ f.innerHTML = '<div class="thanks"><h3>Thank you.</h3><p>We\'ll reply within one working day.</p></div>'; }
          else { throw new Error(j.message || 'failed'); }
        })
        .catch(function(){ btn.disabled = false; msg.className = 'err'; msg.textContent = 'Sorry, that didn\'t send. Please try again in a moment.'; });
    });
  }
})();
