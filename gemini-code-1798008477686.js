const CATEGORIES = [
  "ALL",
  "FOOD & RESTAURANT",
  "RETAIL/LOCAL BUSINESS",
  "TECHNOLOGY",
  "EDUCATION",
  "AGRICULTURE",
  "BUSINESS GROWTH",
  "NEW STARTUP",
  "OTHERS IDEAS"
];

const DEFAULT_IDEAS = [
  {
    id: 1,
    creator: "Rohan Verma",
    initials: "RV",
    handle: "@rohan_bakerybiz",
    time: "2h",
    title: "WhatsApp Loyalty Card for Local Bakeries",
    category: "FOOD & RESTAURANT",
    budget: "1000-2500",
    problem: "Local bakeries struggle to bring back first-time walk-in customers.",
    target: "Neighborhood families & daily tea-time buyers",
    roadmap: "1. Print a QR code standee on the counter.\n2. Offer a free pastry on every 6th visit tracked on WhatsApp Business.\n3. Broadcast fresh evening batch alerts.",
    likes: 128,
    liked: false,
    saved: false,
    following: true,
    comments: [{ user: "Neha S.", text: "Tried this for a cake shop, repeat orders went up fast!" }]
  },
  {
    id: 2,
    creator: "Ananya Iyer",
    initials: "AI",
    handle: "@ananya_edtech",
    time: "5h",
    title: "Micro-Tuition Video Library for Tier-2 Cities",
    category: "EDUCATION",
    budget: "5000-7500",
    problem: "Students miss key concepts when absent from local coaching classes.",
    target: "Class 9–12 students in Tier-2 and Tier-3 towns",
    roadmap: "1. Record 10-minute topic recaps on a smartphone.\n2. Organize playlists in a clean WhatsApp/Telegram group.\n3. Charge a tiny monthly fee per chapter bundle.",
    likes: 94,
    liked: false,
    saved: false,
    following: false,
    comments: []
  },
  {
    id: 3,
    creator: "Vikram Patel",
    initials: "VP",
    handle: "@vikram_retail",
    time: "1d",
    title: "Hyperlocal 45-Minute Kirana Refill Subscription",
    category: "RETAIL/LOCAL BUSINESS",
    budget: "7500-10000",
    problem: "Small kirana stores lose regular customers to quick-commerce apps.",
    target: "Working couples & senior citizens within 2 km",
    roadmap: "1. Create a simple weekly checklist form.\n2. Guarantee fixed evening delivery slot.\n3. Use one local bicycle delivery partner.",
    likes: 210,
    liked: false,
    saved: false,
    following: true,
    comments: []
  }
];

const OPEN_PROBLEMS = [
  "Low repeat customers in my neighborhood bakery shop",
  "How to sell handmade pickles online with ₹3,000 budget?",
  "Need low-cost marketing idea for a new coaching center",
  "How can a small medical store compete with online pharmacies?"
];

let state = {
  view: "home",
  tab: "popular",
  category: "ALL",
  budget: "all",
  search: "",
  aiMode: "find",
  activeChat: "Rohan Verma",
  attachmentData: null,
  ideas: JSON.parse(localStorage.getItem("ideasetu_ideas")) || DEFAULT_IDEAS,
  profile: JSON.parse(localStorage.getItem("ideasetu_profile")) || {
    name: "",
    email: "",
    phone: "",
    showPhone: false
  },
  chats: JSON.parse(localStorage.getItem("ideasetu_chats")) || {
    "Rohan Verma": [{ from: "them", text: "Hi! Feel free to ask about the Bakery WhatsApp Loyalty roadmap." }],
    "Vikram Patel": [{ from: "them", text: "Looking for a local retail partner in NCR. Let's talk!" }]
  }
};

