import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Database,
  MapPin,
  Network,
  Search,
  Server,
  Sparkles,
  UserRound,
  X,
  Zap
} from "lucide-react";
import {
  getCandidate,
  getCandidates,
  getHealth,
  getLocations,
  getRoles,
  getSkillInsight,
  getSkills
} from "./api";

function Tag({ children }) {
  return <span className="tag">{children}</span>;
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="stat">
      <div className="stat-icon"><Icon size={18} /></div>
      <div><strong>{value}</strong><span>{label}</span></div>
    </div>
  );
}

function App() {
  const [skills, setSkills] = useState([]);
  const [roles, setRoles] = useState([]);
  const [locations, setLocations] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [insight, setInsight] = useState([]);
  const [filters, setFilters] = useState({ skill: "", role: "", location: "" });
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [health, setHealth] = useState(false);

  const load = async (nextFilters = filters) => {
    setLoading(true);
    setError("");
    try {
      const [candidateData, skillData, roleData, locationData, healthData] =
        await Promise.all([
          getCandidates(nextFilters),
          getSkills(),
          getRoles(),
          getLocations(),
          getHealth()
        ]);
      setCandidates(candidateData);
      setSkills(skillData);
      setRoles(roleData);
      setLocations(locationData);
      setHealth(healthData.database);
    } catch (e) {
      setError(e.message);
      setHealth(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const topSkills = useMemo(() => {
    const counts = {};
    candidates.forEach(c => (c.skills || []).forEach(s => counts[s] = (counts[s] || 0) + 1));
    return Object.entries(counts).sort((a,b) => b[1]-a[1]).slice(0, 5);
  }, [candidates]);

  const openCandidate = async (id) => {
    setDetailLoading(true);
    setError("");
    try {
      const data = await getCandidate(id);
      setSelected(data);
      const firstSkill = data.skills?.[0];
      if (firstSkill) setInsight(await getSkillInsight(firstSkill));
    } catch (e) {
      setError(e.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const update = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    load(next);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><Network size={20}/></div>
          <div><b>SkillGraph</b><small>Graph Talent Explorer</small></div>
        </div>
        <div className={`connection ${health ? "online" : ""}`}>
          <span className="dot"/>{health ? "CognoDB connected" : "Database unavailable"}
        </div>
      </header>

      <main>
        <section className="hero">
          <div>
            <div className="eyebrow"><Sparkles size={15}/> GRAPH-POWERED DISCOVERY</div>
            <h1>Find people by the <em>connections</em> behind their experience.</h1>
            <p>Explore candidates through skills, projects, roles and companies — with multi-hop graph traversal powered by CognoDB.</p>
          </div>
          <div className="hero-card">
            <div className="hero-card-icon"><Zap size={19}/></div>
            <div><b>Graph-first search</b><span>Relationships are the query.</span></div>
          </div>
        </section>

        {error && (
          <div className="error-banner">
            <div><Server size={18}/><span>{error}</span><button onClick={() => load()}>Retry</button></div>
          </div>
        )}

        <section className="stats">
          <Stat icon={UserRound} label="Candidates" value={candidates.length} />
          <Stat icon={Activity} label="Skills indexed" value={skills.length} />
          <Stat icon={BriefcaseBusiness} label="Roles" value={roles.length} />
          <Stat icon={Building2} label="Locations" value={locations.length} />
        </section>

        <section className="workspace">
          <aside className="filters">
            <div className="section-title"><Search size={17}/> Discover</div>
            <label>Skill
              <select value={filters.skill} onChange={e => update("skill", e.target.value)}>
                <option value="">Any skill</option>
                {skills.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
              </select>
            </label>
            <label>Role
              <select value={filters.role} onChange={e => update("role", e.target.value)}>
                <option value="">Any role</option>
                {roles.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
              </select>
            </label>
            <label>Location
              <select value={filters.location} onChange={e => update("location", e.target.value)}>
                <option value="">Any location</option>
                {locations.map(l => <option key={l.location} value={l.location}>{l.location}</option>)}
              </select>
            </label>
            <button className="clear" onClick={() => { const blank={skill:"",role:"",location:""}; setFilters(blank); load(blank); }}>Clear filters</button>

            <div className="mini-graph">
              <div className="mini-head"><Network size={16}/> Relationship model</div>
              <div className="node-row"><span className="node candidate">Candidate</span><ArrowRight size={14}/><span className="node skill">Skill</span></div>
              <div className="node-row"><span className="node candidate">Candidate</span><ArrowRight size={14}/><span className="node project">Project</span></div>
              <div className="node-row"><span className="node project">Project</span><ArrowRight size={14}/><span className="node skill">Skill</span></div>
              <div className="node-row"><span className="node candidate">Candidate</span><ArrowRight size={14}/><span className="node company">Company</span></div>
            </div>
          </aside>

          <section className="results">
            <div className="results-head">
              <div><h2>Candidate network</h2><span>{loading ? "Searching the graph…" : `${candidates.length} matches`}</span></div>
              <div className="top-skills">{topSkills.map(([name,count]) => <button key={name} onClick={() => update("skill", name)}><span>{name}</span>{count}</button>)}</div>
            </div>

            {loading ? (
              <div className="empty loading"><div className="spinner"/><b>Traversing graph</b><span>Fetching connected experience...</span></div>
            ) : candidates.length === 0 ? (
              <div className="empty"><Network size={30}/><b>No candidates found</b><span>Try removing a filter or choosing a different skill.</span></div>
            ) : (
              <div className="candidate-grid">
                {candidates.map(c => (
                  <button className="candidate-card" key={c.id} onClick={() => openCandidate(c.id)}>
                    <div className="avatar">{c.name.split(" ").map(x=>x[0]).join("").slice(0,2)}</div>
                    <div className="card-main">
                      <div className="card-title"><b>{c.name}</b><span>{c.experience} yrs</span></div>
                      <p>{c.title}</p>
                      <div className="meta"><MapPin size={14}/>{c.location}</div>
                      <div className="tags">{(c.skills || []).slice(0,4).map(s => <Tag key={s}>{s}</Tag>)}</div>
                    </div>
                    <ArrowRight className="arrow" size={18}/>
                  </button>
                ))}
              </div>
            )}
          </section>
        </section>

        <section className="why">
          <div className="why-icon"><Database size={22}/></div>
          <div><b>Why graph?</b><p>SkillGraph connects project history, skills and company technology usage in one traversal. That lets recruiters discover evidence-backed matches without manually joining multiple data sources.</p></div>
          <div className="query-pill">Candidate → Project → Skill → Company</div>
        </section>
      </main>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}><X size={18}/></button>
            {detailLoading ? <div className="empty"><div className="spinner"/></div> : <>
              <div className="detail-head">
                <div className="avatar big">{selected.name.split(" ").map(x=>x[0]).join("").slice(0,2)}</div>
                <div><div className="eyebrow">CANDIDATE NODE</div><h2>{selected.name}</h2><p>{selected.title} · {selected.experience} years · {selected.location}</p></div>
              </div>
              <p className="bio">{selected.bio}</p>
              <div className="detail-columns">
                <div><h3>Skills</h3><div className="tags">{selected.skills?.map(s=><Tag key={s}>{s}</Tag>)}</div></div>
                <div><h3>Projects</h3><ul>{selected.projects?.filter(Boolean).map(p=><li key={p}>{p}</li>)}</ul></div>
                <div><h3>Companies</h3><ul>{selected.companies?.filter(Boolean).map(c=><li key={c}>{c}</li>)}</ul></div>
              </div>
              <div className="insight">
                <div className="insight-head"><Sparkles size={17}/><b>Graph insight</b><span>multi-hop traversal</span></div>
                <p>This candidate's first listed skill is connected through project requirements and company technology usage.</p>
                {insight.length ? <div className="insight-list">{insight.slice(0,4).map(x=><div key={x.id}><CheckCircle2 size={15}/><span><b>{x.name}</b> shares {x.projects?.filter(Boolean).join(", ") || "project evidence"}{x.companies?.filter(Boolean).length ? ` and ${x.companies.filter(Boolean).join(", ")}` : ""}.</span></div>)}</div> : null}
              </div>
            </>}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
