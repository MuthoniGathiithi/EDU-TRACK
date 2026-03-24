import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getSession, formatDate } from '../data'
import { Header, Btn, Card, CardHeader, CardBody, Toast, Empty } from '../components/UI'
import styles from './ShareLinks.module.css'

export default function ShareLinks() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [toast, setToast] = useState('')
  const [copiedId, setCopiedId] = useState(null)

  useEffect(() => {
    const s = getSession(sessionId)
    if (s) setSession(s)
    else navigate('/')
  }, [sessionId])

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

  const getLink = (studentId) => {
    const base = window.location.origin + window.location.pathname.replace(/\/[^/]*$/, '')
    return `${window.location.origin}${window.location.pathname.split('#')[0]}#/report/${sessionId}/${studentId}`
  }

  const copyLink = async (studentId, name) => {
    await navigator.clipboard.writeText(getLink(studentId))
    setCopiedId(studentId)
    showToast(`Link for ${name} copied!`)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const copyAll = async () => {
    if (!session) return
    const text = session.students.map(s =>
      `${s.name}: ${getLink(s.id)}`
    ).join('\n')
    await navigator.clipboard.writeText(text)
    showToast('All links copied!')
  }

  const shareWhatsApp = (student) => {
    const link = getLink(student.id)
    const msg = encodeURIComponent(
      `Hello, please find ${student.name}'s class report for *${session.subject} - ${session.topic}* (${formatDate(session.date)}):\n\n${link}`
    )
    window.open(`https://wa.me/?text=${msg}`, '_blank')
  }

  const shareAllWhatsApp = () => {
    if (!session) return
    const lines = session.students.map(s => `• ${s.name}: ${getLink(s.id)}`).join('\n')
    const msg = encodeURIComponent(
      `Class Report — *${session.subject}: ${session.topic}*\n📅 ${formatDate(session.date)} | ${session.grade}\n\nStudent report links:\n${lines}`
    )
    window.open(`https://wa.me/?text=${msg}`, '_blank')
  }

  if (!session) return null

  return (
    <div>
      <Header right={
        <div style={{ display: 'flex', gap: 10 }}>
          <Btn variant="outline" size="sm" onClick={() => navigate(`/new?edit=${sessionId}`)}>✏️ Edit</Btn>
          <Btn variant="outline" size="sm" onClick={() => navigate('/')}>← Dashboard</Btn>
        </div>
      } />

      {/* Session summary banner */}
      <div className={styles.banner}>
        <div className={styles.bannerInner}>
          <div className={styles.bannerTag}>📎 Share Reports</div>
          <h1 className={styles.bannerTitle}>{session.topic}</h1>
          <div className={styles.bannerMeta}>
            <span>📚 {session.subject}</span>
            <span>🏫 {session.grade}</span>
            <span>📅 {session.day}, {formatDate(session.date)}</span>
            {session.time && <span>🕐 {session.time}</span>}
            <span>👩‍🎓 {session.students.length} students</span>
          </div>
        </div>
      </div>

      <div className={styles.container}>

        {/* Bulk actions */}
        <Card style={{ marginBottom: 24 }}>
          <CardHeader icon="📤" iconBg="#E2F6EF" title="Bulk Share" sub="Send all links at once" />
          <CardBody>
            <div className={styles.bulkRow}>
              <div className={styles.bulkInfo}>
                <strong>{session.students.length}</strong> student report links ready to share
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Btn variant="green" onClick={copyAll}>📋 Copy All Links</Btn>
                <Btn variant="whatsapp" onClick={shareAllWhatsApp}>
                  <span>💬</span> Share All via WhatsApp
                </Btn>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Per-student links */}
        <Card>
          <CardHeader icon="🔗" iconBg="#FDF4DC" title="Individual Student Links" sub="One unique link per student for parents" />
          <CardBody style={{ padding: '20px 26px' }}>
            {session.students.map((s, i) => (
              <div key={s.id} className={`${styles.linkRow} fade-up`} style={{ animationDelay: `${i * 0.05}s` }}>
                <div className={styles.linkNum}>{i + 1}</div>

                <div className={styles.linkStudent}>
                  <div className={styles.linkName}>{s.name}</div>
                  {s.admNo && <div className={styles.linkAdm}>Adm: {s.admNo}</div>}
                </div>

                <div className={styles.linkMeta}>
                  {s.marks && <span className={styles.chip}>📊 {s.marks}</span>}
                  {s.grade && <span className={styles.chip}>🅰️ {s.grade}</span>}
                  {s.behaviour && <span className={styles.chip}>⭐ {s.behaviour}</span>}
                </div>

                <div className={styles.linkUrl}>{getLink(s.id).replace('https://', '')}</div>

                <div className={styles.linkActions}>
                  <Btn
                    variant={copiedId === s.id ? 'green' : 'outline'}
                    size="xs"
                    onClick={() => copyLink(s.id, s.name)}
                  >
                    {copiedId === s.id ? '✓ Copied' : '📋 Copy'}
                  </Btn>
                  <Btn variant="whatsapp" size="xs" onClick={() => shareWhatsApp(s)}>
                    💬 WhatsApp
                  </Btn>
                  <Btn variant="ghost" size="xs" onClick={() => navigate(`/report/${sessionId}/${s.id}`)}>
                    👁 Preview
                  </Btn>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

      </div>

      <Toast message={toast} />
    </div>
  )
}
