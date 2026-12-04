// Animated particle network in the hero, inspired by the supplied reference.
(() => {
  const canvas = document.getElementById("networkCanvas");
  const ctx = canvas.getContext("2d");
  let width = 0, height = 0, particles = [], dpr = 1;
  const colors = ["rgba(243,33,43,.78)", "rgba(75,72,68,.58)", "rgba(243,33,43,.42)"];
  const pointer = { x: -1000, y: -1000 };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width; height = rect.height;
    canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(35, Math.min(85, Math.floor(width / 14)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .24, vy: (Math.random() - .5) * .24,
      r: Math.random() * 1.7 + 1, color: colors[Math.floor(Math.random() * colors.length)]
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10 || p.x > width + 10) p.vx *= -1;
      if (p.y < -10 || p.y > height + 10) p.vy *= -1;
      const dx = p.x - pointer.x, dy = p.y - pointer.y;
      if (dx * dx + dy * dy < 12000) { p.x += dx * .0008; p.y += dy * .0008; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], x = p.x - q.x, y = p.y - q.y, dist = Math.sqrt(x*x + y*y);
        if (dist < 135) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(115,105,94,${(1 - dist / 135) * .23})`;
          ctx.lineWidth = .7; ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  canvas.addEventListener("mousemove", e => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX-r.left; pointer.y = e.clientY-r.top; });
  canvas.addEventListener("mouseleave", () => { pointer.x = pointer.y = -1000; });
  window.addEventListener("resize", resize);
  resize(); draw();
})();

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "×" : "☰";
});
mainNav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  mainNav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); menuToggle.textContent = "☰";
}));

// Scroll reveal, active progress bar, and custom cursor.
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add("visible"); revealObserver.unobserve(entry.target); }
}), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

const progress = document.getElementById("scrollProgress");
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
}, { passive: true });

const cursor = document.getElementById("cursorRing");
if (window.matchMedia("(pointer:fine)").matches) {
  cursor.style.display = "block";
  window.addEventListener("mousemove", e => { cursor.style.left = `${e.clientX}px`; cursor.style.top = `${e.clientY}px`; });
  document.querySelectorAll("a,button").forEach(el => {
    el.addEventListener("mouseenter", () => cursor.classList.add("hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("hover"));
  });
}

// One-click, fully automatic multi-agent portfolio build tour.
const tourButton=document.getElementById("pageTour");
const tourToast=document.getElementById("tourToast");
const agentStatusMessage=document.getElementById("agentStatusMessage");
const agentStatusCount=document.getElementById("agentStatusCount");
const agentFocusFrame=document.getElementById("agentFocusFrame");
const agentFocusLabel=document.getElementById("agentFocusLabel");
const agentLogText=document.getElementById("agentLogText");

const agentCursors=[...document.querySelectorAll(".agent-cursor")];
let tourAudioContext=null;
let tourSoundEnabled=true;
const typedTextSpans=[];
function getTourAudio(){
 if(!tourSoundEnabled)return null;
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx)return null;
 if(!tourAudioContext)tourAudioContext=new AudioCtx();
 if(tourAudioContext.state==="suspended")tourAudioContext.resume().catch(()=>{});
 return tourAudioContext;
}
function playTourTone(frequency=620,duration=.035,volume=.018,type="sine"){
 const ctx=getTourAudio();if(!ctx)return;
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(frequency,ctx.currentTime);
 gain.gain.setValueAtTime(.0001,ctx.currentTime);
 gain.gain.exponentialRampToValueAtTime(volume,ctx.currentTime+.006);
 gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);
 osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+duration+.01);
}
function playDrawSound(){
 const ctx=getTourAudio();if(!ctx)return;
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type="sine";osc.frequency.setValueAtTime(440,ctx.currentTime);
 osc.frequency.exponentialRampToValueAtTime(880,ctx.currentTime+.22);
 gain.gain.setValueAtTime(.0001,ctx.currentTime);
 gain.gain.exponentialRampToValueAtTime(.035,ctx.currentTime+.025);
 gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.26);
 osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.28);
}
function moveCursorAlongText(cursor,span,charIndex){
 if(!cursor||!span)return;
 const textNode=span.firstChild;
 if(!textNode||!textNode.length)return;
 const offset=Math.max(0,Math.min(textNode.length-1,charIndex-1));
 const range=document.createRange();
 range.setStart(textNode,offset);
 range.setEnd(textNode,Math.min(textNode.length,offset+1));
 const rect=range.getBoundingClientRect();
 if(!rect.width&&!rect.height)return;
 const x=Math.max(10,Math.min(innerWidth-14,rect.left+Math.max(2,rect.width*.7)));
 const y=Math.max(80,Math.min(innerHeight-14,rect.top+rect.height*.72));
 cursor.style.left=`${x}px`;
 cursor.style.top=`${y}px`;
}
function typeTextInElement(element,done,agentIndex=0){
 const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
 const nodes=[];let node;
 while((node=walker.nextNode())){
   if(node.nodeValue.trim())nodes.push(node);
 }
 const queue=[];
 nodes.forEach(textNode=>{
   const original=textNode.nodeValue;
   const span=document.createElement("span");
   span.className="agent-typed-text";
   span.textContent="";
   textNode.parentNode.replaceChild(span,textNode);
   typedTextSpans.push({span,original});
   queue.push({span,original,index:0});
 });
 let q=0,typedSinceSound=0;
 const cursor=agentCursors[agentIndex];
 function typeNext(){
   if(!tourRunning){done?.();return}
   if(q>=queue.length){done?.();return}
   const item=queue[q];
   if(item.index>=item.original.length){q++;typeNext();return}
   item.span.textContent+=item.original.charAt(item.index++);
   moveCursorAlongText(cursor,item.span,item.index);
   typedSinceSound++;
   if(typedSinceSound>=9){typedSinceSound=0;playTourTone(590+agentIndex*35,.018,.005,"triangle")}
   later(typeNext,6);
 }
 typeNext();
}
function restoreTypedText(){
 typedTextSpans.forEach(({span,original})=>{
   if(span.parentNode)span.parentNode.replaceChild(document.createTextNode(original),span);
 });
 typedTextSpans.length=0;
}
const tourSteps=[
 {selector:".hero-main",targets:".hero-meta,h1,.hero-tagline,.role-list,.hero-description,.hero-buttons,.hero-profile-card",label:"INTRODUCTION / ABOUT",message:"Profile agents are assembling the introduction and personal story",log:"Composing the profile · aligning engineering, ambition and community"},
 {selector:".hero-success-grid",targets:".hero-success-heading,.hero-success-grid article,.hero-signoff",label:"WHAT SUCCESS MEANS",message:"Story agent is shaping the three ambitions",log:"Professional excellence · financial independence · people and impact"},
 {selector:".experience-list",targets:".section-title h2,.experience-card",label:"01 / PROFESSIONAL EXPERIENCE",message:"Experience agents are assembling roles, client work and delivery highlights",log:"EPAM · UBS Wealth Management · Infosys · Amazon · Air Canada"},
 {selector:".stack-track",targets:".section-title h2,.stack-category",label:"02 / TECH SKILLS",message:"Skills agents are grouping technologies into capability areas",log:"Java · Spring Boot · AWS · React · Spring AI · GenAI"},
 {selector:".journey-timeline",targets:".section-title h2,.journey-item,.journey-finale",label:"03 / JOURNEY SO FAR",message:"Timeline agent is connecting each milestone",log:"JNV Gonda · JNV Pune · MNNIT · Infosys · EPAM"},
 {selector:".cert-grid",targets:".section-title h2,.cert-card",label:"CERTIFICATIONS",message:"Credential agent is arranging the certification milestones",log:"Anthropic · Microsoft · developer and architecture foundations"},
 {selector:".projects-grid",targets:".section-title h2,.project-card",label:"WHAT I'M BUILDING",message:"Project agents are assembling products and community work",log:"We Are Navodayan · HomeKart · WorkMate AI"},
 {selector:".contact-icon-links",targets:".footer-message h3,.contact-icon-links a,.contact-handle",label:"CONTACT / SOCIAL LINKS",message:"Integration and QA agents are validating every contact point",log:"Email · phone · GitHub · X · Instagram · resume"}
];
const agentRows=[...document.querySelectorAll(".agent-workflow-row")];
const agentQueueStatus=document.getElementById("agentQueueStatus");
const agentCurrentTask=document.getElementById("agentCurrentTask");
const agentWaveProgress=document.getElementById("agentWaveProgress");
let tourRunning=false,tourTimers=[],activeTarget=null,scrollAnimationFrame=null,activeBuildTargets=[];
function later(fn,ms){const id=setTimeout(fn,ms);tourTimers.push(id);return id}
function glideToElement(el,duration=850){
 if(!el||!tourRunning)return;
 if(scrollAnimationFrame)cancelAnimationFrame(scrollAnimationFrame);
 const targetTop=window.scrollY+el.getBoundingClientRect().top-(window.innerHeight*.32);
 const startTop=window.scrollY,delta=targetTop-startTop,start=performance.now();
 function frame(now){
   if(!tourRunning)return;
   const progress=Math.min(1,(now-start)/duration);
   const eased=progress<.5?4*progress*progress*progress:1-Math.pow(-2*progress+2,3)/2;
   window.scrollTo(0,startTop+delta*eased);
   if(progress<1)scrollAnimationFrame=requestAnimationFrame(frame);
 }
 scrollAnimationFrame=requestAnimationFrame(frame);
}
function setAgentRow(index,state,progress){
 const row=agentRows[index];if(!row)return;
 row.classList.toggle("working",state==="working");
 row.classList.toggle("complete",state==="complete");
 row.querySelector("small").textContent=state==="working"?"Building":state==="complete"?"Complete":"Standby";
 row.querySelector("em").style.width=`${progress}%`;
}
function resetAgentRows(){
 agentRows.forEach((row,i)=>{row.classList.remove("working","complete");row.querySelector("small").textContent="Waiting";row.querySelector("em").style.width="0%"});
 if(agentQueueStatus)agentQueueStatus.textContent="IDLE";
 if(agentCurrentTask)agentCurrentTask.textContent="Waiting for build sequence";
 if(agentWaveProgress)agentWaveProgress.textContent="0%";
}
function moveCursorTo(cursor,element,index){
 if(!cursor||!element)return;
 const r=element.getBoundingClientRect();
 const x=Math.max(22,Math.min(innerWidth-70,r.left+r.width*(index%2?.76:.24)));
 const y=Math.max(90,Math.min(innerHeight-72,r.top+Math.min(r.height*.42,55)));
 cursor.style.left=`${x}px`;cursor.style.top=`${y}px`;
 cursor.classList.add("agent-clicking");
 later(()=>cursor.classList.remove("agent-clicking"),380);
}
function getBuildTargets(step,section){
 const scope=section.closest("section")||section;
 return [...scope.querySelectorAll(step.targets)]
  .filter((el,i,all)=>el.offsetWidth>0&&el.offsetHeight>0&&all.indexOf(el)===i)
  .filter(el=>!el.closest(".agent-stage"));
}
function clearBuildClasses(){
 restoreTypedText();
 document.querySelectorAll(".agent-pending,.agent-assembling,.agent-built").forEach(el=>{
   el.classList.remove("agent-pending","agent-assembling","agent-built");
   el.removeAttribute("data-agent-stamp");
 });
 activeBuildTargets=[];
}
function finishTour(){
 if(!tourRunning)return;
 if(agentStatusMessage)agentStatusMessage.textContent="Build sequence completed";
 if(agentStatusCount)agentStatusCount.textContent="DONE";
 if(agentLogText)agentLogText.textContent="All sections assembled · quality checks complete";
 if(agentQueueStatus)agentQueueStatus.textContent="COMPLETE";
 if(agentCurrentTask)agentCurrentTask.textContent="All portfolio components checked";
 if(agentWaveProgress)agentWaveProgress.textContent="100%";
 agentRows.forEach((row,i)=>setAgentRow(i,"complete",100));
 tourToast.textContent="All sections assembled. Thanks for exploring.";
 tourToast.classList.add("show");
 later(()=>{if(!tourRunning)return;resetTour();clearBuildClasses();tourToast.classList.remove("show");document.querySelector("#home")?.scrollIntoView({behavior:"smooth",block:"start"})},2800);
}
function runBuildWave(stepIndex,waveIndex,targets,waveCount){
 if(!tourRunning)return;
 if(waveIndex>=waveCount){later(()=>runStep(stepIndex+1),350);return}
 const group=targets.slice(waveIndex*5,waveIndex*5+5);
 const centerTarget=group[Math.floor(group.length/2)]||activeTarget;
 glideToElement(centerTarget,680);
 later(()=>{
   if(!tourRunning)return;
   let completed=0;
   group.forEach((target,agentIndex)=>{
     const cursor=agentCursors[agentIndex];
     moveCursorTo(cursor,target,agentIndex);
     target.classList.remove("agent-pending","agent-built");
     target.classList.add("agent-assembling");
     target.setAttribute("data-agent-stamp","WRITING");
     playDrawSound();
     const title=(target.innerText||target.textContent||"component").trim().replace(/\s+/g," ").slice(0,42);
     if(agentCurrentTask)agentCurrentTask.textContent=`${["Layout","Content","UI design","Interaction","QA"][agentIndex]} agent · ${title}`;
     typeTextInElement(target,()=>{
       if(!tourRunning)return;
       target.classList.remove("agent-assembling");
       target.classList.add("agent-built");
       target.setAttribute("data-agent-stamp","BUILT ✓");
       playTourTone(880,.11,.025,"sine");
       completed++;
       setAgentRow(agentIndex,"complete",100);
       if(agentStatusMessage)agentStatusMessage.textContent=`${["Layout","Content","UI design","Interaction","QA"][agentIndex]} agent completed a component`;
       if(agentLogText)agentLogText.textContent=`${title} · component assembled`;
       if(agentCurrentTask)agentCurrentTask.textContent=`Completed: ${title}`;
       if(completed===group.length){
         later(()=>runBuildWave(stepIndex,waveIndex+1,targets,waveCount),180);
       }
       later(()=>{target.classList.remove("agent-built");target.removeAttribute("data-agent-stamp")},1100);
     },agentIndex);
   });
   for(let j=group.length;j<5;j++){
     setAgentRow(j,"complete",100);
     const cursor=agentCursors[j];if(cursor)cursor.style.opacity=".25";
   }
   later(()=>agentCursors.forEach(c=>c.style.opacity="1"),1000);
 },700);
}
function runStep(i){
 if(!tourRunning)return;
 if(i>=tourSteps.length){finishTour();return}
 const step=tourSteps[i],section=document.querySelector(step.selector);
 if(!section){later(()=>runStep(i+1),300);return}
 if(activeTarget)activeTarget.classList.remove("agent-highlight");
 activeTarget=section;section.classList.add("agent-highlight");
 if(agentStatusMessage)agentStatusMessage.textContent=step.message;
 if(agentStatusCount)agentStatusCount.textContent=`${i+1} / ${tourSteps.length}`;
 if(agentFocusLabel)agentFocusLabel.textContent=step.label;
 if(agentLogText)agentLogText.textContent=step.log;
 tourToast.textContent=step.message;tourToast.classList.add("show");
 const targets=getBuildTargets(step,section);
 activeBuildTargets=targets;
 targets.forEach(el=>el.classList.add("agent-pending"));
 glideToElement(section,900);
 const waveCount=Math.max(1,Math.ceil(targets.length/5));
 if(agentQueueStatus)agentQueueStatus.textContent="PREPARING";
 later(()=>runBuildWave(i,0,targets,waveCount),750);
}
function resetTour(){
 tourTimers.forEach(clearTimeout);tourTimers=[];
 if(scrollAnimationFrame)cancelAnimationFrame(scrollAnimationFrame);
 if(activeTarget)activeTarget.classList.remove("agent-highlight");
 activeTarget=null;tourRunning=false;
 document.body.classList.remove("agent-tour-active");
 agentFocusFrame.classList.remove("active");
 clearBuildClasses();resetAgentRows();
 tourButton.innerHTML='<span>✣</span> Watch AI Agents Build';
 if(agentStatusMessage)agentStatusMessage.textContent="Agents standing by";
 if(agentStatusCount)agentStatusCount.textContent="READY";
 if(agentLogText)agentLogText.textContent="Preparing agents…";
 agentCursors.forEach(c=>{c.style.left="50%";c.style.top="50%";c.style.opacity="1";c.classList.remove("agent-clicking")});
 window.removeEventListener("resize",updateAgentPositions);
}
function updateAgentPositions(){
 if(!tourRunning)return;
 // Keep each agent cursor attached to its current component while the page scrolls.
 const active=[...document.querySelectorAll(".agent-assembling")];
 active.forEach((el,i)=>moveCursorTo(agentCursors[i%5],el,i%5));
}
function startTour(){
 if(tourRunning){resetTour();tourToast.classList.remove("show");return}
 // The click is the browser's user gesture: initialise audio here so later typing/draw sounds can play.
 getTourAudio();
 playTourTone(480,.075,.012,"sine");
 tourRunning=true;
 document.body.classList.add("agent-tour-active");
 tourButton.innerHTML='<span>◉</span> Stop Build Tour';
 if(agentStatusMessage)agentStatusMessage.textContent="Five agents online · coordinating tasks";
 if(agentStatusCount)agentStatusCount.textContent="INITIALISING";
 if(agentLogText)agentLogText.textContent="Layout · Content · UI · Interaction · QA agents online";
 if(agentQueueStatus)agentQueueStatus.textContent="ONLINE";
 if(agentCurrentTask)agentCurrentTask.textContent="Mapping portfolio components";
 agentCursors.forEach((c,i)=>{c.style.left=`${18+i*16}%`;c.style.top=`${32+(i%2)*12}%`;c.style.opacity="1"});
 window.addEventListener("resize",updateAgentPositions);
 later(()=>runStep(0),650);
}
tourButton.addEventListener("click",startTour);
// Profile links and downloadable resume.
const PROFILE = {
  email: "ersanjay426@gmail.com",
  phone: "+918853671546",
  resume: "./Sanjay-Kumar-Resume.pdf"
};
const resumeLink = PROFILE.resume;
["resumeButton", "footerResume"].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.href = resumeLink;
    el.setAttribute("download", "Sanjay-Kumar-Resume.pdf");
  }
});
const yearElement = document.getElementById("year");
if (yearElement) yearElement.textContent = new Date().getFullYear();
