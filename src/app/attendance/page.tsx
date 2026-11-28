'use client';

import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CalendarDays, Check, CheckCheck, Clock3, Download, Search, Users, XCircle } from 'lucide-react';

type Student = { id:string; admissionNo:string; name:string; className:string; section:string; guardian:string; status:'Active'|'Inactive' };
type SchoolClass = { id:string; name:string; sections:string[]; subjects:string[]; classTeacher:string };
type Setup = { sessions:string[]; activeSession:string; classes:SchoolClass[] };
type Mark = 'Present'|'Absent'|'Late';
type AttendanceRecord = { studentId:string; date:string; className:string; section:string; status:Mark; note:string };
const studentsKey='crescent-demo-students';
const setupKey='crescent-demo-academic-setup';
const attendanceKey='crescent-demo-attendance';
const sampleStudents:Student[]=[
 {id:'1',admissionNo:'CPS2026001',name:'Aarav Kumar',className:'Class 10',section:'A',guardian:'Rajesh Kumar',status:'Active'},
 {id:'2',admissionNo:'CPS2026002',name:'Ananya Singh',className:'Class 8',section:'B',guardian:'Amit Singh',status:'Active'},
 {id:'3',admissionNo:'CPS2026003',name:'Vivaan Sharma',className:'Class 12',section:'A',guardian:'Manoj Sharma',status:'Active'},
 {id:'4',admissionNo:'CPS2026004',name:'Diya Kumari',className:'Class 6',section:'C',guardian:'Sunil Kumar',status:'Active'},
 {id:'5',admissionNo:'CPS2026005',name:'Aditya Verma',className:'Class 9',section:'A',guardian:'Rakesh Verma',status:'Active'},
 {id:'6',admissionNo:'CPS2026006',name:'Isha Gupta',className:'Class 5',section:'B',guardian:'Pankaj Gupta',status:'Active'},
 {id:'7',admissionNo:'CPS2026007',name:'Reyansh Das',className:'Class 7',section:'A',guardian:'Sanjay Das',status:'Inactive'},
 {id:'8',admissionNo:'CPS2026008',name:'Saanvi Patel',className:'Class 11',section:'B',guardian:'Nitin Patel',status:'Active'},
 {id:'9',admissionNo:'CPS2026009',name:'Arjun Sinha',className:'Class 4',section:'A',guardian:'Deepak Sinha',status:'Active'},
 {id:'10',admissionNo:'CPS2026010',name:'Myra Roy',className:'Class 3',section:'C',guardian:'Aakash Roy',status:'Active'},
];
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};