function saveState() {
  localStorage.setItem("ideasetu_ideas", JSON.stringify(state.ideas));
  localStorage.setItem("ideasetu_profile", JSON.stringify(state.profile));
  localStorage.setItem("ideasetu_chats", JSON.stringify(state.chats));
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.style.opacity = "1";
  setTimeout(() => { el.style.opacity = "0"; }, 2400);
}

// Navigation & Dynamic Sliding Indicators
function updateSidebarPill() {
  const pill = document.getElementById("sidebarActivePill");
  const active = document.querySelector(`.nav-btn[data-nav="${state.view}"]`);
  if (pill && active) {
    pill.style.transform = `translateY(${active.offsetTop}px)`;
  }
}

function updateMobilePill() {
  const pill = document.getElementById("mobileActivePill");
  const active = document.querySelector(`.mnav-btn[data-mnav="${state.view}"]`);
  if (pill && active) {
    pill.style.opacity = "1";
    pill.style.transform = `translateX(${active.offsetLeft + (active.offsetWidth - 56) / 2}px)`;
  } else if (pill) {
    pill.style.opacity = "0";
  }
}

function updateTabUnderline() {
  const underline = document.getElementById("tabUnderline");
  const active = document.querySelector(`.tab-btn[data-tab="${state.tab}"]`);
  if (underline && active) {
    underline.style.width = `${active.offsetWidth}px`;
    underline.style.transform = `translateX(${active.offsetLeft}px)`;
  }
}

window.switchView = function (view) {
  state.view = view;
  document.querySelectorAll(".view-panel").forEach(p => p.classList.add("hidden"));
  const target = document.getElementById(`view-${view}`);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.nav === view));
  document.querySelectorAll(".mnav-btn").forEach(b => b.classList.toggle("active", b.dataset.mnav === view));

  // Show AI FAB strictly on Home screen
  const aiFab = document.getElementById("aiFab");
  if (aiFab) aiFab.classList.toggle("hidden", view !== "home");

  requestAnimationFrame(() => {
    updateSidebarPill();
    updateMobilePill();
    if (view === "home") updateTabUnderline();
  });

  if (view === "chat") renderChats();
  if (view === "account") renderAccount();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.toggleSidebar = function () {
  document.getElementById("desktopSidebar").classList.toggle("collapsed");
  document.getElementById("mainWrapper").classList.toggle("sidebar-collapsed");
};

window.setFeedTab = function (tab) {
  state.tab = tab;
  document.querySelectorAll(".tab-btn").forEach(b => {
    const isAct = b.dataset.tab === tab;
    b.classList.toggle("active", isAct);
    b.classList.toggle("text-[#0D182A]", isAct);
    b.classList.toggle("text-slate-500", !isAct);
  });
  updateTabUnderline();
  renderFeed();
};

window.setCategory = function (cat) {
  state.category = cat;
  renderCategories();
  renderFeed();
};

window.setBudgetFilter = function (val) {
  state.budget = val;
  renderFeed();
};

window.handleSearch = function (val) {
  state.search = val.trim().toLowerCase();
  if (state.view !== "home") switchView("home");
  renderFeed();
};

function renderCategories() {
  const box = document.getElementById("categoryChips");
  box.innerHTML = CATEGORIES.map(c => `
    <button onclick="setCategory('${c}')" class="whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
      state.category === c
        ? "bg-[#0D182A] text-white border-[#0D182A]"
        : "bg-white text-slate-600 border-slate-200 hover:border-[#0D9488]"
    }">${c}</button>
  `).join("");

  const sel = document.getElementById("ideaCategory");
  if (sel && sel.options.length === 0) {
    CATEGORIES.filter(c => c !== "ALL").forEach(c => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      sel.appendChild(opt);
    });
  }
}

