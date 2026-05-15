// js/screens/register.js
import { navigate }      from '../router.js';
import { registerUser }  from '../services/auth.js';
import { toast, spinnerHTML, YEARS } from '../utils.js';

export function renderRegister() {
  document.getElementById('app').innerHTML = `
    <div class="screen">
      <div class="screen-scroll">
        <div class="auth-inner">
          <button class="btn-secondary" id="back-btn" style="margin-bottom:16px;justify-content:flex-start;color:var(--acc);padding:0">
            ← Back to login
          </button>
          <div style="margin-bottom:8px">
            <div class="logo-text">Create account</div>
            <div class="logo-sub" style="margin-top:4px">Join Cipher · Christ Univ Gzb</div>
          </div>

          <div class="auth-badge" style="margin-top:16px">🔒 Only @christuniversity.in emails are accepted</div>

          <div class="form-group">
            <label class="form-label">Full name</label>
            <input id="name" class="form-input" type="text" placeholder="e.g. Aarav Anand" />
          </div>
          <div class="form-group">
            <label class="form-label">College email</label>
            <input id="email" class="form-input" type="email" placeholder="yourname@christuniversity.in" />
          </div>
          <div class="form-group">
            <label class="form-label">Department</label>
            <input id="dept" class="form-input" type="text" placeholder="e.g. B.Tech CSE, BBA, BCA" />
          </div>

          <div class="form-group">
            <label class="form-label">I am a</label>
            <div class="chip-grid" id="year-chips">
              ${YEARS.map(y => `<button class="chip" data-year="${y}">${y}</button>`).join('')}
            </div>
            <input type="hidden" id="year-val" />
          </div>

          <div class="form-group">
            <label class="form-label">Password</label>
            <input id="password" class="form-input" type="password" placeholder="Min 6 characters" />
          </div>
          <div class="form-group">
            <label class="form-label">Confirm password</label>
            <input id="confirm" class="form-input" type="password" placeholder="Re-enter password" />
          </div>

          <button id="register-btn" class="btn-primary">Create account</button>
        </div>
      </div>
    </div>`;

  document.getElementById('back-btn').addEventListener('click', () => navigate('/login'));

  // Year chips
  let selectedYear = '';
  document.getElementById('year-chips').addEventListener('click', e => {
    const btn = e.target.closest('[data-year]');
    if (!btn) return;
    selectedYear = btn.dataset.year;
    document.querySelectorAll('#year-chips .chip').forEach(c => c.classList.remove('on'));
    btn.classList.add('on');
  });

  // Register
  const regBtn = document.getElementById('register-btn');
  regBtn.addEventListener('click', async () => {
    const name     = document.getElementById('name').value.trim();
    const email    = document.getElementById('email').value.trim();
    const dept     = document.getElementById('dept').value.trim();
    const password = document.getElementById('password').value;
    const confirm  = document.getElementById('confirm').value;

    if (!name || !email || !dept || !selectedYear || !password) {
      toast('Please fill all fields.', 'error'); return;
    }
    if (password !== confirm) { toast('Passwords do not match.', 'error'); return; }
    if (password.length < 6)  { toast('Password must be at least 6 characters.', 'error'); return; }

    regBtn.disabled = true;
    regBtn.innerHTML = spinnerHTML;
    try {
      await registerUser(email, password, { name, year: selectedYear, department: dept });
      toast('✅ Verification email sent! Please verify then log in.', 'success');
      setTimeout(() => navigate('/login'), 2000);
    } catch (e) {
      toast(e.message, 'error');
      regBtn.disabled = false;
      regBtn.textContent = 'Create account';
    }
  });
}
