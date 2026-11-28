'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BriefcaseBusiness, Users, UserCheck, UserX, Plus, Search, Pencil, Trash2, X, Mail, Phone, CalendarDays, BookOpen, GraduationCap } from 'lucide-react';

type Staff = {
  id: string; employeeId: string; name: string; designation: string; department: string;
  email: string; phone: string; joiningDate: string; employmentType: string; status: 'Active' | 'On leave' | 'Inactive';
  classes: string[]; subjects: string[];
};
type SchoolClass = { id: string; name: string; sections: string[]; subjects: string[]; classTeacher: string };
type Setup = { sessions: string[]; activeSession: string; classes: SchoolClass[] };

const staffKey = 'crescent-demo-staff';
const academicKey = 'crescent-demo-academic-setup';
const seedStaff: Staff[] = [
  { id:'st-001', employeeId:'CPS-T001', name:'Ananya Sharma', designation:'Principal', department:'Administration', email:'ananya.sharma@crescent-demo.edu', phone:'98765 12001', joiningDate:'2018-04-02', employmentType:'Full-time', status:'Active', classes:[], subjects:[] },
  { id:'st-002', employeeId:'CPS-T002', name:'Pooja Sharma', designation:'Primary Teacher', department:'Teaching', email:'pooja.sharma@crescent-demo.edu', phone:'98765 12002', joiningDate:'2020-06-15', employmentType:'Full-time', status:'Active', classes:['Nursery'], subjects:['English','Hindi','Numeracy','Art & Craft'] },
  { id:'st-003', employeeId:'CPS-T003', name:'Neha Verma', designation:'Primary Teacher', department:'Teaching', email:'neha.verma@crescent-demo.edu', phone:'98765 12003', joiningDate:'2021-04-12', employmentType:'Full-time', status:'Active', classes:['LKG'], subjects:['English','Hindi','Numeracy'] },
  { id:'st-004', employeeId:'CPS-T004', name:'Ritu Singh', designation:'Primary Teacher', department:'Teaching', email:'ritu.singh@crescent-demo.edu', phone:'98765 12004', joiningDate:'2022-07-01', employmentType:'Full-time', status:'Active', classes:['UKG'], subjects:['English','Hindi','Mathematics'] },
  { id:'st-005', employeeId:'CPS-T005', name:'Rahul Kumar', designation:'Mathematics Teacher', department:'Teaching', email:'rahul.kumar@crescent-demo.edu', phone:'98765 12005', joiningDate:'2019-08-05', employmentType:'Full-time', status:'Active', classes:['Class 2','Class 4','Class 6'], subjects:['Mathematics'] },
  { id:'st-006', employeeId:'CPS-T006', name:'Priya Das', designation:'Science Teacher', department:'Teaching', email:'priya.das@crescent-demo.edu', phone:'98765 12006', joiningDate:'2020-01-10', employmentType:'Full-time', status:'On leave', classes:['Class 7','Class 8'], subjects:['Science'] },
  { id:'st-007', employeeId:'CPS-N001', name:'Amit Yadav', designation:'Accounts Executive', department:'Accounts', email:'amit.yadav@crescent-demo.edu', phone:'98765 12007', joiningDate:'2021-11-18', employmentType:'Full-time', status:'Active', classes:[], subjects:[] },
  { id:'st-008', employeeId:'CPS-N002', name:'Sunita Kumari', designation:'Office Assistant', department:'Administration', email:'sunita.kumari@crescent-demo.edu', phone:'98765 12008', joiningDate:'2023-03-20', employmentType:'Part-time', status:'Inactive', classes:[], subjects:[] },
];

const blank = (): Omit<Staff,'id'> => ({ employeeId:'', name:'', designation:'', department:'Teaching', email:'', phone:'', joiningDate:'2026-04-01', employmentType:'Full-time', status:'Active', classes:[], subjects:[] });

