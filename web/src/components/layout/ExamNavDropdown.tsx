import { useEffect, useRef, useState } from 'react'
import { isImageIcon } from '../../utils/icon'
import { Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { ChevronDown } from 'lucide-react'
import { examApi } from '../../api/services'

interface Props {
  label: string
  to: string
  // Builds the destination for a specific exam
  examLink: (examId: number) => string
  isActive: boolean
  isDark: boolean
  variant?: 'desktop' | 'mobile'
  onNavigate?: () => void
}

const STYLES = `
@keyframes navDropIn { from { opacity: 0; transform: translateY(-8px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes navItemIn { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: translateX(0); } }
.nav-exam-item { transition: background-color .15s ease, padding-left .15s ease, color .15s ease; }
.nav-exam-item:hover { padding-left: 18px !important; }
`

export default function ExamNavDropdown({ label, to, examLink, isActive, isDark, variant = 'desktop', onNavigate }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { data: exams = [], isLoading } = useQuery('exams', examApi.getAll, { select: res => res.data, staleTime: 5 * 60 * 1000 })

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  const cancelClose = () => { if (closeTimer.current) clearTimeout(closeTimer.current) }
  const hoverOpen = () => { cancelClose(); setOpen(true) }
  const hoverClose = () => { cancelClose(); closeTimer.current = setTimeout(() => setOpen(false), 150) }
  const go = () => { setOpen(false); onNavigate?.() }

  const text = isDark ? '#d1d5db' : '#374151'
  const hoverBg = isDark ? '#374151' : '#f0fdf4'
  const border = isDark ? '#374151' : '#e5e7eb'

  const items = isLoading
    ? <div style={{ padding: '12px 16px', fontSize: '13px', color: isDark ? '#9ca3af' : '#6b7280' }}>Loading exams...</div>
    : exams.length === 0
      ? <div style={{ padding: '12px 16px', fontSize: '13px', color: isDark ? '#9ca3af' : '#6b7280' }}>No exams available</div>
      : exams.map((exam: any, i: number) => (
        <Link
          key={exam.id}
          to={examLink(exam.id)}
          onClick={go}
          className="nav-exam-item"
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = hoverBg)}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 14px', fontSize: '14px', color: text, textDecoration: 'none', animation: `navItemIn .25s ease ${Math.min(i, 12) * 35}ms both` }}
        >
          {isImageIcon(exam.icon)
            ? <img src={exam.icon} alt="" style={{ width: '22px', height: '22px', objectFit: 'contain', flexShrink: 0 }} />
            : exam.icon && <span style={{ width: '22px', textAlign: 'center', flexShrink: 0 }}>{exam.icon}</span>}
          <span style={{ flex: 1 }}>{exam.name}</span>
        </Link>
      ))

  const chevron = <ChevronDown style={{ width: '14px', height: '14px', transition: 'transform .25s ease', transform: open ? 'rotate(180deg)' : 'rotate(0)' }} />

  if (variant === 'mobile') {
    return (
      <div>
        <style>{STYLES}</style>
        <div style={{ display: 'flex', alignItems: 'center', borderLeft: isActive ? '3px solid #16a34a' : '3px solid transparent', paddingLeft: '10px' }}>
          <Link to={to} onClick={go} style={{ flex: 1, padding: '8px 0', color: isActive ? '#16a34a' : text, fontWeight: isActive ? 700 : 500 }}>{label}</Link>
          <button type="button" aria-label={`Toggle ${label} list`} aria-expanded={open} onClick={() => setOpen(o => !o)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: text, padding: '8px' }}>{chevron}</button>
        </div>
        <div style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', transition: 'grid-template-rows .3s ease', marginLeft: '16px' }}>
          <div style={{ overflow: 'hidden' }}>{open && items}</div>
        </div>
      </div>
    )
  }

  return (
    <div ref={ref} style={{ position: 'relative' }} onMouseEnter={hoverOpen} onMouseLeave={hoverClose}>
      <style>{STYLES}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        <Link
          to={to}
          onClick={() => setOpen(false)}
          style={{ color: isActive ? '#16a34a' : text, fontWeight: isActive ? 700 : 500, whiteSpace: 'nowrap', fontSize: '14px', borderBottom: isActive ? '2px solid #16a34a' : '2px solid transparent', paddingBottom: '2px', transition: 'all 0.15s' }}
          className="hover:text-green-600 transition-colors"
        >{label}</Link>
        <button type="button" aria-label={`Toggle ${label} list`} aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(o => !o)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: isActive ? '#16a34a' : text, display: 'flex', padding: '2px' }}>{chevron}</button>
      </div>
      {open && (
        <div
          role="menu"
          style={{ position: 'absolute', top: '100%', left: '-12px', marginTop: '10px', minWidth: '240px', maxHeight: '70vh', overflowY: 'auto', backgroundColor: isDark ? '#1f2937' : '#ffffff', border: `1px solid ${border}`, borderRadius: '12px', boxShadow: '0 12px 30px rgba(0,0,0,0.18)', padding: '6px 0', zIndex: 60, transformOrigin: 'top left', animation: 'navDropIn .2s ease both' }}
        >
          {/* bridges the gap so hover isn't lost between trigger and panel */}
          <div style={{ position: 'absolute', top: '-12px', left: 0, right: 0, height: '12px' }} />
          {items}
        </div>
      )}
    </div>
  )
}
