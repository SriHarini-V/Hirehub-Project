import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { request } from '../api'
import useSession from '../useSession'

export default function Apply() {
  const { id } = useParams()
  const navigate = useNavigate()
  const session = useSession()
  const [job, setJob] = useState(null)
  const [form, setForm] = useState({ name: session?.user?.name || '', email: session?.user?.email || '', dob: '', phone: '' })
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    request(`/jobs/${id}`).then(data => setJob(data.job)).catch(error => setMessage(error.message))
  }, [id])

  if (!session) return <section className="page-section container"><h2>Login required</h2><p>Please log in as a job seeker before applying.</p><Link className="button button-primary" to="/account">Go to login</Link></section>
  if (session.user.role !== 'job_seeker') return <section className="page-section container"><h2>Job seeker account required</h2><p>Only job seekers can apply for jobs.</p></section>

  function update(field, value) { setForm(current => ({ ...current, [field]: value })) }

  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const resume = data.get('resume')
    if (!resume || !resume.size) return setMessage('Please attach your resume.')
    if (resume.size > 5 * 1024 * 1024) return setMessage('Resume must be 5 MB or smaller.')
    setSubmitting(true)
    setMessage('')
    try {
      await request(`/applications/jobs/${id}/apply`, { method: 'POST', body: data })
      navigate('/applications', { state: { submitted: true } })
    } catch (error) { setMessage(error.message) }
    finally { setSubmitting(false) }
  }

  return <section className="page-section container">
    <div className="apply-layout">
      <div className="apply-intro">
        <span className="section-kicker">YOUR NEXT STEP</span>
        <h1>Complete your application.</h1>
        <p>Share your details and attach your latest resume. Your information will be sent to the employer for this role.</p>
        {job && <div className="apply-job-summary"><strong>{job.title}</strong><span>{job.company} · {job.location || 'Location not specified'}</span></div>}
        <Link to={`/jobs/${id}`} className="back-inline">← Back to job details</Link>
      </div>
      <form className="application-form" onSubmit={submit}>
        <div className="form-step-heading"><span>01</span><div><h2>Personal details</h2><p>Make sure your contact information is correct.</p></div></div>
        <div className="form-grid">
          <label>Full name<input name="name" value={form.name} onChange={e => update('name', e.target.value)} required maxLength="100" placeholder="Your full name" /></label>
          <label>Date of birth<input name="dob" type="date" value={form.dob} onChange={e => update('dob', e.target.value)} required max={new Date().toISOString().slice(0, 10)} /></label>
          <label>Phone number<input name="phone" type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} required pattern="[+]?[0-9]{10,15}" title="Enter 10 to 15 digits, optionally starting with +" placeholder="10-digit phone number" /></label>
          <label>Email address<input name="email" type="email" value={form.email} onChange={e => update('email', e.target.value)} required maxLength="150" placeholder="you@example.com" /></label>
        </div>
        <div className="form-step-heading resume-heading"><span>02</span><div><h2>Resume</h2><p>Upload a PDF, DOC or DOCX file (maximum 5 MB).</p></div></div>
        <label className="resume-upload"> <strong>Choose your resume</strong><span>Your resume will be attached to this application.</span><input type="file" name="resume" accept=".pdf,.doc,.docx" required /></label>
        {message && <p className="api-notice" role="alert">{message}</p>}
        <button className="button button-primary apply-submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit application →'}</button>
      </form>
    </div>
  </section>
}
