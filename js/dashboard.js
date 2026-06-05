/* ==========================================
   ManualForge — Dashboard (dashboard.js)
   ========================================== */

const Dashboard = (() => {
    function render() {
        const user = Auth.getCurrentUser();
        if (!user) return;

        const projects = Store.getProjects(user.id);
        const grid = document.getElementById('projects-grid');
        const emptyState = document.getElementById('empty-state');

        if (!grid || !emptyState) return;

        if (projects.length === 0) {
            grid.classList.add('hidden');
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        grid.classList.remove('hidden');

        // Sort by updatedAt descending
        projects.sort((a, b) => b.updatedAt - a.updatedAt);

        grid.innerHTML = projects.map(p => _cardHTML(p)).join('');
    }

    function _cardHTML(project) {
        const date = new Date(project.updatedAt).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });

        const thumbHTML = project.image
            ? `<img src="${project.image}" alt="${_esc(project.name)}">`
            : `<div class="no-thumb"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>`;

        return `
        <div class="project-card" onclick="Dashboard.openProject('${project.id}')">
            <div class="project-card-thumb">${thumbHTML}</div>
            <div class="project-card-body">
                <div class="project-card-title">${_esc(project.name)}</div>
                <div class="project-card-desc">${_esc(project.description || 'No description')}</div>
            </div>
            <div class="project-card-footer">
                <span class="project-card-date">Updated ${date}</span>
                <div class="project-card-actions" onclick="event.stopPropagation()">
                    <button class="btn btn-ghost btn-icon" onclick="Dashboard.confirmDelete('${project.id}', '${_esc(project.name)}')" title="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                </div>
            </div>
        </div>`;
    }

    function _esc(str) {
        const d = document.createElement('div');
        d.textContent = str;
        return d.innerHTML;
    }

    function createProject() {
        const tpl = document.getElementById('tpl-new-project-modal');
        const clone = tpl.content.cloneNode(true);
        document.body.appendChild(clone);

        // Focus input
        setTimeout(() => {
            const input = document.getElementById('new-project-name');
            if (input) input.focus();
        }, 100);
    }

    function submitNewProject(e) {
        e.preventDefault();
        const user = Auth.getCurrentUser();
        if (!user) return;

        const name = document.getElementById('new-project-name').value.trim();
        const desc = document.getElementById('new-project-desc').value.trim();

        if (!name) return;

        const project = Store.createProject(user.id, name, desc);
        App.closeModal();
        App.toast('Project created!', 'success');
        App.navigate('editor', { projectId: project.id });
    }

    function openProject(projectId) {
        App.navigate('editor', { projectId });
    }

    function confirmDelete(projectId, name) {
        const tpl = document.getElementById('tpl-delete-modal');
        const clone = tpl.content.cloneNode(true);
        clone.querySelector('#delete-project-name').textContent = name;
        document.body.appendChild(clone);

        document.getElementById('btn-confirm-delete').onclick = () => {
            Store.deleteProject(projectId);
            App.closeModal();
            App.toast('Project deleted', 'info');
            render();
        };
    }

    function filter(query) {
        const user = Auth.getCurrentUser();
        if (!user) return;

        const q = query.toLowerCase();
        const projects = Store.getProjects(user.id);
        const grid = document.getElementById('projects-grid');
        const emptyState = document.getElementById('empty-state');

        const filtered = projects.filter(p =>
            p.name.toLowerCase().includes(q) ||
            (p.description && p.description.toLowerCase().includes(q))
        );

        if (filtered.length === 0 && projects.length > 0) {
            grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:48px;">No projects match your search</p>';
            emptyState.classList.add('hidden');
        } else if (filtered.length === 0) {
            grid.classList.add('hidden');
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
            grid.classList.remove('hidden');
            filtered.sort((a, b) => b.updatedAt - a.updatedAt);
            grid.innerHTML = filtered.map(p => _cardHTML(p)).join('');
        }
    }

    return { render, createProject, submitNewProject, openProject, confirmDelete, filter };
})();
