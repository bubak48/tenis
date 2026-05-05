const basePlayers = ["Žbrďoch", "Škoďák", "Chman", "Kamínek", "Šíša", "Ondra", "Cháďa", "Bard"];
const playerColors = ["#1f7a4d", "#2c6f99", "#b85c38", "#c7902d", "#7b5ea7", "#27856f", "#d46a50", "#657a46", "#8a5b3e", "#455a8a"];

const data = {
  schedule2026: [
    { id: "2026-05-05-B", date: "2026-05-05", players: ["Žbrďoch", "Škoďák", "Chman", "Cháďa"] },
    { id: "2026-05-12-C", date: "2026-05-12", players: ["Žbrďoch", "Šíša"] },
    { id: "2026-05-19-D", date: "2026-05-19", players: [] },
    { id: "2026-05-26-E", date: "2026-05-26", players: ["Žbrďoch", "Šíša"] },
    { id: "2026-06-02-F", date: "2026-06-02", players: ["Žbrďoch"] },
    { id: "2026-06-09-G", date: "2026-06-09", players: ["Žbrďoch"] }
  ],
  attendance: {
    2026: [
      ["Žbrďoch", 16, 17], ["Škoďák", 12, 13], ["Chman", 7, 13], ["Kamínek", 0, 11],
      ["Šíša", 5, 15], ["Ondra", 4, 11], ["Cháďa", 9, 13], ["Bard", 0, 11]
    ],
    2025: [
      ["Žbrďoch", 24, 28], ["Škoďák", 24, 28], ["Chman", 20, 28], ["Kamínek", 16, 28],
      ["Šíša", 16, 28], ["Ondra", 3, 28], ["Cháďa", 18, 28], ["Bard", 4, 28]
    ],
    2024: [
      ["Žbrďoch", 25, 29], ["Škoďák", 22, 29], ["Chman", 23, 29], ["Kamínek", 12, 29],
      ["Šíša", 7, 29], ["Ondra", 11, 29], ["Cháďa", 11, 29], ["Bard", 0, 29]
    ]
  },
  stats: {
    2026: {
      aces: [["Žbrďoch", 0], ["Škoďák", 3], ["Chman", 3], ["Kamínek", 0], ["Šíša", 0], ["Ondra", 0], ["Cháďa", 0], ["Bard", 0]],
      doubleFaults: [["Žbrďoch", 11], ["Škoďák", 6], ["Chman", 0], ["Kamínek", 0], ["Šíša", 6], ["Ondra", 5], ["Cháďa", 25], ["Bard", 0]],
      beers: [["Žbrďoch", 12], ["Škoďák", 12], ["Chman", 0], ["Kamínek", 1], ["Šíša", 0], ["Ondra", 5], ["Cháďa", 8], ["Bard", 0]]
    },
    2025: {
      aces: [["Žbrďoch", 12], ["Škoďák", 11], ["Chman", 2], ["Kamínek", 3], ["Šíša", 6], ["Ondra", 0], ["Cháďa", 3], ["Bard", 1]],
      doubleFaults: [["Žbrďoch", 51], ["Škoďák", 24], ["Chman", 47], ["Kamínek", 42], ["Šíša", 36], ["Ondra", 10], ["Cháďa", 125], ["Bard", 17]],
      beers: []
    },
    2024: {
      aces: [],
      doubleFaults: [],
      beers: []
    }
  }
};

const storeKey = "tenis-signups-v1";
const customPlayersKey = "tenis-custom-players-v1";
const weeklyEntriesKey = "tenis-weekly-entries-v1";
const customMatchesKey = "tenis-custom-matches-v1";
const signups = JSON.parse(localStorage.getItem(storeKey) || "{}");
const customPlayers = JSON.parse(localStorage.getItem(customPlayersKey) || "[]");
const weeklyEntries = JSON.parse(localStorage.getItem(weeklyEntriesKey) || "{}");
const customMatches = JSON.parse(localStorage.getItem(customMatchesKey) || "[]");
const historicalWeeklyEntries = window.historicalWeeklyEntries || [];
let selectedMatch = data.schedule2026[0].id;
let activeSeason = "2026";

