const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");

const connectDB = require("./db");
const Admin = require("./models/Admin");
const CampusItem = require("./models/CampusItem");
const Registration = require("./models/Registration");

const session = require("express-session");
const MongoStore = require("connect-mongo");

const {
    verifyPassword,
    hashPassword,
    isPasswordHash,
} = require("./utils/password");

const KCT = require("./models/KCT");

const port = Number(process.env.PORT) || 8080;
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true }));
if (!process.env.SESSION_SECRET)
  throw new Error(
    "SESSION_SECRET is missing. Set it in your .env file and Vercel Environment Variables.",
  );
if (!process.env.MONGODB_URI)
  throw new Error(
    "MONGODB_URI is missing. Set your MongoDB Atlas connection string before starting the app.",
  );
app.set("trust proxy", 1);

// Connect once per warm serverless instance before any route accesses MongoDB.
let legacyAdminMigrationPromise;
async function ensureLegacyAdminPasswords() {
  if (!legacyAdminMigrationPromise) {
    legacyAdminMigrationPromise = (async () => {
      const admins = await Admin.find({}).select("+password");
      for (const admin of admins) {
        if (!isPasswordHash(admin.password)) {
          admin.password = await hashPassword(admin.password);
          await admin.save({ validateBeforeSave: false });
        }
      }
    })().catch((error) => {
      legacyAdminMigrationPromise = null;
      throw error;
    });
  }
  return legacyAdminMigrationPromise;
}

app.use(async (req, res, next) => {
  try {
    await connectDB();
    await ensureLegacyAdminPasswords();
    next();
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    res
      .status(503)
      .send(
        "The website database is temporarily unavailable. Please try again shortly.",
      );
  }
});

