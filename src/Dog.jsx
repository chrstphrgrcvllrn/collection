import { useEffect, useRef, useState } from 'react'

const SIZE = 30 // px wide
const KEY = 'dog-state'
const TRACK_H = 30
const FOOD_W = 12
const FOOD_H = 7
const EAT_MS = 1400
const SPEED = { walk: 22, run: 70, jump: 30 }
const BALL = 9 // px across
const SLIDE_RUN_MS = 700
const SLIDE_MS = 700
const FULL_AFTER = 2 // treats eaten in a row before the puppy is full
const SAYS = { bark: 'woof!', full: "i'm full!", greet: 'hi, how are you?' }

// Random behaviours: [mode, weight, min seconds, max seconds]
const BEHAVIOURS = [
  ['walk', 40, 2, 6],
  ['run', 15, 1, 2.5],
  ['sit', 20, 2, 5],
  ['bark', 10, 1.6, 2.2],
  ['greet', 9, 2.8, 3.4],
  ['lie', 15, 5, 9],
  ['jump', 12, 1.3, 2.6],
  ['ball', 14, 7, 7],
  ['pee', 8, 2.8, 2.8],
  ['slide', 9, (SLIDE_RUN_MS + SLIDE_MS) / 1000, (SLIDE_RUN_MS + SLIDE_MS) / 1000],
]

// These are the only poses worth restoring after a refresh.
const RESTORE = ['walk', 'run', 'sit', 'bark', 'lie', 'jump']

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    const ok = RESTORE.includes(saved?.mode)
    return ok && Number.isFinite(saved.x) && Number.isFinite(saved.remaining) ? saved : null
  } catch {
    return null
  }
}

const rand = (min, max) => min + Math.random() * (max - min)

function pick(previous) {
  const options = BEHAVIOURS.filter(([mode]) => mode !== previous)
  let roll = Math.random() * options.reduce((sum, [, weight]) => sum + weight, 0)
  for (const option of options) {
    roll -= option[1]
    if (roll <= 0) return option
  }
  return options[0]
}

