import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
  useParams
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import api from "./services/api";
import QRDemoPayment from "./context/QRDemoPayment";
import QRContributionPage from "./context/QRContributionPage";
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  Compass,
  Search,
  Wallet,
  Receipt,
  Heart,
  Sparkles,
  MessageSquare,
  Milestone,
  Bell,
  UserRound,
  ShieldCheck,
  LogOut,
  Menu,
  Send,
  CheckCircle,
  Clock,
  ChartNoAxesCombined
} from "lucide-react";

// --------------------------------------------------
// NAVIGATION
// --------------------------------------------------

const creatorNav = [
  ["/creator", "Dashboard", LayoutDashboard],
  ["/creator/create", "Create Project", PlusCircle],
  ["/creator/projects", "My Projects", FolderKanban],
  ["/creator/contributions", "Contributions Received", Wallet],
  ["/creator/updates", "Project Updates", Milestone],
  ["/creator/discussions", "Comments & Discussions", MessageSquare],
  ["/creator/feedback", "Feedback", Heart],
  ["/creator/analytics", "Funding Analytics", ChartNoAxesCombined],
  ["/notifications", "Notifications", Bell],
  ["/profile", "Creator Profile", UserRound]
];

const contributorNav = [
  ["/contributor", "Dashboard", LayoutDashboard],
  ["/explore", "Explore Projects", Compass],
  ["/search-filter", "Search & Filter", Search],
  ["/contributor/contributions", "My Contributions", Receipt],
  ["/contributor/supported", "Supported Projects", Heart],
  ["/contributor/recommended", "Recommended Projects", Sparkles],
  ["/contributor/discussions", "Comments & Discussions", MessageSquare],
  ["/contributor/updates", "Project Updates", Milestone],
  ["/contributor/feedback", "Feedback", MessageSquare],
  ["/notifications", "Notifications", Bell],
  ["/profile", "Contributor Profile", UserRound]
];

const adminNav = [
  ["/admin", "Admin Dashboard", ShieldCheck],
  ["/admin/projects", "Review Projects", FolderKanban],
  ["/admin/analytics", "Platform Analytics", ChartNoAxesCombined],
  ["/notifications", "Notifications", Bell]
];

// --------------------------------------------------
// ROUTE GUARD
// --------------------------------------------------

