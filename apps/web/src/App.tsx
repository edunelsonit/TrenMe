import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronDown, CircleHelp,
  ClipboardCheck, CloudOff, GraduationCap, Headphones, Home, LockKeyhole, Menu,
  MessageCircle, MoreHorizontal, Play, Plus, Search, Send, Settings2,
  ShieldCheck, Sparkles, Volume2, X,
} from 'lucide-react';

type Subject = { code: string; name: string };
type View = 'home' | 'practice' | 'progress';
type Learner = { surname: string; firstName: string; otherName: string; dob: string; sex: string; phone: string };
const defaults: Learner = { surname: '', firstName: '', otherName: '', dob: '', sex: '', phone: '' };
const emptyState = {
  institution: { name: 'Demo Secondary School', location: 'Lagos State', session: '2025 / 2026' },
  subjects: [
    { code: '204001', name: 'Christian Religious Studies' }, { code: '204002', name: 'Geography' },
    { code: '301001', name: 'English Language' }, { code: '402001', name: 'General Mathematics' },
    { code: '506002', name: 'Biology' }, { code: '513001', name: 'Physics' },
    { code: '518001', name: 'Chemistry' }, { code: '620002', name: 'Economics' },
  ],
};
const steps = ['Introduction', 'Student details', 'Choose subjects', 'Review'];

