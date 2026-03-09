import { useState } from "react";

const WINNING_SCORE = 500;
const suits = ["♠", "♥", "♦", "♣"];

function NilBadge({ type, light }) {
  const style = light
    ? { nil: { background: "#e2e8f0", color: "#475569" }, blind: { background: "#fef3c7", color: "#92400e" } }
    : { nil: { background: "rgba(100,116,139,0.3)", color: "#94a3b8" }, blind: { background: "rgba(120,90,0,0.4)", color: "#fbbf24" } };
  return (
    <span style={{
      fontSize: "0.65rem", padding: "2px 6px", borderRadius: 3,
      fontFamily: "monospace", fontWeight: 700, ...style[type]
    }}>
      {type === "blind" ? "BLIND NIL" : "NIL"}
    </span>
  );
}

function CardSuit({ suit, size = "1rem", light }) {
  const red = suit === "♥" || suit === "♦";
  return (
    <span style={{ fontSize: size, color: red ? "#ef4444" : light ? "#1e293b" : "#e2e8f0" }}>
      {suit}
    </span>
  );
}

const initialTeam = (name) => ({ name, score: 0, bags: 0, history: [] });

const dark = {
  bgGradient: "radial-gradient(ellipse at center, #1a3a25 0%, #0e1e16 60%, #080f0b 100%)",
  surface: "linear-gradient(160deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.2) 100%)",
  surfaceBorder: "rgba(255,215,0,0.15)",
  surfaceBorderLeading: "rgba(255,215,0,0.7)",
  text: "#e8e0d0",
  textMuted: "rgba(232,224,208,0.55)",
  textFaint: "rgba(232,224,208,0.2)",
  accent: "#ffd700",
  accentMuted: "rgba(255,215,0,0.5)",
  accentSub: "rgba(255,215,0,0.08)",
  negative: "#e05a2b",
  watermark: "rgba(255,255,255,0.012)",
  divider: "rgba(255,215,0,0.2)",
  logBorder: "rgba(255,215,0,0.07)",
  logHeader: "rgba(255,215,0,0.15)",
  btnBg: "rgba(255,255,255,0.04)",
  btnBorder: "rgba(255,215,0,0.15)",
  btnSelBg: "rgba(255,215,0,0.18)",
  nilSelBg: "rgba(100,120,255,0.15)",
  nilSelBorder: "rgba(150,170,255,0.6)",
  nilSelText: "#b0c0ff",
  ghostBorder: "rgba(255,215,0,0.3)",
  ghostText: "rgba(255,215,0,0.7)",
  overlayBg: "rgba(0,0,0,0.85)",
  winCard: "linear-gradient(160deg, #1a2e1e, #0e1a14)",
  winCardBorder: "#ffd700",
  winCardShadow: "0 0 60px rgba(255,215,0,0.2), inset 0 0 40px rgba(0,0,0,0.4)",
  progressBg: "rgba(255,255,255,0.06)",
  progressLeading: "linear-gradient(90deg, #c9a227, #ffd700)",
  progressTrail: "linear-gradient(90deg, #3d6b4f, #5a9e74)",
  bagPip: "rgba(255,215,0,0.5)",
  bagPipBorder: "rgba(255,215,0,0.8)",
  toggleBg: "rgba(255,255,255,0.08)",
  toggleBorder: "rgba(255,215,0,0.3)",
  toggleText: "rgba(255,215,0,0.85)",
};

const light = {
  bgGradient: "radial-gradient(ellipse at center, #e8f0e0 0%, #f0ece0 60%, #e8e4d8 100%)",
  surface: "linear-gradient(160deg, rgba(255,255,255,0.92) 0%, rgba(240,235,220,0.75) 100%)",
  surfaceBorder: "rgba(139,90,0,0.18)",
  surfaceBorderLeading: "rgba(160,100,0,0.75)",
  text: "#1e1208",
  textMuted: "rgba(30,18,8,0.55)",
  textFaint: "rgba(30,18,8,0.2)",
  accent: "#8b5a00",
  accentMuted: "rgba(139,90,0,0.6)",
  accentSub: "rgba(139,90,0,0.07)",
  negative: "#c0392b",
  watermark: "rgba(0,0,0,0.025)",
  divider: "rgba(139,90,0,0.2)",
  logBorder: "rgba(139,90,0,0.1)",
  logHeader: "rgba(139,90,0,0.15)",
  btnBg: "rgba(255,255,255,0.65)",
  btnBorder: "rgba(139,90,0,0.18)",
  btnSelBg: "rgba(139,90,0,0.14)",
  nilSelBg: "rgba(60,80,200,0.1)",
  nilSelBorder: "rgba(80,100,220,0.45)",
  nilSelText: "#3c50c8",
  ghostBorder: "rgba(139,90,0,0.28)",
  ghostText: "rgba(139,90,0,0.8)",
  overlayBg: "rgba(235,225,205,0.88)",
  winCard: "linear-gradient(160deg, #fffbf0, #f5f0e8)",
  winCardBorder: "#8b5a00",
  winCardShadow: "0 0 50px rgba(139,90,0,0.12), inset 0 0 30px rgba(0,0,0,0.02)",
  progressBg: "rgba(0,0,0,0.08)",
  progressLeading: "linear-gradient(90deg, #8b5a00, #c9a227)",
  progressTrail: "linear-gradient(90deg, #4a7a5a, #6aaa7a)",
  bagPip: "rgba(139,90,0,0.45)",
  bagPipBorder: "rgba(139,90,0,0.65)",
  toggleBg: "rgba(255,255,255,0.65)",
  toggleBorder: "rgba(139,90,0,0.3)",
  toggleText: "rgba(100,60,0,0.9)",
};