function renderProblems() {
  const htmlDesk = OPEN_PROBLEMS.map(p => `
    <button onclick="openAiWithProblem('${p.replace(/'/g, "\\'")}')" class="w-full text-left p-3 rounded-xl bg-white border border-slate-200 hover:border-[#0D9488] transition-colors">
      <p class="text-xs font-semibold text-slate-800 leading-snug">${p}</p>
      <span class="text-[11px] font-bold text-[#0D9488] mt-1 inline-block">Ask AI / Share Solution →</span>
    </button>
  `).join("");
  document.getElementById("problemsDesktop").innerHTML = htmlDesk;

  const htmlMob = OPEN_PROBLEMS.map(p => `
    <button onclick="openAiWithProblem('${p.replace(/'/g, "\\'")}')" class="shrink-0 w-60 text-left p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800">
      ${p}
    </button>
  `).join("");
  document.getElementById("problemsMobile").innerHTML = htmlMob;
}

function renderFeed() {
  let list = [...state.ideas];
  if (state.tab === "following") list = list.filter(i => i.following);
  if (state.category !== "ALL") list = list.filter(i => i.category === state.category);
  if (state.budget !== "all") list = list.filter(i => i.budget === state.budget);
  if (state.search) {
    list = list.filter(i =>
      i.title.toLowerCase().includes(state.search) ||
      i.creator.toLowerCase().includes(state.search) ||
      i.problem.toLowerCase().includes(state.search) ||
      i.category.toLowerCase().includes(state.search)
    );
  }
  if (state.tab === "popular") list.sort((a, b) => b.likes - a.likes);
  if (state.tab === "latest") list.sort((a, b) => b.id - a.id);

  const feed = document.getElementById("ideasFeed");
  if (!list.length) {
    feed.innerHTML = `<div class="py-12 text-center text-sm text-slate-500">No ideas match your filters yet. Try clearing search or share your own!</div>`;
    return;
  }

  feed.innerHTML = list.map(idea => `
    <article class="py-5">
      <div class="flex gap-3">
        <div class="relative shrink-0">
          <div class="w-10 h-10 rounded-full bg-gradient-to-tr from-[#0D182A] to-[#0D9488] text-white flex items-center justify-center font-bold text-xs">${idea.initials}</div>
          <button onclick="toggleFollow(${idea.id})" title="Follow creator" class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold ${idea.following ? "bg-[#0D9488] text-white" : "bg-[#0D182A] text-white"}">${idea.following ? "✓" : "+"}</button>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span class="font-bold text-sm text-[#0D182A]">${idea.creator}</span>
            <span class="text-xs text-slate-400">${idea.handle} • ${idea.time}</span>
            <span class="px-2 py-0.5 rounded-full bg-teal-50 text-[#0D9488] text-[10px] font-bold">${idea.category}</span>
            <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">₹${idea.budget}</span>
          </div>
          <h3 class="text-base font-bold text-[#0D182A] mt-1.5">${idea.title}</h3>
          <p class="text-sm text-slate-700 mt-1"><strong>Problem:</strong> ${idea.problem}</p>
          <p class="text-xs text-slate-500 mt-1"><strong>Target:</strong> ${idea.target}</p>
          <div class="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 whitespace-pre-line leading-relaxed"><strong>Mini Roadmap:</strong>\n${idea.roadmap}</div>
          ${idea.attachment ? `<img src="${idea.attachment}" class="mt-3 rounded-xl max-h-64 w-full object-cover border border-slate-200" alt="Idea attachment"/>` : ""}

          <!-- Action Row -->
          <div class="flex items-center gap-5 mt-3 text-xs font-semibold text-slate-500">
            <button onclick="toggleLike(${idea.id})" class="flex items-center gap-1.5 ${idea.liked ? "text-rose-500" : "hover:text-rose-500"}">
              <span>${idea.liked ? "★" : "☆"}</span> ${idea.likes}
            </button>
            <button onclick="toggleComments(${idea.id})" class="hover:text-[#0D9488]">💬 ${idea.comments.length}</button>
            <button onclick="connectCreator('${idea.creator.replace(/'/g, "\\'")}')" class="text-[#0D9488] hover:underline">Connect</button>
            <button onclick="toggleSave(${idea.id})" class="ml-auto ${idea.saved ? "text-[#0D182A]" : "hover:text-[#0D182A]"}">${idea.saved ? "🔖 Saved" : "🔖 Save"}</button>
          </div>

          <!-- Inline Comment Box -->
          <div id="comments-${idea.id}" class="hidden mt-3 pt-3 border-t border-slate-100 space-y-2">
            ${idea.comments.map(c => `<div class="text-xs bg-slate-50 px-3 py-2 rounded-lg"><strong class="text-[#0D182A]">${c.user}:</strong> ${c.text}</div>`).join("")}
            <form onsubmit="addComment(event, ${idea.id})" class="flex gap-2">
              <input id="cinput-${idea.id}" type="text" placeholder="Add suggestion or feedback..." class="flex-1 px-3 py-1.5 text-xs bg-slate-100 rounded-full outline-none focus:bg-white focus:ring-1 focus:ring-[#0D9488]"/>
              <button type="submit" class="px-3 py-1.5 rounded-full bg-[#0D182A] text-white text-xs font-semibold">Post</button>
            </form>
          </div>
        </div>
      </div>
    </article>
  `).join("");

  updateBadges();
}