export default function App() {
  const [view, setView] = useState<View>('home');
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Learner>(() => ({ ...defaults, ...JSON.parse(localStorage.getItem('trenme-draft') || '{}') }));
  const [available, setAvailable] = useState<Subject[]>(emptyState.subjects);
  const [selected, setSelected] = useState<Subject[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([{ from: 'assistant', text: 'Hello! I can explain this practice workflow. What would you like help with?' }]);
  const [done, setDone] = useState(false);
  const [activeMenu, setActiveMenu] = useState('');
  const [ribbonTab, setRibbonTab] = useState('Registration');
  const [taskbarVisible, setTaskbarVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [attempts, setAttempts] = useState(() => Number(localStorage.getItem('trenme-completed-tasks') || 0));
  const [learnerCount, setLearnerCount] = useState(3);

  useEffect(() => {
    fetch('/api/state').then((r) => r.ok ? r.json() : Promise.reject()).then((data) => {
      if (data.subjects?.length) setAvailable(data.subjects);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);
  useEffect(() => { if (!toast) return; const id = window.setTimeout(() => setToast(''), 2800); return () => window.clearTimeout(id); }, [toast]);

  const filtered = useMemo(() => available.filter((s) => `${s.code} ${s.name}`.toLowerCase().includes(query.toLowerCase())), [available, query]);
  const update = (key: keyof Learner, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const saveDraft = () => { localStorage.setItem('trenme-draft', JSON.stringify(form)); setToast('Draft saved on this device'); };
  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) { setToast('Voice playback is not available in this browser'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text); utterance.lang = 'en-NG'; utterance.rate = 0.92; window.speechSynthesis.speak(utterance);
  };
  const addSubject = (subject: Subject) => { setAvailable((list) => list.filter((s) => s.code !== subject.code)); setSelected((list) => [...list, subject]); };
  const removeSubject = (subject: Subject) => { setSelected((list) => list.filter((s) => s.code !== subject.code)); setAvailable((list) => [...list, subject].sort((a, b) => a.name.localeCompare(b.name))); };
  const answerQuestion = () => {
    const q = question.trim(); if (!q) return;
    const lower = q.toLowerCase();
    const answer = lower.includes('subject') ? 'Choose a subject from Available and select Add. You can remove a subject from Your selection before you review.'
      : lower.includes('date') || lower.includes('birth') ? 'Enter the learner’s date of birth as it appears on the school record, then check it before continuing.'
      : lower.includes('phone') || lower.includes('guardian') ? 'Use an active parent or guardian phone number. This practice screen does not send the number anywhere.'
      : lower.includes('name') ? 'Enter the learner’s name as it appears on the school record. The surname and first name are required.'
      : 'This is a safe practice flow. Complete the marked fields, review your choices, and try again if you see validation feedback.';
    setMessages((list) => [...list, { from: 'user', text: q }, { from: 'assistant', text: answer }]); setQuestion('');
  };
  const start = () => { setStep(0); setDone(false); setView('practice'); };
  const next = () => {
    if (step === 1 && (!form.surname.trim() || !form.firstName.trim() || !form.dob || !form.sex)) { setToast('Complete the required fields to continue'); return; }
    if (step === 2 && selected.length === 0) { setToast('Choose at least one subject to continue'); return; }
    if (step < 3) { setStep(step + 1); if (step === 1) saveDraft(); }
  };
  const complete = () => { setDone(true); setAttempts((n) => { const updated = n + 1; localStorage.setItem('trenme-completed-tasks', String(updated)); return updated; }); setLearnerCount((n) => n + 1); localStorage.setItem('trenme-draft', JSON.stringify(form)); };

  return <div className="app-shell">
    <header className="setup-strip"><div><b>WAEC CASS Setup</b><span className="setup-indicator">{view === 'practice' ? `Step ${step + 1} of 4: ${steps[step]}` : view === 'progress' ? 'Practice progress' : 'Dashboard active'}</span></div><div className="setup-actions"><button onClick={start}>Restart practice flow</button><button onClick={() => setView('home')}>Skip to dashboard</button><button onClick={() => setTaskbarVisible(!taskbarVisible)}>{taskbarVisible ? 'Toggle taskbar' : 'Show taskbar'}</button></div></header>
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); setView('home'); }}><span className="brand-mark">t</span><span><b>trenme</b><small>Practice makes ready.</small></span></a>
      <div className="workspace-label">WORKSPACE</div>
      <button className="workspace-switch"><span className="school-avatar">D</span><span className="workspace-text"><b>Demo Secondary School</b><small>School workspace</small></span><ChevronDown size={16} /></button>
      <div className="nav-label">LEARN</div>
      <nav className="nav-list">
        <button className={view === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => { setView('home'); setMenuOpen(false); }}><Home size={18} /> Overview</button>
        <button className={view === 'practice' ? 'nav-link active' : 'nav-link'} onClick={() => { setView('practice'); setMenuOpen(false); }}><BookOpen size={18} /> Practice modules <span className="nav-count">1</span></button>
        <button className={view === 'progress' ? 'nav-link active' : 'nav-link'} onClick={() => { setView('progress'); setMenuOpen(false); }}><ClipboardCheck size={18} /> My progress</button>
      </nav>
      <div className="nav-label admin-label">MANAGE</div>
      <nav className="nav-list"><button className="nav-link" onClick={() => setToast('Institution reports are coming soon')}><GraduationCap size={18} /> Learners</button><button className="nav-link" onClick={() => setToast('Institution reports are coming soon')}><Settings2 size={18} /> Settings</button></nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><CircleHelp size={18} /></span><b>Need a hand?</b><p>Ask your practice assistant whenever you get stuck.</p><button onClick={() => setAssistantOpen(true)}>Get help <ArrowRight size={14} /></button></div><button className="profile-button"><span className="profile-avatar">AO</span><span><b>Alex Okafor</b><small>Teacher account</small></span><MoreHorizontal size={18} /></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu"><Menu size={20} /></button><div className="crumb">Workspace <span>/</span> <b>{view === 'home' ? 'Overview' : view === 'progress' ? 'My progress' : 'Practice'}</b></div><div className="top-actions"><span className="offline-pill"><span /> Offline ready</span><button className="icon-button" aria-label="Notifications" onClick={() => setToast('You’re all caught up')}><span className="notification-dot" />◌</button><span className="top-avatar">AO</span></div></header>
      <nav className="classic-menubar" aria-label="WAEC application menu">
        {['File', 'Register', 'Edit', 'Reports', 'Administration', 'Tools', 'Help'].map((name) => <div className="menu-wrap" key={name}>
          <button className={activeMenu === name ? 'menu-item menu-open' : 'menu-item'} onClick={() => setActiveMenu(activeMenu === name ? '' : name)}>{name}</button>
          {activeMenu === name && <div className="classic-dropdown">
            {(name === 'File' ? ['Save practice draft', 'Return to dashboard'] : name === 'Register' ? ['Student registration', 'Student and subject selection'] : name === 'Reports' ? ['Practice progress', 'Registration summary'] : name === 'Tools' || name === 'Help' ? ['Listen to instructions', 'Practice assistant'] : ['School details', 'Practice workspace']).map((item) => <button key={item} onClick={() => {
              setActiveMenu('');
              if (item.toLowerCase().includes('assistant')) setAssistantOpen(true);
              else if (item.toLowerCase().includes('progress') || item.toLowerCase().includes('summary')) setView('progress');
              else if (item.toLowerCase().includes('listen')) speak('This is a guided WAEC CASS practice simulation. Follow each step and use sample information only.');
              else if (item.toLowerCase().includes('save')) saveDraft();
              else if (item.toLowerCase().includes('registration') || item.toLowerCase().includes('subject')) start();
              else setToast('This workspace uses fictional practice data');
            }}>{item}</button>)}
          </div>}
        </div>)}
      </nav>
      <div className="classic-ribbon-tabs">{['Registration', 'Administration', 'Reports', 'Help'].map((tab) => <button key={tab} className={ribbonTab === tab ? 'ribbon-tab active' : 'ribbon-tab'} onClick={() => setRibbonTab(tab)}>{tab}</button>)}</div>
      <div className="classic-ribbon">
        {(ribbonTab === 'Registration' ? ['School details', 'Students & subjects', 'Edit registration', 'Subject basis', 'Candidate basis', 'Edit CASS', 'Close'] : ribbonTab === 'Reports' ? ['Practice progress', 'Registration summary', 'Export practice report'] : ribbonTab === 'Administration' ? ['School details', 'Offline status', 'Practice guide'] : ['Quick guide', 'Voice instructions', 'Ask assistant']).map((label, index) => <button className="ribbon-command" key={label} onClick={() => {
          if (label.toLowerCase().includes('progress') || label.toLowerCase().includes('summary')) setView('progress');
          else if (label.toLowerCase().includes('assistant')) setAssistantOpen(true);
          else if (label.toLowerCase().includes('listen')) speak('Use the ribbon or practice steps to navigate. Your draft stays on this device.');
          else if (label === 'Close') setView('home');
          else if (label.toLowerCase().includes('subject')) { start(); setStep(2); }
          else if (label.toLowerCase().includes('cass') || label.toLowerCase().includes('registration')) start();
          else setToast('This workspace uses fictional practice data');
        }}><span className={`ribbon-art ribbon-art-${index % 6}`}>{['School', 'Learners', 'Edit', 'Subject', 'Candidate', 'CASS', 'Exit'][index % 7]}</span><span className="ribbon-label">{label}</span><small>{index < 2 ? 'Registration' : index < 6 ? 'CASS Capture' : 'Log Out | Quit'}</small></button>)}
      </div>
      <div className={view === 'home' ? 'content dashboard-content' : 'content'}>
        {view === 'home' && <>
          <div className="waec-dashboard"><div className="record-badge"><i /> Baptist Academy, Gembu <span>·</span> {attempts} Practice Tasks Completed</div><div className="canvas-info"><span>WAEC member states · CASS capture practice environment</span><button onClick={start}>Open CASS Entry <ArrowRight size={14} /></button></div></div>
          <div className="welcome-row"><div><div className="eyebrow">MONDAY, 12 MAY 2025 <span className="eyebrow-dot" /> GOOD MORNING</div><h1>Good morning, Alex <span className="wave">✳</span></h1><p className="subheading">A little practice today builds confidence for the real thing.</p></div><button className="outline-button" onClick={() => setToast('Your workspace is in practice mode')}><span className="live-dot" /> Practice workspace <ChevronDown size={15} /></button></div>
          <section className="hero-card"><div className="hero-copy"><span className="hero-kicker"><span className="kicker-line" /> YOUR LEARNING PATH</span><h2>Get ready for<br />WAEC CASS.</h2><p>Practise student registration in a safe, guided environment. Nothing you enter here reaches a live portal.</p><button className="primary-button" onClick={start}><Play size={15} fill="currentColor" /> Continue learning <ArrowRight size={16} /></button><div className="hero-note"><ShieldCheck size={15} /> Safe practice · No live records</div></div><div className="hero-art"><div className="art-glow" /><div className="art-circle c1" /><div className="art-circle c2" /><div className="art-sheet"><div className="sheet-top"><span className="sheet-mini-brand">t</span><span>WAEC CASS</span><span className="sheet-dots">•••</span></div><div className="sheet-title">Candidate registration <span className="check-badge"><Check size={11} /></span></div><div className="sheet-label">STUDENT DETAILS</div><div className="sheet-line wide" /><div className="sheet-line half" /><div className="sheet-label sheet-label2">SUBJECT SELECTION</div><div className="sheet-tags"><i>English</i><i>Maths</i><i>Biology</i></div><div className="sheet-footer"><span><CheckCircle2 size={13} /> Draft saved</span><span className="sheet-next">Next <ArrowRight size={12} /></span></div></div><div className="float-card float-card-top"><span className="float-check"><Check size={13} /></span><span><b>Looking good!</b><small>Required fields complete</small></span></div><div className="float-card float-card-bottom"><span className="float-spark"><Sparkles size={16} /></span><span><b>You’ve got this</b><small>One step at a time</small></span></div><span className="decor-star">✳</span><span className="decor-plus">+</span></div></section>
          <div className="section-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h2 className="section-title">A good place to start</h2></div><button className="text-button" onClick={() => setView('progress')}>View your progress <ArrowRight size={15} /></button></div>
          <section className="overview-grid"><article className="module-card"><div className="module-top"><div className="module-icon"><ClipboardCheck size={20} /></div><span className="status-chip"><span /> READY TO PRACTISE</span></div><h3>WAEC CASS</h3><p>Student registration · Guided simulation</p><div className="module-divider" /><div className="module-meta"><span><BookOpen size={15} /> 4 guided steps</span><span><Volume2 size={15} /> Voice help</span><span><CloudOff size={15} /> Works offline</span></div><button className="module-action" onClick={start}>Open module <ArrowRight size={15} /></button></article>
            <article className="progress-card"><div className="progress-card-head"><div><div className="eyebrow">YOUR PRACTICE</div><h3>Small steps add up.</h3></div><span className="progress-icon"><Sparkles size={18} /></span></div><div className="stats-row"><div><strong>{attempts}</strong><span>Tasks completed</span></div><div><strong>{attempts ? '100%' : '—'}</strong><span>Accuracy</span></div><div><strong>{attempts ? '4' : '0'}</strong><span>Steps practised</span></div></div><div className="progress-bottom"><div className="avatar-stack"><span>AO</span><span>TM</span><span>+{learnerCount}</span></div><span>Your school workspace <span className="progress-bar"><i style={{ width: attempts ? '35%' : '8%' }} /></span></span></div></article></section>
          <div className="safety-banner"><div className="safety-icon"><LockKeyhole size={17} /></div><div><b>A safe space to learn</b><p>This is a training simulation. Practise freely—no data is sent to WAEC or any live system.</p></div><button onClick={() => setToast('This module uses example data and saves drafts only on this device.')}>How it works <ArrowRight size={14} /></button></div>
        </>}
        {view === 'practice' && <PracticeView step={step} setStep={setStep} form={form} update={update} available={available} selected={selected} filtered={filtered} query={query} setQuery={setQuery} addSubject={addSubject} removeSubject={removeSubject} next={next} saveDraft={saveDraft} speak={speak} done={done} complete={complete} start={start} goHome={() => setView('home')} back={() => { if (step > 0) setStep(step - 1); else setView('home'); }} />}
        {view === 'progress' && <section className="progress-page"><div className="eyebrow">YOUR LEARNING</div><h1>My progress</h1><p className="subheading">Your practice history stays on this device.</p><div className="progress-summary"><div><span>Tasks completed</span><b>{attempts}</b></div><div><span>Modules started</span><b>{attempts ? 1 : 0}</b></div><div><span>Current learning path</span><b>WAEC CASS</b></div></div><div className="empty-state"><div className="empty-icon"><ClipboardCheck size={22} /></div><h3>{attempts ? 'You’ve completed your first practice task.' : 'Your learning journey starts here.'}</h3><p>{attempts ? 'Keep practising to build confidence with each step.' : 'Complete a guided simulation and your progress will show here.'}</p><button className="primary-button" onClick={start}>Start a practice task <ArrowRight size={15} /></button></div></section>}
      </div>
      <footer className="footer"><span>© 2025 TrenMe · Built for confident practice</span><span><span className="footer-safe"><ShieldCheck size={13} /> Safe training environment</span><button onClick={() => setAssistantOpen(true)}>Help</button></span></footer>
    </main>
    {taskbarVisible && <div className="win-taskbar"><button className="taskbar-hide" onClick={() => setTaskbarVisible(false)}>Hide Bar</button><div className="taskbar-icons"><button className="windows-start" title="Start"><span /><span /><span /><span /></button><button title="Search" onClick={() => setToast('This is the TrenMe practice workspace')}>⌕</button><button title="File Explorer" onClick={() => setToast('Practice drafts stay on this device')}>▣</button><button title="WAEC CASS Offline" className="taskbar-active" onClick={() => setView('home')}>W</button></div><div className="taskbar-clock"><b>{new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</b><span>{new Date().toLocaleDateString()}</span></div></div>}
    {!taskbarVisible && <button className="restore-taskbar" onClick={() => setTaskbarVisible(true)}>Show taskbar</button>}
    <button className="assistant-fab" onClick={() => setAssistantOpen(true)} aria-label="Open practice assistant"><MessageCircle size={19} /><span>Need help?</span></button>
    {assistantOpen && <div className="assistant-panel"><div className="assistant-head"><span className="assistant-mark"><Sparkles size={16} /></span><div><b>Practice assistant</b><small><span className="online-dot" /> Here to guide you</small></div><button onClick={() => setAssistantOpen(false)} aria-label="Close assistant"><X size={18} /></button></div><div className="assistant-context"><BookOpen size={14} /> WAEC CASS · {steps[step]}</div><div className="chat-messages">{messages.map((m, i) => <div key={i} className={`chat-bubble ${m.from}`}>{m.text}</div>)}</div><div className="assistant-prompts"><button onClick={() => { setQuestion('How do I choose subjects?'); }}>Choosing subjects</button><button onClick={() => { setQuestion('What details are required?'); }}>Required details</button></div><form className="chat-form" onSubmit={(e) => { e.preventDefault(); answerQuestion(); }}><input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask a question..." aria-label="Ask the assistant" /><button type="button" onClick={() => speak(messages[messages.length - 1].text)} aria-label="Read answer aloud"><Volume2 size={17} /></button><button className="send-button" aria-label="Send question"><Send size={16} /></button></form><div className="assistant-foot"><LockKeyhole size={12} /> Answers use this training guide only</div></div>}
    {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    {loading && <div className="sync-indicator">Connecting to practice workspace…</div>}
  </div>;
}

function PracticeView({ step, setStep, form, update, available, selected, filtered, query, setQuery, addSubject, removeSubject, next, saveDraft, speak, done, complete, start, goHome, back }: {
  step: number; setStep: (n: number) => void; form: Learner; update: (key: keyof Learner, value: string) => void; available: Subject[]; selected: Subject[]; filtered: Subject[]; query: string; setQuery: (s: string) => void; addSubject: (s: Subject) => void; removeSubject: (s: Subject) => void; next: () => void; saveDraft: () => void; speak: (s: string) => void; done: boolean; complete: () => void; start: () => void; goHome: () => void; back: () => void;
}) {
  const [saved, setSaved] = useState(false);
  const field = (key: keyof Learner, label: string, required = false, type = 'text') => <label className="form-field">{label}{required && <em> *</em>}<input type={type} value={form[key]} onChange={(e) => update(key, e.target.value)} required={required} /></label>;
  return <div className="practice-page"><button className="back-link" onClick={back}><ArrowLeft size={15} /> Back to {step === 0 ? 'overview' : 'previous step'}</button>
        {done ? <div className="completion-card"><div className="completion-check"><Check size={29} /></div><div className="eyebrow">PRACTICE COMPLETE</div><h1>Well done, {form.firstName || 'Alex'}.</h1><p>You’ve completed the WAEC CASS student registration practice. Your progress is saved on this device.</p><div className="completion-summary"><div><span>Learner</span><b>{form.firstName} {form.surname}</b></div><div><span>Subjects selected</span><b>{selected.length}</b></div><div><span>Practice status</span><b className="complete-label"><CheckCircle2 size={15} /> Complete</b></div></div><div className="safe-note"><ShieldCheck size={17} /> No record was sent to WAEC. This was a practice simulation.</div><div className="completion-actions"><button className="primary-button" onClick={start}>Practise again <ArrowRight size={15} /></button><button className="outline-button" onClick={goHome}>Return to overview</button></div></div> : <>
      <div className="practice-heading"><div><div className="eyebrow">WAEC CASS <span className="eyebrow-dot" /> GUIDED PRACTICE</div><h1>Student registration</h1><p>Learn the process one step at a time, at your own pace.</p></div><button className="voice-button" onClick={() => speak(step === 1 ? 'Enter the learner’s details as they appear on the school record. Fields marked with an asterisk are required.' : step === 2 ? 'Choose subjects from the available list. You need at least one subject to continue.' : 'Follow the steps on screen. You can pause and replay these instructions whenever you need.') }><Volume2 size={17} /> Listen to instructions</button></div>
      <div className="stepper">{steps.map((name, index) => <button key={name} className={`step-item ${index === step ? 'current' : ''} ${index < step ? 'complete' : ''}`} onClick={() => index <= step && setStep(index)}><span className="step-number">{index < step ? <Check size={14} /> : String(index + 1).padStart(2, '0')}</span><span className="step-name">{name}</span>{index < steps.length - 1 && <i className="step-connector" />}</button>)}</div>
      <div className="practice-layout"><section className="task-card">
        {step === 0 && <div className="intro-step"><div className="intro-icon"><ClipboardCheck size={23} /></div><div className="eyebrow">BEFORE YOU BEGIN</div><h2>A safe place to practise.</h2><p>You’ll work through a sample student registration, just like the process used in WAEC CASS. We’ll guide you through each part.</p><div className="intro-points"><div><span><ShieldCheck size={16} /></span><div><b>No live system access</b><small>Your practice stays separate from WAEC.</small></div></div><div><span><CloudOff size={16} /></span><div><b>Practice offline</b><small>Your draft is saved to this device.</small></div></div><div><span><Headphones size={16} /></span><div><b>Listen as you learn</b><small>Hear each instruction read aloud.</small></div></div></div><div className="sample-notice"><Sparkles size={16} /><span><b>Use sample information only.</b> Don’t enter real student records in this demo.</span></div></div>}
        {step === 1 && <div className="details-step"><div className="task-card-head"><div><div className="eyebrow">STEP 2 OF 4</div><h2>Student details</h2><p>Enter the learner’s basic information. <em>*</em> Required fields</p></div><span className="task-icon"><ClipboardCheck size={19} /></span></div><div className="form-divider" /><div className="form-section-label">PERSONAL INFORMATION</div><div className="form-grid">{field('surname', 'Surname', true)}{field('firstName', 'First name', true)}{field('otherName', 'Other name')} {field('dob', 'Date of birth', true, 'date')}<label className="form-field">Sex <em>*</em><select value={form.sex} onChange={(e) => update('sex', e.target.value)} required><option value="">Select an option</option><option>Female</option><option>Male</option></select></label>{field('phone', 'Parent / guardian phone')}</div><div className="sample-notice compact"><ShieldCheck size={15} /><span>This is a practice form. Use fictional sample information.</span></div></div>}
        {step === 2 && <div className="subjects-step"><div className="task-card-head"><div><div className="eyebrow">STEP 3 OF 4</div><h2>Choose subjects</h2><p>Select the subjects this learner is practising with.</p></div><span className="task-icon"><BookOpen size={19} /></span></div><div className="form-divider" /><div className="subject-columns"><div><div className="list-heading"><div><b>Available subjects</b><small>{available.length} subjects</small></div><label className="subject-search"><Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" /></label></div><div className="subject-list">{filtered.length ? filtered.map((subject) => <div className="subject-row" key={subject.code}><span className="subject-code">{subject.code}</span><b>{subject.name}</b><button onClick={() => addSubject(subject)} aria-label={`Add ${subject.name}`}><Plus size={16} /></button></div>) : <div className="no-results">No subjects match your search.</div>}</div></div><div><div className="list-heading"><div><b>Your selection</b><small>{selected.length} selected</small></div></div><div className="subject-list selected-list">{selected.length ? selected.map((subject) => <div className="subject-row" key={subject.code}><span className="subject-code">{subject.code}</span><b>{subject.name}</b><button className="remove-subject" onClick={() => removeSubject(subject)} aria-label={`Remove ${subject.name}`}><X size={15} /></button></div>) : <div className="selection-empty"><div className="empty-plus"><Plus size={16} /></div><b>No subjects yet</b><span>Add from the list on the left.</span></div>}</div></div></div></div>}
        {step === 3 && <div className="review-step"><div className="task-card-head"><div><div className="eyebrow">STEP 4 OF 4</div><h2>Review your practice</h2><p>Take a moment to check what you entered before finishing.</p></div><span className="task-icon"><CheckCircle2 size={19} /></span></div><div className="form-divider" /><div className="review-block"><div><div><span className="review-num">01</span><b>Student details</b></div><button onClick={() => setStep(1)}>Edit <ArrowRight size={14} /></button></div><dl><dt>Name</dt><dd>{form.firstName} {form.otherName} {form.surname}</dd><dt>Date of birth</dt><dd>{form.dob || '—'}</dd><dt>Sex</dt><dd>{form.sex || '—'}</dd></dl></div><div className="review-block"><div><div><span className="review-num">02</span><b>Selected subjects</b></div><button onClick={() => setStep(2)}>Edit <ArrowRight size={14} /></button></div><div className="review-subjects">{selected.map((s) => <span key={s.code}>{s.name}</span>)}</div></div><div className="sample-notice"><ShieldCheck size={16} /><span>These details are for practice only and stay on this device.</span></div></div>}
        <div className="task-footer"><button className="save-button" onClick={() => { saveDraft(); setSaved(true); }}><CheckCircle2 size={15} /> {saved ? 'Draft saved' : 'Save draft'}</button><div><span className="autosave"><span /> Saved on this device</span>{step < 3 ? <button className="primary-button" onClick={next}>{step === 0 ? 'Let’s begin' : 'Continue'} <ArrowRight size={15} /></button> : <button className="primary-button" onClick={complete}>Finish practice <Check size={15} /></button>}</div></div>
      </section><aside className="guide-card"><div className="guide-title"><span className="guide-spark"><Sparkles size={15} /></span><b>A little guidance</b><span className="guide-new">HERE TO HELP</span></div><div className="guide-body"><h3>{step === 0 ? 'You’re in control.' : step === 1 ? 'Accuracy matters.' : step === 2 ? 'Choose what fits.' : 'One last look.'}</h3><p>{step === 0 ? 'This practice run uses made-up information. Go slowly and explore each part of the process.' : step === 1 ? 'Use information as it appears on the learner’s school record. Required fields are marked with an asterisk.' : step === 2 ? 'Select the subjects you want to practise. You can add or remove them before moving on.' : 'Check the details and selected subjects. You can go back and make changes before finishing.'}</p><button className="ask-guide" onClick={() => document.querySelector<HTMLButtonElement>('.assistant-fab')?.click()}><MessageCircle size={15} /> Ask the assistant <ArrowRight size={14} /></button></div><div className="guide-divider" /><div className="guide-tip"><span className="tip-icon"><Sparkles size={14} /></span><span><b>Quick tip</b><small>{step === 2 ? 'Try the search box to find a subject quickly.' : 'You can save a draft and come back to practise later.'}</small></span></div><div className="guide-safe"><LockKeyhole size={14} /><span>Your practice is private and safe.</span></div></aside></div>
      <div className="practice-bottom"><span><span className="secure-icon"><ShieldCheck size={13} /></span> Safe practice environment</span><span>Need a hand? <button onClick={() => document.querySelector<HTMLButtonElement>('.assistant-fab')?.click()}>Ask your practice assistant</button></span></div>
    </>}
  </div>;
}
