const T=require('../mktest.js')(__dirname);const {ctx}=T;
let p=ctx.parseLog('time,outcome,duration_sec\n2026-11-24 10:30,booked,210\nbad line\n2026-11-24 11:00,nonsense,5');
T.eq('header skipped, valid row kept',p.rows.length,1);T.eq('bad lines counted',p.bad,2);
T.eq('hour parsed',p.rows[0].hour,10);T.eq('duration parsed',p.rows[0].dur,210);
T.eq('business hours parsed',ctx.hoursOpen('09-18'),[9,18]);T.eq('business hours with other separators',ctx.hoursOpen('8 to 17'),[8,17]);T.eq('bad hours default',ctx.hoursOpen('xx'),[9,18]);
const rows=ctx.parseLog(ctx.SAMPLE_INPUTS[0]).rows;
T.eq('twelve sample rows',rows.length,12);
const a=JSON.parse(ctx.SAMPLE_INPUTS[1]);
const r=ctx.report(rows,a);
T.eq('answered calls (not missed, not voicemail)',r.answered,8);
T.eq('booked',r.booked,4);
T.eq('missed or voicemail',r.missed,4);
T.near('hours saved from handled call time',r.hours,(95+210+180+60+120+240+300+200)/3600,1e-9);
T.near('money recovered',r.money,4*350*0.4,1e-9);
T.eq('after hours answered',r.after,5);
T.eq('worst hour',r.worstHour,12);T.eq('worst hour count',r.worstCount,3);
T.near('booking rate',r.rate,0.5);
T.near('missed calls value at this booking rate',r.lost,4*0.5*350*0.4,1e-9);
// the written report starts with the result
const t=ctx.text(r);
T.truthy('opens with the number',t.indexOf('This week your AI answered 8 calls, booked 4 appointments')===0);
T.truthy('states money',t.indexOf('recovered about $560')>-1);
T.truthy('names the missed hour',t.indexOf('around 12:00 (3)')>-1);
T.truthy('values missed calls',t.indexOf('worth about $280')>-1);
// edge cases
const none=ctx.report(ctx.parseLog('2026-11-24 10:00,answered,60').rows,{avgJobValue:100});
T.truthy('no bookings is said plainly',ctx.text(none).indexOf('No bookings yet')>-1);
T.truthy('no missed calls is said plainly',ctx.text(none).indexOf('No missed calls')>-1);
T.eq('default close rate',none.money,0);
T.eq('currency symbol used',ctx.money(1234.4,'€'),'€1,234');
// run output
const out=ctx.run(ctx.SAMPLE_INPUTS);T.eq('six stats',out.stats.length,6);T.truthy('pre is the report',out.pre.indexOf('This week')===0);
T.truthy('empty log is an error',ctx.run(['nothing','{}']).error.indexOf('No valid rows')===0);
T.truthy('bad assumptions',ctx.run([ctx.SAMPLE_INPUTS[0],'{x']).error.indexOf('valid JSON')>-1);
T.truthy('missing assumptions still run',ctx.run([ctx.SAMPLE_INPUTS[0],'']).pre.length>0);
T.done();
