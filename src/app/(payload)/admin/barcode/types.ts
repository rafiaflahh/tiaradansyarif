export type BarcodeGuest = {
  id: string
  name: string
  slug: string
  code: string
  phone: string
  category: string
  isRedeemed: boolean
  redeemedAt: string | null
  qrUrl: string
  inviteUrl: string
}

export type BarcodePageData = {
  guests: BarcodeGuest[]
  totalDocs: number
  redeemedDocs: number
  page: number
  totalPages: number
  pageSize: number
  search: string
}

export type VerifiedGuest = Pick<
  BarcodeGuest,
  'id' | 'name' | 'code' | 'phone' | 'category' | 'isRedeemed' | 'redeemedAt'
>

export type VerifyGuestResult = {
  success: boolean
  message: string
  guest?: VerifiedGuest
}
