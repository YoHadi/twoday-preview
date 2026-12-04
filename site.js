/* TwøDay preview site: small enhancements. Every page works without this file. */

/* Add-your-pin form: lays the answers out as a readable email to admin@twoday.live.
   Without JavaScript the form's own mailto action still opens the email app. */
const pinForm = document.getElementById('pin-form');
// shortcut: opens the visitor's email app, replace with the Wix form or the business account endpoint when the page is ported
pinForm?.addEventListener('submit', e => {
  e.preventDefault();
  const label = name => {
    const el = pinForm.querySelector(`label[for="${name}"]`) || pinForm.querySelector(`[name="${name}"]`).closest('fieldset').querySelector('legend');
    return el.textContent.replace('*', '').trim();
  };
  const data = new FormData(pinForm);
  const body = [...data].map(([name, value]) => `${label(name)}:\n${value.trim() || '-'}`).join('\n\n');
  const subject = `Pin request, ${data.get("pin")}: ${data.get("venue").trim()}`;
  location.href = `mailto:admin@twoday.live?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  // nothing visible happens if no email app is set up, so always say what should happen and the fallback
  document.getElementById('pin-status').textContent = 'Your email app should open now. If it did not, email admin@twoday.live.';
});
