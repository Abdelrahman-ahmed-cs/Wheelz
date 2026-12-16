'use strict';

(() => {
  const form = document.querySelector('.auth-form');
  const { email, password, remember } = form.elements;
  const { emailValid, field, showError } = wheelzAuth;
  const emailMessage = () => emailValid(email.value) ? '' : 'Add a domain, e.g. name@gmail.com';
  wheelzAuth.bind();
  email.addEventListener('input', () => field(email, emailMessage()));
  form.addEventListener('input', () => showError(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!field(email, emailMessage())) { email.focus(); return; }
    if (!password.value) { showError('Enter your password.'); password.focus(); return; }
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      const account = await wheelzStore.authenticate(email.value.trim().toLowerCase(), password.value);
      if (!account) { showError('That email and password do not match.'); password.focus(); return; }
      if (!wheelzStore.signIn(account, remember.checked)) { showError('This browser could not save your session.'); return; }
      const next = new URLSearchParams(location.search).get('next');
      location.href = ['account.html', 'billing.html'].includes(next) ? next : 'rentals.html';
    } catch {
      showError('Open Wheelz on localhost to use the demo accounts.');
    } finally {
      submit.disabled = false;
    }
  });
  document.getElementById('forgot').addEventListener('click', () => wheelz.dialog('Forgot password?',
    '<p>The example account uses the password <strong>Wheelz2026</strong>. For another email, enter the password you chose when creating the account.</p>'));
})();
