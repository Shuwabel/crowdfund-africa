import { ImageResponse } from 'next/og'

export const alt = 'FundAfrica: see where every gift goes'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function PreviewImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 96, background: '#f6f3ec', color: '#17222b' }}>
        <svg width="132" height="132" viewBox="0 0 22 22" fill="none">
          <path d="M2 5h18M2 11h13M2 17h8" stroke="#11596a" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="18.5" cy="17" r="2" fill="#8f5a0a" />
        </svg>
        <div style={{ marginTop: 40, fontSize: 104 }}>FundAfrica</div>
        <div style={{ marginTop: 12, fontSize: 48, color: '#44525d' }}>See where every gift goes</div>
      </div>
    ),
    size
  )
}
