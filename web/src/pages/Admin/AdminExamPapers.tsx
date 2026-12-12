import { useState } from 'react'
import { useQuery, useQueryClient } from 'react-query'
import { Loader2, Trash2, Upload, FileText } from 'lucide-react'
import { examApi } from '../../api/services'

interface Props {
  examId: number
  examName: string
  isDark: boolean
}

export default function AdminExamPapers({ examId, examName, isDark }: Props) {
  const qc = useQueryClient()
  const [title, setTitle] = useState('')
  const [year, setYear] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const { data: papers = [], isLoading } = useQuery(['exam-papers', examId], () => examApi.getPapers(examId), { select: res => res.data })

  const cardBg = isDark ? '#1f2937' : '#ffffff'
  const border = isDark ? '#374151' : '#e5e7eb'
  const text = isDark ? '#f9fafb' : '#111827'
  const muted = isDark ? '#9ca3af' : '#6b7280'
  const inputStyle: React.CSSProperties = { padding: '8px 10px', borderRadius: '8px', border: `1px solid ${border}`, backgroundColor: isDark ? '#111827' : '#fff', color: text, fontSize: '13px' }

  const upload = async () => {
    if (!file || !title.trim()) { setMsg({ ok: false, text: 'Title and a PDF file are required' }); return }
    setSaving(true); setMsg(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('title', title.trim())
      if (year.trim()) fd.append('year', year.trim())
      await examApi.uploadPaper(examId, fd)
      setTitle(''); setYear(''); setFile(null)
      setMsg({ ok: true, text: 'Paper uploaded' })
      qc.invalidateQueries(['exam-papers', examId])
    } catch (e: any) {
      setMsg({ ok: false, text: e?.response?.data?.message || 'Upload failed' })
    } finally { setSaving(false) }
  }

  const remove = async (id: number, name: string) => {
    if (!confirm(`Delete paper "${name}"?`)) return
    try {
      await examApi.deletePaper(id)
      qc.invalidateQueries(['exam-papers', examId])
    } catch (e: any) { setMsg({ ok: false, text: e?.response?.data?.message || 'Delete failed' }) }
  }

  return (
    <div style={{ backgroundColor: cardBg, borderRadius: '12px', border: `1px solid ${border}`, overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: `1px solid ${border}` }}>
        <span style={{ fontWeight: 700, fontSize: '15px', color: text }}>🗂️ Previous Year Papers — {examName}</span>
        <p style={{ fontSize: '13px', color: muted, marginTop: '4px' }}>Upload PDF question papers. Students see them in the "Previous Papers" tab of this exam.</p>
      </div>

      <div style={{ padding: '16px 20px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', borderBottom: `1px solid ${border}` }}>
        <input style={{ ...inputStyle, flex: '2 1 200px' }} placeholder="Title (e.g. IBPS AFO Prelims 2023)" value={title} onChange={e => setTitle(e.target.value)} />
        <input style={{ ...inputStyle, width: '90px' }} placeholder="Year" type="number" value={year} onChange={e => setYear(e.target.value)} />
        <input style={{ fontSize: '12px', color: text, flex: '1 1 180px' }} type="file" accept="application/pdf,.pdf" key={file ? file.name : 'empty'} onChange={e => setFile(e.target.files?.[0] || null)} />
        <button onClick={upload} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: saving ? 'default' : 'pointer', backgroundColor: '#16a34a', color: '#fff', fontWeight: 600, fontSize: '13px', opacity: saving ? 0.7 : 1 }}>
          {saving ? <Loader2 style={{ width: '14px', height: '14px', animation: 'spin 1s linear infinite' }} /> : <Upload style={{ width: '14px', height: '14px' }} />}
          {saving ? 'Uploading...' : 'Upload'}
        </button>
        {msg && <span style={{ fontSize: '13px', fontWeight: 600, color: msg.ok ? '#16a34a' : '#dc2626', flexBasis: '100%' }}>{msg.text}</span>}
      </div>

      {isLoading && <p style={{ padding: '16px 20px', color: muted, fontSize: '14px' }}>Loading...</p>}
      {!isLoading && papers.length === 0 && <p style={{ padding: '16px 20px', color: muted, fontSize: '14px' }}>No papers uploaded yet.</p>}
      {papers.map((p: any) => (
        <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', borderTop: `1px solid ${border}` }}>
          <FileText style={{ width: '18px', height: '18px', color: '#dc2626', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: text }}>{p.title}</div>
            <div style={{ fontSize: '12px', color: muted }}>{p.year ? `${p.year} · ` : ''}{p.fileName}{p.fileSize ? ` · ${Math.max(1, Math.round(p.fileSize / 1024))} KB` : ''}</div>
          </div>
          <button onClick={() => remove(p.id, p.title)} title="Delete paper" style={{ padding: '6px 10px', border: '1px solid #fca5a5', borderRadius: '7px', backgroundColor: cardBg, cursor: 'pointer', color: '#dc2626' }}>
            <Trash2 style={{ width: '14px', height: '14px' }} />
          </button>
        </div>
      ))}
    </div>
  )
}
