;(() => {
  const $ = (s, root = document) => root.querySelector(s),
    all = (s, root = document) => [...root.querySelectorAll(s)]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = !reduced && matchMedia('(hover:hover) and (pointer:fine)').matches
  const home = $('.hero')
  function enter(el, from = 'inset(0 100% 0 0)') {
    el.getAnimations().forEach((a) => a.cancel())
    if (!reduced)
      el.animate([{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], {
        duration: 720,
        easing: 'cubic-bezier(.2,.7,.1,1)',
      })
  }
  function words(el) {
    const t = el.textContent.trim()
    el.setAttribute('aria-label', t)
    el.innerHTML = t
      .split(' ')
      .map((w) => '<span aria-hidden="true"><em>' + w + '</em></span>')
      .join(' ')
  }
  {
    const photo = $('.stage')
    const slides = [
      [
        Array.from($('h1').querySelectorAll('em'), (el) => el.textContent)
          .join(' ')
          .replace(/\.$/, ''),
        $('.caption p').textContent,
        $('.caption a').textContent.trim(),
        $('.caption a').getAttribute('href'),
      ],
      [
        'Mobile installments',
        'Compare upfront costs, monthly payments and the full amount for your next phone.',
        'Explore installments',
        '/businesses#line1',
      ],
      [
        'Wholesale distribution',
        'Plan your next shipment around the models, quantities and dates your store needs.',
        'Explore wholesale',
        '/businesses#line2',
      ],
    ]
    let index = 0
    const originals = [photo, $('[data-photo="10"]'), $('[data-photo="12"]')].map((x) => x.cloneNode())
    function slide(n) {
      const [title, body, label, url] = slides[n]
      $('h1').textContent = title + '.'
      words($('h1'))
      $('.caption p').textContent = body
      $('.caption a').href = url
      $('.caption a').firstChild.textContent = label
      const src = originals[n]
      photo.srcset = src.srcset
      photo.src = src.src
      photo.alt = src.alt
      photo.width = src.getAttribute('width')
      photo.height = src.getAttribute('height')
      $('.lens').classList.toggle('alt', n !== 0)
      $('.controls b').textContent = '0' + (n + 1)
      $('.controls i').style.setProperty('--step', n)
      enter($('.depth'), 'inset(49% 0 49% 0)')
    }
    all('.controls button').forEach(
      (b, i) => (b.onclick = () => slide((index = (index + (i ? 1 : 2)) % 3))),
    )
  }
  all('.switch').forEach((s) => {
    const buttons = all('button', s),
      panels = all('.panel', s)
    function select(i, reverse) {
      if (!panels[i].hidden) return
      panels.forEach((p, j) => {
        p.hidden = i !== j
        buttons[j].setAttribute('aria-pressed', i === j)
      })
      refreshLayout()
      $('article', panels[i])
        .getAnimations()
        .forEach((a) => a.cancel())
      enter($('img', panels[i]), reverse ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)')
      if (!reduced)
        $('article', panels[i]).animate(
          [
            { opacity: 0, transform: 'translateX(30px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 500 },
        )
    }
    buttons.forEach((b, i) => {
      b.onclick = () => select(i)
      if (fine && s.matches('.ice'))
        b.onpointerenter = (e) =>
          select(i, e.clientY < b.getBoundingClientRect().top + b.offsetHeight / 2)
    })
  })
  all('details').forEach((d) => {
    if (reduced) return
    const summary = $('summary', d)
    summary.onclick = (e) => {
      e.preventDefault()
      if (d.getAnimations().length) return
      const start = d.offsetHeight,
        was = d.open
      d.open = true
      const anim = d.animate(
        { height: [start + 'px', (was ? summary.offsetHeight : d.offsetHeight) + 'px'] },
        { duration: 360, easing: 'ease-out' },
      )
      anim.onfinish = () => {
        d.open = !was
        refreshLayout()
      }
    }
  })
  const observer = new IntersectionObserver((entries) =>
    entries.forEach(({ target: x, isIntersecting }) => {
      if (!isIntersecting) return
      observer.unobserve(x)
      const start = performance.now()
      function tick(t) {
        let k = reduced ? 1 : Math.min(1, Math.max(0, (t - start) / 1400))
        x.textContent = Math.round(x.dataset.count * (1 - (1 - k) ** 3)).toLocaleString('en-US')
        if (k < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }),
  )
  all('[data-count]').forEach((x) => observer.observe(x))

  function motion() {
    const smooth = window.pageScroller
    gsap.to('.lens', {
      scrollTrigger: { trigger: home, start: 'top top', end: 'bottom top', scrub: true },
      scale: 1.32,
      yPercent: 18,
      rotation: -9,
      ease: 'none',
    })
    gsap.to('h1', {
      scrollTrigger: { trigger: home, start: 'top top', end: '60% top', scrub: true },
      letterSpacing: '.02em',
      opacity: 0,
    })
    gsap.to('#purpose img', {
      clipPath: 'inset(0% 0%)',
      scrollTrigger: { trigger: '#purpose', start: 'top 85%', end: 'bottom 80%', scrub: true },
    })
    gsap.matchMedia().add('(min-width: 960px)', () => {
      const seq = gsap.timeline({
        scrollTrigger: { trigger: '.story', pin: true, start: 'top top', end: '+=200%', scrub: 0.45 },
      })
      all('figure').forEach((f, i) => {
        if (i) seq.to(f, { clipPath: 'inset(0 0 0 0%)', duration: 0.65, ease: 'none' }, i - 0.4)
        seq.to($('img', f), { scale: 1, duration: 1, ease: 'none' }, i)
      })
      const strip = $('.track>div')
      gsap.to(strip, {
        xPercent: -200 / 3,
        ease: 'none',
        scrollTrigger: {
          trigger: '.track',
          start: 'top top',
          pin: true,
          scrub: 0.5,
          end: () => '+=' + innerWidth * 2,
          invalidateOnRefresh: true,
        },
      })
      const focusTrack = (e) => {
        const i = Array.from(strip.children).indexOf(e.target.closest('section'))
        if (i >= 0) {
          $('.track').scrollLeft = 0
          smooth.scrollTo($('.track').parentNode.offsetTop + i * innerWidth, { immediate: true })
        }
      }
      $('.track').addEventListener('focusin', focusTrack)
      return () => $('.track').removeEventListener('focusin', focusTrack)
    })
    all('.founder img,.pic5 img,.pic6 img').forEach((img) => {
      gsap.to(img, {
        clipPath: 'inset(0 0 0% 0)',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'center 64%', scrub: true },
      })
    })
    all('.numbers>div>div,.faq details').forEach((x, i) =>
      gsap.to(x, {
        scrollTrigger: { trigger: x, start: 'top 96%', once: true },
        xPercent: 0,
        opacity: 1,
        duration: 0.65,
        delay: 0.075 * (i % 3),
      }),
    )
    if (fine) pointer()
    refreshLayout()
  }
  function pointer() {
    const ring = document.createElement('div')
    ring.id = 'cursor'
    document.body.append(ring)
    const x = gsap.quickTo(ring, 'x', { duration: 0.25 }),
      y = gsap.quickTo(ring, 'y', { duration: 0.25 })
    let last = 0
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      const target = e.target.closest('a,button,summary'),
        photo = e.target.closest('.photo,.stage')
      ring.className = target ? 'active' : photo ? 'view' : ''
      ring.style.opacity = e.target.closest('input,select,textarea,dialog') ? '0' : '1'
      x(e.clientX)
      y(e.clientY)
      if (performance.now() - last > 35) {
        last = performance.now()
        gsap.to(ring, {
          rotation: (Math.atan2(e.movementY, e.movementX) * 180) / Math.PI,
          scaleX: 1 + Math.min(0.65, Math.hypot(e.movementX, e.movementY) / 65),
          duration: 0.12,
          overwrite: 'auto',
          onComplete: () => gsap.to(ring, { scaleX: 1, duration: 0.25 }),
        })
      }
    })
    document.documentElement.onmouseleave = () => (ring.style.opacity = 0)
    all('main .pill,main .text,.controls button,.hero,.cta,.founder img,.pic5 img,.panel img').forEach(
      (el) => {
        const isHero = el === home,
          media = el.matches('img'),
          spot = el.matches('.cta')
        const obj = isHero ? $('.depth') : el
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect(),
            x = (e.clientX - r.left) / r.width - 0.5,
            y = (e.clientY - r.top) / r.height - 0.5
          if (spot || isHero) {
            el.style.setProperty('--x', (x + 0.5) * 100 + '%')
            el.style.setProperty('--y', (y + 0.5) * 100 + '%')
          }
          if (!spot)
            gsap.to(obj, {
              x: x * (isHero ? 42 : 14),
              y: y * (isHero ? 32 : 12),
              rotationY: isHero || media ? x * 9 : 0,
              rotationX: isHero || media ? -y * 8 : 0,
              transformPerspective: 1300,
              duration: 0.65,
              overwrite: 'auto',
              ease: 'power3.out',
            })
        })
        if (!spot)
          el.onpointerleave = () =>
            gsap.to(obj, { x: 0, y: 0, rotationX: 0, rotationY: 0, duration: 0.7, overwrite: 'auto' })
      },
    )
  }
  if (!reduced && window.gsap && window.ScrollTrigger && window.pageScroller) {
    motion()
  } else document.documentElement.classList.remove('animated')
})()
