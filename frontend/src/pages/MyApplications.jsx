import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { request } from '../api'
import useSession from '../useSession'

const labels = { pending: 'Pending', reviewed: 'Reviewed', shortlisted: 'Shortlisted', rejected: 'Rejected' }

export default function MyApplications() {
  const session = useSession()
  const location = useLocation()
  const [applications, setApplications] = useState([])
  const [message, setMessage] = useState(location.state?.submitted ? 'Your application was submitted successfully.' : '')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session?.user?.role !== 'job_seeker') { setLoading(false); return }
    request('/applications/my').then(data => setApplications(data.applications || []))
      .catch(error => setMessage(error.message)).finally(() => setLoading(false))
  }, [session])

  if (!session) return <section className="page-section container"><h1>My applications</h1><p>Please log in to view your applications.</p><Link className="button button-primary" to="/account">Log in</Link></section>
  if (session.user.role !== 'job_seeker') return <section className="page-section container"><h1>My applications</h1><p>This page is available to job seekers.</p></section>

  return <section className="page-section container">
    <div className="applications-page-heading"><div><span className="section-kicker">YOUR JOB SEARCH</span><h1>My applications</h1><p>Track the jobs you have applied for and check each application status.</p></div><Link to="/jobs" className="button button-primary">Find more jobs</Link></div>
    {message && <p className="api-notice" role="status">{message}</p>}
    {loading ? <p className="empty-state">Loading your applications…</p> : applications.length ? <div className="my-applications-list">
      {applications.map(application => <article className="my-application-card" key={application.id}>
        <div className="my-application-main"><span className="application-company-mark">{(application.company || 'H').charAt(0).toUpperCase()}</span><div><h2>{application.title}</h2><p>{application.company} · {application.location || 'Location not specified'}</p><small>Applied on {new Date(application.applied_at).toLocaleDateString()}</small></div></div>
        <div className="my-application-status"><span className={`status-pill status-${application.status}`}>{labels[application.status] || application.status}</span><small>Application status</small></div>
      </article>)}
    </div> : <div className="empty-state"><h2>No applications yet</h2><p>When you apply for a job, it will appear here with its current status.</p><Link to="/jobs" className="button button-primary">Explore jobs</Link></div>}
  </section>
}
