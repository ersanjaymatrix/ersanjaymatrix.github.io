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
const tourSteps=[
 {selector:".hero-content",label:"HERO / INTRODUCTION",message:"Layout + content agents are composing the introduction",log:"Building hero layout · writing profile intro · arranging actions",duration:3600},
 {selector:".about-copy",label:"ABOUT / PROFILE",message:"Profile agent is structuring the professional story",log:"Organising background · refining profile content · checking hierarchy",duration:3000},
 {selector:".experience-list",label:"EXPERIENCE / CAREER",message:"Experience agent is assembling the career timeline",log:"Mapping roles · aligning dates · generating experience blocks",duration:3300},
 {selector:".stack-track",label:"TECH STACK / SKILLS",message:"UI agent is grouping skills into visual modules",log:"Grouping Java · Spring Boot · AWS · GenAI · frontend skills",duration:3000},
 {selector:".projects-grid",label:"PROJECTS / WORK",message:"Project agent is arranging project cards and details",log:"Composing project cards · connecting technologies · validating links",duration:3300},
 {selector:".contact-actions",label:"CONTACT / INTEGRATION",message:"Integration and QA agents are checking contact actions",log:"Checking email actions · profile links · responsive layout",duration:3000}
];
let tourRunning=false,tourTimers=[],activeTarget=null;
function later(fn,ms){const id=setTimeout(fn,ms);tourTimers.push(id);return id}
function moveAgents(rect){
 const p=[[rect.left+rect.width*.18,rect.top+4],[rect.left+rect.width*.82,rect.top+8],[rect.left+rect.width*.52,rect.bottom-3],[rect.left+4,rect.top+rect.height*.58],[rect.right-4,rect.top+rect.height*.62]];
 agentCursors.forEach((c,i)=>{c.style.left=`${Math.max(8,Math.min(innerWidth-90,p[i][0]))}px`;c.style.top=`${Math.max(80,Math.min(innerHeight-45,p[i][1]))}px`})
}
function placeFrame(el){if(!el||!tourRunning)return;const r=el.getBoundingClientRect(),pad=8;
 agentFocusFrame.style.left=`${Math.max(6,r.left-pad)}px`;agentFocusFrame.style.top=`${Math.max(70,r.top-pad)}px`;
 agentFocusFrame.style.width=`${Math.min(innerWidth-12,r.width+pad*2)}px`;agentFocusFrame.style.height=`${Math.min(innerHeight-80,r.height+pad*2)}px`;moveAgents(r)}
function updateFrame(){if(activeTarget&&tourRunning)placeFrame(activeTarget)}
function resetTour(){tourTimers.forEach(clearTimeout);tourTimers=[];if(activeTarget)activeTarget.classList.remove("agent-highlight");activeTarget=null;tourRunning=false;document.body.classList.remove("agent-tour-active");agentFocusFrame.classList.remove("active");tourButton.innerHTML='<span>✣</span> Start AI Build Tour';agentStatusMessage.textContent="Agents standing by";agentStatusCount.textContent="READY";agentLogText.textContent="Preparing agents…";agentCursors.forEach(c=>{c.style.left="50%";c.style.top="50%"});window.removeEventListener("scroll",updateFrame);window.removeEventListener("resize",updateFrame)}
function finishTour(){agentStatusMessage.textContent="Portfolio build tour completed";agentStatusCount.textContent="DONE";agentLogText.textContent="All sections inspected · portfolio ready";agentFocusLabel.textContent="BUILD COMPLETE";tourToast.textContent="All portfolio sections completed.";tourToast.classList.add("show");later(()=>{if(!tourRunning)return;resetTour();tourToast.classList.remove("show");document.querySelector("#home")?.scrollIntoView({behavior:"smooth",block:"start"})},2200)}
function runStep(i){if(!tourRunning)return;if(i>=tourSteps.length){finishTour();return}const s=tourSteps[i],el=document.querySelector(s.selector);if(!el){later(()=>runStep(i+1),350);return}
 if(activeTarget)activeTarget.classList.remove("agent-highlight");activeTarget=el;el.classList.add("agent-highlight");agentStatusMessage.textContent=s.message;agentStatusCount.textContent=`${i+1} / ${tourSteps.length}`;agentFocusLabel.textContent=s.label;agentLogText.textContent=s.log;tourToast.textContent=s.message;tourToast.classList.add("show");el.scrollIntoView({behavior:"smooth",block:"center"});later(()=>{if(tourRunning){placeFrame(el);agentFocusFrame.classList.add("active")}},550);later(()=>runStep(i+1),s.duration)}
function startTour(){if(tourRunning){resetTour();tourToast.classList.remove("show");return}tourRunning=true;document.body.classList.add("agent-tour-active");tourButton.innerHTML='<span>◉</span> Stop Tour';agentStatusMessage.textContent="Five agents collaborating";agentStatusCount.textContent="STARTING";agentLogText.textContent="Layout · Content · UI · Interaction · QA agents online";agentFocusFrame.classList.add("active");window.addEventListener("scroll",updateFrame,{passive:true});window.addEventListener("resize",updateFrame);later(()=>runStep(0),650)}
tourButton.addEventListener("click",startTour);
// Personalize links here before publishing.
const PROFILE = {
  linkedin: "",              // e.g. https://www.linkedin.com/in/your-profile/
  email: "",                 // e.g. sanjay@example.com
  resume: ""                 // e.g. ./Sanjay-Kumar-Resume.pdf
};
const setLink = (id, url, fallbackMessage) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (url) el.href = url;
  else el.addEventListener("click", e => { e.preventDefault(); alert(fallbackMessage); });
};
["linkedinTop", "footerLinkedin"].forEach(id => setLink(id, PROFILE.linkedin, "Add your LinkedIn URL in script.js."));
["emailTop", "emailButton", "talkButton", "footerEmail"].forEach(id => setLink(id, PROFILE.email ? `mailto:${PROFILE.email}` : "", "Add your email address in script.js."));
["resumeButton", "footerResume"].forEach(id => setLink(id, PROFILE.resume, "Add your resume PDF path in script.js."));
if (PROFILE.email) document.getElementById("footerEmail").textContent = PROFILE.email;
document.getElementById("year").textContent = new Date().getFullYear();
