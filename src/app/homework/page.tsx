'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BookOpen, CalendarDays, CheckCircle2, Clock3, Download, FileText, Plus, Printer, Search, Send, Trash2, X } from 'lucide-react';

type Student = { id:string; admissionNo:string; name:string; className:string; section:string; status:string };
type SchoolClass = { id:string; name:string; sections:string[]; subjects:string[] };
type Staff = { id:string; name:string; department:string; status:string; subjects:string[]; classes:string[] };
type Submission = { studentId:string; studentName:string; admissionNo:string; status:'Not Submitted'|'Submitted'|'Late'|'Reviewed'; submittedOn:string; marks:string; feedback:string };
type Assignment = { id:string; title:string; description:string; className:string; section:string; subject:string; teacher:string; assignedDate:string; dueDate:string; type:string; priority:string; submissions:Submission[] };
type FormData = { title:string; description:string; className:string; section:string; subject:string; teacher:string; assignedDate:string; dueDate:string; type:string; priority:string };
const KEY='crescent-demo-homework';
const STUDENTS_KEY='crescent-demo-students';
const ACADEMIC_KEY='crescent-demo-academic-setup';
const STAFF_KEY='crescent-demo-staff';
const sampleStudents:Student[]=[
{id:'1',admissionNo:'CPS2026001',name:'Aarav Kumar',className:'Class 10',section:'A',status:'Active'},
{id:'2',admissionNo:'CPS2026002',name:'Ananya Singh',className:'Class 8',section:'B',status:'Active'},
{id:'3',admissionNo:'CPS2026003',name:'Vivaan Sharma',className:'Class 12',section:'A',status:'Active'},
{id:'4',admissionNo:'CPS2026004',name:'Diya Kumari',className:'Class 6',section:'C',status:'Active'},
{id:'5',admissionNo:'CPS2026005',name:'Aditya Verma',className:'Class 9',section:'A',status:'Active'},
{id:'6',admissionNo:'CPS2026006',name:'Isha Gupta',className:'Class 5',section:'B',status:'Active'},
{id:'7',admissionNo:'CPS2026007',name:'Reyansh Das',className:'Class 7',section:'A',status:'Inactive'},
{id:'8',admissionNo:'CPS2026008',name:'Saanvi Patel',className:'Class 11',section:'B',status:'Active'},
{id:'9',admissionNo:'CPS2026009',name:'Arjun Sinha',className:'Class 4',section:'A',status:'Active'},
{id:'10',admissionNo:'CPS2026010',name:'Myra Roy',className:'Class 3',section:'C',status:'Active'},
];
const fallbackClasses:SchoolClass[]=['Nursery','LKG','UKG',...Array.from({length:12},(_,i)=>'Class '+(i+1))].map((name,i)=>({id:String(i),name,sections:['A','B','C'],subjects:['English','Hindi','Mathematics','Science','Social Science','Computer']}));
const fallbackStaff:Staff[]=[{id:'t1',name:'Ananya Sharma',department:'Administration',status:'Active',subjects:[],classes:[]},{id:'t2',name:'Rahul Kumar',department:'Teaching',status:'Active',subjects:['Mathematics'],classes:['Class 9','Class 10']},{id:'t3',name:'Priya Das',department:'Teaching',status:'Active',subjects:['Science'],classes:['Class 7','Class 8']},{id:'t4',name:'Meera Gupta',department:'Teaching',status:'Active',subjects:['English'],classes:['Class 9','Class 10']}];
const today=()=>new Date().toISOString().slice(0,10);
const initialForm=():FormData=>({title:'',description:'',className:'Class 10',section:'A',subject:'Mathematics',teacher:'Rahul Kumar',assignedDate:today(),dueDate:today(),type:'Homework',priority:'Normal'});
const seedAssignments:Assignment[]=[
{id:'hw-1',title:'Quadratic Equations – Practice Set',description:'Complete exercise 4.2, questions 1–10. Show all working steps in your notebook.',className:'Class 10',section:'A',subject:'Mathematics',teacher:'Rahul Kumar',assignedDate:today(),dueDate:today(),type:'Homework',priority:'High',submissions:[
{studentId:'1',studentName:'Aarav Kumar',admissionNo:'CPS2026001',status:'Reviewed',submittedOn:today(),marks:'9',feedback:'Correct method. Check the final sign.'},
{studentId:'5',studentName:'Aditya Verma',admissionNo:'CPS2026005',status:'Submitted',submittedOn:today(),marks:'',feedback:''},
{studentId:'11',studentName:'Riya Sinha',admissionNo:'CPS2026011',status:'Not Submitted',submittedOn:'',marks:'',feedback:''},
]},
{id:'hw-2',title:'Science: Human Eye Diagram',description:'Draw and label a neat diagram of the human eye. Write the function of each part.',className:'Class 9',section:'A',subject:'Science',teacher:'Priya Das',assignedDate:today(),dueDate:today(),type:'Assignment',priority:'Normal',submissions:[
{studentId:'5',studentName:'Aditya Verma',admissionNo:'CPS2026005',status:'Late',submittedOn:today(),marks:'',feedback:''},
]},
{id:'hw-3',title:'English – Reading Comprehension',description:'Read the passage from chapter 6 and answer the five questions in complete sentences.',className:'Class 8',section:'B',subject:'English',teacher:'Meera Gupta',assignedDate:today(),dueDate:today(),type:'Homework',priority:'Low',submissions:[
{studentId:'2',studentName:'Ananya Singh',admissionNo:'CPS2026002',status:'Reviewed',submittedOn:today(),marks:'10',feedback:'Well written.'},
]},
]};
function makeSubmissions(list:Student[],className:string,section:string):Submission[]{return list.filter(s=>s.status==='Active'&&s.className===className&&s.section===section).map(s=>({studentId:s.id,studentName:s.name,admissionNo:s.admissionNo,status:'Not Submitted',submittedOn:'',marks:'',feedback:''}));}
function downloadCsv(rows:string[][],name:string){const csv=rows.map(row=>row.map(cell=>'"'+String(cell).replace(/"/g,'""')+'"').join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}

export default function HomeworkPage(){
 const [assignments,setAssignments]=useState<Assignment[]>(seedAssignments);
 const [students,setStudents]=useState<Student[]>(sampleStudents);
 const [classes,setClasses]=useState<SchoolClass[]>(fallbackClasses);
 const [staff,setStaff]=useState<Staff[]>(fallbackStaff);
 const [ready,setReady]=useState(false);
 const [query,setQuery]=useState('');
 const [classFilter,setClassFilter]=useState('All classes');
 const [statusFilter,setStatusFilter]=useState('All statuses');
 const [active,setActive]=useState<string|null>(null);
 const [modal,setModal]=useState(false);
 const [editing,setEditing]=useState<string|null>(null);
 const [form,setForm]=useState<FormData>(initialForm());
 useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw)setAssignments(JSON.parse(raw));const sr=localStorage.getItem(STUDENTS_KEY);if(sr)setStudents(JSON.parse(sr));const ar=localStorage.getItem(ACADEMIC_KEY);if(ar){const parsed=JSON.parse(ar);if(parsed.classes?.length)setClasses(parsed.classes);}const tr=localStorage.getItem(STAFF_KEY);if(tr){const parsed=JSON.parse(tr);if(parsed.length)setStaff(parsed);}}catch{/* keep sample data */}setReady(true);},[]);
 useEffect(()=>{if(ready)localStorage.setItem(KEY,JSON.stringify(assignments));},[assignments,ready]);
 const current=assignments.find(a=>a.id===active)||null;
 const filtered=useMemo(()=>assignments.filter(a=>(!query||[a.title,a.subject,a.teacher,a.className].join(' ').toLowerCase().includes(query.toLowerCase()))&&(classFilter==='All classes'||a.className===classFilter)&&(statusFilter==='All statuses'||(statusFilter==='Overdue'?a.dueDate<today()&&a.submissions.some(s=>s.status==='Not Submitted'):a.submissions.some(s=>s.status===statusFilter)))),[assignments,query,classFilter,statusFilter]);
 const totals=useMemo(()=>assignments.reduce((acc,a)=>{acc.total++;acc.pending+=a.submissions.filter(s=>s.status==='Not Submitted').length;acc.submitted+=a.submissions.filter(s=>s.status==='Submitted'||s.status==='Late').length;acc.reviewed+=a.submissions.filter(s=>s.status==='Reviewed').length;acc.overdue+=a.dueDate<today()?a.submissions.filter(s=>s.status==='Not Submitted').length:0;return acc;},{total:0,pending:0,submitted:0,reviewed:0,overdue:0}),[assignments]);
 const classItem=classes.find(c=>c.name===form.className);
 const teachers=staff.filter(s=>s.department==='Teaching'&&s.status==='Active');
 function openNew(){setEditing(null);setForm(initialForm());setModal(true);}
 function openEdit(a:Assignment){setEditing(a.id);setForm({title:a.title,description:a.description,className:a.className,section:a.section,subject:a.subject,teacher:a.teacher,assignedDate:a.assignedDate,dueDate:a.dueDate,type:a.type,priority:a.priority});setModal(true);}
 function save(e:FormEvent){e.preventDefault();const existing=assignments.find(a=>a.id===editing);const next:Assignment={...form,id:editing||'hw-'+Date.now(),submissions:existing?existing.submissions:makeSubmissions(students,form.className,form.section)};setAssignments(list=>editing?list.map(a=>a.id===editing?next:a):[next,...list]);setActive(next.id);setModal(false);}
 function remove(a:Assignment){if(window.confirm('Delete this assignment and its demo submission records?')){setAssignments(list=>list.filter(x=>x.id!==a.id));if(active===a.id)setActive(null);}}
 function updateSubmission(studentId:string,patch:Partial<Submission>){if(!current)return;setAssignments(list=>list.map(a=>a.id!==current.id?a:{...a,submissions:a.submissions.map(s=>s.studentId===studentId?{...s,...patch}:s)}));}
 function exportList(){downloadCsv([['Title','Class','Section','Subject','Teacher','Assigned','Due','Type','Priority','Not submitted','Submitted','Reviewed'],...filtered.map(a=>[a.title,a.className,a.section,a.subject,a.teacher,a.assignedDate,a.dueDate,a.type,a.priority,String(a.submissions.filter(s=>s.status==='Not Submitted').length),String(a.submissions.filter(s=>s.status==='Submitted'||s.status==='Late').length),String(a.submissions.filter(s=>s.status==='Reviewed').length)])],'homework-register.csv');}
 const selectedClass=classes.find(c=>c.name===form.className);
 return <div className="content homework-page">
  <div className="page-heading"><div><div className="eyebrow">ACADEMIC WORKFLOW</div><h1 className="page-title">Homework & Assignments</h1><div className="page-subtitle">Create classwork, track student submissions and review performance.</div></div><button className="primary-button" onClick={openNew}><Plus size={15}/> Create assignment</button></div>
  <div className="stats-grid homework-stats">
   <div className="stat-card"><div className="stat-top">Assignments <span className="stat-icon" style={{background:'#edf2ff',color:'#416bd0'}}><BookOpen size={17}/></span></div><div className="stat-value">{totals.total}</div><div className="stat-foot">Created in this demo</div></div>
   <div className="stat-card"><div className="stat-top">Awaiting submission <span className="stat-icon" style={{background:'#fff5e5',color:'#bd8525'}}><Clock3 size={17}/></span></div><div className="stat-value">{totals.pending}</div><div className="stat-foot">Student submissions pending</div></div>
   <div className="stat-card"><div className="stat-top">Submitted <span className="stat-icon" style={{background:'#edf3ff',color:'#315fce'}}><Send size={17}/></span></div><div className="stat-value">{totals.submitted}</div><div className="stat-foot">Including late submissions</div></div>
   <div className="stat-card"><div className="stat-top">Reviewed <span className="stat-icon" style={{background:'#eaf8f2',color:'#15966b'}}><CheckCircle2 size={17}/></span></div><div className="stat-value">{totals.reviewed}</div><div className="stat-foot">{totals.overdue} overdue and not submitted</div></div>
  </div>
  <section className="panel homework-toolbar">
   <div className="homework-filters"><label className="directory-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search assignment, subject or teacher"/></label><label className="filter-select"><select value={classFilter} onChange={e=>setClassFilter(e.target.value)}><option>All classes</option>{classes.map(c=><option key={c.id}>{c.name}</option>)}</select></label><label className="filter-select"><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>All statuses</option><option>Not Submitted</option><option>Submitted</option><option>Late</option><option>Reviewed</option><option>Overdue</option></select></label><button className="secondary-button" onClick={exportList}><Download size={14}/> Export CSV</button><button className="secondary-button" onClick={()=>window.print()}><Printer size={14}/> Print register</button></div>
  </section>
  <div className="homework-layout">
   <section className="panel homework-list-panel"><div className="panel-heading"><div><h2 className="panel-title">Assignment register</h2><div className="panel-subtitle">{filtered.length} of {assignments.length} assignments</div></div></div>
    <div className="homework-list">{filtered.map(a=>{const pending=a.submissions.filter(s=>s.status==='Not Submitted').length;const done=a.submissions.filter(s=>s.status!=='Not Submitted').length;return <button key={a.id} className={'homework-card '+(active===a.id?'selected':'')} onClick={()=>setActive(a.id)}><div className="homework-card-top"><span className="homework-subject">{a.subject}</span><span className={'priority-pill '+a.priority.toLowerCase()}>{a.priority}</span></div><strong>{a.title}</strong><p>{a.className} · Section {a.section} · {a.type}</p><div className="homework-card-bottom"><span><CalendarDays size={12}/> Due {a.dueDate}</span><span>{done}/{a.submissions.length} received</span></div><div className="homework-progress"><span style={{width:(a.submissions.length?done/a.submissions.length*100:0)+'%'}}/></div><small>{pending} pending · {a.teacher}</small></button>})}{!filtered.length&&<div className="empty-table">No assignments match these filters.</div>}</div>
   </section>
   <section className="panel homework-detail-panel">
    {current?<><div className="homework-detail-head"><div><div className="eyebrow">{current.type.toUpperCase()} · {current.subject.toUpperCase()}</div><h2 className="panel-title">{current.title}</h2><p>{current.className} · Section {current.section} · {current.teacher}</p></div><div className="row-actions"><button title="Edit assignment" onClick={()=>openEdit(current)}><FileText size={15}/></button><button title="Delete assignment" onClick={()=>remove(current)}><Trash2 size={15}/></button></div></div><div className="homework-description">{current.description||'No additional instructions provided.'}<div className="homework-dates"><span>Assigned <strong>{current.assignedDate}</strong></span><span>Due <strong>{current.dueDate}</strong></span></div></div><div className="homework-roster-head"><div><h3>Student submissions</h3><p>Update status, marks and teacher feedback.</p></div><span>{current.submissions.filter(s=>s.status==='Reviewed').length}/{current.submissions.length} reviewed</span></div>
     <div className="table-wrap"><table className="data-table homework-table"><thead><tr><th>STUDENT</th><th>STATUS</th><th>SUBMITTED</th><th>MARKS</th><th>FEEDBACK</th></tr></thead><tbody>{current.submissions.map(s=><tr key={s.studentId}><td><div className="student-name">{s.studentName}</div><div className="student-id">{s.admissionNo}</div></td><td><select className="homework-status-select" value={s.status} onChange={e=>updateSubmission(s.studentId,{status:e.target.value as Submission['status'],submittedOn:e.target.value==='Not Submitted'?'':s.submittedOn||today()})}><option>Not Submitted</option><option>Submitted</option><option>Late</option><option>Reviewed</option></select></td><td>{s.submittedOn||'—'}</td><td><input className="homework-mark-input" type="number" min="0" value={s.marks} placeholder="—" onChange={e=>updateSubmission(s.studentId,{marks:e.target.value})}/></td><td><input className="homework-feedback-input" value={s.feedback} placeholder="Add feedback" onChange={e=>updateSubmission(s.studentId,{feedback:e.target.value})}/></td></tr>)}</tbody></table>{!current.submissions.length&&<div className="empty-table">No active students found for this class and section. Add students in the Students module.</div>}</div>
     <div className="homework-detail-foot"><span><CheckCircle2 size={13}/> Changes save automatically in this browser</span><button className="secondary-button" onClick={()=>downloadCsv([['Student','Admission No','Status','Submitted On','Marks','Feedback'],...current.submissions.map(s=>[s.studentName,s.admissionNo,s.status,s.submittedOn,s.marks,s.feedback])],'assignment-submissions.csv')}><Download size={13}/> Export submissions</button></div>
    </>:<div className="homework-empty-detail"><div className="homework-empty-icon"><BookOpen size={24}/></div><h2>Select an assignment</h2><p>Choose an assignment from the register to review student submissions, record marks and add feedback.</p><button className="primary-button" onClick={openNew}><Plus size={14}/> Create assignment</button></div>}
   </section>
  </div>
  {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false);}}><form className="student-modal homework-modal" onSubmit={save}><div className="modal-heading"><div><h2>{editing?'Edit assignment':'Create assignment'}</h2><p>Choose a class, subject, teacher and due date.</p></div><button type="button" className="icon-button" onClick={()=>setModal(false)}><X size={16}/></button></div><div className="form-grid">
   <label className="form-field full"><span>Assignment title *</span><input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Chapter 5 – Exercise questions"/></label>
   <label className="form-field full"><span>Instructions</span><textarea rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe the work students need to complete"/></label>
   <label className="form-field"><span>Class *</span><select value={form.className} onChange={e=>{const c=classes.find(x=>x.name===e.target.value);setForm({...form,className:e.target.value,section:c?.sections[0]||'A',subject:c?.subjects[0]||'English'});}}>{classes.map(c=><option key={c.id}>{c.name}</option>)}</select></label>
   <label className="form-field"><span>Section *</span><select value={form.section} onChange={e=>setForm({...form,section:e.target.value})}>{(selectedClass?.sections||['A']).map(s=><option key={s}>{s}</option>)}</select></label>
   <label className="form-field"><span>Subject *</span><select value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}>{(selectedClass?.subjects||['English']).map(s=><option key={s}>{s}</option>)}</select></label>
   <label className="form-field"><span>Assigned teacher *</span><select value={form.teacher} onChange={e=>setForm({...form,teacher:e.target.value})}>{teachers.map(t=><option key={t.id}>{t.name}</option>)}{!teachers.length&&<option>{form.teacher}</option>}</select></label>
   <label className="form-field"><span>Assigned date *</span><input required type="date" value={form.assignedDate} onChange={e=>setForm({...form,assignedDate:e.target.value})}/></label>
   <label className="form-field"><span>Due date *</span><input required type="date" min={form.assignedDate} value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label>
   <label className="form-field"><span>Work type</span><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option>Homework</option><option>Assignment</option><option>Project</option><option>Classwork</option></select></label>
   <label className="form-field"><span>Priority</span><select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Normal</option><option>High</option></select></label>
  </div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(false)}>Cancel</button><button type="submit" className="primary-button"><Plus size={14}/>{editing?'Save changes':'Create assignment'}</button></div></form></div>}
 </div>;
}
