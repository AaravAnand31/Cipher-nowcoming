// js/screens/login.js
import { navigate }   from '../router.js';
import { loginUser }  from '../services/auth.js';
import { toast, spinnerHTML } from '../utils.js';

export function renderLogin() {
  document.getElementById('app').innerHTML = `
    <div class="screen">
      <div class="screen-scroll">
        <div class="auth-inner">
          <div class="logo-wrap">
            <div class="logo-bg">⚡</div>
            <div class="logo-text">Cipher</div>
            <div class="logo-sub">Christ University · Ghaziabad</div>
          </div>

          <div class="auth-badge">🔒 Only @christuniversity.in emails allowed</div>

          <div class="form-group">
            <label class="form-label">College email</label>
            <input id="email" class="form-input" type="email"
              placeholder="yourname@christuniversity.in" autocomplete="email" />
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input id="password" class="form-input" type="password"
              placeholder="Enter password" autocomplete="current-password" />
          </div>

          <button id="login-btn" class="btn-primary">Sign in</button>
          <button id="goto-register" class="btn-secondary">New here? Create an account</button>
          <button id="forgot-pw" class="btn-secondary" style="font-size:13px;color:var(--text3);margin-top:0">
            Forgot password?
          </button>
        </div>
      </div>
    </div>`;

  const btn = document.getElementById('login-btn');

  btn.addEventListener('click', async () => {
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    if (!email || !password) { toast('Please enter email and password.', 'error'); return; }

    btn.disabled = true;
    btn.innerHTML = spinnerHTML;
    try {
      await loginUser(email, password);
      // AppNavigator (app.js) will redirect automatically via auth listener
    } catch (e) {
      toast(e.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Sign in';
    }
  });

  document.getElementById('goto-register').addEventListener('click', () => navigate('/register'));
  document.getElementById('forgot-pw').addEventListener('click', async () => {
    const email = document.getElementById('email').value.trim();
    if (!email) { toast('Enter your email first.', 'error'); return; }
    const { resetPassword } = await import('../services/auth.js');
    try {
      await resetPassword(email);
      toast('Reset link sent! Check your email.', 'success');
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Allow Enter key
  document.getElementById('password').addEventListener('keydown', e => {
    if (e.key === 'Enter') btn.click();
  });
}
