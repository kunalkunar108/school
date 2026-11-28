'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Phone, GraduationCap } from 'lucide-react';

type Student = { id: string; admissionNo: string; name: string; className: string; section: string; gender: string; guardian: string; phone: string; status: 'Active' | 'Inactive' };
const sample: Student[] = [
  { id:'1', admissionNo:'CPS2026001', name:'Aarav Kumar', className:'Class 10', section:'A', gender:'Male', guardian:'Rajesh Kumar', phone:'9876543210', status:'Active' },
  { id:'2', admissionNo:'CPS2026002', name:'Ananya Singh', className:'Class 8', section:'B', gender:'Female', guardian:'Amit Singh', phone:'9876543211', status:'Active' },
  { id:'3', admissionNo:'CPS2026003', name:'Vivaan Sharma', className:'Class 12', section:'A', gender:'Male', guardian:'Manoj Sharma', phone:'9876543212', status:'Active' },
  { id:'4', admissionNo:'CPS2026004', name:'Diya Kumari', className:'Class 6', section:'C', gender:'Female', guardian:'Sunil Kumar', phone:'9876543213', status:'Active' },
  { id:'5', admissionNo:'CPS2026005', name:'Aditya Verma', className:'Class 9', section:'A', gender:'Male', guardian:'Rakesh Verma', phone:'9876543214', status:'Active' },
  { id:'6', admissionNo:'CPS2026006', name:'Isha Gupta', className:'Class 5', section:'B', gender:'Female', guardian:'Pankaj Gupta', phone:'9876543215', status:'Active' },
  { id:'7', admissionNo:'CPS2026007', name:'Reyansh Das', className:'Class 7', section:'A', gender:'Male', guardian:'Sanjay Das', phone:'9876543216', status:'Inactive' },
  { id:'8', admissionNo:'CPS2026008', name:'Saanvi Patel', className:'Class 11', section:'B', gender:'Female', guardian:'Nitin Patel', phone:'9876543217', status:'Active' },
  { id:'9', admissionNo:'CPS2026009', name:'Arjun Sinha', className:'Class 4', section:'A', gender:'Male', guardian:'Deepak Sinha', phone:'9876543218', status:'Active' },
  { id:'10', admissionNo:'CPS2026010', name:'Myra Roy', className:'Class 3', section:'C', gender:'Female', guardian:'Aakash Roy', phone:'9876543219', status:'Active' },
];
export default function ParentsPage() {
  const [students,setStudents]=useState<Student[]>(sample);
  const [query,setQuery]=useState('');
  useEffect(()=>{try{const raw=localStorage.getItem('crescent-demo-students');if(raw)setStudents(JSON.parse(raw));}catch{/* sample fallback */}},[]);
  const parents=useMemo(()=>{const map=new Map<string,{name:string;phone:string;students:Student[]}>();students.forEach(s=>{const key=(s.guardian+'|'+s.phone).toLowerCase();const p=map.get(key)||{name:s.guardian,phone:s.phone,students:[]};p.students.push(s);map.set(key,p);});return [...map.values()].filter(p=>(p.name+' '+p.phone+' '+p.students.map(s=>s.name).join(' ')).toLowerCase().includes(query.toLowerCase()));},[students,query]);
  return <div className="content"><div className="page-heading"><div><div className="eyebrow">FAMILY DIRECTORY</div><h1 className="page-title">Parents & Guardians</h1><div className="page-subtitle">A consolidated view of guardians and their linked student profiles.</div></div><Link href="/students" className="secondary-button">Manage students</Link></div>
    <div className="stats-grid"><div className="stat-card"><div className="stat-top">Unique guardians</div><div className="stat-value">{new Set(students.map(s=>(s.guardian+'|'+s.phone).toLowerCase())).size}</div><div className="stat-foot">Based on student records</div></div><div className="stat-card"><div className="stat-top">Linked students</div><div className="stat-value">{students.length}</div><div className="stat-foot">Across all sample classes</div></div><div className="stat-card"><div className="stat-top">Active students</div><div className="stat-value">{students.filter(s=>s.status==='Active').length}</div><div className="stat-foot">Currently enrolled</div></div><div className="stat-card"><div className="stat-top">Contact records</div><div className="stat-value">{parents.length}</div><div className="stat-foot">Guardians in this view</div></div></div>
    <section className="panel student-directory"><div className="student-toolbar"><div><h2 className="panel-title">Parent directory</h2><div className="panel-subtitle">Guardians are grouped by name and mobile number</div></div><label className="directory-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search parent or student"/></label></div>
      <div className="table-wrap"><table className="data-table"><thead><tr><th>PARENT / GUARDIAN</th><th>PHONE</th><th>LINKED STUDENTS</th><th>CLASS / SECTION</th><th>STATUS</th></tr></thead><tbody>{parents.map((p,i)=><tr key={p.name+'-'+p.phone}><td><div className="student-cell"><div className="student-avatar">{p.name.split(' ').map(x=>x[0]).slice(0,2).join('')}</div><div><div className="student-name">{p.name}</div><div className="student-id">Guardian record {String(i+1).padStart(3,'0')}</div></div></div></td><td><span style={{display:'inline-flex',alignItems:'center',gap:6}}><Phone size={12}/>{p.phone}</span></td><td>{p.students.map(s=>s.name).join(', ')}</td><td>{p.students.map(s=>s.className+' - '+s.section).join(', ')}</td><td><span className="status active">{p.students.filter(s=>s.status==='Active').length} active</span></td></tr>)}{!parents.length&&<tr><td colSpan={5}><div className="empty-table">No parent records match your search.</div></td></tr>}</tbody></table></div></section>
    <div className="panel" style={{marginTop:16,display:'flex',alignItems:'center',gap:12}}><GraduationCap size={20} color="#315fce"/><div><strong style={{fontSize:12}}>Parent records come from student profiles</strong><div className="panel-subtitle">Update a guardian's name or contact number from the linked student record. Shared guardians are grouped automatically.</div></div><Link href="/students" className="secondary-button" style={{marginLeft:'auto'}}>Open students</Link></div>
  </div>;
}
