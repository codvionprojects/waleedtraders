;(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)]
  const motion =
    !matchMedia('(prefers-reduced-motion:reduce)').matches &&
    window.gsap &&
    window.ScrollTrigger
  const fine = motion && matchMedia('(hover:hover) and (pointer:fine)').matches
  all('.pick').forEach((group) => {
    const buttons = [...group.querySelectorAll('button')],
      panels = group.querySelectorAll('article')
    buttons.forEach((b, i) => {
      function choose() {
        if (!panels[i].hidden) return
        buttons.forEach((x, j) => {
          x.setAttribute('aria-pressed', j === i)
          panels[j].hidden = j !== i
        })
        if (motion) {
          gsap.killTweensOf([...panels])
          panels[i].removeAttribute('style')
          panels[i].classList.add('revealing')
          gsap.to(panels[i], {
            opacity: 1,
            y: 0,
            clipPath: 'inset(0 0% 0 0)',
            duration: 0.38,
            overwrite: true,
          })
          refreshLayout()
        }
      }
      b.onclick = choose
      if (fine && group.closest('#questions')) b.onpointerenter = choose
    })
  })

  if ($('#form')) {
    const form = $('#form form'),
      subject = form.elements.topic,
      output = $('output')
    const hints = [
      'Tell us what you need and how we can help.',
      'Include the device, features and budget you have in mind.',
      'Mention your preferred phone. Leave out banking details and identity documents.',
      'Include model names, quantities, destination and preferred arrival date.',
      'Introduce your business, product range and the areas you serve.',
    ]
    function topic(i) {
      subject.selectedIndex = Number.isInteger(i) && hints[i] ? i : 0
      $('#hint').textContent = hints[subject.selectedIndex]
    }
    all('#form label').forEach((label) => {
      const t = label.firstChild,
        s = document.createElement('span')
      s.textContent = t.textContent
      t.replaceWith(s)
    })
    topic(Number(new URLSearchParams(location.search).get('topic')))
    subject.onchange = () => topic(subject.selectedIndex)
    all('[data-topic]').forEach(
      (a) =>
        (a.onclick = () => {
          topic(+a.dataset.topic)
          form.elements.name.focus({ preventScroll: true })
        }),
    )
    form.onsubmit = async (e) => {
      e.preventDefault()
      const submit = form.querySelector('.pill')
      if (submit.disabled) return
      submit.disabled = true
      submit.setAttribute('aria-busy', 'true')
      output.textContent = 'Saving…'
      try {
        const fields = new FormData(form)
        const netlify = fields.has('form-name')
        const response = await fetch(netlify ? '/contact' : '/enquiry', {
          method: 'POST',
          headers: {
            'Content-Type': netlify
              ? 'application/x-www-form-urlencoded'
              : 'application/json',
          },
          body: netlify
            ? new URLSearchParams(fields)
            : JSON.stringify(Object.fromEntries(fields)),
        })
        output.textContent = netlify
          ? response.ok
            ? 'Your enquiry has been received.'
            : 'Could not send your enquiry. Please try again or call us.'
          : await response.text()
        if (response.ok) {
          form.reset()
          topic(0)
        }
      } catch {
        output.textContent =
          'Unable to connect. Your message is still here. Please try again.'
      } finally {
        submit.disabled = false
        submit.removeAttribute('aria-busy')
      }
    }
  }
  if (motion) {
    const scrub = (el, props) =>
      gsap.to(el, {
        ...props,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          end: 'center 62%',
          scrub: 0.45,
        },
      })
    if ($('.cover')) {
      scrub('.profile img', { clipPath: 'inset(0% 0% 0% 0%)' })
      scrub('.partners img', { clipPath: 'inset(0% 0% 0% 0%)' })
    }
    if ($('.launch')) {
      gsap.to('.product', {
        scale: 1.32,
        rotation: -7,
        scrollTrigger: {
          trigger: '.launch',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
      scrub('#line1 img', { rotation: 0, scale: 1 })
      gsap.matchMedia().add('(min-width:960px)', () => {
        gsap.to('.freight', {
          x: () => -innerWidth * 0.48,
          ease: 'none',
          scrollTrigger: {
            trigger: '#line2',
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        const jump = $('#line2 .jump')
        const travel = () => {
          const top =
            $('#line2').offsetTop + $('#line2').offsetHeight - innerHeight
          if (window.pageScroller) window.pageScroller.scrollTo(top)
          else window.scrollTo({ top, behavior: 'smooth' })
        }
        jump.onclick = (e) => {
          e.preventDefault()
          travel()
        }
        $('#supply a').onfocus = travel
        return () => {
          jump.onclick = null
          $('#supply a').onfocus = null
        }
      })
      if (fine) {
        $('.launch').onpointermove = (e) =>
          gsap.to('.product img', {
            rotationY: 14 * (e.clientX / innerWidth - 0.5),
            rotationX: 10 * (0.5 - e.clientY / innerHeight),
            transformPerspective: 1100,
            x: 28 * (e.clientX / innerWidth - 0.5),
            duration: 0.55,
            overwrite: true,
          })
        $('.launch').onpointerleave = () =>
          gsap.to('.product img', {
            rotationX: 0,
            rotationY: 0,
            x: 0,
            overwrite: true,
          })
      }
    }
    if ($('.manifesto')) {
      scrub('.evidence img+img', { rotate: '0deg' })
      all('[data-num]').forEach((el) => {
        const counter = { n: 0 }
        gsap.to(counter, {
          n: +el.dataset.num,
          duration: 1.4,
          scrollTrigger: { trigger: el, start: 'top 95%', once: true },
          onUpdate: () =>
            (el.textContent = Math.round(counter.n).toLocaleString('en-US')),
        })
      })
    }
    if ($('.welcome')) {
      scrub('.office img', { clipPath: 'inset(0% 0% 0% 0%)' })
      if (fine)
        all('.contactBook main .pill').forEach((el) => {
          el.onpointermove = (e) => {
            const r = el.getBoundingClientRect()
            gsap.to(el, {
              x: (e.clientX - r.left - r.width / 2) * 0.12,
              y: (e.clientY - r.top - r.height / 2) * 0.24,
              duration: 0.3,
              overwrite: true,
            })
          }
          el.onpointerleave = () =>
            gsap.to(el, { x: 0, y: 0, duration: 0.5, overwrite: true })
        })
    }
    refreshLayout()
  }
})()
