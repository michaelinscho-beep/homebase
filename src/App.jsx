import { useState, useEffect, useCallback } from "react";

const STATUSES = ["To Do", "In Progress", "Done"];
const STATUS_COLORS = {
  "To Do": { bg: "#FEF3C7", text: "#92400E", dot: "#F59E0B" },
  "In Progress": { bg: "#DBEAFE", text: "#1E40AF", dot: "#3B82F6" },
  "Done": { bg: "#D1FAE5", text: "#065F46", dot: "#10B981" },
};
const PRIORITIES = ["Low", "Medium", "High"];
const PRIORITY_COLORS = {
  Low: "#6B7280",
  Medium: "#D97706",
  High: "#DC2626",
};
const MEMBERS = ["Alex", "Jordan", "Sam", "Taylor", "Morgan"];
const MEMBER_COLORS = ["#E07A5F", "#3D405B", "#81B29A", "#F2CC8F", "#A8DADC"];

const DEFAULT_PROJECTS = [
  {
    id: "p1",
    name: "Buy New House",
    emoji: "🏠",
    color: "#E07A5F",
    tasks: [
      { id: "t1", title: "Get pre-approved for mortgage", status: "Done", priority: "High", assignee: "Alex", notes: "" },
      { id: "t2", title: "Find a real estate agent", status: "Done", priority: "High", assignee: "Jordan", notes: "" },
      { id: "t3", title: "Tour at least 5 properties", status: "In Progress", priority: "Medium", assignee: "Alex", notes: "Viewing 3 done, 2 more scheduled" },
      { id: "t4", title: "Make an offer", status: "To Do", priority: "High", assignee: "Alex", notes: "" },
      { id: "t5", title: "Schedule home inspection", status: "To Do", priority: "High", assignee: "Jordan", notes: "" },
      { id: "t6", title: "Review closing documents", status: "To Do", priority: "Medium", assignee: "Sam", notes: "" },
    ],
  },
  {
    id: "p2",
    name: "Rental Prep",
    emoji: "🔑",
    color: "#81B29A",
    tasks: [
      { id: "t7", title: "Deep clean entire property", status: "To Do", priority: "High", assignee: "Sam", notes: "" },
      { id: "t8", title: "Paint living room & hallway", status: "In Progress", priority: "Medium", assignee: "Taylor", notes: "1 coat done" },
      { id: "t9", title: "Fix leaky bathroom faucet", status: "To Do", priority: "High", assignee: "Jordan", notes: "" },
      { id: "t10", title: "Take listing photos", status: "To Do", priority: "Medium", assignee: "Alex", notes: "" },
      { id: "t11", title: "Write rental listing", status: "To Do", priority: "Low", assignee: "Sam", notes: "" },
    ],
  },
  {
    id: "p3",
    name: "Cross-Country Move",
    emoji: "🚚",
    color: "#F2CC8F",
    tasks: [
      { id: "t12", title: "Get moving quotes", status: "Done", priority: "High", assignee: "Morgan", notes: "Got 3 quotes, comparing now" },
      { id: "t13", title: "Book moving truck/company", status: "In Progress", priority: "High", assignee: "Morgan", notes: "" },
      { id: "t14", title: "Sort & donate unwanted items", status: "To Do", priority: "Medium", assignee: "Taylor", notes: "" },
      { id: "t15", title: "Pack non-essentials", status: "To Do", priority: "Medium", assignee: "Taylor", notes: "" },
      { id: "t16", title: "Transfer utilities", status: "To Do", priority: "High", assignee: "Alex", notes: "" },
      { id: "t17", title: "Update address with USPS", status: "To Do", priority: "Low", assignee: "Sam", notes: "" },
    ],
  },
];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function getMemberColor(name) {
  const idx = MEMBERS.indexOf(name);
  return idx >= 0 ? MEMBER_COLORS[idx] : "#9CA3AF";
}

function Avatar({ name, size = 28 }) {
  const color = getMemberColor(name);
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: color, color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: 700, flexShrink: 0,
      border: "2px solid white", boxShadow: "0 1px 3px rgba(0,0,0,0.15)"
    }}>
      {name ? name[0] : "?"}
    </div>
  );
}

function StatusBadge({ status }) {
  const c = STATUS_COLORS[status];
  return (
    <span style={{
      background: c.bg, color: c.text,
      borderRadius: 999, padding: "2px 10px",
      fontSize: 11, fontWeight: 700, letterSpacing: 0.3,
      display: "inline-flex", alignItems: "center", gap: 5,
      fontFamily: "inherit",
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: c.dot, display: "inline-block" }} />
      {status}
    </span>
  );
}

