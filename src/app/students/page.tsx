'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Download, Eye, Pencil, Plus, Search, SlidersHorizontal, Trash2, Users, X } from 'lucide-react';

type Student = {
  id: string;
  admissionNo: string;
  name: string;
  className: string;
  section: string;
  gender: string;
  guardian: string;
  phone: string;
  status: 'Active' | 'Inactive';
};

const initialStudents: Student[] = [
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

const blankForm = { name: '', className: 'Class 1', section: 'A', gender: 'Male', guardian: '', phone: '' };

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [viewing, setViewing] = useState<Student | null>(null);
  const [form, setForm] = useState(blankForm);
  const [classOptions, setClassOptions] = useState(['Nursery','LKG','UKG',...Array.from({length:12},(_,i)=>'Class '+(i+1))]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('crescent-demo-students');
      if (saved) setStudents(JSON.parse(saved) as Student[]);
    } catch {
      localStorage.removeItem('crescent-demo-students');
    }
    try { const academic = localStorage.getItem('crescent-demo-academic-setup'); if (academic) { const parsed = JSON.parse(academic) as { classes?: { name: string }[] }; if (parsed.classes?.length) setClassOptions(parsed.classes.map(item => item.name)); } } catch { /* keep default class list */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem('crescent-demo-students', JSON.stringify(students));
  }, [students, ready]);

  const filtered = useMemo(() => students.filter((student) => {
    const text = (student.name + ' ' + student.admissionNo + ' ' + student.guardian + ' ' + student.className).toLowerCase();
    return text.includes(query.toLowerCase()) && (statusFilter === 'All' || student.status === statusFilter);
  }), [students, query, statusFilter]);

  function openAdd() {
    setEditing(null);
    setForm(blankForm);
    setModalOpen(true);
  }

  function openEdit(student: Student) {
    setEditing(student);
    setForm({ name: student.name, className: student.className, section: student.section, gender: student.gender, guardian: student.guardian, phone: student.phone });
    setModalOpen(true);
  }

  function saveStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editing) {
      setStudents((current) => current.map((student) => student.id === editing.id ? { ...student, ...form } : student));
    } else {
      const nextNumber = students.length + 1;
      setStudents((current) => [{ id: String(Date.now()), admissionNo: 'CPS2026' + String(nextNumber).padStart(3, '0'), ...form, status: 'Active' }, ...current]);
    }
    setModalOpen(false);
  }

  function deleteStudent(student: Student) {
    if (window.confirm('Delete ' + student.name + ' from this demo list?')) {
      setStudents((current) => current.filter((item) => item.id !== student.id));
      if (viewing?.id === student.id) setViewing(null);
    }
  }

  function exportCsv() {
    const rows = [['Admission No', 'Student Name', 'Class', 'Section', 'Gender', 'Guardian', 'Phone', 'Status'], ...filtered.map((s) => [s.admissionNo, s.name, s.className, s.section, s.gender, s.guardian, s.phone, s.status])];
    const csv = rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'crescent-students.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="content">
      <div className="page-heading">
        <div><div className="eyebrow">SCHOOL DIRECTORY</div><h1 className="page-title">Students</h1><div className="page-subtitle">Manage student profiles, class allocation and guardian information.</div></div>
        <button className="primary-button" onClick={openAdd}><Plus size={15}/> Add student</button>
      </div>

      <div className="stats-grid student-stats">
        <div className="stat-card"><div className="stat-top">Total records <span className="stat-icon" style={{background:'#edf2ff',color:'#416bd0'}}><Users size={17}/></span></div><div className="stat-value">{students.length.toLocaleString('en-IN')}</div><div className="stat-foot">Demo student profiles</div></div>
        <div className="stat-card"><div className="stat-top">Active students</div><div className="stat-value">{students.filter((s) => s.status === 'Active').length}</div><div className="stat-foot"><span className="positive">Currently enrolled</span></div></div>
        <div className="stat-card"><div className="stat-top">Inactive students</div><div className="stat-value">{students.filter((s) => s.status === 'Inactive').length}</div><div className="stat-foot">Not currently active</div></div>
        <div className="stat-card"><div className="stat-top">Class groups</div><div className="stat-value">{new Set(students.map((s) => s.className)).size}</div><div className="stat-foot">Represented in this sample</div></div>
      </div>

      <section className="panel student-directory">
        <div className="student-toolbar">
          <div><h2 className="panel-title">Student directory</h2><div className="panel-subtitle">Showing {filtered.length} of {students.length} sample records</div></div>
          <div className="student-tools">
            <label className="directory-search"><Search size={14}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, ID or guardian"/></label>
            <label className="filter-select"><SlidersHorizontal size={13}/><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option>All</option><option>Active</option><option>Inactive</option></select></label>
            <button className="secondary-button" onClick={exportCsv}><Download size={14}/> Export</button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>STUDENT</th><th>ADMISSION NO.</th><th>CLASS</th><th>GUARDIAN</th><th>PHONE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {filtered.map((student) => <tr key={student.id}>
                <td><div className="student-cell"><div className="student-avatar">{student.name.split(' ').map((p) => p[0]).slice(0,2).join('')}</div><div><div className="student-name">{student.name}</div><div className="student-id">{student.gender}</div></div></div></td>
                <td>{student.admissionNo}</td><td>{student.className} - {student.section}</td><td>{student.guardian}</td><td>{student.phone}</td>
                <td><span className={'status ' + (student.status === 'Active' ? 'active' : 'pending')}>{student.status}</span></td>
                <td><div className="row-actions"><button title="View profile" aria-label="View profile" onClick={() => setViewing(student)}><Eye size={14}/></button><button title="Edit student" aria-label="Edit student" onClick={() => openEdit(student)}><Pencil size={14}/></button><button title="Delete student" aria-label="Delete student" onClick={() => deleteStudent(student)}><Trash2 size={14}/></button></div></td>
              </tr>)}
              {filtered.length === 0 && <tr><td colSpan={7}><div className="empty-table">No students match your search. Try another name or filter.</div></td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
        <form className="student-modal" onSubmit={saveStudent}>
          <div className="modal-heading"><div><h2>{editing ? 'Edit student' : 'Add new student'}</h2><p>Enter the student's basic information below.</p></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={16}/></button></div>
          <div className="form-grid">
            <label className="form-field full"><span>Student full name *</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Riya Sharma"/></label>
            <label className="form-field"><span>Class *</span><select value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })}>{classOptions.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="form-field"><span>Section</span><select value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>{['A','B','C','D'].map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="form-field"><span>Gender</span><select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}><option>Male</option><option>Female</option><option>Other</option></select></label>
            <label className="form-field"><span>Parent / Guardian *</span><input required value={form.guardian} onChange={(e) => setForm({ ...form, guardian: e.target.value })} placeholder="Guardian name"/></label>
            <label className="form-field full"><span>Contact number *</span><input required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g,'').slice(0,10) })} placeholder="10-digit mobile number"/></label>
          </div>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancel</button><button className="primary-button" type="submit">{editing ? 'Save changes' : 'Add student'}</button></div>
        </form>
      </div>}

      {viewing && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setViewing(null); }}>
        <div className="student-modal profile-modal">
          <div className="modal-heading"><div><h2>Student profile</h2><p>Student information overview</p></div><button className="icon-button" onClick={() => setViewing(null)}><X size={16}/></button></div>
          <div className="profile-summary"><div className="profile-large-avatar">{viewing.name.split(' ').map((p) => p[0]).slice(0,2).join('')}</div><div><h3>{viewing.name}</h3><p>{viewing.admissionNo} · {viewing.className} - {viewing.section}</p><span className={'status ' + (viewing.status === 'Active' ? 'active' : 'pending')}>{viewing.status}</span></div></div>
          <div className="profile-details"><div><span>Guardian</span><strong>{viewing.guardian}</strong></div><div><span>Contact number</span><strong>{viewing.phone}</strong></div><div><span>Gender</span><strong>{viewing.gender}</strong></div><div><span>Academic session</span><strong>2026–2027</strong></div></div>
          <div className="modal-actions"><button className="secondary-button" onClick={() => { setViewing(null); openEdit(viewing); }}><Pencil size={13}/> Edit profile</button><button className="primary-button" onClick={() => setViewing(null)}>Close</button></div>
        </div>
      </div>}
    </div>
  );
}
