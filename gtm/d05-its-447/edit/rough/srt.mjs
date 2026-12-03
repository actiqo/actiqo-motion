// SRT from the locked timeline (same times as the burned captions + the end-card CTA line). Usage: CUT=full node srt.mjs > out.srt
import { CAPS } from './timeline.mjs';
const ts = (t) => { const ms = Math.round(t * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const clean = (t, who) => (who === 'jordan' ? 'JORDAN (on speakerphone): ' + t.replace(/[“”]/g, '') : t).replace(/’/g, "'").replace(/…/g, '...');
process.stdout.write(CAPS.map((c, i) => `${i + 1}\n${ts(c.t0)} --> ${ts(Math.max(c.t1, c.t0 + 0.9))}\n${clean(c.txt, c.speaker)}\n`).join('\n'));