function TaskModal({ task, onSave, onDelete, onClose }) {
  const [form, setForm] = useState({ ...task });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(30,24,18,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 16,
    }} onClick={onClose}>
      <div style={{
        background: "#FFFBF5", borderRadius: 20, padding: "32px 28px",
        width: "100%", maxWidth: 480, boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
        position: "relative",
      }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{
          position: "absolute", top: 16, right: 16,
          background: "none", border: "none", cursor: "pointer",
          fontSize: 20, color: "#9CA3AF", lineHeight: 1,
        }}>×</button>

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>Task Title</label>
          <input
            value={form.title}
            onChange={e => set("title", e.target.value)}
            style={inputStyle}
            placeholder="What needs to be done?"
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
          <div>
            <label style={labelStyle}>Status</label>
            <select value={form.status} onChange={e => set("status", e.target.value)} style={inputStyle}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Priority</label>
            <select value={form.priority} onChange={e => set("priority", e.target.value)} style={inputStyle}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>Assigned To</label>
          <select value={form.assignee} onChange={e => set("assignee", e.target.value)} style={inputStyle}>
            <option value="">Unassigned</option>
            {MEMBERS.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Notes</label>
          <textarea
            value={form.notes}
            onChange={e => set("notes", e.target.value)}
            style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
            placeholder="Any additional details..."
          />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
          <button onClick={() => onDelete(task.id)} style={{
            padding: "10px 18px", borderRadius: 10, border: "1.5px solid #FCA5A5",
            background: "none", color: "#DC2626", cursor: "pointer", fontWeight: 600,
            fontSize: 13, fontFamily: "inherit",
          }}>Delete</button>
          <button onClick={() => onSave(form)} style={{
            padding: "10px 24px", borderRadius: 10, border: "none",
            background: "#3D405B", color: "#fff", cursor: "pointer", fontWeight: 700,
            fontSize: 13, fontFamily: "inherit", flex: 1,
          }}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

function NewProjectModal({ onSave, onClose }) {
  const [form, setForm] = useState({ name: "", emoji: "🏠", color: "#E07A5F" });
  const emojis = ["🏠", "🔑", "🚚", "🛠️", "🏡", "📦", "🌿", "🧹", "💡", "🛋️"];
  const colors = ["#E07A5F", "#81B29A", "#F2CC8F", "#A8DADC", "#3D405B", "#C77DFF", "#FF9F1C", "#2EC4B6"];

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(30,24,18,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 16,
    }} onClick={onClose}>
      <div style={{
        background: "#FFFBF5", borderRadius: 20, padding: "32px 28px",
        width: "100%", maxWidth: 420, boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
      }} onClick={e => e.stopPropagation()}>
        <h2 style={{ margin: "0 0 24px", fontSize: 20, fontWeight: 800, color: "#1C1917", fontFamily: "inherit" }}>New Project</h2>

        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Project Name</label>
          <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={inputStyle} placeholder="e.g. Kitchen Renovation" />
        </div>

        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Pick an Emoji</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {emojis.map(e => (
              <button key={e} onClick={() => setForm(f => ({ ...f, emoji: e }))} style={{
                fontSize: 22, padding: "6px 8px", borderRadius: 8, cursor: "pointer",
                border: form.emoji === e ? "2px solid #3D405B" : "2px solid transparent",
                background: form.emoji === e ? "#F5F0E8" : "none",
              }}>{e}</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 28 }}>
          <label style={labelStyle}>Color</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {colors.map(c => (
              <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))} style={{
                width: 28, height: 28, borderRadius: "50%", background: c, cursor: "pointer",
                border: form.color === c ? "3px solid #1C1917" : "3px solid transparent",
                outline: "none",
              }} />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "10px 0", borderRadius: 10, border: "1.5px solid #D6CFC4",
            background: "none", color: "#6B7280", cursor: "pointer", fontWeight: 600, fontSize: 13, fontFamily: "inherit",
          }}>Cancel</button>
          <button onClick={() => form.name.trim() && onSave({ ...form, id: uid(), tasks: [] })} style={{
            flex: 2, padding: "10px 0", borderRadius: 10, border: "none",
            background: "#3D405B", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 13, fontFamily: "inherit",
          }}>Create Project</button>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block", fontSize: 11, fontWeight: 700, letterSpacing: 0.8,
  color: "#78716C", textTransform: "uppercase", marginBottom: 6, fontFamily: "inherit",
};
const inputStyle = {
  width: "100%", padding: "9px 12px", borderRadius: 10,
  border: "1.5px solid #E7DDD0", background: "#FFF8F0",
  fontSize: 14, color: "#1C1917", fontFamily: "inherit",
  boxSizing: "border-box", outline: "none",
};

