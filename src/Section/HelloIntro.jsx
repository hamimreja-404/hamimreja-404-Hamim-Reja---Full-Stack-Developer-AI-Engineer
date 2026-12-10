import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import './HeroSection.css'

gsap.registerPlugin(useGSAP)

// Total time for the handwriting, pause and zoom, in seconds.
export const HELLO_INTRO_DURATION_SECONDS = 5.4

export default function HelloIntro({ onComplete }) {
  const overlay = useRef(null)
  const word = useRef(null)
  const stroke = useRef(null)

  useGSAP(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) {
      onComplete()
      return
    }

    const duration = HELLO_INTRO_DURATION_SECONDS
    gsap.timeline({ onComplete })
      .to(stroke.current, { attr: { 'stroke-dashoffset': 0 }, duration: duration * 0.57, ease: 'sine.inOut' }, duration * 0.05)
      .to(word.current, { scale: 38, duration: duration * 0.23, ease: 'power3.in' }, duration * 0.77)
      .to(overlay.current, { opacity: 0, duration: duration * 0.1, ease: 'power2.inOut' }, duration * 0.9)

    function skipWithKeyboard(event) {
      if (event.key === 'Tab' || event.key === 'Escape') onComplete()
    }

    function skipForReducedMotion(event) {
      if (event.matches) onComplete()
    }

    window.addEventListener('keydown', skipWithKeyboard)
    motion.addEventListener('change', skipForReducedMotion)
    return () => {
      window.removeEventListener('keydown', skipWithKeyboard)
      motion.removeEventListener('change', skipForReducedMotion)
    }
  }, { scope: overlay })

  return (
    <div ref={overlay} className="hello-intro" aria-hidden="true">
      <svg ref={word} className="hello-intro__word" viewBox="12 20 503 224" focusable="false">
        <path
          ref={stroke}
          className="hello-intro__stroke"
          pathLength="1"
          strokeDashoffset="1"
          d="M40 203
            C66 199 83 167 100 131 C119 89 145 31 161 48 C177 63 136 137 94 160
            L79 215 C97 187 122 166 142 173 C163 181 133 226 157 230
            C167 232 185 221 197 204 C214 193 235 178 225 168 C214 157 200 168 192 183
            C181 204 189 225 208 227 C230 229 249 210 265 182
            C282 157 324 75 312 48 C299 20 264 88 251 146 C237 209 248 232 266 228
            C287 224 310 184 330 147 C347 113 373 63 363 47 C349 24 316 90 303 148
            C291 205 301 230 322 227 C342 225 365 185 388 174
            C410 161 430 170 430 188 C430 207 414 229 394 230 C372 232 365 213 375 194
            C385 174 402 166 418 171 C433 178 441 184 455 182 C468 180 480 170 487 161"
        />
      </svg>
    </div>
  )
}