export default function SpadesTracker() {
  const [lightMode, setLightMode] = useState(false);
  const T = lightMode ? light : dark;

  const [teams, setTeams] = useState([initialTeam("Team 1"), initialTeam("Team 2")]);
  // Each team has 2 players: players[teamIdx][playerIdx]
  // bids/nils are per-player; tricks are per-team
  const emptyRound = () => ({
    bids:   [["", ""], ["", ""]],  // [team][player]
    nils:   [[null, null], [null, null]],
    tricks: ["", ""],              // [team]
    // which player slot is active per team (0 or 1)
    activePlayer: [0, 0],
    // whether both players on a team have confirmed their bid
    confirmed: [[false, false], [false, false]],
  });
  const [round, setRound] = useState(emptyRound());
  const [gameLog, setGameLog] = useState([]);
  const [gameOver, setGameOver] = useState(null);
  const [editingName, setEditingName] = useState([false, false]);
  const [phase, setPhase] = useState("bid");
  const [roundNumber, setRoundNumber] = useState(1);

  const handleNameChange = (i, val) =>
    setTeams((ts) => ts.map((team, idx) => idx === i ? { ...team, name: val } : team));

  // Set bid for the active player on team i
  const handleBidChange = (teamIdx, val) =>
    setRound((r) => {
      const bids = r.bids.map(b => [...b]);
      bids[teamIdx][r.activePlayer[teamIdx]] = val;
      return { ...r, bids };
    });

  // Toggle nil for active player on team i
  const handleNilToggle = (teamIdx, type) =>
    setRound((r) => {
      const p = r.activePlayer[teamIdx];
      const nils = r.nils.map(n => [...n]);
      nils[teamIdx][p] = nils[teamIdx][p] === type ? null : type;
      const bids = r.bids.map(b => [...b]);
      if (nils[teamIdx][p] !== null) bids[teamIdx][p] = "0";
      else bids[teamIdx][p] = "";
      return { ...r, nils, bids };
    });

  // Confirm active player's bid and advance to next player (or lock column)
  const confirmPlayerBid = (teamIdx) =>
    setRound((r) => {
      const p = r.activePlayer[teamIdx];
      const bid = r.bids[teamIdx][p];
      const nil = r.nils[teamIdx][p];
      if (bid === "" && nil === null) return r; // nothing selected
      const confirmed = r.confirmed.map(c => [...c]);
      confirmed[teamIdx][p] = true;
      const activePlayer = [...r.activePlayer];
      if (p === 0) activePlayer[teamIdx] = 1; // advance to partner
      return { ...r, confirmed, activePlayer };
    });

  // Go back to P1 for a team
  const editPlayerBid = (teamIdx) =>
    setRound((r) => {
      const confirmed = r.confirmed.map(c => [...c]);
      confirmed[teamIdx][1] = false;
      const activePlayer = [...r.activePlayer];
      activePlayer[teamIdx] = 0;
      // also un-confirm p1 so they can re-pick
      confirmed[teamIdx][0] = false;
      const bids = r.bids.map(b => [...b]);
      bids[teamIdx][0] = "";
      bids[teamIdx][1] = "";
      const nils = r.nils.map(n => [...n]);
      nils[teamIdx][0] = null;
      nils[teamIdx][1] = null;
      return { ...r, confirmed, activePlayer, bids, nils };
    });

  const handleTricksChange = (i, val) =>
    setRound((r) => { const tricks = [...r.tricks]; tricks[i] = val; return { ...r, tricks }; });

  // All 4 players confirmed
  const allBidsIn = round.confirmed[0][0] && round.confirmed[0][1] && round.confirmed[1][0] && round.confirmed[1][1];

  const submitBids = () => { if (!allBidsIn) return; setPhase("score"); };

  const scorePlayer = (bid, tricks, nilType, teamBags) => {
    let points = 0, newBags = teamBags, bagPenalty = 0;
    if (nilType === "nil") {
      points = tricks === 0 ? 100 : -100;
    } else if (nilType === "blind") {
      points = tricks === 0 ? 200 : -200;
    } else {
      if (tricks >= bid) {
        points += bid * 10;
        const bags = tricks - bid; newBags += bags; points += bags;
        if (newBags >= 10) { bagPenalty = -100; newBags -= 10; }
      } else { points -= bid * 10; }
    }
    return { points: points + bagPenalty, newBags, bagPenalty };
  };

  const submitScore = () => {
    if (round.tricks[0] === "" || round.tricks[1] === "") return;
    const newTeams = teams.map((team, i) => {
      const tricks = parseInt(round.tricks[i]);
      // score P1 (nil player if applicable)
      const p1Bid = parseInt(round.bids[i][0]);
      const p1Nil = round.nils[i][0];
      const p1 = scorePlayer(p1Bid, p1Nil ? 0 : tricks, p1Nil, team.bags);
      // score P2 on remaining tricks (tricks not taken by nil bidder are all team tricks)
      const p2Bid = parseInt(round.bids[i][1]);
      const p2Nil = round.nils[i][1];
      const p2 = scorePlayer(p2Bid, p2Nil ? 0 : tricks, p2Nil, p1.newBags);

      // Combined team bid for non-nil scoring
      // If neither is nil, score team bid vs tricks normally (already done per-player above)
      // If one is nil: nil player scored individually, partner scored vs tricks
      const totalPoints = p1.points + p2.points;
      const finalBags = p2.newBags;
      const newScore = team.score + totalPoints;

      return {
        ...team, score: newScore, bags: finalBags,
        history: [...team.history, {
          round: roundNumber, tricks,
          p1: { bid: round.bids[i][0], nil: p1Nil, points: p1.points },
          p2: { bid: round.bids[i][1], nil: p2Nil, points: p2.points },
          totalPoints, total: newScore,
        }]
      };
    });

    setGameLog((log) => [{
      round: roundNumber,
      teams: [
        { bids: round.bids[0], nils: round.nils[0], tricks: round.tricks[0] },
        { bids: round.bids[1], nils: round.nils[1], tricks: round.tricks[1] },
      ],
      scores: [newTeams[0].score, newTeams[1].score],
    }, ...log]);

    const winner = newTeams.find((tm) => tm.score >= WINNING_SCORE);
    const loser  = newTeams.find((tm) => tm.score <= -WINNING_SCORE);
    if (winner) setGameOver({ winner: winner.name, reason: "score" });
    if (loser)  setGameOver({ winner: newTeams.find((tm) => tm !== loser).name, reason: "penalty" });
    setTeams(newTeams);
    setRound(emptyRound());
    setPhase("bid");
    setRoundNumber((n) => n + 1);
  };

  const resetGame = () => {
    setTeams([initialTeam("Team 1"), initialTeam("Team 2")]);
    setRound(emptyRound());
    setGameLog([]); setGameOver(null); setPhase("bid"); setRoundNumber(1);
  };

  const scoreDiff = teams[0].score - teams[1].score;
  const leading = scoreDiff === 0 ? null : scoreDiff > 0 ? 0 : 1;

  const card = (extra = {}) => ({
    background: T.surface,
    border: `1px solid ${T.surfaceBorder}`,
    borderRadius: 8,
    position: "relative",
    overflow: "hidden",
    transition: "background 0.35s, border-color 0.35s",
    ...extra,
  });

  const label = (extra = {}) => ({
    fontFamily: "'Cinzel', serif",
    fontSize: "0.6rem",
    letterSpacing: "0.2em",
    color: T.accentMuted,
    textTransform: "uppercase",
    transition: "color 0.35s",
    ...extra,
  });

  const accentLine = (glow = false) => (
    <div style={{
      position: "absolute", top: 0, left: 0, right: 0, height: 2,
      background: `linear-gradient(90deg, transparent, ${glow ? T.accent : T.accentMuted}, transparent)`,
      boxShadow: glow ? `0 0 10px ${T.accent}60` : "none",
      transition: "background 0.35s",
    }} />
  );

  return (
    <div style={{ fontFamily: "'Georgia', serif", minHeight: "100vh", background: T.bgGradient, color: T.text, transition: "background 0.35s, color 0.35s" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap'); * { box-sizing: border-box; } .cinzel { font-family: 'Cinzel', serif; } .crimson { font-family: 'Crimson Text', serif; }`}</style>

      {/* Watermark */}
      <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: "40vw", color: T.watermark, pointerEvents: "none", zIndex: 0, userSelect: "none", transition: "color 0.35s" }}>♠</div>

      {/* Header */}
      <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "24px 16px 14px" }}>
        {/* Theme toggle */}
        <button
          onClick={() => setLightMode((v) => !v)}
          style={{
            position: "absolute", right: 14, top: 22,
            background: T.toggleBg, border: `1px solid ${T.toggleBorder}`, color: T.toggleText,
            borderRadius: 20, padding: "5px 11px", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 5,
            transition: "all 0.3s", WebkitTapHighlightColor: "transparent",
          }}
        >
          <span style={{ fontSize: "0.95rem", lineHeight: 1 }}>{lightMode ? "🌙" : "☀️"}</span>
          <span style={{ fontFamily: "'Cinzel', serif", fontSize: "0.52rem", letterSpacing: "0.14em" }}>
            {lightMode ? "DARK" : "LIGHT"}
          </span>
        </button>

        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 4 }}>
          {suits.map((s) => <CardSuit key={s} suit={s} size="1.1rem" light={lightMode} />)}
        </div>
        <h1 className="cinzel" style={{ fontSize: "clamp(1.6rem, 5vw, 2.6rem)", fontWeight: 900, letterSpacing: "0.15em", color: T.accent, margin: 0, textShadow: lightMode ? "0 1px 10px rgba(139,90,0,0.2)" : "0 2px 20px rgba(255,215,0,0.3)", transition: "color 0.35s" }}>
          SPADES
        </h1>
        <div style={label({ marginTop: 4 })}>Score Keeper · Round {roundNumber}</div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 12px 60px", position: "relative", zIndex: 1 }}>

        {/* Score Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          {teams.map((team, i) => {
            const pct = Math.max(0, Math.min(100, (team.score / WINNING_SCORE) * 100));
            const isLeading = leading === i;
            return (
              <div key={i} style={{ ...card({ border: `1px solid ${isLeading ? T.surfaceBorderLeading : T.surfaceBorder}`, padding: "16px 14px" }) }}>
                {accentLine(isLeading)}
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                  {isLeading && <span style={{ color: T.accent, fontSize: "0.8rem" }}>▲</span>}
                  {editingName[i] ? (
                    <input
                      autoFocus
                      style={{ background: "transparent", border: `1px solid ${T.accent}`, color: T.text, borderRadius: 4, padding: "3px 7px", fontFamily: "'Cinzel', serif", fontSize: "0.85rem", width: "100%", outline: "none" }}
                      value={team.name}
                      onChange={(e) => handleNameChange(i, e.target.value)}
                      onBlur={() => setEditingName((e) => e.map((v, idx) => idx === i ? false : v))}
                      onKeyDown={(e) => e.key === "Enter" && setEditingName((e) => e.map((v, idx) => idx === i ? false : v))}
                    />
                  ) : (
                    <span className="cinzel" onClick={() => setEditingName((e) => e.map((v, idx) => idx === i ? true : v))}
                      style={{ fontSize: "0.85rem", fontWeight: 700, cursor: "pointer", color: isLeading ? T.accent : T.text, flex: 1, letterSpacing: "0.08em", transition: "color 0.35s" }} title="Click to rename">
                      {team.name}
                    </span>
                  )}
                </div>

                <div style={{ textAlign: "center", margin: "6px 0 10px" }}>
                  <div className="cinzel" style={{ fontSize: "clamp(2rem, 7vw, 2.8rem)", fontWeight: 900, lineHeight: 1, color: team.score < 0 ? T.negative : T.text, textShadow: isLeading ? `0 0 20px ${T.accent}50` : "none", transition: "color 0.35s" }}>
                    {team.score}
                  </div>
                  <div style={label()}>pts</div>
                </div>

                {team.score > 0 && (
                  <div style={{ height: 4, background: T.progressBg, borderRadius: 2, overflow: "hidden", marginTop: 8 }}>
                    <div style={{ height: "100%", borderRadius: 2, width: `${pct}%`, background: isLeading ? T.progressLeading : T.progressTrail, transition: "width 0.5s ease, background 0.35s" }} />
                  </div>
                )}

                <div style={{ marginTop: 10 }}>
                  <div style={label({ marginBottom: 4 })}>Bags: {team.bags}</div>
                  <div style={{ display: "flex", gap: 5, justifyContent: "center", flexWrap: "wrap" }}>
                    {Array.from({ length: 10 }).map((_, b) => {
                      const active = b < team.bags;
                      const warn = active && team.bags >= 7;
                      return (
                        <div key={b} style={{
                          width: 10, height: 10, borderRadius: "50%",
                          background: active ? (warn ? "#e05a2b" : T.bagPip) : "transparent",
                          border: `1px solid ${active ? (warn ? "#ff7043" : T.bagPipBorder) : T.textFaint}`,
                          boxShadow: warn ? "0 0 4px rgba(224,90,43,0.6)" : "none",
                          transition: "all 0.35s",
                        }} />
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Round Entry */}
        <div style={{ ...card({ padding: "20px 16px", marginBottom: 16 }) }}>
          {accentLine()}
          <div style={label({ textAlign: "center", marginBottom: 16 })}>
            {phase === "bid" ? "Place Bids" : "Enter Tricks Won"}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {teams.map((team, i) => {
              const ap = round.activePlayer[i];         // 0 or 1
              const p1done = round.confirmed[i][0];
              const p2done = round.confirmed[i][1];
              const currentBid = round.bids[i][ap];
              const currentNil = round.nils[i][ap];
              const isNil = currentNil !== null;

              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>

                  {/* Team name */}
                  <div className="cinzel" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: T.textMuted, textAlign: "center", transition: "color 0.35s" }}>
                    {team.name}
                  </div>

                  {phase === "bid" ? (
                    <>
                      {/* Progress indicator — two boxes on P1 step, single sum box on P2 step */}
                      {ap === 0 ? (
                        <div style={{ display: "flex", gap: 5 }}>
                          {[0, 1].map((p) => {
                            const done = round.confirmed[i][p];
                            const active = !done && ap === p;
                            const pBid = round.bids[i][p];
                            const pNil = round.nils[i][p];
                            return (
                              <div key={p} style={{
                                flex: 1, borderRadius: 5, padding: "5px 6px", textAlign: "center",
                                background: done ? T.btnSelBg : active ? T.accentSub : T.btnBg,
                                border: `1px solid ${done ? T.accent : active ? T.accentMuted : T.btnBorder}`,
                                transition: "all 0.2s",
                              }}>
                                <div style={label({ fontSize: "0.5rem", letterSpacing: "0.15em", marginBottom: 2 })}>
                                  {p === 0 ? "P1" : "PARTNER"}
                                </div>
                                <div className="cinzel" style={{ fontSize: "0.85rem", fontWeight: 700, color: done ? T.accent : T.textFaint, lineHeight: 1, transition: "color 0.2s" }}>
                                  {done ? (pNil ? (pNil === "blind" ? "BN" : "NIL") : pBid) : active ? "…" : "–"}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        /* P2 active — show running sum */
                        (() => {
                          const p0Nil = round.nils[i][0];
                          const p0Bid = parseInt(round.bids[i][0]) || 0;
                          const p1Bid = currentBid !== "" ? parseInt(currentBid) : null;
                          const p1Nil = currentNil;
                          const sumSoFar = (p0Nil ? 0 : p0Bid) + (p1Nil ? 0 : (p1Bid ?? 0));
                          const hasNil = p0Nil || p1Nil;
                          return (
                            <div style={{
                              borderRadius: 5, padding: "6px 8px", textAlign: "center",
                              background: T.btnSelBg, border: `1px solid ${T.accent}`,
                              transition: "all 0.2s",
                            }}>
                              <div style={label({ fontSize: "0.5rem", letterSpacing: "0.15em", marginBottom: 2 })}>
                                Team bid so far
                              </div>
                              <div className="cinzel" style={{ fontSize: "1.1rem", fontWeight: 900, color: T.accent, lineHeight: 1 }}>
                                {sumSoFar}
                                {hasNil && <span style={{ fontSize: "0.6rem", color: T.nilSelText, marginLeft: 5 }}>+nil</span>}
                                {p1Bid === null && !p1Nil && <span style={{ fontSize: "0.7rem", color: T.textFaint, marginLeft: 4 }}>+ ?</span>}
                              </div>
                            </div>
                          );
                        })()
                      )}


                      {(() => { const teamDone = p1done && p2done; return (
                        <div style={{ opacity: teamDone ? 0.35 : 1, pointerEvents: teamDone ? 'none' : 'auto', transition: 'opacity 0.25s' }}>
                          {/* Nil toggles */}
                          <div style={{ display: "flex", gap: 5 }}>
                            {["nil", "blind"].map((type) => {
                              const active = currentNil === type;
                              return (
                                <button key={type} onClick={() => {
                                  if (active) {
                                    // toggling OFF — clear nil, stay on same player
                                    setRound((r) => {
                                      const pi = r.activePlayer[i];
                                      const nils = r.nils.map(n => [...n]);
                                      nils[i][pi] = null;
                                      const bids = r.bids.map(b => [...b]);
                                      bids[i][pi] = "";
                                      return { ...r, nils, bids };
                                    });
                                  } else {
                                    // toggling ON — set nil and immediately advance
                                    setRound((r) => {
                                      const pi = r.activePlayer[i];
                                      const nils = r.nils.map(n => [...n]);
                                      nils[i][pi] = type;
                                      const bids = r.bids.map(b => [...b]);
                                      bids[i][pi] = "0";
                                      const confirmed = r.confirmed.map(c => [...c]);
                                      confirmed[i][pi] = true;
                                      const activePlayer = [...r.activePlayer];
                                      if (pi === 0) activePlayer[i] = 1;
                                      return { ...r, nils, bids, confirmed, activePlayer };
                                    });
                                  }
                                }} style={{
                                  flex: 1, background: active ? T.nilSelBg : "transparent",
                                  border: `1px solid ${active ? T.nilSelBorder : T.ghostBorder}`,
                                  color: active ? T.nilSelText : T.ghostText,
                                  fontFamily: "'Cinzel', serif", fontSize: "0.62rem", letterSpacing: "0.1em",
                                  cursor: "pointer", borderRadius: 4, padding: "5px 4px",
                                  transition: "all 0.2s", WebkitTapHighlightColor: "transparent",
                                }}>
                                  {type === "nil" ? "NIL" : "BLIND NIL"}
                                </button>
                              );
                            })}
                          </div>

                          {/* Number grid — 14 numbers + back button in spare 16th cell */}
                          {(() => {
                            // If partner (ap===1) and P1 bid a number (not nil), cap available bids
                            const p1Bid = round.bids[i][0];
                            const p1Nil = round.nils[i][0];
                            const maxBid = (ap === 1 && !p1Nil && p1Bid !== "")
                              ? 13 - parseInt(p1Bid)
                              : 13;
                            return (
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5 }}>
                            {Array.from({ length: 14 }, (_, n) => {
                              const val = String(n);
                              const isZero = n === 0;
                              const isSelected = currentBid === val && !isNil && !isZero;
                              const isLocked = isNil || n > maxBid || isZero;
                              return (
                                <button key={n}
                                  onClick={() => {
                                    if (isLocked) return;
                                    handleBidChange(i, val);
                                    confirmPlayerBid(i);
                                  }}
                                  style={{
                                    background: isSelected ? T.btnSelBg : T.btnBg,
                                    border: `1px solid ${isSelected ? T.accent : T.btnBorder}`,
                                    color: isSelected ? T.accent : isLocked ? T.textFaint : T.text,
                                    fontFamily: "'Cinzel', serif", fontSize: "0.9rem", fontWeight: 700,
                                    borderRadius: 6, cursor: isLocked ? "default" : "pointer",
                                    aspectRatio: "1", minHeight: 38,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    boxShadow: isSelected ? `0 0 8px ${T.accent}35` : "none",
                                    opacity: isLocked ? 0.25 : 1,
                                    transition: "all 0.15s",
                                    WebkitTapHighlightColor: "transparent", userSelect: "none",
                                  }}
                                >{n}</button>
                              );
                            })}
                            {/* 15th cell: filler */}
                            <div style={{ aspectRatio: "1" }} />
                            {/* 16th cell: back button — only shown when partner is active */}
                            {p1done ? (
                              <button onClick={() => editPlayerBid(i)} style={{
                                aspectRatio: "1", minHeight: 38,
                                background: "transparent",
                                border: `1px solid ${T.ghostBorder}`,
                                color: T.ghostText,
                                fontFamily: "'Cinzel', serif", fontSize: "0.75rem",
                                borderRadius: 6, cursor: "pointer",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                transition: "all 0.2s", WebkitTapHighlightColor: "transparent",
                              }}>←</button>
                            ) : (
                              <div style={{ aspectRatio: "1" }} />
                            )}
                          </div>
                            );
                          })()}
                        </div>
                      )})()} 
                    </>
                  ) : (
                    /* Tricks phase — team level only */
                    <div>
                      {/* Team bid summary: sum of both players' bids (accounting for nils) */}
                      {(() => {
                        const p0nil = round.nils[i][0];
                        const p1nil = round.nils[i][1];
                        const teamBid = (p0nil ? 0 : parseInt(round.bids[i][0]) || 0)
                                      + (p1nil ? 0 : parseInt(round.bids[i][1]) || 0);
                        const hasNil = p0nil || p1nil;
                        return (
                          <div style={{
                            textAlign: "center", marginBottom: 8,
                            background: T.btnSelBg, border: `1px solid ${T.accent}`,
                            borderRadius: 6, padding: "8px 6px",
                          }}>
                            <div style={label({ marginBottom: 3 })}>Team bid</div>
                            <div className="cinzel" style={{ fontSize: "1.4rem", fontWeight: 900, color: T.accent, lineHeight: 1 }}>
                              {teamBid}
                              {hasNil && (
                                <span style={{ fontSize: "0.65rem", marginLeft: 6, color: T.nilSelText, fontWeight: 400 }}>
                                  + nil
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                      <div style={label({ textAlign: "center", marginBottom: 6 })}>Tricks won</div>
                      {/* Tricks grid 0–13 */}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5 }}>
                        {Array.from({ length: 14 }, (_, n) => {
                          const val = String(n);
                          const isSelected = round.tricks[i] === val;
                          return (
                            <button key={n}
                              onClick={() => handleTricksChange(i, val)}
                              style={{
                                background: isSelected ? T.btnSelBg : T.btnBg,
                                border: `1px solid ${isSelected ? T.accent : T.btnBorder}`,
                                color: isSelected ? T.accent : T.text,
                                fontFamily: "'Cinzel', serif", fontSize: "0.9rem", fontWeight: 700,
                                borderRadius: 6, cursor: "pointer",
                                aspectRatio: "1", minHeight: 38,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                boxShadow: isSelected ? `0 0 8px ${T.accent}35` : "none",
                                transition: "all 0.15s",
                                WebkitTapHighlightColor: "transparent", userSelect: "none",
                              }}
                            >{n}</button>
                          );
                        })}
                        <div style={{ aspectRatio: "1" }} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${T.divider}, transparent)`, margin: "16px 0", transition: "background 0.35s" }} />

          <div style={{ display: "flex", gap: 10 }}>
            {phase === "score" && (
              <button onClick={() => setPhase("bid")} style={{
                background: "transparent", border: `1px solid ${T.ghostBorder}`, color: T.ghostText,
                fontFamily: "'Cinzel', serif", fontSize: "0.7rem", letterSpacing: "0.1em",
                cursor: "pointer", borderRadius: 3, padding: "10px 14px",
                transition: "all 0.2s", flex: "0 0 auto", WebkitTapHighlightColor: "transparent",
              }}>← Back</button>
            )}
            {phase === "bid" && (round.confirmed[0][0] || round.confirmed[0][1] || round.confirmed[1][0] || round.confirmed[1][1]) && (
              <button
                onClick={() => setRound((r) => {
                  // Undo the most recently confirmed player across both teams
                  // Priority: undo P2 of team that finished last, then P1
                  const r2 = { ...r, confirmed: r.confirmed.map(c => [...c]), activePlayer: [...r.activePlayer], bids: r.bids.map(b => [...b]), nils: r.nils.map(n => [...n]) };
                  // Find last confirmed: prefer partner (p=1) over p1 (p=0), team1 over team0 as tiebreak
                  for (const p of [1, 0]) {
                    for (const ti of [1, 0]) {
                      if (r2.confirmed[ti][p]) {
                        r2.confirmed[ti][p] = false;
                        r2.activePlayer[ti] = p;
                        r2.bids[ti][p] = "";
                        r2.nils[ti][p] = null;
                        return r2;
                      }
                    }
                  }
                  return r;
                })}
                title="Undo last bid"
                style={{
                  background: "transparent", border: `1px solid ${T.ghostBorder}`, color: T.ghostText,
                  fontFamily: "'Cinzel', serif", fontSize: "0.9rem",
                  cursor: "pointer", borderRadius: 3, padding: "10px 13px",
                  transition: "all 0.2s", flex: "0 0 auto", WebkitTapHighlightColor: "transparent",
                }}>↺</button>
            )}
            <button
              onClick={phase === "bid" ? submitBids : submitScore}
              disabled={phase === "bid" ? !allBidsIn : (round.tricks[0] === "" || round.tricks[1] === "")}
              style={{
                flex: 1, padding: "12px",
                background: "linear-gradient(135deg, #c9a227, #e8c84a, #c9a227)",
                color: "#1a0e00", border: "none",
                fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: "0.85rem", letterSpacing: "0.08em",
                cursor: "pointer", borderRadius: 3, transition: "opacity 0.2s",
                opacity: (phase === "bid" ? !allBidsIn : (round.tricks[0] === "" || round.tricks[1] === "")) ? 0.4 : 1,
                WebkitTapHighlightColor: "transparent",
              }}
            >
              {phase === "bid" ? "SET TRICKS →" : "SCORE ROUND"}
            </button>
          </div>
        </div>

        {/* Game Log */}
        {gameLog.length > 0 && (
          <div>
            <div style={label({ marginBottom: 10, paddingLeft: 4 })}>Game History</div>
            <div style={{ ...card({ overflow: "hidden" }) }}>
              <div style={{ display: "grid", gridTemplateColumns: "40px 1fr 1fr", padding: "8px 14px", borderBottom: `1px solid ${T.logHeader}` }}>
                <div style={label()}>RND</div>
                {teams.map((tm, i) => <div key={i} style={label({ textAlign: "center" })}>{tm.name}</div>)}
              </div>
              {gameLog.map((entry, idx) => (
                <div key={idx} style={{ display: "grid", gridTemplateColumns: "40px 1fr 1fr", padding: "9px 14px", alignItems: "center", borderBottom: `1px solid ${T.logBorder}` }}>
                  <div className="cinzel" style={{ fontSize: "0.75rem", color: T.textFaint, transition: "color 0.35s" }}>R{entry.round}</div>
                  {entry.teams.map((tm, i) => {
                    const p0nil = tm.nils[0];
                    const p1nil = tm.nils[1];
                    const teamBid = (p0nil ? 0 : parseInt(tm.bids[0]) || 0)
                                  + (p1nil ? 0 : parseInt(tm.bids[1]) || 0);
                    const hasNil = p0nil || p1nil;
                    return (
                      <div key={i} style={{ textAlign: "center" }}>
                        <span className="crimson" style={{ fontSize: "0.9rem", color: T.textMuted, transition: "color 0.35s" }}>
                          {teamBid}{hasNil && <span style={{ fontSize: "0.7rem", color: T.nilSelText, marginLeft: 2 }}>+nil</span>}
                          <span style={{ opacity: 0.4, margin: "0 4px" }}>→</span>
                          {tm.tricks}T
                        </span>
                        <span className="cinzel" style={{ display: "block", fontSize: "0.75rem", color: T.accent, transition: "color 0.35s" }}>
                          {entry.scores[i] > 0 ? "+" : ""}{entry.scores[i]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <button onClick={resetGame} style={{
            background: "transparent", border: `1px solid ${T.ghostBorder}`, color: T.ghostText,
            fontFamily: "'Cinzel', serif", fontSize: "0.65rem", letterSpacing: "0.1em",
            cursor: "pointer", borderRadius: 3, padding: "8px 20px", transition: "all 0.2s",
          }}>NEW GAME</button>
        </div>
      </div>

      {/* Win Overlay */}
      {gameOver && (
        <div style={{ position: "fixed", inset: 0, background: T.overlayBg, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(6px)", transition: "background 0.35s" }}>
          <div style={{ background: T.winCard, border: `1px solid ${T.winCardBorder}`, borderRadius: 12, padding: 48, textAlign: "center", boxShadow: T.winCardShadow, maxWidth: 400, width: "90%", transition: "all 0.35s" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>♠</div>
            <div className="cinzel" style={{ fontSize: "0.7rem", letterSpacing: "0.2em", color: T.accentMuted, marginBottom: 8 }}>GAME OVER</div>
            <div className="cinzel" style={{ fontSize: "clamp(1.4rem, 5vw, 2rem)", fontWeight: 900, color: T.accent, marginBottom: 8, letterSpacing: "0.1em" }}>
              {gameOver.winner}
            </div>
            <div className="crimson" style={{ fontSize: "1rem", color: T.textMuted, marginBottom: 24 }}>
              {gameOver.reason === "score" ? "reached 500 points" : "wins — opponent hit −500"}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              {teams.map((tm, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div style={label()}>{tm.name}</div>
                  <div className="cinzel" style={{ fontSize: "1.3rem", fontWeight: 700, color: tm.score < 0 ? T.negative : T.text, transition: "color 0.35s" }}>{tm.score}</div>
                </div>
              ))}
            </div>
            <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${T.divider}, transparent)`, margin: "20px 0" }} />
            <button onClick={resetGame} style={{
              background: "linear-gradient(135deg, #c9a227, #e8c84a, #c9a227)", color: "#1a0e00",
              border: "none", fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: "0.85rem",
              letterSpacing: "0.08em", cursor: "pointer", borderRadius: 3, padding: "12px 32px",
            }}>PLAY AGAIN</button>
          </div>
        </div>
      )}
    </div>
  );
}
