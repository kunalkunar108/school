import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarCheck, CalendarDays,
  GraduationCap, IndianRupee, Plus, UserPlus, Users, Wallet, FileText, Megaphone, ChartNoAxesCombined, Settings, ShieldCheck,
} from 'lucide-react';

const stats = [
  { label: 'Total Students', value: '1,200', change: '+8.2%', note: 'Compared to last session', icon: GraduationCap, color: '#edf2ff', ink: '#416bd0' },
  { label: 'Teaching Staff', value: '60', change: '+4.5%', note: 'Across 14 classes', icon: Users, color: '#e9f8f2', ink: '#15966b' },
  { label: "Today's Attendance", value: '92.5%', change: '+2.1%', note: '1,110 students present', icon: CalendarCheck, color: '#fff5e5', ink: '#d3942d' },
  { label: 'Fees Collected', value: '₹8.4L', change: '+12.8%', note: 'This academic session', icon: Wallet, color: '#f3edff', ink: '#8860c9' },
];


const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const collected = [42,58,49,72,64,83,69,91,76,86,95,88];
const expected = [58,65,61,78,72,88,77,96,84,94,100,97];

const students = [
  { name: 'Aarav Kumar', id: 'CPS2026001', className: 'Class 10 - A', date: '28 Nov 2026', fee: 'Paid', initials: 'AK' },
  { name: 'Ananya Singh', id: 'CPS2026002', className: 'Class 8 - B', date: '28 Nov 2026', fee: 'Pending', initials: 'AS' },
  { name: 'Vivaan Sharma', id: 'CPS2026003', className: 'Class 12 - A', date: '27 Nov 2026', fee: 'Paid', initials: 'VS' },
  { name: 'Diya Kumari', id: 'CPS2026004', className: 'Class 6 - C', date: '27 Nov 2026', fee: 'Overdue', initials: 'DK' },
];

const activities = [
  { title: 'New admission completed', detail: 'Aarav Kumar · Class 10-A', time: '10 minutes ago', icon: UserPlus, bg: '#edf2ff', color: '#416bd0' },
  { title: 'Fee payment received', detail: '₹12,500 · Ananya Singh', time: '35 minutes ago', icon: IndianRupee, bg: '#e9f8f2', color: '#15966b' },
  { title: 'Attendance submitted', detail: 'Class 8-B · Ritu Verma', time: '1 hour ago', icon: CalendarCheck, bg: '#fff5e5', color: '#d3942d' },
  { title: 'Library book issued', detail: 'The Discovery of India · Class 9', time: '2 hours ago', icon: BookOpen, bg: '#f3edff', color: '#8860c9' },
];

function PanelHeading({ title, subtitle, action }: { title: string; subtitle: string; action?: string }) {
  return <div className="panel-heading"><div><h2 className="panel-title">{title}</h2><div className="panel-subtitle">{subtitle}</div></div>{action && <Link className="secondary-button" href="/reports/financial">{action}<ArrowRight size={13}/></Link>}</div>;
}

