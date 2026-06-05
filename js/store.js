/* ==========================================
   ManualForge — Data Store (store.js)
   Handles all localStorage persistence
   ========================================== */

const Store = (() => {
    const KEYS = {
        USERS: 'mf_users',
        SESSION: 'mf_session',
        PROJECTS: 'mf_projects'
    };

    // --- Helpers ---
    function _get(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch {
            return null;
        }
    }

    function _set(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 8);
    }

    // --- Users ---
    function getUsers() {
        return _get(KEYS.USERS) || [];
    }

    function saveUsers(users) {
        _set(KEYS.USERS, users);
    }

    function findUser(username) {
        return getUsers().find(u => u.username === username.toLowerCase());
    }

    function addUser(user) {
        const users = getUsers();
        users.push(user);
        saveUsers(users);
    }

    // --- Session ---
    function getSession() {
        const session = _get(KEYS.SESSION);
        if (session && session.expiresAt > Date.now()) {
            return session;
        }
        clearSession();
        return null;
    }

    function setSession(userId, username, fullName) {
        _set(KEYS.SESSION, {
            userId,
            username,
            fullName,
            expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
        });
    }

    function clearSession() {
        localStorage.removeItem(KEYS.SESSION);
    }

    // --- Projects ---
    function _allProjects() {
        return _get(KEYS.PROJECTS) || [];
    }

    function _saveAllProjects(projects) {
        _set(KEYS.PROJECTS, projects);
    }

    function getProjects(userId) {
        return _allProjects().filter(p => p.userId === userId);
    }

    function getProject(projectId) {
        return _allProjects().find(p => p.id === projectId);
    }

    function createProject(userId, name, description) {
        const project = {
            id: generateId(),
            userId,
            name: name || 'Untitled Project',
            description: description || '',
            createdAt: Date.now(),
            updatedAt: Date.now(),
            image: null,         // base64 data URL
            annotations: [],     // [{x, y, label, id}]
            details: {
                productName: '',
                modelNumber: '',
                manufacturer: '',
                description: '',
                specifications: [],      // [{key, value}]
                safetyWarnings: '',
                installationSteps: [],   // [string]
                maintenanceSteps: [],    // [string]
                troubleshooting: [],     // [{problem, solution}]
                warrantyInfo: '',
                contactInfo: ''
            }
        };
        const all = _allProjects();
        all.push(project);
        _saveAllProjects(all);
        return project;
    }

    function updateProject(projectId, updates) {
        const all = _allProjects();
        const index = all.findIndex(p => p.id === projectId);
        if (index === -1) return null;
        all[index] = { ...all[index], ...updates, updatedAt: Date.now() };
        _saveAllProjects(all);
        return all[index];
    }

    function deleteProject(projectId) {
        const all = _allProjects().filter(p => p.id !== projectId);
        _saveAllProjects(all);
    }

    // --- Hash (simple SHA-256 via SubtleCrypto) ---
    async function hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    return {
        generateId,
        getUsers, saveUsers, findUser, addUser,
        getSession, setSession, clearSession,
        getProjects, getProject, createProject, updateProject, deleteProject,
        hashPassword
    };
})();
