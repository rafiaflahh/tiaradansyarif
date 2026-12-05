'use client'

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  getGuestBySlug,
  getGuestWishes,
  submitRsvp,
  type GuestInvitation,
  type GuestWish,
  type RsvpState,
} from './actions'
import { wedding } from '@/config/wedding'
import { invitationUrl, qrImageUrl } from '@/lib/qr'
import { ArchPortraitFrame } from './arch-portrait-frame'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost/wedding-invitation-blue'

type IconName =
  | 'arrow'
  | 'calendar'
  | 'camera'
  | 'copy'
  | 'door'
  | 'gift'
  | 'glass'
  | 'location'
  | 'pause'
  | 'play'
  | 'rings'
  | 'volume'
  | 'x'

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    camera: (
      <>
        <path d="M14.5 6 13 4H8L6.5 6H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2Z" />
        <circle cx="11" cy="12.5" r="3.5" />
      </>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="11" height="11" rx="2" />
        <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
      </>
    ),
    door: (
      <>
        <path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18" />
        <circle cx="15" cy="12" r=".7" fill="currentColor" />
      </>
    ),
    gift: (
      <>
        <rect x="3" y="8" width="18" height="13" rx="1" />
        <path d="M12 8v13M3 12h18M7.5 8C5 8 4 6.8 4 5.5S5 3 6.5 3C9 3 12 8 12 8s3-5 5.5-5C19 3 20 4.2 20 5.5S19 8 16.5 8" />
      </>
    ),
    glass: (
      <>
        <path d="M6 3h12l-1 8a5 5 0 0 1-10 0Z" />
        <path d="M12 16v5M8 21h8" />
      </>
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    pause: (
      <>
        <path d="M9 7v10M15 7v10" />
      </>
    ),
    play: <path d="m9 7 8 5-8 5Z" />,
    rings: (
      <>
        <circle cx="9" cy="13" r="5" />
        <circle cx="15" cy="11" r="5" />
        <path d="m12 4 1-2 1 2" />
      </>
    ),
    volume: (
      <>
        <path d="M11 5 6 9H3v6h3l5 4Z" />
        <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
      </>
    ),
    x: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function InstagramLink({ username, name }: { username: string; name: string }) {
  return (
    <a
      className="instagram-link"
      href={`https://www.instagram.com/${username}/`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Instagram ${name}`}
    >
      <svg
        aria-hidden="true"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
      </svg>
      <span>@{username}</span>
    </a>
  )
}

function Botanical({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 240" aria-hidden="true">
      <path d="M18 230C41 179 75 126 134 20" />
      <path d="M49 171c-29-1-37-22-36-37 24 2 38 15 36 37ZM73 131c27-2 39-21 39-39-24 3-38 16-39 39ZM99 83C76 78 70 61 73 47c19 4 29 17 26 36ZM35 198c24 4 39-10 45-26-21-2-37 7-45 26ZM116 51c22-3 31-19 29-34-20 3-30 15-29 34Z" />
      <circle cx="54" cy="159" r="4" />
      <circle cx="88" cy="105" r="3" />
    </svg>
  )
}

/* Ornament: small floral flourish for headings/dividers */
function Flourish({ className = '' }: { className?: string }) {
  return (
    <svg className={`orn-flourish ${className}`} viewBox="0 0 220 44" aria-hidden="true" fill="none">
      <path className="draw-path" d="M8 22h72M140 22h72" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path className="draw-path" d="M86 22c8-10 16-14 24-14s16 4 24 14c-8 10-16 14-24 14s-16-4-24-14Z" stroke="currentColor" strokeWidth="1" />
      <path d="M110 15c2-4 5-6 9-6-1 4-4 7-9 8-5-1-8-4-9-8 4 0 7 2 9 6Z" fill="currentColor" opacity=".18" />
      <circle cx="110" cy="22" r="2.2" fill="currentColor" opacity=".45" />
      <path d="M98 22c-4-5-9-7-14-6 2 5 7 8 14 8M122 22c4-5 9-7 14-6-2 5-7 8-14 8" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" />
    </svg>
  )
}

/* Ornament: section divider with steel-blue line and center bloom */
function SectionDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`section-divider ${className}`} aria-hidden="true">
      <span className="divider-line" />
      <svg className="divider-bloom" viewBox="0 0 56 28" fill="none">
        <path className="draw-path" d="M28 4c3 5 8 8 14 8-6 1-11 4-14 10-3-6-8-9-14-10 6 0 11-3 14-8Z" stroke="currentColor" strokeWidth="1" />
        <path d="M28 9c1.5 2.5 4 4 7 4-3 .5-5.5 2-7 5-1.5-3-4-4.5-7-5 3 0 5.5-1.5 7-4Z" fill="currentColor" opacity=".14" />
      </svg>
      <span className="divider-line" />
    </div>
  )
}

/* Ornament: lace/filigree corner for cards */
function CornerOrnament({ className = '' }: { className?: string }) {
  return (
    <svg className={`corner-ornament ${className}`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path className="draw-path" d="M6 58V22c0-8 6-16 16-16h36" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path className="draw-path" d="M6 42c10 0 18-8 18-18" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" />
      <path d="M14 14c4 0 8-2 10-6 0 5-2 9-6 11-3-1-4-3-4-5Z" fill="currentColor" opacity=".12" />
      <circle cx="6" cy="22" r="1.8" fill="currentColor" opacity=".35" />
      <circle cx="22" cy="6" r="1.8" fill="currentColor" opacity=".35" />
    </svg>
  )
}

/* Ornament: small sparkle around seal */
function Sparkle({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`orn-sparkle ${className}`} viewBox="0 0 24 24" style={style} aria-hidden="true">
      <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" fill="currentColor" />
    </svg>
  )
}

/* Ambient: slow falling petals/blue particles */
function AmbientPetals({ count = 14, className = '' }: { count?: number; className?: string }) {
  const petals = Array.from({ length: count }, (_, i) => {
    const left = (i * 83 + 7) % 100
    const delay = (i * 1.3) % 16
    const dur = 12 + (i % 6) * 1.8
    const size = 8 + (i % 5) * 3
    const drift = 18 + (i % 7) * 10
    const spin = 160 + (i % 5) * 40
    const type = i % 4 // 0 blue dot, 1 steel petal, 2 pale petal, 3 blue petal
    return { left, delay, dur, size, drift, spin, type }
  })
  return (
    <div className={`ambient-petals ${className}`} aria-hidden="true">
      {petals.map((p, i) => (
        <span
          key={i}
          className={`ambient-petal type-${p.type}`}
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            width: p.size,
            height: p.type === 0 ? p.size : p.size * 0.65,
            ['--drift' as string]: `${p.drift}px`,
            ['--spin' as string]: `${p.spin}deg`,
          }}
        />
      ))}
    </div>
  )
}

const calculateCountdown = () => {
  const difference = Math.max(0, new Date(wedding.date.iso).getTime() - Date.now())
  return {
    days: Math.floor(difference / 86_400_000),
    hours: Math.floor((difference / 3_600_000) % 24),
    minutes: Math.floor((difference / 60_000) % 60),
    seconds: Math.floor((difference / 1_000) % 60),
  }
}

export function WeddingInvitation() {
  const router = useRouter()
  const audioRef = useRef<HTMLAudioElement>(null)
  const [opened, setOpened] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [guestName, setGuestName] = useState('Our Beloved Guest')
  const [guestInvitation, setGuestInvitation] = useState<GuestInvitation | null>(null)
  const [countdown, setCountdown] = useState(calculateCountdown)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [wishes, setWishes] = useState<GuestWish[]>([])
  const [formState, setFormState] = useState<RsvpState | null>(null)
  const [isPending, startTransition] = useTransition()
  const parallaxRef = useRef<HTMLDivElement>(null)

  // Light parallax for side ornaments (transform only)
  useEffect(() => {
    if (!revealed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = window.scrollY
        parallaxRef.current?.querySelectorAll<HTMLElement>('.parallax-leaf').forEach((el, i) => {
          const speed = i === 0 ? 0.04 : 0.025
          el.style.transform = `${i === 1 ? 'scaleX(-1) ' : ''}translate3d(0, ${-y * speed}px, 0)`
        })
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll) }
  }, [revealed])

  const loadWishes = useCallback(async () => {
    setWishes(await getGuestWishes())
  }, [])

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get('to')
    const value = raw?.trim().slice(0, 120) || ''
    if (!value) {
      setGuestInvitation(null)
      loadWishes()
      return
    }
    ;(async () => {
      const guest = await getGuestBySlug(value)
      setGuestInvitation(guest)
      if (guest?.name) setGuestName(guest.name)
      else setGuestName(value.replace(/[-_]+/g, ' '))
      await loadWishes()
    })()
  }, [loadWishes])

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(calculateCountdown()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!revealed) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>('.reveal'))
    const portraitEls = Array.from(document.querySelectorAll<HTMLElement>('.arch-portrait'))
    // Stagger children for elegant sequential entrance
    revealEls.forEach((el) => {
      el.querySelectorAll<HTMLElement>('[data-stagger]').forEach((child, i) => {
        child.style.setProperty('--stagger-i', String(i))
      })
    })
    if (reduce) {
      revealEls.forEach((el) => el.classList.add('is-visible'))
      portraitEls.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          // Trigger SVG draw ornaments inside revealed section
          entry.target.querySelectorAll<SVGGeometryElement>('.draw-path').forEach((p) => {
            const len = p.getTotalLength?.() ?? 600
            p.style.setProperty('--path-len', String(len))
            p.classList.add('is-drawn')
          })
          observer.unobserve(entry.target)
        }),
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    revealEls.forEach((el) => observer.observe(el))

    // Bingkai Syarif dan Tiara muncul bergantian; garis bunga mulai tergambar saat masuk viewport.
    const portraitObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const frame = entry.target as HTMLElement
          frame.querySelectorAll<SVGGeometryElement>('.floral-line').forEach((path) => {
            const len = path.getTotalLength?.() ?? 240
            path.style.setProperty('--path-len', String(len))
          })
          frame.classList.add('is-visible')
          portraitObserver.unobserve(frame)
        }),
      { threshold: 0.25, rootMargin: '0px 0px -5% 0px' },
    )
    portraitEls.forEach((el) => portraitObserver.observe(el))
    return () => {
      observer.disconnect()
      portraitObserver.disconnect()
    }
  }, [revealed])

  useEffect(() => {
    if (!opened) return
    const timer = window.setTimeout(
      () => setRevealed(true),
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 3200,
    )
    return () => window.clearTimeout(timer)
  }, [opened])

  const calendarUrl = useMemo(() => {
    const start = new Date(wedding.date.iso)
    const end = new Date(start.getTime() + 6 * 60 * 60 * 1000)
    const stamp = (date: Date) =>
      date
        .toISOString()
        .replace(/[-:]/g, '')
        .replace(/\.\d{3}/, '')
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `${wedding.couple.display}'s Wedding`,
      dates: `${stamp(start)}/${stamp(end)}`,
      location: `${wedding.venue.name}, ${wedding.venue.address}`,
      details: 'We would be honored to celebrate this beautiful day with you.',
    })
    return `https://calendar.google.com/calendar/render?${params}`
  }, [])

  const openInvitation = async () => {
    if (opened) return
    setOpened(true)
    try {
      await audioRef.current?.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
    }
  }

  const toggleMusic = async () => {
    if (!audioRef.current) return
    if (playing) {
      audioRef.current.pause()
      setPlaying(false)
    } else {
      await audioRef.current.play()
      setPlaying(true)
    }
  }

  const copyAccount = async () => {
    await navigator.clipboard.writeText(wedding.bank.accountNumber.replace(/\s/g, ''))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const handleSubmit = (formData: FormData) => {
    setFormState(null)
    startTransition(async () => {
      const result = await submitRsvp({
        name: String(formData.get('name') ?? ''),
        guestCount: Number(formData.get('guestCount') ?? 1),
        attendance: String(formData.get('attendance') ?? ''),
        message: String(formData.get('message') ?? ''),
        website: String(formData.get('website') ?? ''),
      })
      setFormState(result)
      if (result.success) {
        const form = document.getElementById('rsvp-form') as HTMLFormElement | null
        form?.reset()
        await loadWishes()
        router.refresh()
      }
    })
  }

  return (
    <main className="invitation-shell">
      <audio ref={audioRef} src={wedding.music.src} loop preload="none" />
      <div className={`background-botanicals ${opened ? '' : 'hidden'}`} aria-hidden="true">
        <Botanical className="botanical botanical-one" />
        <Botanical className="botanical botanical-two" />
        <Botanical className="botanical botanical-three" />
      </div>

      <section className={`cover ${opened ? 'is-open' : ''}`} aria-label="Wedding invitation cover">
        {/* Ornament: ambient petals on hero */}
        <AmbientPetals count={18} className="cover-petals" />
        {/* Ornament: corner sprigs - richer */}
        <svg className="cover-sprig cover-sprig-tl" viewBox="0 0 180 180" fill="none" aria-hidden="true">
          <path className="draw-path" d="M10 170C40 120 80 70 170 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M45 125c-20 0-28-14-26-26 18 2 28 12 26 26ZM78 88c20-2 30-16 28-30-18 3-28 13-28 30ZM110 52c-16-4-22-16-18-28 14 4 22 14 18 28Z" fill="currentColor" opacity=".22" stroke="currentColor" strokeWidth=".8" />
          <circle cx="58" cy="112" r="3" fill="currentColor" opacity=".35" />
          <circle cx="92" cy="74" r="2.5" fill="currentColor" opacity=".3" />
        </svg>
        <svg className="cover-sprig cover-sprig-br" viewBox="0 0 180 180" fill="none" aria-hidden="true">
          <path className="draw-path" d="M10 170C40 120 80 70 170 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M45 125c-20 0-28-14-26-26 18 2 28 12 26 26ZM78 88c20-2 30-16 28-30-18 3-28 13-28 30Z" fill="currentColor" opacity=".22" stroke="currentColor" strokeWidth=".8" />
          <circle cx="58" cy="112" r="3" fill="currentColor" opacity=".35" />
        </svg>
        <svg className="cover-sprig cover-sprig-tr" viewBox="0 0 180 180" fill="none" aria-hidden="true">
          <path className="draw-path" d="M10 170C40 120 80 70 170 10" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M45 125c-20 0-28-14-26-26 18 2 28 12 26 26ZM78 88c20-2 30-16 28-30-18 3-28 13-28 30Z" fill="currentColor" opacity=".2" stroke="currentColor" strokeWidth=".8" />
        </svg>
        <svg className="cover-sprig cover-sprig-bl" viewBox="0 0 180 180" fill="none" aria-hidden="true">
          <path className="draw-path" d="M10 170C40 120 80 70 170 10" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M45 125c-20 0-28-14-26-26 18 2 28 12 26 26ZM78 88c20-2 30-16 28-30-18 3-28 13-28 30Z" fill="currentColor" opacity=".2" stroke="currentColor" strokeWidth=".8" />
        </svg>

        <div className="cover-heading">
          <h1 className="text-[clamp(44px,10vw,68px)] leading-tight [font-family:var(--font-script)]">
            {wedding.couple.display.split(' & ')[0]}
            <span className="mx-4 [font-family:var(--font-serif)] text-[#446E91]">&amp;</span>
            {wedding.couple.display.split(' & ')[1]}
          </h1>
        </div>
        <div className={`envelope-scene transition-[height] duration-[2200ms] motion-reduce:transition-none ${opened ? '!h-[600px]' : '!h-[260px]'}`}>
          <div
            className={`rising-card !bottom-[50px] !h-[380px] !left-[5%] !right-[5%] ${opened ? 'animate-[letter-emerge_3.2s_both]' : 'invisible'}`}
            aria-hidden={!opened}
          >
            <div className="arch-inner">
              <span className="tiny-leaf" aria-hidden="true" />
              {/* Ornament: hanging garland above arch card */}
              <svg className="arch-garland" viewBox="0 0 280 70" fill="none" aria-hidden="true">
                <path className="draw-path" d="M10 8c50 40 80 52 130 52s80-12 130-52" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                <path d="M140 60c4-8 10-12 18-12-3 8-9 13-18 15-9-2-15-7-18-15 8 0 14 4 18 12Z" fill="currentColor" opacity=".14" />
                <circle cx="140" cy="56" r="2.5" fill="currentColor" opacity=".35" />
                <path d="M80 42c-6 2-10 0-13-4 6-1 11 0 14 4M200 42c6 2 10 0 13-4-6-1-11 0-14 4" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" />
              </svg>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#446E91]">The wedding of</p>
              <h2 className="my-3 flex flex-col items-center text-[38px] leading-[0.9] [font-family:var(--font-script)]">
                <span>{wedding.couple.display.split(' & ')[0]}</span>
                <span className="text-[22px] leading-none text-[#446E91]">&amp;</span>
                <span>{wedding.couple.display.split(' & ')[1]}</span>
              </h2>
              <p className="text-base [font-family:var(--font-serif)]">{wedding.date.display}</p>
              <div className="mx-auto my-3 h-px w-12 bg-[#446E91]" />
              <p className="text-sm text-[#244768]">
                {wedding.events[1].title} · {wedding.date.time}
              </p>
              <div className="mt-4 rounded-xl border border-[#9DB1C9] bg-[#F7FAFF]/70 px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#244768]">Kepada Yth.</p>
                <p className="mt-1 text-xl font-semibold [font-family:var(--font-serif)] text-[#081F36]">{guestName}</p>
                <p className="text-xs italic text-[#244768]">Di tempat</p>
              </div>
            </div>
          </div>
          <div className="envelope">
            <div className="envelope-back" />
            <div className="envelope-lining" />
            <div className="envelope-pocket" />
            <div className="envelope-flap" />
            <button
              className="wax-seal"
              type="button"
              onClick={openInvitation}
              aria-label="Open invitation"
              disabled={opened}
              tabIndex={opened ? -1 : 0}
            >
              {/* Ornament: blue sparkles around seal */}
              <span className="seal-sparkles" aria-hidden="true">
                <Sparkle className="s1" /><Sparkle className="s2" /><Sparkle className="s3" />
                <Sparkle className="s4" /><Sparkle className="s5" /><Sparkle className="s6" />
              </span>
              <span>{wedding.couple.initials}</span>
            </button>
          </div>
        </div>
        <div className="mt-2 mb-4 text-center">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#244768]">Kepada Yth. Bapak/Ibu/Saudara/i</p>
          <p className="mt-1 text-2xl [font-family:var(--font-serif)] font-semibold text-[#081F36]">{guestName}</p>
        </div>
        {!opened && (
          <button
            className="paper-button !text-sm focus-visible:ring-2 focus-visible:ring-[#9DB1C9] focus-visible:ring-offset-4"
            type="button"
            onClick={openInvitation}
            aria-controls="invitation"
            aria-expanded={false}
          >
            Open Invitation <Icon name="arrow" size={18} />
          </button>
        )}
        <div className="mt-4 min-h-12" aria-live="polite">
          {revealed && (
            <a className="paper-button !text-sm focus-visible:ring-2 focus-visible:ring-[#9DB1C9] focus-visible:ring-offset-4" href="#invitation">
              Lihat Undangan <Icon name="arrow" size={18} />
            </a>
          )}
          {opened && !revealed && <p className="text-sm text-[#244768]">Membuka undangan…</p>}
        </div>
      </section>

      <div id="invitation" className={`invitation-content ${revealed ? 'is-revealed' : ''}`}>
        {/* Ornament: parallax side botanicals inside invitation */}
        <div className="invitation-parallax" ref={parallaxRef} aria-hidden="true">
          <svg className="parallax-leaf pl-left" viewBox="0 0 120 200" fill="none"><path d="M100 190C60 140 30 90 40 10" stroke="currentColor" strokeWidth="1"/><path d="M52 130c-22 0-32-14-30-28 20 2 32 13 30 28ZM70 85c20-2 30-16 28-30-18 3-28 13-28 30Z" fill="currentColor" opacity=".1"/></svg>
          <svg className="parallax-leaf pl-right" viewBox="0 0 120 200" fill="none"><path d="M100 190C60 140 30 90 40 10" stroke="currentColor" strokeWidth="1"/><path d="M52 130c-22 0-32-14-30-28 20 2 32 13 30 28ZM70 85c20-2 30-16 28-30-18 3-28 13-28 30Z" fill="currentColor" opacity=".1"/></svg>
        </div>
        <section className="music-card reveal" aria-label="Music player">
          <button
            className={`vinyl ${playing ? 'is-playing' : ''}`}
            onClick={toggleMusic}
            type="button"
            aria-label={playing ? 'Pause music' : 'Play music'}
          >
            <span className="vinyl-ring" />
            <span className="vinyl-label">
              <Icon name={playing ? 'pause' : 'play'} size={20} />
            </span>
          </button>
          <div className="music-copy">
            <span className="eyebrow">Now playing</span>
            <strong>{wedding.music.title}</strong>
            <small>{wedding.music.artist}</small>
          </div>
          <Icon name="volume" size={18} />
        </section>

        <section className="paper-card arch-card reveal">
          {/* Ornament: arch climbing botanicals */}
          <Botanical className="corner-botanical corner-left" />
          <Botanical className="corner-botanical corner-right" />
          <CornerOrnament className="tl" />
          <CornerOrnament className="tr" />
          <CornerOrnament className="bl" />
          <CornerOrnament className="br" />
          {/* extra side leaves */}
          <svg className="arch-side-leaf left" viewBox="0 0 60 140" fill="none" aria-hidden="true"><path className="draw-path" d="M50 135C25 100 15 60 20 5" stroke="currentColor" strokeWidth="1"/><path d="M28 90c-14 1-20-8-18-18 12 2 19 8 18 18ZM38 55c12-1 18-10 16-20-11 2-17 9-16 20Z" fill="currentColor" opacity=".2" stroke="currentColor" strokeWidth=".7"/></svg>
          <svg className="arch-side-leaf right" viewBox="0 0 60 140" fill="none" aria-hidden="true"><path className="draw-path" d="M50 135C25 100 15 60 20 5" stroke="currentColor" strokeWidth="1"/><path d="M28 90c-14 1-20-8-18-18 12 2 19 8 18 18ZM38 55c12-1 18-10 16-20-11 2-17 9-16 20Z" fill="currentColor" opacity=".2" stroke="currentColor" strokeWidth=".7"/></svg>
          <div className="section-heading">
            <Flourish />
            <h2>We’re getting married</h2>
          </div>
          <blockquote>{wedding.quote}</blockquote>
          <div className="couple-intro">
            <article>
              {/* Foto mempelai pria di atas nama script */}
              <ArchPortraitFrame
                src={wedding.couple.groom.photo}
                alt="Foto Syarif"
                order={0}
                variant="groom"
              />
              <p className="script-name">{wedding.couple.groom.firstName}</p>
              <h3>{wedding.couple.groom.fullName}</h3>
              <p className="couple-intro__parents">{wedding.couple.groom.parents}</p>
              {wedding.couple.groom.instagram && (
                <InstagramLink
                  username={wedding.couple.groom.instagram}
                  name={wedding.couple.groom.fullName}
                />
              )}
            </article>
            <span className="gold-ampersand">&</span>
            <article>
              {/* Foto mempelai wanita di atas nama script */}
              <ArchPortraitFrame
                src={wedding.couple.bride.photo}
                alt="Foto Tiara"
                order={1}
                variant="bride"
              />
              <p className="script-name">{wedding.couple.bride.firstName}</p>
              <h3>{wedding.couple.bride.fullName}</h3>
              <p className="couple-intro__parents">{wedding.couple.bride.parents}</p>
              {wedding.couple.bride.instagram && (
                <InstagramLink
                  username={wedding.couple.bride.instagram}
                  name={wedding.couple.bride.fullName}
                />
              )}
            </article>
          </div>
        </section>

        {guestInvitation && (
          <section className="qr-pass-section">
            <div className="qr-pass-card">
              <p className="eyebrow">Your invitation pass</p>
              <h2>Your QR pass</h2>
              <img
                src={qrImageUrl(invitationUrl(siteUrl, guestInvitation.slug), 300)}
                alt={`QR code for ${guestInvitation.name}`}
              />
              <p className="qr-pass-name">{guestInvitation.name}</p>
              <p className="qr-pass-status">
                {guestInvitation.isRedeemed ? 'Sudah ditukar' : 'Belum ditukar'}
              </p>
              <small>Harap bawa dan tunjukkan QR ini kepada panitia pada hari H untuk penukaran souvenir.</small>
            </div>
          </section>
        )}

        <section className="countdown-section reveal">
          {/* Ornament: subtle damask + side florals */}
          <div className="countdown-damask" aria-hidden="true" />
          <svg className="countdown-side-flower left" viewBox="0 0 80 160" fill="none" aria-hidden="true">
            <path className="draw-path" d="M70 150C40 110 20 70 30 10" stroke="currentColor" strokeWidth="1" />
            <path d="M38 95c-18 2-26-10-24-22 16 2 25 10 24 22ZM50 58c16-2 24-14 22-26-15 3-23 12-22 26Z" fill="currentColor" opacity=".14" stroke="currentColor" strokeWidth=".8" />
          </svg>
          <svg className="countdown-side-flower right" viewBox="0 0 80 160" fill="none" aria-hidden="true">
            <path className="draw-path" d="M70 150C40 110 20 70 30 10" stroke="currentColor" strokeWidth="1" />
            <path d="M38 95c-18 2-26-10-24-22 16 2 25 10 24 22ZM50 58c16-2 24-14 22-26-15 3-23 12-22 26Z" fill="currentColor" opacity=".14" stroke="currentColor" strokeWidth=".8" />
          </svg>
          <p className="eyebrow light">Counting down to forever</p>
          <h2>Save the date</h2>
          <div className="countdown-grid">
            {Object.entries(countdown).map(([label, value], i) => (
              <div key={label} data-stagger style={{ ['--stagger-i' as string]: i }}>
                <strong key={`${label}-${value}`} className="countdown-value" suppressHydrationWarning>{String(value).padStart(2, '0')}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <p>{wedding.date.display}</p>
        </section>

        <SectionDivider />
        <div className="section-floaters" aria-hidden="true">
          <svg className="floater f1" viewBox="0 0 32 32" fill="none"><path d="M16 4c2 4 6 6 10 6-4 2-7 5-10 10-3-5-6-8-10-10 4 0 8-2 10-6Z" fill="currentColor" opacity=".22" stroke="currentColor" strokeWidth=".8"/></svg>
          <svg className="floater f2" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" fill="currentColor" opacity=".2"/><circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth=".8" opacity=".35"/></svg>
          <svg className="floater f3" viewBox="0 0 32 32" fill="none"><path d="M16 4c2 4 6 6 10 6-4 2-7 5-10 10-3-5-6-8-10-10 4 0 8-2 10-6Z" fill="currentColor" opacity=".18" stroke="currentColor" strokeWidth=".8"/></svg>
        </div>
        <section className="section-wrap reveal">
          <div className="section-heading">
            <p className="eyebrow">Kindly join us</p>
            <h2>The celebration</h2>
          </div>
          <div className="event-grid">
            {wedding.events.map((event, index) => (
              <article className="paper-card event-card" key={event.title} data-stagger style={{ ['--stagger-i' as string]: index }}>
                {/* Ornament: lace corners + scalloped bottom */}
                <CornerOrnament className="tl" /><CornerOrnament className="tr" />
                <CornerOrnament className="bl" /><CornerOrnament className="br" />
                <span className="event-number">0{index + 1}</span>
                <Icon name={index === 0 ? 'rings' : 'glass'} size={30} />
                <h3>{event.title}</h3>
                <p className="event-day">{event.day}</p>
                <p className="event-time">{event.time}</p>
                <div className="hairline" />
                <strong>{event.venueName}</strong>
                <p>{event.address}</p>
                <p className="event-description">{event.description}</p>
                <div className="lace-border" aria-hidden="true" />
              </article>
            ))}
          </div>
          <div className="button-row">
            <a
              className="dark-button"
              href={wedding.venue.mapsUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="location" size={17} /> View Location
            </a>
            <a className="outline-button" href={calendarUrl} target="_blank" rel="noreferrer">
              <Icon name="calendar" size={17} /> Add to Calendar
            </a>
          </div>
        </section>

        <section className="gallery-section reveal">
          <div className="section-heading">
            <p className="eyebrow">Captured in time</p>
            <h2>Our little moments</h2>
          </div>
          <div className="polaroid-grid">
            {wedding.gallery.map((photo, index) => {
              const isLandscape = photo.width > photo.height
              // 1-2-2-2 layout: row 1 = wide landscape, every other row = two half-width portraits.
              const place = isLandscape ? 'wide' : 'half'
              return (
                <button
                  className={`polaroid polaroid--${place}${isLandscape ? ' polaroid--landscape' : ''}`}
                  key={photo.src}
                  type="button"
                  onClick={() => setLightbox(index)}
                  data-stagger
                  style={{ ['--stagger-i' as string]: index }}
                >
                  {/* Ornament: washi tape + small sprig on polaroid */}
                  <span className="washi-tape" aria-hidden="true" />
                  <span className="polaroid-sprig" aria-hidden="true">
                    <svg viewBox="0 0 40 40" fill="none"><path d="M5 35C12 24 22 14 35 5" stroke="currentColor" strokeWidth="1"/><path d="M14 26c-6 0-9-4-8-8 5 1 8 4 8 8ZM24 16c6-1 9-5 8-9-5 1-8 4-8 9Z" fill="currentColor" opacity=".18"/></svg>
                  </span>
                  <span className={`photo-frame${isLandscape ? ' photo-frame--landscape' : ''}`}>
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      sizes={isLandscape ? '100vw' : '50vw'}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: photo.objectPosition, objectFit: photo.objectFit }}
                    />
                  </span>
                </button>
              )
            })}
            {/* Ornament: dried flower near polaroids */}
            <svg className="dried-flower" viewBox="0 0 60 100" fill="none" aria-hidden="true">
              <path className="draw-path" d="M30 95V35M30 55c-10-5-16-14-14-24 8 3 13 9 14 18M30 45c8-6 12-14 10-22-7 3-11 8-10 17" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
              <circle cx="30" cy="28" r="6" stroke="currentColor" strokeWidth=".9" opacity=".5" />
              <circle cx="30" cy="28" r="2.5" fill="currentColor" opacity=".2" />
            </svg>
          </div>
        </section>

        <section className="section-wrap reveal">
          <div className="section-heading">
            <p className="eyebrow">Kehadiran Anda adalah hadiah bagi kami</p>
            <h2>Tanda Kasih</h2>
            <p className="heading-copy">
              Jika Anda ingin memberikan tanda kasih, kontribusi untuk langkah baru kami akan sangat
              kami hargai.
            </p>
          </div>
          <div className="gift-card">
            {/* Ornament: lace frame around gift card */}
            <CornerOrnament className="tl" /><CornerOrnament className="tr" />
            <CornerOrnament className="bl" /><CornerOrnament className="br" />
            <div className="gift-seal">
              <Icon name="gift" size={28} />
            </div>
            <p className="eyebrow">{wedding.bank.name}</p>
            <strong>{wedding.bank.accountNumber}</strong>
            <p>{wedding.bank.accountHolder}</p>
            <button className="copy-button" type="button" onClick={copyAccount}>
              <Icon name="copy" size={17} /> {copied ? 'Tersalin' : 'Salin rekening'}
            </button>
            <div className="hairline" />
            <p className="gift-address">
              <b>Pengiriman kado</b>
              <br />
              {wedding.giftAddress}
            </p>
          </div>
        </section>

        <section className="rsvp-section reveal">
          <div className="rsvp-intro">
            <p className="eyebrow light">Konfirmasi Kehadiran</p>
            <h2>Apakah Anda akan hadir?</h2>
            <p>
              Mohon konfirmasi sebelum {wedding.date.rsvpDeadline}. Kehadiran Anda sangat berarti
              bagi kami.
            </p>
          </div>
          <form id="rsvp-form" className="rsvp-form" action={handleSubmit}>
            {/* Ornament: small leaf at RSVP corners */}
            <svg className="rsvp-corner-leaf tl" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M6 42C14 30 24 18 42 6" stroke="currentColor" strokeWidth="1"/><path d="M16 30c-8 0-11-6-10-11 7 1 11 5 10 11Z" fill="currentColor" opacity=".15"/></svg>
            <svg className="rsvp-corner-leaf br" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M6 42C14 30 24 18 42 6" stroke="currentColor" strokeWidth="1"/><path d="M16 30c-8 0-11-6-10-11 7 1 11 5 10 11Z" fill="currentColor" opacity=".15"/></svg>
            <label>
              <span>Nama</span>
              <input
                name="name"
                type="text"
                defaultValue={guestName === 'Our Beloved Guest' ? '' : guestName}
                required
                minLength={2}
                maxLength={80}
                placeholder="Nama lengkap"
              />
              {formState?.errors?.name && (
                <small className="field-error">{formState.errors.name}</small>
              )}
            </label>
            <div className="form-row">
              <label>
                <span>Jumlah Tamu</span>
                <select name="guestCount" defaultValue="1">
                  {[1, 2, 3, 4, 5, 6].map((count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
                {formState?.errors?.guestCount && (
                  <small className="field-error">{formState.errors.guestCount}</small>
                )}
              </label>
              <label>
                <span>Kehadiran</span>
                <select name="attendance" defaultValue="" required>
                  <option value="" disabled>
                    Silakan pilih
                  </option>
                  <option value="attending">Insya Allah hadir</option>
                  <option value="declined">Maaf, tidak dapat hadir</option>
                </select>
                {formState?.errors?.attendance && (
                  <small className="field-error">{formState.errors.attendance}</small>
                )}
              </label>
            </div>
            <label>
              <span>Ucapan & Doa</span>
              <textarea
                name="message"
                maxLength={500}
                rows={4}
                placeholder="Tulis ucapan untuk mempelai..."
              />
            </label>
            <label className="honeypot" aria-hidden="true">
              Website
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
            <button className="submit-button" disabled={isPending} type="submit">
              {isPending ? 'Mengirim...' : 'Kirim Konfirmasi'} <Icon name="arrow" size={18} />
            </button>
            {formState && (
              <p
                className={`form-message ${formState.success ? 'success' : 'error'}`}
                role="status"
              >
                {formState.message}
              </p>
            )}
          </form>
        </section>

        <section className="guestbook-section reveal">
          <div className="section-heading">
            <p className="eyebrow">Ucapan dari orang terkasih</p>
            <h2>Buku Tamu</h2>
          </div>
          {wishes.length ? (
            <div className="wishes-grid">
              {wishes.map((wish) => (
                <article className="wish-card" key={wish.id}>
                  <span className="quote-mark">“</span>
                  <p>{wish.message}</p>
                  <footer>
                    <strong>{wish.name}</strong>
                    <time>
                      {new Intl.DateTimeFormat('en', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      }).format(new Date(wish.createdAt))}
                    </time>
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-wishes paper-card">
              <p>
                Jadilah yang pertama meninggalkan ucapan indah untuk mempelai melalui formulir RSVP
                di atas.
              </p>
            </div>
          )}
        </section>

        <section className="closing-section reveal">
          <p className="closing-signature">
            {wedding.couple.display.split(' & ')[0]} <span>&</span>{' '}
            {wedding.couple.display.split(' & ')[1]}
          </p>
          <small>
            {wedding.date.short} · {wedding.venue.city}
          </small>
        </section>
      </div>

      {lightbox !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
          onClick={() => setLightbox(null)}
        >
          <button type="button" onClick={() => setLightbox(null)} aria-label="Close photo">
            <Icon name="x" size={24} />
          </button>
          <figure onClick={(event) => event.stopPropagation()}>
            <img src={wedding.gallery[lightbox].src} alt={wedding.gallery[lightbox].alt} />
            <figcaption>Photo by {wedding.gallery[lightbox].credit}</figcaption>
          </figure>
        </div>
      )}
    </main>
  )
}




