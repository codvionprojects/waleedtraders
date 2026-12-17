;(() => {
  const root = document.documentElement
  const active =
    !matchMedia('(prefers-reduced-motion:reduce)').matches && window.gsap && window.ScrollTrigger
  let timer, entrance, frame
  window.refreshLayout = () => {
    if (!active) return
    clearTimeout(timer)
    timer = setTimeout(() => ScrollTrigger.refresh(), 100)
  }
  if (active) {
    gsap.registerPlugin(ScrollTrigger)
    if (window.Lenis) {
      const scroller = (window.pageScroller = new Lenis({
        lerp: 0.115,
        prevent: (node) => node.closest?.('dialog,textarea'),
      }))
      scroller.on('scroll', ScrollTrigger.update)
      frame = (t) => scroller.raf(t * 1000)
      gsap.ticker.add(frame)
      gsap.ticker.lagSmoothing(0)
    }
    root.classList.add('animated')
    const start = () => {
      if (scrollY > 5 || location.hash || document.hidden) return
      const firstPaint = performance.getEntriesByName('first-contentful-paint')[0]
      if (firstPaint && performance.now() - firstPaint.startTime > 80) return
      root.classList.add('entering')
      const header = '.mast .logo,.mast #primary a,.mast .contact-link,#menu'
      const title = document.querySelector('.hero') ? 'main h1 em' : 'main h1'
      const supporting =
        'main>section:first-child :is(.caption,.controls,.jump,.topics,p:not(.caption p))'
      const media = 'main img[fetchpriority=high]'
      const clear = () => {
        root.classList.remove('entering')
        gsap.set([header, title, supporting].join(','), { clearProps: 'opacity,transform' })
        gsap.set(media, { clearProps: 'opacity,clipPath' })
      }
      const reveal = { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.04 }
      entrance = gsap
        .timeline({ onComplete: clear, onInterrupt: clear })
        .to(
          [...document.querySelectorAll(header)].filter((el) => el.getClientRects().length),
          reveal,
          0,
        )
        .to(title, reveal, 0.04)
        .to(media, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.72, ease: 'power3.out' }, 0)
        .to(supporting, reveal, 0.12)
    }
    start()
    document.fonts.ready.then(refreshLayout)
    document.addEventListener(
      'load',
      (e) => {
        if (e.target instanceof HTMLImageElement) refreshLayout()
      },
      true,
    )
    document.addEventListener('toggle', refreshLayout, true)
  }
  const nav = document.querySelector('#primary'),
    menu = document.querySelector('#menu')
  const drawer = document.querySelector('#drawer'),
    mast = document.querySelector('.mast')
  const mobile = matchMedia('(max-width:959px)')
  let closing = false,
    closeTimer
  function finishClose() {
    clearTimeout(closeTimer)
    if (!drawer.open) return
    drawer.classList.remove('visible')
    drawer.close()
    menu.setAttribute('aria-expanded', 'false')
    root.classList.remove('drawer-open')
    window.pageScroller?.start()
    closing = false
    if (mobile.matches) menu.focus({ preventScroll: true })
  }
  function closeDrawer() {
    if (!drawer.open || closing) return
    closing = true
    drawer.classList.remove('visible')
    if (!active) return finishClose()
    closeTimer = setTimeout(finishClose, 390)
  }
  function syncNav() {
    finishClose()
    if (mobile.matches) drawer.append(nav)
    else menu.previousElementSibling.before(nav)
  }
  syncNav()
  mobile.addEventListener('change', syncNav)
  menu.onclick = () => {
    if (drawer.open || !mobile.matches) return
    entrance?.progress(1)
    window.pageScroller?.stop()
    root.classList.add('drawer-open')
    menu.setAttribute('aria-expanded', 'true')
    drawer.showModal()
    drawer.getBoundingClientRect()
    drawer.classList.add('visible')
    drawer.querySelector('#dismiss').focus()
  }
  drawer.oncancel = (e) => {
    e.preventDefault()
    closeDrawer()
  }
  drawer.ontransitionend = (e) => {
    if (e.target === drawer && e.propertyName === 'translate' && closing) finishClose()
  }
  drawer.onclick = (e) => {
    if (e.target.closest('a')) return finishClose()
    if (e.target.closest('#dismiss') || e.clientX < drawer.getBoundingClientRect().left) closeDrawer()
  }
  let previous = scrollY
  function scrollHeader() {
    const y = Math.max(0, scrollY)
    mast.classList.toggle('scrolled', y > 48)
    if (y < 100 || Math.abs(y - previous) > 6) {
      mast.classList.toggle('away', y > 100 && y > previous && !drawer.open)
      previous = y
    }
  }
  scrollHeader()
  addEventListener('scroll', scrollHeader, { passive: true })
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]')
    if (
      !a ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      a.origin !== location.origin
    )
      return
    if (window.pageScroller && a.getAttribute('href').startsWith('#')) {
      const target = document.getElementById(a.hash.slice(1))
      if (!target) return
      e.preventDefault()
      if (location.hash !== a.hash) history.pushState(null, '', a.hash)
      if (a.classList.contains('skip') || a.classList.contains('top'))
        target.focus({ preventScroll: true })
      window.pageScroller.scrollTo(target)
    } else if (a.pathname !== location.pathname) {
      a.classList.add('leaving')
      setTimeout(() => a.classList.remove('leaving'), 450)
    }
  })
  for (const b of document.querySelectorAll('[data-open]'))
    b.onclick = () => document.getElementById(b.dataset.open).showModal()
  addEventListener('pagehide', (e) => {
    finishClose()
    if (!active) return
    clearTimeout(timer)
    entrance?.progress(1)
    if (e.persisted) {
      window.pageScroller?.stop()
      return
    }
    if (frame) gsap.ticker.remove(frame)
    window.pageScroller?.destroy()
    ScrollTrigger.killAll()
    entrance?.kill()
  })
  addEventListener('pageshow', (e) => {
    if (e.persisted) {
      window.pageScroller?.start()
      scrollHeader()
      refreshLayout()
    }
  })
  const id = document.querySelector('meta[name=analytics]')?.content
  if (id)
    window.enableAnalytics = () => {
      if (window.dataLayer) return
      window.dataLayer = []
      function gtag() {
        dataLayer.push(arguments)
      }
      gtag('js', new Date())
      gtag('config', id)
      const tag = document.createElement('script')
      tag.async = true
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
      document.head.append(tag)
    }
})()