export default function DashboardPage() {
  return (
    <div className="content">
      <div className="page-heading">
        <div><div className="eyebrow">SATURDAY, 28 NOVEMBER 2026</div><h1 className="page-title">Good morning, Ananya 👋</h1><div className="page-subtitle">Here&apos;s what&apos;s happening at Crescent Public School today.</div></div>
        <Link className="primary-button" href="/admissions"><Plus size={15}/> Quick action</Link>
      </div>

      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return <article className="stat-card" key={stat.label}>
            <div className="stat-top"><span>{stat.label}</span><span className="stat-icon" style={{background: stat.color, color: stat.ink}}><Icon size={18}/></span></div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-foot"><span className="positive"><ArrowUpRight size={11} style={{display:'inline',verticalAlign:'middle'}}/> {stat.change}</span> &nbsp;{stat.note}</div>
          </article>;
        })}
      </section>

      <section className="dashboard-grid">
        <article className="panel">
          <PanelHeading title="Fee collection overview" subtitle="Monthly collection against expected fees" action="View report"/>
          <div className="chart-legend"><span><i className="legend-dot" style={{background:'#4778df'}}/> Collected</span><span><i className="legend-dot" style={{background:'#a9c2f5'}}/> Expected</span></div>
          <div className="bar-chart">
            {months.map((month, index) => <div className="bar-pair" key={month} title={month + ': collected ' + collected[index] + '%, expected ' + expected[index] + '%'}>
              <div className="bar primary" style={{height: collected[index] + '%'}}/><div className="bar secondary" style={{height: expected[index] + '%'}}/>
            </div>)}
          </div>
          <div className="bar-labels">{months.map((month) => <span key={month}>{month}</span>)}</div>
        </article>

        <article className="panel">
          <PanelHeading title="Today's attendance" subtitle="Student attendance distribution"/>
          <div className="attendance-summary">
            <div className="donut"><div className="donut-inner"><div className="donut-value">92.5%</div><div className="donut-caption">Present today</div></div></div>
            <div className="legend-list">
              {[['Present','1,110','#315fce'],['Absent','60','#e77c78'],['Late','24','#f2b84b'],['On leave','6','#dfe5ef']].map(([name,value,color]) => <div className="legend-row" key={name}><span className="legend-name"><i className="legend-dot" style={{background:color}}/>{name}</span><strong>{value}</strong></div>)}
            </div>
          </div>
        </article>
      </section>

      <section className="bottom-grid">
        <article className="panel">
          <PanelHeading title="Recent admissions" subtitle="Latest student registrations" action="View all"/>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>STUDENT</th><th>CLASS</th><th>ADMISSION DATE</th><th>FEE STATUS</th></tr></thead>
              <tbody>{students.map((student) => <tr key={student.id}>
                <td><div className="student-cell"><div className="student-avatar">{student.initials}</div><div><div className="student-name">{student.name}</div><div className="student-id">{student.id}</div></div></div></td>
                <td>{student.className}</td><td>{student.date}</td><td><span className={'status ' + student.fee.toLowerCase()}>{student.fee}</span></td>
              </tr>)}</tbody>
            </table>
          </div>
        </article>
        <article className="panel">
          <PanelHeading title="Recent activity" subtitle="Latest updates across your school"/>
          <div className="activity-list">{activities.map((activity) => {
            const Icon = activity.icon;
            return <div className="activity-item" key={activity.title}><div className="activity-icon" style={{background:activity.bg,color:activity.color}}><Icon size={15}/></div><div><div className="activity-title">{activity.title}</div><div className="activity-meta">{activity.detail} · {activity.time}</div></div></div>;
          })}</div>
        </article>
      </section>

      <section className="panel" style={{marginTop:17}}>
        <PanelHeading title="Quick access" subtitle="Frequently used school operations"/>
        <div className="quick-actions">
          <a className="quick-action" href="/students"><span className="quick-icon"><GraduationCap size={16}/></span>Manage students<ArrowRight size={13}/></a>
          <a className="quick-action" href="/attendance"><span className="quick-icon"><CalendarCheck size={16}/></span>Mark attendance<ArrowRight size={13}/></a>
          <a className="quick-action" href="/fees"><span className="quick-icon"><Wallet size={16}/></span>Collect fees<ArrowRight size={13}/></a>
          <a className="quick-action" href="/timetable"><span className="quick-icon"><CalendarDays size={16}/></span>View timetable<ArrowRight size={13}/></a>
        </div>
      </section>

      <section className="panel" style={{marginTop:17}}>
        <PanelHeading title="Extended school workspace" subtitle="Newly added tools for documents, families, insights and administration"/>
        <div className="quick-actions">
          <a className="quick-action" href="/certificates"><span className="quick-icon"><FileText size={16}/></span>Generate certificates<ArrowRight size={13}/></a>
          <a className="quick-action" href="/communication"><span className="quick-icon"><Megaphone size={16}/></span>Publish announcements<ArrowRight size={13}/></a>
          <a className="quick-action" href="/reports"><span className="quick-icon"><ChartNoAxesCombined size={16}/></span>School reports<ArrowRight size={13}/></a>
          <a className="quick-action" href="/parent-portal"><span className="quick-icon"><Users size={16}/></span>Parent portal preview<ArrowRight size={13}/></a>
          <a className="quick-action" href="/student-portal"><span className="quick-icon"><GraduationCap size={16}/></span>Student portal preview<ArrowRight size={13}/></a>
          <a className="quick-action" href="/settings"><span className="quick-icon"><Settings size={16}/></span>School settings<ArrowRight size={13}/></a>
          <a className="quick-action" href="/quality-assurance"><span className="quick-icon"><ShieldCheck size={16}/></span>Final QA checklist<ArrowRight size={13}/></a>
        </div>
      </section>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:20,color:'#9aa5b5',fontSize:10}}><span>© 2026 Crescent Public School · Demo environment</span><span>Last updated just now</span></div>
    </div>
  );
}
