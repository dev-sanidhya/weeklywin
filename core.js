function parseLog(text) {
  var lines = String(text || '').split(/\r?\n/).filter(function (l) { return l.trim(); }), rows = [], bad = 0;
  lines.forEach(function (l, i) {
    var p = l.split(',').map(function (x) { return x.trim(); });
    var m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(p[0] || '');
    var o = (p[1] || '').toLowerCase();
    if (!m || ['answered', 'booked', 'transferred', 'voicemail', 'missed'].indexOf(o) < 0) { if (i > 0 || m) bad++; return; }
    rows.push({ day: m[1] + '-' + m[2] + '-' + m[3], hour: +m[4], outcome: o, dur: parseFloat(p[2]) || 0 });
  });
  return { rows: rows, bad: bad };
}
function hoursOpen(range) { var m = /^(\d{1,2})\D+(\d{1,2})$/.exec(String(range || '09-18')); return m ? [+m[1], +m[2]] : [9, 18]; }
function report(rows, a) {
  var open = hoursOpen(a.businessHours), avg = a.avgJobValue || 0, close = a.closeRate == null ? 0.3 : a.closeRate, cur = a.currency || '$';
  var handled = rows.filter(function (r) { return r.outcome !== 'missed' && r.outcome !== 'voicemail'; });
  var booked = rows.filter(function (r) { return r.outcome === 'booked'; }).length;
  var missed = rows.filter(function (r) { return r.outcome === 'missed' || r.outcome === 'voicemail'; });
  var after = handled.filter(function (r) { return r.hour < open[0] || r.hour >= open[1]; }).length;
  var secs = handled.reduce(function (s, r) { return s + r.dur; }, 0);
  var hours = secs / 3600, money = booked * avg * close;
  var byHour = {}; missed.forEach(function (r) { byHour[r.hour] = (byHour[r.hour] || 0) + 1; });
  var worst = Object.keys(byHour).sort(function (x, y) { return byHour[y] - byHour[x]; })[0];
  var lost = missed.length * (booked && handled.length ? booked / handled.length : 0) * avg * close;
  return { total: rows.length, answered: handled.length, booked: booked, after: after, hours: hours, money: money, missed: missed.length, worstHour: worst == null ? null : +worst, worstCount: worst == null ? 0 : byHour[worst], lost: lost, rate: handled.length ? booked / handled.length : 0, cur: cur };
}
function money(n, cur) { return cur + Math.round(n).toLocaleString('en-US'); }
function text(r) {
  var l = ['This week your AI answered ' + r.answered + ' calls, booked ' + r.booked + ' appointments, saved ' + r.hours.toFixed(1) + ' staff hours and recovered about ' + money(r.money, r.cur) + '.', ''];
  l.push(r.after + ' of the answered calls came outside business hours, when nobody would have picked up.');
  l.push(r.booked && r.answered ? Math.round(r.rate * 100) + '% of answered calls turned into a booking.' : 'No bookings yet from answered calls.');
  if (r.missed) {
    l.push('', 'Next problem to solve: ' + r.missed + ' calls were missed or went to voicemail' + (r.worstHour != null ? ', most of them around ' + String(r.worstHour).padStart(2, '0') + ':00 (' + r.worstCount + ').' : '.'));
    if (r.lost > 0) l.push('At this week\'s booking rate those calls are worth about ' + money(r.lost, r.cur) + '. Answering them would be the next easy win.');
  } else l.push('', 'No missed calls this week.');
  return l.join('\n');
}
function run(inputs) {
  var a; try { a = JSON.parse(inputs[1] || '{}'); } catch (e) { return { error: 'Assumptions must be valid JSON: ' + e.message }; }
  var p = parseLog(inputs[0]); if (!p.rows.length) return { error: 'No valid rows. Use: 2026-12-01 10:15,booked,180' };
  var r = report(p.rows, a);
  return { stats: [['calls answered', r.answered], ['appointments booked', r.booked], ['hours saved', r.hours.toFixed(1)], ['recovered (est.)', money(r.money, r.cur)], ['missed calls', r.missed], ['after-hours answered', r.after]], pre: text(r), items: p.bad ? [{ sev: 'low', title: p.bad + ' line(s) skipped' }] : [] };
}
var SAMPLE_INPUTS = ['time,outcome,duration_sec\n2026-11-24 08:10,answered,95\n2026-11-24 10:30,booked,210\n2026-11-24 19:45,booked,180\n2026-11-25 07:50,answered,60\n2026-11-25 12:05,missed,0\n2026-11-25 20:10,answered,120\n2026-11-26 13:40,booked,240\n2026-11-26 21:30,voicemail,0\n2026-11-27 12:15,missed,0\n2026-11-27 12:50,missed,0\n2026-11-27 15:00,transferred,300\n2026-11-28 18:30,booked,200', JSON.stringify({ avgJobValue: 350, closeRate: 0.4, businessHours: '09-18', currency: '$' })];