const sessionStore = MongoStore.create({
  mongoUrl: process.env.MONGODB_URI,
  collectionName: "sessions",
  ttl: 60 * 60 * 12,
  autoRemove: "native",
});
app.use(
  session({
    name: "gcoea.sid",
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 12,
    },
  }),
);
const ADMIN_ORGANISATIONS = [
  "Sports Council",
  "The ASG Zenith",
  "NSS",
  "NCC",
  "G-Natraj Dance Club",
  "Abhimanch Drama Club",
  "Kalangan The Art Club",
  "Swarlay Music Club",
  "Reception and Prize Distribution",
  "Design and Documentation",
  "Ground Preparation and Maintenance",
  "Mudliyar Trophy",
  "Hobby Center",
  "Magazine Committee",
  "Newsletter Committee",
  "Ladies Activities",
  "Avishkar Trophy",
  "Gymkhana",
];
function adminSafe(a) {
  return {
    id: a._id,
    username: a.username,
    email: a.email,
    phone: a.phone,
    clubCommittee: a.clubCommittee,
    active: a.active,
  };
}
const loginAttempts = new Map();
function requireAdmin(req, res, next) {
  if (!req.session.admin)
    return res
      .status(401)
      .json({ success: false, message: "Admin login required." });
  next();
}
function adminPage(req, res, next) {
  if (!req.session.admin) return res.redirect("/cc-admin-panel");
  next();
}
function csvEscape(v) {
  let s = Array.isArray(v) ? v.join("; ") : String(v ?? "");
  return '"' + s.replace(/"/g, '""') + '"';
}
// Public website views (no student-account context)
app.get("/", async (req, res) => {
  try {
    const now = new Date();
    const events = await CampusItem.find({
      status: "Approved",
      type: "Event",
      $or: [
        { date: { $exists: false } },
        { date: "" },
        { date: { $gte: now.toISOString().slice(0, 10) } },
      ],
    })
      .sort({ date: 1, createdAt: -1 })
      .limit(3)
      .lean();
    res.render("index.ejs", { events, student: null });
  } catch (e) {
    console.error(e);
    res.render("index.ejs", { events: [], student: null });
  }
});
app.get("/achievements", (req, res) =>
  res.render("campus-showcase.ejs", {
    page: "achievements",
    title: "Student achievements",
    intro: "A place to celebrate verified student and team accomplishments.",
    items: [],
    student: null,
  }),
);
app.get("/gallery", (req, res) =>
  res.render("campus-showcase.ejs", {
    page: "gallery",
    title: "Campus gallery",
    intro:
      "Explore campus celebrations, technical showcases, cultural performances and community service moments.",
    items: [],
    student: null,
  }),
);
app.get("/gymkhana", (req, res) =>
  res.render("gymkhana-directory.ejs", { student: null }),
);
// Resolve all existing Gymkhana directory slugs to their matching detail-page content keys.
const GYMKHANA_PAGES = {
  "sports-council": {
    name: "Sports Council",
    type: "Sports Council",
    category: "Sports & student athletics",
    description:
      "The Sports Council coordinates sports disciplines, competitions, student recreation and GCT activities.",
  },
  zenith: {
    name: "The ASG Zenith",
    type: "Student Organisation",
    category: "Student leadership",
    description:
      "The ASG Zenith is a student organisation under the GCOEA Gymkhana.",
  },
  "the-asg-zenith": {
    name: "The ASG Zenith",
    type: "Student Organisation",
    category: "Student leadership",
    description:
      "The ASG Zenith is a student organisation under the GCOEA Gymkhana.",
  },
  nss: {
    name: "NSS",
    type: "Student Organisation",
    category: "Community service",
    description:
      "NSS GCOEA promotes community service, social responsibility and student participation.",
  },
  ncc: {
    name: "NCC",
    type: "Student Organisation",
    category: "Discipline & service",
    description:
      "NCC GCOEA encourages discipline, leadership, teamwork and service.",
  },
  "g-natraj-dance-club": {
    name: "G-Natraj Dance Club",
    type: "Cultural Club",
    category: "Dance & performing arts",
    description:
      "G-Natraj is the dance club celebrating movement, performance and dance at GCOEA.",
  },
  "abhimanch-drama-club": {
    name: "Abhimanch Drama Club",
    type: "Cultural Club",
    category: "Drama & theatre",
    description: "Abhimanch is the drama and theatre club of GCOEA.",
  },
  "kalangan-the-art-club": {
    name: "Kalangan The Art Club",
    type: "Cultural Club",
    category: "Art & creativity",
    description:
      "Kalangan provides a platform for visual arts, creativity and artistic expression.",
  },
  "swaralay-music-club": {
    name: "Swaralay Music Club",
    type: "Cultural Club",
    category: "Music",
    description:
      "Swaralay is the music club of GCOEA, bringing students together through music.",
  },
  "reception-and-prize-distribution": {
    name: "Reception and Prize Distribution",
    type: "Core Committee",
    category: "Events & coordination",
    description:
      "The committee coordinates reception, guest facilitation and prize distribution during campus events.",
  },
  "design-and-documentation": {
    name: "Design and Documentation",
    type: "Core Committee",
    category: "Design & documentation",
    description:
      "The committee supports campus activities through design, documentation and creative communication.",
  },
  "ground-preparation-and-maintenance": {
    name: "Ground Preparation and Maintenance",
    type: "Core Committee",
    category: "Event operations",
    description:
      "The committee helps prepare, coordinate and maintain event grounds and activity spaces.",
  },
  "mudliyar-trophy": {
    name: "Mudliyar Trophy",
    type: "Student Competition",
    category: "Personality development & competition",
    description:
      "Mudliyar Trophy encourages participation, teamwork and personality development through campus activities.",
  },
  "hobby-center": {
    name: "Hobby Center",
    type: "Personality Development",
    category: "Hobbies & learning",
    description:
      "Hobby Center offers students opportunities to explore interests, skills and hobbies.",
  },
  "magazine-committee": {
    name: "Magazine Committee",
    type: "Creative Committee",
    category: "Editorial & creative work",
    description:
      "The Magazine Committee works on campus publications and student creativity.",
  },
  "newsletter-committee": {
    name: "Newsletter Committee",
    type: "Creative Committee",
    category: "Editorial & communication",
    description:
      "The Newsletter Committee shares campus updates, stories and activities.",
  },
  "ladies-activities": {
    name: "Ladies Activities",
    type: "Committee",
    category: "Campus activities",
    description:
      "Ladies Activities coordinates initiatives and activities within the student ecosystem.",
  },
  "avishkar-trophy": {
    name: "Avishkar Trophy",
    type: "Student Competition",
    category: "Innovation & competition",
    description:
      "Avishkar Trophy encourages innovation, creativity and student participation.",
  },
  gymkhana: {
    name: "Gymkhana",
    type: "Student Body",
    category: "Student governance",
    description: "The central student activity body at GCOEA.",
  },
};
app.get("/gymkhana/:slug", (req, res) => {
  const slug = req.params.slug;
  const organisation = GYMKHANA_PAGES[slug];
  if (!organisation)
    return res.status(404).render("gymkhana-not-found.ejs", { student: null });
  res.render("gymkhana-detail.ejs", { student: null, organisation, slug });
});
const KCT_BRANCHES = [
  "Civil Engineering",
  "Mechanical Engineering",
  "Electrical Engineering",
  "Electronics and Telecommunication Engineering",
  "Computer Science and Engineering",
  "Instrumentation Engineering",
  "Information Technology",
];
app.get("/kct", async (req, res) => {
  try {
    let data = await KCT.findOne().lean();
    if (!data) data = { points: {}, matches: [] };
    const raw =
      data.points instanceof Map
        ? Object.fromEntries(data.points)
        : data.points || {};
    const points = KCT_BRANCHES.map((name, index) => ({
      name,
      points: Number(raw[name] || 0),
      index,
    })).sort((a, b) => b.points - a.points || a.index - b.index);
    const bracketMatches = data.matches || [];
    const matches = bracketMatches
      .filter(m => String(m.round || '') !== 'Timed Result')
      .slice()
      .sort(
        (a, b) =>
          (a.date || "").localeCompare(b.date || "") ||
          (a.time || "").localeCompare(b.time || ""),
      );
    res.render("kct.ejs", { points, matches, bracketMatches, isKctPage: true });
  } catch (e) {
    console.error(e);
    res.status(500).send("Unable to load KCT information.");
  }
});
app.post("/api/admin/kct/point/:branch", requireAdmin, async (req, res) => {
  try {
    const branch = decodeURIComponent(req.params.branch);
    if (!KCT_BRANCHES.includes(branch))
      return res
        .status(400)
        .json({ success: false, message: "Invalid branch." });
    let data = await KCT.findOne();
    if (!data) data = new KCT();
    const amount = Number(req.body.amount || 1);
    if (![0.5, 1].includes(amount))
      return res.status(400).json({ success: false, message: "Point increment must be 0.5 or 1." });
    data.points.set(branch, Number(data.points.get(branch) || 0) + amount);
    await data.save();
    res.json({ success: true, points: Object.fromEntries(data.points) });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ success: false, message: "Unable to update points." });
  }
});
app.post("/api/admin/kct/points/reset", requireAdmin, async (req, res) => {
  try {
    let data = await KCT.findOne();
    if (!data) data = new KCT();
    for (const branch of KCT_BRANCHES) data.points.set(branch, 0);
    await data.save();
    res.json({ success: true, message: "All points reset to zero." });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ success: false, message: "Unable to reset points." });
  }
});
app.post("/api/admin/kct/matches", requireAdmin, async (req, res) => {
  try {
    const {
      gameName,
      category,
      round,
      matchNumber,
      date,
      time,
      team1,
      team2,
      venue,
      notes,
    } = req.body;
    if (
      ![gameName, date, time, team1, team2].every((v) => String(v || "").trim())
    )
      return res
        .status(400)
        .json({
          success: false,
          message: "Game name, date, time and both teams are required.",
        });
    let data = await KCT.findOne();
    if (!data) data = new KCT();
    data.matches.push({
      gameName: String(gameName).trim(),
      category: String(category || "Boys + Girls"),
      round: String(round || "Qualifier"),
      matchNumber: Number(matchNumber || 1),
      date: String(date),
      time: String(time),
      team1: String(team1).trim(),
      team2: String(team2).trim(),
      venue: String(venue || "").trim(),
      notes: String(notes || "").trim(),
    });
    await data.save();
    res.json({ success: true, message: "Match scheduled." });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ success: false, message: "Unable to schedule match." });
  }
});
app.post("/api/admin/kct/timed-result", requireAdmin, async (req, res) => {
  try {
    const { gameName, category, winner, runnerUp } = req.body;
    const allowedGames = ["Shot put", "Javelin", "100m", "Relay"];
    if (!allowedGames.includes(String(gameName)) || !["Boys", "Girls"].includes(String(category)))
      return res.status(400).json({ success: false, message: "Invalid timed-event result." });
    const first = String(winner || "").trim();
    const second = String(runnerUp || "").trim();
    let data = await KCT.findOne();
    if (!data) data = new KCT();
    let result = data.matches.find(m => m.gameName === gameName && m.category === category && m.round === "Timed Result" && Number(m.matchNumber || 1) === 1);
    if (!first && !second) {
      if (result) data.matches = data.matches.filter(m => String(m._id) !== String(result._id));
    } else if (!result) {
      data.matches.push({ gameName, category, round: "Timed Result", matchNumber: 1, date: "", time: "", team1: first || "TBD", team2: second || "TBD", winner: "" });
    } else {
      result.team1 = first || "TBD";
      result.team2 = second || "TBD";
      result.winner = "";
    }
    await data.save();
    res.json({ success: true, message: "Timed-event results saved." });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Unable to save timed-event results." });
  }
});