const $ = (selector) => document.querySelector(selector);

function allPlayers() {
  return [...new Set([...basePlayers, ...customPlayers])];
}

function saveSignups() {
  localStorage.setItem(storeKey, JSON.stringify(signups));
}

function saveCustomPlayers() {
  localStorage.setItem(customPlayersKey, JSON.stringify(customPlayers));
}

function saveWeeklyEntries() {
  localStorage.setItem(weeklyEntriesKey, JSON.stringify(weeklyEntries));
}

function saveCustomMatches() {
  localStorage.setItem(customMatchesKey, JSON.stringify(customMatches));
}

function addPlayer(name) {
  const cleanName = name.trim();
  if (!cleanName) return false;
  const exists = allPlayers().some((player) => sameName(player, cleanName));
  if (!exists) {
    customPlayers.push(cleanName);
    saveCustomPlayers();
  }
  return true;
}

function sameName(a, b) {
  return a.toLocaleLowerCase("cs-CZ") === b.toLocaleLowerCase("cs-CZ");
}

function getPlayersForMatch(match) {
  const entry = visibleWeeklyEntry(match.id);
  if (entry) {
    return Object.entries(entry.players || {})
      .filter(([, values]) => values.present)
      .map(([name]) => name);
  }
  return signups[match.id] || match.players;
}

