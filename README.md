# Wedding Invitation (Standalone)

Folder ini sudah dipisahkan dari Figma Make. Stack: Next.js + Payload CMS + MySQL (XAMPP).

## Jalankan
1. Install dependency: `pnpm install` (atau `npm install`)
2. Pastikan MySQL XAMPP aktif dan DB `wedding_invitation` ada.
3. Copy `.env.example` ke `.env` lalu sesuaikan `DATABASE_URI` dan `PAYLOAD_SECRET`.
4. Build: `pnpm build`
5. Start: `pnpm start` (port 3001, basePath `/wedding-invitation-blue`)

## Akses
- Undangan: `http://localhost/wedding-invitation-blue/`
- Admin Payload: `http://localhost/wedding-invitation-blue/admin`
- Tamu personal: `http://localhost/wedding-invitation-blue/?to=slug-tamu`

## Catatan
- Apache XAMPP perlu proxy `/wedding-invitation-blue` ke `127.0.0.1:3001` (lihat config Apache Anda).
- `api/*.php` tetap dipakai untuk fallback RSVP/wishes lama bila dibutuhkan.
- Folder `node_modules` dan `.next` tidak perlu disertakan saat dipindah; install/build di device tujuan.
