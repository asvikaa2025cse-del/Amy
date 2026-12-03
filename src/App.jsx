import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation, useNavigate, Navigate } from "react-router-dom";
import "./App.css";

const initialIdeas = [
  { id: 1, title: "A day in my creative life", category: "Lifestyle" },
  { id: 2, title: "Things I wish I knew earlier", category: "Personal brand" },
  { id: 3, title: "Building something from scratch", category: "Behind the scenes" },
];

function Navbar() {
  return <nav className="topbar"><Link to="/" className="brand">amy<span>.</span></Link><div className="top-links"><a href="#about">About</a><a href="#features">Features</a><a href="#pricing">Pricing</a></div><div className="top-actions"><Link to="/login" className="login-link">Log in</Link><Link to="/signup" className="top-button">Get started ↗</Link></div></nav>;
}

function Home() {
  return <div className="landing"><Navbar /><main>
    <section className="hero-scene">
      <div className="hero-shade" />
      <div className="hero-copy"><span className="eyebrow">A CREATIVE SPACE THAT GROWS WITH YOU</span><h1>Make room<br />for <em>your ideas.</em></h1><p>One thoughtful workspace for everything you create — from the first little thought to the thing you share with the world.</p><Link className="light-button" to="/signup">Step into Amy <span>↗</span></Link></div>
      <div className="hero-note">IDEAS · STORIES · GOOD THINGS</div>
      <div className="floating-window"><div className="window-top"><span>YOUR CREATIVE SPACE</span><span className="window-dots">● ● ●</span></div><h3>A little overview</h3><div className="window-grid"><div><small>IDEA VAULT</small><strong>12 ideas</strong></div><div><small>IN PROGRESS</small><strong>04 pieces</strong></div><div><small>THIS WEEK</small><strong>03 planned</strong></div></div><div className="window-line"><span /><span /><span /></div><p>Make something meaningful today.</p></div>
    </section>
    <section className="intro" id="about"><span className="section-kicker">A PLACE TO BEGIN</span><h2>Your creative process,<br /><em>all in one place.</em></h2><p>Ideas show up anywhere. A note between classes, a thought on the way home, a story you can't stop thinking about. Amy gives all of them somewhere to grow.</p></section>
    <section className="features-section" id="features"><div className="section-head"><div><span className="section-kicker">THE WORKSPACE</span><h2>Every part of creating<br />has its place.</h2></div><p>Less switching between apps.<br />More time making things.</p></div><div className="feature-grid"><Feature number="01" title="Idea Vault" text="Catch every thought before it disappears."/><Feature number="02" title="Script Studio" text="Shape rough ideas into stories worth sharing."/><Feature number="03" title="Content Planner" text="Give your ideas a little structure and space."/><Feature number="04" title="Production" text="Keep track of each step from draft to done."/><Feature number="05" title="Asset Library" text="Keep your creative files together."/><Feature number="06" title="Analytics" text="Reflect on what connects with your audience."/></div></section>
    <section className="closing" id="pricing"><span className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</span><h2>You bring the ideas.<br /><em>We'll make room.</em></h2><Link to="/signup" className="dark-button">Explore your workspace ↗</Link></section>
  </main><footer className="site-footer"><Link to="/" className="brand">amy<span>.</span></Link><span>A little more creating. A little less overthinking.</span><span>© Amy 2026</span></footer></div>;
}

function Feature({ number, title, text }) { return <article className="feature-item"><span>{number}</span><h3>{title}</h3><p>{text}</p><b>↗</b></article>; }

