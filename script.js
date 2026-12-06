(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const backdrop = $('#modalBackdrop');
  const modal = $('.modal');
  const form = $('#issueForm');
  const toast = $('#toast');
  let toastTimer;
  const demoIssues = [
    {id:'CC-2026-0842', category:'Roads & potholes', title:'Road pothole repaired near Main Market', location:'Market Road, Ward 08', status:'Resolved', created:'3 days ago'},
    {id:'CC-2026-0836', category:'Waste management', title:'Community waste collection improved', location:'Green Park, Ward 03', status:'In progress', created:'1 day ago'},
    {id:'CC-2026-0829', category:'Streetlights & electricity', title:'Streetlights restored on Lake Road', location:'Lake Road, Ward 11', status:'Resolved', created:'2 days ago'}
  ];
  let userIssues = [];
  try { userIssues = JSON.parse(localStorage.getItem('civiccare-issues') || '[]'); } catch (_) {}
  const allIssues = () => [...userIssues, ...demoIssues];
  function showToast(message) {
    toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  function openModal(mode='report', category='') {
    backdrop.classList.add('open'); backdrop.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    $('#issueForm').hidden = mode !== 'report';
    $('#successPanel').hidden = true; $('#trackPanel').hidden = mode !== 'track'; $('#issuesPanel').hidden = mode !== 'issues';
    $('#modalIcon').textContent = mode === 'track' ? '◎' : mode === 'issues' ? '☷' : '＋';
    $('#modalTitle').textContent = mode === 'track' ? 'Track your complaint' : mode === 'issues' ? 'Community reports' : 'Report a civic issue';
    $('#modalIntro').textContent = mode === 'track' ? 'Enter your complaint ID to check its latest status.' : mode === 'issues' ? 'A look at the issues citizens are helping resolve.' : 'Tell us what needs attention. Your report helps make our community better.';
    if (category) $('#issueCategory').value = category;
    if (mode === 'issues') renderIssues();
    setTimeout(() => (mode === 'track' ? $('#trackId') : mode === 'report' ? $('#issueCategory') : $('#modalClose')).focus(), 80);
  }
  function closeModal() {
    backdrop.classList.remove('open'); backdrop.setAttribute('aria-hidden','true'); document.body.style.overflow = '';
  }
  function renderIssues() {
    const list = $('#issuesList');
    const issues = allIssues();
    list.innerHTML = issues.map(issue => `<div class="issue-row"><strong>${escapeHTML(issue.title)}</strong><small>${escapeHTML(issue.id)} · ${escapeHTML(issue.location)}</small><span class="status ${issue.status === 'Resolved' ? 'status-done' : 'status-progress'}">${escapeHTML(issue.status)}</span></div>`).join('');
  }
  function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function trackIssue() {
    const id = $('#trackId').value.trim().toUpperCase();
    const result = $('#trackResult');
    if (!id) { showToast('Enter a complaint ID to continue.'); $('#trackId').focus(); return; }
    const issue = allIssues().find(item => item.id.toUpperCase() === id);
    result.hidden = false;
    if (!issue) { result.innerHTML = '<strong>We couldn’t find that report</strong><p>Check the complaint ID and try again. Demo IDs include CC-2026-0842, CC-2026-0836, and CC-2026-0829.</p>'; return; }
    result.innerHTML = `<strong>${escapeHTML(issue.title)}</strong><p><b>Complaint ID:</b> ${escapeHTML(issue.id)}</p><p><b>Location:</b> ${escapeHTML(issue.location)}</p><p><b>Category:</b> ${escapeHTML(issue.category)}</p><p><b>Submitted:</b> ${escapeHTML(issue.created || 'Just now')}</p><span class="status ${issue.status === 'Resolved' ? 'status-done' : 'status-progress'}">${escapeHTML(issue.status)}</span>`;
  }
  ['#reportTop','#reportHero','#reportSteps','#reportCta','#footerReport'].forEach(sel => $(sel)?.addEventListener('click', e => { e.preventDefault(); openModal('report'); }));
  ['#trackTop','#trackHero'].forEach(sel => $(sel)?.addEventListener('click', () => openModal('track')));
  $('#viewIssues').addEventListener('click', () => openModal('issues'));
  $$('.service-card').forEach(card => card.addEventListener('click', () => openModal('report', card.dataset.category)));
  $('#issuePanelReport').addEventListener('click', () => openModal('report'));
  $('#modalClose').addEventListener('click', closeModal);
  $('#doneButton').addEventListener('click', closeModal);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal(); });
  $('#trackSubmit').addEventListener('click', trackIssue);
  $('#trackId').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); trackIssue(); } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const issue = {
      id: `CC-2026-${String(8500 + Math.floor(Math.random() * 1499))}`,
      category: $('#issueCategory').value.trim(),
      title: $('#issueTitle').value.trim(),
      location: $('#issueLocation').value.trim(),
      details: $('#issueDetails').value.trim(),
      status: 'Submitted',
      created: 'Just now'
    };
    userIssues.unshift(issue);
    try { localStorage.setItem('civiccare-issues', JSON.stringify(userIssues)); } catch (_) {}
    form.hidden = true; $('#modalIntro').textContent = 'Thank you for taking the time to make your community better.';
    $('#complaintId').textContent = issue.id; $('#successPanel').hidden = false;
  });
  $('#menuToggle').addEventListener('click', () => {
    const nav = $('#mainNav'); const open = nav.classList.toggle('open');
    $('#menuToggle').setAttribute('aria-expanded', String(open)); $('#menuToggle').textContent = open ? '×' : '☰';
  });
  $$('#mainNav a').forEach(link => link.addEventListener('click', () => {
    $('#mainNav').classList.remove('open'); $('#menuToggle').setAttribute('aria-expanded','false'); $('#menuToggle').textContent = '☰';
  }));
  // Keep the page navigable without a backend; submitted demo reports persist in this browser only.
  $$('.main-nav a').forEach(link => link.addEventListener('click', () => {
    $$('.main-nav a').forEach(item => item.classList.remove('active')); link.classList.add('active');
  }));
})();