app.post("/api/admin/kct/bracket-slot", requireAdmin, async (req, res) => {
  try {
    const { gameName, category, round, matchNumber, team1, team2 } = req.body;
    const allowedGames = ["Cricket", "Volleyball", "Football", "Basketball", "Kabaddi", "Kho kho", "Tug of war", "Badminton", "TT", "100m", "Relay", "Carrom", "Chess"];
    const allowedRounds = ["Qualifier", "Semi-final 1", "Semi-final 2", "Final"];
    const number = Number(matchNumber);
    if (!allowedGames.includes(String(gameName)) || !["Boys", "Girls"].includes(String(category)) || !allowedRounds.includes(String(round)) || !Number.isInteger(number) || number < 1 || number > 3)
      return res.status(400).json({ success: false, message: "Invalid tournament bracket slot." });
    if ((round === "Semi-final 1" && number !== 1) || (round === "Semi-final 2" && number !== 2) || (round === "Final" && number !== 1))
      return res.status(400).json({ success: false, message: "Invalid match number for this round." });
    const first = String(team1 || "").trim();
    const second = String(team2 || "").trim();
    let data = await KCT.findOne();
    if (!data) data = new KCT();
    let match = data.matches.find(m => m.gameName === gameName && m.category === category && m.round === round && Number(m.matchNumber || 1) === number);
    if (!first && !second) {
      if (match) { data.matches = data.matches.filter(m => String(m._id) !== String(match._id)); await data.save(); }
      return res.json({ success: true, message: "Bracket slot cleared." });
    }
    if (!match) {
      data.matches.push({ gameName, category, round, matchNumber: number, date: "", time: "", team1: first || "TBD", team2: second || "TBD", winner: "" });
    } else {
      match.team1 = first || "TBD";
      match.team2 = second || "TBD";
      if (![match.team1, match.team2].includes(match.winner)) match.winner = "";
    }
    await data.save();
    res.json({ success: true, message: "Tournament bracket saved." });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Unable to save bracket." });
  }
});

