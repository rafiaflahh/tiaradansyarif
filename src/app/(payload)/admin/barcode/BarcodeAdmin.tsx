'use client'

import type { Html5Qrcode } from 'html5-qrcode'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  redeemBarcode,
  setGuestRedeemStatus,
  type RedeemState,
} from '@/app/(frontend)/actions'
import type { BarcodeGuest, BarcodePageData } from './types'

const card: React.CSSProperties = {
  background: '#fff',
  borderRadius: 12,
  border: '1px solid rgba(8,31,54,.12)',
  padding: 20,
  marginBottom: 20,
}

const input: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid rgba(8,31,54,.25)',
  boxSizing: 'border-box',
}

const button = (background: string): React.CSSProperties => ({
  padding: '10px 16px',
  borderRadius: 8,
  border: 'none',
  background,
  color: '#fff',
  cursor: 'pointer',
  fontWeight: 600,
})

const smallButton = (background: string): React.CSSProperties => ({
  padding: '6px 12px',
  borderRadius: 6,
  border: 'none',
  background,
  color: '#fff',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 13,
})

const errorBox: React.CSSProperties = {
  marginTop: 12,
  padding: '10px 14px',
  borderRadius: 8,
  background: 'rgba(180,35,24,.08)',
  border: '1px solid rgba(180,35,24,.3)',
  color: '#b42318',
  fontSize: 14,
}

const statusPill = (redeemed: boolean): React.CSSProperties => ({
  padding: '4px 10px',
  borderRadius: 999,
  background: redeemed ? 'rgba(31,122,77,.12)' : 'rgba(180,83,9,.12)',
  color: redeemed ? '#1f7a4d' : '#b45309',
})

function describeCameraError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? '')
  if (/permission|notallowed|denied/i.test(message)) {
    return 'Izin kamera ditolak. Klik ikon kamera di address bar browser, pilih "Izinkan", lalu coba lagi. Sementara itu gunakan pencarian dan verifikasi manual di bawah.'
  }
  if (/notfound|devicesnotfound|no camera|overconstrained/i.test(message)) {
    return 'Kamera tidak ditemukan. Pastikan kamera terpasang dan tidak sedang dipakai aplikasi lain. Gunakan pencarian dan verifikasi manual di bawah.'
  }
  if (/notreadable|trackstart|in use|readable/i.test(message)) {
    return 'Kamera sedang dipakai aplikasi lain atau tidak bisa dibaca. Tutup aplikasi lain yang memakai kamera, lalu coba lagi. Gunakan pencarian dan verifikasi manual di bawah.'
  }
  if (/secure|https/i.test(message)) {
    return 'Kamera hanya bisa diakses lewat HTTPS atau http://localhost. Buka admin lewat alamat tersebut, lalu coba lagi. Gunakan pencarian dan verifikasi manual di bawah.'
  }
  return `Kamera tidak dapat dimulai${
    message ? ` (${message.slice(0, 140)})` : ''
  }. Gunakan pencarian dan verifikasi manual di bawah.`
}