function Guard({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="p-5">Loading account...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

// --------------------------------------------------
// MAIN LAYOUT
// --------------------------------------------------

function Shell({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const nav =
    user?.role === "creator"
      ? creatorNav
      : user?.role === "admin"
      ? adminNav
      : contributorNav;

  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

  const roleName = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "User";

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className={open ? "sidebar show" : "sidebar"}>

        <Link to="/" className="brand">
          ✦ StudentFund
        </Link>

        <div className="role-tag">
          {user?.role} workspace
        </div>

        {nav.map(([to, label, Icon]) => (
          <Link
            onClick={() => setOpen(false)}
            className="nav-link"
            to={to}
            key={label}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}

        <button
          className="nav-link logout"
          onClick={() => {
            logout();
            setOpen(false);
          }}
        >
          <LogOut size={18} />
          Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        {/* TOP NAVIGATION */}
        <header className="topbar">

          <button
            className="btn btn-light d-lg-none"
            onClick={() => setOpen(!open)}
          >
            <Menu />
          </button>

          <span className="topbar-title">
            Student Innovation Crowdfunding Platform
          </span>

          {/* PROFILE SECTION */}
          <Link
            to="/profile"
            className="profile-area"
            style={{ textDecoration: "none", color: "inherit" }}
          >

            <div className="profile-avatar">
              {initials}
            </div>

            <div className="profile-details">
              <div className="profile-name">
                {user?.name || "User"}
              </div>

              <div className="profile-role">
                {roleName}
              </div>
            </div>

          </Link>

        </header>

        {/* PAGE CONTENT */}
        <div className="content">
          {children}
        </div>

      </main>

    </div>
  );
}

// --------------------------------------------------
// COMMON COMPONENTS
// --------------------------------------------------

function Page({ title, children }) {
  return (
    <>
      <div className="page-head">
        <div>
          <h2>{title}</h2>
          <p>Manage your crowdfunding activity in one place.</p>
        </div>
      </div>

      {children}
    </>
  );
}

function Notice({ text, error }) {
  if (!text) return null;

  return (
    <div className={`alert ${error ? "alert-danger" : "alert-success"}`}>
      {text}
    </div>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="stat-card">
      <div>
        <small>{label}</small>
        <h3>{value ?? "—"}</h3>
      </div>

      <Icon size={24} />
    </div>
  );
}

// --------------------------------------------------
// LOGIN AND REGISTER
// --------------------------------------------------

function AuthPage({ register = false }) {
  const { login, register: signup } = useAuth();
  const nav = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "contributor",
    academicDetails: "",
    interests: ""
  });

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function change(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    setErr(false);
    setSubmitting(true);

    try {
      if (register) {
        await signup({
          ...form,
          interests: form.interests
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
        });
      } else {
        await login({
          email: form.email,
          password: form.password
        });
      }

      nav("/");
    } catch (e) {
      setErr(true);
      setMsg(
        e.response?.data?.message || "Unable to authenticate."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand mb-3">✦ StudentFund</div>

        <h2>{register ? "Create your account" : "Welcome back"}</h2>

        <p className="text-secondary">
          {register
            ? "Join the student innovation community."
            : "Sign in to continue."}
        </p>

        <Notice text={msg} error={err} />

        {register && (
          <>
            <label>Name</label>
            <input
              className="form-control mb-3"
              name="name"
              value={form.name}
              onChange={change}
              required
            />

            <label>Account type</label>
            <select
              className="form-select mb-3"
              name="role"
              value={form.role}
              onChange={change}
            >
              <option value="creator">Project Creator (Student)</option>
              <option value="contributor">Fund Provider / Contributor</option>
            </select>
          </>
        )}

        <label>Email</label>
        <input
          className="form-control mb-3"
          type="email"
          name="email"
          value={form.email}
          onChange={change}
          required
        />

        <label>Password</label>
        <input
          className="form-control mb-3"
          type="password"
          name="password"
          value={form.password}
          onChange={change}
          minLength="8"
          required
        />

        {register && form.role === "creator" && (
          <>
            <label>Academic details</label>
            <input
              className="form-control mb-3"
              name="academicDetails"
              value={form.academicDetails}
              onChange={change}
              placeholder="College, department, year"
            />
          </>
        )}

        {register && form.role === "contributor" && (
          <>
            <label>Interests (comma separated)</label>
            <input
              className="form-control mb-3"
              name="interests"
              value={form.interests}
              onChange={change}
              placeholder="AI, environment, healthcare"
            />
          </>
        )}

        <button
          className="btn btn-primary w-100"
          disabled={submitting}
        >
          {submitting
            ? "Please wait..."
            : register
            ? "Register"
            : "Login"}
        </button>

        <p className="mt-3 mb-0">
          {register ? "Already registered? " : "New here? "}
          <Link to={register ? "/login" : "/register"}>
            {register ? "Login" : "Create account"}
          </Link>
        </p>
      </form>
    </div>
  );
}

// --------------------------------------------------
// PROJECT CARD
// --------------------------------------------------

function ProjectCard({ p }) {
  const pct = Math.min(
    100,
    Math.round(
      ((p.totalRaised || 0) / (p.fundingGoal || 1)) * 100
    )
  );

  return (
    <div className="project-card">
      <div className="project-art">
        ✦
        <span>{p.category}</span>
      </div>

      <div className="p-3">
        <h5>{p.title}</h5>
        <p className="muted clamp">{p.description}</p>

        <div className="progress mb-2">
          <div
            className="progress-bar"
            style={{ width: pct + "%" }}
          />
        </div>

        <div className="d-flex justify-content-between small">
          <b>
            ₹{(p.totalRaised || 0).toLocaleString("en-IN")}
          </b>

          <span>
            {pct}% of ₹
            {(p.fundingGoal || 0).toLocaleString("en-IN")}
          </span>
        </div>

        <Link
          className="btn btn-outline-primary w-100 mt-3"
          to={`/projects/${p._id}`}
        >
          View project
        </Link>
      </div>
    </div>
  );
}

// --------------------------------------------------
// APPROVED PROJECTS HOOK
// --------------------------------------------------

function useApprovedProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/projects")
      .then((r) => setProjects(r.data.projects || []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  return { projects, loading };
}

// --------------------------------------------------
// EXPLORE PROJECTS
// --------------------------------------------------

function Explore() {
  const { projects, loading } = useApprovedProjects();

  return (
    <Page title="Explore Projects">
      {loading ? (
        <p>Loading projects...</p>
      ) : (
        <>
          <div className="project-grid">
            {projects.map((p) => (
              <ProjectCard key={p._id} p={p} />
            ))}
          </div>

          {!projects.length && (
            <p className="text-secondary mt-4">
              No approved projects found yet.
            </p>
          )}
        </>
      )}
    </Page>
  );
}

// --------------------------------------------------
// SEARCH AND FILTER
// --------------------------------------------------

function SearchFilter() {
  const [projects, setProjects] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function search(e) {
    e.preventDefault();
    setLoading(true);
    setSearched(true);

    try {
      const r = await api.get("/projects", {
        params: {
          q: q.trim(),
          category
        }
      });

      setProjects(r.data.projects || []);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page title="Search & Filter Projects">
      <form className="filter-row" onSubmit={search}>
        <input
          className="form-control"
          placeholder="Search by project name or keyword..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        <select
          className="form-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>

          {[
            "Engineering and Technology",
            "Artificial Intelligence and Machine Learning",
            "Environmental Innovation",
            "Healthcare and Biomedical",
            "Science and Research",
            "Social Innovation",
            "Other Student Projects"
          ].map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>

        <button className="btn btn-primary" type="submit">
          <Search size={16} /> Search
        </button>
      </form>

      {loading && <p className="mt-3">Searching projects...</p>}

      <div className="project-grid mt-3">
        {projects.map((p) => (
          <ProjectCard key={p._id} p={p} />
        ))}
      </div>

      {searched && !loading && !projects.length && (
        <p className="text-secondary mt-4">
          No matching approved projects found.
        </p>
      )}

      {!searched && (
        <p className="text-secondary mt-3">
          Enter a keyword or select a category, then click Search.
        </p>
      )}
    </Page>
  );
}

// --------------------------------------------------
// SUPPORTED PROJECTS
// --------------------------------------------------

function SupportedProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/contributions/mine")
      .then((r) => {
        const contributions = r.data.contributions || [];

        const uniqueProjects = [
          ...new Map(
            contributions
              .filter((x) => x.project && x.project._id)
              .map((x) => [x.project._id, x.project])
          ).values()
        ];

        setProjects(uniqueProjects);
      })
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Page title="Supported Projects">
      {loading ? (
        <p>Loading supported projects...</p>
      ) : (
        <>
          <div className="project-grid">
            {projects.map((p) => (
              <ProjectCard key={p._id} p={p} />
            ))}
          </div>

          {!projects.length && (
            <p className="text-secondary mt-3">
              You haven't supported any projects yet.
            </p>
          )}
        </>
      )}
    </Page>
  );
}

// --------------------------------------------------
// CREATE PROJECT
// --------------------------------------------------

function CreateProject() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Engineering and Technology",
    academicDomain: "",
    fundingGoal: "",
    fundingPurpose: "",
    deadline: ""
  });

  const [msg, setMsg] = useState("");
  const [error, setError] = useState(false);
  const nav = useNavigate();

  function change(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    setError(false);

    try {
      await api.post("/projects", {
        ...form,
        fundingGoal: Number(form.fundingGoal)
      });

      setMsg("Project submitted for administrator approval.");

      setTimeout(() => nav("/creator/projects"), 900);
    } catch (e) {
      setError(true);
      setMsg(
        e.response?.data?.message || "Could not submit project."
      );
    }
  }

  return (
    <Page title="Create Project">
      <form className="panel form-grid" onSubmit={submit}>
        <div>
          <label>Project title *</label>
          <input
            className="form-control"
            name="title"
            value={form.title}
            onChange={change}
            required
          />
        </div>

        <div>
          <label>Category *</label>
          <select
            className="form-select"
            name="category"
            value={form.category}
            onChange={change}
          >
            {[
              "Engineering and Technology",
              "Artificial Intelligence and Machine Learning",
              "Environmental Innovation",
              "Healthcare and Biomedical",
              "Science and Research",
              "Social Innovation",
              "Other Student Projects"
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>

        <div className="full">
          <label>Description *</label>
          <textarea
            className="form-control"
            rows="5"
            name="description"
            value={form.description}
            onChange={change}
            required
          />
        </div>

        <div>
          <label>Academic domain</label>
          <input
            className="form-control"
            name="academicDomain"
            value={form.academicDomain}
            onChange={change}
          />
        </div>

        <div>
          <label>Funding goal (₹) *</label>
          <input
            className="form-control"
            type="number"
            min="1"
            name="fundingGoal"
            value={form.fundingGoal}
            onChange={change}
            required
          />
        </div>

        <div>
          <label>Funding purpose</label>
          <input
            className="form-control"
            name="fundingPurpose"
            value={form.fundingPurpose}
            onChange={change}
          />
        </div>

        <div>
          <label>Campaign deadline *</label>
          <input
            className="form-control"
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            name="deadline"
            value={form.deadline}
            onChange={change}
            required
          />
        </div>

        <div className="full">
          <Notice text={msg} error={error} />
          <button className="btn btn-primary">
            Submit project for review
          </button>
        </div>
      </form>
    </Page>
  );
}

// --------------------------------------------------
// MY PROJECTS
// --------------------------------------------------

function MyProjects() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/projects/mine")
      .then((r) => setData(r.data.projects || []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Page title="My Projects">
      {loading ? (
        <p>Loading your projects...</p>
      ) : (
        <div className="table-responsive panel">
          <table className="table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th>Raised</th>
                <th>Goal</th>
                <th>Deadline</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {data.map((p) => (
                <tr key={p._id}>
                  <td>{p.title}</td>
                  <td>
                    <span className="badge text-bg-light">
                      {p.status}
                    </span>

                    {p.rejectionReason && (
                      <div className="small text-danger">
                        {p.rejectionReason}
                      </div>
                    )}
                  </td>
                  <td>₹{p.totalRaised || 0}</td>
                  <td>₹{p.fundingGoal}</td>
                  <td>
                    {p.deadline
                      ? new Date(p.deadline).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    <Link
  to={`/projects/${p._id}`}
  className="open-link-btn"
>
  Open
</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!data.length && "No projects created yet."}
        </div>
      )}
    </Page>
  );
}

// --------------------------------------------------
// PROJECT DETAILS
// --------------------------------------------------


function ProjectDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [p, setP] = useState(null);
  const [comments, setComments] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState({
    rating: 5,
    message: ""
  });
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);

  async function loadProject() {
    try {
      const r = await api.get(`/projects/${id}`);
      setP(r.data.project);
    } catch {
      setP(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setLoading(true);
    setP(null);
    setShowQR(false);

    loadProject();

    api.get(`/projects/${id}/comments`)
      .then((r) => setComments(r.data.comments || []))
      .catch(() => setComments([]));

    api.get(`/projects/${id}/updates`)
      .then((r) => setUpdates(r.data.updates || []))
      .catch(() => setUpdates([]));
  }, [id]);

  async function comment(e) {
    e.preventDefault();

    try {
      await api.post(`/projects/${id}/comments`, { message });
      setMessage("");
      setNote("Comment posted successfully.");

      const r = await api.get(`/projects/${id}/comments`);
      setComments(r.data.comments || []);
    } catch (e) {
      setNote(
        e.response?.data?.message || "Unable to comment."
      );
    }
  }

  function contribute() {
    setShowQR(true);
    setNote("");
  }

  async function sendFeedback(e) {
    e.preventDefault();

    try {
      await api.post(`/projects/${id}/feedback`, feedback);

      setNote("Feedback submitted successfully.");

      setFeedback({
        rating: 5,
        message: ""
      });
    } catch (e) {
      setNote(
        e.response?.data?.message ||
        "Feedback could not be submitted."
      );
    }
  }

  if (loading) {
    return <div className="p-4">Loading project...</div>;
  }

  if (!p) {
    return (
      <Page title="Project not found">
        <p>Unable to load this project.</p>
      </Page>
    );
  }

  const pct = Math.min(
    100,
    Math.round(
      ((p.totalRaised || 0) / (p.fundingGoal || 1)) * 100
    )
  );

  return (
    <Page title="Project Details">
      <div className="panel">
        <span className="badge text-bg-light">{p.category}</span>

        <h2 className="mt-2">{p.title}</h2>

        <p className="muted">
          Created by {p.creator?.name || "Project creator"}
        </p>

        <p>{p.description}</p>

        <div className="progress mb-2">
          <div
            className="progress-bar"
            style={{ width: pct + "%" }}
          />
        </div>

        <b>
          ₹{(p.totalRaised || 0).toLocaleString("en-IN")} raised
        </b>{" "}
        of ₹{(p.fundingGoal || 0).toLocaleString("en-IN")} ({pct}%)

        <p className="small text-secondary mt-2">
          Deadline:{" "}
          {p.deadline
            ? new Date(p.deadline).toLocaleDateString()
            : "—"}
          {" · "}
          {p.contributorCount || 0} contributors
        </p>

        {user?.role === "contributor" && (
          <>
            <button
              className="btn btn-primary mb-3"
              onClick={contribute}
            >
              Make a Contribution (demo)
            </button>

            {showQR && (
              <QRDemoPayment projectId={p._id} />
            )}
          </>
        )}

        <Notice text={note} />
      </div>

      <div className="panel mt-3">
        <h4>Project Updates</h4>

        {updates.map((u) => (
          <div className="border-bottom py-2" key={u._id}>
            <b>{u.title}</b>
            <p>{u.message}</p>
            <small className="text-secondary">
              {new Date(u.createdAt).toLocaleString()}
            </small>
          </div>
        ))}

        {!updates.length && (
          <p className="muted">No updates published yet.</p>
        )}
      </div>

      <div className="panel mt-3">
        <h4>Comments & Discussions</h4>

        {comments.map((c) => (
          <div className="comment" key={c._id}>
            <b>
              {c.sender?.name || "User"}{" "}
              <small className="text-secondary">
                ({c.sender?.role || "member"})
              </small>
            </b>

            <p className="mb-1">{c.message}</p>

            <small className="text-secondary">
              {new Date(c.createdAt).toLocaleString()}
            </small>
          </div>
        ))}

        <form onSubmit={comment} className="d-flex gap-2 mt-3">
          <input
            className="form-control"
            placeholder="Ask a question or write a comment..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />

          <button className="btn btn-primary">
            <Send size={17} />
          </button>
        </form>
      </div>

      {user?.role === "contributor" && (
        <form className="panel mt-3" onSubmit={sendFeedback}>
          <h4>Submit Project Feedback</h4>

          <label>Rating</label>

          <select
            className="form-select mb-2"
            value={feedback.rating}
            onChange={(e) =>
              setFeedback({
                ...feedback,
                rating: Number(e.target.value)
              })
            }
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>

          <textarea
            className="form-control mb-2"
            placeholder="Share your feedback..."
            value={feedback.message}
            onChange={(e) =>
              setFeedback({
                ...feedback,
                message: e.target.value
              })
            }
            required
          />

          <button className="btn btn-outline-primary">
            Submit feedback
          </button>
        </form>
      )}
    </Page>
  );
}

// --------------------------------------------------
// CREATOR DASHBOARD
// --------------------------------------------------

function CreatorHome() {
  const [d, setD] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/creator/analytics")
      .then((r) => setD(r.data))
      .catch(() => setD({}))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Page title="Creator Dashboard">
      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="stats">
            <Stat
              label="Projects created"
              value={d.totalProjects ?? 0}
              icon={FolderKanban}
            />

            <Stat
              label="Pending review"
              value={d.pendingProjects ?? 0}
              icon={Clock}
            />

            <Stat
              label="Approved / active"
              value={d.approvedProjects ?? 0}
              icon={CheckCircle}
            />

            <Stat
              label="Funds received"
              value={`₹${(d.totalRaised || 0).toLocaleString("en-IN")}`}
              icon={Wallet}
            />
          </div>

          <h5 className="mt-4">Your projects</h5>

          <div className="project-grid">
            {(d.projects || []).map((p) => (
              <ProjectCard key={p._id} p={p} />
            ))}
          </div>

          {!d.projects?.length && (
            <p className="text-secondary">
              You haven't created any projects yet.
            </p>
          )}
        </>
      )}
    </Page>
  );
}

// --------------------------------------------------
// CONTRIBUTOR DASHBOARD
// --------------------------------------------------

function ContributorHome() {
  const [d, setD] = useState({
    items: [],
    total: 0
  });

  useEffect(() => {
    api.get("/contributions/mine")
      .then((r) => {
        const items = r.data.contributions || [];

        setD({
          items,
          total: items.reduce(
            (sum, x) => sum + Number(x.amount || 0),
            0
          )
        });
      })
      .catch(() => {});
  }, []);

  const supportedCount = new Set(
    (d.items || [])
      .map((x) => x.project?._id)
      .filter(Boolean)
  ).size;

  return (
    <Page title="Contributor Dashboard">
      <div className="stats">
        <Stat
          label="Total contributed"
          value={`₹${d.total.toLocaleString("en-IN")}`}
          icon={Wallet}
        />

        <Stat
          label="Contributions"
          value={d.items.length}
          icon={Receipt}
        />

        <Stat
          label="Supported projects"
          value={supportedCount}
          icon={Heart}
        />
      </div>

      <h5 className="mt-4">Discover projects to support</h5>

      <Link className="btn btn-primary" to="/explore">
        Explore projects
      </Link>
    </Page>
  );
}

// --------------------------------------------------
// ADMIN DASHBOARD
// --------------------------------------------------

function AdminHome() {
  const [d, setD] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/analytics")
      .then((r) => setD(r.data))
      .catch(() => setD({}))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Page title="Administrator Dashboard">
      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="stats">
            <Stat
              label="Registered users"
              value={d.totalUsers ?? 0}
              icon={UserRound}
            />

            <Stat
              label="Total projects"
              value={d.totalProjects ?? 0}
              icon={FolderKanban}
            />

            <Stat
              label="Pending approvals"
              value={d.pendingProjects ?? 0}
              icon={Clock}
            />

            <Stat
              label="Total funds raised"
              value={`₹${(d.totalRaised || 0).toLocaleString("en-IN")}`}
              icon={Wallet}
            />
          </div>

          <Link
            className="btn btn-primary mt-4"
            to="/admin/projects"
          >
            Review submitted projects
          </Link>
        </>
      )}
    </Page>
  );
}

