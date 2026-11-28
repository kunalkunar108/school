'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ClipboardList, Plus, Search, UserCheck, X } from 'lucide-react';

type Applicant = { id: string; name: string; appliedClass: string; guardian: string; phone: string; appliedOn: string; status: 'New' | 'Under review' | 'Approved' | 'Rejected' };
const seed: Applicant[] = [
  { id: 'APP-26041', name: 'Ishita Sinha', appliedClass: 'Class 6', guardian: 'Rohit Sinha', phone: '9876501201', appliedOn: '18 Nov 2026', status: 'New' },
  { id: 'APP-26042', name: 'Kabir Prasad', appliedClass: 'Class 9', guardian: 'Neha Prasad', phone: '9876501202', appliedOn: '19 Nov 2026', status: 'Under review' },
  { id: 'APP-26043', name: 'Meera Das', appliedClass: 'Class 3', guardian: 'Sourav Das', phone: '9876501203', appliedOn: '20 Nov 2026', status: 'Under review' },
  { id: 'APP-26044', name: 'Ayaan Ali', appliedClass: 'Class 1', guardian: 'Farah Ali', phone: '9876501204', appliedOn: '21 Nov 2026', status: 'New' },
];
const key = 'crescent-demo-admissions';
const studentKey = 'crescent-demo-students';
const demoStudents = [
  { id: '1', admissionNo: 'CPS2026001', name: 'Aarav Kumar', className: 'Class 10', section: 'A', gender: 'Male', guardian: 'Rajesh Kumar', phone: '9876543210', status: 'Active' },
  { id: '2', admissionNo: 'CPS2026002', name: 'Ananya Singh', className: 'Class 8', section: 'B', gender: 'Female', guardian: 'Amit Singh', phone: '9876543211', status: 'Active' },
  { id: '3', admissionNo: 'CPS2026003', name: 'Vivaan Sharma', className: 'Class 12', section: 'A', gender: 'Male', guardian: 'Manoj Sharma', phone: '9876543212', status: 'Active' },
  { id: '4', admissionNo: 'CPS2026004', name: 'Diya Kumari', className: 'Class 6', section: 'C', gender: 'Female', guardian: 'Sunil Kumar', phone: '9876543213', status: 'Active' },
  { id: '5', admissionNo: 'CPS2026005', name: 'Aditya Verma', className: 'Class 9', section: 'A', gender: 'Male', guardian: 'Rakesh Verma', phone: '9876543214', status: 'Active' },
  { id: '6', admissionNo: 'CPS2026006', name: 'Isha Gupta', className: 'Class 5', section: 'B', gender: 'Female', guardian: 'Pankaj Gupta', phone: '9876543215', status: 'Active' },
  { id: '7', admissionNo: 'CPS2026007', name: 'Reyansh Das', className: 'Class 7', section: 'A', gender: 'Male', guardian: 'Sanjay Das', phone: '9876543216', status: 'Inactive' },
  { id: '8', admissionNo: 'CPS2026008', name: 'Saanvi Patel', className: 'Class 11', section: 'B', gender: 'Female', guardian: 'Nitin Patel', phone: '9876543217', status: 'Active' },
  { id: '9', admissionNo: 'CPS2026009', name: 'Arjun Sinha', className: 'Class 4', section: 'A', gender: 'Male', guardian: 'Deepak Sinha', phone: '9876543218', status: 'Active' },
  { id: '10', admissionNo: 'CPS2026010', name: 'Myra Roy', className: 'Class 3', section: 'C', gender: 'Female', guardian: 'Aakash Roy', phone: '9876543219', status: 'Active' },
];
const defaultClasses = ['Nursery','LKG','UKG',...Array.from({ length: 12 }, (_, i) => 'Class ' + (i + 1))];

