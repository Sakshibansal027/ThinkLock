import React, { useEffect, useState } from "react";

/* ---------- Utility Functions ---------- */
async function sha256Hex(str) {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
}

/* ---------- Main App ---------- */
export default function App() {
  const [route, setRoute] = useState("landing");
  const [dark, setDark] = useState(true);
  const [user, setUser] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.body.style.fontFamily = "Inter, sans-serif";
  }, [dark]);

  function mockLogin(email) {
    const u = { id: `u-${Date.now()}`, name: email.split("@")[0], email };
    setUser(u);
    setRoute("dashboard");
    showToast(`Welcome, ${u.name}!`);
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  return (
    <div className="min-h-screen bg-gray-900 dark:bg-gray-950 text-gray-100 transition-colors duration-300 font-sans">
      <Header
        dark={dark}
        setDark={setDark}
        user={user}
        onNav={setRoute}
        onLogin={() => setRoute("auth")}
        onLogout={() => { setUser(null); setRoute("landing"); showToast("Logged out successfully.") }}
      />

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {route === "landing" && <Landing onGetStarted={() => setRoute("auth")} />}
        {route === "auth" && <Auth onLogin={mockLogin} onBack={() => setRoute("landing")} />}
        {route === "dashboard" && (
          <Dashboard
            user={user}
            ideas={ideas}
            setIdeas={setIdeas}
            onOpenWorkspace={(idea) => { setSelectedIdea(idea); setRoute("workspace"); }}
            onOpenReports={() => setRoute("reports")}
            onOpenPricing={() => setRoute("pricing")}
            showToast={showToast}
          />
        )}
        {route === "workspace" && selectedIdea && (
          <Workspace
            idea={selectedIdea}
            updateIdea={async (upd) => {
              // Generate hash when content is saved
              const hash = await sha256Hex(upd.content);
              const updatedIdea = { ...upd, hash };
              setIdeas(prev => prev.map(i => i.id === updatedIdea.id ? updatedIdea : i));
              setSelectedIdea(updatedIdea);
            }}
            onBack={() => setRoute("dashboard")}
          />
        )}
        {route === "reports" && <Reports ideas={ideas} onBack={() => setRoute("dashboard")} />}
        {route === "pricing" && <Pricing onBack={() => setRoute("dashboard")} />}
      </main>

      <Footer onNav={setRoute} />

      {toast && (
        <div className="fixed bottom-6 right-6 bg-indigo-500 text-white px-5 py-3 rounded-xl shadow-2xl transition-opacity duration-300 animate-fadeIn">
          {toast}
        </div>
      )}
    </div>
  );
}

/* ---------- Header ---------- */
function Header({ dark, setDark, user, onNav, onLogin, onLogout }) {
  return (
    <header className="sticky top-0 z-50 bg-gray-900 dark:bg-gray-950/90 backdrop-blur-sm border-b border-gray-700/50 shadow-lg shadow-gray-900/10">
      <div className="container mx-auto p-4 flex items-center justify-between">
        <button className="flex items-center gap-3 group" onClick={() => onNav('landing')}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold shadow-lg group-hover:shadow-indigo-500/50 transition-shadow">
            TL
          </div>
          <div className="hidden sm:block">
            <h1 className="text-xl font-extrabold tracking-tight text-white">ThinkLock</h1>
            <div className="text-xs text-indigo-300 mt-[-2px]">Protect Your Concepts</div>
          </div>
        </button>

        <nav className="flex items-center gap-4">
          <button className="hidden md:inline text-sm font-medium text-gray-300 hover:text-indigo-400 transition" onClick={() => onNav('landing')}>Home</button>
          <button className="hidden md:inline text-sm font-medium text-gray-300 hover:text-indigo-400 transition" onClick={() => onNav('pricing')}>Pricing</button>
          {user ? (
            <div className="flex items-center gap-3">
              <button className="text-sm px-4 py-2 font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-md transition" onClick={() => onNav('dashboard')}>Dashboard</button>
              <div className="hidden sm:block text-sm px-3 py-1 bg-gray-800 border border-gray-700 text-indigo-300 rounded-lg">{user.name}</div>
              <button onClick={onLogout} className="text-sm text-gray-400 hover:text-red-400 transition">Logout</button>
            </div>
          ) : (
            <button className="text-sm px-4 py-2 font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-xl shadow-indigo-600/30 transition duration-300 transform hover:scale-[1.02]" onClick={onLogin}>
              Get Started
            </button>
          )}

          <div className="flex items-center">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="hidden" checked={dark} onChange={(e) => setDark(e.target.checked)} />
              <div className="w-12 h-6 rounded-full bg-gray-700 p-1 flex items-center relative shadow-inner">
                <div className={`w-4 h-4 rounded-full bg-white transition-all duration-300 ease-in-out ${dark ? 'transform translate-x-6 bg-yellow-400' : 'bg-gray-300'}`}></div>
                <span className={`absolute right-1 text-xs ${dark ? 'text-gray-900 opacity-0' : 'text-yellow-400 opacity-100'} transition-opacity`}>☀</span>
                <span className={`absolute left-1 text-xs ${dark ? 'text-white opacity-100' : 'text-gray-900 opacity-0'} transition-opacity`}>🌙</span>
              </div>
            </label>
          </div>
        </nav>
      </div>
    </header>
  );
}

