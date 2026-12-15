'use strict'

;(() => {
  const styles = {
    spring: { frequency: 17, damping: .78, duration: 430 },
    smooth: { frequency: 17, damping: .94, duration: 450 },
    fast: { frequency: 23, damping: .85, duration: 315 }
  }
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

  // Solution of x'' + 2ζωx' + ω²(x − target) = 0 for an underdamped spring.
  function spring(position, velocity, target, seconds, style = styles.spring) {
    const decay = style.frequency * style.damping
    const offset = position - target
    const envelope = Math.exp(-decay * seconds)
    if (style.damping === 1) {
      const slope = velocity + decay * offset
      const distance = (offset + slope * seconds) * envelope
      return [target + distance, slope * envelope - decay * distance]
    }
    const frequency = style.frequency * Math.sqrt(1 - style.damping ** 2)
    const phase = (velocity + decay * offset) / frequency
    const sine = Math.sin(seconds * frequency)
    const cosine = Math.cos(seconds * frequency)
    const distance = envelope * (offset * cosine + phase * sine)
    const speed = envelope * frequency * (phase * cosine - offset * sine) - decay * distance
    return [target + distance, speed]
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { spring, styles }
    return
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const allowsMotion = () => document.documentElement.dataset.reduceMotion !== 'true' && !reduced.matches
  const simpleMotion = () => document.documentElement.dataset.motionStyle === 'simple'
  const selectedStyle = () => styles[document.documentElement.dataset.motionStyle] || styles.spring

  const slides = new WeakMap()

  function slide(element, target, transform, animate = true) {
    const previous = slides.get(element)
    const moving = animate && allowsMotion()
    const tolerance = target.length === 1 ? .0005 : .2
    const atTarget = values => values.every((value, axis) => Math.abs(value - target[axis]) < tolerance)
    if (previous && moving && atTarget(previous.target)) return
    const style = selectedStyle()
    const navigation = simpleMotion() ? { frequency: 39, damping: 1, duration: 155 } :
      { frequency: style.frequency + 5, damping: 1, duration: style.duration - 80 }
    const position = previous?.sample() || target.map(value => [value, 0])
    previous?.animation?.cancel()
    const sampleAt = seconds => position.map(([value, speed], axis) =>
      spring(value, speed, target[axis], seconds, navigation))
    element.style.transform = transform(target)
    const settled = { target, sample: () => target.map(value => [value, 0]) }
    if (!previous || !moving || atTarget(position.map(([value]) => value)) &&
        position.every(([, speed]) => Math.abs(speed) < tolerance * 8)) {
      slides.set(element, settled)
      return
    }
    const keyframes = Array.from({ length: 25 }, (_, i) => {
      const progress = i / 24
      const values = i === 24 ? target : sampleAt(progress * navigation.duration / 1000).map(([value]) => value)
      return { transform: transform(values), offset: progress }
    })
    const animation = element.animate(keyframes, { duration: navigation.duration, fill: 'backwards' })
    const motion = { target, animation, sample: () => {
      const elapsed = Number(animation.currentTime) || 0
      return elapsed < navigation.duration ? sampleAt(elapsed / 1000) : settled.sample()
    } }
    slides.set(element, motion)
    animation.onfinish = () => {
      if (slides.get(element) !== motion) return
      slides.set(element, settled)
    }
  }

  function slideMenu(strip, page) {
    slide(strip, [page], ([progress]) => `translate3d(${-100 * clamp(progress, 0, 1)}%,0,0)`)
  }

  const observedTracks = new WeakSet()
  const resize = new ResizeObserver(entries => {
    for (const { target } of entries) {
      if (target.isConnected) select(target)
      else forgetSelection(target)
    }
  })

  function select(track, animate = true) {
    const choice = track.querySelector(':scope > [aria-pressed="true"], :scope > .tab.selected')
    let indicator = track.querySelector(':scope > .selection-fill')
    if (!observedTracks.has(track)) {
      resize.observe(track)
      observedTracks.add(track)
    }
    if (!choice || !choice.offsetWidth || !choice.offsetHeight) {
      if (indicator) {
        if (!choice) {
          slides.get(indicator)?.animation?.cancel()
          slides.delete(indicator)
        }
        indicator.hidden = true
      }
      return
    }
    if (!indicator) {
      indicator = document.createElement('i')
      indicator.className = 'selection-fill'
      indicator.setAttribute('aria-hidden', 'true')
      track.prepend(indicator)
    }
    const frame = track.getBoundingClientRect()
    const box = choice.getBoundingClientRect()
    const { width, height } = box
    const target = [box.left - frame.left + track.scrollLeft - track.clientLeft,
      box.top - frame.top + track.scrollTop - track.clientTop, width, height]
    indicator.hidden = false
    indicator.style.width = width + 'px'
    indicator.style.height = height + 'px'
    indicator.style.borderRadius = getComputedStyle(choice).borderRadius
    slide(indicator, target, ([x, y, w, h]) =>
      `translate3d(${x}px,${y}px,0) scale(${Math.max(.1, w / width)},${Math.max(.1, h / height)})`, animate)
  }

  function forgetSelection(track) {
    resize.unobserve(track)
    observedTracks.delete(track)
  }

  function motionChanged() {
    if (allowsMotion()) return
    document.querySelectorAll('[data-selection-track]').forEach(track => select(track, false))
    const strip = document.querySelector('.menu-strip')
    const target = slides.get(strip)?.target
    if (target) slideMenu(strip, target[0])
  }

  reduced.addEventListener('change', motionChanged)

  function surface(element, onClosed = () => {}) {
    let phase = 'closed'
    function show() {
      element.hidden = false
      element.inert = false
      if (phase === 'open') return
      phase = element.dataset.liquidPhase = 'open'
    }
    function close() {
      if (phase === 'closed') return
      element.inert = true
      element.hidden = true
      phase = element.dataset.liquidPhase = 'closed'
      onClosed()
    }
    return { show, close, reset: close, get phase() { return phase } }
  }

  globalThis.oneLiquid = { allowsMotion, select, forgetSelection, slideMenu, motionChanged, surface }
})()
