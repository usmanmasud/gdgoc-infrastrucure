/*
 * InfraTrack data layer.
 * - Local mode: one JSON blob in localStorage.
 * - Firebase mode: Google and email/password sign-in + Firestore
 *     members/{uid}      profile + progress (owner & admins can read)
 *     leaderboard/{uid}  public summary (any signed-in member can read)
 *     chatUsers/{uid}    chat-only name (signed-in members can read)
 *     notifications/{uid}/items/{id} recipient-only mention alerts
 *     reviews/{uid}      admin feedback on submissions (admins write)
 *     admins/{uid}       existence = admin (create by hand in the console)
 *     spotlights/{week}  published Learners of the Week (members read, admins write)
 *     certificates/{id}  issued certificates (anyone can read to verify, admins write)
 *     leadAwards/{id}    2026 lead awards (anyone can verify by ID, admins write)
 */
window.InfraStore = (() => {
  const cfg = window.InfraConfig;
  const LS_KEY = "gdgoc-infra:v1";
  const LS_SPOT = "gdgoc-infra:spotlights";
  const LS_CERT = "gdgoc-infra:certificates";
  const LS_LEAD_AWARDS = "gdgoc-infra:lead-awards";
  const LS_LOCAL_SIGNED_OUT = "gdgoc-infra:local-signed-out";
  // Local preview only: set localStorage "gdgoc-infra:local-admin" = "1" to see the admin pages without Firebase.
  const LS_ADMIN = "gdgoc-infra:local-admin";
  const lsGet = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
      return d;
    }
  };
  const lsSet = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };
  const FB_VERSION = "10.12.2";

  const blank = () => ({
    profile: null,
    progress: {
      labs: {},
      topicGuides: {},
      setup: {},
      quizzes: {},
      mixed: null,
      drills: {},
      cards: {},
      interview: {},
      logs: [],
      submissions: {},
      career: null,
      careerSteps: {},
      activity: {},
    },
  });

  const s = {
    mode: cfg.FIREBASE ? "firebase" : "local",
    ready: false,
    user: null,
    isAdmin: false,
    localSignedOut: false,
    state: blank(),
    reviews: {},
    summarize: () => ({}),
    listeners: new Set(),
    saveState: "idle",
  };

  let fb = null; // { auth, db, fns }
  let saveTimer = null;
  const remoteWrites = new Set();
  let deletingMyData = false;

  const emit = () => s.listeners.forEach((fn) => fn());
  const setSave = (v) => {
    s.saveState = v;
    emit();
  };

  const today = () => {
    const d = new Date(),
      z = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  };

  function normalize(data) {
    const b = blank();
    const st = {
      profile: data?.profile || null,
      progress: { ...b.progress, ...(data?.progress || {}) },
    };
    if (!Array.isArray(st.progress.logs)) st.progress.logs = [];
    return st;
  }

  function normalizeLeaderboardSummary(data) {
    const currentModule =
      typeof data.currentModule === "string"
        ? data.currentModule
        : Number(data.pct) >= 100
          ? "complete"
          : null;
    return { ...data, currentModule };
  }
  const profileEditMonth = () => new Date().toISOString().slice(0, 7);

  function chatIdentity(profile) {
    const names = String(profile?.fullName || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!names.length) return null;
    const surname = names[names.length - 1];
    return {
      displayName: names[0],
      lastInitial:
        names.length > 1 ? Array.from(surname)[0].toUpperCase() : "",
    };
  }

  async function writeOwnChatIdentity() {
    if (s.mode !== "firebase" || !fb || !s.user || !s.state.profile) return;
    const identity = chatIdentity(s.state.profile);
    if (!identity) return;
    await fb.F.setDoc(fb.F.doc(fb.db, "chatUsers", s.user.uid), {
      ...identity,
      updatedAt: fb.F.serverTimestamp(),
    });
  }

  function queueChatIdentitySync() {
    writeOwnChatIdentity().catch((error) => {
      console.error("Couldn't sync chat identity.", error);
    });
  }

  function discussionPostInput(text, mentions) {
    if (typeof text !== "string")
      throw new Error("Discussion text must be plain text.");
    const body = text.trim();
    if (!body) throw new Error("Write a message before posting.");
    if (body.length > 1000)
      throw new Error("Messages must be 1,000 characters or fewer.");
    if (!Array.isArray(mentions) || mentions.length > 8)
      throw new Error("A message can include up to 8 mentions.");

    const selected = new Map();
    for (const mention of mentions) {
      if (
        typeof mention?.uid !== "string" ||
        !mention.uid ||
        typeof mention.label !== "string" ||
        !mention.label ||
        mention.label.length > 100 ||
        !body.includes(`@${mention.label}`)
      ) {
        throw new Error("A selected mention is no longer in the message.");
      }
      if (!selected.has(mention.uid)) {
        selected.set(mention.uid, {
          uid: mention.uid,
          label: mention.label,
        });
      }
    }
    if (selected.size > 8)
      throw new Error("A message can include up to 8 mentions.");
    return { text: body, mentions: [...selected.values()] };
  }

  function requireDiscussionUser() {
    if (s.mode !== "firebase" || !fb || !s.user)
      throw new Error("Leaderboard discussions require a signed-in Firebase account.");
    const author = chatIdentity(s.state.profile);
    if (!author) throw new Error("Complete your profile before posting.");
    return author;
  }

  function notificationDocId(sourceType, discussionId, replyId, recipientUid) {
    return sourceType === "discussion"
      ? `d_${discussionId}_${recipientUid}`
      : `r_${discussionId}_${replyId}_${recipientUid}`;
  }

  async function createDiscussionPost(postRef, text, mentions, source) {
    const author = requireDiscussionUser();
    const authorUid = s.user.uid;
    const post = discussionPostInput(text, mentions);
    await writeOwnChatIdentity();
    if (s.user?.uid !== authorUid)
      throw new Error("Your account changed. Sign in again before posting.");

    const selectedUsers = await Promise.all(
      post.mentions.map(({ uid }) =>
        fb.F.getDoc(fb.F.doc(fb.db, "chatUsers", uid)),
      ),
    );
    if (selectedUsers.some((user) => !user.exists()))
      throw new Error("A selected learner is no longer available to mention.");
    if (s.user?.uid !== authorUid)
      throw new Error("Your account changed. Sign in again before posting.");

    const batch = fb.F.writeBatch(fb.db);
    batch.set(postRef, {
      authorUid,
      authorName: author.displayName,
      authorLastInitial: author.lastInitial,
      text: post.text,
      mentions: post.mentions,
      createdAt: fb.F.serverTimestamp(),
    });
    const recipients = new Set(
      post.mentions
        .map((mention) => mention.uid)
        .filter((uid) => uid !== authorUid),
    );
    for (const uid of recipients) {
      const id = notificationDocId(
        source.type,
        source.discussionId,
        source.replyId,
        uid,
      );
      batch.set(
        fb.F.doc(fb.db, "notifications", uid, "items", id),
        {
          sourceType: source.type,
          discussionId: source.discussionId,
          ...(source.replyId ? { replyId: source.replyId } : {}),
          actorUid: authorUid,
          actorName: author.displayName,
          text: post.text,
          createdAt: fb.F.serverTimestamp(),
          read: false,
          readAt: null,
        },
      );
    }
    await batch.commit();
    return postRef.id;
  }

  function readLocal() {
    try {
      return normalize(JSON.parse(localStorage.getItem(LS_KEY) || "null"));
    } catch {
      return blank();
    }
  }
  function writeLocal() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(s.state));
    } catch {}
  }

  function resetLocalData() {
    s.state = blank();
    s.localSignedOut = false;
    try {
      localStorage.removeItem(LS_KEY);
      localStorage.removeItem(LS_LOCAL_SIGNED_OUT);
    } catch {}
    emit();
  }

  async function loadFirebase() {
    const base = `https://www.gstatic.com/firebasejs/${FB_VERSION}`;
    const [app, auth, fs] = await Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`),
    ]);
    const a = app.initializeApp(cfg.FIREBASE);
    fb = { auth: auth.getAuth(a), db: fs.getFirestore(a), A: auth, F: fs };
  }

  async function loadMember(user) {
    const { db, F } = fb;
    const [snap, adminSnap, reviewSnap] = await Promise.all([
      F.getDoc(F.doc(db, "members", user.uid)),
      F.getDoc(F.doc(db, "admins", user.uid)).catch(() => null),
      F.getDoc(F.doc(db, "reviews", user.uid)).catch(() => null),
    ]);
    s.state = snap.exists() ? normalize(snap.data()) : blank();
    s.isAdmin = !!(adminSnap && adminSnap.exists());
    s.reviews = reviewSnap && reviewSnap.exists() ? reviewSnap.data() : {};
  }

  async function pushRemote() {
    if (deletingMyData || !fb || !s.user || !s.state.profile) return;
    const { db, F } = fb;
    setSave("saving");
    let write;
    try {
      write = Promise.all([
        F.setDoc(F.doc(db, "members", s.user.uid), {
          profile: s.state.profile,
          progress: s.state.progress,
          email: s.user.email || "",
          updatedAt: F.serverTimestamp(),
        }),
        F.setDoc(F.doc(db, "leaderboard", s.user.uid), {
          ...s.summarize(s.state),
          updatedAt: F.serverTimestamp(),
        }),
      ]);
      remoteWrites.add(write);
      await write;
      setSave("saved");
    } catch (e) {
      console.error(e);
      setSave("error");
    } finally {
      if (write) remoteWrites.delete(write);
    }
  }

  function persist() {
    if (s.mode === "local") {
      writeLocal();
      setSave("saved");
      return;
    }
    setSave("saving");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(pushRemote, 900);
  }

  return {
    get mode() {
      return s.mode;
    },
    get ready() {
      return s.ready;
    },
    get user() {
      return s.user;
    },
    get isAdmin() {
      return s.isAdmin;
    },
    get localSignedOut() {
      return s.localSignedOut;
    },
    get state() {
      return s.state;
    },
    get reviews() {
      return s.reviews;
    },
    get saveState() {
      return s.saveState;
    },
    subscribe(fn) {
      s.listeners.add(fn);
      return () => s.listeners.delete(fn);
    },
    setSummarizer(fn) {
      s.summarize = fn;
    },

    async init() {
      if (s.mode === "local") {
        s.state = readLocal();
        s.isAdmin = lsGet(LS_ADMIN, 0) === 1;
        s.localSignedOut = lsGet(LS_LOCAL_SIGNED_OUT, false) === true;
        s.ready = true;
        emit();
        return;
      }
      try {
        await loadFirebase();
      } catch (e) {
        console.error(
          "Firebase failed to load; falling back to local mode.",
          e,
        );
        s.mode = "local";
        s.state = readLocal();
        s.ready = true;
        emit();
        return;
      }
      await new Promise((resolve) => {
        fb.A.onAuthStateChanged(fb.auth, async (user) => {
          s.user = user;
          if (user) {
            try {
              await loadMember(user);
            } catch (e) {
              console.error(e);
              s.state = blank();
            }
          } else {
            s.state = blank();
            s.isAdmin = false;
            s.reviews = {};
          }
          s.ready = true;
          emit();
          resolve();
          if (user && s.state.profile) {
            persist();
            queueChatIdentitySync();
          }
        });
      });
    },

    async signIn() {
      const provider = new fb.A.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await fb.A.signInWithPopup(fb.auth, provider);
    },
    async signInWithEmail(email, password) {
      if (!fb) throw new Error("Firebase authentication is not initialized.");
      await fb.A.signInWithEmailAndPassword(fb.auth, email, password);
    },
    async sendPasswordResetEmail(email) {
      if (!fb) throw new Error("Firebase authentication is not initialized.");
      await fb.A.sendPasswordResetEmail(fb.auth, email);
    },
    async submitGuideRequest({ moduleId, topicId, topicTitle, markdown }) {
      if (s.mode !== "firebase" || !fb || !s.user)
        throw new Error("Sign in with Firebase to request a guide update.");
      const content = String(markdown || "").trim();
      const authorName = String(s.state.profile?.fullName || s.user.displayName || "").trim();
      if (!content) throw new Error("Add some guide content before submitting.");
      if (content.length > 20000) throw new Error("Guide content must be 20,000 characters or fewer.");
      if (!authorName) throw new Error("Complete your profile before submitting a guide update.");
      const uid = s.user.uid;
      const ref = fb.F.doc(fb.F.collection(fb.db, "guideRequests"));
      await fb.F.setDoc(ref, {
        moduleId,
        topicId,
        topicTitle,
        markdown: content,
        authorUid: uid,
        authorName,
        status: "pending",
        createdAt: fb.F.serverTimestamp(),
      });
      return ref.id;
    },
    async guideRequests() {
      if (s.mode !== "firebase" || !fb || !s.user || !s.isAdmin)
        throw new Error("Only Firebase admins can review guide requests.");
      const [snap, published] = await Promise.all([
        fb.F.getDocs(fb.F.collection(fb.db, "guideRequests")),
        fb.F.getDocs(fb.F.collection(fb.db, "guideOverrides")),
      ]);
      const currentByTopic = new Map(
        published.docs.map((doc) => [doc.id, doc.data().markdown]),
      );
      return snap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .map((request) => ({
          ...request,
          currentMarkdown: currentByTopic.get(request.topicId) || "",
        }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    },
    async myGuideRequests() {
      if (s.mode !== "firebase" || !fb || !s.user) return [];
      const requests = fb.F.collection(fb.db, "guideRequests");
      const snap = await fb.F.getDocs(
        fb.F.query(requests, fb.F.where("authorUid", "==", s.user.uid)),
      );
      return snap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    },
    async guideOverride(topicId) {
      if (s.mode !== "firebase" || !fb || !s.user) return null;
      const snap = await fb.F.getDoc(
        fb.F.doc(fb.db, "guideOverrides", topicId),
      );
      return snap.exists() ? snap.data() : null;
    },
    async reviewGuideRequest(requestId, status, reviewNote = "") {
      if (s.mode !== "firebase" || !fb || !s.user || !s.isAdmin)
        throw new Error("Only Firebase admins can review guide requests.");
      if (!["approved", "rejected"].includes(status))
        throw new Error("Choose approve or reject.");
      const note = String(reviewNote || "").trim().slice(0, 500);
      const requestRef = fb.F.doc(fb.db, "guideRequests", requestId);
      const reviewerUid = s.user.uid;
      await fb.F.runTransaction(fb.db, async (transaction) => {
        const requestSnap = await transaction.get(requestRef);
        if (!requestSnap.exists()) throw new Error("This request is no longer available.");
        const request = requestSnap.data();
        if (request.status !== "pending")
          throw new Error("This request has already been reviewed.");

        let guideRef;
        let version = 0;
        if (status === "approved") {
          guideRef = fb.F.doc(fb.db, "guideOverrides", request.topicId);
          const contributorRef = fb.F.doc(fb.db, "contributors", request.authorUid);
          const guideSnap = await transaction.get(guideRef);
          const contributorSnap = await transaction.get(contributorRef);
          version = Number(guideSnap.data()?.version || 0) + 1;
          const contributor = contributorSnap.data() || {};
          transaction.set(guideRef, {
            moduleId: request.moduleId,
            topicId: request.topicId,
            topicTitle: request.topicTitle,
            markdown: request.markdown,
            version,
            requestId,
            authorUid: request.authorUid,
            authorName: request.authorName,
            publishedAt: fb.F.serverTimestamp(),
            publishedBy: reviewerUid,
          });
          transaction.set(contributorRef, {
            public: contributor.public === true,
            displayName: contributor.displayName || "",
            approvedEdits: Number(contributor.approvedEdits || 0) + 1,
            updatedAt: fb.F.serverTimestamp(),
          });
        }
        transaction.update(requestRef, {
          status,
          reviewNote: note,
          reviewedAt: fb.F.serverTimestamp(),
          reviewedBy: reviewerUid,
          ...(status === "approved" ? { publishedVersion: version } : {}),
        });
      });
    },
    async myContributorProfile() {
      if (s.mode !== "firebase" || !fb || !s.user) return null;
      const snap = await fb.F.getDoc(
        fb.F.doc(fb.db, "contributors", s.user.uid),
      );
      return snap.exists() ? snap.data() : null;
    },
    async saveContributorProfile({ isPublic, displayName }) {
      if (s.mode !== "firebase" || !fb || !s.user)
        throw new Error("Sign in with Firebase to manage your contributor profile.");
      const name = String(displayName || "").trim();
      if (isPublic && (!name || name.length > 60))
        throw new Error("Choose a public display name of 1 to 60 characters.");
      const uid = s.user.uid;
      const ref = fb.F.doc(fb.db, "contributors", uid);
      await fb.F.runTransaction(fb.db, async (transaction) => {
        const snap = await transaction.get(ref);
        transaction.set(ref, {
          public: isPublic === true,
          displayName: name,
          approvedEdits: Number(snap.data()?.approvedEdits || 0),
          updatedAt: fb.F.serverTimestamp(),
        });
      });
    },
    async publicContributors() {
      if (s.mode !== "firebase" || !fb || !s.user) return [];
      const snap = await fb.F.getDocs(
        fb.F.query(
          fb.F.collection(fb.db, "contributors"),
          fb.F.where("public", "==", true),
        ),
      );
      return snap.docs
        .map((doc) => ({ uid: doc.id, ...doc.data() }))
        .sort((a, b) => (b.approvedEdits || 0) - (a.approvedEdits || 0));
    },
    async myProfileEditRequests() {
      if (s.mode !== "firebase" || !fb || !s.user) return [];
      const requests = fb.F.collection(fb.db, "profileEditRequests");
      const snap = await fb.F.getDocs(
        fb.F.query(requests, fb.F.where("authorUid", "==", s.user.uid)),
      );
      return snap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    },
    async myProfileEditLimit() {
      if (s.mode !== "firebase" || !fb || !s.user) return null;
      const snap = await fb.F.getDoc(
        fb.F.doc(fb.db, "profileEditLimits", s.user.uid),
      );
      return snap.exists() ? snap.data() : null;
    },
    async submitProfileEditRequest(requestedFields) {
      if (s.mode !== "firebase" || !fb || !s.user)
        throw new Error("Sign in with Firebase to request a profile change.");
      const allowed = ["fullName", "regNo", "phone", "gender", "faculty", "department", "level", "semester"];
      if (!requestedFields || typeof requestedFields !== "object")
        throw new Error("Choose the profile details to change.");
      const changes = Object.fromEntries(
        Object.entries(requestedFields)
          .filter(([key, value]) => allowed.includes(key) && typeof value === "string")
          .map(([key, value]) => [key, value.trim()]),
      );
      if (!Object.keys(changes).length)
        throw new Error("Choose at least one valid profile change.");
      const limit = await this.myProfileEditLimit();
      if (limit?.lastApprovedMonth === profileEditMonth())
        throw new Error("You already had a profile change approved this month.");
      const ref = fb.F.doc(fb.F.collection(fb.db, "profileEditRequests"));
      await fb.F.setDoc(ref, {
        authorUid: s.user.uid,
        authorName: s.state.profile?.fullName || s.user.displayName || "Member",
        requestedFields: changes,
        status: "pending",
        createdAt: fb.F.serverTimestamp(),
      });
      return ref.id;
    },
    async profileEditRequests() {
      if (s.mode !== "firebase" || !fb || !s.user || !s.isAdmin)
        throw new Error("Only Firebase admins can review profile change requests.");
      const [requests, limits] = await Promise.all([
        fb.F.getDocs(fb.F.collection(fb.db, "profileEditRequests")),
        fb.F.getDocs(fb.F.collection(fb.db, "profileEditLimits")),
      ]);
      const monthByUid = new Map(
        limits.docs.map((doc) => [doc.id, doc.data().lastApprovedMonth]),
      );
      return requests.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
          lastApprovedMonth: monthByUid.get(doc.data().authorUid) || "",
        }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    },
    async reviewProfileEditRequest(requestId, status, reviewNote = "") {
      if (s.mode !== "firebase" || !fb || !s.user || !s.isAdmin)
        throw new Error("Only Firebase admins can review profile change requests.");
      if (!["approved", "rejected"].includes(status))
        throw new Error("Choose approve or reject.");
      const note = String(reviewNote || "").trim().slice(0, 500);
      const requestRef = fb.F.doc(fb.db, "profileEditRequests", requestId);
      const reviewerUid = s.user.uid;
      await fb.F.runTransaction(fb.db, async (transaction) => {
        const requestSnap = await transaction.get(requestRef);
        if (!requestSnap.exists()) throw new Error("This request is no longer available.");
        const request = requestSnap.data();
        if (request.status !== "pending")
          throw new Error("This request has already been reviewed.");
        if (status === "approved") {
          const month = profileEditMonth();
          const memberRef = fb.F.doc(fb.db, "members", request.authorUid);
          const limitRef = fb.F.doc(fb.db, "profileEditLimits", request.authorUid);
          const [memberSnap, limitSnap] = await Promise.all([
            transaction.get(memberRef),
            transaction.get(limitRef),
          ]);
          if (limitSnap.data()?.lastApprovedMonth === month)
            throw new Error("This member already had a profile change approved this month.");
          if (!memberSnap.exists()) throw new Error("The member profile no longer exists.");
          const member = normalize(memberSnap.data());
          const profile = { ...member.profile, ...request.requestedFields };
          transaction.update(memberRef, {
            profile,
            updatedAt: fb.F.serverTimestamp(),
          });
          transaction.set(limitRef, {
            lastApprovedMonth: month,
            lastApprovedAt: fb.F.serverTimestamp(),
            requestId,
          });
          transaction.set(fb.F.doc(fb.db, "leaderboard", request.authorUid), {
            ...s.summarize({ ...member, profile }),
            updatedAt: fb.F.serverTimestamp(),
          });
          transaction.update(requestRef, {
            status,
            reviewNote: note,
            reviewedAt: fb.F.serverTimestamp(),
            reviewedBy: reviewerUid,
            approvedMonth: month,
          });
          return;
        }
        transaction.update(requestRef, {
          status,
          reviewNote: note,
          reviewedAt: fb.F.serverTimestamp(),
          reviewedBy: reviewerUid,
        });
      });
    },
    async signOut() {
      if (s.mode === "firebase") {
        if (!fb) throw new Error("Firebase authentication is not initialized.");
        await fb.A.signOut(fb.auth);
        return;
      }
      s.localSignedOut = true;
      lsSet(LS_LOCAL_SIGNED_OUT, true);
      emit();
    },
    continueLocal() {
      if (s.mode !== "local") return;
      s.localSignedOut = false;
      try {
        localStorage.removeItem(LS_LOCAL_SIGNED_OUT);
      } catch {}
      emit();
    },
    async deleteMyData() {
      if (s.mode === "local") {
        resetLocalData();
        return;
      }
      if (!fb || !s.user)
        throw new Error("Sign in before deleting your InfraTrack data.");

      deletingMyData = true;
      clearTimeout(saveTimer);
      saveTimer = null;
      try {
        await Promise.allSettled([...remoteWrites]);
        const batch = fb.F.writeBatch(fb.db);
        batch.delete(fb.F.doc(fb.db, "members", s.user.uid));
        batch.delete(fb.F.doc(fb.db, "leaderboard", s.user.uid));
        batch.delete(fb.F.doc(fb.db, "chatUsers", s.user.uid));
        await batch.commit();
        s.state = blank();
        s.reviews = {};
        emit();
      } finally {
        deletingMyData = false;
      }
    },

    update(mutator) {
      mutator(s.state.progress, s.state);
      const t = today();
      s.state.progress.activity[t] = (s.state.progress.activity[t] || 0) + 1;
      persist();
      emit();
    },
    saveProfile(profile) {
      s.state.profile = {
        ...(s.state.profile || {}),
        ...profile,
        updatedAt: new Date().toISOString(),
      };
      if (!s.state.profile.registeredAt)
        s.state.profile.registeredAt = new Date().toISOString();
      if (!s.state.progress.career && profile.goal)
        s.state.progress.career = profile.goal;
      persist();
      queueChatIdentitySync();
      emit();
    },

    async chatUsers() {
      if (s.mode === "local") {
        const identity = chatIdentity(s.state.profile);
        return identity ? [{ uid: "local", ...identity }] : [];
      }
      if (!fb || !s.user)
        throw new Error("Sign in to discover chat users.");
      const snap = await fb.F.getDocs(fb.F.collection(fb.db, "chatUsers"));
      return snap.docs.map((doc) => ({
        uid: doc.id,
        displayName: doc.data().displayName,
        lastInitial: doc.data().lastInitial,
      }));
    },
    async leaderboardDiscussions() {
      requireDiscussionUser();
      const { db, F } = fb;
      const snap = await F.getDocs(
        F.query(
          F.collection(db, "leaderboardDiscussions"),
          F.orderBy("createdAt", "desc"),
          F.limit(100),
        ),
      );
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    },
    async discussionReplies(discussionId) {
      requireDiscussionUser();
      if (typeof discussionId !== "string" || !discussionId)
        throw new Error("A discussion ID is required to load replies.");
      const { db, F } = fb;
      const snap = await F.getDocs(
        F.query(
          F.collection(
            db,
            "leaderboardDiscussions",
            discussionId,
            "replies",
          ),
          F.orderBy("createdAt", "asc"),
          F.limit(100),
        ),
      );
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    },
    async createDiscussion(text, mentions = []) {
      requireDiscussionUser();
      const { db, F } = fb;
      const postRef = F.doc(F.collection(db, "leaderboardDiscussions"));
      return createDiscussionPost(
        postRef,
        text,
        mentions,
        { type: "discussion", discussionId: postRef.id },
      );
    },
    async createDiscussionReply(discussionId, text, mentions = []) {
      requireDiscussionUser();
      if (typeof discussionId !== "string" || !discussionId)
        throw new Error("A discussion ID is required to post a reply.");
      const { db, F } = fb;
      const parent = await F.getDoc(
        F.doc(db, "leaderboardDiscussions", discussionId),
      );
      if (!parent.exists()) throw new Error("That discussion is no longer available.");
      const replies = F.collection(
        db,
        "leaderboardDiscussions",
        discussionId,
        "replies",
      );
      const replyRef = F.doc(replies);
      return createDiscussionPost(
        replyRef,
        text,
        mentions,
        { type: "reply", discussionId, replyId: replyRef.id },
      );
    },
    subscribeNotifications(onChange, onError) {
      if (s.mode !== "firebase" || !fb || !s.user)
        throw new Error("Notifications require a signed-in Firebase account.");
      const uid = s.user.uid;
      const items = fb.F.collection(fb.db, "notifications", uid, "items");
      const recentQuery = fb.F.query(
        items,
        fb.F.orderBy("createdAt", "desc"),
        fb.F.limit(50),
      );
      const unreadQuery = fb.F.query(
        items,
        fb.F.where("read", "==", false),
      );
      let recentItems = [];
      let unreadCount = 0;
      let recentLoaded = false;
      let unreadLoaded = false;
      let stopped = false;
      let stopRecent;
      let stopUnread;
      const publish = () => {
        if (stopped) return;
        onChange({
          items: recentItems,
          unreadCount,
          loading: !recentLoaded || !unreadLoaded,
        });
      };
      const stop = () => {
        stopped = true;
        stopRecent?.();
        stopUnread?.();
      };
      const fail = (error) => {
        if (stopped) return;
        stop();
        onError(error);
      };
      stopRecent = fb.F.onSnapshot(
        recentQuery,
        (snap) => {
          if (s.user?.uid !== uid) return;
          recentItems = snap.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          recentLoaded = true;
          publish();
        },
        fail,
      );
      stopUnread = fb.F.onSnapshot(
        unreadQuery,
        (snap) => {
          if (s.user?.uid !== uid) return;
          unreadCount = snap.size;
          unreadLoaded = true;
          publish();
        },
        fail,
      );
      return stop;
    },
    async markNotificationRead(notificationId) {
      if (s.mode !== "firebase" || !fb || !s.user)
        throw new Error("Sign in to open notifications.");
      if (
        typeof notificationId !== "string" ||
        !notificationId ||
        notificationId.includes("/")
      ) {
        throw new Error("A valid notification ID is required.");
      }
      const uid = s.user.uid;
      const ref = fb.F.doc(fb.db, "notifications", uid, "items", notificationId);
      const snap = await fb.F.getDoc(ref);
      if (s.user?.uid !== uid)
        throw new Error("Your account changed. Sign in again.");
      if (!snap.exists())
        throw new Error("That notification is no longer available.");
      if (snap.data().read) return false;
      await fb.F.updateDoc(ref, {
        read: true,
        readAt: fb.F.serverTimestamp(),
      });
      return true;
    },
    async backfillChatUsers(members) {
      if (s.mode !== "firebase" || !fb || !s.user)
        throw new Error("Chat identity backfill requires Firebase mode.");
      if (!s.isAdmin)
        throw new Error("Only signed-in admins can backfill chat identities.");

      const existing = await fb.F.getDocs(
        fb.F.collection(fb.db, "chatUsers"),
      );
      const existingByUid = new Map(
        existing.docs.map((doc) => [doc.id, doc.data()]),
      );
      const missing = members.flatMap((member) => {
        if (!member.uid || !member.profile) return [];
        const identity = chatIdentity(member.profile);
        if (!identity) return [];
        const current = existingByUid.get(member.uid);
        if (
          current?.displayName === identity.displayName &&
          current?.lastInitial === identity.lastInitial &&
          typeof current?.updatedAt?.toDate === "function" &&
          Object.keys(current).length === 3 &&
          Object.keys(current).every((key) =>
            ["displayName", "lastInitial", "updatedAt"].includes(key),
          )
        ) {
          return [];
        }
        return [{ uid: member.uid, identity }];
      });

      for (let start = 0; start < missing.length; start += 450) {
        const batch = fb.F.writeBatch(fb.db);
        for (const { uid, identity } of missing.slice(start, start + 450)) {
          batch.set(fb.F.doc(fb.db, "chatUsers", uid), {
            ...identity,
            updatedAt: fb.F.serverTimestamp(),
          });
        }
        await batch.commit();
      }
      return missing.length;
    },

    async leaderboard() {
      if (s.mode === "local") {
        const summary = normalizeLeaderboardSummary(s.summarize(s.state));
        return [{ ...summary, uid: "me", me: true }];
      }
      const { db, F } = fb;
      const snap = await F.getDocs(
        F.query(
          F.collection(db, "leaderboard"),
          F.orderBy("xp", "desc"),
          F.limit(100),
        ),
      );
      return snap.docs.map((d) => {
        const summary = normalizeLeaderboardSummary(d.data());
        return {
          ...summary,
          uid: d.id,
          me: d.id === s.user?.uid,
        };
      });
    },
    async syncLeaderboard(members) {
      if (s.mode === "local") return 0;
      if (!fb || !s.isAdmin)
        throw new Error("Only signed-in admins can sync leaderboard summaries.");

      const eligible = members.filter((member) => member.profile);
      const batchSize = 450;
      for (let start = 0; start < eligible.length; start += batchSize) {
        const batch = fb.F.writeBatch(fb.db);
        for (const member of eligible.slice(start, start + batchSize)) {
          batch.set(fb.F.doc(fb.db, "leaderboard", member.uid), {
            ...s.summarize(member),
            updatedAt: fb.F.serverTimestamp(),
          });
        }
        await batch.commit();
      }
      return eligible.length;
    },
    async allMembers() {
      if (s.mode === "local") {
        return s.state.profile
          ? [{ uid: "local", ...s.state, email: s.state.profile.email }]
          : [];
      }
      const { db, F } = fb;
      const [m, r] = await Promise.all([
        F.getDocs(F.collection(db, "members")),
        F.getDocs(F.collection(db, "reviews")),
      ]);
      const reviews = Object.fromEntries(r.docs.map((d) => [d.id, d.data()]));
      return m.docs.map((d) => ({
        uid: d.id,
        ...normalize(d.data()),
        email: d.data().email,
        updatedAt: d.data().updatedAt?.toDate?.(),
        reviews: reviews[d.id] || {},
      }));
    },
    async review(uid, moduleId, status, feedback) {
      if (s.mode === "local") throw new Error("Reviews need Firebase mode.");
      const { db, F } = fb;
      await F.setDoc(
        F.doc(db, "reviews", uid),
        {
          [moduleId]: {
            status,
            feedback,
            by: s.user.email || "",
            at: new Date().toISOString(),
          },
        },
        { merge: true },
      );
    },

    // ----- Learners of the Week -----
    async spotlights() {
      const list =
        s.mode === "local"
          ? Object.values(lsGet(LS_SPOT, {}))
          : (await fb.F.getDocs(fb.F.collection(fb.db, "spotlights"))).docs.map(
              (d) => d.data(),
            );
      return list.sort((a, b) => b.week - a.week);
    },
    async publishSpotlight(spot) {
      if (s.mode === "local") {
        const all = lsGet(LS_SPOT, {});
        all[spot.id] = spot;
        lsSet(LS_SPOT, all);
        return;
      }
      await fb.F.setDoc(fb.F.doc(fb.db, "spotlights", spot.id), spot);
    },
    async removeSpotlight(id) {
      if (s.mode === "local") {
        const all = lsGet(LS_SPOT, {});
        delete all[id];
        lsSet(LS_SPOT, all);
        return;
      }
      await fb.F.deleteDoc(fb.F.doc(fb.db, "spotlights", id));
    },

    // ----- Certificates -----
    async certificates(uid) {
      if (s.mode === "local")
        return Object.values(lsGet(LS_CERT, {})).filter(
          (c) => !uid || c.uid === uid,
        );
      const { db, F } = fb,
        col = F.collection(db, "certificates");
      const snap = await F.getDocs(
        uid ? F.query(col, F.where("uid", "==", uid)) : col,
      );
      return snap.docs.map((d) => d.data());
    },
    async certificate(id) {
      if (s.mode === "local") return lsGet(LS_CERT, {})[id] || null;
      const snap = await fb.F.getDoc(fb.F.doc(fb.db, "certificates", id));
      return snap.exists() ? snap.data() : null;
    },
    async issueCertificate(cert) {
      if (s.mode === "local") {
        const all = lsGet(LS_CERT, {});
        all[cert.id] = cert;
        lsSet(LS_CERT, all);
        return;
      }
      await fb.F.setDoc(fb.F.doc(fb.db, "certificates", cert.id), cert);
    },
    async revokeCertificate(id) {
      if (s.mode === "local") {
        const all = lsGet(LS_CERT, {});
        delete all[id];
        lsSet(LS_CERT, all);
        return;
      }
      await fb.F.deleteDoc(fb.F.doc(fb.db, "certificates", id));
    },

    // ----- 2026 Lead Awards -----
    async leadAwards() {
      if (s.mode === "local") return Object.values(lsGet(LS_LEAD_AWARDS, {}));
      const snap = await fb.F.getDocs(fb.F.collection(fb.db, "leadAwards"));
      return snap.docs.map((d) => d.data());
    },
    async leadAward(id) {
      if (s.mode === "local") return lsGet(LS_LEAD_AWARDS, {})[id] || null;
      const snap = await fb.F.getDoc(fb.F.doc(fb.db, "leadAwards", id));
      return snap.exists() ? snap.data() : null;
    },
    async issueLeadAward(award) {
      if (s.mode === "local") {
        const all = lsGet(LS_LEAD_AWARDS, {});
        all[award.id] = award;
        lsSet(LS_LEAD_AWARDS, all);
        return;
      }
      await fb.F.setDoc(fb.F.doc(fb.db, "leadAwards", award.id), award);
    },
    async revokeLeadAward(id) {
      if (s.mode === "local") {
        const all = lsGet(LS_LEAD_AWARDS, {});
        if (all[id]) all[id] = { ...all[id], revoked: true };
        lsSet(LS_LEAD_AWARDS, all);
        return;
      }
      const ref = fb.F.doc(fb.db, "leadAwards", id);
      await fb.F.updateDoc(ref, { revoked: true });
    },

    exportJSON() {
      return JSON.stringify(s.state, null, 2);
    },
    importJSON(obj) {
      s.state = normalize(obj);
      persist();
      emit();
    },
    resetLocal() {
      resetLocalData();
    },
  };
})();