app.post(
  "/api/admin/kct/matches/:id/winner",
  requireAdmin,
  async (req, res) => {
    try {
      const data = await KCT.findOne();
      if (!data)
        return res
          .status(404)
          .json({ success: false, message: "Match not found." });
      const match = data.matches.id(req.params.id);
      if (!match)
        return res
          .status(404)
          .json({ success: false, message: "Match not found." });
      const winner = String(req.body.winner || "");
      if (![match.team1, match.team2].includes(winner))
        return res
          .status(400)
          .json({ success: false, message: "Choose one of the two teams." });
      match.winner = winner;
      await data.save();
      res.json({
        success: true,
        message: "Winner saved. Tournament bracket updated.",
      });
    } catch (e) {
      console.error(e);
      res
        .status(500)
        .json({ success: false, message: "Unable to save winner." });
    }
  },
);
app.delete("/api/admin/kct/matches/:id", requireAdmin, async (req, res) => {
  try {
    const data = await KCT.findOne();
    if (!data)
      return res
        .status(404)
        .json({ success: false, message: "Match not found." });
    data.matches = data.matches.filter((m) => String(m._id) !== req.params.id);
    await data.save();
    res.json({ success: true });
  } catch (e) {
    res
      .status(500)
      .json({ success: false, message: "Unable to remove match." });
  }
});
app.get("/recruitment", async (req, res) => {
  try {
    const items = await CampusItem.find({
      type: "Recruitment",
      status: "Approved",
    })
      .sort({ createdAt: -1 })
      .lean();
    res.render("recruitment.ejs", { items });
  } catch (e) {
    res.status(500).send("Unable to load recruitments.");
  }
});
// Private admin portal: route is deliberately not linked from public navigation.
app.get("/cc-admin-panel", (req, res) =>
  req.session.admin
    ? res.redirect("/admin-dashboard")
    : res.render("admin-login.ejs"),
);
app.get("/admin-login", (req, res) => res.redirect("/cc-admin-panel"));
app.get("/admin-dashboard", adminPage, async (req, res) => {
  try {
    const orgs = ADMIN_ORGANISATIONS;
    const items = await CampusItem.find({
      type: "Recruitment",
      organization: { $in: orgs },
    }).lean();
    const responseCounts = {};
    for (const item of items)
      responseCounts[item._id] = await Registration.countDocuments({
        eventId: item._id,
      });
    const kctData = await KCT.findOne().lean();
    res.render("admin-dashboard.ejs", {
      admin: req.session.admin,
      items,
      responseCounts,
      organisations: ADMIN_ORGANISATIONS,
      kctBranches: KCT_BRANCHES,
      kctMatches: kctData?.matches || [],
    });
  } catch (e) {
    console.error(e);
    res.status(500).send("Unable to load admin dashboard.");
  }
});
app.get("/logout", (req, res) => req.session.destroy(() => res.redirect("/")));
// Login only. No public admin registration or approval workflow.
app.post("/api/admin/login", async (req, res) => {
  try {
    const ip = req.ip || "unknown",
      now = Date.now(),
      attempt = loginAttempts.get(ip) || { count: 0, started: now };
    if (now - attempt.started > 15 * 60 * 1000) {
      attempt.count = 0;
      attempt.started = now;
    }
    if (attempt.count >= 10)
      return res
        .status(429)
        .json({
          success: false,
          message: "Too many login attempts. Please wait 15 minutes.",
        });
    const identifier = String(req.body.identifier || "")
        .trim()
        .toLowerCase(),
      password = String(req.body.password || "");
    const admin = await Admin.findOne({ email: identifier }).select(
      "+password",
    );
    if (
      !admin ||
      !admin.active ||
      !(await verifyPassword(password, admin.password))
    ) {
      attempt.count++;
      loginAttempts.set(ip, attempt);
      return res
        .status(401)
        .json({
          success: false,
          message: "Invalid credentials or inactive account.",
        });
    }
    loginAttempts.delete(ip);
    req.session.admin = adminSafe(admin);
    res.json({ success: true, message: "Login successful." });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ success: false, message: "Unable to process login." });
  }
});
// Create/edit a form and publish immediately (no approval layer).
app.post(
  "/api/admin/recruitment/:org/start",
  requireAdmin,
  async (req, res) => {
    try {
      const org = decodeURIComponent(req.params.org);
      if (!ADMIN_ORGANISATIONS.includes(org))
        return res
          .status(400)
          .json({ success: false, message: "Unknown organisation." });
      const qs = (
        Array.isArray(req.body.customQuestions) ? req.body.customQuestions : []
      )
        .map((q) => ({
          question: String(q.question || "").trim(),
          answerType: [
            "short_answer",
            "paragraph",
            "multiple_choice",
            "checkboxes",
            "dropdown",
            "date",
            "image",
            "video",
            "text",
          ].includes(q.answerType)
            ? q.answerType
            : "short_answer",
          options: Array.isArray(q.options)
            ? q.options.map((x) => String(x).trim()).filter(Boolean)
            : [],
          required: !!q.required,
        }))
        .filter((q) => q.question);
      let item = await CampusItem.findOne({
        type: "Recruitment",
        organization: org,
      });
      if (!item)
        item = new CampusItem({
          type: "Recruitment",
          organization: org,
          title: org + " Recruitment",
          createdBy: req.session.admin.username,
        });
      item.description = String(
        req.body.description || `Recruitment for ${org}`,
      ).trim();
      item.customQuestions = qs;
      item.status = "Approved";
      await item.save();
      res.json({ success: true, item, message: "Recruitment published." });
    } catch (e) {
      console.error(e);
      res
        .status(500)
        .json({ success: false, message: "Unable to save recruitment form." });
    }
  },
);
app.post("/api/admin/recruitment/:id/pause", requireAdmin, async (req, res) => {
  try {
    const item = await CampusItem.findOne({
      _id: req.params.id,
      type: "Recruitment",
      organization: { $in: ADMIN_ORGANISATIONS },
    });
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Recruitment not found." });
    item.status = "Paused";
    await item.save();
    res.json({ success: true, message: "Recruitment paused." });
  } catch (e) {
    res.status(500).json({ success: false, message: "Unable to pause." });
  }
});
app.post(
  "/api/admin/recruitment/:id/reopen",
  requireAdmin,
  async (req, res) => {
    try {
      const item = await CampusItem.findOne({
        _id: req.params.id,
        type: "Recruitment",
        organization: { $in: ADMIN_ORGANISATIONS },
      });
      if (!item)
        return res
          .status(404)
          .json({ success: false, message: "Recruitment not found." });
      item.status = "Approved";
      await item.save();
      res.json({ success: true, message: "Recruitment reopened." });
    } catch (e) {
      res.status(500).json({ success: false, message: "Unable to reopen." });
    }
  },
);
app.get(
  "/api/admin/recruitment/:id/responses",
  requireAdmin,
  async (req, res) => {
    try {
      const item = await CampusItem.findOne({
        _id: req.params.id,
        type: "Recruitment",
        organization: { $in: ADMIN_ORGANISATIONS },
      });
      if (!item)
        return res.status(404).json({ success: false, message: "Not found." });
      const regs = await Registration.find({ eventId: item._id })
        .sort({ createdAt: -1 })
        .lean();
      res.json({ success: true, item, registrations: regs });
    } catch (e) {
      res
        .status(500)
        .json({ success: false, message: "Unable to load responses." });
    }
  },
);
app.get(
  "/api/admin/download-registrations/:eventId",
  requireAdmin,
  async (req, res) => {
    try {
      const item = await CampusItem.findOne({
        _id: req.params.eventId,
        type: "Recruitment",
        organization: { $in: ADMIN_ORGANISATIONS },
      });
      if (!item) return res.status(404).send("Recruitment not found.");
      const regs = await Registration.find({ eventId: item._id })
        .sort({ createdAt: 1 })
        .lean();
      const questions = item.customQuestions || [];
      const headers = [
        "Name",
        "Email",
        "Branch",
        "Roll ID",
        "Submitted At",
        ...questions.map((q) => q.question),
      ];
      const rows = regs.map((r) => {
        const map = new Map(
          (r.customAnswers || []).map((a) => [a.question, a.answer]),
        );
        return [
          r.studentName,
          r.studentEmail,
          r.studentBranch,
          r.studentCollegeId,
          r.createdAt,
          ...questions.map((q) => {
            let v = map.get(q.question) || "";
            if (typeof v === "string" && v.startsWith("{")) {
              try {
                const x = JSON.parse(v);
                if (x && x.name && x.data) v = x.name;
              } catch (_) {}
            }
            return v;
          }),
        ]
          .map(csvEscape)
          .join(",");
      });
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${item.organization.replace(/[^a-z0-9-_]/gi, "_")}-applications.csv"`,
      );
      res.send(
        "\uFEFF" + headers.map(csvEscape).join(",") + "\n" + rows.join("\n"),
      );
    } catch (e) {
      console.error(e);
      res.status(500).send("Download failed.");
    }
  },
);
// Public application endpoint; validates open status again on submission.
app.post("/api/public/recruitment/:id/apply", async (req, res) => {
  try {
    const item = await CampusItem.findOne({
      _id: req.params.id,
      type: "Recruitment",
      status: "Approved",
    });
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Recruitment is closed or paused." });
    const {
      studentName,
      studentEmail,
      studentBranch,
      studentCollegeId,
      customAnswers,
    } = req.body;
    if (
      !String(studentName || "").trim() ||
      !String(studentCollegeId || "").trim()
    )
      return res
        .status(400)
        .json({ success: false, message: "Name and Roll ID are required." });
    const answers = Array.isArray(customAnswers) ? customAnswers : [],
      map = new Map(
        answers.map((a) => [String(a.question || "").trim(), a.answer]),
      );
    for (const q of item.customQuestions || []) {
      const a = map.get(q.question);
      if (
        q.required &&
        (a === undefined ||
          a === null ||
          String(a).trim() === "" ||
          String(a).trim() === "[]")
      )
        return res
          .status(400)
          .json({ success: false, message: `Please answer: ${q.question}` });
      if (
        a !== undefined &&
        ["multiple_choice", "dropdown"].includes(q.answerType) &&
        a &&
        !q.options.includes(String(a))
      )
        return res
          .status(400)
          .json({
            success: false,
            message: `Invalid option for: ${q.question}`,
          });
      if (a !== undefined && q.answerType === "checkboxes") {
        let selected = [];
        try {
          selected = JSON.parse(String(a));
        } catch (_) {
          selected = [];
        }
        if (
          !Array.isArray(selected) ||
          selected.some((v) => !q.options.includes(String(v)))
        )
          return res
            .status(400)
            .json({
              success: false,
              message: `Invalid options for: ${q.question}`,
            });
      }
    }
    const reg = new Registration({
      eventId: item._id,
      eventTitle: item.title,
      adminUsername: item.createdBy || "admin",
      studentName: String(studentName).trim(),
      studentEmail: String(studentEmail || "").trim(),
      studentBranch: String(studentBranch || "").trim(),
      studentCollegeId: String(studentCollegeId).trim(),
      customAnswers: answers,
    });
    await reg.save();
    res.json({ success: true, message: "Application submitted successfully!" });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ success: false, message: "Unable to submit application." });
  }
});
app.use((req, res) => res.redirect("/gymkhana"));
// Vercel imports the exported Express app as a serverless function.
// Keep app.listen() only for local development.
if (require.main === module) {
  connectDB()
    .then(ensureLegacyAdminPasswords)
    .then(() => {
      app.listen(port, () => console.log("Server running on port:", port));
    })
    .catch((error) => {
      console.error("Server startup failed:", error.message);
      process.exitCode = 1;
    });
}

module.exports = app;
