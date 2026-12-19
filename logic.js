export const METRICS = [
  {id:'circleEntries',label:'Circle entries',hint:'Attacking access'},
  {id:'shots',label:'Shots on goal',hint:'Goal-bound attempts'},
  {id:'goals',label:'Goals',hint:'Score'},
  {id:'pcGoals',label:'PC goals',hint:'Goals scored from penalty corners'},
  {id:'penaltyCorners',label:'Penalty corners',hint:'PCs won'},
  {id:'defensiveTurnovers',label:'Defensive turnovers',hint:'Losses on own half'},
  {id:'offensiveTurnovers',label:'Offensive turnovers',hint:'Losses on attacking half'},
  {id:'highRecoveries',label:'High recoveries',hint:'Wins high up court'}
];

export function blankStats(){const q={};for(let i=1;i<=4;i++){q[i]={home:{},away:{}};for(const m of METRICS){q[i].home[m.id]=0;q[i].away[m.id]=0}}return q}
export function newMatch(meta={}){return{id:crypto.randomUUID(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),status:'active',appVersion:'1.3.0',meta,stats:blankStats(),events:[],rotation:null,notes:{1:{ourTeam:'',opponent:'',adjustments:'',observedPress:'unknown'},2:{ourTeam:'',opponent:'',adjustments:'',observedPress:'unknown'},3:{ourTeam:'',opponent:'',adjustments:'',observedPress:'unknown'},4:{ourTeam:'',opponent:'',adjustments:'',observedPress:'unknown'},halftime:''}}}
export function total(match,team,metric,quarters=[1,2,3,4]){return quarters.reduce((n,q)=>n+(Number(match.stats?.[q]?.[team]?.[metric])||0),0)}
export function derived(match,quarters=[1,2]){const h=(m)=>total(match,'home',m,quarters),a=(m)=>total(match,'away',m,quarters);return{
  circleToShotRate:h('circleEntries')?h('shots')/h('circleEntries'):null,
  shotConversion:h('shots')?h('goals')/h('shots'):null,
  defensiveTurnovers:h('defensiveTurnovers'),
  highRecoveryDelta:h('highRecoveries')-a('highRecoveries'),
  circleEntryDelta:h('circleEntries')-a('circleEntries'),
  penaltyCornerAgainst:a('penaltyCorners')
}}
export function compare(actual,operator,target){return operator==='lt'?actual<target:operator==='lte'?actual<=target:operator==='gt'?actual>target:operator==='gte'?actual>=target:operator==='eq'?actual===target:false}
export function recommendations(match,kb){const data=derived(match);return kb.rules.filter(r=>{const actual=data[r.metric];if(actual===null||actual===undefined)return false;if(r.minSample){const sample=r.metric==='circleToShotRate'?total(match,'home','circleEntries',[1,2]):total(match,'home','shots',[1,2]);if(sample<r.minSample)return false}return compare(actual,r.operator,r.value)}).map(r=>({...r,actual:data[r.metric],principles:(r.principleIds||[]).map(id=>kb.principles.find(p=>p.id===id)).filter(Boolean)})).sort((a,b)=>(b.priority||0)-(a.priority||0)).slice(0,3)}
export function csvRows(matches){const header=['match_id','date','opponent','venue','competition','status','quarter','team',...METRICS.map(m=>m.id),'our_team_notes','opponent_notes','tactical_adjustments'];const rows=[header];for(const match of matches){for(let q=1;q<=4;q++){const note=typeof match.notes?.[q]==='string'?{ourTeam:match.notes[q]}:(match.notes?.[q]||{});for(const team of ['home','away'])rows.push([match.id,match.meta.date||'',match.meta.opponent||'',match.meta.venue||'',match.meta.competition||'',match.status,q,team,...METRICS.map(m=>match.stats[q][team][m.id]||0),team==='home'?(note.ourTeam||''):'',team==='home'?(note.opponent||''):'',team==='home'?(note.adjustments||''):''])}}return rows}
export function toCsv(rows){return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')}
export function validateKnowledgeBase(kb){if(!kb||!Array.isArray(kb.rules)||!Array.isArray(kb.principles)||!Array.isArray(kb.sources))throw new Error('Knowledge base must contain sources, principles and rules arrays.');for(const r of kb.rules){if(!r.id||!r.metric||!['lt','lte','gt','gte','eq'].includes(r.operator)||typeof r.value!=='number')throw new Error(`Invalid rule: ${r.id||'unnamed'}`)}return kb}
export function validateBackup(backup){if(!backup||backup.format!=='h1-board-backup'||!Array.isArray(backup.matches))throw new Error('This is not a valid H1 Board backup.');for(const match of backup.matches){if(!match?.id||!match?.stats||!match?.meta)throw new Error('The backup contains an invalid match.')}if(backup.settings?.knowledgeBase)validateKnowledgeBase(backup.settings.knowledgeBase);return backup}
