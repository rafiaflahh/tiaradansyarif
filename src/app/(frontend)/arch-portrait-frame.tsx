type ArchFloralProps = {
  variant: 'groom' | 'bride'
}

/* Ornamen bunga line-art orisinal; dipakai di dua sudut bingkai dengan posisi berbeda. */
function ArchFloral({ variant }: ArchFloralProps) {
  return (
    <svg
      className={`arch-floral arch-floral--${variant}`}
      viewBox="0 0 180 220"
      fill="none"
      aria-hidden="true"
    >
      {/* Ranting utama dan cabang kecil */}
      <path className="floral-line" d="M22 204C45 156 78 111 134 42" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path className="floral-line" d="M70 128c18-5 32-18 38-38" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      <path className="floral-line" d="M96 94c-6 20-20 35-39 44" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />

      {/* Bunga besar dengan kelopak tipis */}
      <path className="floral-line" d="M130 26c-10-16-6-30 4-33 10 3 14 17 4 33Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path className="floral-line" d="M132 28c4-18 17-25 27-19 2 11-9 22-27 19Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path className="floral-line" d="M135 32c18-9 31-5 33 6-8 9-22 8-33-6Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path className="floral-line" d="M134 39c17 10 20 24 11 31-11-3-19-16-11-31Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path className="floral-line" d="M128 40c-2 18-14 25-24 19-2-11 8-21 24-19Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path className="floral-line" d="M125 34c-18-6-23-18-17-28 11-1 21 10 17 28Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <circle className="floral-line" cx="130" cy="34" r="6" stroke="currentColor" strokeWidth="1" />
      <circle className="floral-line" cx="130" cy="34" r="2" stroke="currentColor" strokeWidth="0.8" />

      {/* Daun berurat di sepanjang ranting */}
      <path className="floral-line" d="M53 167c-24-2-34-18-31-35 20 3 33 16 31 35Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path className="floral-line" d="M51 164c-8-11-17-18-27-22" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
      <path className="floral-line" d="M77 119c20-1 32-12 33-27-18 0-31 11-33 27Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path className="floral-line" d="M79 117c8-9 17-14 28-17" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
      <path className="floral-line" d="M96 94c-18-6-24-20-19-33 15 3 24 17 19 33Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path className="floral-line" d="M96 92c-5-9-10-15-18-20" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
      <path className="floral-line" d="M39 185c17 6 33 1 40-11-15-7-31-3-40 11Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path className="floral-line" d="M41 183c10 0 20-3 28-9" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
      <path className="floral-line" d="M34 188c-9-5-12-14-7-21 8 2 13 10 7 21Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  )
}

type ArchPortraitFrameProps = {
  src: string
  alt: string
  order?: number
  variant?: 'groom' | 'bride'
}

/* Bingkai arch minimalis: CSS menangani bentuk, SVG hanya ornamen bunga di belakang foto. */
export function ArchPortraitFrame({
  src,
  alt,
  order = 0,
  variant = 'groom',
}: ArchPortraitFrameProps) {
  return (
    <div
      className={`arch-portrait arch-portrait--${variant}`}
      style={{ ['--portrait-delay' as string]: `${order * 0.3}s` }}
    >
      <ArchFloral variant={variant} />
      <div className="arch-portrait__reveal">
        <div className="arch-frame">
          <div className="arch-frame__photo">
            <img src={src} alt={alt} width={600} height={800} loading="lazy" decoding="async" />
          </div>
        </div>
      </div>
    </div>
  )
}
