// Arpero Family · instant mission alerts. Started by the app (workflow_dispatch) right after a mission is created.
// Only the mission ID travels through GitHub (run inputs/logs are public); title, note and place are read from Firestore here and never logged.
// Secrets: FIREBASE_SA, VAPID_PUBLIC, VAPID_PRIVATE (same as nudge.mjs). Env: MISSION (id) | TEST_TO (oscar|wife|all) | DRY=1 (count only)
import webpush from 'web-push';
const BASE = 'families/arpero', APP = 'https://arperowoodworks.github.io/arpero-family/';
const { VAPID_PUBLIC, VAPID_PRIVATE, FIREBASE_SA, MISSION = '', TEST_TO = '', DRY = '' } = process.env;
const log = (...a) => console.log(...a);
if (!VAPID_PUBLIC || !VAPID_PRIVATE || !FIREBASE_SA) { log('::warning::secrets missing, nothing sent'); process.exit(0); }
if (!/^[A-Za-z0-9_-]{0,64}$/.test(MISSION) || !/^(|oscar|wife|all)$/.test(TEST_TO)) { log('::error::bad input'); process.exit(1); }
webpush.setVapidDetails('mailto:arperowoodworks@users.noreply.github.com', VAPID_PUBLIC, VAPID_PRIVATE);
const { initializeApp, cert } = await import('firebase-admin/app');
const { getFirestore } = await import('firebase-admin/firestore');
initializeApp({ credential: cert(JSON.parse(FIREBASE_SA)) });
const db = getFirestore();

const settings = (await db.doc(`${BASE}/meta/settings`).get()).data() || {};
const names = { oscar: 'Oscar', wife: 'Kerissa', ...(settings.names || {}) };
const nm = k => (names[k] && names[k] !== 'Wife' ? names[k] : { oscar: 'Oscar', wife: 'Kerissa' }[k] || k);
const subs = (await db.collection(`${BASE}/push`).get()).docs.map(d => ({ id: d.id, ...d.data() })).filter(s => s.sub?.endpoint && (s.who === 'oscar' || s.who === 'wife'));
// Prefer phones subscribed from the missions app (they open the missions app); fall back to older subscriptions so nobody is missed.
const phonesFor = k => { const all = subs.filter(s => s.who === k), m = all.filter(s => s.app === 'missions'); return m.length ? m : all; };
log(`phones: oscar ${phonesFor('oscar').length}, wife ${phonesFor('wife').length}`);

let msg, people = ['oscar', 'wife'], ref = null;
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
if (TEST_TO) {
  people = TEST_TO === 'all' ? people : [TEST_TO];
  msg = { title: 'MISSION ALERTS ONLINE', body: 'Test alert. New missions will show up right here.', url: APP, tag: 'afm-test' };
} else if (MISSION) {
  ref = db.doc(`${BASE}/missions/${MISSION}`);
  const m = (await ref.get()).data();
  if (!m) { log('mission not found'); process.exit(0); }
  if (m.status !== 'new') { log('mission no longer new, skipped'); process.exit(0); }
  if (m.pushedFor && m.pushedFor === m.created) { log('already alerted, skipped'); process.exit(0); }
  const grocery = m.kind === 'grocery';
  const bits = [`From ${nm(m.from)}`, m.addr ? '📍 ' + clip(m.addr.split(',')[0], 40) : '', grocery && m.count ? `🛒 ${m.count} item${m.count === 1 ? '' : 's'}` : '', m.note ? clip(m.note, 90) : ''].filter(Boolean);
  msg = { title: clip(`${grocery ? 'NEW GROCERY RUN' : 'NEW MISSION'}: ${String(m.title || '').toUpperCase()}`, 80), body: bits.join(' · '), url: `${APP}?m=${encodeURIComponent(MISSION)}`, mission: MISSION, tag: 'mission-' + MISSION };
} else { log('nothing to do'); process.exit(0); }

let sent = 0, gone = 0;
for (const k of people) for (const s of phonesFor(k)) {
  if (DRY) { log(`dry: would send to ${k} [${s.id}]`); continue; }
  try { await webpush.sendNotification(s.sub, JSON.stringify(msg), { TTL: 12 * 3600, urgency: 'high' }); sent++; log(`sent to ${k} [${s.id}]`); }
  catch (e) {
    log(`push error ${k} [${s.id}]: ${e.statusCode || ''}`);
    if (e.statusCode === 404 || e.statusCode === 410) { await db.doc(`${BASE}/push/${s.id}`).delete(); gone++; }
  }
}
if (ref && !DRY && sent) { const m = (await ref.get()).data(); await ref.set({ pushedFor: m.created || Date.now(), pushedAt: Date.now() }, { merge: true }); }
log(`done: ${sent} sent${gone ? `, ${gone} expired phone(s) removed` : ''}${DRY ? ' (dry run)' : ''}`);
