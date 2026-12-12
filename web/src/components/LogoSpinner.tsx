interface Props {
  size?: number
  label?: string
  fullScreen?: boolean
  dark?: boolean
}

/** Brand spinner: the Tassy Point logo inside a rotating ring. */
export default function LogoSpinner({ size = 56, label, fullScreen = false, dark = false }: Props) {
  const ring = Math.max(3, Math.round(size / 14))
  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `${ring}px solid ${dark ? '#374151' : '#e5e7eb'}`, borderTopColor: '#16a34a', animation: 'logoSpin 0.9s linear infinite' }} />
        <img src="/logo.png" alt="Tassy Point" style={{ position: 'absolute', inset: ring + 4, width: size - 2 * (ring + 4), height: size - 2 * (ring + 4), objectFit: 'contain', borderRadius: '50%', background: '#194552', animation: 'logoPulse 1.8s ease-in-out infinite' }} />
      </div>
      {label && <p style={{ color: dark ? '#9ca3af' : '#6b7280', fontSize: 14, margin: 0 }}>{label}</p>}
      <style>{`@keyframes logoSpin { to { transform: rotate(360deg); } } @keyframes logoPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(0.92); } }`}</style>
    </div>
  )
  if (!fullScreen) return content
  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: dark ? '#111827' : '#f9fafb', zIndex: 9999 }}>
      {content}
    </div>
  )
}