/* ---------- Footer ---------- */
function Footer({ onNav }) {
  return (
    <footer className="mt-12 py-6 border-t border-gray-700 text-center text-sm text-gray-500">
      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <button onClick={() => onNav('landing')} className="hover:text-indigo-400 transition">Home</button>
        <button onClick={() => onNav('pricing')} className="hover:text-indigo-400 transition">Pricing</button>
        <button onClick={() => alert('Contact demo')} className="hover:text-indigo-400 transition">Contact</button>
      </div>
      <div className="mt-2">© {new Date().getFullYear()} ThinkLock. All rights reserved.</div>
    </footer>
  );
}

/* ---------- Landing Page ---------- */
function Landing({ onGetStarted }) {
  return (
    <div className="flex flex-col items-center gap-6 text-center py-20">
      <h2 className="text-4xl font-extrabold">Secure Your Ideas Before They’re Public</h2>
      <p className="text-gray-400 max-w-xl">
        ThinkLock lets you timestamp your concepts, drafts, designs, and scripts to prove originality with a tamper-proof vault.
      </p>
      <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white font-semibold shadow-md transition transform hover:scale-105" onClick={onGetStarted}>
        Get Started
      </button>
    </div>
  );
}

/* ---------- Auth Page ---------- */
function Auth({ onLogin, onBack }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(""); // just UI, no hash
  return (
    <div className="max-w-md mx-auto bg-gray-800 rounded-xl p-6 shadow-lg mt-10">
      <h3 className="text-2xl font-bold mb-4">Login / Sign Up</h3>
      <input
        type="email"
        placeholder="Your email"
        className="w-full p-3 rounded-md mb-4 bg-gray-700 border border-gray-600 text-white"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        className="w-full p-3 rounded-md mb-4 bg-gray-700 border border-gray-600 text-white"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div className="flex justify-between gap-2">
        <button className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white font-semibold" onClick={() => onLogin(email)}>Continue</button>
        <button className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-xl text-white font-semibold" onClick={onBack}>Back</button>
      </div>
    </div>
  );
}

/* ---------- Dashboard ---------- */
function Dashboard({ user, ideas, setIdeas, onOpenWorkspace, onOpenReports, onOpenPricing, showToast }) {
  const [title, setTitle] = useState("");

  async function addIdea() {
    if (!title) return showToast("Idea title cannot be empty!");
    const newIdea = { id: `idea-${Date.now()}`, title, createdAt: new Date(), content: "" };
    // generate hash immediately for empty content
    newIdea.hash = await sha256Hex(newIdea.content);
    setIdeas([newIdea, ...ideas]);
    setTitle("");
    showToast("Idea created!");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white" onClick={onOpenReports}>Reports</button>
          <button className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-xl text-white" onClick={onOpenPricing}>Pricing</button>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="New Idea Title"
          className="flex-1 p-3 rounded-md bg-gray-800 border border-gray-600"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white font-semibold" onClick={addIdea}>Add</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ideas.map((idea) => (
          <div key={idea.id} className="p-4 bg-gray-800 rounded-xl shadow-md hover:shadow-lg cursor-pointer" onClick={() => onOpenWorkspace(idea)}>
            <h3 className="font-bold text-lg">{idea.title}</h3>
            <p className="text-gray-400 text-sm">{idea.content.slice(0, 60) || "No content yet..."}</p>
            <div className="text-xs text-gray-500 mt-2">Hash: {idea.hash}</div>
            <div className="text-xs text-gray-500 mt-1">{idea.createdAt.toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Workspace ---------- */
function Workspace({ idea, updateIdea, onBack }) {
  const [content, setContent] = useState(idea.content);

  async function save() {
    await updateIdea({ ...idea, content });
  }

  return (
    <div className="flex flex-col gap-4">
      <button onClick={onBack} className="px-4 py-2 bg-gray-700 rounded-xl hover:bg-gray-600 text-white w-fit">← Back</button>
      <h2 className="text-2xl font-bold">{idea.title}</h2>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full h-64 p-4 bg-gray-800 border border-gray-600 rounded-xl text-white"
      />
      <button onClick={save} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white w-fit">Save</button>
      <div className="text-xs text-gray-400 mt-2">Hash: {idea.hash}</div>
    </div>
  );
}

/* ---------- Reports ---------- */
function Reports({ ideas, onBack }) {
  return (
    <div className="flex flex-col gap-4">
      <button onClick={onBack} className="px-4 py-2 bg-gray-700 rounded-xl hover:bg-gray-600 text-white w-fit">← Back</button>
      <h2 className="text-2xl font-bold">Reports</h2>
      {ideas.length === 0 ? (
        <p className="text-gray-400">No ideas yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {ideas.map((idea) => (
            <li key={idea.id} className="p-3 bg-gray-800 rounded-xl text-white">
              <strong>{idea.title}</strong> — Hash: {idea.hash} — Created: {idea.createdAt.toLocaleString()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Pricing ---------- */
function Pricing({ onBack }) {
  return (
    <div className="flex flex-col gap-4">
      <button onClick={onBack} className="px-4 py-2 bg-gray-700 rounded-xl hover:bg-gray-600 text-white w-fit">← Back</button>
      <h2 className="text-2xl font-bold">Pricing</h2>
      <ul className="flex flex-col gap-4 mt-4">
        <li className="p-4 bg-gray-800 rounded-xl">
          <strong>Free</strong> — 3 ideas, basic workspace.
        </li>
        <li className="p-4 bg-gray-800 rounded-xl">
          <strong>Pro</strong> — Unlimited ideas, full reports, priority support.
        </li>
      </ul>
    </div>
  );
}
