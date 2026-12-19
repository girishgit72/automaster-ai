import { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { BookOpen, BrainCircuit, Code2, Gauge, LogOut, MessageCircle, Send, Settings, Wrench, UserRound, Trash2 } from 'lucide-react';

type User = { id: number; name: string; email: string };
type Course = { slug: string; title: string; description: string; category: string; level: string; completed_lessons: number; mastery: number };
type Dashboard = { name: string; courses_with_progress: number; completed_lessons: number; average_mastery: number };
type Tab = 'Overview' | 'Learning paths' | 'AI tutor' | 'Profile';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [tab, setTab] = useState<Tab>('Overview');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [subject, setSubject] = useState('Automotive Engineering');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [profileName, setProfileName] = useState('');
  const [health, setHealth] = useState<any>(null);

  const initials = useMemo(() => user?.name?.slice(0, 1).toUpperCase() || 'A', [user]);

  async function loadApp() {
    const [me, courseResponse, dash] = await Promise.all([
      api.get<User>('/auth/me'), api.get<Course[]>('/courses'), api.get<Dashboard>('/dashboard')
    ]);
    setUser(me.data);
    setProfileName(me.data.name);
    setCourses(courseResponse.data);
    setDashboard(dash.data);
  }

  useEffect(() => {
    if (localStorage.getItem('automaster_access_token')) {
      loadApp().catch(() => setUser(null));
    }
    api.get('/health').then(r => setHealth(r.data)).catch(() => setHealth(null));
    const onUnauthorized = () => setUser(null);
    window.addEventListener('automaster:unauthorized', onUnauthorized);
    return () => window.removeEventListener('automaster:unauthorized', onUnauthorized);
  }, []);

  async function submitAuth(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const endpoint = authMode === 'register' ? '/auth/register' : '/auth/login';
      const payload = authMode === 'register' ? { name, email, password } : { email, password };
      const response = await api.post(endpoint, payload);
      localStorage.setItem('automaster_access_token', response.data.access_token);
      await loadApp();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not connect to AutoMaster AI API.');
    } finally { setBusy(false); }
  }

  function logout() {
    localStorage.removeItem('automaster_access_token');
    setUser(null); setCourses([]); setDashboard(null); setAnswer('');
    setTab('Overview');
  }

  async function askTutor(e: React.FormEvent) {
    e.preventDefault(); if (!question.trim()) return;
    setBusy(true); setAnswer(''); setError('');
    try {
      const response = await api.post('/tutor', { message: question, subject });
      setAnswer(response.data.answer);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'The AI tutor request failed.');
    } finally { setBusy(false); }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const response = await api.patch('/auth/me', { name: profileName });
      setUser(response.data); setMessage('Profile updated successfully.');
    } catch (err: any) { setError(err.response?.data?.detail || 'Could not update profile.'); }
    finally { setBusy(false); }
  }

  async function deleteAccount() {
    const confirmed = window.confirm('Permanently delete your account and associated progress and AI tutor history? This cannot be undone.');
    if (!confirmed) return;
    setBusy(true);
    try { await api.delete('/auth/me'); logout(); }
    catch (err: any) { setError(err.response?.data?.detail || 'Account deletion failed.'); }
    finally { setBusy(false); }
  }

  if (!user) return <div className="auth-page"><section className="auth-card">
    <div className="brand-symbol"><Gauge size={24}/></div>
    <span className="eyebrow">YOUR PERSONAL LEARNING ENGINE</span>
    <h1>AutoMaster <em>AI</em></h1>
    <p className="muted">Master engineering. Think in code. Learn without limits.</p>
    <form onSubmit={submitAuth} className="auth-form">
      {authMode === 'register' && <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" minLength={2} required/></label>}
      <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></label>
      <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required/></label>
      {error && <p className="error">{error}</p>}
      <button className="primary full" disabled={busy}>{busy?'Please wait…':authMode==='register'?'Create account':'Sign in'}</button>
    </form>
    <button className="link-button" onClick={()=>{setAuthMode(authMode==='login'?'register':'login');setError('')}}>
      {authMode==='login'?"New to AutoMaster AI? Create an account":"Already have an account? Sign in"}
    </button>
  </section></div>;

  const nav: {label:Tab; icon:any}[] = [
    {label:'Overview',icon:Gauge},{label:'Learning paths',icon:BookOpen},{label:'AI tutor',icon:MessageCircle},{label:'Profile',icon:Settings}
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-symbol small"><Gauge size={19}/></div><b>AutoMaster <em>AI</em></b></div>
      <span className="side-caption">WORKSPACE</span>
      {nav.map(item=><button key={item.label} className={`nav-link ${tab===item.label?'active':''}`} onClick={()=>{setTab(item.label);setError('');setMessage('')}}><item.icon size={18}/>{item.label}</button>)}
      <div className="sidebar-user"><div className="avatar">{initials}</div><div className="user-info"><b>{user.name}</b><small>{user.email}</small></div><button className="logout" title="Sign out" onClick={logout}><LogOut size={17}/></button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div><span className="eyebrow">LEARNING WORKSPACE</span><h2>{tab}</h2></div><div className="system-status"><span className="online-dot"/> API {health?.status==='ok'?'ONLINE':'CHECK'} <span className="avatar mini">{initials}</span></div></header>

      {tab==='Overview' && <>
        <section className="hero"><div><span className="eyebrow">WELCOME BACK, {user.name.toUpperCase()}</span><h1>Build skills that <em>move you forward.</em></h1><p>Your learning hub for automotive engineering, Python and algorithms.</p><button className="primary" onClick={()=>setTab('Learning paths')}>Explore learning paths <span>→</span></button></div><div className="hero-graphic"><div className="ring ring-a"/><div className="ring ring-b"/><Gauge size={86}/></div></section>
        <section className="metrics">
          <Metric label="AVAILABLE LEARNING PATHS" value={String(courses.length).padStart(2,'0')} hint="Ready to explore"/>
          <Metric label="LESSONS COMPLETED" value={String(dashboard?.completed_lessons||0).padStart(2,'0')} hint="Across your courses"/>
          <Metric label="AVERAGE MASTERY" value={`${dashboard?.average_mastery||0}%`} hint="Your current progress"/>
        </section>
        <SectionTitle eyebrow="YOUR CURRICULUM" title="Choose your next challenge" action={()=>setTab('Learning paths')}/>
        <div className="course-grid">{courses.map((course,i)=><CourseCard key={course.slug} course={course} icon={i===0?<Wrench/>:i===1?<Code2/>:<BrainCircuit/>} onOpen={()=>setTab(course.category==='Automotive'?'Learning paths':'Learning paths')}/>)}</div>
        <div className="info-strip"><BrainCircuit/><div><b>AI-powered learning is ready to connect</b><p>Configure your OpenAI API key in the backend environment to activate the tutor.</p></div><button className="text-action" onClick={()=>setTab('AI tutor')}>Open AI tutor →</button></div>
      </>}

      {tab==='Learning paths' && <><SectionTitle eyebrow="STRUCTURED CURRICULUM" title="Your learning paths"/><div className="course-grid">{courses.map((course,i)=><CourseCard key={course.slug} course={course} icon={i===0?<Wrench/>:i===1?<Code2/>:<BrainCircuit/>} onOpen={()=>setMessage('The detailed lesson curriculum is part of Phase 2.')}/>)}</div>{message&&<p className="notice">{message}</p>}</>}

      {tab==='AI tutor' && <section className="panel"><span className="eyebrow">OPENAI-POWERED LEARNING ASSISTANT</span><h3>Ask AutoMaster AI</h3><p className="muted">Ask for explanations, engineering concepts, Python help or DSA guidance. Your tutor conversations are stored against your account.</p>
        <label className="field-label">Subject<select value={subject} onChange={e=>setSubject(e.target.value)}><option>Automotive Engineering</option><option>Python Programming</option><option>Data Structures & Algorithms</option></select></label>
        <form onSubmit={askTutor} className="tutor-form"><textarea rows={5} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="What would you like to understand today?"/><button className="primary" disabled={busy}>{busy?'Thinking…':'Send to AutoMaster AI'} <Send size={16}/></button></form>
        {error&&<p className="error">{error}</p>}{answer&&<div className="answer-card"><b><BrainCircuit size={17}/> AutoMaster AI</b><p>{answer}</p></div>}
      </section>}

      {tab==='Profile' && <section className="panel profile-panel"><span className="eyebrow">ACCOUNT SETTINGS</span><h3>Your profile</h3><div className="profile-summary"><div className="avatar large">{initials}</div><div><b>{user.name}</b><p>{user.email}</p></div></div>
        <form onSubmit={saveProfile}><label className="field-label">Display name<input value={profileName} onChange={e=>setProfileName(e.target.value)} minLength={2} required/></label><label className="field-label">Email address<input value={user.email} disabled/></label><button className="primary" disabled={busy}>Save profile</button></form>
        {message&&<p className="success">{message}</p>}{error&&<p className="error">{error}</p>}
        <div className="danger-zone"><div><b>Delete account</b><p>Permanently remove your account, progress and tutor history.</p></div><button className="danger-button" onClick={deleteAccount} disabled={busy}><Trash2 size={15}/> Delete account</button></div>
      </section>}
    </main>
  </div>;
}

function Metric({label,value,hint}:{label:string;value:string;hint:string}) {
  return <article className="metric"><span>{label}</span><b>{value}</b><small>{hint}</small></article>;
}
function SectionTitle({eyebrow,title,action}:{eyebrow:string;title:string;action?:()=>void}) {
  return <div className="section-title"><div><span className="eyebrow">{eyebrow}</span><h3>{title}</h3></div>{action&&<button className="text-action" onClick={action}>View all →</button>}</div>;
}
function CourseCard({course,icon,onOpen}:{course:Course;icon:any;onOpen:()=>void}) {
  return <article className="course-card"><div className="course-icon">{icon}</div><span className="course-category">{course.category} · {course.level}</span><h3>{course.title}</h3><p>{course.description}</p><div className="progress-meta"><span>{course.completed_lessons} lessons completed</span><b>{course.mastery}%</b></div><div className="progress-track"><div style={{width:`${course.mastery}%`}}/></div><button className="card-action" onClick={onOpen}>Explore learning path →</button></article>;
}