// --------------------------------------------------
// ADMIN PROJECT REVIEW
// --------------------------------------------------

function AdminProjects() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);

    api.get("/projects/admin/all")
      .then((r) => setItems(r.data.projects || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  async function review(id, status) {
    let rejectionReason = "";

    if (status === "rejected") {
      rejectionReason =
        prompt("Reason for rejection?") ||
        "Please update and resubmit.";
    }

    try {
      await api.patch(`/projects/${id}/review`, {
        status,
        rejectionReason
      });

      setMsg(`Project ${status}.`);
      load();
    } catch (e) {
      setMsg(
        e.response?.data?.message || "Review failed."
      );
    }
  }

  return (
    <Page title="Project Verification">
      <Notice text={msg} />

      {loading ? (
        <p>Loading projects...</p>
      ) : (
        <div className="panel table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Creator</th>
                <th>Goal</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {items.map((p) => (
                <tr key={p._id}>
                  <td>{p.title}</td>
                  <td>{p.creator?.name}</td>
                  <td>₹{p.fundingGoal}</td>
                  <td>{p.status}</td>
                  <td>
                    {p.status === "pending" && (
                      <>
                        <button
                          className="btn btn-sm btn-success me-1"
                          onClick={() =>
                            review(p._id, "approved")
                          }
                        >
                          Approve
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() =>
                            review(p._id, "rejected")
                          }
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!items.length && "No projects available for review."}
        </div>
      )}
    </Page>
  );
}

// --------------------------------------------------
// NOTIFICATIONS
// --------------------------------------------------

function Notifications() {
  const [items, setItems] = useState([]);

  const load = () => {
    api.get("/notifications")
      .then((r) => setItems(r.data.notifications || []))
      .catch(() => setItems([]));
  };

  useEffect(() => {
    load();
  }, []);

  async function read(id) {
    try {
      await api.patch(`/notifications/${id}/read`);
      load();
    } catch {
      // Keep the existing list if marking as read fails.
    }
  }

  return (
    <Page title="Notifications">
      {items.map((n) => (
        <div
          className={`panel mb-2 ${n.read ? "" : "unread"}`}
          key={n._id}
        >
          <b>{n.title}</b>
          <p className="mb-1">{n.message}</p>

          <small>
            {new Date(n.createdAt).toLocaleString()}
          </small>

          {!n.read && (
            <button
              className="btn btn-sm btn-link"
              onClick={() => read(n._id)}
            >
              Mark as read
            </button>
          )}
        </div>
      ))}

      {!items.length && "No notifications yet."}
    </Page>
  );
}

// --------------------------------------------------
// CONTRIBUTIONS
// --------------------------------------------------

function Contributions({ received = false }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(
      received
        ? "/contributions/received"
        : "/contributions/mine"
    )
      .then((r) => setItems(r.data.contributions || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [received]);

  return (
    <Page
      title={
        received
          ? "Contributions Received"
          : "My Contributions"
      }
    >
      {loading ? (
        <p>Loading contributions...</p>
      ) : (
        <div className="panel table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Project</th>
                <th>{received ? "Contributor" : "Status"}</th>
                <th>Amount</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {items.map((x) => (
                <tr key={x._id}>
                  <td>{x.project?.title}</td>
                  <td>
                    {received
                      ? x.contributor?.name
                      : x.status}
                  </td>
                  <td>₹{x.amount}</td>
                  <td>
                    {new Date(x.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!items.length && "No contribution records yet."}
        </div>
      )}
    </Page>
  );
}

// --------------------------------------------------
// PROFILE
// --------------------------------------------------

function Profile() {
  const { user, setUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [academic, setAcademic] = useState(
    user?.academicDetails || ""
  );
  const [interests, setInterests] = useState(
    (user?.interests || []).join(", ")
  );
  const [msg, setMsg] = useState("");
  const [error, setError] = useState(false);

  async function save(e) {
    e.preventDefault();
    setMsg("");
    setError(false);

    try {
      const r = await api.put("/profile", {
        name,
        academicDetails: academic,
        interests: interests
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
      });

      setUser(r.data.user);
      setMsg("Profile updated successfully.");
    } catch (e) {
      setError(true);
      setMsg(
        e.response?.data?.message ||
        "Could not update profile."
      );
    }
  }

  return (
    <Page title="Profile">
      <form className="panel form-grid" onSubmit={save}>
        <div>
          <label>Name</label>
          <input
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label>Email</label>
          <input
            className="form-control"
            value={user?.email || ""}
            disabled
          />
        </div>

        <div className="full">
          <label>Academic details</label>
          <input
            className="form-control"
            value={academic}
            onChange={(e) => setAcademic(e.target.value)}
          />
        </div>

        <div className="full">
          <label>Interests (comma separated)</label>
          <input
            className="form-control"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
          />
        </div>

        <div className="full">
          <Notice text={msg} error={error} />
          <button className="btn btn-primary">
            Save profile
          </button>
        </div>
      </form>
    </Page>
  );
}

// --------------------------------------------------
// RECOMMENDATIONS
// --------------------------------------------------

function Recommendations() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get("/ml/recommendations")
      .then((r) => setItems(r.data.projects || []))
      .catch((e) =>
        setMsg(
          e.response?.data?.message ||
          "Could not load recommendations."
        )
      );
  }, []);

  return (
    <Page title="Recommended Projects">
      <Notice text={msg} error={Boolean(msg)} />

      <div className="project-grid">
        {items.map((p) => (
          <ProjectCard key={p._id} p={p} />
        ))}
      </div>

      {!items.length && !msg && (
        <p className="text-secondary">
          No recommendations available yet.
        </p>
      )}
    </Page>
  );
}

// --------------------------------------------------
// CREATOR PROJECT UPDATES
// --------------------------------------------------

function CreatorUpdates() {
  const [projects, setProjects] = useState([]);
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get("/projects/mine")
      .then((r) => {
        const list = r.data.projects || [];
        setProjects(list);

        if (list[0]) {
          setId(list[0]._id);
        }
      })
      .catch(() => setProjects([]));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setNote("");
    setError(false);

    try {
      await api.post(`/projects/${id}/updates`, {
        title,
        message
      });

      setNote(
        "Project update published and contributors notified."
      );

      setTitle("");
      setMessage("");
    } catch (e) {
      setError(true);
      setNote(
        e.response?.data?.message ||
        "Could not publish update."
      );
    }
  }

  return (
    <Page title="Publish Project Update">
      <form className="panel" onSubmit={submit}>
        <label>Project</label>

        <select
          className="form-select mb-3"
          value={id}
          onChange={(e) => setId(e.target.value)}
          required
        >
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>

        <label>Update title</label>
        <input
          className="form-control mb-3"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label>Progress details</label>
        <textarea
          className="form-control mb-3"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />

        <Notice text={note} error={error} />

        <button
          className="btn btn-primary"
          disabled={!id}
        >
          Publish update
        </button>
      </form>
    </Page>
  );
}

// --------------------------------------------------
// CREATOR COMMENTS AND DISCUSSIONS WITH REPLIES
// --------------------------------------------------

function CreatorDiscussions() {
  const [items, setItems] = useState([]);
  const [replies, setReplies] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadComments() {
    setLoading(true);
    setError("");

    try {
      const r = await api.get("/projects/mine");
      const projects = r.data.projects || [];

      const results = await Promise.all(
        projects.map(async (p) => {
          try {
            const result = await api.get(
              `/projects/${p._id}/comments`
            );

            return (result.data.comments || []).map((c) => ({
              ...c,
              projectId: p._id,
              projectTitle: p.title
            }));
          } catch {
            return [];
          }
        })
      );

      setItems(results.flat());
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Unable to load discussions."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComments();
  }, []);

  function getParentId(item) {
    return String(item.parent?._id || item.parent || "");
  }

  async function sendReply(comment) {
    const message = (replies[comment._id] || "").trim();

    if (!message) {
      setError("Please enter a reply.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      const r = await api.post(
        `/projects/${comment.projectId}/comments`,
        {
          message,
          parent: comment._id
        }
      );

      const newReply = {
        ...r.data.comment,
        projectId: comment.projectId,
        projectTitle: comment.projectTitle
      };

      setItems((previous) => [...previous, newReply]);

      setReplies((previous) => ({
        ...previous,
        [comment._id]: ""
      }));

      setSuccess("Your reply was posted successfully.");
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Unable to post your reply."
      );
    }
  }

  const rootComments = items.filter((item) => !item.parent);

  return (
    <Page title="Comments & Discussions">
      <p className="text-secondary">
        View contributor discussions and reply to comments on your projects.
      </p>

      <Notice text={error} error={Boolean(error)} />
      <Notice text={success} />

      {loading ? (
        <p>Loading discussions...</p>
      ) : (
        <>
          {rootComments.map((item) => {
            const childReplies = items.filter(
              (child) =>
                getParentId(child) === String(item._id)
            );

            return (
              <div className="panel mb-3" key={item._id}>
                <h5>{item.projectTitle || "Project"}</h5>

                <strong>
                  {item.sender?.name || "User"}
                  {item.sender?.role === "creator"
                    ? " (Creator)"
                    : ""}
                </strong>

                <p className="mt-2">{item.message}</p>

                <small className="text-secondary">
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleString()
                    : ""}
                </small>

                {childReplies.map((child) => (
                  <div
                    className="border-start border-3 ps-3 ms-3 mt-3"
                    key={child._id}
                  >
                    <strong>
                      {child.sender?.name || "User"}
                      {child.sender?.role === "creator"
                        ? " (Creator)"
                        : ""}
                    </strong>

                    <p className="mb-1">{child.message}</p>

                    <small className="text-secondary">
                      {child.createdAt
                        ? new Date(child.createdAt).toLocaleString()
                        : ""}
                    </small>
                  </div>
                ))}

                <hr />

                <label className="form-label">
                  Reply to this comment
                </label>

                <textarea
                  className="form-control mb-2"
                  rows="2"
                  placeholder="Write your reply..."
                  value={replies[item._id] || ""}
                  onChange={(e) =>
                    setReplies((previous) => ({
                      ...previous,
                      [item._id]: e.target.value
                    }))
                  }
                />

                <button
                  className="btn btn-primary"
                  onClick={() => sendReply(item)}
                >
                  Post Reply
                </button>
              </div>
            );
          })}

          {!rootComments.length && (
            <div className="panel">
              <p className="text-secondary mb-0">
                No discussions available yet.
              </p>
            </div>
          )}
        </>
      )}
    </Page>
  );
}

// --------------------------------------------------
// CREATOR FEEDBACK AND RESPONSES
// --------------------------------------------------

function CreatorFeedback() {
  const [items, setItems] = useState([]);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadFeedback() {
    setLoading(true);
    setError("");

    try {
      const r = await api.get("/feedback/mine");
      setItems(r.data.feedback || []);
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Unable to load feedback."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFeedback();
  }, []);

  async function submitResponse(id) {
    const response = (responses[id] || "").trim();

    if (!response) {
      setError("Please enter a response.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      const r = await api.post(
        `/feedback/${id}/respond`,
        { response }
      );

      setItems((previous) =>
        previous.map((item) =>
          item._id === id
            ? {
                ...item,
                ...r.data.feedback,
                response: r.data.feedback?.response || response
              }
            : item
        )
      );

      setResponses((previous) => ({
        ...previous,
        [id]: ""
      }));

      setSuccess("Your response was submitted successfully.");
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Unable to submit your response."
      );
    }
  }

  return (
    <Page title="Project Feedback">
      <p className="text-secondary">
        Read feedback from contributors and respond to their reviews.
      </p>

      <Notice text={error} error={Boolean(error)} />
      <Notice text={success} />

      {loading ? (
        <p>Loading feedback...</p>
      ) : (
        <>
          {items.map((item) => (
            <div className="panel mb-3" key={item._id}>
              <h5>
                {item.project?.title || "Project"}
              </h5>

              <p className="mb-1">
                <strong>
                  {item.contributor?.name || "Contributor"}
                </strong>
              </p>

              <p className="mb-2">
                <strong>Rating:</strong>{" "}
                {"★".repeat(
                  Math.max(0, Math.min(5, Number(item.rating) || 0))
                )}
                {" "}
                ({item.rating || 0}/5)
              </p>

              <p>{item.message}</p>

              <small className="text-secondary">
                {item.createdAt
                  ? new Date(item.createdAt).toLocaleString()
                  : ""}
              </small>

              <hr />

              {item.response ? (
                <div className="border-start border-3 ps-3">
                  <strong>Your response</strong>
                  <p className="mb-1">{item.response}</p>

                  {item.respondedAt && (
                    <small className="text-secondary">
                      {new Date(
                        item.respondedAt
                      ).toLocaleString()}
                    </small>
                  )}
                </div>
              ) : (
                <>
                  <label className="form-label">
                    Respond to this feedback
                  </label>

                  <textarea
                    className="form-control mb-2"
                    rows="3"
                    placeholder="Write your response..."
                    value={responses[item._id] || ""}
                    onChange={(e) =>
                      setResponses((previous) => ({
                        ...previous,
                        [item._id]: e.target.value
                      }))
                    }
                  />

                  <button
                    className="btn btn-primary"
                    onClick={() => submitResponse(item._id)}
                  >
                    Submit Response
                  </button>
                </>
              )}
            </div>
          ))}

          {!items.length && (
            <div className="panel">
              <p className="text-secondary mb-0">
                No feedback has been received yet.
              </p>
            </div>
          )}
        </>
      )}
    </Page>
  );
}

// --------------------------------------------------
// CONTRIBUTOR FEEDBACK
// --------------------------------------------------

function ContributorFeedback() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/feedback/mine")
      .then((r) => setItems(r.data.feedback || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Page title="My Feedback">
      {loading ? (
        <p>Loading your feedback...</p>
      ) : (
        <>
          {items.map((item) => (
            <div className="panel mb-3" key={item._id}>
              <h5>{item.project?.title || "Project"}</h5>

              <p>
                <strong>Rating:</strong> {item.rating}/5
              </p>

              <p>{item.message}</p>

              <hr />

              <strong>Creator's response</strong>

              <p className="mb-0">
                {item.response || "The creator has not responded yet."}
              </p>
            </div>
          ))}

          {!items.length && (
            <p className="text-secondary">
              You haven't submitted any feedback yet.
            </p>
          )}
        </>
      )}
    </Page>
  );
}

// --------------------------------------------------
// CONTRIBUTOR DISCUSSIONS
// --------------------------------------------------

function ContributorDiscussions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDiscussions() {
      try {
        const response = await api.get("/projects");
        const projects = response.data.projects || [];

        const results = await Promise.all(
          projects.map(async (p) => {
            try {
              const r = await api.get(
                `/projects/${p._id}/comments`
              );

              return (r.data.comments || []).map((c) => ({
                ...c,
                projectTitle: p.title,
                projectId: p._id
              }));
            } catch {
              return [];
            }
          })
        );

        setItems(results.flat());
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }

    loadDiscussions();
  }, []);

  return (
    <Page title="Comments & Discussions">
      {loading ? (
        <p>Loading discussions...</p>
      ) : (
        <>
          {items.map((item) => (
            <div className="panel mb-3" key={item._id}>
              <b>{item.projectTitle}</b>

              <p className="mb-1">{item.message}</p>

              <small className="text-secondary">
                By {item.sender?.name || "User"} ·{" "}
                {new Date(item.createdAt).toLocaleString()}
              </small>

              <div>
                <Link to={`/projects/${item.projectId}`} className="open-link-btn"
                >
                  Open project discussion
                </Link>
              </div>
            </div>
          ))}

          {!items.length && (
            <p className="text-secondary">
              No discussions are available yet.
            </p>
          )}
        </>
      )}
    </Page>
  );
}

// --------------------------------------------------
// CONTRIBUTOR PROJECT UPDATES
// --------------------------------------------------

function ContributorUpdates() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUpdates() {
      try {
        const response = await api.get("/projects");
        const projects = response.data.projects || [];

        const results = await Promise.all(
          projects.map(async (p) => {
            try {
              const r = await api.get(
                `/projects/${p._id}/updates`
              );

              return (r.data.updates || []).map((u) => ({
                ...u,
                projectTitle: p.title,
                projectId: p._id
              }));
            } catch {
              return [];
            }
          })
        );

        setItems(results.flat());
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }

    loadUpdates();
  }, []);

  return (
    <Page title="Project Updates">
      {loading ? (
        <p>Loading project updates...</p>
      ) : (
        <>
          {items.map((item) => (
            <div className="panel mb-3" key={item._id}>
              <h5>{item.title}</h5>

              <p className="text-secondary mb-1">
                {item.projectTitle}
              </p>

              <p>{item.message}</p>

              <small className="text-secondary">
                {new Date(item.createdAt).toLocaleString()}
              </small>

              <div>
                <Link to={`/projects/${item.projectId}`}>
                  View project
                </Link>
              </div>
            </div>
          ))}

          {!items.length && (
            <p className="text-secondary">
              No project updates have been published yet.
            </p>
          )}
        </>
      )}
    </Page>
  );
}

