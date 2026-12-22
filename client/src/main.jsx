import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {HashRouter,Routes,Route,Navigate,Link,NavLink,useNavigate,useParams,useLocation} from 'react-router-dom';
import {Activity,ArrowRight,Bell,CalendarDays,ChartNoAxesCombined,ChevronDown,ClipboardCheck,ClipboardList,Dumbbell,HeartPulse,House,LayoutDashboard,LogOut,Menu,Plus,Settings,Shield,User,Users,UserRoundPlus,Utensils,X,Eye,EyeOff,CheckCircle2,AlertCircle,ArrowUpRight,Sparkles} from 'lucide-react';
import {AppContext,Brand,Avatar,Button,LinkButton} from './ui';
import {login,registerMember,demoLogin,API_BASE} from './api';
import {AdminOverview,Clients,AddClient,Instructors,InstructorForm,Assignments,Reports,AdminCollection,ClientDetail,PlanTemplates} from './admin';
import {ClientOverview,ClientPage,InstructorOverview,InstructorPage,Notifications,AccountSettings} from './member';
import gym from './assets/gym.jpg';
import './style.css';
import './responsive.css';

const navs={
admin:[['Operations',[['overview','Overview',LayoutDashboard],['clients','Clients',Users],['add-client','Add client',UserRoundPlus],['instructors','Instructors',Dumbbell],['add-instructor','Add instructor',Plus],['assignments','Assignments',ClipboardCheck]]],['Monitoring',[['bmi-records','BMI records',HeartPulse],['fitness-plans','Fitness plans',Utensils],['templates','Plan templates',ClipboardList],['progress','Progress monitoring',Activity],['reports','Reports & analytics',ChartNoAxesCombined]]],['Account',[['notifications','Notifications',Bell],['settings','Settings',Settings]]]],
client:[['My fitness',[['overview','Overview',LayoutDashboard],['profile','My profile',User],['bmi','My BMI',HeartPulse],['goal','My fitness goal',ClipboardCheck],['diet','My diet plan',Utensils],['exercise','My exercise plan',Dumbbell],['instructor','My instructor',Users],['progress','My progress',ChartNoAxesCombined]]],['Account',[['notifications','Notifications',Bell],['settings','Settings',Settings]]]],
instructor:[['Coaching',[['overview','Overview',LayoutDashboard],['clients','My clients',Users],['measurements','Client measurements',HeartPulse],['exercise','Exercise plans',Dumbbell],['templates','Plan templates',ClipboardList],['progress','Progress monitoring',ChartNoAxesCombined],['feedback','Client feedback',ClipboardList]]],['Account',[['notifications','Notifications',Bell],['profile','My profile',User],['settings','Settings',Settings]]]]
};
function Landing(){return <main className="landing">
 <nav className="landing-nav"><Link to="/"><Brand/></Link><LinkButton to="/login" variant="secondary" icon={ArrowRight}>Member login</LinkButton></nav>
 <section className="hero" style={{backgroundImage:'linear-gradient(90deg,rgba(12,14,15,.98) 4%,rgba(12,14,15,.88) 38%,rgba(12,14,15,.17) 100%),url('+gym+')'}}><div className="hero-content"><span className="hero-kicker"><span/> THE POWER TO PROGRESS</span><h1>Build strength.<br/>Track progress.<br/><em>Own your fitness.</em></h1><p>One fitness platform for your gym, your coaching team and every member's individual journey.</p><div className="hero-actions"><LinkButton to="/login" icon={ArrowRight}>Get started</LinkButton><LinkButton to="/login?preview=1" variant="secondary">Explore dashboards</LinkButton></div></div><div className="hero-bottom"><span><HeartPulse/> BMI tracking</span><span><Utensils/> Nutrition drafts</span><span><Dumbbell/> Instructor-led plans</span></div></section>
 <section className="landing-features"><div><h2>Everything your gym needs.</h2><p>Designed around registration, assessment, coaching and progress.</p></div><div className="features-grid">{[[Users,'Smart member management','Register clients and manage instructor workloads.'],[HeartPulse,'BMI & measurement history','Track measurements and visualize changes over time.'],[ClipboardCheck,'Coordinated fitness plans','Review diet and exercise drafts with your coaching team.']].map(([Icon,t,d])=><article key={t}><span className="metric-icon"><Icon/></span><h3>{t}</h3><p>{d}</p></article>)}</div></section>
 <footer className="landing-footer"><Brand/><span>Power GenX Fitness · Member management platform</span></footer>
 </main>}