function scheduleMatches() {
  const historicalMatches = historicalWeeklyEntries.map((entry) => ({ id: entry.id, date: entry.date, players: [] }));
  const matches = new Map([...data.schedule2026, ...customMatches, ...historicalMatches].map((match) => [match.id, match]));
  Object.entries(weeklyEntries).forEach(([id, entry]) => {
    if (!matches.has(id)) {
      matches.set(id, { id, date: entry.date, players: [] });
    }
  });
  return [...matches.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function signupMatches() {
  return [...data.schedule2026, ...customMatches].sort((a, b) => a.date.localeCompare(b.date));
}

function selectedMatchData() {
  return scheduleMatches().find((item) => item.id === selectedMatch) || scheduleMatches()[0];
}

function historicalEntryFor(id) {
  return historicalWeeklyEntries.find((entry) => entry.id === id);
}

function visibleWeeklyEntry(id) {
  return weeklyEntries[id] || historicalEntryFor(id);
}

function colorForPlayer(name) {
  const roster = allPlayers();
  const index = Math.max(roster.findIndex((player) => sameName(player, name)), 0);
  return playerColors[index % playerColors.length];
}

function colorForValue(value, max) {
  if (!value || !max) return "#d7dfd8";
  const ratio = Math.max(0, Math.min(value / max, 1));
  if (ratio >= 0.85) return "#cf2e2e";
  if (ratio >= 0.65) return "#e36d34";
  if (ratio >= 0.42) return "#d69a2d";
  if (ratio >= 0.2) return "#8aa650";
  return "#4f9b72";
}

function formatDate(value) {
  return new Intl.DateTimeFormat("cs-CZ", { weekday: "short", day: "numeric", month: "long" }).format(new Date(value));
}

function setActiveSeason(season) {
  if (data.attendance[season]) {
    activeSeason = season;
    document.querySelectorAll(".season-switch button").forEach((item) => item.classList.toggle("is-active", item.dataset.season === activeSeason));
  }
}

function renderSchedule() {
  const matches = signupMatches();
  $("#matchCount").textContent = `${matches.length} termínů`;
  $("#scheduleList").innerHTML = matches.map((match) => {
    const matchPlayers = getPlayersForMatch(match);
    const selected = match.id === selectedMatch ? " is-selected" : "";
    const chips = matchPlayers.length
      ? matchPlayers.map((name) => `<span class="avatar" style="--bar:${colorForPlayer(name)}">${name}</span>`).join("")
      : `<small>Zatím nikdo</small>`;
    return `
      <button class="match-row${selected}" data-match="${match.id}">
        <span class="date-block"><strong>${formatDate(match.date)}</strong><span>${match.date}</span></span>
        <span class="avatars">${chips}</span>
        <span class="count-badge">${matchPlayers.length}</span>
      </button>
    `;
  }).join("");
}

function renderSelected() {
  const match = selectedMatchData();
  const matchPlayers = getPlayersForMatch(match);
  $("#selectedTitle").textContent = formatDate(match.date);
  $("#selectedPlayers").innerHTML = matchPlayers.length
    ? matchPlayers.map((name) => `<span class="player-chip" style="--bar:${colorForPlayer(name)}">${name}</span>`).join("")
    : `<span class="player-chip">Volný termín</span>`;
}

function renderWeeklyEntryForm() {
  const match = selectedMatchData();
  const entry = visibleWeeklyEntry(match.id) || { players: {} };
  const signedPlayers = getPlayersForMatch(match);
  const roster = allPlayers();
  $("#weeklyEntryStatus").textContent = weeklyEntries[match.id] ? "uloženo" : historicalEntryFor(match.id) ? "z Excelu" : "neuloženo";
  renderWeeklyEntrySelect(match.id);
  $("#weeklyEntryRows").innerHTML = roster.map((name) => {
    const saved = entry.players?.[name] || {};
    const checked = saved.present ?? signedPlayers.some((player) => sameName(player, name));
    return `
      <tr data-player="${name}">
        <td><strong>${name}</strong></td>
        <td><input type="checkbox" name="present" ${checked ? "checked" : ""}></td>
        <td><input type="number" name="aces" min="0" step="1" value="${saved.aces ?? 0}"></td>
        <td><input type="number" name="doubleFaults" min="0" step="1" value="${saved.doubleFaults ?? 0}"></td>
        <td><input type="number" name="beers" min="0" step="1" value="${saved.beers ?? 0}"></td>
      </tr>
    `;
  }).join("");
}

function renderWeeklyEntrySelect(currentId) {
  const saved = [...Object.entries(weeklyEntries).map(([id, entry]) => ({ id, date: entry.date, saved: true, source: "uloženo" })),
    ...historicalWeeklyEntries.map((entry) => ({ id: entry.id, date: entry.date, saved: false, source: "Excel" }))]
    .filter((item, index, arr) => arr.findIndex((candidate) => candidate.id === item.id) === index)
    .sort((a, b) => b.date.localeCompare(a.date));
  const options = [];
  const currentMatch = selectedMatchData();
  if (currentMatch && !saved.some((item) => item.id === currentMatch.id)) {
    options.push({ id: currentMatch.id, date: currentMatch.date, saved: false });
  }
  options.push(...saved);
  $("#weeklyEntrySelect").innerHTML = options.map((item) => {
    const label = `${formatDate(item.date)} · ${item.date}${item.source ? ` · ${item.source}` : item.saved ? "" : " · aktuální výběr"}`;
    return `<option value="${item.id}" ${item.id === currentId ? "selected" : ""}>${label}</option>`;
  }).join("");
}

function renderPlayerOptions() {
  $("#playersList").innerHTML = allPlayers().map((name) => `<option value="${name}"></option>`).join("");
}

function seasonWeeklyEntries(season) {
  return Object.values(weeklyEntries).filter((entry) => entry.season === season);
}

function computedAttendanceRows() {
  const rows = new Map(data.attendance[activeSeason].map(([name, present, possible]) => [name, { name, present, possible }]));
  Object.entries(weeklyEntries).filter(([, entry]) => entry.season === activeSeason).forEach(([id, entry]) => {
    Object.entries(entry.players || {}).forEach(([name, values]) => {
      if (!rows.has(name)) rows.set(name, { name, present: 0, possible: 0 });
      const row = rows.get(name);
      const original = historicalEntryFor(id)?.players?.[name];
      if (original) {
        row.present += (values.present ? 1 : 0) - (original.present ? 1 : 0);
      } else {
        row.possible += 1;
        if (values.present) row.present += 1;
      }
    });
  });
  return [...rows.values()].map((row) => [row.name, row.present, row.possible]);
}

function computedStats() {
  const seasonStats = data.stats[activeSeason];
  const baseAces = seasonStats.aces || [];
  const baseDoubleFaults = seasonStats.doubleFaults || [];
  const baseBeers = seasonStats.beers || [];
  const aces = new Map(baseAces.map(([name, total]) => [name, total]));
  const doubleFaults = new Map(baseDoubleFaults.map(([name, total]) => [name, total]));
  const beers = new Map(baseBeers.map(([name, total]) => [name, total]));
  Object.entries(weeklyEntries).filter(([, entry]) => entry.season === activeSeason).forEach(([id, entry]) => {
    Object.entries(entry.players || {}).forEach(([name, values]) => {
      const original = historicalEntryFor(id)?.players?.[name] || {};
      aces.set(name, (aces.get(name) || 0) + (values.aces || 0) - (original.aces || 0));
      doubleFaults.set(name, (doubleFaults.get(name) || 0) + (values.doubleFaults || 0) - (original.doubleFaults || 0));
      beers.set(name, (beers.get(name) || 0) + (values.beers || 0) - (original.beers || 0));
    });
  });
  const names = allPlayers();
  const statRows = (map, baseRows) => {
    const rows = names.map((name) => [name, map.get(name) || 0]);
    return baseRows.length ? rows : rows.filter(([, total]) => total > 0);
  };
  return {
    aces: statRows(aces, baseAces),
    doubleFaults: statRows(doubleFaults, baseDoubleFaults),
    beers: statRows(beers, baseBeers)
  };
}

function sortedAttendanceRows() {
  return computedAttendanceRows().sort((a, b) => {
    const rateA = a[2] ? a[1] / a[2] : 0;
    const rateB = b[2] ? b[1] / b[2] : 0;
    return rateB - rateA || b[1] - a[1] || a[0].localeCompare(b[0], "cs-CZ");
  });
}

function renderAttendance() {
  const rows = sortedAttendanceRows();
  const maxPct = Math.max(...rows.map(([, present, possible]) => possible ? Math.round((present / possible) * 100) : 0), 1);
  $("#attendanceTitle").textContent = `Sezóna ${activeSeason}`;
  $("#attendanceChart").innerHTML = rows.map(([name, present, possible]) => {
    const pct = possible ? Math.round((present / possible) * 100) : 0;
    return chartRow(name, `${present}/${possible}`, pct, pct, colorForValue(pct, maxPct));
  }).join("");
}

function chartRow(label, value, width, pct, color) {
  const barColor = color || colorForValue(width, 100);
  return `
    <div class="bar-row" style="--bar:${barColor}">
      <strong>${label}</strong>
      <span class="bar-track"><span class="bar-fill" style="--w:${Math.max(width, 2)}%; background-color:${barColor}"></span></span>
      <span>${value}${pct !== undefined ? ` · ${pct}%` : ""}</span>
    </div>
  `;
}

function renderServeChart() {
  const seasonStats = computedStats();
  const hasStats = seasonStats.aces.length || seasonStats.doubleFaults.length;
  if (!hasStats) {
    $("#serveChart").innerHTML = `<div class="empty-state">Pro sezónu ${activeSeason} nejsou v aplikaci data o esech a dvojchybách.</div>`;
    return;
  }
  const aces = new Map(seasonStats.aces.map(([name, total]) => [name, total]));
  const faults = new Map(seasonStats.doubleFaults.map(([name, total]) => [name, total]));
  const rows = allPlayers()
    .map((name) => ({ name, aceTotal: aces.get(name) || 0, faultTotal: faults.get(name) || 0 }))
    .filter((row) => basePlayers.includes(row.name) || row.aceTotal || row.faultTotal)
    .sort((a, b) => b.aceTotal - a.aceTotal || a.faultTotal - b.faultTotal || a.name.localeCompare(b.name, "cs-CZ"));
  const maxAces = Math.max(...rows.map((row) => row.aceTotal), 1);
  const maxFaults = Math.max(...rows.map((row) => row.faultTotal), 1);
  $("#serveChart").innerHTML = rows.map((row) => {
    const aceColor = colorForValue(row.aceTotal, maxAces);
    const faultColor = colorForValue(row.faultTotal, maxFaults);
    return `
    <div class="compare-row" style="--ace-bar:${aceColor}; --fault-bar:${faultColor}">
      <strong>${row.name}</strong>
      <span class="bar-track"><span class="bar-fill aces" style="--w:${Math.max((row.aceTotal / maxAces) * 100, row.aceTotal ? 2 : 0)}%; background-color:${aceColor}"></span></span>
      <span>${row.aceTotal} es</span>
      <span class="bar-track"><span class="bar-fill faults" style="--w:${Math.max((row.faultTotal / maxFaults) * 100, row.faultTotal ? 2 : 0)}%; background-color:${faultColor}"></span></span>
      <span>${row.faultTotal} dvoj.</span>
    </div>
  `;
  }).join("");
}

function renderBeerChart() {
  const beers = computedStats().beers;
  $("#beerTitle").textContent = `Konzumace ${activeSeason}`;
  if (!beers.length) {
    $("#beerChart").innerHTML = `<div class="empty-state">Pro sezónu ${activeSeason} nejsou evidovaná piva.</div>`;
    return;
  }
  const rows = [...beers].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "cs-CZ"));
  const max = Math.max(...rows.map(([, total]) => total), 1);
  $("#beerChart").innerHTML = rows.map(([name, total]) => chartRow(name, total, (total / max) * 100, undefined, colorForValue(total, max))).join("");
}

