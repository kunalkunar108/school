'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, Clock3, Plus, Trash2, Pencil, X, Users, DoorOpen, AlertTriangle, Printer } from 'lucide-react';

type SchoolClass={id:string;name:string;sections:string[];subjects:string[];classTeacher:string};
type Setup={sessions:string[];activeSession:string;classes:SchoolClass[]};
type Staff={id:string;name:string;designation:string;department:string;status:string;classes:string[];subjects:string[]};
type Period={id:string;label:string;start:string;end:string;kind:'class'|'break'};
type Slot={id:string;day:string;periodId:string;className:string;section:string;subject:string;teacher:string;room:string};
const timetableKey='crescent-demo-timetable';
const periodsKey='crescent-demo-periods';
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const defaultPeriods:Period[]=[
{id:'p1',label:'Period 1',start:'08:00',end:'08:45',kind:'class'},
{id:'p2',label:'Period 2',start:'08:45',end:'09:30',kind:'class'},
{id:'break1',label:'Morning Break',start:'09:30',end:'09:50',kind:'break'},
{id:'p3',label:'Period 3',start:'09:50',end:'10:35',kind:'class'},
{id:'p4',label:'Period 4',start:'10:35',end:'11:20',kind:'class'},
{id:'break2',label:'Lunch Break',start:'11:20',end:'11:50',kind:'break'},
{id:'p5',label:'Period 5',start:'11:50',end:'12:35',kind:'class'},
{id:'p6',label:'Period 6',start:'12:35',end:'13:20',kind:'class'},
];
const seedStaff:Staff[]=[
{id:'t1',name:'Ananya Sharma',designation:'Principal',department:'Administration',status:'Active',classes:[],subjects:[]},
{id:'t2',name:'Pooja Sharma',designation:'Primary Teacher',department:'Teaching',status:'Active',classes:['Nursery'],subjects:['English','Hindi','Numeracy']},
{id:'t3',name:'Neha Verma',designation:'Primary Teacher',department:'Teaching',status:'Active',classes:['LKG'],subjects:['English','Hindi','Numeracy']},
{id:'t4',name:'Ritu Singh',designation:'Primary Teacher',department:'Teaching',status:'Active',classes:['UKG'],subjects:['English','Hindi','Mathematics']},
{id:'t5',name:'Rahul Kumar',designation:'Mathematics Teacher',department:'Teaching',status:'Active',classes:['Class 2','Class 4','Class 6'],subjects:['Mathematics']},
{id:'t6',name:'Priya Das',designation:'Science Teacher',department:'Teaching',status:'On leave',classes:['Class 7','Class 8'],subjects:['Science']},
{id:'t7',name:'Vikash Singh',designation:'English Teacher',department:'Teaching',status:'Active',classes:['Class 9','Class 10'],subjects:['English']},
{id:'t8',name:'Meera Gupta',designation:'Social Science Teacher',department:'Teaching',status:'Active',classes:['Class 9','Class 10'],subjects:['Social Science']},
];
const seedClasses:SchoolClass[]=[
{id:'c10',name:'Class 10',sections:['A','B'],subjects:['English','Hindi','Mathematics','Science','Social Science'],classTeacher:'Vikash Singh'},
{id:'c9',name:'Class 9',sections:['A','B'],subjects:['English','Hindi','Mathematics','Science','Social Science'],classTeacher:'Meera Gupta'},
{id:'c8',name:'Class 8',sections:['A','B'],subjects:['English','Hindi','Mathematics','Science','Social Science'],classTeacher:'Priya Das'},
];
const seedSlots:Slot[]=[
{id:'demo-01',day:'Monday',periodId:'p1',className:'Class 10',section:'A',subject:'English',teacher:'Vikash Singh',room:'Room 101'},
{id:'demo-02',day:'Monday',periodId:'p2',className:'Class 10',section:'A',subject:'Mathematics',teacher:'Rahul Kumar',room:'Room 101'},
{id:'demo-03',day:'Monday',periodId:'p4',className:'Class 10',section:'A',subject:'Social Science',teacher:'Meera Gupta',room:'Room 101'},
{id:'demo-04',day:'Tuesday',periodId:'p1',className:'Class 10',section:'A',subject:'English',teacher:'Vikash Singh',room:'Room 101'},
{id:'demo-05',day:'Tuesday',periodId:'p2',className:'Class 10',section:'A',subject:'Mathematics',teacher:'Rahul Kumar',room:'Room 101'},
{id:'demo-06',day:'Tuesday',periodId:'p4',className:'Class 10',section:'A',subject:'Social Science',teacher:'Meera Gupta',room:'Room 101'},
{id:'demo-07',day:'Monday',periodId:'p3',className:'Class 9',section:'A',subject:'English',teacher:'Vikash Singh',room:'Room 102'},
{id:'demo-08',day:'Monday',periodId:'p5',className:'Class 9',section:'A',subject:'Mathematics',teacher:'Rahul Kumar',room:'Room 102'},
{id:'demo-09',day:'Monday',periodId:'p6',className:'Class 9',section:'A',subject:'Social Science',teacher:'Meera Gupta',room:'Room 102'},
{id:'demo-10',day:'Tuesday',periodId:'p3',className:'Class 9',section:'A',subject:'English',teacher:'Vikash Singh',room:'Room 102'},
{id:'demo-11',day:'Tuesday',periodId:'p5',className:'Class 9',section:'A',subject:'Mathematics',teacher:'Rahul Kumar',room:'Room 102'},
];
const colors=['#edf3ff','#eaf8f2','#fff5e8','#f4edff','#eaf6fb','#fff0f0'];
const colorFor=(subject:string)=>colors[Math.abs(subject.split('').reduce((n,c)=>n+c.charCodeAt(0),0))%colors.length];
export default function TimetablePage(){
 const [classes,setClasses]=useState<SchoolClass[]>(seedClasses);
 const [staff,setStaff]=useState<Staff[]>(seedStaff);
 const [periods,setPeriods]=useState<Period[]>(defaultPeriods);
 const [slots,setSlots]=useState<Slot[]>([]);
 const [ready,setReady]=useState(false);
 const [view,setView]=useState<'class'|'teacher'>('class');
 const [selectedClass,setSelectedClass]=useState('Class 10');
 const [selectedSection,setSelectedSection]=useState('A');
 const [selectedTeacher,setSelectedTeacher]=useState('Vikash Singh');
 const [modal,setModal]=useState(false);
 const [editing,setEditing]=useState<string|null>(null);
 const [periodModal,setPeriodModal]=useState(false);
 const [periodDraft,setPeriodDraft]=useState<Period[]>(defaultPeriods);
 const [form,setForm]=useState({day:'Monday',periodId:'p1',className:'Class 10',section:'A',subject:'English',teacher:'Vikash Singh',room:'Room 101'});
 useEffect(()=>{
  try{const raw=localStorage.getItem('crescent-demo-academic-setup');if(raw){const p=JSON.parse(raw) as Setup;if(p.classes?.length){setClasses(p.classes);const initial=p.classes.find(c=>c.name==='Class 10')||p.classes[0];setSelectedClass(initial.name);setSelectedSection(initial.sections[0]||'A');}}}catch{}
  try{const raw=localStorage.getItem('crescent-demo-staff');if(raw){const p=JSON.parse(raw) as Staff[];if(p.length)setStaff(p);}}catch{}
  try{const raw=localStorage.getItem(timetableKey);if(raw)setSlots(JSON.parse(raw) as Slot[]);else setSlots(seedSlots);}catch{setSlots(seedSlots);}
  try{const raw=localStorage.getItem(periodsKey);if(raw)setPeriods(JSON.parse(raw) as Period[]);}catch{}
  setReady(true);
 },[]);
 useEffect(()=>{if(ready){localStorage.setItem(timetableKey,JSON.stringify(slots));localStorage.setItem(periodsKey,JSON.stringify(periods));}},[slots,periods,ready]);
 const classNames=classes.map(c=>c.name);
 const currentClass=classes.find(c=>c.name===selectedClass);
 const teachers=staff.filter(s=>s.department==='Teaching'&&s.status==='Active').map(s=>s.name);
 const subjects=currentClass?.subjects||[];
 const selectedSlots=useMemo(()=>slots.filter(s=>view==='class'?s.className===selectedClass&&s.section===selectedSection:s.teacher===selectedTeacher),[slots,view,selectedClass,selectedSection,selectedTeacher]);
 const occupiedPeriods=periods.filter(p=>p.kind==='class');
 const conflicts=(candidate:Slot,excludeId?:string)=>slots.filter(s=>s.id!==excludeId&&s.day===candidate.day&&s.periodId===candidate.periodId&&((s.teacher===candidate.teacher)||(s.className===candidate.className&&s.section===candidate.section)));
 const conflictList=modal?conflicts({...form,id:editing||'new'} as Slot,editing||undefined):[];
 function openNew(day='Monday',periodId='p1'){setEditing(null);const cls=classes.find(c=>c.name===selectedClass)||classes[0];const assignedTeacher=view==='teacher'?selectedTeacher:(staff.find(s=>s.name===cls?.classTeacher&&s.department==='Teaching'&&s.status==='Active')?.name||teachers[0]||'');setForm({day,periodId,className:cls?.name||'Class 10',section:cls?.sections[0]||'A',subject:cls?.subjects[0]||'English',teacher:assignedTeacher,room:'Room 101'});setModal(true);}
 function openEdit(slot:Slot){setEditing(slot.id);setForm({day:slot.day,periodId:slot.periodId,className:slot.className,section:slot.section,subject:slot.subject,teacher:slot.teacher,room:slot.room});setModal(true);}
 function saveSlot(e:FormEvent){e.preventDefault();const item:Slot={...form,id:editing||'slot-'+Date.now()};if(conflicts(item,editing||undefined).length){if(!window.confirm('There is a teacher or class clash. Save this timetable entry anyway?'))return;}setSlots(old=>editing?old.map(s=>s.id===editing?item:s):[...old,item]);setSelectedClass(item.className);setSelectedSection(item.section);setSelectedTeacher(item.teacher);setModal(false);}
 function deleteSlot(id:string){if(window.confirm('Remove this timetable entry?'))setSlots(old=>old.filter(s=>s.id!==id));}
 function copyDay(day:string){const existing=slots.filter(s=>s.day===day&&s.className===selectedClass&&s.section===selectedSection);if(!existing.length){window.alert('No periods to copy for this class and section.');return;}const next=slots.filter(s=>!(s.day==='Saturday'&&s.className===selectedClass&&s.section===selectedSection));setSlots([...next,...existing.map(s=>({...s,id:'slot-'+Date.now()+Math.random(),day:'Saturday'}))]);}
 function savePeriods(){setPeriods(periodDraft);setPeriodModal(false);}
 const totalEntries=slots.length;
 const uniqueTeachers=new Set(slots.map(s=>s.teacher)).size;
 const timetableByPeriod=(day:string,periodId:string)=>selectedSlots.find(s=>s.day===day&&s.periodId===periodId);
 return <div className="content">
  <div className="page-heading"><div><div className="eyebrow">ACADEMIC PLANNING</div><h1 className="page-title">Timetable Management</h1><div className="page-subtitle">Build weekly class schedules, assign teachers and rooms, and identify timetable conflicts.</div></div><button className="primary-button" onClick={()=>openNew()}><Plus size={15}/> Add period</button></div>
  <div className="stats-grid"><div className="stat-card"><div className="stat-top">Scheduled classes <span className="stat-icon" style={{background:'#edf2ff',color:'#416bd0'}}><CalendarDays size={17}/></span></div><div className="stat-value">{totalEntries}</div><div className="stat-foot">Weekly timetable entries</div></div><div className="stat-card"><div className="stat-top">Teaching staff allocated <span className="stat-icon" style={{background:'#eaf8f2',color:'#15966b'}}><Users size={17}/></span></div><div className="stat-value">{uniqueTeachers}</div><div className="stat-foot">Teachers with scheduled classes</div></div><div className="stat-card"><div className="stat-top">Teaching periods <span className="stat-icon" style={{background:'#fff5e5',color:'#bd8525'}}><Clock3 size={17}/></span></div><div className="stat-value">{occupiedPeriods.length}</div><div className="stat-foot">Configured periods per day</div></div><div className="stat-card"><div className="stat-top">Timetable conflicts <span className="stat-icon" style={{background:'#fff0ef',color:'#c34e4e'}}><AlertTriangle size={17}/></span></div><div className="stat-value">{slots.filter(s=>conflicts(s,s.id).length>0).length}</div><div className="stat-foot">Overlapping teacher or class assignments</div></div></div>
  <div className="timetable-toolbar panel"><div className="timetable-view-toggle"><button className={view==='class'?'selected':''} onClick={()=>setView('class')}>Class timetable</button><button className={view==='teacher'?'selected':''} onClick={()=>setView('teacher')}>Teacher timetable</button></div><div className="timetable-filters">{view==='class'?<><label><span>Class</span><select value={selectedClass} onChange={e=>{const c=classes.find(x=>x.name===e.target.value);setSelectedClass(e.target.value);setSelectedSection(c?.sections[0]||'A');}}>{classNames.map(c=><option key={c}>{c}</option>)}</select></label><label><span>Section</span><select value={selectedSection} onChange={e=>setSelectedSection(e.target.value)}>{(currentClass?.sections||['A']).map(s=><option key={s}>{s}</option>)}</select></label></>:<label className="teacher-search"><span>Teacher</span><select value={selectedTeacher} onChange={e=>setSelectedTeacher(e.target.value)}>{teachers.map(t=><option key={t}>{t}</option>)}</select></label>}<button className="secondary-button" onClick={()=>{setPeriodDraft(periods.map(p=>({...p})));setPeriodModal(true);}}> <Clock3 size={14}/> Period setup</button><button className="secondary-button" onClick={()=>window.print()}><Printer size={14}/> Print</button></div></div>
  <section className="panel timetable-panel"><div className="timetable-heading"><div><h2 className="panel-title">{view==='class'?selectedClass+' · Section '+selectedSection:selectedTeacher}</h2><p className="panel-subtitle">{view==='class'?'Weekly class schedule':'Weekly teacher allocation'} · Monday to Saturday</p></div><span className="timetable-count">{selectedSlots.length} scheduled periods</span></div><div className="timetable-scroll"><table className="timetable-grid"><thead><tr><th className="time-head">TIME</th>{days.map(d=><th key={d}>{d.toUpperCase()}</th>)}</tr></thead><tbody>{periods.map(p=><tr key={p.id} className={p.kind==='break'?'break-row':''}><td className="time-cell"><strong>{p.label}</strong><span>{p.start} – {p.end}</span></td>{days.map(day=>{const slot=timetableByPeriod(day,p.id);return <td key={day}>{p.kind==='break'?<div className="break-cell"><CoffeeIcon/> {p.label}</div>:slot?<div className="timetable-slot" style={{background:colorFor(slot.subject)}}><div className="slot-top"><strong>{slot.subject}</strong><div className="slot-actions"><button title="Edit" onClick={()=>openEdit(slot)}><Pencil size={11}/></button><button title="Delete" onClick={()=>deleteSlot(slot.id)}><Trash2 size={11}/></button></div></div><span>{view==='class'?slot.teacher:slot.className+' · '+slot.section}</span><small><DoorOpen size={10}/>{slot.room||'Room not set'}</small></div>:<button className="empty-slot" onClick={()=>{setForm(f=>({...f,day,periodId:p.id}));openNew(day,p.id);}}><Plus size={13}/><span>Add class</span></button>}</td>})}</tr>)}</tbody></table></div><div className="timetable-footer"><span><span className="legend-dot"/> Scheduled lesson</span><span><span className="legend-dot break-legend"/> Break / non-teaching time</span><span>Click an empty cell to schedule a lesson</span></div></section>
  <section className="panel timetable-conflicts"><div className="timetable-heading"><div><h2 className="panel-title">Conflict review</h2><p className="panel-subtitle">Detect teachers or class sections assigned to two places at the same time.</p></div></div>{slots.filter(s=>conflicts(s,s.id).length>0).length?<div className="conflict-list">{slots.filter(s=>conflicts(s,s.id).length>0).map(s=><div className="conflict-item" key={s.id}><AlertTriangle size={15}/><span><strong>{s.day}, {periods.find(p=>p.id===s.periodId)?.label}</strong> · {s.teacher} / {s.className} {s.section}</span><button onClick={()=>openEdit(s)}>Review</button></div>)}</div>:<div className="conflict-clear"> <span><span className="legend-dot clear-dot"/></span> No teacher or class-period conflicts detected.</div>}</section>
  <p className="exam-note">Timetable entries and period settings are saved in this browser only. Conflict warnings are advisory: the demo allows an override after confirmation. Teacher lists are based on active teaching staff.</p>
  {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="student-modal timetable-modal" onSubmit={saveSlot}><div className="modal-heading"><div><h2>{editing?'Edit timetable entry':'Schedule a class'}</h2><p>Allocate a subject, teacher and room to a period.</p></div><button type="button" className="icon-button" onClick={()=>setModal(false)}><X size={16}/></button></div><div className="form-grid"><label className="form-field"><span>Day *</span><select value={form.day} onChange={e=>setForm({...form,day:e.target.value})}>{days.map(d=><option key={d}>{d}</option>)}</select></label><label className="form-field"><span>Period *</span><select value={form.periodId} onChange={e=>setForm({...form,periodId:e.target.value})}>{occupiedPeriods.map(p=><option key={p.id} value={p.id}>{p.label} · {p.start}-{p.end}</option>)}</select></label><label className="form-field"><span>Class *</span><select value={form.className} onChange={e=>{const c=classes.find(x=>x.name===e.target.value);setForm({...form,className:e.target.value,section:c?.sections[0]||'A',subject:c?.subjects[0]||''});}}>{classNames.map(c=><option key={c}>{c}</option>)}</select></label><label className="form-field"><span>Section *</span><select value={form.section} onChange={e=>setForm({...form,section:e.target.value})}>{(classes.find(c=>c.name===form.className)?.sections||['A']).map(s=><option key={s}>{s}</option>)}</select></label><label className="form-field"><span>Subject *</span><select value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}>{(classes.find(c=>c.name===form.className)?.subjects||['English','Mathematics','Science']).map(s=><option key={s}>{s}</option>)}</select></label><label className="form-field"><span>Teacher *</span><select required value={form.teacher} onChange={e=>setForm({...form,teacher:e.target.value})}>{teachers.map(t=><option key={t}>{t}</option>)}</select></label><label className="form-field full"><span>Classroom / Room</span><input value={form.room} onChange={e=>setForm({...form,room:e.target.value})} placeholder="e.g. Room 101"/></label></div>{conflictList.length>0&&<div className="timetable-warning"><AlertTriangle size={15}/><div><strong>Scheduling conflict detected</strong><p>{conflictList.map(c=>c.teacher===form.teacher?'Teacher '+c.teacher+' is already assigned to '+c.className+' '+c.section:'Class '+c.className+' '+c.section+' already has '+c.subject).join('; ')}</p><small>You can cancel or confirm the override when saving.</small></div></div>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(false)}>Cancel</button><button className="primary-button" type="submit">Save timetable</button></div></form></div>}
  {periodModal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setPeriodModal(false)}}><div className="student-modal timetable-modal"><div className="modal-heading"><div><h2>Period & break setup</h2><p>Adjust the daily timetable structure.</p></div><button className="icon-button" onClick={()=>setPeriodModal(false)}><X size={16}/></button></div><div className="period-config-list">{periodDraft.map((p,i)=><div className="period-config-row" key={p.id}><input value={p.label} onChange={e=>setPeriodDraft(v=>v.map((x,j)=>j===i?{...x,label:e.target.value}:x))}/><label>Start<input type="time" value={p.start} onChange={e=>setPeriodDraft(v=>v.map((x,j)=>j===i?{...x,start:e.target.value}:x))}/></label><label>End<input type="time" value={p.end} onChange={e=>setPeriodDraft(v=>v.map((x,j)=>j===i?{...x,end:e.target.value}:x))}/></label><select value={p.kind} onChange={e=>setPeriodDraft(v=>v.map((x,j)=>j===i?{...x,kind:e.target.value as Period['kind']}:x))}><option value="class">Teaching</option><option value="break">Break</option></select><button className="icon-button" onClick={()=>setPeriodDraft(v=>v.filter((_,j)=>j!==i))}><Trash2 size={14}/></button></div>)}</div><div className="period-config-actions"><button className="secondary-button" onClick={()=>setPeriodDraft(v=>[...v,{id:'p-'+Date.now(),label:'New Period',start:'13:20',end:'14:00',kind:'class'}])}><Plus size={13}/> Add period</button><button className="primary-button" onClick={savePeriods}>Save period setup</button></div></div></div>}
 </div>;
}
function CoffeeIcon(){return <span className="break-symbol">☕</span>}
