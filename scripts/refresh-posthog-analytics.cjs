const fs = require('node:fs');
const host = (process.env.POSTHOG_HOST || 'https://us.posthog.com').replace(/\/+$/, '');
const projectId = process.env.POSTHOG_PROJECT_ID || '831885';
const apiKey = process.env.POSTHOG_PERSONAL_API_KEY;
const output = 'analytics/traffic.json';
async function main() {
  fs.mkdirSync('analytics', { recursive: true });
  if (!apiKey) { fs.writeFileSync(output, JSON.stringify({ configured: false, fetched_at: new Date().toISOString() }, null, 2)); console.log('PostHog secret absent; deployed safe placeholder snapshot.'); return; }
  if (!/^\d+$/.test(projectId)) throw new Error('POSTHOG_PROJECT_ID must be numeric.');
  async function query(hogql) {
    const response = await fetch(`${host}/api/projects/${projectId}/query/`, { method:'POST', headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'}, body:JSON.stringify({query:{kind:'HogQLQuery',query:hogql}}) });
    if (!response.ok) throw new Error(`PostHog API HTTP ${response.status}: ${(await response.text()).slice(0,300)}`);
    return response.json();
  }
  const [summary,daily,sections,active7,active30]=await Promise.all([
    query("SELECT count(), uniq(distinct_id), uniqIf(person_id, person_id IS NOT NULL) FROM events WHERE event = '$pageview'"),
    query("SELECT toDate(timestamp), count(), uniq(distinct_id) FROM events WHERE event = '$pageview' AND timestamp >= toStartOfDay(now()) - INTERVAL 6 DAY GROUP BY toDate(timestamp) ORDER BY toDate(timestamp)"),
    query("SELECT properties.section, count() FROM events WHERE event = 'page_view' AND timestamp >= now() - INTERVAL 30 DAY GROUP BY properties.section ORDER BY count() DESC LIMIT 20"),
    query("SELECT uniq(distinct_id) FROM events WHERE event = '$pageview' AND timestamp >= now() - INTERVAL 7 DAY"),
    query("SELECT uniq(distinct_id) FROM events WHERE event = '$pageview' AND timestamp >= now() - INTERVAL 30 DAY")
  ]);
  const row=summary.results?.[0]||[0,0,0],week=active7.results?.[0]||[0],active=active30.results?.[0]||[0];
  fs.writeFileSync(output,JSON.stringify({configured:true,source:'PostHog',fetched_at:new Date().toISOString(),page_views:Number(row[0]||0),unique_visitors:Number(row[1]||0),identified_visitors:Number(row[2]||0),active_7d:{unique_visitors:Number(week[0]||0)},active_30d:{unique_visitors:Number(active[0]||0)},daily:(daily.results||[]).map(x=>({day:String(x[0]),page_views:Number(x[1]||0),unique_visitors:Number(x[2]||0)})),sections:(sections.results||[]).map(x=>({section:String(x[0]||'Other'),views:Number(x[1]||0)}))},null,2));
  console.log('PostHog aggregate analytics snapshot generated.');
}
main().catch(e=>{console.error(e);process.exit(1);});
