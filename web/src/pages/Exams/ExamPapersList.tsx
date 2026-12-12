import { useQuery } from 'react-query'
import { FileText, ExternalLink } from 'lucide-react'
import { examApi, examPaperViewUrl } from '../../api/services'
import { useTheme } from '../../context/ThemeContext'

export default function ExamPapersList({ examId }: { examId: number }) {
  const { isDark } = useTheme()
  const { data: papers = [], isLoading } = useQuery(['exam-papers', examId], () => examApi.getPapers(examId), { select: res => res.data })

  const cardBg = isDark ? '#1f2937' : '#ffffff'
  const border = isDark ? '#374151' : '#e5e7eb'
  const text = isDark ? '#f9fafb' : '#111827'
  const muted = isDark ? '#9ca3af' : '#6b7280'

  if (isLoading) return <div style={{ color: muted, padding: '20px' }}>Loading papers...</div>
  if (papers.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: muted }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>🗂️</div>
        <p>No previous year papers uploaded yet. Check back soon!</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      {papers.map((p: any) => (
        <a key={p.id} href={examPaperViewUrl(p.id)} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
          <div style={{ backgroundColor: cardBg, borderRadius: '14px', padding: '18px 20px', border: `1px solid ${border}`, display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: isDark ? '#374151' : '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FileText style={{ width: '22px', height: '22px', color: '#dc2626' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: text, marginBottom: '4px' }}>{p.title}</h3>
              <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: muted }}>
                {p.year && <span style={{ color: '#16a34a', fontWeight: 700 }}>{p.year}</span>}
                {p.fileSize ? <span>PDF · {Math.max(1, Math.round(p.fileSize / 1024))} KB</span> : <span>PDF</span>}
              </div>
            </div>
            <ExternalLink style={{ width: '18px', height: '18px', color: muted, flexShrink: 0 }} />
          </div>
        </a>
      ))}
    </div>
  )
}