function AuthPage({ mode, onAuthenticated }) {
  const navigate = useNavigate();
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(oldForm => ({ ...oldForm, [name]: value }));
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.email.trim() || !form.password || (isSignup && !form.name.trim())) {
      setMessage(isSignup ? "Please fill in your name, email and password." : "Please enter your email and password.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setMessage("Please enter an email address in the usual format, like you@example.com.");
      return;
    }
    if (form.password.length < 8) {
      setMessage("Use a password with at least 8 characters.");
      return;
    }
    if (new TextEncoder().encode(form.password).length > 72) {
      setMessage("Choose a password no longer than 72 bytes.");
      return;
    }
    if (isSignup && form.password !== form.confirmPassword) {
      setMessage("Those passwords don't match yet.");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/auth/${isSignup ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isSignup && { name: form.name.trim() }),
          email: form.email.trim(),
          password: form.password,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Please check your details and try again.");
      onAuthenticated(result.user);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setMessage(error.message || "Couldn't connect to Amy. Make sure the backend is running.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return <main className="auth-page">
    <header className="auth-header"><Link to="/" className="brand">amy<span>.</span></Link><Link to="/" className="auth-back">← Back to website</Link></header>
    <section className="auth-card">
      <span className="section-kicker">{isSignup ? "A PLACE TO BEGIN" : "WELCOME BACK"}</span>
      <h1>{isSignup ? "Make room for you." : "Come on in."}</h1>
      <p className="auth-description">{isSignup ? "Create your space for ideas, stories and good things." : "Pick up where your ideas left off."}</p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {isSignup && <label>Your name<input name="name" type="text" autoComplete="name" value={form.name} onChange={handleChange} placeholder="Your name" required /></label>}
        <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required /></label>
        <label>Password<input name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} value={form.password} onChange={handleChange} placeholder="At least 8 characters" minLength={8} required /></label>
        {isSignup && <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} placeholder="Type your password again" required /></label>}
        {message && <p className="auth-message" role="status">{message}</p>}
        <button className="dark-button auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Please wait…" : isSignup ? "Create your space" : "Log in"} <span>↗</span></button>
      </form>
      <p className="auth-switch">{isSignup ? "Already have a space?" : "New to Amy?"} <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></p>
      <p className="auth-note">Your password is securely hashed before it is saved.</p>
    </section>
    <div className="auth-decoration" aria-hidden="true">amy<span>.</span></div>
  </main>;
}

function Sidebar({ user, onLogout }) {
  const navigate = useNavigate();
  const links = [["Overview", "/dashboard"], ["Idea Vault", "/ideas"], ["Script Studio", "/scripts"], ["Content Planner", "/planner"], ["Production", "/production"], ["Asset Library", "/assets"], ["Analytics", "/analytics"]];
  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      onLogout();
      navigate("/", { replace: true });
    }
  }
  const initial = user?.name?.charAt(0)?.toUpperCase() || "A";
  return <aside className="sidebar"><Link to="/" className="brand">amy<span>.</span></Link><div className="side-caption">YOUR WORKSPACE</div><nav className="side-nav">{links.map(([name, path]) => <NavLink end={path === "/dashboard"} key={path} to={path} className={({isActive}) => isActive ? "side-link active" : "side-link"}>{name}</NavLink>)}</nav><div className="sidebar-bottom"><div className="side-quote">“You don't have to do it all today.”</div><NavLink to="/settings" className="side-link">Settings</NavLink><Link to="/" className="side-link">← Back to website</Link><button className="side-link logout-link" onClick={logout}>Log out</button><div className="profile"><div className="avatar">{initial}</div><div><strong>{user?.name || "My creative space"}</strong><small>{user?.email || "Personal workspace"}</small></div></div></div></aside>;
}

function Workspace({ children, user, onLogout }) { const location = useLocation(); const current = location.pathname.split("/")[1] || "dashboard"; return <div className="workspace"><Sidebar user={user} onLogout={onLogout}/><main className="workspace-main"><header className="workspace-header"><span>MY WORKSPACE <b>/</b> {current.replace("-", " ").toUpperCase()}</span><div className="profile-mini"><div className="avatar">{user?.name?.charAt(0)?.toUpperCase() || "A"}</div><span>{user?.name || "My creative space"}</span></div></header>{children}</main></div>; }
function Intro({ label, title, text }) { return <div className="page-intro"><span className="section-kicker">{label}</span><h1>{title}</h1><p>{text}</p></div>; }
function Stat({ value, label }) { return <div className="stat-card"><span>{label}</span><strong>{value}</strong></div>; }