function renderSeasonChart() {
  const rows = computedAttendanceRows();
  const present = rows.reduce((sum, row) => sum + row[1], 0);
  const possible = rows.reduce((sum, row) => sum + row[2], 0);
  const activePlayers = rows.filter((row) => row[1] > 0).length;
  const averageRate = possible ? Math.round((present / possible) * 100) : 0;
  $("#seasonTitle").textContent = `Souhrn sezóny ${activeSeason}`;
  $("#seasonChart").innerHTML = `
    <div class="season-bars">
      <span class="season-bar"><i style="--h:${averageRate * 1.9}px"></i><strong>${averageRate}%</strong><small>účast</small></span>
      <span class="season-bar"><i style="--h:${Math.max(activePlayers * 22, 18)}px"></i><strong>${activePlayers}</strong><small>aktivních hráčů</small></span>
      <span class="season-bar"><i style="--h:${Math.max(Math.round(present / 2), 18)}px"></i><strong>${present}</strong><small>účastí celkem</small></span>
    </div>
  `;
}

function renderMetrics() {
  const attendanceLeader = sortedAttendanceRows()[0];
  const attendancePct = attendanceLeader[2] ? Math.round((attendanceLeader[1] / attendanceLeader[2]) * 100) : 0;
  $("#attendanceMetricLabel").textContent = `Nejvyšší docházka ${activeSeason}`;
  $("#attendanceMetricName").textContent = attendanceLeader[0];
  $("#attendanceMetricText").textContent = `${attendanceLeader[1]} z ${attendanceLeader[2]} evidovaných her · ${attendancePct}%`;

  const computedSeasonStats = computedStats();
  setLeaderMetric("aces", computedSeasonStats.aces, "Nejvíc es", "es");
  setLeaderMetric("fault", computedSeasonStats.doubleFaults, "Nejvíc dvojchyb", "dvojchyb");
  setBeerMetric(computedSeasonStats.beers);
}

