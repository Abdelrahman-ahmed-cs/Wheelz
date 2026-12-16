'use strict';

(() => {
  const form = document.querySelector('.auth-form');
  const { first, last, email, mobile, password, terms } = form.elements;
  const { emailValid, phoneValid, normalizePhone, checks, field, showError } = wheelzAuth;
  const score = document.getElementById('strength');
  const rules = [...document.querySelectorAll('.auth-checks li')];
  const meter = [...document.querySelectorAll('.auth-meter span')];
  const roles = [...document.querySelectorAll('[data-role]')];
  let role = 'renter';
  wheelzAuth.bind();
  for (const option of roles) option.addEventListener('click', () => {
    role = option.dataset.role;
    roles.forEach(button => button.setAttribute('aria-pressed', String(button === option)));
  });
  function measure() {
    const status = checks(password.value);
    const count = status.filter(Boolean).length;
    rules.forEach((rule, index) => {
      rule.classList.toggle('is-met', status[index]);
      rule.setAttribute('aria-label', rule.textContent + (status[index] ? ', met' : ', not met'));
      meter[index].classList.toggle('is-met', index < count);
    });
    score.classList.toggle('is-strong', count >= 3);
    score.firstElementChild.textContent = count >= 3 ? 'Strong password' : count === 2 ? 'Fair password' : 'Weak password';
    score.lastElementChild.textContent = count + ' of 4';
    return status;
  }
  measure();
  const validators = new Map([
    [first, () => first.value.trim() ? '' : 'Enter your first name.'],
    [last, () => last.value.trim() ? '' : 'Enter your last name.'],
    [email, () => emailValid(email.value) ? '' : 'Add a domain, e.g. name@gmail.com'],
    [mobile, () => phoneValid(mobile.value) ? '' : 'Enter a valid Egyptian mobile number.']
  ]);
  for (const [input, validate] of validators) input.addEventListener('input', () => field(input, validate(), input !== mobile));
  password.addEventListener('input', measure);
  form.addEventListener('input', () => showError(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    let invalid;
    for (const [input, validate] of validators) {
      if (!field(input, validate(), input !== mobile)) invalid ||= input;
    }
    if (invalid) { invalid.focus(); return; }
    if (!measure().every(Boolean)) { showError('Use all four password requirements.'); password.focus(); return; }
    if (!terms.checked) { showError('Accept the terms and rental rules to continue.'); terms.focus(); return; }
    const profile = {
      first:first.value.trim(), last:last.value.trim(), email:email.value.trim().toLowerCase(),
      mobile:normalizePhone(mobile.value), role
    };
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      const problem = await wheelzStore.register(profile, password.value);
      if (problem) { field(email, problem); email.focus(); return; }
      if (!wheelzStore.signIn(profile)) { showError('Account created. Sign in to continue.'); return; }
      document.getElementById('account-step').hidden = true;
      document.getElementById('documents-step').hidden = false;
      document.querySelector('[data-step-label="account"]').removeAttribute('aria-current');
      document.querySelector('[data-step-label="documents"]').setAttribute('aria-current', 'step');
      document.getElementById('documents-title').focus();
    } catch {
      showError('Open Wheelz on localhost to create a demo account.');
    } finally {
      submit.disabled = false;
    }
  });
  document.querySelector('#documents-step form').addEventListener('submit', event => {
    event.preventDefault();
    location.href = 'rentals.html';
  });
})();