function Dashboard({ ideas, tasks, setTasks }) { return <><Intro label="A LITTLE SPACE FOR BIG IDEAS" title="Welcome to your corner." text="Take a breath. Pick one thing. Let's make something good."/><div className="dashboard-hero"><div><span className="section-kicker">YOUR CREATIVE RHYTHM</span><h2>Small steps<br/><em>still move you forward.</em></h2><Link to="/ideas" className="dark-button">Visit your Idea Vault ↗</Link></div><div className="dashboard-art">amy<span>.</span></div></div><div className="stats-row"><Stat value={ideas.length.toString().padStart(2,"0")} label="Ideas collected"/><Stat value={tasks.length.toString().padStart(2,"0")} label="Things to do"/><Stat value="04" label="Creative spaces"/></div><div className="two-columns"><section className="panel"><div className="panel-title"><h3>Fresh from your brain</h3><Link to="/ideas">See all ↗</Link></div>{ideas.slice(0,3).map(idea=><div className="simple-row" key={idea.id}><span className="tiny-dot"/><div><strong>{idea.title}</strong><small>{idea.category}</small></div></div>)}</section><section className="panel"><div className="panel-title"><h3>Your little to-do list</h3></div>{tasks.map(task=><label className="task-row" key={task}><input type="checkbox" onChange={()=>setTasks(old=>old.filter(t=>t!==task))}/>{task}</label>)}{tasks.length===0&&<p className="muted">All done. Take a little break.</p>}</section></div></>; }

function Ideas({ ideas, setIdeas }) { const [title,setTitle]=useState(""); const [category,setCategory]=useState("Personal"); const add=()=>{if(!title.trim())return;setIdeas(old=>[{id:Date.now(),title:title.trim(),category},...old]);setTitle("");}; return <><Intro label="THE IDEA VAULT" title="Catch the thought." text="A home for the little sparks, big plans and what-if moments."/><div className="form-panel"><input value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()} placeholder="What's on your mind?"/><select value={category} onChange={e=>setCategory(e.target.value)}><option>Personal</option><option>Lifestyle</option><option>Education</option><option>Behind the scenes</option><option>Business</option></select><button className="dark-button" onClick={add}>Add idea +</button></div><div className="idea-list">{ideas.map(idea=><article className="idea-card" key={idea.id}><div><span>{idea.category}</span><h3>{idea.title}</h3></div><button onClick={()=>setIdeas(old=>old.filter(item=>item.id!==idea.id))}>Delete</button></article>)}</div>{ideas.length===0&&<p className="muted">Your idea vault is ready for its first thought.</p>}</>; }

