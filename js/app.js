/* ==========================================
   ManualForge — App Controller (app.js)
   SPA router, view management, utilities
   ========================================== */

const App = (() => {
    let currentView = null;
    let currentProjectId = null;

    function init() {
        // Check session & route
        const session = Store.getSession();
        if (session) {
            navigate('dashboard');
        } else {
            navigate('login');
        }

        // User dropdown toggle
        document.addEventListener('click', (e) => {
            const menuBtn = document.getElementById('user-menu-btn');
            const dropdown = document.getElementById('user-dropdown');
            if (!menuBtn || !dropdown) return;

            if (menuBtn.contains(e.target)) {
                dropdown.classList.toggle('open');
            } else {
                dropdown.classList.remove('open');
            }
        });
    }

    function navigate(view, params = {}) {
        const main = document.getElementById('main-content');
        const navbar = document.getElementById('navbar');
        const backBtn = document.getElementById('btn-back-dashboard');

        // Clear main
        main.innerHTML = '';

        currentView = view;

        switch (view) {
            case 'login':
                navbar.classList.add('hidden');
                _renderTemplate('tpl-login', main);
                Auth.init();
                break;

            case 'dashboard':
                if (!_requireAuth()) return;
                navbar.classList.remove('hidden');
                backBtn.classList.add('hidden');
                _updateUserMenu();
                _renderTemplate('tpl-dashboard', main);
                Dashboard.render();
                currentProjectId = null;
                break;

            case 'editor':
                if (!_requireAuth()) return;
                if (!params.projectId) {
                    navigate('dashboard');
                    return;
                }
                navbar.classList.remove('hidden');
                backBtn.classList.remove('hidden');
                _updateUserMenu();
                currentProjectId = params.projectId;
                _renderTemplate('tpl-editor', main);
                _initEditor(params.projectId);
                break;

            default:
                navigate('login');
        }
    }

    function _requireAuth() {
        const session = Store.getSession();
        if (!session) {
            navigate('login');
            return false;
        }
        return true;
    }

    function _renderTemplate(templateId, target) {
        const tpl = document.getElementById(templateId);
        if (!tpl) return;
        const clone = tpl.content.cloneNode(true);
        target.appendChild(clone);
    }

    function _updateUserMenu() {
        const user = Auth.getCurrentUser();
        if (!user) return;

        const avatar = document.getElementById('user-avatar');
        const name = document.getElementById('user-display-name');

        if (avatar) avatar.textContent = (user.fullName || 'U').charAt(0).toUpperCase();
        if (name) name.textContent = user.fullName || user.username;
    }

    function _initEditor(projectId) {
        const project = Store.getProject(projectId);
        if (!project) {
            toast('Project not found', 'error');
            navigate('dashboard');
            return;
        }

        // Set project name
        const nameInput = document.getElementById('project-name');
        if (nameInput) nameInput.value = project.name;

        // Init sub-modules
        Annotator.init(projectId);
        Details.init(projectId);
        Generator.init(projectId);
    }

    // --- Editor Helpers ---
    const Editor = {
        switchTab(tabId, btn) {
            // Update buttons
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');

            // Update content
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            const tab = document.getElementById(`tab-${tabId}`);
            if (tab) tab.classList.add('active');
        }
    };

    // Make Editor globally accessible
    window.Editor = Editor;

    function autoSave() {
        if (!currentProjectId) return;
        const nameInput = document.getElementById('project-name');
        if (nameInput) {
            Store.updateProject(currentProjectId, { name: nameInput.value });
            showSaveIndicator();
        }
    }

    function showSaveIndicator() {
        const indicator = document.getElementById('save-indicator');
        if (!indicator) return;
        indicator.classList.add('visible');
        clearTimeout(indicator._timer);
        indicator._timer = setTimeout(() => {
            indicator.classList.remove('visible');
        }, 2000);
    }

    // --- Modal ---
    function closeModal() {
        const overlay = document.getElementById('modal-overlay');
        if (overlay) overlay.remove();
    }

    // --- Toast ---
    function toast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const el = document.createElement('div');
        el.className = `toast toast-${type}`;

        let icon = '';
        switch (type) {
            case 'success':
                icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#66bb6a" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
                break;
            case 'error':
                icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef5350" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';
                break;
            default:
                icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c5cfc" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
        }

        el.innerHTML = `${icon}<span>${message}</span>`;
        container.appendChild(el);

        setTimeout(() => {
            el.classList.add('toast-exit');
            setTimeout(() => el.remove(), 300);
        }, 3500);
    }

    // Boot
    document.addEventListener('DOMContentLoaded', init);

    return { navigate, autoSave, showSaveIndicator, closeModal, toast };
})();
