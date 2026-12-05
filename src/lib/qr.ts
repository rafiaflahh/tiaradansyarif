export function invitationUrl(siteUrl: string, slug: string) {
  return `${siteUrl.replace(/\/$/, '')}/?to=${encodeURIComponent(slug)}`
}

export function qrImageUrl(data: string, size = 240) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${encodeURIComponent(data)}`
}
