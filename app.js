/* Attendly demo app: localStorage-backed sample attendance + two public APIs. */
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast?latitude=7.07&longitude=125.6&daily=temperature_2m_mean,precipitation_sum&forecast_days=7&timezone=Asia%2FManila";
const HOLIDAY_URL = year => `https://nagerholidays.com/api/v4/Holidays/PH/${year}`;
const STORAGE_KEY = "attendly-demo-v1";
const today = new Date();
const isoToday = localDate(today);
const sampleStudents = [
  {id:"s1",name:"Alex Reyes",className:"BSIT 2A"},
  {id:"s2",name:"Bianca Cruz",className:"BSIT 2A"},
  {id:"s3",name:"Carlos Mendoza",className:"BSIT 2A"},
  {id:"s4",name:"Diana Flores",className:"BSIT 2A"},
  {id:"s5",name:"Ethan Garcia",className:"BSIT 2A"},
  {id:"s6",name:"Faith Navarro",className:"BSIT 2A"}
];
const dayOffset = n => {const d=new Date();d.setDate(d.getDate()+n);return localDate(d)};
const initialRecords = [
  ...sampleStudents.map((s,i)=>({id:"r"+i,studentId:s.id,date:isoToday,className:s.className,status:["Present","Present","Present","Late","Absent","Present"][i],note:""})),
  ...sampleStudents.slice(0,4).map((s,i)=>({id:"p"+i,studentId:s.id,date:dayOffset(-1),className:s.className,status:["Present","Present","Late","Present"][i],note:""})),
  ...sampleStudents.slice(0,5).map((s,i)=>({id:"q"+i,studentId:s.id,date:dayOffset(-2),className:s.className,status:["Present","Absent","Present","Present","Late"][i],note:""})),
  ...sampleStudents.slice(0,5).map((s,i)=>({id:"t"+i,studentId:s.id,date:dayOffset(-3),className:s.className,status:["Present","Present","Present","Absent","Present"][i],note:""})),
  ...sampleStudents.slice(0,4).map((s,i)=>({id:"u"+i,studentId:s.id,date:dayOffset(-4),className:s.className,status:["Present","Late","Present","Present"][i],note:""})),
  ...sampleStudents.slice(0,5).map((s,i)=>({id:"v"+i,studentId:s.id,date:dayOffset(-5),className:s.className,status:["Present","Present","Absent","Present","Present"][i],note:""})),
  ...sampleStudents.slice(0,5).map((s,i)=>({id:"w"+i,studentId:s.id,date:dayOffset(-6),className:s.className,status:["Present","Present","Present","Present","Late"][i],note:""}))
];
let db = loadDB();
let role = "teacher", currentStudent = "s1", charts = {}, weatherData = null, holidayData = [];
function localDate(d){const x=new Date(d.getTime()-d.getTimezoneOffset()*60000);return x.toISOString().slice(0,10)}
function loadDB(){try{const x=JSON.parse(localStorage.getItem(STORAGE_KEY));if(x?.students&&x?.records)return x}catch(e){}return {students:sampleStudents,records:initialRecords}}
function saveDB(){localStorage.setItem(STORAGE_KEY,JSON.stringify(db))}
function el(id){return document.getElementById(id)}
function initials(name){return name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}
function student(id){return db.students.find(s=>s.id===id)||{name:"Unknown student",className:"—"}}
function fmtDate(date){return new Date(date+"T00:00:00").toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"})}
function recordsFor(date){return db.records.filter(r=>r.date===date)}
function countStatus(rows,status){return rows.filter(r=>r.status===status).length}
function setText(id,value){el(id).textContent=value}
function toast(msg){const t=el("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2500)}
function go(view){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="view-"+view));document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));setText("pageCrumb",({overview:"Overview",records:"Attendance records",analytics:"Analytics",calendar:"Calendar & holidays"})[view]);if(view==="records")renderRecords();if(view==="analytics")renderAnalytics();if(view==="calendar")renderHolidays();el("sidebar").classList.remove("open")}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.goto)));
el("menuToggle").addEventListener("click",()=>el("sidebar").classList.toggle("open"));
el("roleSelect").addEventListener("change",e=>{role=e.target.value;applyRole()});
function applyRole(){
 const isTeacher=role==="teacher";
 document.querySelectorAll(".teacher-only").forEach(n=>n.hidden=!isTeacher);
 el("teacherStats").hidden=!isTeacher;el("studentStats").hidden=isTeacher;
 el("sidebarName").textContent=isTeacher?"Jamie Santos":student(currentStudent).name;
 el("sidebarRole").textContent=isTeacher?"Teacher account":"Student account";
 el("topAvatar").textContent=isTeacher?"JS":initials(student(currentStudent).name);
 setText("welcomeTitle",isTeacher?"Good day, Jamie":"Hello, "+student(currentStudent).name.split(" ")[0]);
 setText("welcomeSubtitle",isTeacher?"Here’s what’s happening with attendance today.":"Here is your personal attendance summary.");
 setText("recentTitle",isTeacher?"Recent attendance":"My attendance history");
 setText("recentSubtitle",isTeacher?"Latest updates from your class":"Your most recent attendance records");
 if(!isTeacher){el("recentRows").innerHTML="";renderRecent();}refreshDashboard();
}
function updateStats(){
 const todayRows=recordsFor(isoToday),present=countStatus(todayRows,"Present"),absent=countStatus(todayRows,"Absent"),late=countStatus(todayRows,"Late");
 setText("totalStudents",db.students.length);setText("presentToday",present);setText("absentToday",absent);setText("lateToday",late);
 setText("presentRate",(db.students.length?Math.round(present/db.students.length*100):0)+"%");
 const mine=db.records.filter(r=>r.studentId===currentStudent),p=countStatus(mine,"Present"),a=countStatus(mine,"Absent"),l=countStatus(mine,"Late"),total=mine.length;
 setText("myRate",(total?Math.round(p/total*100):0)+"%");setText("myPresent",p);setText("myAbsent",a);setText("myLate",l);
}
function baseChartOptions(){return {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{backgroundColor:"#20283b",padding:10,titleFont:{family:"DM Sans"},bodyFont:{family:"DM Sans"}}},scales:{x:{grid:{display:false},ticks:{color:"#9aa1af",font:{size:9,family:"DM Sans"}}},y:{beginAtZero:true,grid:{color:"#f0f1f5"},ticks:{color:"#9aa1af",font:{size:9,family:"DM Sans"},precision:0}}}}}
function destroyCharts(){Object.values(charts).forEach(c=>c?.destroy());charts={}}
function renderCharts(){
 if(!window.Chart)return;destroyCharts();
 const todays=recordsFor(isoToday),p=countStatus(todays,"Present"),a=countStatus(todays,"Absent"),l=countStatus(todays,"Late");
 charts.status=new Chart(el("statusChart"),{type:"doughnut",data:{labels:["Present","Absent","Late"],datasets:[{data:[p,a,l],backgroundColor:["#25b889","#ed777e","#efb34f"],borderWidth:0,hoverOffset:5}]},options:{responsive:true,maintainAspectRatio:false,cutout:"73%",plugins:{legend:{display:false}}}});
 el("statusLegend").innerHTML=[["Present","#25b889",p],["Absent","#ed777e",a],["Late","#efb34f",l]].map(x=>`<span><i class="legend-dot" style="background:${x[1]}"></i>${x[0]} <b>${x[2]}</b></span>`).join("");
 const labels=Array.from({length:7},(_,i)=>dayOffset(i-6));
 const vals=labels.map(d=>countStatus(recordsFor(d),"Present"));
 charts.weekly=new Chart(el("weeklyChart"),{type:"line",data:{labels:labels.map(d=>new Date(d+"T00:00:00").toLocaleDateString("en",{weekday:"short"})),datasets:[{label:"Present",data:vals,borderColor:"#8068e6",backgroundColor:"#8068e622",fill:true,tension:.38,pointRadius:3,pointBackgroundColor:"#8068e6"}]},options:baseChartOptions()});
}
function renderRecent(){
 let rows=[...db.records].sort((a,b)=>b.date.localeCompare(a.date)).filter(r=>role==="teacher"||r.studentId===currentStudent).slice(0,6);
 el("recentRows").innerHTML=rows.length?rows.map(r=>`<tr><td><div class="student-cell"><span class="student-avatar">${initials(student(r.studentId).name)}</span>${student(r.studentId).name}</div></td><td>${fmtDate(r.date)}</td><td>${r.className}</td><td><span class="status ${r.status}">${r.status}</span></td></tr>`).join(""):`<tr><td colspan="4">No attendance records yet.</td></tr>`;
}
function refreshDashboard(){updateStats();renderCharts();renderRecent();if(role==="student"){el("recentRows").closest("table").querySelector("thead").innerHTML="<tr><th>DATE</th><th>CLASS</th><th>STATUS</th><th>NOTE</th></tr>";el("recentRows").innerHTML=db.records.filter(r=>r.studentId===currentStudent).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(r=>`<tr><td>${fmtDate(r.date)}</td><td>${r.className}</td><td><span class="status ${r.status}">${r.status}</span></td><td>${r.note||"—"}</td></tr>`).join("")||'<tr><td colspan="4">No records found.</td></tr>';}else el("recentRows").closest("table").querySelector("thead").innerHTML="<tr><th>STUDENT</th><th>DATE</th><th>CLASS</th><th>STATUS</th></tr>";}
function renderRecords(){
 const search=el("searchInput").value.toLowerCase(),date=el("dateFilter").value,status=el("statusFilter").value;
 const rows=[...db.records].filter(r=>student(r.studentId).name.toLowerCase().includes(search)&&(!date||r.date===date)&&(status==="all"||r.status===status)).sort((a,b)=>b.date.localeCompare(a.date));
 el("recordsRows").innerHTML=rows.length?rows.map(r=>`<tr><td><div class="student-cell"><span class="student-avatar">${initials(student(r.studentId).name)}</span>${student(r.studentId).name}</div></td><td>${fmtDate(r.date)}</td><td>${r.className}</td><td><span class="status ${r.status}">${r.status}</span></td><td>${r.note||"—"}</td><td><button class="text-btn edit-record" data-id="${r.id}">Edit</button> <button class="text-btn delete-record" data-id="${r.id}" style="color:#d36d75">Delete</button></td></tr>`).join(""):'<tr><td colspan="6">No matching records.</td></tr>';
 el("studentList").innerHTML=db.students.map(s=>`<div class="student-item"><span class="student-avatar">${initials(s.name)}</span><div><strong>${s.name}</strong><small>${s.className}</small></div><button title="Remove student" data-student="${s.id}">Remove</button></div>`).join("");
 document.querySelectorAll(".edit-record").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.id)));
 document.querySelectorAll(".delete-record").forEach(b=>b.addEventListener("click",()=>{if(confirm("Delete this attendance record?")){db.records=db.records.filter(r=>r.id!==b.dataset.id);saveDB();renderRecords();refreshDashboard();toast("Attendance record deleted.");}}));
 document.querySelectorAll("[data-student]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Remove this student and all of their records?")){db.students=db.students.filter(s=>s.id!==b.dataset.student);db.records=db.records.filter(r=>r.studentId!==b.dataset.student);saveDB();renderRecords();refreshDashboard();toast("Student removed.");}}));
}
["searchInput","dateFilter","statusFilter"].forEach(id=>el(id).addEventListener("input",renderRecords));
el("clearFilters").addEventListener("click",()=>{el("searchInput").value="";el("dateFilter").value="";el("statusFilter").value="all";renderRecords()});
el("studentForm").addEventListener("submit",e=>{e.preventDefault();const name=el("newStudentName").value.trim(),className=el("newStudentClass").value.trim();if(!name)return;db.students.push({id:"s"+Date.now(),name,className});saveDB();el("newStudentName").value="";renderRecords();refreshDashboard();toast("Student added to directory.");});
function openModal(id=null){
 const r=id?db.records.find(x=>x.id===id):null;el("recordForm").reset();el("recordId").value=r?.id||"";el("modalTitle").textContent=r?"Edit attendance":"Record attendance";
 el("recordStudent").innerHTML=db.students.map(s=>`<option value="${s.id}">${s.name}</option>`).join("");
 if(r){el("recordStudent").value=r.studentId;el("recordDate").value=r.date;el("recordClass").value=r.className;el("recordStatus").value=r.status;el("recordNote").value=r.note||"";}else{el("recordDate").value=isoToday;el("recordClass").value=db.students[0]?.className||"BSIT 2A";}
 el("recordModal").hidden=false;
}
function closeModal(){el("recordModal").hidden=true}
el("quickAddBtn").addEventListener("click",()=>openModal());el("addRecordBtn").addEventListener("click",()=>openModal());el("closeModal").addEventListener("click",closeModal);el("cancelModal").addEventListener("click",closeModal);
el("recordStudent").addEventListener("change",e=>el("recordClass").value=student(e.target.value).className);
el("recordForm").addEventListener("submit",e=>{e.preventDefault();const id=el("recordId").value;const item={id:id||"r"+Date.now(),studentId:el("recordStudent").value,date:el("recordDate").value,className:el("recordClass").value.trim(),status:el("recordStatus").value,note:el("recordNote").value.trim()};if(!item.studentId){toast("Add a student first.");return;}if(id)db.records=db.records.map(r=>r.id===id?item:r);else db.records.push(item);saveDB();closeModal();renderRecords();refreshDashboard();toast(id?"Attendance updated.":"Attendance recorded.");});
function renderAnalytics(){
 if(!window.Chart)return;
 if(charts.students)charts.students.destroy();if(charts.weather)charts.weather.destroy();
 const names=db.students.map(s=>s.name.split(" ")[0]),vals=db.students.map(s=>countStatus(db.records.filter(r=>r.studentId===s.id),"Present"));
 charts.students=new Chart(el("studentChart"),{type:"bar",data:{labels:names,datasets:[{label:"Present records",data:vals,backgroundColor:"#8a75e8",borderRadius:6,maxBarThickness:32}]},options:{...baseChartOptions(),indexAxis:"y"}});
 if(weatherData){charts.weather=new Chart(el("weatherChart"),{type:"bar",data:{labels:weatherData.time.map(d=>new Date(d+"T00:00:00").toLocaleDateString("en",{weekday:"short"})),datasets:[{type:"line",label:"Mean temperature °C",data:weatherData.temperature,borderColor:"#e8a84b",backgroundColor:"#e8a84b",yAxisID:"y",tension:.35},{type:"bar",label:"Rainfall mm",data:weatherData.rain,backgroundColor:"#8c7ae6",borderRadius:5,yAxisID:"y1"}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:true,labels:{boxWidth:8,font:{size:9}}}},scales:{x:{grid:{display:false},ticks:{font:{size:9}}},y:{beginAtZero:true,title:{display:true,text:"°C"},grid:{color:"#f0f1f5"}},y1:{beginAtZero:true,position:"right",title:{display:true,text:"mm"},grid:{display:false}}}}});}
 const total=db.records.length,p=countStatus(db.records,"Present"),rate=total?Math.round(p/total*100):0,best=db.students.map(s=>({name:s.name,p:countStatus(db.records.filter(r=>r.studentId===s.id),"Present")})).sort((a,b)=>b.p-a.p)[0];
 el("insights").innerHTML=`<div class="insight"><strong>${rate}% overall present rate</strong>${p} present records out of ${total} total attendance entries.</div><div class="insight"><strong>${best?.name||"No students yet"}</strong>Highest number of present records (${best?.p||0}) in the current sample.</div><div class="insight"><strong>Weather context</strong>${weatherData?"Forecast data loaded for Davao City. Weather is contextual and does not establish the cause of absences.":"Weather forecast is not available right now."}</div>`;
}
async function loadWeather(){
 try{
  const res=await fetch(WEATHER_URL);if(!res.ok)throw new Error("Weather request failed");const data=await res.json();
  weatherData={time:data.daily.time,temperature:data.daily.temperature_2m_mean,rain:data.daily.precipitation_sum};
  const temp=weatherData.temperature[0],rain=weatherData.rain[0];setText("weatherHeadline",`Davao City · ${temp}°C today`);setText("weatherDescription",`Forecast rainfall: ${rain} mm · Open-Meteo`);setText("weatherApiState","Connected");
 }catch(e){setText("weatherHeadline","Weather data unavailable");setText("weatherDescription","Check your internet connection and reload.");setText("weatherApiState","Unavailable");}
 if(el("view-analytics").classList.contains("active"))renderAnalytics();
}
async function loadHolidays(year=new Date().getFullYear()){
 el("holidayList").innerHTML='<div class="loading">Loading public holidays…</div>';
 try{
  const res=await fetch(HOLIDAY_URL(year));if(!res.ok)throw new Error("Holiday request failed");holidayData=await res.json();
  setText("holidayApiState","Connected");const next=holidayData.find(h=>h.date>=isoToday);
  setText("holidayHeadline",next?`Next holiday: ${next.name}`:"Holiday calendar loaded");setText("holidayDescription",next?`${fmtDate(next.date)} · Philippines`:`${holidayData.length} holidays listed for ${year}`);
  const sorted=[...holidayData].sort((a,b)=>a.date.localeCompare(b.date));
  el("holidayList").innerHTML=sorted.length?sorted.map(h=>{const d=new Date(h.date+"T00:00:00");return `<div class="holiday-item"><div class="holiday-date"><b>${d.getDate()}</b><small>${d.toLocaleDateString("en",{month:"short"})}</small></div><div><strong>${h.name}</strong><span>${fmtDate(h.date)} · ${h.nationalHoliday?"Nationwide":"Regional / subdivision"}</span></div></div>`}).join(""):'<div class="loading">No holidays returned for this year.</div>';
 }catch(e){setText("holidayApiState","Unavailable");setText("holidayHeadline","Holiday calendar unavailable");setText("holidayDescription","Could not load Nager.Date data.");el("holidayList").innerHTML='<div class="loading">Unable to load holidays. Check your connection and try again.</div>';}
}
function renderHolidays(){if(holidayData.length){const y=Number(el("holidayYear").value);const rows=holidayData.filter(h=>h.date.startsWith(String(y)));if(rows.length)el("holidayList").innerHTML=[...rows].sort((a,b)=>a.date.localeCompare(b.date)).map(h=>{const d=new Date(h.date+"T00:00:00");return `<div class="holiday-item"><div class="holiday-date"><b>${d.getDate()}</b><small>${d.toLocaleDateString("en",{month:"short"})}</small></div><div><strong>${h.name}</strong><span>${fmtDate(h.date)} · ${h.nationalHoliday?"Nationwide":"Regional / subdivision"}</span></div></div>`}).join("");else loadHolidays(y);}else loadHolidays(Number(el("holidayYear").value))}
el("holidayYear").addEventListener("change",()=>loadHolidays(Number(el("holidayYear").value)));
setText("todayLabel",today.toLocaleDateString("en-PH",{weekday:"short",month:"short",day:"numeric"}));
el("holidayYear").value=String(today.getFullYear());
applyRole();loadWeather();loadHolidays(today.getFullYear());
