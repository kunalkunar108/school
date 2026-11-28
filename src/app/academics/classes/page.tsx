'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BookOpen, CalendarDays, GraduationCap, Plus, School, Users, X, Layers3, Pencil, Trash2 } from 'lucide-react';

type SchoolClass = { id: string; name: string; sections: string[]; subjects: string[]; classTeacher: string };
type Student = { id: string; name: string; className: string; section: string; status: string };
type Setup = { sessions: string[]; activeSession: string; classes: SchoolClass[] };
const storageKey = 'crescent-demo-academic-setup';
const initialClasses: SchoolClass[] = [
  { id:'nursery', name:'Nursery', sections:['A','B'], subjects:['English','Hindi','Numeracy','Art & Craft'], classTeacher:'Pooja Sharma' },
  { id:'lkg', name:'LKG', sections:['A','B'], subjects:['English','Hindi','Numeracy','Environmental Studies'], classTeacher:'Neha Verma' },
  { id:'ukg', name:'UKG', sections:['A','B'], subjects:['English','Hindi','Mathematics','Environmental Studies'], classTeacher:'Ritu Singh' },
  ...Array.from({length:12},(_,i)=>({ id:'class-'+(i+1), name:'Class '+(i+1), sections:['A','B','C'], subjects: i<5 ? ['English','Hindi','Mathematics','Environmental Studies','Computer'] : ['English','Hindi','Mathematics','Science','Social Science','Computer'], classTeacher:['Ananya Sharma','Rahul Kumar','Priya Das'][i%3] }))
];
const initialSetup: Setup = { sessions:['2025-2026','2026-2027','2027-2028'], activeSession:'2026-2027', classes:initialClasses };

