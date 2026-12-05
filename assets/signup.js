// Sends each form to its Kit form in the background and reveals the confirmation state in place.
// Without JavaScript the form still posts directly to Kit.
document.querySelectorAll('form[data-kit]').forEach(function (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    var err = form.querySelector('.err');
    if (err) err.remove();

    var idleLabel = btn.dataset.label || btn.textContent;
    btn.dataset.label = idleLabel;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.textContent = btn.dataset.working || 'Sending\u2026';

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          return { ok: r.ok, j: j };
        });
      })
      .then(function (res) {
        if (res.ok && (!res.j.status || res.j.status === 'success')) {
          form.classList.add('ok');
          var heading = form.querySelector('.done h2');
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus();
          }
          return;
        }
        // Kit's spam check wants a human challenge: fall back to Kit's hosted page.
        if (res.ok && res.j.status === 'quarantined') {
          HTMLFormElement.prototype.submit.call(form);
          return;
        }
        throw new Error('signup');
      })
      .catch(function () {
        btn.disabled = false;
        btn.removeAttribute('aria-busy');
        btn.textContent = idleLabel;
        var p = document.createElement('p');
        p.className = 'err';
        p.setAttribute('role', 'alert');
        p.textContent = "That didn\u2019t go through. Check your email and try again.";
        btn.insertAdjacentElement('afterend', p);
      });
  });
});