function Login() {
  const { setSession, session } = React.useContext(AppContext),
    navigate = useNavigate();
  const [mode, setMode] = useState("login"),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [name, setName] = useState(""),
    [phone, setPhone] = useState(""),
    [gender, setGender] = useState("prefer_not_to_say"),
    [ageMethod, setAgeMethod] = useState("age"),
    [age, setAge] = useState("25"),
    [dateOfBirth, setDateOfBirth] = useState("1998-01-01"),
    [weightKg, setWeightKg] = useState(""),
    [heightCm, setHeightCm] = useState(""),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  if (session)
    return <Navigate to={"/app/" + session.user.role + "/overview"} replace />;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "register") {
        await registerMember({
          name,
          email,
          phone,
          password,
          gender,
          weightKg: Number(weightKg),
          heightCm: Number(heightCm),
          ...(ageMethod === "age" ? { age: Number(age) } : { dateOfBirth }),
        });
      }
      const auth = await login(email, password);
      setSession(auth);
      navigate("/app/" + auth.user.role + "/overview");
    } catch (e) {
      setError(
        e.message === "Failed to fetch"
          ? "Cannot connect to the backend. Check the server is running and CORS is configured."
          : e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  async function demo(role) {
    setBusy(true);
    setError("");
    try {
      const auth = await login(email, password);
      if (auth.user.role !== role) throw Error("Invalid email or password.");
      setSession(auth);
      navigate("/app/" + role + "/overview");
    } catch (e) {
      setError(
        e.message === "Failed to fetch"
          ? "Cannot connect to the backend. Check the server is running and CORS is configured."
          : e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <div
        className="login-visual"
        style={{
          backgroundImage:
            "linear-gradient(0deg,rgba(9,11,12,.91),rgba(9,11,12,.1)),url(" +
            gym +
            ")",
        }}
      >
        <Link to="/">
          <Brand />
        </Link>
        <div>
          <h1>
            Make every
            <br />
            session <em>count.</em>
          </h1>
          <p>Track what matters. Coach with clarity.</p>
        </div>
      </div>
      <section className="login-panel">
        <Link className="back-link" to="/">
          ← Back to home
        </Link>
        <div className="login-form">
          <h1>{mode === "login" ? "Welcome back" : "Create member account"}</h1>
          <p>
            {mode === "login"
              ? "Sign in with your gym account."
              : "Register to calculate BMI, generate plan drafts, and connect to your dashboard."}
          </p>
          <div className="split-actions">
            <Button
              type="button"
              variant={mode === "login" ? "primary" : "secondary"}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Sign in
            </Button>
            <Button
              type="button"
              variant={mode === "register" ? "primary" : "secondary"}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Register
            </Button>
          </div>
          <form onSubmit={submit}>
            {mode === "register" && (
              <>
                <div className="form-grid">
                  <label className="field">
                    <span>Full name</span>
                    <input
                      required
                      minLength="2"
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Phone</span>
                    <input
                      placeholder="Optional"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Gender</span>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                    >
                      <option value="prefer_not_to_say">
                        Prefer not to say
                      </option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Age input</span>
                    <select
                      value={ageMethod}
                      onChange={(e) => setAgeMethod(e.target.value)}
                    >
                      <option value="age">Age (20+)</option>
                      <option value="dob">Date of birth</option>
                    </select>
                  </label>
                  {ageMethod === "age" ? (
                    <label className="field">
                      <span>Age</span>
                      <input
                        required
                        type="number"
                        min="20"
                        max="120"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                      />
                    </label>
                  ) : (
                    <label className="field">
                      <span>Date of birth</span>
                      <input
                        required
                        type="date"
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                      />
                    </label>
                  )}
                  <label className="field">
                    <span>Weight (kg)</span>
                    <input
                      required
                      type="number"
                      step="0.1"
                      min="1"
                      max="700"
                      placeholder="70"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Height (cm)</span>
                    <input
                      required
                      type="number"
                      step="0.1"
                      min="30"
                      max="300"
                      placeholder="175"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                    />
                  </label>
                </div>
              </>
            )}
            <label className="field">
              <span>Email address</span>
              <input
                required
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              <span>
                Password{mode === "register" ? " (12+ characters)" : ""}
              </span>
              <div className="password-input">
                <input
                  required
                  minLength={mode === "register" ? 12 : 1}
                  type={show ? "text" : "password"}
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                  placeholder={
                    mode === "register"
                      ? "Minimum 12 characters"
                      : "Enter your password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>
            {error && (
              <div className="error">
                <AlertCircle size={18} />
                {error}
              </div>
            )}
            <Button disabled={busy} icon={ArrowRight} className="full">
              {busy
                ? mode === "register"
                  ? "Creating account…"
                  : "Signing in…"
                : mode === "register"
                  ? "Create account & sign in"
                  : "Sign in"}
            </Button>
          </form>
          <div className="divider-label">
            or explore the UI without a backend
          </div>
          <div className="demo-roles">
            {[
              ["admin", "Admin", Shield],
              ["client", "Client", User],
              ["instructor", "Instructor", Dumbbell],
            ].map(([role, text, Icon]) => (
              <button key={role} onClick={() => demo(role)}>
                <Icon size={21} />
                <span>{text} demo</span>
                <ArrowUpRight size={14} />
              </button>
            ))}
          </div>
          <p className="small-note">
            Demo accounts use fictional data and do not send requests to your
            database.
          </p>
        </div>
      </section>
    </main>
  );
}
function Dashboard(){const {session,logout}=React.useContext(AppContext);const {role,page='overview'}=useParams(),[sidebar,setSidebar]=useState(false);const location=useLocation(),navigate=useNavigate();
 useEffect(()=>setSidebar(false),[location.pathname]);
 if(!session)return <Navigate to="/login" replace/>;
 if(role!==session.user.role)return <Navigate to={'/app/'+session.user.role+'/overview'} replace/>;
 let content;
 if(page==='notifications')content=<Notifications/>;
 else if(page==='settings')content=<AccountSettings/>;
 else if(role==='admin'){
  const pages={overview:<AdminOverview/>,clients:<Clients/>, 'add-client':<AddClient/>,instructors:<Instructors/>, 'add-instructor':<InstructorForm/>,assignments:<Assignments/>,reports:<Reports/>, 'bmi-records':<AdminCollection variant="bmi"/>, 'fitness-plans':<AdminCollection variant="plans"/>,templates:<PlanTemplates/>,progress:<AdminCollection variant="progress"/>, 'client-detail':<ClientDetail/>, 'edit-instructor':<InstructorForm/>};
  content=pages[page]||<Navigate to="/app/admin/overview" replace/>;
 }else if(role==='client')content=page==='overview'?<ClientOverview/>:<ClientPage page={page}/>;
 else content=page==='overview'?<InstructorOverview/>:page==='clients'?<Clients/>:page==='client-detail'?<ClientDetail instructor/>:page==='templates'?<PlanTemplates/>:page==='profile'?<AccountSettings profileOnly/>:<InstructorPage page={page}/>;
 const label=navs[role].flatMap(g=>g[1]).find(n=>n[0]===page)?.[1]||'Details';
 return <div className="app-shell">
 <aside className={'sidebar '+(sidebar?'open':'')}><Link to={'/app/'+role+'/overview'}><Brand/></Link><div className="workspace-label"><span className="workspace-dot"/>{role==='admin'?'Admin workspace':role==='client'?'Member workspace':'Instructor workspace'}</div><nav>{navs[role].map(([group,items])=><div className="nav-group" key={group}><small>{group}</small>{items.map(([path,name,Icon])=><NavLink key={path} to={'/app/'+role+'/'+path} className={({isActive})=>isActive?'nav-link active':'nav-link'}><Icon size={18}/><span>{name}</span></NavLink>)}</div>)}</nav><div className="sidebar-footer"><button className="nav-link logout" onClick={logout}><LogOut size={18}/> Sign out</button><div className="side-user"><Avatar name={session.user.name}/><div><strong>{session.user.name}</strong><small>{role==='client'?'Member':role}</small></div></div></div></aside>
 {sidebar&&<div className="mobile-scrim" onClick={()=>setSidebar(false)}/>}
 <div className="main-layout"><header className="topbar"><div className="topbar-left"><button className="icon-button menu-toggle" aria-label="Open navigation" onClick={()=>setSidebar(!sidebar)}><Menu/></button><span className="crumb">Power GenX <span>/</span> <strong>{label}</strong></span></div><div className="topbar-right"><span className={'mode-chip '+(session.demo?'demo':'live')}><span/>{session.demo?'Demo preview':'Backend connected session'}</span><Link className="icon-button" to={'/app/'+role+'/notifications'} aria-label="Notifications"><Bell size={20}/></Link><Link className="profile-link" to={'/app/'+role+'/settings'}><Avatar name={session.user.name}/><ChevronDown size={13}/></Link></div></header>
 {session.demo&&<div className="demo-banner"><span><Sparkles size={15}/> Preview mode · Fictional data. No changes are sent to your database.</span><div>{Object.keys(navs).filter(r=>r!==role).map(r=><button key={r} onClick={()=>{session.switchRole?.(r)}}>{r}</button>)}<button onClick={logout}>Live login</button></div></div>}
 <main className="workspace-content">{content}</main></div></div>
}
function App(){const navigate=useNavigate();const [session,setSessionRaw]=useState(()=>{try{const stored=JSON.parse(sessionStorage.getItem('power_genx_session'));return stored?.demo?null:stored}catch{return null}});const [message,setMessage]=useState(null);
 function setSession(s){setSessionRaw(s);try{if(s&&!s.demo)sessionStorage.setItem('power_genx_session',JSON.stringify(s));else sessionStorage.removeItem('power_genx_session')}catch{}}
 function logout(){setSession(null);navigate('/login')}
 useEffect(()=>{const handler=()=>logout();window.addEventListener('genx:unauthorized',handler);return()=>window.removeEventListener('genx:unauthorized',handler)},[]);
 function toast(text,error=false){setMessage({text,error});}
 useEffect(()=>{if(!message)return;const t=setTimeout(()=>setMessage(null),4500);return()=>clearTimeout(t)},[message]);
 const context={session:session?{...session,switchRole:role=>{setSession(demoLogin(role));navigate('/app/'+role+'/overview')}}:null,setSession,logout,toast};
 // Keep session reference stable for data-loading effects except genuine login changes.
 const value=React.useMemo(()=>context,[session]);
 return <AppContext.Provider value={value}><Routes><Route path="/" element={<Landing/>}/><Route path="/login" element={<Login/>}/><Route path="/app/:role/:page" element={<Dashboard/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>{message&&<div role="status" className={'toast '+(message.error?'error-toast':'')} >{message.error?<AlertCircle size={20}/>:<CheckCircle2 size={20}/>}<span>{message.text}</span><button className="icon-button" aria-label="Dismiss" onClick={()=>setMessage(null)}><X size={16}/></button></div>}</AppContext.Provider>
}
createRoot(document.getElementById('root')).render(<HashRouter><App/></HashRouter>);