function updateBadges() {
  const savedCount = state.ideas.filter(i => i.saved).length;
  const savedBadge = document.getElementById("sidebarSavedBadge");
  if (savedBadge) savedBadge.textContent = savedCount;
}

window.toggleLike = function (id) {
  const idea = state.ideas.find(i => i.id === id);
  if (!idea) return;
  idea.liked = !idea.liked;
  idea.likes += idea.liked ? 1 : -1;
  saveState();
  renderFeed();
};

window.toggleFollow = function (id) {
  const idea = state.ideas.find(i => i.id === id);
  if (!idea) return;
  idea.following = !idea.following;
  saveState();
  showToast(idea.following ? `Following ${idea.creator}` : `Unfollowed ${idea.creator}`);
  renderFeed();
};

window.toggleSave = function (id) {
  const idea = state.ideas.find(i => i.id === id);
  if (!idea) return;
  idea.saved = !idea.saved;
  saveState();
  showToast(idea.saved ? "Saved to your Account" : "Removed from Saved");
  renderFeed();
};

window.toggleComments = function (id) {
  document.getElementById(`comments-${id}`).classList.toggle("hidden");
};

window.addComment = function (e, id) {
  e.preventDefault();
  const input = document.getElementById(`cinput-${id}`);
  const text = input.value.trim();
  if (!text) return;
  const idea = state.ideas.find(i => i.id === id);
  idea.comments.push({ user: state.profile.name || "Guest User", text });
  saveState();
  renderFeed();
  document.getElementById(`comments-${id}`).classList.remove("hidden");
};

