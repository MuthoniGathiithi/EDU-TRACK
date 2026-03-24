import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getSession, formatDate } from '../data'
import styles from './ParentReport.module.css'

const behaviourColor = (b) => {
  if (!b) return 'muted'
  if (b === 'Excellent' || b === 'Very Good') return 'green'
  if (b === 'Good') return 'navy'
  if (b === 'Needs Improvement') return 'gold'
  return 'red'
}

export default function ParentReport() {
  const { sessionId, studentId } = useParams()
  const [session, setSession] = useState(null)
  const [student, setStudent] = useState(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const s = getSession(sessionId)
    if (!s) { setNotFound(true); return }
    const st = s.students.find(x => x.id === studentId)
    if (!st) { setNotFound(true); return }
    setSession(s)
    setStudent(st)
  }, [sessionId, studentId])

  if (notFound) return (
    <div className={styles.notFound}>
      <div className={styles.nfIcon}>🔍</div>
      <h2>Report Not Found</h2>
      <p>This link may be invalid or the report has been removed.</p>
    </div>
  )

  if (!session || !student) return (
    <div className={styles.loading}>
      <div className={styles.spinner} />
    </div>
  )

  const bc = behaviourColor(student.behaviour)

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.reportHeader}>
        <div className={styles.rhInner}>
          <div className={styles.rhSchool}>{session.school || 'EduTrack'}</div>
          <div className={styles.rhTitle}>📋 Class Report</div>
          <div className={styles.rhSub}>{session.subject} — {session.grade}</div>
          <div className={styles.rhDate}>
            {session.day && `${session.day}, `}{formatDate(session.date)}
            {session.time && ` · ${session.time}`}
          </div>
        </div>
      </div>

      <div className={styles.body}>

        {/* Student card */}
        <div className={`${styles.studentCard} scale-in`}>
          <div className={styles.scTop}>
            <div className={styles.scAvatar}>{student.name.charAt(0).toUpperCase()}</div>
            <div>
              <div className={styles.scName}>{student.name}</div>
              {student.admNo && <div className={styles.scAdm}>Adm No: {student.admNo}</div>}
            </div>
          </div>
          <div className={styles.scStats}>
            <div className={styles.scStat}>
              <div className={styles.scStatLbl}>Marks / Score</div>
              <div className={styles.scStatVal}>{student.marks || '—'}</div>
            </div>
            <div className={styles.scStat}>
              <div className={styles.scStatLbl}>Grade</div>
              <div className={styles.scStatVal}>{student.grade || '—'}</div>
            </div>
            <div className={styles.scStat}>
              <div className={styles.scStatLbl}>Behaviour</div>
              <div className={`${styles.scStatVal} ${styles[`val-${bc}`]}`}>{student.behaviour || '—'}</div>
            </div>
          </div>
          {student.remarks && (
            <div className={styles.scRemarks}>
              <div className={styles.scRemarksLabel}>Teacher's Note</div>
              <p>"{student.remarks}"</p>
            </div>
          )}
        </div>

        {/* Session details */}
        <div className={`${styles.section} fade-up`} style={{ animationDelay: '.1s' }}>
          <div className={styles.sectionTitle}>📖 Lesson Details</div>
          <div className={styles.detailGrid}>
            <Field label="Topic" value={session.topic} />
            {session.subtopic && <Field label="Sub-topic" value={session.subtopic} />}
            {session.page && <Field label="Page / Reference" value={session.page} />}
            {session.homework && <Field label="Homework" value={session.homework} highlight />}
          </div>
        </div>

        {session.covered && (
          <div className={`${styles.section} fade-up`} style={{ animationDelay: '.15s' }}>
            <div className={styles.sectionTitle}>📝 Content Covered</div>
            <div className={styles.prose}>{session.covered}</div>
          </div>
        )}

        {session.nextClass && (
          <div className={`${styles.section} fade-up`} style={{ animationDelay: '.2s' }}>
            <div className={styles.sectionTitle}>🔭 Next Class</div>
            <div className={styles.prose}>{session.nextClass}</div>
          </div>
        )}

        {session.teacherRemarks && (
          <div className={`${styles.section} fade-up`} style={{ animationDelay: '.25s' }}>
            <div className={styles.sectionTitle}>💬 General Remarks</div>
            <div className={styles.remarksBox}>"{session.teacherRemarks}"</div>
          </div>
        )}

        {/* Teacher signature block */}
        <div className={`${styles.sigBlock} fade-up`} style={{ animationDelay: '.3s' }}>
          <div className={styles.sigLeft}>
            <div className={styles.sigLabel}>Class Teacher</div>
            <div className={styles.sigName}>{session.teacherName}</div>
          </div>
          <div className={styles.sigRight}>
            <div className={styles.sigLabel}>Generated via</div>
            <div className={styles.sigBrand}>📚 EduTrack</div>
          </div>
        </div>

        {/* Print button */}
        <div className={styles.printWrap}>
          <button className={styles.printBtn} onClick={() => window.print()}>🖨️ Print Report</button>
        </div>

      </div>
    </div>
  )
}

function Field({ label, value, highlight }) {
  return (
    <div className={`${styles.field} ${highlight ? styles.fieldHighlight : ''}`}>
      <div className={styles.fieldLabel}>{label}</div>
      <div className={styles.fieldValue}>{value}</div>
    </div>
  )
}
