/* =========================================================
   Leftover Food Rescue — Application Logic
   Actors: User (Donor/Receiver), System (Automation), Admin
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEY = "lfr_platform_state_v1";
  const CO2_KG_PER_MEAL = 2.5;
  const MONTHLY_MEAL_GOAL = 500;

  const ZONE_DISTANCE_MATRIX = {
    "North Campus": { "North Campus": 0.6, "Central Hub": 2.4, "East Market": 3.8, "South Tech Park": 5.5 },
    "Central Hub": { "North Campus": 2.4, "Central Hub": 0.5, "East Market": 2.1, "South Tech Park": 3.2 },
    "East Market": { "North Campus": 3.8, "Central Hub": 2.1, "East Market": 0.7, "South Tech Park": 2.9 },
    "South Tech Park": { "North Campus": 5.5, "Central Hub": 3.2, "East Market": 2.9, "South Tech Park": 0.8 }
  };

  function createInitialState() {
    const now = Date.now();
    const hour = 3600 * 1000;

    return {
      activeRole: "user",
      activeUserTab: "browse",
      simOffsetHours: 0,
      rules: {
        autoPrioritize: true,
        autoMatch: true,
        autoExpire: true
      },
      ngos: [
        { id: "ngo-1", name: "Hope Kitchen Shelter", zone: "North Campus", capacity: 60, verified: true, dietFocus: ["Vegetarian", "Vegan", "Non-Veg"] },
        { id: "ngo-2", name: "GreenPlate Community Pantry", zone: "Central Hub", capacity: 45, verified: true, dietFocus: ["Vegetarian", "Vegan"] },
        { id: "ngo-3", name: "Sunrise Youth Hostel Aid", zone: "East Market", capacity: 35, verified: true, dietFocus: ["Vegetarian", "Non-Veg"] },
        { id: "ngo-4", name: "Southside Care Network", zone: "South Tech Park", capacity: 50, verified: false, dietFocus: ["Vegetarian", "Vegan", "Non-Veg"] }
      ],
      listings: [
        {
          id: "LFR-101",
          title: "Vegetable Biryani & Raita Trays",
          donor: "North Campus Dining Hall",
          category: "Cooked Meals",
          diet: "Vegetarian",
          servings: 42,
          zone: "North Campus",
          address: "Hostel Block A Mess Counter",
          notes: "Packed in sealed stainless gastronorm trays, kept above 62°C.",
          hygieneVerified: true,
          status: "available",
          createdAt: now - 0.5 * hour,
          totalWindowHours: 3,
          expiresAt: now + 1.6 * hour,
          claimedBy: null,
          pickupCode: null,
          isUserCreated: false,
          isUserClaimed: false
        },
        {
          id: "LFR-102",
          title: "Artisan Wholewheat Loaves & Croissants",
          donor: "Artisan Oven Bakery",
          category: "Bakery & Bread",
          diet: "Vegan",
          servings: 28,
          zone: "Central Hub",
          address: "Main Street Plaza, Store 14",
          notes: "Day-end fresh surplus, individually bagged.",
          hygieneVerified: true,
          status: "available",
          createdAt: now - 1.0 * hour,
          totalWindowHours: 8,
          expiresAt: now + 5.2 * hour,
          claimedBy: null,
          pickupCode: null,
          isUserCreated: false,
          isUserClaimed: false
        },
        {
          id: "LFR-103",
          title: "Fresh Seasonal Salad & Fruit Bowls",
          donor: "TechPark Corporate Cafeteria",
          category: "Fresh Produce",
          diet: "Vegan",
          servings: 18,
          zone: "South Tech Park",
          address: "Tower 3 Cafeteria Pickup Bay",
          notes: "Chilled at 4°C in tamper-evident containers.",
          hygieneVerified: true,
          status: "available",
          createdAt: now - 0.4 * hour,
          totalWindowHours: 4,
          expiresAt: now + 2.8 * hour,
          claimedBy: null,
          pickupCode: null,
          isUserCreated: false,
          isUserClaimed: false
        },
        {
          id: "LFR-104",
          title: "Grilled Chicken & Herb Rice Boxes",
          donor: "Faculty Conference Catering",
          category: "Cooked Meals",
          diet: "Non-Veg",
          servings: 30,
          zone: "East Market",
          address: "Auditorium East Loading Dock",
          notes: "Unserved boxed meals from afternoon seminar.",
          hygieneVerified: true,
          status: "claimed",
          createdAt: now - 1.2 * hour,
          totalWindowHours: 4,
          expiresAt: now + 2.1 * hour,
          claimedBy: "Sunrise Youth Hostel Aid",
          pickupCode: "RES-482",
          isUserCreated: false,
          isUserClaimed: true
        },
        {
          id: "LFR-105",
          title: "Sealed Wholegrain Snack & Juice Packs",
          donor: "Campus Mart Superstore",
          category: "Packaged",
          diet: "Vegetarian",
          servings: 55,
          zone: "Central Hub",
          address: "Central Hub Gate 1 Receiving",
          notes: "Near best-before date, factory sealed cartons.",
          hygieneVerified: true,
          status: "rescued",
          createdAt: now - 8 * hour,
          totalWindowHours: 24,
          expiresAt: now + 14 * hour,
          claimedBy: "GreenPlate Community Pantry",
          pickupCode: "RES-119",
          isUserCreated: true,
          isUserClaimed: false
        },
        {
          id: "LFR-106",
          title: "Leftover Event Sandwiches (Unverified Temp)",
          donor: "Pop-Up Food Stall #9",
          category: "Cooked Meals",
          diet: "Vegetarian",
          servings: 16,
          zone: "East Market",
          address: "East Market Stall 9",
          notes: "Awaiting temperature check confirmation.",
          hygieneVerified: false,
          status: "flagged",
          createdAt: now - 2 * hour,
          totalWindowHours: 3,
          expiresAt: now + 1.2 * hour,
          claimedBy: null,
          pickupCode: null,
          isUserCreated: false,
          isUserClaimed: false
        },
        {
          id: "LFR-107",
          title: "Evening Buffet Dal, Roti & Sabzi",
          donor: "Emerald Banquet Hall",
          category: "Cooked Meals",
          diet: "Vegetarian",
          servings: 145,
          zone: "North Campus",
          address: "Banquet Rear Kitchen",
          notes: "Successfully distributed to 2 local shelters.",
          hygieneVerified: true,
          status: "rescued",
          createdAt: now - 16 * hour,
          totalWindowHours: 4,
          expiresAt: now - 12 * hour,
          claimedBy: "Hope Kitchen Shelter",
          pickupCode: "RES-904",
          isUserCreated: false,
          isUserClaimed: false
        }
      ],
      logs: [
        { time: formatClock(now - 300000), level: "info", text: "[SYSTEM] Smart Rescue Engine initialized. Monitoring 4 zones & 4 NGO partners." },
        { time: formatClock(now - 180000), level: "warn", text: "[SYSTEM] Urgency alert: LFR-101 (42 meals) has < 2h remaining shelf life." },
        { time: formatClock(now - 90000), level: "info", text: "[SYSTEM] Auto-flagged LFR-106 for Admin review (missing hygiene temperature verification)." }
      ]
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.listings) || !Array.isArray(parsed.ngos)) {
        return createInitialState();
      }
      return parsed;
    } catch {
      return createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  // ==================== Helpers ====================
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatClock(ts = Date.now()) {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function getSimulatedNow() {
    return Date.now() + state.simOffsetHours * 3600 * 1000;
  }

  function getRemainingHours(listing) {
    const diffMs = listing.expiresAt - getSimulatedNow();
    return Math.max(0, diffMs / (3600 * 1000));
  }

  function formatRemaining(hours) {
    if (hours <= 0) return "Expired";
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    if (h === 0) return `${m}m left`;
    if (m === 0) return `${h}h left`;
    return `${h}h ${m}m left`;
  }

  function getUrgencyMeta(listing) {
    if (listing.status === "expired") return { label: "Expired", tier: "expired", pill: "pill-gray" };
    const rem = getRemainingHours(listing);
    if (rem <= 0) return { label: "Expired", tier: "expired", pill: "pill-gray" };
    if (rem < 2) return { label: "Critical (<2h)", tier: "critical", pill: "pill-red" };
    if (rem < 6) return { label: "Urgent (<6h)", tier: "urgent", pill: "pill-amber" };
    return { label: "Fresh", tier: "fresh", pill: "pill-green" };
  }

  function addSystemLog(text, level = "info") {
    state.logs.unshift({
      time: formatClock(),
      level,
      text
    });
    if (state.logs.length > 60) {
      state.logs.length = 60;
    }
  }

  function showToast(message, tone = "success") {
    const stack = document.getElementById("toastStack");
    if (!stack) return;
    const toast = document.createElement("div");
    toast.className = `toast ${tone === "warn" ? "warn" : tone === "danger" ? "danger" : ""}`;
    toast.textContent = message;
    stack.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function generatePickupCode() {
    const num = Math.floor(100 + Math.random() * 900);
    return `RES-${num}`;
  }

  // ==================== System Intelligence Engine ====================
  function computeBestNgoMatch(listing) {
    const verifiedNgos = state.ngos.filter((n) => n.verified);
    if (verifiedNgos.length === 0) return null;

    const remHours = getRemainingHours(listing);
    const urgencyNorm = remHours < 2 ? 1 : remHours < 6 ? 0.72 : 0.4;

    let best = null;
    for (const ngo of verifiedNgos) {
      if (!ngo.dietFocus.includes(listing.diet)) continue;
      const distKm = ZONE_DISTANCE_MATRIX[listing.zone]?.[ngo.zone] ?? 4.0;
      const proximityNorm = Math.max(0.1, 1 - distKm / 7);
      const capacityNorm = ngo.capacity >= listing.servings
        ? 1
        : Math.max(0.2, ngo.capacity / listing.servings);

      const score = Math.round((proximityNorm * 0.45 + urgencyNorm * 0.35 + capacityNorm * 0.2) * 100);
      if (!best || score > best.score) {
        best = { ngo, score, distKm };
      }
    }
    return best;
  }

  function runSystemSweep(source = "periodic") {
    let changed = false;

    for (const item of state.listings) {
      const rem = getRemainingHours(item);

      // Rule 1: Auto-expire unsafe food
      if (state.rules.autoExpire && (item.status === "available" || item.status === "flagged") && rem <= 0) {
        item.status = "expired";
        addSystemLog(`[SYSTEM] Auto-expired ${item.id} ("${item.title}") — pickup window elapsed.`, "danger");
        changed = true;
      }

      // Rule 2: Flag missing hygiene verification
      if (item.status === "available" && !item.hygieneVerified) {
        item.status = "flagged";
        addSystemLog(`[SYSTEM] Flagged ${item.id} for Admin review — hygiene check incomplete.`, "warn");
        changed = true;
      }
    }

    if (source === "manual") {
      let matchedCount = 0;
      const candidates = state.listings
        .filter((l) => l.status === "available")
        .sort((a, b) => getRemainingHours(a) - getRemainingHours(b));

      for (const item of candidates) {
        const match = computeBestNgoMatch(item);
        if (match && match.score >= 70) {
          item.status = "claimed";
          item.claimedBy = match.ngo.name;
          item.pickupCode = generatePickupCode();
          matchedCount++;
          addSystemLog(
            `[SYSTEM] Auto-dispatched ${item.id} (${item.servings} meals) -> ${match.ngo.name} (${match.score}% match, ${match.distKm} km). OTP: ${item.pickupCode}`,
            "info"
          );
          changed = true;
        }
      }

      if (matchedCount === 0) {
        addSystemLog("[SYSTEM] Auto-match cycle completed. No eligible high-confidence pairs above 70% threshold.", "warn");
      }
      showToast(
        matchedCount > 0
          ? `System auto-matched ${matchedCount} listing(s) to nearby NGOs.`
          : "System cycle finished — no new high-score pairs available.",
        matchedCount > 0 ? "success" : "warn"
      );
    }

    if (changed) saveState();
  }

  // ==================== Rendering: Global & Hero ====================
  function renderHeroMetrics() {
    const rescuedMeals = state.listings
      .filter((l) => l.status === "rescued")
      .reduce((sum, l) => sum + l.servings, 0);
    const activeListings = state.listings.filter((l) => l.status === "available").length;
    const totalEligible = state.listings.filter((l) => l.status !== "flagged").length || 1;
    const handledCount = state.listings.filter((l) => l.status === "claimed" || l.status === "rescued").length;
    const matchRate = Math.round((handledCount / totalEligible) * 100);
    const co2Saved = Math.round(rescuedMeals * CO2_KG_PER_MEAL);
    const goalPct = Math.min(100, Math.round((rescuedMeals / MONTHLY_MEAL_GOAL) * 100));

    document.getElementById("heroMealsRescued").textContent = rescuedMeals.toLocaleString();
    document.getElementById("heroCo2Saved").textContent = `${co2Saved.toLocaleString()} kg`;
    document.getElementById("heroActiveListings").textContent = activeListings;
    document.getElementById("heroMatchRate").textContent = `${matchRate}%`;
    document.getElementById("heroGoalPct").textContent = `${goalPct}% (${rescuedMeals}/${MONTHLY_MEAL_GOAL})`;
    document.getElementById("heroGoalBar").style.width = `${goalPct}%`;
  }

  // ==================== Rendering: Role Switcher ====================
  const ROLE_META = {
    user: {
      badge: "Active Character: User",
      title: "User Portal — Donate & Rescue Surplus Food",
      subtitle: "Post surplus meals from kitchens or events, filter live food by dietary need, and claim pickups with OTP verification."
    },
    system: {
      badge: "Active Character: System",
      title: "System Engine — Autonomous Matching & Expiry Monitor",
      subtitle: "Real-time algorithmic engine scoring urgency, matching nearby NGOs, and preventing spoiled food distribution."
    },
    admin: {
      badge: "Active Character: Admin",
      title: "Admin Console — Food Safety Moderation & Impact Analytics",
      subtitle: "Verify community shelters, moderate flagged listings, inspect environmental impact charts, and export CSV reports."
    }
  };

  function setActiveRole(role, userTab = null) {
    if (!ROLE_META[role]) return;
    state.activeRole = role;
    if (userTab) state.activeUserTab = userTab;
    saveState();

    document.querySelectorAll(".role-btn, .chip-btn").forEach((btn) => {
      const isMatch = btn.dataset.role === role;
      btn.classList.toggle("active", isMatch);
      if (btn.hasAttribute("aria-selected")) {
        btn.setAttribute("aria-selected", String(isMatch));
      }
    });

    const meta = ROLE_META[role];
    document.getElementById("activeRoleBadge").textContent = meta.badge;
    document.getElementById("activeRoleTitle").textContent = meta.title;
    document.getElementById("activeRoleSubtitle").textContent = meta.subtitle;

    ["user", "system", "admin"].forEach((r) => {
      const panel = document.getElementById(`panel-${r}`);
      if (panel) panel.hidden = r !== role;
    });

    if (role === "user") setUserSubtab(state.activeUserTab);
    renderAll();
  }

  function setUserSubtab(tab) {
    state.activeUserTab = tab;
    saveState();

    document.querySelectorAll(".subtab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.userTab === tab);
    });

    ["browse", "donate", "activity"].forEach((t) => {
      const el = document.getElementById(`user-tab-${t}`);
      if (el) el.hidden = t !== tab;
    });
  }

  // ==================== Rendering: User Portal ====================
  function renderUserPortal() {
    const available = state.listings.filter((l) => l.status === "available");
    const myActivity = state.listings.filter((l) => l.isUserCreated || l.isUserClaimed);

    document.getElementById("userAvailableCount").textContent = available.length;
    document.getElementById("userActivityCount").textContent = myActivity.length;

    const query = (document.getElementById("searchInput").value || "").trim().toLowerCase();
    const cat = document.getElementById("categoryFilter").value;
    const diet = document.getElementById("dietFilter").value;
    const sortBy = document.getElementById("sortFilter").value;

    let filtered = available.filter((item) => {
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.donor.toLowerCase().includes(query) ||
        item.zone.toLowerCase().includes(query);
      const matchesCat = cat === "all" || item.category === cat;
      const matchesDiet = diet === "all" || item.diet === diet;
      return matchesQuery && matchesCat && matchesDiet;
    });

    filtered.sort((a, b) => {
      if (sortBy === "urgency") {
        if (state.rules.autoPrioritize) {
          return getRemainingHours(a) - getRemainingHours(b);
        }
        return b.createdAt - a.createdAt;
      }
      if (sortBy === "servings") return b.servings - a.servings;
      return b.createdAt - a.createdAt;
    });

    const grid = document.getElementById("userListingsGrid");
    const empty = document.getElementById("userEmptyState");

    if (filtered.length === 0) {
      grid.innerHTML = "";
      empty.hidden = false;
    } else {
      empty.hidden = true;
      grid.innerHTML = filtered.map((item) => {
        const urgency = getUrgencyMeta(item);
        const rem = getRemainingHours(item);
        const pct = Math.min(100, Math.max(8, Math.round((rem / (item.totalWindowHours || 6)) * 100)));
        const match = computeBestNgoMatch(item);

        return `
          <article class="food-card">
            <div class="food-card-top">
              <div>
                <h3 class="food-card-title">${escapeHtml(item.title)}</h3>
                <div class="food-card-donor">By ${escapeHtml(item.donor)}</div>
              </div>
              <span class="pill ${urgency.pill}">${urgency.label}</span>
            </div>

            <div class="food-tags">
              <span class="pill pill-gray">${escapeHtml(item.category)}</span>
              <span class="pill pill-blue">${escapeHtml(item.diet)}</span>
              ${item.hygieneVerified ? '<span class="pill pill-green">Hygiene Verified</span>' : ""}
            </div>

            <div class="food-meta">
              <div><span>Portions</span><strong>${item.servings} meals</strong></div>
              <div><span>Pickup Zone</span><strong>${escapeHtml(item.zone)}</strong></div>
            </div>

            <div class="freshness-bar-wrap">
              <div class="freshness-labels">
                <span>Freshness Window</span>
                <strong>${formatRemaining(rem)}</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%"></div>
              </div>
            </div>

            ${match && state.rules.autoMatch ? `<p class="food-notes">System suggestion: <strong>${escapeHtml(match.ngo.name)}</strong> (${match.score}% fit)</p>` : ""}

            <div class="food-card-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="details" data-id="${item.id}">Details</button>
              <button type="button" class="btn btn-primary btn-sm" data-action="claim" data-id="${item.id}">Claim Pickup</button>
            </div>
          </article>
        `;
      }).join("");
    }

    renderUserActivity();
  }

  function renderUserActivity() {
    const claimedByUser = state.listings.filter((l) => l.isUserClaimed);
    const donatedByUser = state.listings.filter((l) => l.isUserCreated);

    const rescuedMeals = state.listings
      .filter((l) => (l.isUserCreated || l.isUserClaimed) && l.status === "rescued")
      .reduce((acc, l) => acc + l.servings, 0);

    document.getElementById("userPersonalImpact").innerHTML = `
      <div class="mini-kpi"><span>Your Donations Posted</span><strong>${donatedByUser.length}</strong></div>
      <div class="mini-kpi"><span>Your Active / Past Claims</span><strong>${claimedByUser.length}</strong></div>
      <div class="mini-kpi"><span>Your Rescued Impact</span><strong>${rescuedMeals} meals (${(rescuedMeals * CO2_KG_PER_MEAL).toFixed(1)} kg CO₂)</strong></div>
    `;

    const claimedEl = document.getElementById("claimedList");
    claimedEl.innerHTML = claimedByUser.length
      ? claimedByUser.map((item) => `
          <div class="compact-item">
            <div>
              <h4>${escapeHtml(item.title)} (${item.servings} meals)</h4>
              <p>${escapeHtml(item.zone)} • Receiver: ${escapeHtml(item.claimedBy || "Community Volunteer")} • OTP: <span class="otp-code">${escapeHtml(item.pickupCode || "N/A")}</span></p>
            </div>
            <div>
              ${item.status === "claimed"
                ? `<button type="button" class="btn btn-primary btn-sm" data-action="complete-pickup" data-id="${item.id}">Confirm Picked Up</button>`
                : `<span class="pill pill-green">${escapeHtml(item.status.toUpperCase())}</span>`}
            </div>
          </div>
        `).join("")
      : `<p class="empty-state">No claimed pickups yet. Claim a listing from "Browse &amp; Claim Food".</p>`;

    const donatedEl = document.getElementById("donatedList");
    donatedEl.innerHTML = donatedByUser.length
      ? donatedByUser.map((item) => `
          <div class="compact-item">
            <div>
              <h4>${escapeHtml(item.title)} (${item.servings} meals)</h4>
              <p>${escapeHtml(item.address)} • ${formatRemaining(getRemainingHours(item))}</p>
            </div>
            <span class="pill ${statusPillClass(item.status)}">${escapeHtml(item.status.toUpperCase())}</span>
          </div>
        `).join("")
      : `<p class="empty-state">You haven't posted a donation yet. Use "+ Donate Surplus Food" to create one.</p>`;
  }

  function statusPillClass(status) {
    switch (status) {
      case "available": return "pill-green";
      case "claimed": return "pill-blue";
      case "rescued": return "pill-green";
      case "flagged": return "pill-amber";
      case "expired": return "pill-red";
      default: return "pill-gray";
    }
  }

  // ==================== Rendering: System Panel ====================
  function renderSystemPanel() {
    document.getElementById("ruleAutoPrioritize").checked = state.rules.autoPrioritize;
    document.getElementById("ruleAutoMatch").checked = state.rules.autoMatch;
    document.getElementById("ruleAutoExpire").checked = state.rules.autoExpire;
    document.getElementById("simClockBadge").textContent = `Sim Clock: +${state.simOffsetHours}h`;

    const active = state.listings.filter((l) => l.status === "available");
    const critical = active.filter((l) => getRemainingHours(l) < 2).length;
    const urgent = active.filter((l) => {
      const r = getRemainingHours(l);
      return r >= 2 && r < 6;
    }).length;
    const matched = state.listings.filter((l) => l.status === "claimed" || l.status === "rescued").length;
    const expired = state.listings.filter((l) => l.status === "expired").length;

    document.getElementById("sysCriticalCount").textContent = critical;
    document.getElementById("sysUrgentCount").textContent = urgent;
    document.getElementById("sysMatchedCount").textContent = matched;
    document.getElementById("sysExpiredCount").textContent = expired;

    const queueEl = document.getElementById("systemMatchQueue");
    if (active.length === 0) {
      queueEl.innerHTML = `<p class="empty-state">All active listings are currently matched or resolved.</p>`;
    } else {
      queueEl.innerHTML = active.map((item) => {
        const match = computeBestNgoMatch(item);
        const urgency = getUrgencyMeta(item);
        return `
          <div class="match-item">
            <div class="match-item-info">
              <strong>${escapeHtml(item.id)}: ${escapeHtml(item.title)} (${item.servings} meals)</strong>
              <small>
                Urgency: ${urgency.label} •
                ${match ? `Best NGO: <strong>${escapeHtml(match.ngo.name)}</strong> (${match.score}% score, ${match.distKm} km)` : "No verified NGO match"}
              </small>
            </div>
            ${match
              ? `<button type="button" class="btn btn-primary btn-sm" data-action="dispatch-match" data-id="${item.id}">Auto-Dispatch</button>`
              : `<span class="pill pill-gray">Needs Verification</span>`}
          </div>
        `;
      }).join("");
    }

    const logEl = document.getElementById("systemEventLog");
    logEl.innerHTML = state.logs.map((entry) => `
      <div class="log-entry ${escapeHtml(entry.level)}">
        <span class="log-time">[${escapeHtml(entry.time)}]</span>
        <span>${escapeHtml(entry.text)}</span>
      </div>
    `).join("");
  }

  // ==================== Rendering: Admin Panel ====================
  function renderAdminPanel() {
    const totalMealsRescued = state.listings
      .filter((l) => l.status === "rescued")
      .reduce((sum, l) => sum + l.servings, 0);
    const activeSurplusMeals = state.listings
      .filter((l) => l.status === "available" || l.status === "claimed")
      .reduce((sum, l) => sum + l.servings, 0);
    const flaggedCount = state.listings.filter((l) => l.status === "flagged").length;
    const verifiedNgos = state.ngos.filter((n) => n.verified).length;

    document.getElementById("adminKpiGrid").innerHTML = `
      <div class="mini-kpi"><span>Meals Rescued</span><strong>${totalMealsRescued}</strong></div>
      <div class="mini-kpi"><span>In-Flight Surplus</span><strong>${activeSurplusMeals} meals</strong></div>
      <div class="mini-kpi"><span>Verified NGOs</span><strong>${verifiedNgos} / ${state.ngos.length}</strong></div>
      <div class="mini-kpi"><span>Flagged for Review</span><strong class="${flaggedCount ? "text-danger" : ""}">${flaggedCount}</strong></div>
    `;

    // Category chart
    const categories = ["Cooked Meals", "Bakery & Bread", "Fresh Produce", "Packaged"];
    const catTotals = categories.map((cat) => ({
      label: cat,
      meals: state.listings
        .filter((l) => l.category === cat && l.status !== "expired")
        .reduce((s, l) => s + l.servings, 0)
    }));
    const maxCat = Math.max(1, ...catTotals.map((c) => c.meals));
    document.getElementById("adminCategoryChart").innerHTML = catTotals.map((c) => `
      <div class="bar-row">
        <div class="bar-row-head">
          <span>${escapeHtml(c.label)}</span>
          <span>${c.meals} meals</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${Math.round((c.meals / maxCat) * 100)}%"></div>
        </div>
      </div>
    `).join("");

    // Pipeline status chart
    const statuses = [
      { key: "rescued", label: "Rescued", color: "" },
      { key: "claimed", label: "Claimed (In Transit)", color: "blue" },
      { key: "available", label: "Available", color: "amber" },
      { key: "flagged", label: "Flagged", color: "amber" },
      { key: "expired", label: "Expired", color: "red" }
    ];
    const totalListings = Math.max(1, state.listings.length);
    document.getElementById("adminPipelineChart").innerHTML = statuses.map((st) => {
      const count = state.listings.filter((l) => l.status === st.key).length;
      const pct = Math.round((count / totalListings) * 100);
      return `
        <div class="bar-row">
          <div class="bar-row-head">
            <span>${st.label}</span>
            <span>${count} (${pct}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${st.color}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join("");

    // Moderation table
    const filterStatus = document.getElementById("adminStatusFilter").value;
    const rows = state.listings.filter((l) => filterStatus === "all" || l.status === filterStatus);

    const tbody = document.getElementById("adminModerationBody");
    tbody.innerHTML = rows.length
      ? rows.map((item) => `
          <tr>
            <td>
              <strong>${escapeHtml(item.title)}</strong><br />
              <small>${escapeHtml(item.id)} • ${escapeHtml(item.donor)}</small>
            </td>
            <td>
              ${escapeHtml(item.zone)}<br />
              <small>${item.servings} meals (${escapeHtml(item.diet)})</small>
            </td>
            <td>
              ${item.hygieneVerified ? '<span class="pill pill-green">Verified</span>' : '<span class="pill pill-amber">Unverified</span>'}<br />
              <small>${formatRemaining(getRemainingHours(item))}</small>
            </td>
            <td><span class="pill ${statusPillClass(item.status)}">${escapeHtml(item.status.toUpperCase())}</span></td>
            <td>
              <div class="action-btn-group">
                ${item.status === "flagged" ? `<button type="button" class="btn btn-primary btn-sm" data-action="admin-approve" data-id="${item.id}">Approve</button>` : ""}
                ${item.status === "available" ? `<button type="button" class="btn btn-secondary btn-sm" data-action="admin-flag" data-id="${item.id}">Flag</button>` : ""}
                <button type="button" class="btn btn-danger btn-sm" data-action="admin-remove" data-id="${item.id}">Remove</button>
              </div>
            </td>
          </tr>
        `).join("")
      : `<tr><td colspan="5">No listings match this filter.</td></tr>`;

    // NGO Verification List
    document.getElementById("adminNgoList").innerHTML = state.ngos.map((ngo) => `
      <div class="ngo-item">
        <div>
          <strong>${escapeHtml(ngo.name)}</strong>
          <small>${escapeHtml(ngo.zone)} • Capacity: ${ngo.capacity} meals</small>
        </div>
        <button type="button" class="btn btn-sm ${ngo.verified ? "btn-secondary" : "btn-primary"}" data-action="toggle-ngo" data-id="${ngo.id}">
          ${ngo.verified ? "Verified ✓" : "Approve NGO"}
        </button>
      </div>
    `).join("");
  }

  function renderAll() {
    renderHeroMetrics();
    renderUserPortal();
    renderSystemPanel();
    renderAdminPanel();
  }

  // ==================== Modal Helpers ====================
  function openModal(title, bodyHtml, footerHtml) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = bodyHtml;
    document.getElementById("modalFooter").innerHTML = footerHtml;
    document.getElementById("appModal").hidden = false;
  }

  function closeModal() {
    document.getElementById("appModal").hidden = true;
  }

  // ==================== Actions & Event Handlers ====================
  function handleClaimListing(id) {
    const item = state.listings.find((l) => l.id === id);
    if (!item || item.status !== "available") return;

    const verifiedNgos = state.ngos.filter((n) => n.verified);
    const options = verifiedNgos
      .map((n) => `<option value="${escapeHtml(n.name)}">${escapeHtml(n.name)} (${escapeHtml(n.zone)})</option>`)
      .join("");

    openModal(
      `Claim Surplus Food — ${item.title}`,
      `
        <p><strong>Donor:</strong> ${escapeHtml(item.donor)}</p>
        <p><strong>Pickup Address:</strong> ${escapeHtml(item.address)} (${escapeHtml(item.zone)})</p>
        <p><strong>Quantity:</strong> ${item.servings} meals • <strong>Window:</strong> ${formatRemaining(getRemainingHours(item))}</p>
        <div class="form-group">
          <label for="claimReceiverSelect">Receiving Organization / Volunteer</label>
          <select id="claimReceiverSelect">
            <option value="Community Volunteer Pickup">Community Volunteer Pickup</option>
            ${options}
          </select>
        </div>
      `,
      `
        <button type="button" class="btn btn-secondary" id="modalCancelAction">Cancel</button>
        <button type="button" class="btn btn-primary" id="modalConfirmClaim">Confirm Claim &amp; Generate OTP</button>
      `
    );

    document.getElementById("modalCancelAction").onclick = closeModal;
    document.getElementById("modalConfirmClaim").onclick = () => {
      const receiver = document.getElementById("claimReceiverSelect").value;
      item.status = "claimed";
      item.claimedBy = receiver;
      item.pickupCode = generatePickupCode();
      item.isUserClaimed = true;
      addSystemLog(`[USER] ${receiver} claimed ${item.id} ("${item.title}"). Handover OTP: ${item.pickupCode}`, "info");
      saveState();
      closeModal();
      renderAll();
      showToast(`Claim confirmed! Pickup OTP: ${item.pickupCode}`);
    };
  }

  function handleShowDetails(id) {
    const item = state.listings.find((l) => l.id === id);
    if (!item) return;
    const match = computeBestNgoMatch(item);

    openModal(
      item.title,
      `
        <p><strong>Listing ID:</strong> ${escapeHtml(item.id)}</p>
        <p><strong>Donor:</strong> ${escapeHtml(item.donor)}</p>
        <p><strong>Category &amp; Diet:</strong> ${escapeHtml(item.category)} • ${escapeHtml(item.diet)}</p>
        <p><strong>Location:</strong> ${escapeHtml(item.address)} (${escapeHtml(item.zone)})</p>
        <p><strong>Freshness Remaining:</strong> ${formatRemaining(getRemainingHours(item))}</p>
        <p><strong>Storage Notes:</strong> ${escapeHtml(item.notes || "No additional notes.")}</p>
        ${match ? `<p><strong>System Recommended NGO:</strong> ${escapeHtml(match.ngo.name)} (${match.score}% match score)</p>` : ""}
      `,
      `
        <button type="button" class="btn btn-secondary" id="modalCloseOnly">Close</button>
        ${item.status === "available" ? `<button type="button" class="btn btn-primary" id="modalClaimFromDetails">Claim Pickup</button>` : ""}
      `
    );

    document.getElementById("modalCloseOnly").onclick = closeModal;
    const claimBtn = document.getElementById("modalClaimFromDetails");
    if (claimBtn) {
      claimBtn.onclick = () => {
        closeModal();
        handleClaimListing(item.id);
      };
    }
  }

  function handleCompletePickup(id) {
    const item = state.listings.find((l) => l.id === id);
    if (!item || item.status !== "claimed") return;
    item.status = "rescued";
    addSystemLog(`[USER] Pickup completed for ${item.id}! ${item.servings} meals rescued (${(item.servings * CO2_KG_PER_MEAL).toFixed(1)} kg CO₂e saved).`, "info");
    saveState();
    renderAll();
    showToast(`Awesome! ${item.servings} meals officially marked as rescued.`);
  }

  function handleDonateSubmit(e) {
    e.preventDefault();
    const feedback = document.getElementById("donateFeedback");
    feedback.textContent = "";

    const title = document.getElementById("foodTitle").value.trim();
    const donor = document.getElementById("donorName").value.trim();
    const category = document.getElementById("foodCategory").value;
    const diet = document.getElementById("foodDiet").value;
    const servings = parseInt(document.getElementById("foodServings").value, 10);
    const windowHours = parseFloat(document.getElementById("expiryHours").value);
    const zone = document.getElementById("pickupZone").value;
    const address = document.getElementById("pickupAddress").value.trim();
    const notes = document.getElementById("foodNotes").value.trim();
    const hygieneOk = document.getElementById("hygieneCheck").checked;

    if (!title || !donor || !address || Number.isNaN(servings) || servings < 1) {
      feedback.textContent = "Please complete all required fields with valid values.";
      return;
    }

    if (!hygieneOk) {
      feedback.textContent = "Please confirm the food hygiene & safety checklist.";
      return;
    }

    const now = getSimulatedNow();
    const newId = `LFR-${Math.floor(200 + Math.random() * 799)}`;
    const newListing = {
      id: newId,
      title,
      donor,
      category,
      diet,
      servings,
      zone,
      address,
      notes: notes || "Freshly packed surplus ready for immediate pickup.",
      hygieneVerified: true,
      status: "available",
      createdAt: now,
      totalWindowHours: windowHours,
      expiresAt: now + windowHours * 3600 * 1000,
      claimedBy: null,
      pickupCode: null,
      isUserCreated: true,
      isUserClaimed: false
    };

    state.listings.unshift(newListing);
    const match = computeBestNgoMatch(newListing);
    addSystemLog(
      `[USER] New surplus posted: ${newId} ("${title}", ${servings} meals in ${zone}).` +
      (match ? ` [SYSTEM] Top NGO match: ${match.ngo.name} (${match.score}%).` : ""),
      "info"
    );

    saveState();
    e.target.reset();
    setUserSubtab("browse");
    renderAll();
    showToast(`Surplus listing "${title}" published!`);
  }

  function handleExportCsv() {
    const headers = ["ID", "Title", "Donor", "Category", "Diet", "Servings", "Zone", "Status", "HygieneVerified", "ClaimedBy"];
    const lines = [headers.join(",")];
    for (const l of state.listings) {
      const row = [
        l.id,
        l.title,
        l.donor,
        l.category,
        l.diet,
        l.servings,
        l.zone,
        l.status,
        l.hygieneVerified,
        l.claimedBy || ""
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
      lines.push(row.join(","));
    }

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leftover-food-rescue-report.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Impact report exported as CSV.");
  }

  function handleResetDemo() {
    state = createInitialState();
    saveState();
    document.getElementById("searchInput").value = "";
    document.getElementById("categoryFilter").value = "all";
    document.getElementById("dietFilter").value = "all";
    document.getElementById("sortFilter").value = "urgency";
    document.getElementById("adminStatusFilter").value = "all";
    setActiveRole(state.activeRole, state.activeUserTab);
    showToast("Demo data reset to fresh defaults.");
  }

  // ==================== Bind Events ====================
  function bindEvents() {
    // Role switching buttons
    document.addEventListener("click", (e) => {
      const roleBtn = e.target.closest("[data-role]");
      if (roleBtn) {
        setActiveRole(roleBtn.dataset.role);
        return;
      }

      const selectRoleCard = e.target.closest("[data-select-role]");
      if (selectRoleCard) {
        setActiveRole(selectRoleCard.dataset.selectRole);
        document.getElementById("main-workspace").scrollIntoView({ behavior: "smooth" });
        return;
      }

      const jumpBtn = e.target.closest("[data-jump-role]");
      if (jumpBtn) {
        setActiveRole(jumpBtn.dataset.jumpRole, jumpBtn.dataset.jumpTab || null);
        document.getElementById("main-workspace").scrollIntoView({ behavior: "smooth" });
        return;
      }

      const subtabBtn = e.target.closest("[data-user-tab]");
      if (subtabBtn) {
        setUserSubtab(subtabBtn.dataset.userTab);
        return;
      }

      const actionBtn = e.target.closest("[data-action]");
      if (actionBtn) {
        const { action, id } = actionBtn.dataset;
        if (action === "claim") handleClaimListing(id);
        else if (action === "details") handleShowDetails(id);
        else if (action === "complete-pickup") handleCompletePickup(id);
        else if (action === "dispatch-match") {
          const item = state.listings.find((l) => l.id === id);
          const match = item ? computeBestNgoMatch(item) : null;
          if (item && match) {
            item.status = "claimed";
            item.claimedBy = match.ngo.name;
            item.pickupCode = generatePickupCode();
            addSystemLog(`[SYSTEM] Dispatched ${item.id} -> ${match.ngo.name} (${match.score}% match). OTP: ${item.pickupCode}`, "info");
            saveState();
            renderAll();
            showToast(`Dispatched to ${match.ngo.name}!`);
          }
        } else if (action === "admin-approve") {
          const item = state.listings.find((l) => l.id === id);
          if (item) {
            item.hygieneVerified = true;
            item.status = "available";
            addSystemLog(`[ADMIN] Approved and verified listing ${item.id} ("${item.title}").`, "info");
            saveState();
            renderAll();
            showToast(`Listing ${item.id} approved.`);
          }
        } else if (action === "admin-flag") {
          const item = state.listings.find((l) => l.id === id);
          if (item) {
            item.status = "flagged";
            addSystemLog(`[ADMIN] Flagged listing ${item.id} for safety audit.`, "warn");
            saveState();
            renderAll();
            showToast(`Listing ${item.id} flagged.`, "warn");
          }
        } else if (action === "admin-remove") {
          const idx = state.listings.findIndex((l) => l.id === id);
          if (idx !== -1) {
            const removed = state.listings.splice(idx, 1)[0];
            addSystemLog(`[ADMIN] Removed listing ${removed.id} ("${removed.title}").`, "danger");
            saveState();
            renderAll();
            showToast(`Listing ${removed.id} removed.`, "danger");
          }
        } else if (action === "toggle-ngo") {
          const ngo = state.ngos.find((n) => n.id === id);
          if (ngo) {
            ngo.verified = !ngo.verified;
            addSystemLog(`[ADMIN] ${ngo.name} verification set to ${ngo.verified ? "VERIFIED" : "SUSPENDED"}.`, "info");
            saveState();
            renderAll();
            showToast(`${ngo.name} ${ngo.verified ? "verified" : "suspended"}.`);
          }
        }
      }
    });

    // Keyboard activation for actor cards
    document.querySelectorAll("[data-select-role]").forEach((card) => {
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setActiveRole(card.dataset.selectRole);
          document.getElementById("main-workspace").scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    // Mobile drawer toggle
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    mobileMenuBtn.addEventListener("click", () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Filters
    ["searchInput", "categoryFilter", "dietFilter", "sortFilter"].forEach((id) => {
      document.getElementById(id).addEventListener("input", renderUserPortal);
    });
    document.getElementById("adminStatusFilter").addEventListener("change", renderAdminPanel);

    // Donate Form
    document.getElementById("donateForm").addEventListener("submit", handleDonateSubmit);

    // System Controls
    document.getElementById("ruleAutoPrioritize").addEventListener("change", (e) => {
      state.rules.autoPrioritize = e.target.checked;
      addSystemLog(`[SYSTEM] Auto-Prioritize (<2h) set to ${e.target.checked ? "ON" : "OFF"}.`, "info");
      saveState();
      renderAll();
    });
    document.getElementById("ruleAutoMatch").addEventListener("change", (e) => {
      state.rules.autoMatch = e.target.checked;
      addSystemLog(`[SYSTEM] Smart NGO Zone Matching set to ${e.target.checked ? "ON" : "OFF"}.`, "info");
      saveState();
      renderAll();
    });
    document.getElementById("ruleAutoExpire").addEventListener("change", (e) => {
      state.rules.autoExpire = e.target.checked;
      addSystemLog(`[SYSTEM] Auto-Expire Unsafe Listings set to ${e.target.checked ? "ON" : "OFF"}.`, "info");
      saveState();
      runSystemSweep();
      renderAll();
    });

    document.getElementById("btnRunMatchCycle").addEventListener("click", () => {
      runSystemSweep("manual");
      renderAll();
    });

    document.getElementById("btnAdvanceClock").addEventListener("click", () => {
      state.simOffsetHours += 1;
      addSystemLog(`[SYSTEM] Simulation clock advanced to +${state.simOffsetHours}h.`, "warn");
      runSystemSweep();
      saveState();
      renderAll();
      showToast(`Simulated +1 hour (Clock: +${state.simOffsetHours}h)`);
    });

    document.getElementById("btnSimulateBurst").addEventListener("click", () => {
      const now = getSimulatedNow();
      const burstId = `LFR-${Math.floor(300 + Math.random() * 699)}`;
      state.listings.unshift({
        id: burstId,
        title: "Conference Lunch Box Surplus",
        donor: "Engineering Seminar Hall",
        category: "Cooked Meals",
        diet: "Vegetarian",
        servings: 36,
        zone: "North Campus",
        address: "Main Auditorium Lobby",
        notes: "Simulated event surplus burst — packed fresh.",
        hygieneVerified: true,
        status: "available",
        createdAt: now,
        totalWindowHours: 2.5,
        expiresAt: now + 1.8 * 3600 * 1000,
        claimedBy: null,
        pickupCode: null,
        isUserCreated: false,
        isUserClaimed: false
      });
      addSystemLog(`[SYSTEM] Detected surplus burst ${burstId} (36 meals) at North Campus!`, "warn");
      saveState();
      renderAll();
      showToast("Simulated 36-meal event surplus added!");
    });

    document.getElementById("btnClearLogs").addEventListener("click", () => {
      state.logs = [{ time: formatClock(), level: "info", text: "[SYSTEM] Audit log cleared." }];
      saveState();
      renderSystemPanel();
    });

    // Admin Export & Reset
    document.getElementById("btnExportCsv").addEventListener("click", handleExportCsv);
    document.getElementById("btnResetDemo").addEventListener("click", handleResetDemo);
    document.getElementById("footerResetBtn").addEventListener("click", handleResetDemo);

    // Modal close
    document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
    document.getElementById("appModal").addEventListener("click", (e) => {
      if (e.target.id === "appModal") closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.getElementById("appModal").hidden) {
        closeModal();
      }
    });
  }

  // ==================== Boot ====================
  bindEvents();
  runSystemSweep();
  setActiveRole(state.activeRole, state.activeUserTab);

  // Light periodic sweep every 30s to keep countdowns & expiry rules fresh
  setInterval(() => {
    runSystemSweep();
    renderAll();
  }, 30000);
})();