// Share Idea
window.previewAttachment = function (e) {
  const file = e.target.files[0];
  const prev = document.getElementById("attachmentPreview");
  if (!file) { prev.classList.add("hidden"); state.attachmentData = null; return; }
  if (file.type.startsWith("image/")) {
    const reader = new FileReader();
    reader.onload = ev => {
      state.attachmentData = ev.target.result;
      prev.innerHTML = `<img src="${ev.target.result}" class="max-h-40 rounded-xl border border-slate-200"/>`;
      prev.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  } else {
    state.attachmentData = null;
    prev.innerHTML = `<p class="text-xs text-slate-600">Attached: ${file.name}</p>`;
    prev.classList.remove("hidden");
  }
};

window.submitIdea = function (e) {
  e.preventDefault();
  const creator = state.profile.name || "You";
  const newIdea = {
    id: Date.now(),
    creator,
    initials: creator.slice(0, 2).toUpperCase(),
    handle: "@" + creator.toLowerCase().replace(/\s+/g, "_"),
    time: "Just now",
    title: document.getElementById("ideaTitle").value.trim(),
    category: document.getElementById("ideaCategory").value,
    budget: document.getElementById("ideaBudget").value,
    problem: document.getElementById("ideaProblem").value.trim(),
    target: document.getElementById("ideaTarget").value.trim(),
    roadmap: document.getElementById("ideaRoadmap").value.trim(),
    attachment: state.attachmentData,
    likes: 1,
    liked: true,
    saved: false,
    following: true,
    comments: []
  };
  state.ideas.unshift(newIdea);
  state.attachmentData = null;
  saveState();
  e.target.reset();
  document.getElementById("attachmentPreview").classList.add("hidden");
  showToast("Your idea is now live!");
  state.tab = "latest";
  switchView("home");
  renderFeed();
};

// Chat Box
window.connectCreator = function (creator) {
  if (!state.chats[creator]) {
    state.chats[creator] = [{ from: "them", text: `Hi! Thanks for reaching out to ${creator}. Let's discuss this idea.` }];
  }
  state.activeChat = creator;
  saveState();
  switchView("chat");
};

function renderChats() {
  const names = Object.keys(state.chats);
  document.getElementById("chatList").innerHTML = names.map(name => `
    <button onclick="selectChat('${name.replace(/'/g, "\\'")}')" class="w-full text-left px-4 py-3 text-sm font-semibold transition-colors ${state.activeChat === name ? "bg-teal-50 text-[#0D9488]" : "hover:bg-slate-50 text-slate-700"}">
      ${name}
    </button>
  `).join("");

  document.getElementById("chatHeader").textContent = state.activeChat ? `Chat with ${state.activeChat}` : "Select a creator";
  const msgs = state.chats[state.activeChat] || [];
  document.getElementById("chatMessages").innerHTML = msgs.map(m => `
    <div class="flex ${m.from === "me" ? "justify-end" : "justify-start"}">
      <div class="max-w-[80%] px-3.5 py-2 rounded-2xl text-xs ${m.from === "me" ? "bg-[#0D9488] text-white" : "bg-white border border-slate-200 text-slate-800"}">${m.text}</div>
    </div>
  `).join("");
}

window.selectChat = function (name) {
  state.activeChat = name;
  renderChats();
};

window.sendChatMessage = function (e) {
  e.preventDefault();
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text || !state.activeChat) return;
  state.chats[state.activeChat].push({ from: "me", text });
  input.value = "";
  saveState();
  renderChats();
};

// Account
function renderAccount() {
  const p = state.profile;
  document.getElementById("profName").value = p.name;
  document.getElementById("profEmail").value = p.email;
  document.getElementById("profPhone").value = p.phone;
  document.getElementById("profShowPhone").checked = p.showPhone;
  document.getElementById("profileNameDisplay").textContent = p.name || "Your Account";
  document.getElementById("profileEmailDisplay").textContent = p.email || "Sign up to connect directly with investors";
  document.getElementById("profileAvatar").textContent = (p.name || "U").slice(0, 2).toUpperCase();

  const saved = state.ideas.filter(i => i.saved);
  document.getElementById("savedCountText").textContent = saved.length;
  document.getElementById("savedIdeasList").innerHTML = saved.length
    ? saved.map(s => `<div class="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"><span class="font-semibold text-[#0D182A]">${s.title}</span><span class="text-xs text-[#0D9488] font-bold">₹${s.budget}</span></div>`).join("")
    : `<p class="text-xs text-slate-400">No saved ideas yet. Click "Save" on any post in the feed.</p>`;
}

window.saveProfile = function (e) {
  e.preventDefault();
  state.profile = {
    name: document.getElementById("profName").value.trim(),
    email: document.getElementById("profEmail").value.trim(),
    phone: document.getElementById("profPhone").value.trim(),
    showPhone: document.getElementById("profShowPhone").checked
  };
  saveState();
  renderAccount();
  showToast("Profile saved successfully!");
};

