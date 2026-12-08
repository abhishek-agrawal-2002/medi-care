const API = "/api";
let token = null, currentUser = null;
const $ = id => document.getElementById(id);
const roleCopy = {
 patient:["Your health, in one place","View your appointments, results and billing information."],
 clinician:["Clinical workspace","Review your assigned patients and their care information."],
 receptionist:["Front desk workspace","Coordinate patient details and appointment scheduling."],
 lab:["Laboratory workspace","Track test orders and laboratory result status."],
 billing:["Billing workspace","Review invoices and update payment status."],
 administrator:["Administration console","Monitor role access and manage the demo workspace."]
};
async function api(path, options={}) {
 const response = await fetch(API+path,{...options,headers:{"Content-Type":"application/json",...(token?{Authorization:`Bearer ${token}`}:{}) ,...(options.headers||{})}});
 const data = await response.json().catch(()=>({error:"Unexpected server response."}));
 if(!response.ok) throw new Error(data.error||"Request failed.");
 return data;
}
function showError(el,msg){$(el).textContent=msg||"";}
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();showError("login-error","");
 try{
  const result=await api("/auth/login",{method:"POST",body:JSON.stringify({email:$("email").value,password:$("password").value})});
  token=result.token;currentUser=result.user;
  $("login-view").classList.add("hidden");$("dashboard").classList.remove("hidden");$("logout").classList.remove("hidden");
  $("user-chip").textContent=result.user.name;$("page-title").textContent="Good day, "+result.user.name.split(" ")[0];
  await loadDashboard();
 }catch(err){showError("login-error",err.message);}
});
$("logout").addEventListener("click",()=>{token=null;currentUser=null;$("dashboard").classList.add("hidden");$("login-view").classList.remove("hidden");$("logout").classList.add("hidden");$("user-chip").textContent="Guest";});
function metric(label,value){return `<div class="metric"><small>${label}</small><b>${value}</b></div>`}
function table(rows,columns){
 if(!rows.length)return '<div class="empty">No records available for this account.</div>';
 return `<table class="data-table"><thead><tr>${columns.map(c=>`<th>${c.label}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${columns.map(c=>`<td>${c.key==="status"?`<span class="status ${String(r[c.key]||"").toLowerCase()}">${r[c.key]||"—"}</span>`:(r[c.key]??"—")}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
async function loadDashboard(){
 const role=currentUser.role;const copy=roleCopy[role];
 $("welcome-title").textContent=copy[0];$("welcome-desc").textContent=copy[1];$("role-pill").textContent=role.toUpperCase();
 let path="/appointments", title="Appointments", rows=[], cols=[];
 if(role==="patient"){
  const [appts,labs,bills]=await Promise.all([api("/appointments"),api("/lab-results"),api("/invoices")]);
  $("metrics").innerHTML=metric("Appointments",appts.length)+metric("Lab results",labs.length)+metric("Invoices",bills.length);
  rows=appts;cols=[{key:"date",label:"DATE"},{key:"time",label:"TIME"},{key:"reason",label:"REASON"},{key:"status",label:"STATUS"}];title="Your appointments";
 }else if(role==="clinician"){
  const [patients,appts]=await Promise.all([api("/patients"),api("/appointments")]);
  $("metrics").innerHTML=metric("Assigned patients",patients.length)+metric("Appointments",appts.length)+metric("Care team","Active");
  rows=patients;cols=[{key:"name",label:"PATIENT"},{key:"dob",label:"DATE OF BIRTH"},{key:"diagnosis",label:"DIAGNOSIS"},{key:"phone",label:"PHONE"}];title="Assigned patients";
 }else if(role==="receptionist"){
  const [patients,appts]=await Promise.all([api("/patients"),api("/appointments")]);
  $("metrics").innerHTML=metric("Patient directory",patients.length)+metric("Appointments",appts.length)+metric("Scheduling","Enabled");
  rows=patients;cols=[{key:"name",label:"PATIENT"},{key:"dob",label:"DATE OF BIRTH"},{key:"phone",label:"PHONE"},{key:"email",label:"EMAIL"}];title="Patient directory";
  $("action-panel").classList.remove("hidden");
 }else if(role==="lab"){
  rows=await api("/lab-results");$("metrics").innerHTML=metric("Lab orders",rows.length)+metric("Ready",rows.filter(x=>x.status==="ready").length)+metric("Processing",rows.filter(x=>x.status==="processing").length);
  cols=[{key:"orderName",label:"TEST"},{key:"patientId",label:"PATIENT ID"},{key:"collectedAt",label:"COLLECTED"},{key:"status",label:"STATUS"}];title="Laboratory queue";
 }else if(role==="billing"){
  rows=await api("/invoices");$("metrics").innerHTML=metric("Invoices",rows.length)+metric("Paid",rows.filter(x=>x.status==="paid").length)+metric("Outstanding",rows.filter(x=>x.status==="unpaid").length);
  cols=[{key:"id",label:"INVOICE"},{key:"patientId",label:"PATIENT ID"},{key:"description",label:"DESCRIPTION"},{key:"amount",label:"AMOUNT (INR)"},{key:"status",label:"STATUS"}];title="Invoice register";
 }else{
  const [users,patients,appts]=await Promise.all([api("/admin/users"),api("/patients"),api("/appointments")]);
  $("metrics").innerHTML=metric("System users",users.length)+metric("Patient records",patients.length)+metric("Appointments",appts.length);
  rows=users;cols=[{key:"name",label:"USER"},{key:"email",label:"EMAIL"},{key:"role",label:"ROLE"},{key:"id",label:"USER ID"}];title="System user directory";
 }
 $("table-title").textContent=title;$("data-area").innerHTML=table(rows,cols);
}
$("action-form").addEventListener("submit",async e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());
 try{await api("/appointments",{method:"POST",body:JSON.stringify(data)});showError("action-message","Appointment created successfully.");e.target.reset();await loadDashboard();}
 catch(err){showError("action-message",err.message);}
});
