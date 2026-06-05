/* ==========================================
   ManualForge — Product Details (details.js)
   Structured form with collapsible sections
   ========================================== */

const Details = (() => {
    let projectId = null;

    const SECTIONS = [
        {
            id: 'basic',
            title: 'Basic Information',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
            fields: ['productName', 'modelNumber', 'manufacturer']
        },
        {
            id: 'description',
            title: 'Product Description',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>'
        },
        {
            id: 'specs',
            title: 'Specifications',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>'
        },
        {
            id: 'safety',
            title: 'Safety Warnings & Precautions',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
        },
        {
            id: 'installation',
            title: 'Setup / Installation Instructions',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>'
        },
        {
            id: 'maintenance',
            title: 'Maintenance & Care',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
        },
        {
            id: 'troubleshooting',
            title: 'Troubleshooting',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
        },
        {
            id: 'warranty',
            title: 'Warranty Information',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
        },
        {
            id: 'contact',
            title: 'Contact & Support',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
        }
    ];

    function init(projId) {
        projectId = projId;
        const form = document.getElementById('details-form');
        if (!form) return;

        const project = Store.getProject(projectId);
        if (!project) return;

        const d = project.details || {};

        form.innerHTML = SECTIONS.map(section => {
            return `
            <div class="detail-section" id="section-${section.id}">
                <div class="detail-section-header" onclick="Details.toggleSection('${section.id}')">
                    <h3>${section.icon} ${section.title}</h3>
                    <svg class="section-toggle" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                </div>
                <div class="detail-section-body">
                    ${_renderSectionBody(section, d)}
                </div>
            </div>`;
        }).join('');
    }

    function _renderSectionBody(section, d) {
        switch (section.id) {
            case 'basic':
                return `
                    <div class="form-group">
                        <label>Product Name</label>
                        <div class="input-wrapper">
                            <input type="text" value="${_esc(d.productName)}" placeholder="e.g. XR-500 Coffee Maker" onchange="Details.update('productName', this.value)" oninput="Details.autoSave()">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Model Number</label>
                        <div class="input-wrapper">
                            <input type="text" value="${_esc(d.modelNumber)}" placeholder="e.g. XR-500" onchange="Details.update('modelNumber', this.value)" oninput="Details.autoSave()">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Manufacturer</label>
                        <div class="input-wrapper">
                            <input type="text" value="${_esc(d.manufacturer)}" placeholder="e.g. TechBrew Inc." onchange="Details.update('manufacturer', this.value)" oninput="Details.autoSave()">
                        </div>
                    </div>`;

            case 'description':
                return `
                    <div class="form-group">
                        <label>Product Description</label>
                        <textarea class="rich-textarea" rows="5" placeholder="Describe your product in detail..." onchange="Details.update('description', this.value)" oninput="Details.autoSave()">${_esc(d.description)}</textarea>
                    </div>`;

            case 'specs':
                const specs = d.specifications || [];
                return `
                    <table class="dynamic-table" id="specs-table">
                        <thead><tr><th>Specification</th><th>Value</th><th style="width:40px"></th></tr></thead>
                        <tbody>
                            ${specs.map((s, i) => `
                                <tr>
                                    <td><input type="text" value="${_esc(s.key)}" placeholder="e.g. Dimensions" oninput="Details.updateSpec(${i}, 'key', this.value)"></td>
                                    <td><input type="text" value="${_esc(s.value)}" placeholder="e.g. 30 x 20 x 40 cm" oninput="Details.updateSpec(${i}, 'value', this.value)"></td>
                                    <td><button class="row-delete" onclick="Details.removeSpec(${i})"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    <button class="add-row-btn" onclick="Details.addSpec()">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        Add Specification
                    </button>`;

            case 'safety':
                return `
                    <div class="form-group">
                        <label>Safety Warnings & Precautions</label>
                        <textarea class="rich-textarea" rows="5" placeholder="List important safety warnings, one per line..." onchange="Details.update('safetyWarnings', this.value)" oninput="Details.autoSave()">${_esc(d.safetyWarnings)}</textarea>
                    </div>`;

            case 'installation':
                const instSteps = d.installationSteps || [];
                return `
                    <div class="steps-list" id="installation-steps">
                        ${instSteps.map((s, i) => _stepHTML(i, s, 'installation')).join('')}
                    </div>
                    <button class="add-row-btn" onclick="Details.addStep('installation')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        Add Step
                    </button>`;

            case 'maintenance':
                const maintSteps = d.maintenanceSteps || [];
                return `
                    <div class="steps-list" id="maintenance-steps">
                        ${maintSteps.map((s, i) => _stepHTML(i, s, 'maintenance')).join('')}
                    </div>
                    <button class="add-row-btn" onclick="Details.addStep('maintenance')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        Add Step
                    </button>`;

            case 'troubleshooting':
                const trouble = d.troubleshooting || [];
                return `
                    <table class="dynamic-table" id="troubleshooting-table">
                        <thead><tr><th>Problem</th><th>Solution</th><th style="width:40px"></th></tr></thead>
                        <tbody>
                            ${trouble.map((t, i) => `
                                <tr>
                                    <td><input type="text" value="${_esc(t.problem)}" placeholder="e.g. Device won't turn on" oninput="Details.updateTrouble(${i}, 'problem', this.value)"></td>
                                    <td><input type="text" value="${_esc(t.solution)}" placeholder="e.g. Check power cable" oninput="Details.updateTrouble(${i}, 'solution', this.value)"></td>
                                    <td><button class="row-delete" onclick="Details.removeTrouble(${i})"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    <button class="add-row-btn" onclick="Details.addTrouble()">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        Add Entry
                    </button>`;

            case 'warranty':
                return `
                    <div class="form-group">
                        <label>Warranty Details</label>
                        <textarea class="rich-textarea" rows="4" placeholder="Warranty duration, coverage, terms..." onchange="Details.update('warrantyInfo', this.value)" oninput="Details.autoSave()">${_esc(d.warrantyInfo)}</textarea>
                    </div>`;

            case 'contact':
                return `
                    <div class="form-group">
                        <label>Contact & Support Information</label>
                        <textarea class="rich-textarea" rows="4" placeholder="Support email, phone, website, address..." onchange="Details.update('contactInfo', this.value)" oninput="Details.autoSave()">${_esc(d.contactInfo)}</textarea>
                    </div>`;

            default:
                return '';
        }
    }

    function _stepHTML(index, text, type) {
        return `
            <div class="step-item">
                <span class="step-number">${index + 1}</span>
                <textarea placeholder="Describe this step..." oninput="Details.updateStep('${type}', ${index}, this.value)">${_esc(text)}</textarea>
                <button class="part-delete" onclick="Details.removeStep('${type}', ${index})" title="Remove">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
            </div>`;
    }

    function _esc(str) {
        if (!str) return '';
        const d = document.createElement('div');
        d.textContent = str;
        return d.innerHTML;
    }

    function _getDetails() {
        const project = Store.getProject(projectId);
        return project ? { ...project.details } : {};
    }

    function _saveDetails(details) {
        Store.updateProject(projectId, { details });
        App.showSaveIndicator();
    }

    // --- Public updaters ---

    let saveTimer = null;
    function autoSave() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => _saveFromDOM(), 500);
    }

    function _saveFromDOM() {
        // Gather all current form values
        const d = _getDetails();
        // Basic fields
        const form = document.getElementById('details-form');
        if (!form) return;

        const inputs = form.querySelectorAll('[onchange], [oninput]');
        // We rely on individual update calls, so this is a fallback
        _saveDetails(d);
    }

    function update(field, value) {
        const d = _getDetails();
        d[field] = value;
        _saveDetails(d);
    }

    function toggleSection(sectionId) {
        const el = document.getElementById(`section-${sectionId}`);
        if (el) el.classList.toggle('collapsed');
    }

    // Specs
    function addSpec() {
        const d = _getDetails();
        if (!d.specifications) d.specifications = [];
        d.specifications.push({ key: '', value: '' });
        _saveDetails(d);
        _refreshSection('specs');
    }

    function updateSpec(index, field, value) {
        const d = _getDetails();
        if (d.specifications && d.specifications[index]) {
            d.specifications[index][field] = value;
            _saveDetails(d);
        }
    }

    function removeSpec(index) {
        const d = _getDetails();
        if (d.specifications) {
            d.specifications.splice(index, 1);
            _saveDetails(d);
            _refreshSection('specs');
        }
    }

    // Steps (installation / maintenance)
    function addStep(type) {
        const d = _getDetails();
        const key = type === 'installation' ? 'installationSteps' : 'maintenanceSteps';
        if (!d[key]) d[key] = [];
        d[key].push('');
        _saveDetails(d);
        _refreshSection(type);
    }

    function updateStep(type, index, value) {
        const d = _getDetails();
        const key = type === 'installation' ? 'installationSteps' : 'maintenanceSteps';
        if (d[key] && d[key][index] !== undefined) {
            d[key][index] = value;
            _saveDetails(d);
        }
    }

    function removeStep(type, index) {
        const d = _getDetails();
        const key = type === 'installation' ? 'installationSteps' : 'maintenanceSteps';
        if (d[key]) {
            d[key].splice(index, 1);
            _saveDetails(d);
            _refreshSection(type);
        }
    }

    // Troubleshooting
    function addTrouble() {
        const d = _getDetails();
        if (!d.troubleshooting) d.troubleshooting = [];
        d.troubleshooting.push({ problem: '', solution: '' });
        _saveDetails(d);
        _refreshSection('troubleshooting');
    }

    function updateTrouble(index, field, value) {
        const d = _getDetails();
        if (d.troubleshooting && d.troubleshooting[index]) {
            d.troubleshooting[index][field] = value;
            _saveDetails(d);
        }
    }

    function removeTrouble(index) {
        const d = _getDetails();
        if (d.troubleshooting) {
            d.troubleshooting.splice(index, 1);
            _saveDetails(d);
            _refreshSection('troubleshooting');
        }
    }

    function _refreshSection(sectionId) {
        const sectionDef = SECTIONS.find(s => s.id === sectionId);
        if (!sectionDef) return;
        const d = _getDetails();
        const body = document.querySelector(`#section-${sectionId} .detail-section-body`);
        if (body) {
            body.innerHTML = _renderSectionBody(sectionDef, d);
        }
    }

    return {
        init, update, autoSave, toggleSection,
        addSpec, updateSpec, removeSpec,
        addStep, updateStep, removeStep,
        addTrouble, updateTrouble, removeTrouble
    };
})();