// AI Assistant
window.openAiModal = function () {
  const m = document.getElementById("aiModal");
  m.classList.remove("hidden");
  m.classList.add("flex");
};

window.closeAiModal = function () {
  const m = document.getElementById("aiModal");
  m.classList.add("hidden");
  m.classList.remove("flex");
};

window.openAiWithProblem = function (text) {
  switchView("home");
  openAiModal();
  setAiMode("find");
  document.getElementById("aiQuery").value = text;
  runAiAssistant();
};

window.setAiMode = function (mode) {
  state.aiMode = mode;
  document.querySelectorAll(".ai-mode-btn").forEach(b => b.classList.toggle("active", b.dataset.aimode === mode));
};

window.runAiAssistant = function () {
  const q = document.getElementById("aiQuery").value.trim().toLowerCase();
  const res = document.getElementById("aiResult");
  res.classList.remove("hidden");
  if (!q) {
    res.innerHTML = `<p class="text-rose-500">Please enter your business problem or idea first.</p>`;
    return;
  }

  if (state.aiMode === "find") {
    const words = q.split(/\s+/).filter(w => w.length > 2);
    const matches = state.ideas.filter(i => {
      const hay = `${i.title} ${i.problem} ${i.category} ${i.target}`.toLowerCase();
      return words.some(w => hay.includes(w));
    }).slice(0, 5);

    if (matches.length) {
      res.innerHTML = `<p class="font-bold text-[#0D182A]">Top Matching Ideas from IDEASETU:</p>` +
        matches.map(m => `<div class="p-2.5 bg-white rounded-lg border border-slate-200"><strong>${m.title}</strong> (${m.category}, ₹${m.budget})<br/><span class="text-slate-500">${m.problem}</span></div>`).join("");
    } else {
      res.innerHTML = `<p class="font-bold text-[#0D9488]">No exact post found — AI Recommendation:</p><p>Start small with a low-cost WhatsApp pilot for your top 20 local customers, collect feedback within 7 days, and post your results on IDEASETU to attract a partner or investor.</p>`;
    }
  } else if (state.aiMode === "analyse") {
    res.innerHTML = `<p class="font-bold text-[#0D182A]">Problem Analysis:</p>
      <ul class="list-disc pl-4 space-y-1">
        <li><strong>Core Bottleneck:</strong> Customer discovery and repeat-purchase trust.</li>
        <li><strong>Low-Budget Test:</strong> Offer a simple first-time discount or referral bonus tracked manually.</li>
        <li><strong>Next Step:</strong> Ask local users on IDEASETU for pricing feedback before investing heavily.</li>
      </ul>`;
  } else {
    res.innerHTML = `<p class="font-bold text-[#0D182A]">Idea Improvement Suggestions:</p>
      <ul class="list-disc pl-4 space-y-1">
        <li>Add a clear <strong>1st-month revenue estimate</strong> to attract serious investors.</li>
        <li>Break your <strong>Mini Roadmap</strong> into 3 measurable weekly milestones.</li>
        <li>Attach a simple photo, sketch, or sample price sheet when sharing.</li>
      </ul>`;
  }
};

// Scroll effects (Frosted Header + Mobile Dock Hide/Reveal)
let lastScroll = 0;
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  document.getElementById("topHeader").classList.toggle("scrolled", y > 10);
  const dock = document.getElementById("mobileDock");
  if (dock) {
    if (y > lastScroll && y > 80) dock.classList.add("dock-hidden");
    else dock.classList.remove("dock-hidden");
  }
  lastScroll = y;
});

window.addEventListener("resize", () => {
  updateSidebarPill();
  updateMobilePill();
  updateTabUnderline();
});

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  renderCategories();
  renderProblems();
  renderFeed();
  updateSidebarPill();
  updateMobilePill();
  updateTabUnderline();
});