export default function AttendancePage(){
 const [students,setStudents]=useState<Student[]>(sampleStudents);
 const [classes,setClasses]=useState<SchoolClass[]>([]);
 const [records,setRecords]=useState<AttendanceRecord[]>([]);
 const [ready,setReady]=useState(false);
 const [date,setDate]=useState(today);
 const [className,setClassName]=useState('Class 10');
 const [section,setSection]=useState('A');
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('All');
 const [savedMessage,setSavedMessage]=useState(false);
 useEffect(()=>{
  try{
   const rawStudents=localStorage.getItem(studentsKey);if(rawStudents)setStudents(JSON.parse(rawStudents));
   const rawSetup=localStorage.getItem(setupKey);if(rawSetup){const setup=JSON.parse(rawSetup) as Setup;setClasses(setup.classes||[]);if(setup.classes?.length){setClassName(setup.classes.some(c=>c.name==='Class 10')?'Class 10':setup.classes[0].name);}}
   const rawRecords=localStorage.getItem(attendanceKey);if(rawRecords)setRecords(JSON.parse(rawRecords));
  }catch{/* retain sample data */}
  setReady(true);
 },[]);
 useEffect(()=>{if(ready)localStorage.setItem(attendanceKey,JSON.stringify(records));},[records,ready]);
 const classNames=useMemo(()=>classes.length?classes.map(c=>c.name):[...new Set(students.map(s=>s.className))].sort(),[classes,students]);
 const selectedClass=classes.find(c=>c.name===className);
 const sections=selectedClass?.sections?.length?selectedClass.sections:[...new Set(students.filter(s=>s.className===className).map(s=>s.section))].sort();
 useEffect(()=>{if(sections.length&&!sections.includes(section))setSection(sections[0]);},[className,classes,students]);
 const roster=useMemo(()=>students.filter(s=>s.status==='Active'&&s.className===className&&s.section===section),[students,className,section]);
 const dayRecords=useMemo(()=>records.filter(r=>r.date===date&&r.className===className&&r.section===section),[records,date,className,section]);
 const statusFor=(id:string):Mark|''=>dayRecords.find(r=>r.studentId===id)?.status||'';
 const counts={present:dayRecords.filter(r=>r.status==='Present').length,absent:dayRecords.filter(r=>r.status==='Absent').length,late:dayRecords.filter(r=>r.status==='Late').length};
 const marked=dayRecords.length;
 const filtered=roster.filter(s=>(!query||[s.name,s.admissionNo,s.guardian].some(v=>v.toLowerCase().includes(query.toLowerCase())))&&(filter==='All'||(filter==='Unmarked'?!statusFor(s.id):statusFor(s.id)===filter)));
 function setMark(student:Student,status:Mark){
  setSavedMessage(false);
  setRecords(current=>{const next=current.filter(r=>!(r.studentId===student.id&&r.date===date));return [...next,{studentId:student.id,date,className,section,status,note:''}];});
 }
 function markAll(status:Mark){setSavedMessage(false);setRecords(current=>[...current.filter(r=>!(r.date===date&&r.className===className&&r.section===section)),...roster.map(s=>({studentId:s.id,date,className,section,status,note:''}))]);}
 function clearAttendance(){if(!window.confirm('Clear all attendance marks for this class, section and date?'))return;setRecords(current=>current.filter(r=>!(r.date===date&&r.className===className&&r.section===section)));setSavedMessage(false);}
 function saveAttendance(){setSavedMessage(true);}
 function exportCsv(){
  const rows=[['Date','Class','Section','Admission No','Student Name','Status'],...roster.map(s=>[date,className,section,s.admissionNo,s.name,statusFor(s.id)||'Not marked'])];
  const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='attendance-'+date+'-'+className.replace(/\s/g,'-')+'-'+section+'.csv';a.click();URL.revokeObjectURL(url);
 }
 return <div className="content">
  <div className="page-heading"><div><div className="eyebrow">ACADEMIC OPERATIONS</div><h1 className="page-title">Student Attendance</h1><div className="page-subtitle">Take daily class-wise attendance and review attendance status.</div></div><button className="secondary-button" onClick={exportCsv} disabled={!roster.length}><Download size={14}/> Export CSV</button></div>
  <div className="attendance-controls panel">
   <label className="form-field"><span><CalendarDays size={13}/> Attendance date</span><input type="date" value={date} max={today()} onChange={e=>{setDate(e.target.value);setSavedMessage(false);}}/></label>
   <label className="form-field"><span>Class</span><select value={className} onChange={e=>{setClassName(e.target.value);setSavedMessage(false);}}>{classNames.map(c=><option key={c}>{c}</option>)}</select></label>
   <label className="form-field"><span>Section</span><select value={section} onChange={e=>{setSection(e.target.value);setSavedMessage(false);}}>{sections.map(s=><option key={s}>{s}</option>)}</select></label>
   <div className="attendance-teacher"><span>Class teacher</span><strong>{selectedClass?.classTeacher||'Not assigned'}</strong></div>
  </div>
  <div className="stats-grid attendance-stats">
   <div className="stat-card"><div className="stat-top">Total students <span className="stat-icon" style={{background:'#edf2ff',color:'#416bd0'}}><Users size={17}/></span></div><div className="stat-value">{roster.length}</div><div className="stat-foot">Active students in this section</div></div>
   <div className="stat-card"><div className="stat-top">Present <span className="stat-icon" style={{background:'#eaf8f2',color:'#15966b'}}><Check size={17}/></span></div><div className="stat-value">{counts.present}</div><div className="stat-foot">Marked present</div></div>
   <div className="stat-card"><div className="stat-top">Absent <span className="stat-icon" style={{background:'#fff0ef',color:'#c34e4e'}}><XCircle size={17}/></span></div><div className="stat-value">{counts.absent}</div><div className="stat-foot">Marked absent</div></div>
   <div className="stat-card"><div className="stat-top">Late <span className="stat-icon" style={{background:'#fff5e5',color:'#bd8525'}}><Clock3 size={17}/></span></div><div className="stat-value">{counts.late}</div><div className="stat-foot">{marked} of {roster.length} marked</div></div>
  </div>
  <section className="panel attendance-register">
   <div className="attendance-register-head"><div><h2 className="panel-title">Daily attendance register</h2><div className="panel-subtitle">{className} · Section {section} · {new Date(date+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div><div className="attendance-bulk"><button className="attendance-bulk-present" onClick={()=>markAll('Present')} disabled={!roster.length}><CheckCheck size={14}/> Mark all present</button><button className="secondary-button" onClick={clearAttendance} disabled={!marked}>Clear marks</button></div></div>
   <div className="attendance-list-toolbar"><label className="directory-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search student or admission no."/></label><label className="filter-select"><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Present</option><option>Absent</option><option>Late</option><option value="Unmarked">Unmarked</option></select></label></div>
   <div className="table-wrap"><table className="data-table attendance-table"><thead><tr><th>STUDENT</th><th>ADMISSION NO.</th><th>GUARDIAN</th><th>ATTENDANCE STATUS</th></tr></thead><tbody>
    {filtered.map(student=>{const current=statusFor(student.id);return <tr key={student.id}><td><div className="student-cell"><div className="student-avatar">{student.name.split(' ').map(p=>p[0]).slice(0,2).join('')}</div><div><div className="student-name">{student.name}</div><div className="student-id">{student.className} · {student.section}</div></div></div></td><td>{student.admissionNo}</td><td>{student.guardian}</td><td><div className="attendance-actions">{(['Present','Absent','Late'] as Mark[]).map(mark=><button key={mark} className={'attendance-choice '+(current===mark?'chosen '+mark.toLowerCase():'')} onClick={()=>setMark(student,mark)} aria-pressed={current===mark}>{mark}</button>)}</div></td></tr>;})}
    {!filtered.length&&<tr><td colSpan={4}><div className="empty-table">{roster.length?'No students match the selected search or filter.':'No active students are enrolled in this class and section yet.'}</div></td></tr>}
   </tbody></table></div>
   <div className="attendance-register-footer"><span>{marked} of {roster.length} students marked · {roster.length-marked} pending</span><div>{savedMessage&&<span className="attendance-saved"><Check size={13}/> Saved in this browser</span>}<button className="primary-button" onClick={saveAttendance} disabled={!marked}>Save attendance</button></div></div>
  </section>
  <div className="attendance-note">Attendance records are stored locally in this browser. This frontend demo does not send notifications or sync records to a server.</div>
 </div>;
}