export default function StaffPage() {
  const [staff,setStaff]=useState<Staff[]>(seedStaff);
  const [classes,setClasses]=useState<SchoolClass[]>([]);
  const [ready,setReady]=useState(false);
  const [query,setQuery]=useState('');
  const [department,setDepartment]=useState('All departments');
  const [status,setStatus]=useState('All statuses');
  const [modal,setModal]=useState(false);
  const [editing,setEditing]=useState<string|null>(null);
  const [form,setForm]=useState<Omit<Staff,'id'>>(blank());

  useEffect(()=>{
    try {
      const saved=localStorage.getItem(staffKey); if(saved) setStaff(JSON.parse(saved));
      const setup=localStorage.getItem(academicKey); if(setup) setClasses((JSON.parse(setup) as Setup).classes||[]);
    } catch { /* use demo records */ }
    setReady(true);
  },[]);
  useEffect(()=>{if(ready)localStorage.setItem(staffKey,JSON.stringify(staff));},[staff,ready]);

  const subjects=useMemo(()=>[...new Set(classes.flatMap(c=>c.subjects))].sort(),[classes]);
  const departments=useMemo(()=>['All departments',...new Set(staff.map(s=>s.department).filter(Boolean))],[staff]);
  const filtered=useMemo(()=>staff.filter(s=>{
    const q=query.toLowerCase();
    return (!q||[s.name,s.employeeId,s.designation,s.email].some(v=>v.toLowerCase().includes(q))) &&
      (department==='All departments'||s.department===department) &&
      (status==='All statuses'||s.status===status);
  }),[staff,query,department,status]);
  const active=staff.filter(s=>s.status==='Active').length;
  const teaching=staff.filter(s=>s.department==='Teaching'&&s.status!=='Inactive').length;

  function openNew(){setEditing(null);setForm(blank());setModal(true);}
  function openEdit(person:Staff){const {id,...rest}=person;setEditing(id);setForm({...rest,classes:[...rest.classes],subjects:[...rest.subjects]});setModal(true);}
  function toggleList(field:'classes'|'subjects',value:string){setForm(f=>({...f,[field]:f[field].includes(value)?f[field].filter(x=>x!==value):[...f[field],value]}));}
  function save(e:FormEvent){
    e.preventDefault();
    const normalized={...form,employeeId:form.employeeId.trim()||'CPS-'+String(Date.now()).slice(-5),name:form.name.trim()};
    if(editing) setStaff(list=>list.map(s=>s.id===editing?{...normalized,id:editing}:s));
    else setStaff(list=>[{...normalized,id:'staff-'+Date.now()},...list]);
    if(classes.length){
      const previousName=staff.find(s=>s.id===editing)?.name;
      const next=classes.map(c=>({...c,classTeacher:normalized.department==='Teaching'&&normalized.classes.includes(c.name)?normalized.name:(previousName&&c.classTeacher===previousName?'Not assigned':c.classTeacher)}));
      setClasses(next);
      try { const raw=localStorage.getItem(academicKey); if(raw){const setup=JSON.parse(raw) as Setup;localStorage.setItem(academicKey,JSON.stringify({...setup,classes:next}));} } catch { /* browser demo storage */ }
    }
    setModal(false);
  }
  function remove(person:Staff){
    if(!window.confirm('Delete '+person.name+' from the staff register?'))return;
    setStaff(list=>list.filter(s=>s.id!==person.id));
    if(classes.length){const next=classes.map(c=>c.classTeacher===person.name?{...c,classTeacher:'Not assigned'}:c);setClasses(next);try{const raw=localStorage.getItem(academicKey);if(raw){const setup=JSON.parse(raw) as Setup;localStorage.setItem(academicKey,JSON.stringify({...setup,classes:next}));}}catch{/* ignore */}}
  }
  return <div className="content">
    <div className="page-heading"><div><div className="eyebrow">PEOPLE & HUMAN RESOURCES</div><h1 className="page-title">Teachers & Staff</h1><div className="page-subtitle">Maintain employee profiles, teaching assignments and school departments.</div></div><button className="primary-button" onClick={openNew}><Plus size={15}/> Add staff member</button></div>
    <div className="stats-grid staff-stats">
      <div className="stat-card"><div className="stat-top">Total employees <span className="stat-icon" style={{background:'#edf2ff',color:'#416bd0'}}><Users size={17}/></span></div><div className="stat-value">{staff.length}</div><div className="stat-foot">All staff records</div></div>
      <div className="stat-card"><div className="stat-top">Active employees <span className="stat-icon" style={{background:'#eaf8f2',color:'#15966b'}}><UserCheck size={17}/></span></div><div className="stat-value">{active}</div><div className="stat-foot">Currently active</div></div>
      <div className="stat-card"><div className="stat-top">Teaching staff <span className="stat-icon" style={{background:'#fff5e5',color:'#bd8525'}}><GraduationCap size={17}/></span></div><div className="stat-value">{teaching}</div><div className="stat-foot">Teaching department</div></div>
      <div className="stat-card"><div className="stat-top">Inactive employees <span className="stat-icon" style={{background:'#fff0ef',color:'#c34e4e'}}><UserX size={17}/></span></div><div className="stat-value">{staff.filter(s=>s.status==='Inactive').length}</div><div className="stat-foot">Not currently working</div></div>
    </div>
    <section className="panel student-directory staff-directory">
      <div className="student-toolbar"><div><h2 className="panel-title">Staff directory</h2><div className="panel-subtitle">Search employee records and manage staff details</div></div><div className="student-tools"><label className="directory-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name, ID or role"/></label><label className="filter-select"><select value={department} onChange={e=>setDepartment(e.target.value)}>{departments.map(d=><option key={d}>{d}</option>)}</select></label><label className="filter-select"><select value={status} onChange={e=>setStatus(e.target.value)}><option>All statuses</option><option>Active</option><option>On leave</option><option>Inactive</option></select></label></div></div>
      <div className="table-wrap"><table className="data-table"><thead><tr><th>EMPLOYEE</th><th>DESIGNATION / DEPARTMENT</th><th>CONTACT</th><th>CLASS & SUBJECT</th><th>JOINED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
        {filtered.map(person=><tr key={person.id}><td><div className="student-cell"><div className="student-avatar">{person.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</div><div><div className="student-name">{person.name}</div><div className="student-id">{person.employeeId}</div></div></div></td><td><strong>{person.designation}</strong><div className="staff-meta">{person.department} · {person.employmentType}</div></td><td><div className="staff-contact"><span><Phone size={11}/>{person.phone}</span><span><Mail size={11}/>{person.email}</span></div></td><td><div className="staff-assignment">{person.classes.length?person.classes.join(', '):'—'}</div><div className="staff-meta">{person.subjects.length?person.subjects.join(', '):'No subjects assigned'}</div></td><td>{person.joiningDate||'—'}</td><td><span className={'status '+(person.status==='Active'?'active':person.status==='On leave'?'pending':'overdue')}>{person.status}</span></td><td><div className="row-actions"><button title="Edit staff member" aria-label="Edit staff member" onClick={()=>openEdit(person)}><Pencil size={14}/></button><button title="Delete staff member" aria-label="Delete staff member" onClick={()=>remove(person)}><Trash2 size={14}/></button></div></td></tr>)}
        {!filtered.length&&<tr><td colSpan={7}><div className="empty-table">No staff records match these filters.</div></td></tr>}
      </tbody></table></div>
      <div className="staff-footer">Showing {filtered.length} of {staff.length} employees · Demo data is saved in this browser only.</div>
    </section>
    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="student-modal staff-modal" onSubmit={save}>
      <div className="modal-heading"><div><h2>{editing?'Edit staff profile':'Add staff member'}</h2><p>Employee details and academic assignments.</p></div><button type="button" className="icon-button" onClick={()=>setModal(false)}><X size={16}/></button></div>
      <div className="form-grid">
        <label className="form-field"><span>Employee ID</span><input value={form.employeeId} onChange={e=>setForm(f=>({...f,employeeId:e.target.value}))} placeholder="Auto-generated if blank"/></label>
        <label className="form-field"><span>Full name *</span><input required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Employee name"/></label>
        <label className="form-field"><span>Designation *</span><input required value={form.designation} onChange={e=>setForm(f=>({...f,designation:e.target.value}))} placeholder="e.g. Mathematics Teacher"/></label>
        <label className="form-field"><span>Department</span><select value={form.department} onChange={e=>setForm(f=>({...f,department:e.target.value}))}><option>Teaching</option><option>Administration</option><option>Accounts</option><option>Transport</option><option>Library</option><option>IT & Support</option><option>Maintenance</option></select></label>
        <label className="form-field"><span>Email</span><input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="name@school.edu"/></label>
        <label className="form-field"><span>Phone</span><input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="Contact number"/></label>
        <label className="form-field"><span>Joining date</span><input type="date" value={form.joiningDate} onChange={e=>setForm(f=>({...f,joiningDate:e.target.value}))}/></label>
        <label className="form-field"><span>Employment type</span><select value={form.employmentType} onChange={e=>setForm(f=>({...f,employmentType:e.target.value}))}><option>Full-time</option><option>Part-time</option><option>Contract</option></select></label>
        <label className="form-field"><span>Employment status</span><select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value as Staff['status']}))}><option>Active</option><option>On leave</option><option>Inactive</option></select></label>
        {form.department==='Teaching'&&<div className="form-field full"><span>Class teacher assignments</span><div className="assignment-options">{classes.map(c=><label key={c.id}><input type="checkbox" checked={form.classes.includes(c.name)} onChange={()=>toggleList('classes',c.name)}/><span>{c.name}</span></label>)}</div>{!classes.length&&<small>Configure classes first in Classes & Sections.</small>}</div>}
        {form.department==='Teaching'&&<div className="form-field full"><span>Subjects taught</span><div className="assignment-options">{subjects.map(subject=><label key={subject}><input type="checkbox" checked={form.subjects.includes(subject)} onChange={()=>toggleList('subjects',subject)}/><span>{subject}</span></label>)}</div>{!subjects.length&&<small>Add subjects in Classes & Sections first.</small>}</div>}
      </div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(false)}>Cancel</button><button type="submit" className="primary-button">Save staff profile</button></div>
    </form></div>}
  </div>;
}