export default function AdmissionsPage() {
  const [items, setItems] = useState<Applicant[]>(seed);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', appliedClass: 'Class 1', guardian: '', phone: '' });
  const [classOptions, setClassOptions] = useState(defaultClasses);
  useEffect(() => { try { const raw = localStorage.getItem(key); if (raw) setItems(JSON.parse(raw)); const academic = localStorage.getItem('crescent-demo-academic-setup'); if (academic) { const parsed = JSON.parse(academic) as { classes?: { name: string }[] }; if (parsed.classes?.length) { setClassOptions(parsed.classes.map(item => item.name)); if (!parsed.classes.some(item => item.name === 'Class 1')) setForm(current => ({ ...current, appliedClass: parsed.classes![0].name })); } } } catch { localStorage.removeItem(key); } setReady(true); }, []);
  useEffect(() => { if (ready) localStorage.setItem(key, JSON.stringify(items)); }, [items, ready]);
  const filtered = useMemo(() => items.filter(x => (x.name + x.id + x.guardian).toLowerCase().includes(query.toLowerCase()) && (status === 'All' || x.status === status)), [items, query, status]);
  function addApplicant(e: FormEvent) { e.preventDefault(); setItems(current => [{ id: 'APP-' + Date.now().toString().slice(-5), ...form, appliedOn: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), status: 'New' }, ...current]); setForm({ name: '', appliedClass: 'Class 1', guardian: '', phone: '' }); setOpen(false); }
  function updateStatus(item: Applicant, next: Applicant['status']) {
    if (next === 'Approved' && item.status !== 'Approved') {
      try {
        const students = JSON.parse(localStorage.getItem(studentKey) || JSON.stringify(demoStudents)) as Array<{ id: string; admissionNo: string; name: string; className: string; section: string; gender: string; guardian: string; phone: string; status: string }>;
        if (!students.some(s => s.name.toLowerCase() === item.name.toLowerCase())) students.unshift({ id: String(Date.now()), admissionNo: 'CPS' + Date.now().toString().slice(-7), name: item.name, className: item.appliedClass, section: 'A', gender: 'Not specified', guardian: item.guardian, phone: item.phone, status: 'Active' });
        localStorage.setItem(studentKey, JSON.stringify(students));
      } catch { /* demo storage only */ }
    }
    setItems(current => current.map(x => x.id === item.id ? { ...x, status: next } : x));
  }
  return <div className="content">
    <div className="page-heading"><div><div className="eyebrow">ENROLMENT WORKSPACE</div><h1 className="page-title">Admissions</h1><div className="page-subtitle">Capture enquiries, review applications and convert approved applicants into students.</div></div><button className="primary-button" onClick={() => setOpen(true)}><Plus size={15}/> New application</button></div>
    <div className="stats-grid">
      {[['Total applications', items.length], ['New', items.filter(x=>x.status==='New').length], ['Under review', items.filter(x=>x.status==='Under review').length], ['Approved', items.filter(x=>x.status==='Approved').length]].map(([label,value])=><div className="stat-card" key={label}><div className="stat-top">{label}<span className="stat-icon" style={{background:'#edf2ff',color:'#416bd0'}}><ClipboardList size={16}/></span></div><div className="stat-value">{value}</div><div className="stat-foot">Current demo session</div></div>)}
    </div>
    <section className="panel student-directory"><div className="student-toolbar"><div><h2 className="panel-title">Application register</h2><div className="panel-subtitle">{filtered.length} of {items.length} applications</div></div><div className="student-tools"><label className="directory-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search applicant or guardian"/></label><label className="filter-select"><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>New</option><option>Under review</option><option>Approved</option><option>Rejected</option></select></label></div></div>
      <div className="table-wrap"><table className="data-table"><thead><tr><th>APPLICANT</th><th>APPLICATION ID</th><th>CLASS</th><th>PARENT / GUARDIAN</th><th>PHONE</th><th>APPLIED ON</th><th>STATUS / ACTION</th></tr></thead><tbody>{filtered.map(item=><tr key={item.id}><td><strong>{item.name}</strong></td><td>{item.id}</td><td>{item.appliedClass}</td><td>{item.guardian}</td><td>{item.phone}</td><td>{item.appliedOn}</td><td><select className="session-select" value={item.status} onChange={e=>updateStatus(item,e.target.value as Applicant['status'])}><option>New</option><option>Under review</option><option>Approved</option><option>Rejected</option></select>{item.status==='Approved' && <span className="status active" style={{marginLeft:6}}>Student created</span>}</td></tr>)}{!filtered.length&&<tr><td colSpan={7}><div className="empty-table">No applications found.</div></td></tr>}</tbody></table></div></section>
    <div className="panel" style={{marginTop:16,display:'flex',alignItems:'center',gap:12}}><UserCheck size={20} color="#315fce"/><div><strong style={{fontSize:12}}>Admissions connect to Students</strong><div className="panel-subtitle">Changing an application to Approved creates a student profile in the student directory.</div></div><Link href="/students" className="secondary-button" style={{marginLeft:'auto'}}>Open students</Link></div>
    {open&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><form className="student-modal" onSubmit={addApplicant}><div className="modal-heading"><div><h2>New admission application</h2><p>Enter applicant and guardian details.</p></div><button type="button" className="icon-button" onClick={()=>setOpen(false)}><X size={16}/></button></div><div className="form-grid"><label className="form-field full"><span>Applicant full name *</span><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label className="form-field"><span>Applying for class *</span><select value={form.appliedClass} onChange={e=>setForm({...form,appliedClass:e.target.value})}>{classOptions.map(c=><option key={c}>{c}</option>)}</select></label><label className="form-field"><span>Parent / guardian *</span><input required value={form.guardian} onChange={e=>setForm({...form,guardian:e.target.value})}/></label><label className="form-field full"><span>Mobile number *</span><input required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value.replace(/\D/g,'').slice(0,10)})}/></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setOpen(false)}>Cancel</button><button className="primary-button" type="submit">Create application</button></div></form></div>}
  </div>;
}
