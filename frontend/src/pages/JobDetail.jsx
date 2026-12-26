import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { request } from '../api'
import useSession from '../useSession'

export default function JobDetail() {
  const { id } = useParams()
  const session = useSession()
  const [job, setJob] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    request(`/jobs/${id}`).then(data => setJob(data.job)).catch(error => setMessage(error.message))
  }, [id])

  if (!job) return <section className="page-section container"><p>{message || 'Loading…'}</p></section>
  return <section className="page-section container job-detail-page">
    <Link to="/jobs" className="back-inline">← Back to jobs</Link>
    <div className="job-detail-heading"><div><span className="section-kicker">JOB DETAILS</span><h1>{job.title}</h1><p>{[job.company, job.location, job.job_type, job.salary].filter(Boolean).join(' · ')}</p></div>
      {session?.user.role === 'job_seeker' ? <Link className="button button-primary" to={`/jobs/${id}/apply`}>Apply for this job →</Link> : <Link className="button button-primary" to="/account">Log in to apply</Link>}
    </div>
    <article className="job-detail-description"><h2>About this role</h2><div className="rich-text" dangerouslySetInnerHTML={{ __html: job.description }} /></article>
    {message && <p className="api-notice" role="status">{message}</p>}
  </section>
}
