/* "A"/"B" → that set's version; "none"/"same" pass through. */
const versionOf = (B, choice) => (choice === 'A' || choice === 'B' ? B.sets['AB'.indexOf(choice)].version : choice || '');

/* Flattens a finished session into one row per sound heard (40 rows). Keys match the Responses tab headers. */
export function toRows(s) {
  const out = [];
  s.blocks.forEach((B, bi) =>
    B.sets.forEach((X) =>
      X.order.forEach((state, i) => {
        const r = X.rows[state] || {};
        out.push({
          session_id: s.sessionId,
          participant_id: s.participantId,
          mapping: s.mapping,
          device: s.device,
          listening: s.listening,
          family_position: bi + 1,
          family: B.family,
          set: X.label,
          version: X.version,
          sound_position: i + 1,
          designed_state: state,
          response: r.response || '',
          matches_design: r.response === state ? 1 : 0,
          plays: r.plays || 0,
          rt_ms: r.rtMs || '',
          changes: r.changes || 0,
          pleasant: B.ratings[X.label].pleasant || '',
          annoying: B.ratings[X.label].annoying || '',
          fit: B.ratings[X.label].fit || '',
          preferred_set: B.prefer,
          preferred_version: versionOf(B, B.prefer),
          easier_set: B.easier,
          easier_version: versionOf(B, B.easier),
          family_rank: s.ranking.indexOf(B.family) + 1,
        });
      })));
  return out;
}

export function toCsv(rows) {
  if (!rows.length) return '';
  const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v);
  return [Object.keys(rows[0]).join(','), ...rows.map((r) => Object.values(r).map(cell).join(','))].join('\n');
}
