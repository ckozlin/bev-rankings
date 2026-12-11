// Pure logic for Bev Rankings, shared by the app (browser) and unit tests (Node).
// No DOM, no Supabase here — keep it that way.
(function (root) {
  function computeElo(above, below) {
    let elo;
    if (!above && !below) elo = 1400;
    else if (!above) elo = below.elo + 8;
    else if (!below) elo = above.elo - 8;
    else elo = Math.round((above.elo + below.elo) / 2);
    if (above && below && above.elo - below.elo <= 1) return below.elo; // no integer strictly between; tie below, newest-first breaks it
    if (above && elo >= above.elo) elo = above.elo - 1;
    if (below && elo <= below.elo) elo = below.elo + 1;
    return elo;
  }
  function validUsername(name) {
    return /^[a-z0-9_]{2,24}$/.test(name || "");
  }
  function placementRounds(n) {
    return n ? Math.ceil(Math.log2(n + 1)) : 0;
  }
  const api = { computeElo, validUsername, placementRounds };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BevLogic = api;
})(typeof self !== "undefined" ? self : this);
