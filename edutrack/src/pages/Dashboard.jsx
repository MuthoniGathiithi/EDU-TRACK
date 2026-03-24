import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSessions, deleteSession, formatDate, DAYS } from '../data'
import { Header, Btn, Empty, Toast } from '../components/UI'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [toast, setToast] = useState('')

  useEffect(() => { setSessions(getSessions()) }, [])

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2800) }

  const handleDelete = (id, e) => {
    e.stopPropagation()
    if (!confirm('Delete this session and all its student data?')) return
    deleteSession(id)
    setSessions(getSessions())
    showToast('Session deleted')
  }

  const totalStudents = sessions.reduce((a, s) => a + (s.students?.length || 0), 0)

  return (
    <div>
      <Header right={
        <Btn variant="gold" size="sm" onClick={() => navigate('/new')}>+ New Report</Btn>
      } />

      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroTag}>📋 Class Report System</div>
          <h1 className={styles.heroTitle}>Welcome, Teacher</h1>
          <p className={styles.heroSub}>Create session reports, record student progress and share with parents in one click.</p>
          <Btn variant="gold" onClick={() => navigate('/new')}>+ Create New Report</Btn>
        </div>
        <div className={styles.heroDecor}>📚</div>
      </div>

      <div className={styles.container}>

        {/* Stats */}
        <div className={styles.statsRow}>
          {[
            { icon: '🗂️', value: sessions.length, label: 'Sessions Created' },
            { icon: '👩‍🎓', value: totalStudents, label: 'Students Tracked' },
            { icon: '🔗', value: totalStudents, label: 'Links Generated' },
          ].map(s => (
            <div key={s.label} className={`${styles.statCard} fade-up`}>
              <div className={styles.statIcon}>{s.icon}</div>
              <div className={styles.statNum}>{s.value}</div>
              <div className={styles.statLbl}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Sessions */}
        <div className={styles.sectionHead}>
          <h2>Class Sessions</h2>
          {sessions.length > 0 && (
            <Btn variant="outline" size="sm" onClick={() => navigate('/new')}>+ New</Btn>
          )}
        </div>

        {sessions.length === 0 ? (
          <Empty
            icon="📋"
            title="No sessions yet"
            message="Create your first class session report to get started."
            action={<Btn variant="primary" onClick={() => navigate('/new')}>+ Create First Session</Btn>}
          />
        ) : (
          <div className={styles.sessionList}>
            {sessions.map((s, i) => {
              const d = s.date ? new Date(s.date + 'T00:00:00') : null
              const day   = d ? d.getDate() : '–'
              const month = d ? d.toLocaleString('en', { month: 'short' }) : '–'
              return (
                <div
                  key={s.id}
                  className={`${styles.sessionCard} fade-up`}
                  style={{ animationDelay: `${i * 0.06}s` }}
                  onClick={() => navigate(`/share/${s.id}`)}
                >
                  <div className={styles.dateBadge}>
                    <div className={styles.dateBadgeDay}>{day}</div>
                    <div className={styles.dateBadgeMon}>{month}</div>
                  </div>

                  <div className={styles.sessionInfo}>
                    <div className={styles.sessionTitle}>{s.topic || 'Untitled Session'}</div>
                    <div className={styles.sessionMeta}>
                      <span className={styles.pill}>{s.subject || '—'}</span>
                      <span className={styles.pill}>{s.grade || '—'}</span>
                      {s.time && <span className={styles.pill}>🕐 {s.time}</span>}
                      <span className={styles.pill}>👥 {s.students?.length || 0} students</span>
                    </div>
                    {s.teacherName && (
                      <div className={styles.sessionTeacher}>Mr/Ms {s.teacherName}</div>
                    )}
                  </div>

                  <div className={styles.sessionActions} onClick={e => e.stopPropagation()}>
                    <Btn variant="gold" size="sm" onClick={() => navigate(`/share/${s.id}`)}>
                      🔗 Share
                    </Btn>
                    <Btn variant="ghost" size="sm" onClick={() => navigate(`/new?edit=${s.id}`)}>
                      ✏️
                    </Btn>
                    <Btn variant="danger" size="sm" onClick={(e) => handleDelete(s.id, e)}>
                      🗑️
                    </Btn>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Toast message={toast} />
    </div>
  )
}