function setLeaderMetric(kind, rows, label, unit) {
  const prefix = kind === "aces" ? "aces" : "fault";
  $(`#${prefix}MetricLabel`).textContent = `${label} ${activeSeason}`;
  if (!rows.length) {
    $(`#${prefix}MetricName`).textContent = "-";
    $(`#${prefix}MetricText`).textContent = `Bez dat pro ${activeSeason}`;
    return;
  }
  const max = Math.max(...rows.map(([, total]) => total));
  const leaders = rows.filter(([, total]) => total === max).map(([name]) => name);
  $(`#${prefix}MetricName`).textContent = leaders.join(" + ");
  $(`#${prefix}MetricText`).textContent = `${max} ${unit}`;
}

function setBeerMetric(rows) {
  $("#beerMetricLabel").textContent = `Piva ${activeSeason}`;
  if (!rows.length) {
    $("#beerMetricName").textContent = "-";
    $("#beerMetricText").textContent = `Bez dat pro ${activeSeason}`;
    return;
  }
  const total = rows.reduce((sum, row) => sum + row[1], 0);
  const max = Math.max(...rows.map(([, amount]) => amount));
  const leaders = rows.filter(([, amount]) => amount === max && amount > 0).map(([name]) => name);
  $("#beerMetricName").textContent = total;
  $("#beerMetricText").textContent = leaders.length ? `${leaders.join(" + ")} po ${max}` : "Zatím žádné pivo";
}