export default function App() {
  const [projects, setProjects] = useState(null);
  const [activeProject, setActiveProject] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterAssignee, setFilterAssignee] = useState("All");
  const [loading, setLoading] = useState(true);

  // Load from storage
  useEffect(() => {
    async function load() {
      try {
        const res = await window.storage.get("hpm-projects");
        if (res && res.value) {
          const parsed = JSON.parse(res.value);
          setProjects(parsed);
          setActiveProject(parsed[0]?.id || null);
        } else {
          setProjects(DEFAULT_PROJECTS);
          setActiveProject(DEFAULT_PROJECTS[0].id);
        }
      } catch {
        setProjects(DEFAULT_PROJECTS);
        setActiveProject(DEFAULT_PROJECTS[0].id);
      }
      setLoading(false);
    }
    load();
  }, []);

  const save = useCallback(async (projs) => {
    setProjects(projs);
    try { await window.storage.set("hpm-projects", JSON.stringify(projs)); } catch {}
  }, []);

  const project = projects?.find(p => p.id === activeProject);

  const tasks = project?.tasks?.filter(t => {
    if (filterStatus !== "All" && t.status !== filterStatus) return false;
    if (filterAssignee !== "All" && t.assignee !== filterAssignee) return false;
    return true;
  }) || [];

  function updateTask(updated) {
    save(projects.map(p => p.id === activeProject
      ? { ...p, tasks: p.tasks.map(t => t.id === updated.id ? updated : t) }
      : p
    ));
    setEditingTask(null);
  }

  function deleteTask(taskId) {
    save(projects.map(p => p.id === activeProject
      ? { ...p, tasks: p.tasks.filter(t => t.id !== taskId) }
      : p
    ));
    setEditingTask(null);
  }

  function addTask() {
    const t = { id: uid(), title: "New task", status: "To Do", priority: "Medium", assignee: "", notes: "" };
    const updated = projects.map(p => p.id === activeProject
      ? { ...p, tasks: [...p.tasks, t] }
      : p
    );
    save(updated);
    setEditingTask(t);
  }

  function addProject(proj) {
    const updated = [...projects, proj];
    save(updated);
    setActiveProject(proj.id);
    setShowNewProject(false);
  }

  function deleteProject(id) {
    if (!confirm("Delete this project and all its tasks?")) return;
    const updated = projects.filter(p => p.id !== id);
    save(updated);
    setActiveProject(updated[0]?.id || null);
  }

  const progress = project ? {
    done: project.tasks.filter(t => t.status === "Done").length,
    total: project.tasks.length,
  } : { done: 0, total: 0 };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#FAF6F0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Lora', Georgia, serif", color: "#78716C", fontSize: 16 }}>
      Loading your projects…
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#FAF6F0", fontFamily: "'Lora', Georgia, serif", display: "flex", flexDirection: "column" }}>
      <link href="https://fonts.googleapis.com/css2?family=Lora:wght@400;600;700&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #D6CFC4; border-radius: 99px; }
        select, input, textarea { font-family: 'DM Sans', sans-serif !important; }
        button { font-family: 'DM Sans', sans-serif; }
        .task-row:hover { background: #F5EFE6 !important; }
        .proj-btn:hover { background: #EDE7DC !important; }
        .icon-btn:hover { opacity: 0.7; }
        @media (max-width: 640px) {
          .sidebar { display: none !important; }
          .mobile-projects { display: flex !important; }
          .desktop-header { display: none !important; }
          .mobile-header { display: flex !important; }
        }
      `}</style>

      {/* Header */}
      <header style={{
        background: "#FFFBF5", borderBottom: "1.5px solid #E7DDD0",
        padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>🏡</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#1C1917", letterSpacing: -0.3 }}>HomeBase</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {MEMBERS.slice(0, 4).map(m => <Avatar key={m} name={m} size={28} />)}
          <span style={{ fontSize: 11, color: "#9CA3AF", marginLeft: 4, fontFamily: "'DM Sans', sans-serif" }}>Team</span>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden", maxHeight: "calc(100vh - 61px)" }}>

        {/* Sidebar */}
        <aside className="sidebar" style={{
          width: 240, background: "#FFFBF5", borderRight: "1.5px solid #E7DDD0",
          padding: "20px 12px", display: "flex", flexDirection: "column", gap: 4,
          overflowY: "auto", flexShrink: 0,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.2, color: "#A8A29E", textTransform: "uppercase", padding: "0 10px 8px", fontFamily: "'DM Sans', sans-serif" }}>Projects</div>
          {projects.map(p => {
            const done = p.tasks.filter(t => t.status === "Done").length;
            const total = p.tasks.length;
            const isActive = p.id === activeProject;
            return (
              <button key={p.id} className="proj-btn" onClick={() => setActiveProject(p.id)} style={{
                width: "100%", textAlign: "left", padding: "10px 12px", borderRadius: 10,
                border: "none", cursor: "pointer", background: isActive ? "#F0EAE0" : "transparent",
                display: "flex", alignItems: "center", gap: 10, transition: "background 0.15s",
              }}>
                <span style={{
                  width: 34, height: 34, borderRadius: 10, background: p.color + "28",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0,
                }}>{p.emoji}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: isActive ? 700 : 500, color: "#1C1917", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontFamily: "'DM Sans', sans-serif" }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: "#A8A29E", fontFamily: "'DM Sans', sans-serif" }}>{done}/{total} done</div>
                </div>
                {isActive && <span style={{ width: 6, height: 6, borderRadius: "50%", background: p.color, flexShrink: 0 }} />}
              </button>
            );
          })}
          <button onClick={() => setShowNewProject(true)} style={{
            width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px dashed #D6CFC4",
            background: "none", color: "#A8A29E", cursor: "pointer", fontSize: 13, display: "flex",
            alignItems: "center", gap: 8, marginTop: 8, fontFamily: "'DM Sans', sans-serif",
          }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> New Project
          </button>
        </aside>

        {/* Main */}
        <main style={{ flex: 1, overflowY: "auto", padding: "24px 28px 40px" }}>
          {!project ? (
            <div style={{ textAlign: "center", marginTop: 80, color: "#A8A29E", fontFamily: "'DM Sans', sans-serif" }}>
              <div style={{ fontSize: 48 }}>🏡</div>
              <div style={{ marginTop: 12 }}>No projects yet. Create one!</div>
              <button onClick={() => setShowNewProject(true)} style={{
                marginTop: 16, padding: "10px 24px", borderRadius: 10, border: "none",
                background: "#3D405B", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
              }}>+ New Project</button>
            </div>
          ) : (
            <>
              {/* Project Header */}
              <div style={{ marginBottom: 28 }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{
                      width: 52, height: 52, borderRadius: 14, background: project.color + "28",
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26,
                    }}>{project.emoji}</div>
                    <div>
                      <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: "#1C1917", letterSpacing: -0.5 }}>{project.name}</h1>
                      <div style={{ fontSize: 13, color: "#78716C", marginTop: 3, fontFamily: "'DM Sans', sans-serif" }}>
                        {progress.done} of {progress.total} tasks complete
                      </div>
                    </div>
                  </div>
                  <button onClick={() => deleteProject(project.id)} className="icon-btn" style={{
                    background: "none", border: "none", cursor: "pointer", color: "#D1C8BE", fontSize: 18, padding: 4,
                  }} title="Delete project">🗑️</button>
                </div>

                {/* Progress bar */}
                <div style={{ marginTop: 16, height: 6, background: "#E7DDD0", borderRadius: 99, overflow: "hidden", maxWidth: 400 }}>
                  <div style={{
                    height: "100%", borderRadius: 99, background: project.color,
                    width: progress.total ? `${(progress.done / progress.total) * 100}%` : "0%",
                    transition: "width 0.4s ease",
                  }} />
                </div>
              </div>

              {/* Filters */}
              <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
                <div style={{ display: "flex", gap: 4, background: "#EEEBE4", borderRadius: 10, padding: 3 }}>
                  {["All", ...STATUSES].map(s => (
                    <button key={s} onClick={() => setFilterStatus(s)} style={{
                      padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                      background: filterStatus === s ? "#FFFBF5" : "transparent",
                      color: filterStatus === s ? "#1C1917" : "#78716C",
                      fontWeight: filterStatus === s ? 700 : 400, fontSize: 12,
                      boxShadow: filterStatus === s ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                      fontFamily: "'DM Sans', sans-serif",
                    }}>{s}</button>
                  ))}
                </div>
                <select value={filterAssignee} onChange={e => setFilterAssignee(e.target.value)} style={{
                  padding: "6px 10px", borderRadius: 8, border: "1.5px solid #E7DDD0",
                  background: "#FFFBF5", fontSize: 12, color: "#1C1917", cursor: "pointer",
                  fontFamily: "'DM Sans', sans-serif",
                }}>
                  <option value="All">All Members</option>
                  {MEMBERS.map(m => <option key={m}>{m}</option>)}
                </select>
                <button onClick={addTask} style={{
                  marginLeft: "auto", padding: "7px 16px", borderRadius: 9, border: "none",
                  background: "#3D405B", color: "#fff", cursor: "pointer", fontWeight: 700,
                  fontSize: 12, display: "flex", alignItems: "center", gap: 6,
                  fontFamily: "'DM Sans', sans-serif",
                }}>
                  <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> Add Task
                </button>
              </div>

              {/* Task Table */}
              <div style={{ background: "#FFFBF5", borderRadius: 16, border: "1.5px solid #E7DDD0", overflow: "hidden" }}>
                {/* Table header */}
                <div style={{
                  display: "grid", gridTemplateColumns: "1fr 110px 80px 120px",
                  padding: "10px 16px", background: "#F5F0E8",
                  borderBottom: "1.5px solid #E7DDD0",
                }}>
                  {["Task", "Status", "Priority", "Assigned To"].map(h => (
                    <div key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.8, color: "#A8A29E", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>{h}</div>
                  ))}
                </div>

                {tasks.length === 0 ? (
                  <div style={{ padding: "40px 0", textAlign: "center", color: "#A8A29E", fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>
                    No tasks match your filters.
                  </div>
                ) : tasks.map((task, i) => (
                  <div key={task.id} className="task-row" onClick={() => setEditingTask(task)} style={{
                    display: "grid", gridTemplateColumns: "1fr 110px 80px 120px",
                    padding: "13px 16px", cursor: "pointer", transition: "background 0.12s",
                    borderTop: i > 0 ? "1px solid #F0EAE0" : "none",
                    background: "#FFFBF5",
                  }}>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#1C1917", fontWeight: 500, paddingRight: 12, alignSelf: "center" }}>
                      {task.title}
                      {task.notes && <span style={{ fontSize: 11, color: "#A8A29E", marginLeft: 8 }}>📝</span>}
                    </div>
                    <div style={{ alignSelf: "center" }}><StatusBadge status={task.status} /></div>
                    <div style={{ alignSelf: "center" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: PRIORITY_COLORS[task.priority], fontFamily: "'DM Sans', sans-serif" }}>
                        {task.priority}
                      </span>
                    </div>
                    <div style={{ alignSelf: "center", display: "flex", alignItems: "center", gap: 6 }}>
                      {task.assignee ? (
                        <>
                          <Avatar name={task.assignee} size={22} />
                          <span style={{ fontSize: 12, color: "#57534E", fontFamily: "'DM Sans', sans-serif" }}>{task.assignee}</span>
                        </>
                      ) : (
                        <span style={{ fontSize: 12, color: "#D1C8BE", fontFamily: "'DM Sans', sans-serif" }}>—</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Stats row */}
              <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
                {STATUSES.map(s => {
                  const count = project.tasks.filter(t => t.status === s).length;
                  const c = STATUS_COLORS[s];
                  return (
                    <div key={s} style={{
                      flex: 1, minWidth: 100, background: "#FFFBF5", borderRadius: 12,
                      border: "1.5px solid #E7DDD0", padding: "14px 16px",
                    }}>
                      <div style={{ fontSize: 22, fontWeight: 800, color: c.dot, fontFamily: "'DM Sans', sans-serif" }}>{count}</div>
                      <div style={{ fontSize: 11, color: "#78716C", marginTop: 2, fontFamily: "'DM Sans', sans-serif" }}>{s}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      {editingTask && (
        <TaskModal
          task={editingTask}
          onSave={updateTask}
          onDelete={deleteTask}
          onClose={() => setEditingTask(null)}
        />
      )}
      {showNewProject && (
        <NewProjectModal onSave={addProject} onClose={() => setShowNewProject(false)} />
      )}
    </div>
  );
}