// A small pixel puppy that wanders above the search bar and does random things.
export default function Dog() {
  const track = useRef(null)
  const dog = useRef(null)
  const bubble = useRef(null)
  const ball = useRef(null)
  const puddle = useRef(null)
  const [foods, setFoods] = useState([])
  const foodRef = useRef([]) // same list, for the animation loop
  const nextId = useRef(0)

  useEffect(() => {
    const el = dog.current
    const box = track.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saved = load()
    const show = (current) => {
      const says = SAYS[current]
      el.dataset.mode = says ? 'sit' : current
      el.dataset.bark = says ? 'true' : 'false'
      if (says) bubble.current.textContent = says
    }
    el.dataset.dir = String(saved?.dir ?? 1)
    show(saved?.mode ?? 'sit')
    if (still) return undefined

    // Walk only in the gap between the tabs and the view / theme buttons.
    const bounds = () => {
      const base = box.getBoundingClientRect()
      const tabs = document.querySelector('.topbar [role="tablist"]')
      const actions = document.querySelector('.topbar-actions')
      let lo = 0
      let hi = box.clientWidth - SIZE
      if (tabs) lo = Math.max(lo, tabs.getBoundingClientRect().right - base.left + 8)
      if (actions) hi = Math.min(hi, actions.getBoundingClientRect().left - base.left - SIZE - 8)
      return [lo, Math.max(lo, hi)]
    }

    let [lo, hi] = bounds()
    // Pick up where the dog was before a refresh or tab change.
    let x = saved ? Math.min(hi, Math.max(lo, saved.x)) : rand(lo, hi)
    let dir = saved?.dir ?? (Math.random() < 0.5 ? 1 : -1)
    let mode = saved?.mode ?? 'sit'
    let last = performance.now()
    let until = saved ? last + saved.remaining : 0
    let lastSave = 0
    let eating = null
    let eaten = 0
    let lastEat = 0
    let fullUntil = 0
    let slideAt = 0
    let bx = Number.isFinite(saved?.bx) ? saved.bx : rand(lo + 20, hi + SIZE - 20)
    let bv = 0 // ball velocity, px per second
    let pushes = 0
    let nudgeUntil = 0
    let frame
    el.style.transform = `translateX(${x.toFixed(1)}px)`

    const save = () => {
      try {
        localStorage.setItem(
          KEY,
          JSON.stringify({ x, dir, mode: RESTORE.includes(mode) ? mode : 'sit', remaining: Math.max(0, until - performance.now()), bx }),
        )
      } catch {
        // storage blocked: the dog just starts fresh next time
      }
    }

    const removeFood = (id) => {
      foodRef.current = foodRef.current.filter((item) => item.id !== id)
      setFoods(foodRef.current)
    }

    // Click the gap above the search bar to drop a treat.
    const onClick = (event) => {
      if (event.target.closest('button, a, input, label, [role="tab"]')) return
      const base = box.getBoundingClientRect()
      const nav = document.querySelector('.topbar')
      const tabs = document.querySelector('.topbar [role="tablist"]')
      const actions = document.querySelector('.topbar-actions')
      if (!nav || !tabs || !actions) return
      const left = tabs.getBoundingClientRect().right
      const right = actions.getBoundingClientRect().left
      const top = nav.getBoundingClientRect().top
      const { clientX, clientY } = event
      if (clientX < left || clientX > right || clientY < top || clientY > base.bottom) return
      const [from, to] = bounds()
      const fx = Math.min(to + SIZE - 6, Math.max(from + 6, clientX - base.left))
      const ground = TRACK_H - FOOD_H
      const fall = Math.min(0, clientY - base.top - ground)
      const seconds = 0.2 + Math.abs(fall) / 320
      const item = {
        id: nextId.current++,
        x: fx,
        fall,
        seconds,
        landAt: performance.now() + seconds * 1000,
      }
      foodRef.current = [...foodRef.current, item]
      setFoods(foodRef.current)
    }

    const start = (now) => {
      const [next, , min, max] = pick(mode)
      mode = next
      until = now + rand(min, max) * 1000
      if (mode === 'walk' || mode === 'run' || mode === 'jump') dir = Math.random() < 0.5 ? 1 : -1
      if (mode === 'slide') {
        // run towards whichever side has more room, so there is space to skid
        const roomRight = hi - x
        const roomLeft = x - lo
        if (Math.max(roomRight, roomLeft) < 90) {
          mode = 'sit'
          until = now + 2000
        } else {
          dir = roomRight >= roomLeft ? 1 : -1
          slideAt = now
        }
      }
      if (mode === 'pee') {
        // the puddle appears behind the dog and stays a while after it leaves
        const centre = dir > 0 ? x + 1 : x + SIZE - 1
        const pud = puddle.current
        pud.style.left = `${(centre - 7).toFixed(1)}px`
        pud.classList.remove('on')
        void pud.offsetWidth
        pud.classList.add('on')
      }
      if (mode === 'ball') {
        pushes = 1 + Math.floor(Math.random() * 3)
        nudgeUntil = 0
      }
      show(mode === 'slide' ? 'run' : mode)
      el.dataset.dir = String(dir)
    }

    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      ;[lo, hi] = bounds()
      const front = (dx) => dx + (dir > 0 ? SIZE - 6 : 6)

      // the ball rolls, slows down and bounces off the ends of the gap
      const ballLo = lo + BALL / 2
      const ballHi = hi + SIZE - BALL / 2
      bx += bv * dt
      bv *= Math.exp(-1.6 * dt)
      if (Math.abs(bv) < 4) bv = 0
      if (bx < ballLo || bx > ballHi) {
        bx = Math.min(ballHi, Math.max(ballLo, bx))
        bv = -bv * 0.6
      }
      bx = Math.min(ballHi, Math.max(ballLo, bx))
      ball.current.style.transform = `translateX(${(bx - BALL / 2).toFixed(1)}px) rotate(${(bx * 12).toFixed(0)}deg)`
      const landed = foodRef.current.filter((item) => item.landAt <= now)
      if (mode === 'full') {
        if (now >= until) {
          mode = 'lie'
          until = now + rand(9, 13) * 1000
          fullUntil = until
          show('lie')
        }
      } else if (mode === 'eat') {
        if (now >= until) {
          removeFood(eating)
          eaten = now - lastEat > 60000 ? 1 : eaten + 1
          lastEat = now
          if (eaten >= FULL_AFTER) {
            eaten = 0
            mode = 'full'
            until = now + 1900
            show('full')
          } else {
            mode = 'sit'
            until = 0
          }
        }
      } else if (landed.length && now >= fullUntil) {
        // follow the nearest treat and eat it
        const target = landed.reduce((best, item) =>
          Math.abs(item.x - (x + SIZE / 2)) < Math.abs(best.x - (x + SIZE / 2)) ? item : best,
        )
        const toward = target.x >= x + SIZE / 2 ? 1 : -1
        if (toward !== dir) {
          dir = toward
          el.dataset.dir = String(dir)
        }
        if (Math.abs(front(x) - target.x) <= 3 || (x <= lo && toward < 0) || (x >= hi && toward > 0)) {
          mode = 'eat'
          eating = target.id
          until = now + EAT_MS
          show('eat')
        } else {
          const far = Math.abs(front(x) - target.x) > 60
          show(far ? 'run' : 'walk')
          x += dir * SPEED[far ? 'run' : 'walk'] * dt
          x = Math.min(hi, Math.max(lo, x))
          mode = 'chase'
          until = 0
        }
      } else {
        if (mode === 'chase') until = 0
        if (now >= until) start(now)
        if (mode === 'lie' && fullUntil && now >= fullUntil) fullUntil = 0
        if (mode === 'ball') {
          // walk up to the ball and push it, once to a few times
          const toward = bx >= x + SIZE / 2 ? 1 : -1
          if (toward !== dir) {
            dir = toward
            el.dataset.dir = String(dir)
          }
          const gap = Math.abs(front(x) - bx)
          if (now < nudgeUntil) {
            // mid-push: hold the lunge
          } else if (gap <= 4 && pushes > 0) {
            bv = dir * rand(120, 190)
            pushes -= 1
            nudgeUntil = now + 450
            show('push')
            if (pushes === 0) until = Math.min(until, now + 2200)
          } else if (gap <= 4 || (x <= lo && toward < 0) || (x >= hi && toward > 0)) {
            show('sit')
          } else {
            const speed = gap > 70 || Math.abs(bv) > 20 ? 'run' : 'walk'
            show(speed)
            x = Math.min(hi, Math.max(lo, x + dir * SPEED[speed] * dt))
          }
        } else if (mode === 'slide') {
          // fast run, then brake and skid to a stop
          const t = now - slideAt
          const braking = t > SLIDE_RUN_MS
          const speed = braking ? 95 * Math.max(0, 1 - (t - SLIDE_RUN_MS) / SLIDE_MS) ** 1.5 : 95
          show(braking ? 'slide' : 'run')
          x = Math.min(hi, Math.max(lo, x + dir * speed * dt))
        } else if (mode === 'walk' || mode === 'run' || mode === 'jump') {
          x += dir * SPEED[mode] * dt
          if (x <= lo || x >= hi) {
            x = Math.min(hi, Math.max(lo, x))
            dir = -dir
            el.dataset.dir = String(dir)
          }
        } else {
          x = Math.min(hi, Math.max(lo, x))
        }
      }
      el.style.transform = `translateX(${x.toFixed(1)}px)`
      if (el.dataset.bark === 'true') {
        // keep the speech bubble inside the gap, clear of the tabs and buttons
        const w = bubble.current.offsetWidth
        const left = x + SIZE / 2 - w / 2
        const shift = Math.max(0, lo - left) - Math.max(0, left + w - (hi + SIZE))
        bubble.current.style.setProperty('--shift', `${shift.toFixed(1)}px`)
      }
      if (now - lastSave > 400) {
        lastSave = now
        save()
      }
      frame = requestAnimationFrame(tick)
    }

    window.addEventListener('pagehide', save)
    window.addEventListener('click', onClick)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pagehide', save)
      window.removeEventListener('click', onClick)
      save()
    }
  }, [])

  const cream = '#f3e1c6'
  const light = '#fff3df'
  const brown = '#9a6430'
  const ink = '#2a2118'

  return (
    <div className="dog-track" ref={track} aria-hidden="true">
      <span className="dog-puddle" ref={puddle} />
      <span className="dog-ball" ref={ball} />
      {foods.map((item) => (
        <svg
          key={item.id}
          className="dog-food"
          viewBox="0 0 8 4"
          shapeRendering="crispEdges"
          style={{
            left: item.x - FOOD_W / 2,
            '--fall': `${item.fall}px`,
            '--t': `${item.seconds}s`,
          }}
        >
          <rect x="0" y="0" width="2" height="1" fill="#fff3df" />
          <rect x="0" y="3" width="2" height="1" fill="#fff3df" />
          <rect x="1" y="1" width="6" height="2" fill="#fff3df" />
          <rect x="6" y="0" width="2" height="1" fill="#fff3df" />
          <rect x="6" y="3" width="2" height="1" fill="#fff3df" />
          <rect x="2" y="2" width="4" height="1" fill="#d9c3a1" />
        </svg>
      ))}
      <div className="dog" ref={dog}>
        <span className="dog-bubble" ref={bubble}>
          woof!
        </span>
        <span className="dog-zzz">z</span>
        <div className="dog-flip">
          <span className="dog-puff" />
          <span className="dog-puff" />
          <span className="dog-puff" />
          <span className="dog-stream" />
          <svg viewBox="0 0 15 10" preserveAspectRatio="none" shapeRendering="crispEdges">
            {/* standing: walk and run */}
            <g className="pose pose-stand">
              <g className="dog-tail">
                <rect x="1" y="3" width="1" height="2" fill={brown} />
              </g>
              <rect x="2" y="4" width="6" height="3" fill={cream} />
              <rect x="4" y="4" width="3" height="2" fill={brown} />
              <rect x="8" y="2" width="5" height="5" fill={cream} />
              <rect x="12" y="4" width="2" height="2" fill={light} />
              <rect x="13" y="4" width="1" height="1" fill={ink} />
              <rect x="10" y="3" width="1" height="1" fill={ink} />
              <rect x="8" y="2" width="2" height="4" fill={brown} />
              <g className="dog-legs a" fill={cream}>
                <rect x="3" y="7" width="1" height="2" />
                <rect x="7" y="7" width="1" height="2" />
              </g>
              <g className="dog-legs b" fill={cream}>
                <rect x="4" y="7" width="1" height="2" />
                <rect x="6" y="7" width="1" height="2" />
              </g>
            </g>
            {/* peeing: back leg lifted */}
            <g className="pose pose-pee">
              <g className="dog-tail">
                <rect x="1" y="3" width="1" height="2" fill={brown} />
              </g>
              <rect x="2" y="4" width="6" height="3" fill={cream} />
              <rect x="4" y="4" width="3" height="2" fill={brown} />
              <rect x="8" y="2" width="5" height="5" fill={cream} />
              <rect x="12" y="4" width="2" height="2" fill={light} />
              <rect x="13" y="4" width="1" height="1" fill={ink} />
              <rect x="10" y="3" width="1" height="1" fill={ink} />
              <rect x="8" y="2" width="2" height="4" fill={brown} />
              <g fill={cream}>
                <rect x="7" y="7" width="1" height="2" />
                <rect x="5" y="7" width="1" height="2" />
                <rect x="1" y="6" width="2" height="1" />
                <rect x="3" y="7" width="1" height="2" />
              </g>
            </g>
            {/* eating: head down */}
            <g className="pose pose-eat">
              <g className="dog-tail">
                <rect x="1" y="3" width="1" height="2" fill={brown} />
              </g>
              <rect x="2" y="4" width="6" height="3" fill={cream} />
              <rect x="4" y="4" width="3" height="2" fill={brown} />
              <g fill={cream}>
                <rect x="3" y="7" width="1" height="2" />
                <rect x="7" y="7" width="1" height="2" />
              </g>
              <g className="dog-head">
                <rect x="8" y="4" width="5" height="5" fill={cream} />
                <rect x="12" y="7" width="2" height="2" fill={light} />
                <rect x="13" y="8" width="1" height="1" fill={ink} />
                <rect x="10" y="5" width="1" height="1" fill={ink} />
                <rect x="8" y="4" width="2" height="4" fill={brown} />
              </g>
            </g>
            {/* sitting: idle and bark */}
            <g className="pose pose-sit">
              <g className="dog-tail">
                <rect x="1" y="7" width="2" height="1" fill={brown} />
              </g>
              <rect x="3" y="4" width="4" height="5" fill={cream} />
              <rect x="2" y="7" width="5" height="2" fill={cream} />
              <rect x="3" y="4" width="2" height="3" fill={brown} />
              <rect x="7" y="6" width="1" height="3" fill={light} />
              <rect x="6" y="1" width="5" height="5" fill={cream} />
              <rect x="10" y="3" width="2" height="2" fill={light} />
              <rect x="11" y="3" width="1" height="1" fill={ink} />
              <rect x="8" y="2" width="1" height="1" fill={ink} />
              <rect x="6" y="1" width="2" height="4" fill={brown} />
              <rect className="dog-mouth" x="10" y="5" width="2" height="1" fill={ink} />
            </g>
            {/* lying down: sleeping */}
            <g className="pose pose-lie">
              <rect x="1" y="7" width="1" height="1" fill={brown} />
              <rect x="2" y="6" width="7" height="3" fill={cream} />
              <rect x="4" y="6" width="3" height="2" fill={brown} />
              <rect x="8" y="5" width="5" height="4" fill={cream} />
              <rect x="12" y="7" width="2" height="2" fill={light} />
              <rect x="13" y="7" width="1" height="1" fill={ink} />
              <rect x="10" y="6" width="2" height="1" fill={ink} />
              <rect x="8" y="5" width="2" height="3" fill={brown} />
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}