// --------------------------------------------------
// ANALYTICS
// --------------------------------------------------


function Analytics({ admin = false }) {
  const [d, setD] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    api.get(
      admin
        ? "/admin/analytics"
        : "/creator/analytics"
    )
      .then((r) => setD(r.data))
      .catch((e) => {
        setError(
          e.response?.data?.message ||
          "Unable to load analytics."
        );
      })
      .finally(() => setLoading(false));
  }, [admin]);

  const totalProjects = Number(d.totalProjects || 0);
  const approved = Number(d.approvedProjects || 0);
  const pending = Number(d.pendingProjects || 0);
  const rejected = Number(d.rejectedProjects || 0);
  const totalRaised = Number(d.totalRaised || 0);

  const statusItems = [
    { label: "Approved", value: approved, color: "#269765" },
    { label: "Pending", value: pending, color: "#e5a33c" },
    { label: "Rejected", value: rejected, color: "#e16b6b" }
  ];

  const statusTotal =
    approved + pending + rejected || totalProjects || 1;

  const categories = (d.byCategory || [])
    .map((x) => ({
      name: x._id || "Other",
      raised: Number(x.raised || 0),
      goal: Number(x.goal || 0),
      count: Number(x.count || 0)
    }))
    .sort((a, b) => b.raised - a.raised);

  const topCategories = categories.slice(0, 6);
  if (loading) {
    return (
      <Page
        title={admin ? "Platform Analytics" : "Funding Analytics"}
      >
        <div className="panel text-center py-5">
          <p className="muted mb-0">Loading analytics...</p>
        </div>
      </Page>
    );
  }

  return (
    <Page
      title={admin ? "Platform Analytics" : "Funding Analytics"}
    >
      <Notice text={error} error={Boolean(error)} />

      {/* INTRODUCTION */}
      <div className="analytics-intro mb-4">
        <div>
          <h4>Analytics Overview</h4>
          <p>
            Track project performance, funding and platform activity.
          </p>
        </div>
        <div className="analytics-icon">📊</div>
      </div>

      {/* MAIN STATISTICS */}
      <div className="stats">
        <Stat
          label="Total Projects"
          value={totalProjects}
          icon={FolderKanban}
        />

        <Stat
          label="Total Raised"
          value={`₹${totalRaised.toLocaleString("en-IN")}`}
          icon={Wallet}
        />

        <Stat
          label="Pending Projects"
          value={pending}
          icon={Clock}
        />

        <Stat
          label="Approved Projects"
          value={approved}
          icon={CheckCircle}
        />
      </div>

      {/* CREATOR STATISTICS */}
      {!admin && (
        <div className="stats mt-3">
          <Stat
            label="Total Contributors"
            value={d.totalContributors ?? 0}
            icon={UserRound}
          />

          <Stat
            label="Rejected Projects"
            value={rejected}
            icon={Clock}
          />
        </div>
      )}

      {/* ADMIN STATISTICS */}
      {admin && (
        <div className="panel mt-4">
          <h5 className="analytics-heading">
            Additional Platform Statistics
          </h5>

          <div className="stats">
            <Stat
              label="Registered Users"
              value={d.totalUsers ?? 0}
              icon={UserRound}
            />

            <Stat
              label="Creators"
              value={d.totalCreators ?? 0}
              icon={FolderKanban}
            />

            <Stat
              label="Contributors"
              value={d.totalContributors ?? 0}
              icon={Heart}
            />

            <Stat
              label="Rejected Projects"
              value={rejected}
              icon={Clock}
            />

            <Stat
              label="Successful Contributions"
              value={d.totalContributions ?? 0}
              icon={Receipt}
            />
          </div>
        </div>
      )}

      {/* CHARTS */}
      <div className="analytics-grid">

        {/* PROJECT STATUS CHART */}
        <div className="chart-card">
          <h4>Project Status Distribution</h4>

          <p className="muted small">
            Overview of project approval status
          </p>

          <div className="status-chart-layout">
           
<div
  className="status-donut"
  style={{
    background: `conic-gradient(
      #269765 0% ${(approved / statusTotal) * 100}%,
      #e5a33c ${(approved / statusTotal) * 100}% ${((approved + pending) / statusTotal) * 100}%,
      #e16b6b ${((approved + pending) / statusTotal) * 100}% 100%
    )`
  }}
>
  <div className="status-donut-inner">
    <strong>{totalProjects}</strong>
    <span>Projects</span>
  </div>
</div>


            <div className="status-legend">
              {statusItems.map((item) => (
                <div className="status-legend-item" key={item.label}>
                  <span
                    className="status-dot"
                    style={{ background: item.color }}
                  />

                  <span>{item.label}</span>

                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="status-bars">
            {statusItems.map((item) => (
              <div key={item.label} className="status-bar-row">
                <div className="d-flex justify-content-between mb-1">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>

                <div className="status-bar-track">
                  <div
                    className="status-bar-fill"
                    style={{
                      width: `${(item.value / statusTotal) * 100}%`,
                      background: item.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CATEGORY FUNDING CHART */}
        <div className="chart-card">
          <h4>Category-wise Funding</h4>

          <p className="muted small">
            Funding collected across project categories
          </p>

          {topCategories.length > 0 ? (
            <div className="category-chart">
              {topCategories.map((item, index) => (
                <div className="category-row" key={item.name}>
                  <div className="category-info">
                    <span>{item.name}</span>
                    <strong>
                      ₹{item.raised.toLocaleString("en-IN")}
                    </strong>
                  </div>


<div className="category-track">
  <div
    className="category-fill"
    style={{
      width: `${item.goal > 0
        ? Math.min((item.raised / item.goal) * 100, 100)
        : 0}%`,
      height: "9px",
      display: "block",
      background: [
        "#20744e",
        "#39966c",
        "#65ae83",
        "#87bd9a",
        "#a4cdb0",
        "#bddcc6"
      ][index % 6]
    }}
  />
</div>


                  <small className="muted">
                    {item.count} projects
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted py-4">
              Category-wise funding data is not available yet.
            </p>
          )}
        </div>

      </div>

      {/* CATEGORY DETAILS TABLE */}
      <div className="panel mt-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="analytics-heading mb-1">
              Funding by Category
            </h5>
            <p className="muted small mb-0">
              Detailed category performance
            </p>
          </div>
          <span className="analytics-icon">📈</span>
        </div>

        {categories.length > 0 ? (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Projects</th>
                  <th>Total Funding</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((item) => (
                  <tr key={item.name}>
                    <td className="fw-semibold">
                      {item.name}
                    </td>

                    <td>{item.count}</td>

                    <td className="fw-bold text-success">
                      ₹{item.raised.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">
            No category data available yet.
          </p>
        )}
      </div>

    </Page>
  );
}


// --------------------------------------------------
// HOME PAGE
// --------------------------------------------------

function Home() {
  const { user } = useAuth();

  return (
    <div className="home">
      <nav className="home-nav">
        <Link className="brand" to="/">
          ✦ StudentFund
        </Link>

        <div className="ms-auto d-flex gap-2">
          <Link to="/explore" className="btn btn-light">
            Explore
          </Link>

          {user ? (
            <Link to="/" className="btn btn-primary">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-light">
                Login
              </Link>

              <Link to="/register" className="btn btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="hero">
        <span className="eyebrow">IDEAS DESERVE A CHANCE</span>

        <h1>
          Fund the ideas
          <br />
          that shape tomorrow.
        </h1>

        <p>
          Discover student innovations, support promising projects,
          and follow the impact your contributions create.
        </p>

        <Link
          to="/explore"
          className="btn btn-primary btn-lg"
        >
          Explore student projects
        </Link>
      </section>

      <section className="home-info">
        <h2>How it works</h2>

        <div className="stats">
          <Stat
            label="1. Students create projects"
            value="Create"
            icon={PlusCircle}
          />

          <Stat
            label="2. Admin verifies projects"
            value="Verify"
            icon={ShieldCheck}
          />

          <Stat
            label="3. Supporters contribute"
            value="Support"
            icon={Heart}
          />
        </div>
      </section>
    </div>
  );
}

// --------------------------------------------------
// MAIN APP AND ROUTES
// --------------------------------------------------

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-5">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC HOME */}

        <Route
          path="/"
          element={
            user ? (
              <Shell>
                {user.role === "creator" ? (
                  <CreatorHome />
                ) : user.role === "admin" ? (
                  <AdminHome />
                ) : (
                  <ContributorHome />
                )}
              </Shell>
            ) : (
              <Home />
            )
          }
        />

        {/* LOGIN AND REGISTER */}

        <Route
          path="/login"
          element={
            user ? <Navigate to="/" replace /> : <AuthPage />
          }
        />

        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <AuthPage register />
            )
          }
        />

        {/* CREATOR DASHBOARD */}

        <Route
          path="/creator"
          element={
            <Guard roles={["creator"]}>
              <Shell>
                <CreatorHome />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/creator/create"
          element={
            <Guard roles={["creator"]}>
              <Shell>
                <CreateProject />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/creator/projects"
          element={
            <Guard roles={["creator"]}>
              <Shell>
                <MyProjects />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/creator/contributions"
          element={
            <Guard roles={["creator"]}>
              <Shell>
                <Contributions received />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/creator/updates"
          element={
            <Guard roles={["creator"]}>
              <Shell>
                <CreatorUpdates />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/creator/discussions"
          element={
            <Guard roles={["creator"]}>
              <Shell>
                <CreatorDiscussions />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/creator/feedback"
          element={
            <Guard roles={["creator"]}>
              <Shell>
                <CreatorFeedback />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/creator/analytics"
          element={
            <Guard roles={["creator"]}>
              <Shell>
                <Analytics />
              </Shell>
            </Guard>
          }
        />

        {/* CONTRIBUTOR DASHBOARD */}

        <Route
          path="/contributor"
          element={
            <Guard roles={["contributor"]}>
              <Shell>
                <ContributorHome />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/explore"
          element={
            <Guard roles={["contributor", "admin"]}>
              <Shell>
                <Explore />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/search-filter"
          element={
            <Guard roles={["contributor", "admin"]}>
              <Shell>
                <SearchFilter />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/contributor/contributions"
          element={
            <Guard roles={["contributor"]}>
              <Shell>
                <Contributions />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/contributor/supported"
          element={
            <Guard roles={["contributor"]}>
              <Shell>
                <SupportedProjects />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/contributor/recommended"
          element={
            <Guard roles={["contributor"]}>
              <Shell>
                <Recommendations />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/contributor/discussions"
          element={
            <Guard roles={["contributor"]}>
              <Shell>
                <ContributorDiscussions />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/contributor/updates"
          element={
            <Guard roles={["contributor"]}>
              <Shell>
                <ContributorUpdates />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/contributor/feedback"
          element={
            <Guard roles={["contributor"]}>
              <Shell>
                <ContributorFeedback />
              </Shell>
            </Guard>
          }
        />

        {/* PROJECT DETAILS */}

        <Route
          path="/projects/:id"
          element={
            <Guard>
              <Shell>
                <ProjectDetails />
              </Shell>
            </Guard>
          }
        />

        {/* ADMIN DASHBOARD */}

        <Route
          path="/admin"
          element={
            <Guard roles={["admin"]}>
              <Shell>
                <AdminHome />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/admin/projects"
          element={
            <Guard roles={["admin"]}>
              <Shell>
                <AdminProjects />
              </Shell>
            </Guard>
          }
        />

        <Route
          path="/admin/analytics"
          element={
            <Guard roles={["admin"]}>
              <Shell>
                <Analytics admin />
              </Shell>
            </Guard>
          }
        />

        {/* SHARED PAGES */}

        <Route
          path="/notifications"
          element={
            <Guard>
              <Shell>
                <Notifications />
              </Shell>
            </Guard>
          }
        />
<Route
  path="/contribute/:projectId"
  element={<QRContributionPage />}
/>
        <Route
          path="/profile"
          element={
            <Guard>
              <Shell>
                <Profile />
              </Shell>
            </Guard>
          }
        />

        {/* UNKNOWN ROUTES */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}