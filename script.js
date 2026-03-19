const dashboard = document.getElementById("dashboard");
const logBox = document.getElementById("logBox");
const outsideTemp = document.getElementById("outsideTemp");
const weather = document.getElementById("weather");

const API_KEY="af92777221c1474959c0f0dbc813c5db";
const city="Johannesburg";

let alarmOn = false;
let history = [];
let pies = {};

/* MULTIPLE APARTMENTS */
let apartments = [
{ id:101, gasOn:true, rooms:[
{room:1,pressure:60,temp:30},
{room:2,pressure:70,temp:35},
{room:3,pressure:50,temp:28},
{room:4,pressure:65,temp:40}
]},
{ id:102, gasOn:true, rooms:[
{room:1,pressure:72,temp:45},
{room:2,pressure:68,temp:38},
{room:3,pressure:55,temp:32},
{room:4,pressure:60,temp:36}
]},
{ id:103, gasOn:true, rooms:[
{room:1,pressure:50,temp:30},
{room:2,pressure:65,temp:40},
{room:3,pressure:70,temp:42},
{room:4,pressure:55,temp:35}
]},
{ id:104, gasOn:true, rooms:[
{room:1,pressure:80,temp:60},
{room:2,pressure:75,temp:50},
{room:3,pressure:68,temp:45},
{room:4,pressure:70,temp:48}
]}
];

/* WEATHER */
function getWeather(){
fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`)
.then(res=>res.json())
.then(data=>{
outsideTemp.textContent=data.main.temp;
weather.textContent=data.weather[0].description;
});
}

/* RISK */
function calculateRisk(p,t){
return (p*0.6)+(t*0.4);
}

/* SIMULATION */
function simulateRoom(room){
room.pressure+=Math.random()*10-5;
room.temp+=Math.random()*6-3;

let status="Normal", className="normal";

if(room.pressure>95||room.temp>85){
status="Emergency"; className="emergency";
triggerAlarm();
}
else if(room.pressure>85||room.temp>70){
status="Critical"; className="critical";
}
else if(room.pressure>65){
status="Warning"; className="warning";
}

return {status,className};
}

/* ALERT */
function triggerAlarm(){
if(!alarmOn){
alarmOn=true;
document.getElementById("alarmSound").play();
showAlert("🚨 GAS EMERGENCY!");
}
}

function silenceAlarm(){
alarmOn=false;
document.getElementById("alarmSound").pause();
}

/* CONTROLS */
function shutdownGas(){
apartments.forEach(a=>a.gasOn=false);
addLog("Gas turned OFF");
}

function resetSystem(){
location.reload();
}

/* ALERT UI */
function showAlert(msg){
let box=document.getElementById("alertBox");
box.textContent=msg;
box.style.display="block";
setTimeout(()=>box.style.display="none",4000);
}

/* LOG */
function addLog(msg){
let time=new Date().toLocaleTimeString();
logBox.innerHTML=`<p>[${time}] ${msg}</p>`+logBox.innerHTML;
}

/* DASHBOARD */
function updateSystem(){

dashboard.innerHTML="";

apartments.forEach(a=>{

let html=`<div class="card"><h3>Apt ${a.id} (${a.gasOn?"Gas ON":"Gas OFF"})</h3>`;

a.rooms.forEach(r=>{

let res=simulateRoom(r);
let risk=calculateRisk(r.pressure,r.temp);

html+=`
<div class="room">
Room ${r.room} |
Temp ${r.temp.toFixed(1)}°C |
Pressure ${r.pressure.toFixed(1)}%
<span class="${res.className}">${res.status}</span>
</div>
`;

history.push(r.temp);

/* LOGGING */
if(res.className==="warning") addLog(`Warning Apt ${a.id} Room ${r.room}`);
if(res.className==="critical") addLog(`Critical Apt ${a.id} Room ${r.room}`);
if(res.className==="emergency") addLog(`🚨 Emergency Apt ${a.id} Room ${r.room}`);

});

html+="</div>";
dashboard.innerHTML+=html;

});

updateCharts();
updatePieCharts();
}

/* BAR + LINE CHART */
let riskChart, tempChart;

function updateCharts(){

let risks = apartments.map(a=>{
let total = a.rooms.reduce((sum,r)=>sum+calculateRisk(r.pressure,r.temp),0);
return total / a.rooms.length;
});

if(history.length>20) history.shift();

if(!riskChart){
riskChart=new Chart(document.getElementById("riskChart"),{
type:"bar",
data:{labels:apartments.map(a=>"Apt "+a.id),
datasets:[{label:"Risk",data:risks}]}
});
}else{
riskChart.data.datasets[0].data=risks;
riskChart.update();
}

if(!tempChart){
tempChart=new Chart(document.getElementById("tempChart"),{
type:"line",
data:{labels:history.map((_,i)=>i),
datasets:[{label:"Temp Trend",data:history}]}
});
}else{
tempChart.data.datasets[0].data=history;
tempChart.update();
}
}

/* PIE CHARTS */
function updatePieCharts(){

apartments.forEach(a=>{

let data = a.rooms.map(r=>calculateRisk(r.pressure,r.temp));
let id="pie"+a.id;

if(!pies[id]){
pies[id]=new Chart(document.getElementById(id),{
type:"pie",
data:{
labels:["Room1","Room2","Room3","Room4"],
datasets:[{data:data}]
}
});
}else{
pies[id].data.datasets[0].data=data;
pies[id].update();
}

});
}

/* AUTO RUN */
setInterval(updateSystem,3000);
getWeather();