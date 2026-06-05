/* ==========================================
   ManualForge — Authentication (auth.js)
   ========================================== */

const Auth = (() => {
    let isRegisterMode = false;

    function init() {
        // Bind toggle
        const toggleBtn = document.getElementById('auth-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', toggleMode);
        }

        // Bind form
        const form = document.getElementById('auth-form');
        if (form) {
            form.addEventListener('submit', handleSubmit);
        }
    }

    function toggleMode() {
        isRegisterMode = !isRegisterMode;
        const subtitle = document.getElementById('login-subtitle');
        const toggleText = document.getElementById('toggle-text');
        const toggleBtn = document.getElementById('auth-toggle');
        const submitBtn = document.getElementById('auth-submit-btn');
        const fgName = document.getElementById('fg-fullname');
        const fgConfirm = document.getElementById('fg-confirm');
        const error = document.getElementById('auth-error');

        error.classList.add('hidden');

        if (isRegisterMode) {
            subtitle.textContent = 'Create your account';
            toggleText.textContent = 'Already have an account?';
            toggleBtn.textContent = 'Sign in';
            submitBtn.querySelector('span').textContent = 'Create Account';
            fgName.style.display = '';
            fgConfirm.style.display = '';
        } else {
            subtitle.textContent = 'Sign in to your account';
            toggleText.textContent = "Don't have an account?";
            toggleBtn.textContent = 'Create one';
            submitBtn.querySelector('span').textContent = 'Sign In';
            fgName.style.display = 'none';
            fgConfirm.style.display = 'none';
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const error = document.getElementById('auth-error');
        error.classList.add('hidden');

        const username = document.getElementById('auth-username').value.trim().toLowerCase();
        const password = document.getElementById('auth-password').value;

        if (!username || !password) {
            showError('Please fill in all fields');
            return;
        }

        if (password.length < 4) {
            showError('Password must be at least 4 characters');
            return;
        }

        const hashedPw = await Store.hashPassword(password);

        if (isRegisterMode) {
            const fullName = document.getElementById('auth-fullname').value.trim();
            const confirm = document.getElementById('auth-confirm').value;

            if (!fullName) {
                showError('Please enter your full name');
                return;
            }
            if (password !== confirm) {
                showError('Passwords do not match');
                return;
            }
            if (Store.findUser(username)) {
                showError('Username already taken');
                return;
            }

            const userId = Store.generateId();
            Store.addUser({
                id: userId,
                username,
                fullName,
                passwordHash: hashedPw,
                createdAt: Date.now()
            });

            Store.setSession(userId, username, fullName);
            App.toast('Account created! Welcome to ManualForge.', 'success');
            App.navigate('dashboard');
        } else {
            const user = Store.findUser(username);
            if (!user || user.passwordHash !== hashedPw) {
                showError('Invalid username or password');
                return;
            }

            Store.setSession(user.id, user.username, user.fullName);
            App.toast(`Welcome back, ${user.fullName}!`, 'success');
            App.navigate('dashboard');
        }
    }

    function showError(msg) {
        const error = document.getElementById('auth-error');
        error.textContent = msg;
        error.classList.remove('hidden');
    }

    function logout() {
        Store.clearSession();
        App.toast('Signed out successfully', 'info');
        App.navigate('login');
    }

    function getCurrentUser() {
        const session = Store.getSession();
        if (!session) return null;
        return {
            id: session.userId,
            username: session.username,
            fullName: session.fullName
        };
    }

    return { init, logout, getCurrentUser, toggleMode };
})();
