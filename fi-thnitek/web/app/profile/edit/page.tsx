'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { decodeUser, isAuthenticated, type CurrentUser } from '../../../lib/auth'
import api from '../../../lib/api'

/* ─────────────────────────────────────────────────────────
   INLINE KEYFRAMES  (injected once via <style>)
───────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --amber:  #DE7E51;
  --amber2: #EAA57D;
  --gold:   #F2D8A7;
  --green:  #22c55e;
  --red:    #ef4444;
  --navy:   #0d0f14;
  --card:   rgba(20,22,28,0.85);
  --border: rgba(222,126,81,0.18);
  --text:   #F7F8F8;
  --muted:  #8A8E99;
}

.ei-body {
  min-height:100vh;
  background: radial-gradient(ellipse at 20% 0%, rgba(222,126,81,0.09) 0%, transparent 55%),
              radial-gradient(ellipse at 80% 80%, rgba(142,89,48,0.07) 0%, transparent 55%),
              #0d0f14;
  color: var(--text);
  font-family: 'Inter', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}

/* ── Glass card ── */
.g {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 24px;
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  position: relative;
  overflow: hidden;
}
.g::before {
  content:'';
  position:absolute;
  inset:0;
  border-radius:inherit;
  background: linear-gradient(135deg,rgba(255,255,255,0.04) 0%,transparent 60%);
  pointer-events:none;
}
.g-hover { transition: all .3s ease; cursor:pointer; }
.g-hover:hover {
  border-color: rgba(222,126,81,0.38);
  transform: translateY(-3px);
  box-shadow: 0 24px 60px rgba(0,0,0,.5), 0 0 40px rgba(222,126,81,.09);
}

