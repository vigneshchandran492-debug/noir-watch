// Draw the 12 hour markers on every watch face SVG (hero + collection cards)
function drawMarkers(svg){
  const group = svg.querySelector('.watch-markers');
  if(!group) return;
  const cx = 100, cy = 100;
  for(let i = 0; i < 12; i++){
    const angle = (i * 30) * (Math.PI / 180);
    const isCardinal = i % 3 === 0;
    const rOuter = 78;
    const rInner = isCardinal ? 66 : 71;
    const x1 = cx + rOuter * Math.sin(angle);
    const y1 = cy - rOuter * Math.cos(angle);
    const x2 = cx + rInner * Math.sin(angle);
    const y2 = cy - rInner * Math.cos(angle);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1.toFixed(2));
    line.setAttribute('y1', y1.toFixed(2));
    line.setAttribute('x2', x2.toFixed(2));
    line.setAttribute('y2', y2.toFixed(2));
    line.setAttribute('stroke', isCardinal ? 'var(--gold)' : 'var(--brass)');
    line.setAttribute('stroke-width', isCardinal ? '2' : '1');
    line.setAttribute('opacity', isCardinal ? '0.9' : '0.5');
    group.appendChild(line);
  }
}

document.querySelectorAll('.watch-svg, .watch-svg-card').forEach(drawMarkers);

// Set hero watch hands to the current real time (nice detail, echoes a real watch)
function setHeroHandsToNow(){
  const now = new Date();
  const hours = now.getHours() % 12;
  const minutes = now.getMinutes();

  const hourAngle = (hours * 30) + (minutes * 0.5);
  const minAngle = minutes * 6;

  const hourHand = document.querySelector('.watch-hand-hour');
  const minHand = document.querySelector('.watch-hand-min');

  if(hourHand){
    hourHand.style.transformOrigin = '100px 100px';
    hourHand.style.transform = `rotate(${hourAngle}deg)`;
  }
  if(minHand){
    minHand.style.transformOrigin = '100px 100px';
    minHand.style.transform = `rotate(${minAngle}deg)`;
  }
}
setHeroHandsToNow();

// Scroll-triggered fade-in for major sections
const revealTargets = document.querySelectorAll('.collections, .craft, .heritage, .contact');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealTargets.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
  revealObserver.observe(el);
});

// ===== Contact form submission to Python backend =====
const BACKEND_URL = 'http://localhost:5050';

const form = document.getElementById('enquiry-form');
const statusEl = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

form.addEventListener('submit', async function(e){
  e.preventDefault();

  const payload = {
    name: document.getElementById('c-name').value.trim(),
    email: document.getElementById('c-email').value.trim(),
    watch: document.getElementById('c-watch').value,
    message: document.getElementById('c-message').value.trim()
  };

  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Sending...';
  submitBtn.disabled = true;
  statusEl.textContent = '';
  statusEl.className = 'form-status';

  try {
    const response = await fetch(`${BACKEND_URL}/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if(!response.ok){
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || 'Server error');
    }

    statusEl.textContent = '✓ Thank you — a specialist will reach you within one business day.';
    statusEl.className = 'form-status success';
    form.reset();
    statusEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

  } catch(err){
    console.error(err);
    statusEl.textContent = 'Could not reach the server. Make sure the Noir backend is running (python main.py).';
    statusEl.className = 'form-status error';
    statusEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
});