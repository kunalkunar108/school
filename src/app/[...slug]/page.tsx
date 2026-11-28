import Link from 'next/link';
import { ArrowLeft, Construction, GraduationCap } from 'lucide-react';

const descriptions: Record<string, string> = {
  admissions: 'Track enquiries, review applications and manage student admissions.',
  students: 'Maintain student profiles, academic records, guardian details and documents.',
  parents: 'View parent and guardian information with linked student profiles.',
  staff: 'Manage teachers, non-teaching employees, departments and staff records.',
  academics: 'Organize academic sessions, classes, sections and subjects.',
  attendance: 'Record daily student and staff attendance and review attendance summaries.',
  timetable: 'Plan class schedules, teacher allocations and daily periods.',
  homework: 'Create assignments, set due dates and track student submissions.',
  examinations: 'Configure examinations, schedules, subjects and marks entry.',
  results: 'Review academic performance, grades and student report cards.',
  fees: 'Manage fee structures, invoices, collections, concessions and outstanding dues.',
  expenses: 'Record school expenses and monitor operating costs.',
  library: 'Manage the book catalogue, book issues, returns and overdue records.',
  transport: 'Manage school vehicles, transport routes, stops and student allocations.',
  inventory: 'Track school assets, stock, purchases and vendors.',
  hr: 'Manage staff attendance, leave records, salary structures and payroll.',
  communication: 'Publish school announcements and manage parent communication.',
  messages: 'View demo communication history and message activity.',
  reports: 'Explore academic, attendance, student and financial reports.',
  certificates: 'Prepare student certificates and manage printable templates.',
  settings: 'Configure school profile, academic preferences and demo settings.',
};

export default async function ModulePage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = slug.join('/');
  const key = slug[0] || '';
  const title = path.split('/').map((part) => part.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())).join(' / ');
  const description = descriptions[key] || 'This workspace is part of the School ERP demonstration.';
  return (
    <div className="content">
      <div className="page-heading">
        <div><div className="eyebrow">SCHOOL MANAGEMENT SYSTEM</div><h1 className="page-title">{title}</h1><div className="page-subtitle">{description}</div></div>
        <Link href="/dashboard" className="secondary-button"><ArrowLeft size={14}/> Dashboard</Link>
      </div>
      <section className="module-placeholder">
        <div style={{width:58,height:58,margin:'0 auto 16px',borderRadius:16,background:'#edf3ff',color:'#315fce',display:'grid',placeItems:'center'}}><Construction size={27}/></div>
        <h2 style={{fontSize:18,margin:'0 0 8px',color:'#263650'}}>{title} workspace</h2>
        <p style={{fontSize:12,color:'#8290a4',maxWidth:440,margin:'0 auto',lineHeight:1.7}}>{description}</p>
        <div style={{display:'inline-flex',alignItems:'center',gap:7,marginTop:18,padding:'8px 12px',background:'#fff6e7',color:'#a87621',borderRadius:30,fontSize:10,fontWeight:700}}><GraduationCap size={13}/> Planned for the next implementation phase</div>
      </section>
    </div>
  );
}