export default function ClassesPage() {
  const [setup,setSetup]=useState<Setup>(initialSetup);
  const [students,setStudents]=useState<Student[]>([]);
  const [ready,setReady]=useState(false);
  const [activeTab,setActiveTab]=useState<'classes'|'subjects'|'sessions'>('classes');
  const [query,setQuery]=useState('');
  const [modal,setModal]=useState<'class'|'section'|'subject'|'session'|null>(null);
  const [selected,setSelected]=useState<SchoolClass|null>(null);
  const [value,setValue]=useState('');
  const [teacher,setTeacher]=useState('');
  useEffect(()=>{
    try { const raw=localStorage.getItem(storageKey); if(raw) setSetup({...initialSetup,...JSON.parse(raw)}); const sr=localStorage.getItem('crescent-demo-students'); if(sr) setStudents(JSON.parse(sr)); } catch { /* use sample setup */ }
    setReady(true);
  },[]);
  useEffect(()=>{if(ready)localStorage.setItem(storageKey,JSON.stringify(setup));},[setup,ready]);
  const visible=useMemo(()=>setup.classes.filter(c=>c.name.toLowerCase().includes(query.toLowerCase())),[setup.classes,query]);
  const allSubjects=useMemo(()=>[...new Set(setup.classes.flatMap(c=>c.subjects))].sort(),[setup.classes]);
  function openModal(kind:NonNullable<typeof modal>,cls?:SchoolClass){setSelected(cls||null);setValue('');setTeacher('');setModal(kind);}
  function submit(e:FormEvent){e.preventDefault();if(!value.trim())return;
    if(modal==='class') setSetup(s=>({...s,classes:[...s.classes,{id:'custom-'+Date.now(),name:value.trim(),sections:['A'],subjects:['English','Mathematics'],classTeacher:teacher.trim()||'Not assigned'}]}));
    if(modal==='section'&&selected&&!selected.sections.includes(value.trim().toUpperCase())) setSetup(s=>({...s,classes:s.classes.map(c=>c.id===selected.id?{...c,sections:[...c.sections,value.trim().toUpperCase()].sort()}:c)}));
    if(modal==='subject'&&selected&&!selected.subjects.some(x=>x.toLowerCase()===value.trim().toLowerCase())) setSetup(s=>({...s,classes:s.classes.map(c=>c.id===selected.id?{...c,subjects:[...c.subjects,value.trim()].sort()}:c)}));
    if(modal==='session'&&!setup.sessions.includes(value.trim())) setSetup(s=>({...s,sessions:[...s.sessions,value.trim()].sort(),activeSession:value.trim()}));
    setModal(null);
  }
  function removeClass(cls:SchoolClass){if(window.confirm('Remove '+cls.name+' from this demo academic setup?'))setSetup(s=>({...s,classes:s.classes.filter(c=>c.id!==cls.id)}));}
  function removeSubject(subject:string){if(window.confirm('Remove '+subject+' from every class?'))setSetup(s=>({...s,classes:s.classes.map(c=>({...c,subjects:c.subjects.filter(x=>x!==subject)}))}));}
  const countFor=(cls:SchoolClass)=>students.filter(s=>s.className===cls.name&&s.status==='Active').length;
  return <div className="content">
    <div className="page-heading"><div><div className="eyebrow">ACADEMIC FOUNDATION</div><h1 className="page-title">Classes & Academic Setup</h1><div className="page-subtitle">Configure academic sessions, class groups, sections and subjects for the school.</div></div><button className="primary-button" onClick={()=>openModal('class')}><Plus size={15}/> Add class</button></div>
    <div className="stats-grid">
      <div className="stat-card"><div className="stat-top">Class groups <span className="stat-icon" style={{background:'#edf2ff',color:'#416bd0'}}><School size={17}/></span></div><div className="stat-value">{setup.classes.length}</div><div className="stat-foot">Configured class levels</div></div>
      <div className="stat-card"><div className="stat-top">Sections <span className="stat-icon" style={{background:'#eaf8f2',color:'#15966b'}}><Layers3 size={17}/></span></div><div className="stat-value">{setup.classes.reduce((n,c)=>n+c.sections.length,0)}</div><div className="stat-foot">Across all classes</div></div>
      <div className="stat-card"><div className="stat-top">Subjects <span className="stat-icon" style={{background:'#fff5e5',color:'#bd8525'}}><BookOpen size={17}/></span></div><div className="stat-value">{allSubjects.length}</div><div className="stat-foot">Unique subject names</div></div>
      <div className="stat-card"><div className="stat-top">Academic session <span className="stat-icon" style={{background:'#f3edff',color:'#8057c8'}}><CalendarDays size={17}/></span></div><div className="stat-value" style={{fontSize:19}}>{setup.activeSession}</div><div className="stat-foot">Currently selected session</div></div>
    </div>
    <div className="academic-tabs" role="tablist">
      <button className={activeTab==='classes'?'selected':''} onClick={()=>setActiveTab('classes')}><School size={15}/> Classes & sections</button>
      <button className={activeTab==='subjects'?'selected':''} onClick={()=>setActiveTab('subjects')}><BookOpen size={15}/> Subjects</button>
      <button className={activeTab==='sessions'?'selected':''} onClick={()=>setActiveTab('sessions')}><CalendarDays size={15}/> Academic sessions</button>
    </div>
    {activeTab==='classes'&&<section className="panel student-directory">
      <div className="student-toolbar"><div><h2 className="panel-title">Class register</h2><div className="panel-subtitle">Manage class groups, sections and class teachers</div></div><label className="directory-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a class"/></label></div>
      <div className="table-wrap"><table className="data-table"><thead><tr><th>CLASS</th><th>SECTIONS</th><th>SUBJECTS</th><th>CLASS TEACHER</th><th>ACTIVE STUDENTS</th><th>ACTIONS</th></tr></thead><tbody>{visible.map(cls=><tr key={cls.id}><td><strong>{cls.name}</strong></td><td><div className="academic-chip-list">{cls.sections.map(sec=><span className="academic-chip" key={sec}>{sec}</span>)}<button className="mini-add" title="Add section" onClick={()=>openModal('section',cls)}><Plus size={12}/></button></div></td><td>{cls.subjects.length} subjects</td><td>{cls.classTeacher}</td><td><span className="student-count"><Users size={13}/>{countFor(cls)}</span></td><td><div className="row-actions"><button title="Add subject" aria-label="Add subject" onClick={()=>openModal('subject',cls)}><BookOpen size={14}/></button><button title="Remove class" aria-label="Remove class" onClick={()=>removeClass(cls)}><Trash2 size={14}/></button></div></td></tr>)}{!visible.length&&<tr><td colSpan={6}><div className="empty-table">No class groups match your search.</div></td></tr>}</tbody></table></div>
    </section>}
    {activeTab==='subjects'&&<section className="panel student-directory"><div className="student-toolbar"><div><h2 className="panel-title">Subject catalogue</h2><div className="panel-subtitle">Subjects assigned to each class group</div></div></div><div className="subject-grid">{allSubjects.map(subject=><div className="subject-card" key={subject}><div className="subject-symbol"><BookOpen size={17}/></div><div className="subject-card-name">{subject}</div><div className="subject-card-meta">{setup.classes.filter(c=>c.subjects.includes(subject)).length} class groups</div><button className="text-action" onClick={()=>removeSubject(subject)}>Remove from classes</button></div>)}</div><div className="panel-note">To add a subject, use the book icon in the relevant class row under Classes & sections.</div></section>}
    {activeTab==='sessions'&&<section className="panel"><div className="panel-heading"><div><h2 className="panel-title">Academic sessions</h2><div className="panel-subtitle">Choose the active school year or add a future session.</div></div><button className="primary-button" onClick={()=>openModal('session')}><Plus size={14}/> Add session</button></div><div className="session-list">{setup.sessions.map(session=><div className="session-row" key={session}><div className="session-icon"><CalendarDays size={17}/></div><div className="session-info"><strong>{session}</strong><span>{session===setup.activeSession?'Active academic session':'Available session'}</span></div>{session===setup.activeSession?<span className="status active">Active</span>:<button className="secondary-button" onClick={()=>setSetup(s=>({...s,activeSession:session}))}>Set active</button>}</div>)}</div></section>}
    <div className="panel" style={{marginTop:16,display:'flex',alignItems:'center',gap:12}}><GraduationCap size={20} color="#315fce"/><div><strong style={{fontSize:12}}>Connected to the student directory</strong><div className="panel-subtitle">Active student counts are calculated from saved student records. Class setup changes are stored in this browser.</div></div></div>
    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><form className="student-modal" onSubmit={submit}><div className="modal-heading"><div><h2>{modal==='class'?'Add class group':modal==='section'?'Add section to '+selected?.name:modal==='subject'?'Add subject to '+selected?.name:'Add academic session'}</h2><p>Changes are saved in this browser's demo data.</p></div><button type="button" className="icon-button" onClick={()=>setModal(null)}><X size={16}/></button></div><div className="form-grid"><label className="form-field full"><span>{modal==='class'?'Class name':modal==='section'?'Section name':modal==='subject'?'Subject name':'Session label'} *</span><input autoFocus required value={value} onChange={e=>setValue(e.target.value)} placeholder={modal==='class'?'e.g. Class 11 Commerce':modal==='section'?'e.g. D':modal==='subject'?'e.g. Sanskrit':'e.g. 2028-2029'}/></label>{modal==='class'&&<label className="form-field full"><span>Class teacher</span><input value={teacher} onChange={e=>setTeacher(e.target.value)} placeholder="Teacher name (optional)"/></label>}</div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(null)}>Cancel</button><button className="primary-button" type="submit">Save changes</button></div></form></div>}
  </div>;
}
