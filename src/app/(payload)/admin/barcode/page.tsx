import { redirect } from 'next/navigation'
import BarcodeAdmin from './BarcodeAdmin'
import { getBarcodeAdminContext, getBarcodePageData } from './data'

type Args = {
  searchParams: Promise<{
    page?: string
    search?: string
  }>
}

export default async function BarcodePage({ searchParams }: Args) {
  const context = await getBarcodeAdminContext()
  if (!context) redirect('/admin')

  const params = await searchParams
  const page = Number(params.page) || 1
  const data = await getBarcodePageData(context, page, params.search || '')

  return <BarcodeAdmin data={data} />
}
