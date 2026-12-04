import { useOutletContext } from "react-router-dom";
import { bookingAPI, professionalAPI } from "../services/api";

import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import {
  Search, Filter, MapPin, Clock3, Check, X,
  CalendarDays, BriefcaseBusiness, Wallet, TrendingUp,
  ArrowUpRight, Download, Star, UserRound, Phone, Mail,
  ShieldCheck, Save, BellRing, LockKeyhole, Globe,
  CircleDollarSign, CheckCircle2, Camera, Settings2
} from "lucide-react";

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-700">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-3xl font-black tracking-tight">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

function DemoNotice() {
  return (
    <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-800">
      Preview mode: displayed records and amounts are sample data, not live bookings or earnings.
    </div>
  );
}

export function useLiveRequests(){
 const [records,setRecords]=useState([]), [error,setError]=useState(''), [loading,setLoading]=useState(true);
 const refresh=useCallback(async()=>{try{const data=await bookingAPI.getProviderRequests();setRecords(data.bookings);setError('');}catch(e){setRecords([]);setError(e.message);}finally{setLoading(false);}},[]);
 useEffect(()=>{refresh();const timer=setInterval(refresh,5000);return()=>clearInterval(timer);},[refresh]);
 return {records,error,loading,refresh};
}
const statusLabel=s=>({pending:'Pending',accepted:'Accepted',rejected:'Declined',in_progress:'In progress',completed:'Completed',cancelled:'Cancelled'}[s]||s);
const mapJob=b=>({id:b._id,customer:b.customer?.name||'Customer',service:b.service,time:new Date(b.scheduledAt).toLocaleString(),date:new Date(b.scheduledAt).toLocaleString(),location:b.address,amount:b.estimatedPrice,status:statusLabel(b.status),initials:(b.customer?.name||'C').slice(0,2).toUpperCase(),payment:b.paymentStatus,description:b.description,phone:b.customer?.phone});
export function BookingRequests() {
  const {records,error,loading,refresh}=useLiveRequests();
  const requests=records.map(mapJob);
  const [actionError,setActionError]=useState(""); const [busy,setBusy]=useState(false);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  const updateStatus=async(id,status)=>{setBusy(true);setActionError('');try{await bookingAPI.updateStatus(id,status==='Accepted'?'accepted':'rejected');await refresh();}catch(e){setActionError(e.message);}finally{setBusy(false);}};

  const visibleRequests = requests.filter((item) => {
    const matchesFilter = filter === "All" || item.status === filter;
    const matchesQuery = `${item.customer} ${item.service} ${item.id}`
      .toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
      <PageHeading
        eyebrow="Manage incoming work"
        title="Booking Requests"
        description="Review customer requests and decide which jobs to take."
      />
      {loading && <p>Loading bookings…</p>}{(error||actionError) && <p role="alert" className="text-red-700">{error||actionError}</p>}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4">
          <Search size={19} className="text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer, service or booking ID"
            className="w-full py-3.5 text-sm outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={17} className="text-slate-500" />
          {["All", "Pending", "Accepted", "Declined"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                filter === item
                  ? "bg-blue-700 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-blue-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {visibleRequests.map((request, index) => (
          <motion.article
            key={request.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-black text-blue-700">
                {request.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold">{request.customer}</h3>
                  <span className="text-xs text-slate-400">#{request.id}</span>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                    request.status === "Pending" ? "bg-amber-50 text-amber-700" :
                    request.status === "Accepted" ? "bg-emerald-50 text-emerald-700" :
                    "bg-red-50 text-red-700"
                  }`}>{request.status}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{request.service}</p><p className="text-xs text-slate-500">{request.description} · {request.phone} · Payment: {request.payment}</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5"><Clock3 size={14} />{request.time}</span>
                  <span className="flex items-center gap-1.5"><MapPin size={14} />{request.location}</span>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-xs text-slate-400">Estimated service amount</p>
                <p className="mt-1 text-2xl font-black">₹{request.amount}</p>
              </div>
            </div>

            {request.status === "Pending" && (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 sm:pl-[60px]">
                <button disabled={busy} onClick={() => updateStatus(request.id, "Accepted")} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700">
                  <Check size={16} /> Accept request
                </button>
                <button disabled={busy} onClick={() => updateStatus(request.id, "Declined")} className="flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-bold text-red-600 hover:bg-red-50">
                  <X size={16} /> Decline
                </button>
              </div>
            )}
          </motion.article>
        ))}

        {visibleRequests.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            No matching booking requests.
          </div>
        )}
      </div>
    </main>
  );
}

export function MyJobs() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  const {records,error,loading,refresh}=useLiveRequests(); const [actionError,setActionError]=useState(""); const [busy,setBusy]=useState(false);
  const sampleJobs=records.filter(b=>["accepted","in_progress","completed"].includes(b.status)).map(mapJob);
  const jobs = sampleJobs.filter((job) =>
    (filter === "All" || job.status === filter) &&
    `${job.id} ${job.customer} ${job.service}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
      <PageHeading
        eyebrow="Your work schedule"
        title="My Jobs"
        description="Keep track of accepted bookings and completed work."
      />
      {loading && <p>Loading jobs…</p>}{(error||actionError) && <p role="alert" className="text-red-700">{error||actionError}</p>}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {[
          { title: "All jobs", value: sampleJobs.length, icon: BriefcaseBusiness },
          { title: "In progress", value: sampleJobs.filter(j=>j.status==="In progress").length, icon: Clock3 },
          { title: "Completed", value: sampleJobs.filter(j=>j.status==="Completed").length, icon: CheckCircle2 },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <Icon className="text-blue-700" size={23} />
              <p className="mt-4 text-sm text-slate-500">{item.title}</p>
              <p className="mt-1 text-3xl font-black">{item.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search jobs..."
          className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
        <div className="flex gap-2">
          {["All", "Accepted", "In progress", "Completed"].map((item) => (
            <button key={item} onClick={() => setFilter(item)} className={`rounded-xl px-4 py-3 text-xs font-bold ${filter === item ? "bg-blue-700 text-white" : "border border-slate-200 bg-white text-slate-600"}`}>
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[680px] text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-5 py-4">Booking / Service</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Schedule</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {jobs.map((job) => (
              <tr key={job.id}>
                <td className="px-5 py-4">
                  <p className="font-extrabold">{job.service}</p>
                  <p className="mt-1 text-xs text-slate-400">{job.id}</p>
                </td>
                <td className="px-5 py-4">{job.customer}</td>
                <td className="px-5 py-4 text-slate-500">{job.date}</td>
                <td className="px-5 py-4 font-extrabold">₹{job.amount}</td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold ${job.status === "Completed" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"}`}>
                    {job.status}
                  </span>{["Accepted","In progress"].includes(job.status)&&<button disabled={busy} className="ml-2 text-blue-700 font-bold" onClick={async()=>{setBusy(true);try{await bookingAPI.updateStatus(job.id,job.status==="Accepted"?"in_progress":"completed");await refresh();}catch(e){setActionError(e.message);}finally{setBusy(false);}}}>{job.status==="Accepted"?"Start service":"Complete service"}</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {jobs.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No jobs found.</p>}
      </div>
    </main>
  );
}

export function Earnings() {
  const [period, setPeriod] = useState("This month");

  const transactions = [
    { id: "TX2041", service: "Fan Installation", date: "10 Oct 2026", amount: 299, status: "Paid" },
    { id: "TX2038", service: "Switch Repair", date: "09 Oct 2026", amount: 199, status: "Paid" },
    { id: "TX2024", service: "Wiring Inspection", date: "07 Oct 2026", amount: 499, status: "Processing" },
    { id: "TX2017", service: "Light Installation", date: "05 Oct 2026", amount: 249, status: "Paid" },
  ];

  const bars = [35, 58, 43, 75, 53, 84, 64, 92, 61, 76, 49, 88];

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
      <PageHeading
        eyebrow="Income overview"
        title="Earnings"
        description="Review your sample revenue and transaction history."
        action={
          <button onClick={() => window.print()} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold hover:bg-slate-50">
            <Download size={17} /> Print report
          </button>
        }
      />
      <DemoNotice />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-800 p-6 text-white shadow-lg shadow-blue-100">
          <Wallet size={24} />
          <p className="mt-5 text-sm text-blue-100">Total earnings · demo</p>
          <p className="mt-2 text-3xl font-black">₹18,450</p>
          <p className="mt-3 text-xs text-blue-100">Sample amount, not real payouts</p>
        </div>
        {[
          { label: "Pending payout", amount: "₹1,250", icon: Clock3 },
          { label: "Completed jobs", amount: "10", icon: CheckCircle2 },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-6">
              <Icon size={24} className="text-blue-700" />
              <p className="mt-5 text-sm text-slate-500">{item.label}</p>
              <p className="mt-2 text-3xl font-black">{item.amount}</p>
            </div>
          );
        })}
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-black">Earnings overview</h3>
            <p className="mt-1 text-xs text-slate-500">Illustrative monthly activity</p>
          </div>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold outline-none">
            <option>This month</option>
            <option>Last month</option>
            <option>Last 12 months</option>
          </select>
        </div>

        <div className="mt-8 flex h-52 items-end gap-2 border-b border-slate-200 pb-2 sm:gap-4">
          {bars.map((height, index) => (
            <motion.div
              key={`${period}-${index}`}
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ delay: index * 0.03, duration: 0.35 }}
              title={`Sample period ${index + 1}`}
              className={`flex-1 rounded-t-md ${index === 7 ? "bg-blue-700" : "bg-blue-100 hover:bg-blue-300"}`}
            />
          ))}
        </div>
        <div className="mt-3 flex justify-between text-[10px] text-slate-400 sm:text-xs">
          <span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span>
        </div>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <h3 className="text-lg font-black">Recent transactions</h3>
          <p className="mt-1 text-xs text-slate-500">Sample service payments.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-4">Transaction</th>
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {transactions.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4 text-xs text-slate-500">{item.id}</td>
                  <td className="px-5 py-4 font-semibold">{item.service}</td>
                  <td className="px-5 py-4 text-slate-500">{item.date}</td>
                  <td className="px-5 py-4 font-extrabold">₹{item.amount}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold ${item.status === "Paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function ProviderProfile(){
 const {updateAccount}=useOutletContext();
 const [name,setName]=useState('');
 const [profile,setProfile]=useState({category:'Electrician',service:'',price:'',experience:'',location:'',available:false});const [user,setUser]=useState(null),[error,setError]=useState(''),[saved,setSaved]=useState(false),[busy,setBusy]=useState(true);
 useEffect(()=>{professionalAPI.get().then(d=>{setUser(d.user);updateAccount(d.user);setName(d.user?.name||'');setProfile(p=>({...p,...d.professionalProfile}));}).catch(e=>setError(e.message)).finally(()=>setBusy(false));},[]);
 return <main className="mx-auto max-w-5xl p-7"><PageHeading eyebrow="Professional identity" title="My Profile" description="Configure your service to appear in customer search."/><form className="mt-6 rounded-2xl border bg-white p-6 space-y-5" onSubmit={async e=>{e.preventDefault();setBusy(true);setSaved(false);setError('');try{const result=await professionalAPI.save({...profile,name:name.trim(),price:Number(profile.price),experience:Number(profile.experience)});setUser(u=>({...u,...result.user}));setName(result.user.name);updateAccount(result.user);setSaved(true);}catch(e){setError(e.message);}finally{setBusy(false);}}}><div className="flex flex-wrap items-center gap-4 border-b pb-5"><div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-blue-700">{user?.professionalPhoto?<img src={user.professionalPhoto} alt="Your profile" className="h-full w-full object-cover"/>:<UserRound size={40}/>}</div><div><p className="font-bold">Profile picture</p><p className="text-xs text-slate-500">Visible to customers. JPG, PNG or WebP, up to 10 MB.</p><label className="mt-3 inline-block cursor-pointer rounded-xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">Upload / change<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy||!user} onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;setBusy(true);setError('');try{if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)throw Error('Choose a JPG, PNG or WebP under 10 MB');const url=URL.createObjectURL(file);let photo;try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');const scale=Math.min(1,256/Math.max(img.width,img.height));canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);photo=canvas.toDataURL('image/jpeg',0.7);}finally{URL.revokeObjectURL(url);}if(photo.length>80000)throw Error('Photo too large after compression');const d=await professionalAPI.savePhoto(photo);setUser(d.user);updateAccount(d.user);}catch(err){setError(err.message);}finally{setBusy(false);}}}/></label>{user?.professionalPhoto&&<button type="button" disabled={busy} className="ml-3 text-sm font-bold text-red-600" onClick={async()=>{setBusy(true);setError('');try{const d=await professionalAPI.savePhoto('');setUser(d.user);updateAccount(d.user);}catch(err){setError(err.message);}finally{setBusy(false);}}}>Remove</button>}</div></div><label className="block text-sm font-bold">Full name<input required maxLength={100} value={name} onChange={e=>{setName(e.target.value);setSaved(false);}} className="block w-full border border-slate-200 rounded-xl p-3 mt-2 focus:outline-blue-500" /></label><p>{user?.email}</p>{[['category','Service category'],['service','Service name'],['price','Price (₹)'],['experience','Experience (years)'],['location','Service location']].map(([key,label])=><label key={key} className="block text-sm font-bold">{label}{key==='category'?<select className="block w-full border rounded-xl p-3 mt-2" value={profile[key]} onChange={e=>setProfile(p=>({...p,[key]:e.target.value}))}>{['Electrician','Plumber','AC Repair','Mechanic','Cleaning','Carpenter','Painting','Home Repair'].map(c=><option key={c}>{c}</option>)}</select>:<input required type={['price','experience'].includes(key)?'number':'text'} min="0" value={profile[key]??''} onChange={e=>setProfile(p=>({...p,[key]:e.target.value}))} className="block w-full border rounded-xl p-3 mt-2"/>}</label>)}<label className="flex gap-3"><input type="checkbox" checked={!!profile.available} onChange={e=>setProfile(p=>({...p,available:e.target.checked}))}/> Available for bookings</label><button disabled={busy||!user} className="bg-blue-700 text-white rounded-xl px-6 py-3 font-bold">Save profile</button>{saved&&<p className="text-green-700">Profile saved to MongoDB.</p>}{error&&<p role="alert" className="text-red-700">{error}</p>}</form></main>;
}

export function ProviderSettings() {
  const [settings, setSettings] = useState({
    bookingAlerts: true,
    emailUpdates: true,
    publicProfile: true,
    onlineStatus: true,
  });

  const toggle = (key) => setSettings((old) => ({ ...old, [key]: !old[key] }));

  const switches = [
    { key: "bookingAlerts", title: "Booking notifications", description: "Show alerts for new customer requests.", icon: BellRing },
    { key: "emailUpdates", title: "Email updates", description: "Receive account and activity updates by email.", icon: Mail },
    { key: "publicProfile", title: "Public profile visibility", description: "Allow customers to find your professional profile.", icon: Globe },
    { key: "onlineStatus", title: "Available for work", description: "Display that you are currently open to requests.", icon: CheckCircle2 },
  ];

  return (
    <main className="mx-auto max-w-[1000px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
      <PageHeading
        eyebrow="Preferences and account"
        title="Settings"
        description="Control your workspace preferences in this UI preview."
      />
      <DemoNotice />

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <h3 className="text-lg font-black">Preferences</h3>
          <p className="mt-1 text-sm text-slate-500">Switch these preview settings on or off.</p>
        </div>

        <div className="divide-y divide-slate-100">
          {switches.map((item) => {
            const Icon = item.icon;
            const enabled = settings[item.key];

            return (
              <div key={item.key} className="flex items-center gap-4 p-5 sm:p-6">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon size={21} />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-extrabold">{item.title}</h4>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{item.description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.title}
                  onClick={() => toggle(item.key)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${enabled ? "bg-blue-700" : "bg-slate-300"}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${enabled ? "left-6" : "left-1"}`} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
            <LockKeyhole size={22} />
          </div>
          <div>
            <h3 className="font-extrabold">Security & account access</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Password changes, active sessions and account recovery will be connected when the security APIs are added.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}