/* =========================================================================
   ICFFC.COM "Coming Soon" cover, shown on every page until someone
   signs in with the preview username and password.

   To open the website to everyone: change ON to false and deploy again.

   This keeps visitors out, but it is not a security lock: the page files are
   public, and someone technical can get past it. Keep secrets out of the site.
   The password is not written here, only a code (hash) made from it.
   ========================================================================= */
(function () {
  'use strict';
  const ON = true;
  const PASS = '22ea5752e0113de2150c60411e942a28093276c739df4beb8c08eb2052f2a986';
  const SALT = 'icf-cover-v1';
  const ROUNDS = 300000;
  const KEY = 'icf.cover'; // remembers the sign-in in this browser

  let known = '';
  try { known = localStorage.getItem(KEY) || sessionStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
  if (!ON || known === PASS) return;

  window.ICF_COVERED = true; // js/app.js doesn't start the page behind the cover
  document.documentElement.classList.add('is-covered');

  async function codeFor(user, pass) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(user.trim().toLowerCase() + '\n' + pass), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(SALT), iterations: ROUNDS }, key, 256);
    return Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function show() {
    document.title = 'ICFFC.COM — Coming Soon';
    const box = document.createElement('main');
    box.className = 'cover';
    box.innerHTML = `<div class="cover__stripes" aria-hidden="true"></div>
    <div class="cover__in">
      <img class="cover__icf" src="/assets/logo.svg" alt="International Combat Federation" width="96" height="96">
      <img class="cover__logo" src="/assets/icffc-logo.jpeg" alt="ICFFC.COM" width="1086" height="362">
      <h1 class="cover__title">Coming <span>Soon</span></h1>
      <div class="cover__bar" aria-hidden="true"></div>
      <p class="cover__text">We're working hard on something new. Our website will be launching shortly — stay tuned.</p>
      <form class="cover__form" novalidate>
        <div class="field"><label class="field__label" for="cover-user">Username</label>
          <input id="cover-user" name="username" autocomplete="username" autocapitalize="none" spellcheck="false"></div>
        <div class="field"><label class="field__label" for="cover-pass">Password</label>
          <input id="cover-pass" name="password" type="password" autocomplete="current-password"></div>
        <p class="cover__error" role="alert"></p>
        <button class="btn btn--red btn--lg btn--block" type="submit">Enter website</button>
      </form>
    </div>
    <footer class="cover__foot">&copy; ${new Date().getFullYear()} ICFFC.COM. All rights reserved.</footer>
    <div class="cover__stripes" aria-hidden="true"></div>`;
    document.body.prepend(box);
    const form = box.querySelector('form');
    const error = box.querySelector('.cover__error');
    const btn = box.querySelector('button');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      error.textContent = '';
      const { username, password } = form.elements;
      if (!username.value.trim() || !password.value) {
        error.textContent = 'Enter the username and password.';
        return;
      }
      if (!window.crypto || !crypto.subtle) {
        error.textContent = 'Open the website with https:// (or localhost) to sign in.';
        return;
      }
      btn.disabled = true;
      try {
        if ((await codeFor(username.value, password.value)) === PASS) {
          try { localStorage.setItem(KEY, PASS); } catch (err) { sessionStorage.setItem(KEY, PASS); }
          location.reload();
          return;
        }
        error.textContent = 'Wrong username or password.';
        password.value = '';
        password.focus();
      } catch (err) {
        error.textContent = 'That didn\u2019t work. Please try again.';
      }
      btn.disabled = false;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