export default function BarcodeAdmin({ data }: { data: BarcodePageData }) {
  const [rows, setRows] = useState<BarcodeGuest[]>(data.guests)
  const [counts, setCounts] = useState({
    total: data.totalDocs,
    redeemed: data.redeemedDocs,
  })
  const [scanning, setScanning] = useState(false)
  const [starting, setStarting] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [manualToken, setManualToken] = useState('')
  const [result, setResult] = useState<RedeemState | null>(null)
  const scannerRef = useRef<Html5Qrcode | null>(null)

  useEffect(() => {
    setRows(data.guests)
    setCounts({ total: data.totalDocs, redeemed: data.redeemedDocs })
  }, [data.guests, data.totalDocs, data.redeemedDocs])

  const applyGuestUpdate = useCallback(
    (guestId: string, previous: boolean, next: boolean, redeemedAt?: string | null) => {
      if (previous === next) return
      setRows((current) =>
        current.map((row) =>
          row.id === guestId
            ? { ...row, isRedeemed: next, redeemedAt: next ? redeemedAt ?? new Date().toISOString() : null }
            : row,
        ),
      )
      setCounts((current) => {
        const redeemed = Math.max(
          0,
          Math.min(current.total, current.redeemed + (next ? 1 : -1)),
        )
        return { ...current, redeemed }
      })
    },
    [],
  )

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current
    scannerRef.current = null
    if (scanner) {
      try {
        await scanner.stop()
      } catch {}
      try {
        scanner.clear()
      } catch {}
    }
    setScanning(false)
  }, [])

  const applyRedeemResult = useCallback(
    (data: RedeemState, previous: boolean) => {
      setResult(data)
      if (data.success && data.guest?.id) {
        applyGuestUpdate(data.guest.id, previous, true, data.guest.redeemedAt)
      }
    },
    [applyGuestUpdate],
  )

  const handleRedeem = useCallback(
    async (token: string) => {
      const clean = token.trim()
      if (!clean) return
      setBusy(true)
      setResult(null)
      try {
        const data = (await redeemBarcode(clean)) as RedeemState
        applyRedeemResult(data, false)
      } catch {
        setResult({ success: false, message: 'Gagal memverifikasi. Silakan coba lagi.' })
      } finally {
        setBusy(false)
      }
    },
    [applyRedeemResult],
  )

  const handleToggleStatus = useCallback(
    async (guest: BarcodeGuest) => {
      const next = !guest.isRedeemed
      setBusyId(guest.id)
      setResult(null)
      try {
        const data = (await setGuestRedeemStatus(guest.id, next)) as RedeemState
        setResult(data)
        if (data.success) {
          applyGuestUpdate(
            guest.id,
            guest.isRedeemed,
            next,
            next ? data.guest?.redeemedAt : null,
          )
        }
      } catch {
        setResult({ success: false, message: 'Gagal mengubah status. Silakan coba lagi.' })
      } finally {
        setBusyId(null)
      }
    },
    [applyGuestUpdate],
  )

  const handleScan = useCallback(
    (decodedText: string) => {
      let token = decodedText.trim()
      try {
        const url = new URL(decodedText, window.location.origin)
        token = url.searchParams.get('to') || token
      } catch {}
      void stopScanner()
      if (token) void handleRedeem(token)
    },
    [handleRedeem, stopScanner],
  )

  const startScanner = useCallback(async () => {
    if (scanning || starting) return
    setCameraError(null)

    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setCameraError(
        'Kamera diblokir browser karena halaman ini tidak memakai HTTPS. Buka admin lewat https://... atau http://localhost, lalu coba lagi. Sementara itu gunakan pencarian dan verifikasi manual di bawah.',
      )
      return
    }

    setStarting(true)
    const win = window as typeof window & {
      Html5Qrcode?: typeof import('html5-qrcode').Html5Qrcode
    }

    try {
      let Scanner = win.Html5Qrcode
      if (!Scanner) {
        const module = await import('html5-qrcode')
        Scanner = module.Html5Qrcode
        win.Html5Qrcode = Scanner
      }

      const element = document.getElementById('qr-reader')
      if (!element) throw new Error('Elemen kamera tidak ditemukan.')
      element.innerHTML = ''

      const scanner = new Scanner('qr-reader', { verbose: false })
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          void handleScan(decodedText)
        },
        () => {},
      )
      setScanning(true)
    } catch (error) {
      try {
        scannerRef.current?.clear()
      } catch {}
      scannerRef.current = null
      setScanning(false)
      setCameraError(describeCameraError(error))
    } finally {
      setStarting(false)
    }
  }, [handleScan, scanning, starting])

  useEffect(
    () => () => {
      const scanner = scannerRef.current
      scannerRef.current = null
      if (scanner) {
        scanner
          .stop()
          .catch(() => {})
          .finally(() => {
            try {
              scanner.clear()
            } catch {}
          })
      }
    },
    [],
  )

  const redeemCount = Math.max(0, Math.min(counts.total, counts.redeemed))
  const searchSuffix = data.search ? `&search=${encodeURIComponent(data.search)}` : ''

  return (
    <div style={{ maxWidth: 1100, padding: '24px 20px 60px' }}>
      <h1 style={{ margin: 0 }}>Scan QR & Status Tamu</h1>
      <p style={{ color: '#244768', marginTop: 6 }}>
        Pindai QR tamu atau cari nama/kode tamu secara manual untuk menandai tiket/souvenir
        sudah ditukar. Status juga bisa diubah kembali lewat daftar di bawah.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))',
          gap: 12,
          margin: '20px 0',
        }}
      >
        <div style={card}>
          <div style={{ fontSize: 12, color: '#244768' }}>Total Tamu</div>
          <strong style={{ fontSize: 28 }}>{counts.total}</strong>
        </div>
        <div style={card}>
          <div style={{ fontSize: 12, color: '#244768' }}>Sudah Ditukar</div>
          <strong style={{ fontSize: 28, color: '#1f7a4d' }}>{redeemCount}</strong>
        </div>
        <div style={card}>
          <div style={{ fontSize: 12, color: '#244768' }}>Belum Ditukar</div>
          <strong style={{ fontSize: 28, color: '#b45309' }}>
            {counts.total - redeemCount}
          </strong>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))',
          gap: 20,
        }}
      >
        <div style={card}>
          <h2 style={{ marginTop: 0 }}>Kamera Scanner</h2>
          <div id="qr-reader" style={{ width: '100%', maxWidth: 480 }} />
          {cameraError && <div style={errorBox}>{cameraError}</div>}
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button
              type="button"
              style={button('#1f7a4d')}
              onClick={() => void startScanner()}
              disabled={starting || scanning || busy}
            >
              {starting ? 'Menyiapkan…' : 'Mulai Scan'}
            </button>
            <button
              type="button"
              style={button('#b42318')}
              onClick={() => void stopScanner()}
              disabled={!scanning}
            >
              Stop Scan
            </button>
          </div>
          <div style={{ marginTop: 20 }}>
            <label htmlFor="manual-token">Verifikasi manual (token / kode tamu)</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                id="manual-token"
                style={input}
                value={manualToken}
                onChange={(event) => setManualToken(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && manualToken.trim()) {
                    event.preventDefault()
                    void handleRedeem(manualToken.trim())
                  }
                }}
                placeholder="contoh: budi-santoso atau A1B2C3D4"
              />
              <button
                type="button"
                style={button('#446E91')}
                onClick={() => manualToken.trim() && void handleRedeem(manualToken.trim())}
                disabled={busy || !manualToken.trim()}
              >
                Tukar
              </button>
            </div>
            <p style={{ color: '#244768', fontSize: 13, marginBottom: 0 }}>
              Token bisa berupa nama undangan (slug) atau kode check-in 8 karakter yang tertera
              di daftar tamu.
            </p>
          </div>
        </div>

        <div style={card}>
          <h2 style={{ marginTop: 0 }}>Hasil Verifikasi</h2>
          {!result && <p style={{ color: '#244768' }}>Belum ada hasil verifikasi.</p>}
          {result && (
            <div
              style={{
                borderLeft: `4px solid ${result.success ? '#1f7a4d' : '#b42318'}`,
                paddingLeft: 14,
              }}
            >
              <strong style={{ color: result.success ? '#1f7a4d' : '#b42318' }}>
                {result.message}
              </strong>
              {result.guest && (
                <table style={{ width: '100%', marginTop: 12, fontSize: 14 }}>
                  <tbody>
                    <tr>
                      <td style={{ color: '#244768' }}>Nama</td>
                      <td>{result.guest.name}</td>
                    </tr>
                    {result.guest.phone && (
                      <tr>
                        <td style={{ color: '#244768' }}>Telepon</td>
                        <td>{result.guest.phone}</td>
                      </tr>
                    )}
                    {result.guest.category && (
                      <tr>
                        <td style={{ color: '#244768' }}>Kategori</td>
                        <td>{result.guest.category}</td>
                      </tr>
                    )}
                    <tr>
                      <td style={{ color: '#244768' }}>Status</td>
                      <td>
                        <span style={statusPill(Boolean(result.guest.isRedeemed))}>
                          {result.guest.isRedeemed ? 'Sudah ditukar' : 'Belum ditukar'}
                        </span>
                      </td>
                    </tr>
                    {result.guest.redeemedAt && (
                      <tr>
                        <td style={{ color: '#244768' }}>Waktu</td>
                        <td>{new Date(result.guest.redeemedAt).toLocaleString('id-ID')}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          )}
          {busy && <p style={{ color: '#244768' }}>Memverifikasi…</p>}
        </div>
      </div>

      <div style={card}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <div>
            <h2 style={{ marginTop: 0, marginBottom: 6 }}>Status Tamu</h2>
            <p style={{ color: '#244768', margin: 0, fontSize: 14 }}>
              Cari tamu lalu ubah statusnya secara manual jika kamera tidak bisa membaca QR.
            </p>
          </div>
          <form method="get" style={{ display: 'flex', gap: 8, minWidth: 300 }}>
            <input
              type="search"
              name="search"
              defaultValue={data.search}
              style={input}
              placeholder="Cari nama, token, atau kode…"
            />
            <button type="submit" style={button('#446E91')}>
              Cari
            </button>
            {data.search && (
              <a
                href="?"
                style={{
                  alignSelf: 'center',
                  color: '#446E91',
                  fontSize: 14,
                  whiteSpace: 'nowrap',
                }}
              >
                Reset
              </a>
            )}
          </form>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr
                style={{
                  textAlign: 'left',
                  borderBottom: '1px solid rgba(8,31,54,.15)',
                }}
              >
                <th style={{ padding: 8 }}>QR</th>
                <th style={{ padding: 8 }}>Nama</th>
                <th style={{ padding: 8 }}>Token</th>
                <th style={{ padding: 8 }}>Kode</th>
                <th style={{ padding: 8 }}>Status</th>
                <th style={{ padding: 8 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((guest) => (
                <tr
                  key={guest.id}
                  style={{ borderBottom: '1px solid rgba(8,31,54,.08)' }}
                >
                  <td style={{ padding: 8 }}>
                    <img
                      src={guest.qrUrl}
                      alt={`QR ${guest.name}`}
                      width={64}
                      height={64}
                    />
                  </td>
                  <td style={{ padding: 8 }}>{guest.name}</td>
                  <td style={{ padding: 8, fontFamily: 'monospace' }}>{guest.slug}</td>
                  <td style={{ padding: 8, fontFamily: 'monospace' }}>{guest.code}</td>
                  <td style={{ padding: 8 }}>
                    <span style={statusPill(guest.isRedeemed)}>
                      {guest.isRedeemed ? 'Sudah ditukar' : 'Belum ditukar'}
                    </span>
                  </td>
                  <td style={{ padding: 8 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        style={smallButton(guest.isRedeemed ? '#b42318' : '#1f7a4d')}
                        onClick={() => void handleToggleStatus(guest)}
                        disabled={busyId === guest.id}
                      >
                        {busyId === guest.id
                          ? 'Menyimpan…'
                          : guest.isRedeemed
                            ? 'Batalkan'
                            : 'Tandai ditukar'}
                      </button>
                      <a
                        href={guest.qrUrl}
                        download={`qr-${guest.slug}.png`}
                        style={{ alignSelf: 'center', fontSize: 13 }}
                      >
                        Download QR
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td
                    colSpan={6}
                    style={{ padding: 16, textAlign: 'center', color: '#244768' }}
                  >
                    {data.search
                      ? 'Tamu tidak ditemukan. Coba kata kunci lain.'
                      : 'Belum ada tamu. Tambahkan data tamu di menu Guests.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {data.totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              justifyContent: 'flex-end',
              marginTop: 14,
              fontSize: 14,
            }}
          >
            {data.page > 1 ? (
              <a href={`?page=${data.page - 1}${searchSuffix}`}>‹ Sebelumnya</a>
            ) : (
              <span style={{ color: '#9aa8b6' }}>‹ Sebelumnya</span>
            )}
            <span>
              Halaman {data.page} dari {data.totalPages}
            </span>
            {data.page < data.totalPages ? (
              <a href={`?page=${data.page + 1}${searchSuffix}`}>Berikutnya ›</a>
            ) : (
              <span style={{ color: '#9aa8b6' }}>Berikutnya ›</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
