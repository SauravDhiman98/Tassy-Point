import { useState } from 'react'
import { useQuery } from 'react-query'
import { ChevronDown } from 'lucide-react'
import { examApi } from '../../api/services'
import { useTheme } from '../../context/ThemeContext'

const parseJson = (str: string | null) => {
  if (!str) return null
  try { return JSON.parse(str) } catch { return null }
}

export default function ExamInfoSections({ examId }: { examId: number }) {
  const { isDark } = useTheme()
  const [expanded, setExpanded] = useState<number | null>(0)
  const { data: sections = [], isLoading } = useQuery(['exam-sections', examId], () => examApi.getSections(examId), { select: res => res.data })

  const cardBg = isDark ? '#1f2937' : '#ffffff'
  const border = isDark ? '#374151' : '#e5e7eb'
  const text = isDark ? '#f9fafb' : '#111827'
  const muted = isDark ? '#9ca3af' : '#6b7280'
  const tableBorder = isDark ? '#374151' : '#d1d5db'
  const tableHeaderBg = isDark ? '#1f2937' : '#f3f4f6'

  if (isLoading) return <div style={{ color: muted, padding: '20px' }}>Loading exam information...</div>
  if (sections.length === 0) {
    return (
      <div style={{ backgroundColor: cardBg, border: `1px solid ${border}`, borderRadius: '16px', padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
        <p style={{ color: muted, fontSize: '15px' }}>No exam information available yet for this exam.</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {isDark && (
        <style>{`
          .exam-doc-content { color: #f9fafb !important; background: transparent !important; }
          .exam-doc-content * { color: #e5e7eb !important; background-color: transparent !important; border-color: #374151 !important; }
          .exam-doc-content h1,.exam-doc-content h2,.exam-doc-content h3,.exam-doc-content h4 { color: #f9fafb !important; }
          .exam-doc-content a { color: #34d399 !important; }
          .exam-doc-content table { border-collapse: collapse !important; width: 100% !important; }
          .exam-doc-content th { background-color: #1f2937 !important; color: #f9fafb !important; border: 1px solid #374151 !important; padding: 8px 12px !important; }
          .exam-doc-content td { border: 1px solid #374151 !important; padding: 8px 12px !important; color: #e5e7eb !important; }
          .exam-doc-content strong, .exam-doc-content b { color: #f9fafb !important; }
        `}</style>
      )}
      {sections.map((section: any, idx: number) => {
        const headers = parseJson(section.tableHeaders) as string[] | null
        const rows = parseJson(section.tableRows) as string[][] | null
        const isOpen = expanded === idx
        return (
          <div key={section.id} style={{ backgroundColor: cardBg, border: `1px solid ${border}`, borderRadius: '14px', overflow: 'hidden' }}>
            <button
              onClick={() => setExpanded(isOpen ? null : idx)}
              style={{ width: '100%', padding: '16px 20px', backgroundColor: isDark ? '#1a2e3a' : '#e8f4f8', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span style={{ fontWeight: '700', fontSize: '15px', color: text }}>{section.title || section.sectionTitle}</span>
              <ChevronDown style={{ width: '18px', height: '18px', color: muted, transition: 'transform .25s', transform: isOpen ? 'rotate(180deg)' : 'none' }} />
            </button>
            {isOpen && section.sectionType === 'DOC' && section.description && (
              <div
                className={`prose prose-slate max-w-none ${isDark ? 'prose-invert' : ''} exam-doc-content`}
                style={{ padding: '24px', overflowX: 'auto', color: text }}
                dangerouslySetInnerHTML={{ __html: section.description }}
              />
            )}
            {isOpen && section.sectionType !== 'DOC' && section.description && (
              <div style={{ padding: '12px 20px 0', fontSize: '14px', color: text, lineHeight: '1.6' }}>{section.description}</div>
            )}
            {isOpen && section.sectionType !== 'DOC' && headers && rows && (
              <div style={{ padding: '16px 20px', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr>{headers.map((h, hi) => <th key={hi} style={{ padding: '10px 14px', textAlign: 'left', backgroundColor: tableHeaderBg, color: text, fontWeight: '700', border: `1px solid ${tableBorder}` }}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {rows.map((row, ri) => (
                      <tr key={ri} style={{ backgroundColor: ri % 2 === 0 ? 'transparent' : (isDark ? '#283747' : '#f9fafb') }}>
                        {row.map((cell, ci) => <td key={ci} style={{ padding: '10px 14px', border: `1px solid ${tableBorder}`, color: text, verticalAlign: 'top' }}>{cell}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