function renderAll() {
  if (!selectedMatchData()) return;
  renderPlayerOptions();
  renderSchedule();
  renderSelected();
  renderWeeklyEntryForm();
  renderMetrics();
  renderAttendance();
  renderServeChart();
  renderBeerChart();
  renderSeasonChart();
}

$("#scheduleList").addEventListener("click", (event) => {
  const row = event.target.closest("[data-match]");
  if (!row) return;
  selectedMatch = row.dataset.match;
  setActiveSeason(selectedMatchData().date.slice(0, 4));
  renderAll();
});

$("#signupForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#playerName");
  const name = input.value.trim();
  if (!name) return;
  addPlayer(name);
  const match = selectedMatchData();
  const current = [...getPlayersForMatch(match)];
  const existing = current.findIndex((item) => sameName(item, name));
  if (existing >= 0) {
    current.splice(existing, 1);
  } else {
    current.push(name);
  }
  signups[match.id] = current;
  saveSignups();
  input.value = "";
  renderAll();
});

$("#newPlayerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#newPlayerName");
  addPlayer(input.value);
  input.value = "";
  renderAll();
});

$("#newMatchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#newMatchDate");
  const date = input.value;
  if (!date) return;
  const match = {
    id: `custom-${date}-${Date.now()}`,
    date,
    players: []
  };
  customMatches.push(match);
  saveCustomMatches();
  selectedMatch = match.id;
  input.value = "";
  renderAll();
});

$("#weeklyEntrySelect").addEventListener("change", (event) => {
  selectedMatch = event.target.value;
  setActiveSeason(selectedMatchData().date.slice(0, 4));
  renderAll();
});

$("#weeklyEntryForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const match = selectedMatchData();
  const players = {};
  document.querySelectorAll("#weeklyEntryRows tr").forEach((row) => {
    const name = row.dataset.player;
    const present = row.querySelector('[name="present"]').checked;
    const aces = Number(row.querySelector('[name="aces"]').value || 0);
    const doubleFaults = Number(row.querySelector('[name="doubleFaults"]').value || 0);
    const beers = Number(row.querySelector('[name="beers"]').value || 0);
    const original = historicalEntryFor(match.id)?.players?.[name];
    if (present || aces || doubleFaults || beers || original) {
      players[name] = { present, aces, doubleFaults, beers };
    }
  });
  weeklyEntries[match.id] = {
    season: match.date.slice(0, 4),
    date: match.date,
    players
  };
  saveWeeklyEntries();
  renderAll();
});

document.querySelectorAll(".season-switch button").forEach((button) => {
  button.addEventListener("click", () => {
    setActiveSeason(button.dataset.season);
    renderAll();
  });
});

renderAll();