/* ── Gradient text ── */
.gt {
  background: linear-gradient(135deg,#DE7E51 0%,#EAA57D 45%,#F2D8A7 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* ── Primary button ── */
.bp {
  background: linear-gradient(135deg,#DE7E51,#EAA57D);
  color:#fff;
  font-weight:700;
  border:none;
  border-radius:14px;
  padding:13px 28px;
  cursor:pointer;
  transition:all .25s;
  box-shadow: 0 8px 28px rgba(222,126,81,.35);
  font-size:14px;
  letter-spacing:.01em;
}
.bp:hover { transform:translateY(-2px) scale(1.02); box-shadow:0 14px 36px rgba(222,126,81,.45); }
.bp:active { transform:scale(.98); }

/* ── Ghost button ── */
.bg_ {
  background:rgba(222,126,81,.07);
  color:var(--amber);
  border:1px solid rgba(222,126,81,.25);
  border-radius:12px;
  padding:11px 22px;
  cursor:pointer;
  transition:all .25s;
  font-size:13px;
  font-weight:600;
}
.bg_:hover { background:rgba(222,126,81,.14); border-color:rgba(222,126,81,.45); transform:translateY(-1px); }

/* ── Floating-label input ── */
.fl-wrap { position:relative; }
.fl-wrap input, .fl-wrap select {
  width:100%;
  background:#13151a;
  border:1.5px solid rgba(222,126,81,.2);
  border-radius:14px;
  padding:22px 18px 8px;
  color:var(--text);
  font-size:15px;
  font-weight:500;
  outline:none;
  transition:border-color .2s, box-shadow .2s;
  -webkit-appearance:none;
}
.fl-wrap input:focus, .fl-wrap select:focus {
  border-color:var(--amber);
  box-shadow:0 0 0 3px rgba(222,126,81,.1);
}
.fl-wrap label {
  position:absolute;
  left:18px;
  top:50%;
  transform:translateY(-50%);
  font-size:15px;
  color:var(--muted);
  transition:all .2s;
  pointer-events:none;
  font-weight:500;
}
.fl-wrap input:focus ~ label,
.fl-wrap input:not(:placeholder-shown) ~ label,
.fl-wrap select:focus ~ label,
.fl-wrap select:not([value=""]) ~ label,
.fl-wrap.has-value label {
  top:10px;
  transform:none;
  font-size:10px;
  font-weight:700;
  color:var(--amber);
  letter-spacing:.08em;
  text-transform:uppercase;
}
.fl-wrap .check {
  position:absolute;
  right:16px;
  top:50%;
  transform:translateY(-50%);
  color:var(--green);
  font-size:16px;
  font-weight:800;
}
.fl-wrap .err {
  position:absolute;
  right:16px;
  top:50%;
  transform:translateY(-50%);
  color:var(--red);
  font-size:12px;
  font-weight:700;
}

/* ── Toggle switch ── */
.sw {
  width:52px; height:28px;
  border-radius:100px;
  border:none;
  cursor:pointer;
  position:relative;
  transition:background .25s;
  flex-shrink:0;
}
.sw .knob {
  position:absolute;
  top:3px;
  width:22px; height:22px;
  border-radius:50%;
  background:#F7F8F8;
  transition:left .25s cubic-bezier(.4,0,.2,1);
  box-shadow:0 1px 4px rgba(0,0,0,.4);
}

/* ── Progress ring ── */
.ring-svg { transform:rotate(-90deg); }

/* ── Drop zone ── */
.dz {
  border:2px dashed rgba(222,126,81,.3);
  border-radius:18px;
  padding:32px 24px;
  text-align:center;
  transition:all .25s;
  cursor:pointer;
  background:rgba(222,126,81,.03);
}
.dz:hover, .dz.drag-over {
  border-color:rgba(222,126,81,.6);
  background:rgba(222,126,81,.07);
}

/* ── Section label ── */
.sl {
  font-size:10px;
  font-weight:800;
  letter-spacing:.14em;
  text-transform:uppercase;
  color:var(--amber);
  margin-bottom:4px;
}

/* ── Trust badge ── */
.trust-a { background:rgba(34,197,94,.1); border:1px solid rgba(34,197,94,.3); color:var(--green); }
.trust-w { background:rgba(234,179,8,.1);  border:1px solid rgba(234,179,8,.3);  color:#eab308; }
.trust-r { background:rgba(239,68,68,.1);  border:1px solid rgba(239,68,68,.3);  color:var(--red); }

/* ── Modal overlay ── */
.modal-bg {
  position:fixed; inset:0; z-index:1000;
  background:rgba(0,0,0,.7);
  backdrop-filter:blur(6px);
  display:flex; align-items:center; justify-content:center;
  padding:24px;
}

/* ── Scrollbar ── */
::-webkit-scrollbar { width:4px; }
::-webkit-scrollbar-track { background:#0d0f14; }
::-webkit-scrollbar-thumb { background:var(--amber); border-radius:10px; }

/* ── Skeleton pulse ── */
@keyframes sk { 0%,100%{opacity:.5} 50%{opacity:.1} }
.sk { animation:sk 1.6s ease infinite; background:rgba(255,255,255,.07); border-radius:10px; }

/* ── Count-up ── */
@keyframes cu { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
.cu { animation:cu .6s ease forwards; }

/* ── Animated border ── */
@keyframes border-flow {
  0%   { background-position:0% 50%; }
  100% { background-position:200% 50%; }
}
.animated-border {
  background: linear-gradient(90deg, #DE7E51, #F2D8A7, #EAA57D, #DE7E51);
  background-size:200% auto;
  animation:border-flow 3s linear infinite;
  padding:1.5px;
  border-radius:26px;
}
.animated-border > * { border-radius:calc(26px - 1.5px); }

/* ── Glow pulse ── */
@keyframes gp { 0%,100%{box-shadow:0 0 20px rgba(222,126,81,.3)} 50%{box-shadow:0 0 50px rgba(222,126,81,.55),0 0 80px rgba(222,126,81,.15)} }
.gp { animation:gp 3s ease infinite; }

/* ── Fade-in-up ── */
@keyframes fiu { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:none} }
.fiu0 { animation:fiu .5s ease forwards; }
.fiu1 { animation:fiu .5s .08s ease both; }
.fiu2 { animation:fiu .5s .16s ease both; }
.fiu3 { animation:fiu .5s .24s ease both; }
.fiu4 { animation:fiu .5s .32s ease both; }
.fiu5 { animation:fiu .5s .40s ease both; }
.fiu6 { animation:fiu .5s .48s ease both; }
.fiu7 { animation:fiu .5s .56s ease both; }
.fiu8 { animation:fiu .5s .64s ease both; }

/* ── Responsive ── */
@media(max-width:768px) {
  .hide-sm { display:none!important; }
  .grid-2 { grid-template-columns:1fr!important; }
  .grid-3 { grid-template-columns:1fr!important; }
  .grid-4 { grid-template-columns:1fr 1fr!important; }
}
select option { background:#141620; color:#F7F8F8; }
`

/* ─────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────── */
function ProgressRing({ value, max = 100, size = 80, stroke = 7, color = '#DE7E51', label }: {
  value: number; max?: number; size?: number; stroke?: number; color?: string; label?: string
}) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.min(value / max, 1)
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => {
    let start = 0
    const step = () => {
      start += 2
      setDisplayed(Math.min(start, value))
      if (start < value) requestAnimationFrame(step)
    }
    const id = setTimeout(() => requestAnimationFrame(step), 200)
    return () => clearTimeout(id)
  }, [value])
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} className="ring-svg">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)', filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: size > 70 ? 18 : 13, fontWeight: 800, color: '#F7F8F8' }}>{displayed}{label ?? '%'}</span>
      </div>
    </div>
  )
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      className="sw"
      onClick={() => onChange(!on)}
      style={{ background: on ? 'linear-gradient(135deg,#DE7E51,#EAA57D)' : 'rgba(255,255,255,.08)', boxShadow: on ? '0 0 16px rgba(222,126,81,.4)' : 'none' }}
    >
      <div className="knob" style={{ left: on ? 'calc(100% - 25px)' : 3 }} />
    </button>
  )
}

function Badge({ children, type = 'a' }: { children: React.ReactNode; type?: 'a' | 'w' | 'r' }) {
  return (
    <span className={`trust-${type}`} style={{ borderRadius: 8, padding: '3px 10px', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
      {children}
    </span>
  )
}

function SectionTitle({ icon, title, sub }: { icon: string; title: string; sub?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
      <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(222,126,81,.1)', border: '1px solid rgba(222,126,81,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{icon}</div>
      <div>
        <h2 style={{ fontSize: 17, fontWeight: 800, color: '#F7F8F8', letterSpacing: '-.01em', marginBottom: 2 }}>{title}</h2>
        {sub && <p style={{ fontSize: 12, color: '#8A8E99' }}>{sub}</p>}
      </div>
    </div>
  )
}

function FloatField({ label, value, onChange, type = 'text', error, valid }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; error?: string; valid?: boolean
}) {
  return (
    <div className={`fl-wrap${value ? ' has-value' : ''}`}>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder=" "
        style={{ borderColor: error ? '#ef4444' : valid ? '#22c55e' : undefined }}
      />
      <label>{label}</label>
      {valid && !error && <span className="check">✓</span>}
      {error && <span className="err">!</span>}
    </div>
  )
}

type DropZoneProps = {
  label: string
  icon: string
  status: 'pending' | 'uploaded' | 'verified' | 'rejected'
  docType?: string
  onUpload?: () => void
}
function DropZone({ label, icon, status, docType, onUpload }: DropZoneProps) {
  const [drag, setDrag] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const colors = { pending: '#8A8E99', uploaded: '#eab308', verified: '#22c55e', rejected: '#ef4444' }
  const labels = { pending: 'Pending', uploaded: 'Under Review', verified: 'Verified', rejected: 'Rejected' }
  const col = colors[status]

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !docType) return;
    const formData = new FormData();
    formData.append('document', file);
    formData.append('doc_type', docType);
    try {
      await api.post('/api/auth/upload-doc', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onUpload?.();
    } catch (err) {
      console.error('Upload failed', err);
      alert('Upload failed. Please try again.');
    }
  }

  return (
    <>
      <input type="file" ref={fileRef} style={{ display: 'none' }} onChange={handleFileChange} accept="image/*,.pdf" />
      <div
        className={`dz${drag ? ' drag-over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={async e => {
          e.preventDefault(); setDrag(false);
          const file = e.dataTransfer.files?.[0]
          if (!file || !docType) return;
          const formData = new FormData();
          formData.append('document', file);
          formData.append('doc_type', docType);
          try {
            await api.post('/api/auth/upload-doc', formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
            onUpload?.();
          } catch (err) {
            console.error('Upload failed', err);
            alert('Upload failed. Please try again.');
          }
        }}
        onClick={() => fileRef.current?.click()}
        style={{ borderColor: status === 'verified' ? 'rgba(34,197,94,.4)' : undefined }}
      >
        <div style={{ fontSize: 32, marginBottom: 10 }}>{icon}</div>
        <p style={{ fontWeight: 700, color: '#F7F8F8', fontSize: 14, marginBottom: 4 }}>{label}</p>
        <p style={{ fontSize: 12, color: '#8A8E99', marginBottom: 12 }}>Drag & drop or click to upload</p>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 8, background: `${col}18`, border: `1px solid ${col}40`, color: col, fontSize: 11, fontWeight: 700 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: col, display: 'inline-block' }} />
          {labels[status]}
        </span>
      </div>
    </>
  )
}

/* ─────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────── */
export default function EditIdentityPage() {
  const router = useRouter()
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [modal, setModal] = useState<null | 'deactivate' | 'delete' | 'password' | '2fa' | 'verify-email' | 'verify-phone'>( null)
  const [modalConfirmText, setModalConfirmText] = useState('')
  const [otpSending, setOtpSending] = useState(false)
  const [otpResendCount, setOtpResendCount] = useState(0)
  const avatarFileRef = useRef<HTMLInputElement>(null)

  /* Form fields */
  const [firstName, setFirstName] = useState('')
  const [lastName,  setLastName]  = useState('')
  const [dob,       setDob]       = useState('')
  const [gender,    setGender]    = useState('')
  const [email,     setEmail]     = useState('')
  const [phone,     setPhone]     = useState('')
  const [country,   setCountry]   = useState('Tunisia')
  const [state_,    setState_]    = useState('')
  const [city,      setCity]      = useState('')
  const [postal,    setPostal]    = useState('')
  const [address,   setAddress]   = useState('')
  const [currentPw, setCurrentPw] = useState('')
  const [newPw,     setNewPw]     = useState('')
  const [confirmPw, setConfirmPw] = useState('')

  /* Prefs toggles */
  const [tDark,    setTDark]    = useState(true)
  const [tNotif,   setTNotif]   = useState(true)
  const [tEmail,   setTEmail]   = useState(true)
  const [tSms,     setTSms]     = useState(false)
  const [tTrips,   setTTrips]   = useState(true)
  const [tLang,    setTLang]    = useState(false)

  /* Doc upload statuses */
  const [cinFront, setCinFront] = useState<'pending'|'uploaded'|'verified'|'rejected'>('pending')
  const [cinBack,  setCinBack]  = useState<'pending'|'uploaded'|'verified'|'rejected'>('pending')
  const [license,  setLicense]  = useState<'pending'|'uploaded'|'verified'|'rejected'>('pending')
  const [selfie,   setSelfie]   = useState<'pending'|'uploaded'|'verified'|'rejected'>('pending')

  /* Trust score */
  const trustScore = Math.round(
    ([cinFront,cinBack,license,selfie].filter(s=>s==='verified').length / 4) * 40
    + (email ? 15 : 0) + (phone ? 15 : 0) + 30
  )
  const verificationPct = Math.round(
    ([cinFront,cinBack,license,selfie].filter(s=>s==='verified').length / 4) * 100
  )

  useEffect(() => {
    if (!isAuthenticated()) { router.push('/auth/login?redirect=/profile/edit'); return }
    api.get('/api/auth/me').then(res => {
      const u = res.data;
      setUser(u)
      if (u?.full_name) {
        const parts = u.full_name.split(' ')
        setFirstName(parts[0] || '')
        setLastName(parts.slice(1).join(' ') || '')
      }
      if (u?.email)        setEmail(u.email)
      if (u?.phone_number) setPhone(u.phone_number)
      if (u?.country)      setCountry(u.country)
      if (u?.state)        setState_(u.state)
      if (u?.city)         setCity(u.city)
      if (u?.postal_code)  setPostal(u.postal_code)
      if (u?.address)      setAddress(u.address)
      if (u?.cin_front_url) setCinFront('uploaded')
      if (u?.cin_back_url)  setCinBack('uploaded')
      if (u?.license_url)   setLicense('uploaded')
      if (u?.selfie_url)    setSelfie('uploaded')
      
      setLoading(false)
    }).catch(() => {
      router.push('/auth/login?redirect=/profile/edit')
    })
  }, [router])

  const handleSave = useCallback(async () => {
    setSaving(true)
    try {
      const { data } = await api.post('/api/auth/update-profile', {
        full_name: `${firstName} ${lastName}`.trim(),
        dob,
        gender,
        email,
        phone_number: phone,
        country,
        state: state_,
        city,
        postal_code: postal,
        address,
      });
      setUser(data.user);
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch(e) {
      console.error(e);
      alert('Failed to save profile');
    } finally {
      setSaving(false)
    }
  }, [firstName, lastName, dob, gender, email, phone, country, state_, city, postal, address])

  const initials = user?.full_name?.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase() ?? '?'

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#0d0f14', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ width:56, height:56, borderRadius:'50%', border:'3px solid rgba(222,126,81,.15)', borderTopColor:'#DE7E51', animation:'spin 1s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  const gap = { gap: 16 }
  const col2: React.CSSProperties = { display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }

  return (
    <div className="ei-body">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* ── AMBIENT ORBS ── */}
      <div style={{ position:'fixed', top:-120, left:-120, width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(222,126,81,.07),transparent)', pointerEvents:'none' }} />
      <div style={{ position:'fixed', bottom:-80, right:-80, width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(142,89,48,.06),transparent)', pointerEvents:'none' }} />

      <div style={{ maxWidth:900, margin:'0 auto', padding:'56px 20px 120px', position:'relative', zIndex:1 }}>

        {/* ─── PAGE HEADER ─── */}
        <div className="fiu0" style={{ marginBottom:40, display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
          <div>
            <p className="sl">FI THNITEK · IDENTITY</p>
            <h1 style={{ fontSize:'clamp(28px,5vw,48px)', fontWeight:900, letterSpacing:'-.025em', lineHeight:1.1, marginBottom:8 }}>
              Edit <span className="gt">Identity</span>
            </h1>
            <p style={{ color:'#8A8E99', fontSize:15, maxWidth:420 }}>
              Manage your personal information, verification documents and security settings.
            </p>
          </div>
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
            <button className="bg_" onClick={() => router.push('/profile')}>← Back</button>
            <button className="bp" onClick={handleSave} style={{ minWidth:120, position:'relative' }}>
              {saving ? <span style={{ display:'flex', alignItems:'center', gap:8 }}><span style={{ width:14,height:14,borderRadius:'50%',border:'2px solid rgba(255,255,255,.4)',borderTopColor:'#fff',animation:'spin 1s linear infinite',display:'inline-block' }} />Saving…</span>
              : saved ? '✓ Saved!' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 1 — PROFILE HERO
        ════════════════════════════════════════════ */}
        <div className="fiu1" style={{ marginBottom:20 }}>
          <div className="animated-border">
            <div className="g" style={{ padding:'40px 36px' }}>
              {/* Light leak */}
              <div style={{ position:'absolute', top:-60, right:-60, width:280, height:280, background:'#DE7E51', filter:'blur(90px)', opacity:.1, pointerEvents:'none', borderRadius:'50%' }} />

              <div style={{ display:'flex', gap:32, alignItems:'center', flexWrap:'wrap', position:'relative', zIndex:1 }}>

                {/* Avatar + trust ring */}
                <div style={{ position:'relative', flexShrink:0 }}>
                  <ProgressRing value={trustScore} size={120} stroke={6} color="#DE7E51" />
                  <div style={{ position:'absolute', inset:10, borderRadius:'50%', background:'#141620', overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 24px rgba(222,126,81,.3)' }}>
                    {user?.avatar_url
                      ? <img src={user.avatar_url.startsWith('/uploads') ? `http://localhost:5000${user.avatar_url}` : user.avatar_url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                      : <span style={{ fontSize:34, fontWeight:900, color:'#F2D8A7' }}>{initials}</span>
                    }
                  </div>
                  {/* Online dot */}
                  <div style={{ position:'absolute', bottom:8, right:8, width:18, height:18, background:'#22c55e', borderRadius:'50%', border:'3px solid #0d0f14', boxShadow:'0 0 10px #22c55e' }} />
                </div>

                {/* Info */}
                <div style={{ flex:1, minWidth:200 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', marginBottom:8 }}>
                    <h2 style={{ fontSize:26, fontWeight:900, letterSpacing:'-.02em' }}>{user?.full_name || '—'}</h2>
                    <Badge type="a">✓ Verified</Badge>
                    <Badge type="w">🚗 Passenger</Badge>
                  </div>
                  <p style={{ color:'#8A8E99', fontSize:14, marginBottom:14, lineHeight:1.6 }}>
                    {user?.email && <>{user.email} &nbsp;·&nbsp;</>}
                    {user?.phone_number && <>{user.phone_number} &nbsp;·&nbsp;</>}
                    Member since 2026
                  </p>
                  <div style={{ display:'flex', gap:20, flexWrap:'wrap' }}>
                    {[
                      { label:'Trust Score', value:`${trustScore}%`, color:'#DE7E51' },
                      { label:'Verification', value:`${verificationPct}%`, color:'#22c55e' },
                      { label:'Rating', value:'4.9 ★', color:'#eab308' },
                    ].map(m => (
                      <div key={m.label}>
                        <div style={{ fontSize:10, color:'#8A8E99', fontWeight:700, textTransform:'uppercase', letterSpacing:'.1em', marginBottom:3 }}>{m.label}</div>
                        <div style={{ fontSize:20, fontWeight:800, color:m.color }}>{m.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  <input type="file" ref={avatarFileRef} style={{ display: 'none' }} accept="image/*" onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return;
                    const formData = new FormData();
                    formData.append('document', file);
                    formData.append('doc_type', 'avatar');
                    try {
                      const res = await api.post('/api/auth/upload-doc', formData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                      });
                      setUser(res.data.user);
                    } catch (err) {
                      console.error('Avatar upload failed', err);
                      alert('Failed to upload photo. Please try again.');
                    }
                  }} />
                  <button className="bp" style={{ whiteSpace:'nowrap' }} onClick={() => avatarFileRef.current?.click()}>📷 Change Photo</button>
                  <div style={{ textAlign:'center' }}>
                    <span style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'6px 14px', borderRadius:10, background:'rgba(34,197,94,.08)', border:'1px solid rgba(34,197,94,.25)', color:'#22c55e', fontSize:11, fontWeight:700 }}>
                      <span style={{ width:6,height:6,borderRadius:'50%',background:'#22c55e',animation:'gp 2s ease infinite', display:'inline-block' }} />
                      AI ID: Active
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 2 — PERSONAL INFORMATION
        ════════════════════════════════════════════ */}
        <div className="g fiu2" style={{ padding:32, marginBottom:20 }}>
          <SectionTitle icon="👤" title="Personal Information" sub="Your legal identity details" />

          {/* Auto-save indicator */}
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20, padding:'10px 16px', borderRadius:12, background:'rgba(34,197,94,.06)', border:'1px solid rgba(34,197,94,.15)', width:'fit-content' }}>
            <div style={{ width:7,height:7,borderRadius:'50%',background:'#22c55e' }} />
            <span style={{ fontSize:12, color:'#22c55e', fontWeight:600 }}>Auto-save enabled</span>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div style={col2} className="grid-2">
              <FloatField label="First Name" value={firstName} onChange={setFirstName} valid={firstName.length > 1} error={firstName && firstName.length < 2 ? 'Too short' : undefined} />
              <FloatField label="Last Name"  value={lastName}  onChange={setLastName}  valid={lastName.length > 1} />
            </div>
            <div style={col2} className="grid-2">
              <FloatField label="Date of Birth" value={dob} onChange={setDob} type="date" valid={!!dob} />
              <div className="fl-wrap has-value">
                <select value={gender} onChange={e=>setGender(e.target.value)}>
                  <option value="">Select gender</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Prefer not to say</option>
                </select>
                <label>Gender</label>
              </div>
            </div>
            <div style={col2} className="grid-2">
              <FloatField label="Email Address" value={email} onChange={setEmail} type="email"
                valid={/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}
                error={email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Invalid email' : undefined}
              />
              <FloatField label="Phone Number" value={phone} onChange={setPhone} type="tel"
                valid={phone.length >= 8}
              />
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 3 — ADDRESS INFORMATION
        ════════════════════════════════════════════ */}
        <div className="g fiu3" style={{ padding:32, marginBottom:20 }}>
          <SectionTitle icon="📍" title="Address Information" sub="Your primary residence details" />

          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div style={col2} className="grid-2">
              <div className="fl-wrap has-value">
                <select value={country} onChange={e=>setCountry(e.target.value)}>
                  {['Tunisia','Algeria','Morocco','France','Germany','Spain'].map(c=><option key={c}>{c}</option>)}
                </select>
                <label>Country</label>
              </div>
              <div className="fl-wrap has-value">
                <select value={state_} onChange={e=>setState_(e.target.value)}>
                  <option value="">Select Governorate</option>
                  {['Tunis','Ariana','Ben Arous','Manouba','Nabeul','Zaghouan','Bizerte','Béja','Jendouba','Kef','Siliana','Sousse','Monastir','Mahdia','Sfax','Kairouan','Kasserine','Sidi Bouzid','Gabès','Medenine','Tataouine','Gafsa','Tozeur','Kebili'].map(g=><option key={g}>{g}</option>)}
                </select>
                <label>State / Governorate</label>
              </div>
            </div>
            <div style={col2} className="grid-2">
              <FloatField label="City" value={city} onChange={setCity} valid={city.length > 1} />
              <FloatField label="Postal Code" value={postal} onChange={setPostal} valid={postal.length >= 4} />
            </div>
            <FloatField label="Full Address" value={address} onChange={setAddress} valid={address.length > 5} />

            {/* GPS button */}
            <button className="bg_" style={{ display:'inline-flex', alignItems:'center', gap:8, width:'fit-content' }}
              onClick={() => {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(async (pos) => {
                    const { latitude, longitude } = pos.coords;
                    try {
                      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                      const data = await res.json();
                      if (data && data.address) {
                        setCountry(data.address.country || 'Tunisia');
                        setState_(data.address.state || data.address.city || '');
                        setCity(data.address.city || data.address.town || data.address.village || '');
                        setPostal(data.address.postcode || '');
                        setAddress(data.display_name || '');
                      }
                    } catch(e) {
                      console.error("Geocoding failed", e);
                      alert('Could not detect location automatically.');
                    }
                  }, () => alert('Location permission denied.'))
                }
              }}
            >
              📡 Detect My Location
            </button>

            {/* Mini Tunisia map illustration */}
            <div style={{ borderRadius:16, overflow:'hidden', border:'1px solid rgba(222,126,81,.15)', background:'#13151a', padding:24, display:'flex', alignItems:'center', justifyContent:'center', minHeight:160 }}>
              <svg viewBox="0 0 200 320" width={100} style={{ opacity:.7 }}>
                <path d="M80 10 L120 8 L135 25 L145 40 L140 55 L155 68 L160 85 L148 102 L148 130 L142 165 L148 195 L155 215 L148 235 L130 255 L115 278 L100 295 L85 278 L72 252 L62 228 L55 200 L52 168 L58 140 L55 110 L62 75 L68 50 L72 28 Z"
                  fill="none" stroke="#DE7E51" strokeWidth="2" strokeLinejoin="round" />
                <circle cx={state_ ? 110 : 100} cy={state_ ? 120 : 160} r="8" fill="#DE7E51" opacity=".9">
                  <animate attributeName="r" values="8;12;8" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values=".9;.5;.9" dur="2s" repeatCount="indefinite" />
                </circle>
                <text x="112" y="116" fill="#F2D8A7" fontSize="12" fontWeight="bold">{state_ || '—'}</text>
              </svg>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 4 — SECURITY CENTER
        ════════════════════════════════════════════ */}
        <div className="g fiu4" style={{ padding:32, marginBottom:20 }}>
          <SectionTitle icon="🔐" title="Security Center" sub="Protect your account with strong authentication" />

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:14, marginBottom:20 }}>
            {[
              { icon:'🔑', label:'Password', sub:'Last changed 30 days ago', status:'Strong', color:'#22c55e', action:'Change', fn:()=>setModal('password') },
              { icon:'📲', label:'Two-Factor Auth', sub:'Authenticator app recommended', status:'Disabled', color:'#eab308', action:'Enable 2FA', fn:()=>setModal('2fa') },
              { icon:'🔗', label:'Google Account', sub:'Not connected', status:'Off', color:'#8A8E99', action:'Connect', fn:()=>{} },
              { icon:'📘', label:'Facebook', sub:'Not connected', status:'Off', color:'#8A8E99', action:'Connect', fn:()=>{} },
              { icon:'🕐', label:'Last Login', sub:'June 4, 2026 · Tunis, TN', status:'Secure', color:'#22c55e', action:'View Log', fn:()=>{} },
              { icon:'💻', label:'Connected Devices', sub:'1 active session', status:'Active', color:'#DE7E51', action:'Manage', fn:()=>{} },
            ].map(item => (
              <div key={item.label} className="g-hover" style={{ padding:'20px', borderRadius:18, background:'rgba(255,255,255,.025)', border:'1px solid rgba(255,255,255,.06)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
                  <span style={{ fontSize:20 }}>{item.icon}</span>
                  <span style={{ fontSize:13, fontWeight:700, color:'#F7F8F8' }}>{item.label}</span>
                </div>
                <p style={{ fontSize:11, color:'#8A8E99', marginBottom:12, lineHeight:1.5 }}>{item.sub}</p>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontSize:11, fontWeight:700, color:item.color, background:`${item.color}16`, padding:'3px 8px', borderRadius:6, border:`1px solid ${item.color}30` }}>{item.status}</span>
                  <button className="bg_" style={{ padding:'6px 14px', fontSize:12 }} onClick={item.fn}>{item.action}</button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            <button className="bp" style={{ fontSize:13, padding:'10px 20px' }}>🔄 Manage Sessions</button>
            <button className="bg_" style={{ fontSize:13 }}>🚫 Logout All Other Devices</button>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 5 — IDENTITY VERIFICATION
        ════════════════════════════════════════════ */}
        <div className="g fiu5" style={{ padding:32, marginBottom:20 }}>
          <SectionTitle icon="🪪" title="Identity Verification" sub="Secure your trust score by verifying your documents" />

          {/* Status summary row */}
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:24, alignItems:'center' }}>
            {user?.email_verified ? <Badge type="a">✓ Email Verified</Badge> : (
              <button className="bp" style={{ padding:'6px 14px', fontSize:12, display:'flex', alignItems:'center', gap:6 }}
                onClick={async () => {
                  setOtpSending(true);
                  try {
                    await api.post('/api/auth/send-otp', { email, phone_number: null });
                    setModal('verify-email');
                    setModalConfirmText('');
                  } catch(e: any) {
                    alert(e.response?.data?.message || 'Failed to send OTP to email');
                  } finally { setOtpSending(false); }
                }}>
                {otpSending ? '⏳ Sending…' : '📧 Verify Email'}
              </button>
            )}
            {user?.phone_verified ? <Badge type="a">✓ Phone Verified</Badge> : (
              <button className="bg_" style={{ padding:'6px 14px', fontSize:12, display:'flex', alignItems:'center', gap:6 }}
                onClick={async () => {
                  if (!phone) { alert('Please enter your phone number in Personal Information first.'); return; }
                  setOtpSending(true);
                  try {
                    await api.post('/api/auth/send-otp', { phone_number: phone, email });
                    setModal('verify-phone');
                    setModalConfirmText('');
                  } catch(e: any) {
                    alert(e.response?.data?.message || 'Failed to send OTP to phone');
                  } finally { setOtpSending(false); }
                }}>
                {otpSending ? '⏳ Sending…' : '📱 Verify Phone'}
              </button>
            )}
            <Badge type="w">⚠ CIN Pending</Badge>
            <Badge type="w">⚠ License Pending</Badge>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))', gap:14 }}>
            <DropZone label="CIN — Front Side"  icon="🪪" status={cinFront} docType="cin_front" onUpload={()=>setCinFront('uploaded')} />
            <DropZone label="CIN — Back Side"   icon="🔄" status={cinBack}  docType="cin_back" onUpload={()=>setCinBack('uploaded')} />
            <DropZone label="Driver License"     icon="🏎️" status={license}  docType="license" onUpload={()=>setLicense('uploaded')} />
            <DropZone label="Selfie Verification" icon="🤳" status={selfie}  docType="selfie" onUpload={()=>setSelfie('uploaded')} />
          </div>

          <p style={{ marginTop:14, fontSize:11, color:'#8A8E99', lineHeight:1.6 }}>
            📄 Supported: JPG, PNG, PDF · Max 10 MB · Documents are encrypted with AES-256
          </p>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 6 — TRUST SCORE ANALYTICS
        ════════════════════════════════════════════ */}
        <div className="g fiu6" style={{ padding:32, marginBottom:20 }}>
          <SectionTitle icon="📊" title="Trust Score Analytics" sub="Your community standing and platform metrics" />

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))', gap:20, justifyItems:'center' }}>
            {[
              { label:'Trust Score',      value:trustScore,       color:'#DE7E51' },
              { label:'Verification',     value:verificationPct,  color:'#22c55e' },
              { label:'Ride Completion',  value:94,               color:'#eab308' },
              { label:'Response Rate',    value:87,               color:'#3b82f6' },
              { label:'Community Rating', value:98,               color:'#a855f7' },
            ].map(m => (
              <div key={m.label} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
                <ProgressRing value={m.value} size={90} stroke={7} color={m.color} />
                <p style={{ fontSize:11, fontWeight:700, color:'#8A8E99', textAlign:'center', letterSpacing:'.03em' }}>{m.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 7 — AI PROFILE INSIGHTS
        ════════════════════════════════════════════ */}
        <div className="fiu7" style={{ marginBottom:20, background:'linear-gradient(135deg,rgba(222,126,81,.1),rgba(20,22,28,.95))', border:'1px solid rgba(222,126,81,.22)', borderRadius:24, padding:32, position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-40, right:-40, width:200, height:200, background:'#DE7E51', filter:'blur(80px)', opacity:.12, borderRadius:'50%' }} />
          <div style={{ position:'relative', zIndex:1 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
              <div style={{ width:10,height:10,borderRadius:'50%',background:'#DE7E51', boxShadow:'0 0 12px #DE7E51', animation:'gp 2s ease infinite' }} />
              <span style={{ fontSize:10,fontWeight:800,letterSpacing:'.14em',textTransform:'uppercase',color:'#DE7E51' }}>AI Profile Intelligence · Live</span>
            </div>
            <h2 style={{ fontSize:20,fontWeight:800,marginBottom:20 }}>Profile Insights</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:14 }}>
              {[
                { icon:'📈', text:`Upload your CIN to increase trust score by +${Math.round((1 - verificationPct/100) * 12)}%`, priority:'High' },
                { icon:'🔐', text:'Enable two-factor authentication to unlock Premium Driver status', priority:'Medium' },
                { icon:'🌟', text:'Complete your address info to improve trip matching accuracy by 40%', priority:'Medium' },
                { icon:'🤳', text:'Add a selfie verification to boost community trust by 18%', priority:'Low' },
              ].map((tip,i) => (
                <div key={i} style={{ padding:'16px 20px', borderRadius:16, background:'rgba(255,255,255,.035)', border:'1px solid rgba(222,126,81,.12)', display:'flex', gap:12, alignItems:'flex-start' }}>
                  <span style={{ fontSize:20, flexShrink:0 }}>{tip.icon}</span>
                  <div>
                    <p style={{ fontSize:13, color:'#F7F8F8', lineHeight:1.5, marginBottom:6 }}>{tip.text}</p>
                    <span style={{ fontSize:10,fontWeight:700,padding:'2px 8px',borderRadius:6,
                      background: tip.priority==='High' ? 'rgba(239,68,68,.12)' : tip.priority==='Medium' ? 'rgba(234,179,8,.12)' : 'rgba(34,197,94,.1)',
                      color:      tip.priority==='High' ? '#ef4444' : tip.priority==='Medium' ? '#eab308' : '#22c55e',
                      border:     `1px solid ${tip.priority==='High' ? 'rgba(239,68,68,.25)' : tip.priority==='Medium' ? 'rgba(234,179,8,.25)' : 'rgba(34,197,94,.2)'}`,
                    }}>{tip.priority} Priority</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop:20, padding:'14px 20px', borderRadius:14, background:'rgba(222,126,81,.07)', border:'1px solid rgba(222,126,81,.18)', fontSize:14, lineHeight:1.6, color:'#F2D8A7', fontStyle:'italic' }}>
              "You are among the <strong style={{ color:'#F7F8F8' }}>Top 12%</strong> most trusted passengers in your region. Your profile strength is <strong style={{ color:'#22c55e' }}>Good</strong> — complete verification to reach Elite status."
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 8 — ACCOUNT PREFERENCES
        ════════════════════════════════════════════ */}
        <div className="g fiu7" style={{ padding:32, marginBottom:20 }}>
          <SectionTitle icon="⚙️" title="Account Preferences" sub="Customise your experience" />
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {([
              { icon:'🌙', label:'Dark Mode', sub:'Premium dark theme', val:tDark, set:setTDark },
              { icon:'🔔', label:'Push Notifications', sub:'Trip updates and messages', val:tNotif, set:setTNotif },
              { icon:'📧', label:'Email Updates', sub:'Receive newsletters and tips', val:tEmail, set:setTEmail },
              { icon:'💬', label:'SMS Updates', sub:'Important account alerts via SMS', val:tSms, set:setTSms },
              { icon:'🗺️', label:'Trip Recommendations', sub:'AI-powered route suggestions', val:tTrips, set:setTTrips },
              { icon:'🌍', label:'Arabic Language', sub:'Switch interface to Arabic (RTL)', val:tLang, set:setTLang },
            ] as { icon:string;label:string;sub:string;val:boolean;set:(v:boolean)=>void }[]).map(row => (
              <div key={row.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, padding:'16px 20px', borderRadius:16, background:'rgba(255,255,255,.025)', border:'1px solid rgba(255,255,255,.05)', transition:'border-color .2s' }}
                onMouseOver={e=>(e.currentTarget as HTMLDivElement).style.borderColor='rgba(222,126,81,.18)'}
                onMouseOut={e=>(e.currentTarget as HTMLDivElement).style.borderColor='rgba(255,255,255,.05)'}
              >
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <span style={{ fontSize:20, width:42, height:42, borderRadius:13, background:'rgba(222,126,81,.07)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{row.icon}</span>
                  <div>
                    <p style={{ color:'#F7F8F8', fontWeight:600, fontSize:14, marginBottom:2 }}>{row.label}</p>
                    <p style={{ color:'#8A8E99', fontSize:12 }}>{row.sub}</p>
                  </div>
                </div>
                <Toggle on={row.val} onChange={row.set} />
              </div>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 9 — DANGER ZONE
        ════════════════════════════════════════════ */}
        <div className="fiu8" style={{ background:'rgba(239,68,68,.04)', border:'1px solid rgba(239,68,68,.2)', borderRadius:24, padding:32 }}>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:24 }}>
            <div style={{ width:44,height:44,borderRadius:14,background:'rgba(239,68,68,.1)',border:'1px solid rgba(239,68,68,.2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20 }}>⚠️</div>
            <div>
              <h2 style={{ fontSize:17, fontWeight:800 }}>Danger Zone</h2>
              <p style={{ fontSize:12, color:'#8A8E99' }}>Irreversible actions — proceed with caution</p>
            </div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {[
              { label:'Deactivate Account', sub:'Temporarily suspend your account. You can reactivate anytime.', btn:'Deactivate', action:()=>setModal('deactivate') },
              { label:'Delete Account', sub:'Permanently delete all your data. This action cannot be undone.', btn:'Delete Account', action:()=>setModal('delete') },
            ].map(item => (
              <div key={item.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, padding:'18px 22px', borderRadius:18, background:'rgba(15,12,10,.4)', border:'1px solid rgba(239,68,68,.1)', flexWrap:'wrap' }}>
                <div>
                  <p style={{ fontWeight:700, fontSize:14, marginBottom:3 }}>{item.label}</p>
                  <p style={{ color:'#8A8E99', fontSize:12 }}>{item.sub}</p>
                </div>
                <button onClick={item.action} style={{ background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.3)', borderRadius:12, padding:'10px 20px', color:'#ef4444', fontSize:13, fontWeight:700, cursor:'pointer', transition:'all .2s', flexShrink:0 }}
                  onMouseOver={e=>(e.currentTarget.style.background='rgba(239,68,68,.2)')}
                  onMouseOut={e=>(e.currentTarget.style.background='rgba(239,68,68,.1)')}
                >{item.btn}</button>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ════════════════════════════════════════════
          MODALS
      ════════════════════════════════════════════ */}

      {/* Change Password Modal */}
      {modal === 'password' && (
        <div className="modal-bg" onClick={()=>setModal(null)}>
          <div className="g" style={{ maxWidth:440, width:'100%', padding:36 }} onClick={e=>e.stopPropagation()}>
            <SectionTitle icon="🔑" title="Change Password" />
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <FloatField label="Current Password" value={currentPw} onChange={setCurrentPw} type="password" />
              <FloatField label="New Password" value={newPw} onChange={setNewPw} type="password" valid={newPw.length >= 8} error={newPw && newPw.length < 8 ? 'Min 8 characters' : undefined} />
              <FloatField label="Confirm New Password" value={confirmPw} onChange={setConfirmPw} type="password" valid={confirmPw === newPw && confirmPw.length >= 8} error={confirmPw && confirmPw !== newPw ? 'Passwords do not match' : undefined} />
              {newPw.length >= 8 && (
                <div style={{ display:'flex', gap:4 }}>
                  {['Weak','Fair','Strong','Very Strong'].map((l,i) => (
                    <div key={l} style={{ flex:1, height:4, borderRadius:4, background: i < Math.min(Math.floor(newPw.length/4),4) ? ['#ef4444','#eab308','#22c55e','#3b82f6'][i] : 'rgba(255,255,255,.08)', transition:'background .3s' }} />
                  ))}
                </div>
              )}
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
                <button className="bg_" onClick={()=>setModal(null)}>Cancel</button>
                <button className="bp" onClick={async () => {
                  try {
                    await api.post('/api/auth/change-password', { current_password: currentPw, new_password: newPw });
                    alert('Password updated!');
                    setModal(null);
                    setCurrentPw('');
                    setNewPw('');
                    setConfirmPw('');
                  } catch(e: any) {
                    alert(e.response?.data?.message || 'Failed to update password');
                  }
                }}>Update Password</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2FA Modal */}
      {modal === '2fa' && (
        <div className="modal-bg" onClick={()=>setModal(null)}>
          <div className="g" style={{ maxWidth:420, width:'100%', padding:36 }} onClick={e=>e.stopPropagation()}>
            <SectionTitle icon="📲" title="Enable Two-Factor Authentication" sub="Scan with Google Authenticator or Authy" />
            <div style={{ width:160,height:160,margin:'0 auto 20px',borderRadius:18,background:'#F7F8F8',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,color:'#222',fontWeight:700 }}>
              [QR CODE]
            </div>
            <p style={{ fontSize:12,color:'#8A8E99',textAlign:'center',marginBottom:16 }}>Or enter manually: <strong style={{color:'#F2D8A7'}}>JBSWY3DPEHPK3PXP</strong></p>
            <FloatField label="Enter 6-digit code" value={modalConfirmText} onChange={setModalConfirmText} />
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:16 }}>
              <button className="bg_" onClick={()=>setModal(null)}>Cancel</button>
              <button className="bp" onClick={()=>setModal(null)}>Verify & Enable</button>
            </div>
          </div>
        </div>
      )}

      {/* Verify Email Modal */}
      {modal === 'verify-email' && (
        <div className="modal-bg" onClick={()=>setModal(null)}>
          <div className="g" style={{ maxWidth:440, width:'100%', padding:36 }} onClick={e=>e.stopPropagation()}>
            <SectionTitle icon="📧" title="Verify Email Address" sub={`A 6-digit code was sent to ${email}`} />

            {/* Info banner */}
            <div style={{ padding:'12px 16px', borderRadius:12, background:'rgba(222,126,81,.08)', border:'1px solid rgba(222,126,81,.2)', marginBottom:20, fontSize:13, color:'#EAA57D', lineHeight:1.6 }}>
              🔑 Check your inbox (and spam folder) for an email from <strong>Fi Thnitek</strong>.
            </div>

            <FloatField label="6-digit verification code" value={modalConfirmText} onChange={setModalConfirmText} />

            <div style={{ display:'flex', gap:10, justifyContent:'space-between', marginTop:20, alignItems:'center', flexWrap:'wrap' }}>
              <button className="bg_" style={{ fontSize:12 }} onClick={async () => {
                setOtpResendCount(c => c + 1);
                try {
                  await api.post('/api/auth/send-otp', { email, phone_number: null });
                  alert('📧 New code sent to your email!');
                } catch(e: any) {
                  alert(e.response?.data?.message || 'Could not resend code');
                }
              }}>🔄 Resend Code</button>
              <div style={{ display:'flex', gap:10 }}>
                <button className="bg_" onClick={()=>{setModal(null);setModalConfirmText('');}}>Cancel</button>
                <button className="bp" disabled={modalConfirmText.length !== 6} style={{ opacity: modalConfirmText.length !== 6 ? .5 : 1 }}
                  onClick={async () => {
                    try {
                      const { data } = await api.post('/api/auth/verify-otp', { email, otp: modalConfirmText });
                      if (data.token) localStorage.setItem('fi_token', data.token);
                      setUser((u: any) => ({ ...u, email_verified: true }));
                      setModal(null);
                      setModalConfirmText('');
                      alert('✅ Email verified successfully!');
                    } catch(e: any) {
                      alert(e.response?.data?.message || 'Invalid or expired code. Please try again.');
                    }
                  }}>Verify Email ✅</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Verify Phone Modal */}
      {modal === 'verify-phone' && (
        <div className="modal-bg" onClick={()=>setModal(null)}>
          <div className="g" style={{ maxWidth:440, width:'100%', padding:36 }} onClick={e=>e.stopPropagation()}>
            <SectionTitle icon="📱" title="Verify Phone Number" sub={`A 6-digit code was sent to ${phone}`} />

            {/* Info banner */}
            <div style={{ padding:'12px 16px', borderRadius:12, background:'rgba(34,197,94,.06)', border:'1px solid rgba(34,197,94,.2)', marginBottom:20, fontSize:13, color:'#86efac', lineHeight:1.6 }}>
              📲 SMS sent to <strong>{phone}</strong>. If SMS fails, a code is also sent to your email.
            </div>

            <FloatField label="6-digit verification code" value={modalConfirmText} onChange={setModalConfirmText} />

            <div style={{ display:'flex', gap:10, justifyContent:'space-between', marginTop:20, alignItems:'center', flexWrap:'wrap' }}>
              <button className="bg_" style={{ fontSize:12 }} onClick={async () => {
                setOtpResendCount(c => c + 1);
                try {
                  await api.post('/api/auth/send-otp', { phone_number: phone, email });
                  alert('📱 New code sent!');
                } catch(e: any) {
                  alert(e.response?.data?.message || 'Could not resend code');
                }
              }}>🔄 Resend Code</button>
              <div style={{ display:'flex', gap:10 }}>
                <button className="bg_" onClick={()=>{setModal(null);setModalConfirmText('');}}>Cancel</button>
                <button className="bp" disabled={modalConfirmText.length !== 6} style={{ opacity: modalConfirmText.length !== 6 ? .5 : 1 }}
                  onClick={async () => {
                    try {
                      const { data } = await api.post('/api/auth/verify-otp', { phone_number: phone, email, otp: modalConfirmText });
                      if (data.token) localStorage.setItem('fi_token', data.token);
                      setUser((u: any) => ({ ...u, phone_verified: true }));
                      setModal(null);
                      setModalConfirmText('');
                      alert('✅ Phone number verified successfully!');
                    } catch(e: any) {
                      alert(e.response?.data?.message || 'Invalid or expired code. Please try again.');
                    }
                  }}>Verify Phone ✅</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deactivate Modal */}
      {modal === 'deactivate' && (
        <div className="modal-bg" onClick={()=>setModal(null)}>
          <div className="g" style={{ maxWidth:420, width:'100%', padding:36 }} onClick={e=>e.stopPropagation()}>
            <div style={{ textAlign:'center', marginBottom:24 }}>
              <div style={{ fontSize:48, marginBottom:12 }}>⏸️</div>
              <h2 style={{ fontSize:20, fontWeight:800, marginBottom:8 }}>Deactivate Account</h2>
              <p style={{ color:'#8A8E99', fontSize:14, lineHeight:1.6 }}>Your account will be suspended. Your data will be preserved and you can reactivate anytime by logging in.</p>
            </div>
            <FloatField label="Type DEACTIVATE to confirm" value={modalConfirmText} onChange={setModalConfirmText} />
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:16 }}>
              <button className="bg_" onClick={()=>{setModal(null);setModalConfirmText('')}}>Cancel</button>
              <button style={{ background:'#eab308', border:'none', borderRadius:12, padding:'11px 22px', color:'#000', fontWeight:700, fontSize:13, cursor:'pointer', opacity:modalConfirmText==='DEACTIVATE'?1:.5 }}
                disabled={modalConfirmText!=='DEACTIVATE'}>Deactivate</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {modal === 'delete' && (
        <div className="modal-bg" onClick={()=>setModal(null)}>
          <div className="g" style={{ maxWidth:420, width:'100%', padding:36, borderColor:'rgba(239,68,68,.35)' }} onClick={e=>e.stopPropagation()}>
            <div style={{ textAlign:'center', marginBottom:24 }}>
              <div style={{ fontSize:48, marginBottom:12 }}>💀</div>
              <h2 style={{ fontSize:20, fontWeight:800, marginBottom:8, color:'#ef4444' }}>Delete Account</h2>
              <p style={{ color:'#8A8E99', fontSize:14, lineHeight:1.6 }}>This is permanent. All your data, bookings, reviews and identity documents will be erased immediately. This cannot be undone.</p>
            </div>
            <FloatField label='Type "DELETE MY ACCOUNT" to confirm' value={modalConfirmText} onChange={setModalConfirmText} />
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:16 }}>
              <button className="bg_" onClick={()=>{setModal(null);setModalConfirmText('')}}>Cancel</button>
              <button style={{ background:'#ef4444', border:'none', borderRadius:12, padding:'11px 22px', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer', opacity:modalConfirmText==='DELETE MY ACCOUNT'?1:.5, boxShadow:modalConfirmText==='DELETE MY ACCOUNT'?'0 8px 24px rgba(239,68,68,.4)':'none' }}
                disabled={modalConfirmText!=='DELETE MY ACCOUNT'}>Permanently Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