function Scripts() { const [title,setTitle]=useState(""); const [body,setBody]=useState(""); const [saved,setSaved]=useState([]); return <><Intro label="SCRIPT STUDIO" title="Find the words." text="Turn a rough thought into a story that sounds like you."/><div className="editor panel"><input className="editor-title" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Give your script a title..."/><textarea value={body} onChange={e=>setBody(e.target.value)} placeholder={"Start with a hook...\n\nTell your story...\n\nEnd with something worth remembering."}/><div className="editor-bottom"><span>{body.trim()?body.trim().split(/\s+/).length:0} words</span><button className="dark-button" onClick={()=>{if(title.trim()||body.trim()){setSaved(old=>[{title:title||"Untitled script",body},...old]);setTitle("");setBody("");}}}>Save draft</button></div></div><section className="saved-list"><h3>Saved drafts</h3>{saved.map((item,i)=><article className="simple-row" key={i}><div><strong>{item.title}</strong><small>{item.body.slice(0,90)||"No script text yet"}</small></div></article>)}{saved.length===0&&<p className="muted">Your saved drafts will appear here.</p>}</section></>; }

function Planner() { const [events,setEvents]=useState([{day:"Monday",name:"Brainstorm ideas"},{day:"Wednesday",name:"Write a script"},{day:"Friday",name:"Film content"}]); const [day,setDay]=useState("Monday"); const [name,setName]=useState(""); return <><Intro label="CONTENT PLANNER" title="Give your week a shape." text="A gentle plan to help your ideas find their way into the world."/><div className="form-panel"><input value={name} onChange={e=>setName(e.target.value)} placeholder="What are you planning?"/><select value={day} onChange={e=>setDay(e.target.value)}>{["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(d=><option key={d}>{d}</option>)}</select><button className="dark-button" onClick={()=>{if(name.trim()){setEvents(old=>[...old,{day,name:name.trim()}]);setName("");}}}>Add to planner +</button></div><div className="planner-list">{["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(d=><section className="day-card" key={d}><span>{d}</span>{events.filter(e=>e.day===d).map((e,i)=><div className="event" key={i}>{e.name}<button onClick={()=>setEvents(old=>old.filter(item=>item!==e))}>×</button></div>)}</section>)}</div></>; }

function Production() { const [items,setItems]=useState([{name:"A day in my creative life",stage:"Idea"},{name:"Things I wish I knew earlier",stage:"Scripting"},{name:"Building something from scratch",stage:"Editing"}]); const stages=["Idea","Scripting","Filming","Editing","Published"]; return <><Intro label="PRODUCTION WORKSPACE" title="From thought to published." text="See what's moving, what's waiting and what's ready to go."/><div className="production-list">{items.map((item,i)=><div className="production-row" key={i}><strong>{item.name}</strong><select value={item.stage} onChange={e=>setItems(old=>old.map((x,index)=>index===i?{...x,stage:e.target.value}:x))}>{stages.map(s=><option key={s}>{s}</option>)}</select><button onClick={()=>setItems(old=>old.filter((x,index)=>index!==i))}>Remove</button></div>)}</div></>; }

function Assets() { const [files,setFiles]=useState([]); return <><Intro label="ASSET LIBRARY" title="Keep your ingredients close." text="A simple place to collect the files you use while creating."/><div className="panel upload-panel"><label className="upload-label">Choose files<input type="file" multiple onChange={e=>setFiles(old=>[...old,...Array.from(e.target.files).map(f=>f.name)])}/></label><p className="muted">Choose images, videos or documents from your device.</p></div><div className="idea-list">{files.map((file,i)=><div className="idea-card" key={i}><span>YOUR FILE</span><h3>{file}</h3></div>)}</div></>; }

function Analytics({ ideas }) { return <><Intro label="YOUR CREATIVE PROGRESS" title="Look how far you've come." text="A little reflection can help you understand what works for you."/><div className="stats-row"><Stat value="12" label="Posts published (sample)"/><Stat value="840" label="Interactions (sample)"/><Stat value={ideas.length.toString().padStart(2,"0")} label="Ideas collected"/></div><section className="panel chart-panel"><h3>Your weekly creative rhythm</h3><div className="bars">{[35,58,45,78,52,92,68].map((n,i)=><div className="bar-wrap" key={i}><div className="bar" style={{height:n+"%"}}/><span>{["M","T","W","T","F","S","S"][i]}</span></div>)}</div><p className="muted">Illustrative activity only. Real social account analytics are not connected.</p></section></>; }
function Settings() { const [name,setName]=useState("My creative space"); return <><Intro label="SETTINGS" title="Make yourself at home." text="A few simple details for your workspace."/><section className="panel settings-panel"><label>Workspace name<input value={name} onChange={e=>setName(e.target.value)}/></label><p className="muted">Workspace preferences are only shown while this page is open. Saving them to MongoDB can be added next.</p></section></>; }

function WorkspaceRoutes({ ideas,setIdeas,tasks,setTasks,user,onLogout }) { return <Workspace user={user} onLogout={onLogout}><Routes><Route path="/dashboard" element={<Dashboard ideas={ideas} tasks={tasks} setTasks={setTasks}/>}/><Route path="/ideas" element={<Ideas ideas={ideas} setIdeas={setIdeas}/>}/><Route path="/scripts" element={<Scripts/>}/><Route path="/planner" element={<Planner/>}/><Route path="/production" element={<Production/>}/><Route path="/assets" element={<Assets/>}/><Route path="/analytics" element={<Analytics ideas={ideas}/>}/><Route path="/settings" element={<Settings/>}/></Routes><footer className="workspace-footer">MADE FOR THE LOVE OF MAKING THINGS</footer></Workspace>; }

function App() {
  const [ideas,setIdeas]=useState(initialIdeas);
  const [tasks,setTasks]=useState(["Brainstorm next week's content","Write an Instagram Reel script","Edit and review latest video"]);
  const [user,setUser]=useState(null);
  const [checkingSession,setCheckingSession]=useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(response => response.ok ? response.json() : null)
      .then(result => setUser(result?.user || null))
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  const workspace = checkingSession
    ? <main className="auth-page"><p className="auth-description">Opening your space…</p></main>
    : user
      ? <WorkspaceRoutes ideas={ideas} setIdeas={setIdeas} tasks={tasks} setTasks={setTasks} user={user} onLogout={() => setUser(null)}/>
      : <Navigate to="/login" replace/>;

  return <BrowserRouter><Routes><Route path="/" element={<Home/>}/><Route path="/features" element={<Home/>}/><Route path="/pricing" element={<Home/>}/><Route path="/signup" element={<AuthPage mode="signup" onAuthenticated={setUser}/>}/><Route path="/login" element={<AuthPage mode="login" onAuthenticated={setUser}/>}/><Route path="*" element={workspace}/></Routes></BrowserRouter>;
}
export default App;
