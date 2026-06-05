/* ==========================================
   ManualForge — Manual Generator (generator.js)
   Compiles project data into a professional
   user manual with preview and export
   ========================================== */

const Generator = (() => {
    let projectId = null;

    function init(projId) {
        projectId = projId;
    }

    function generate() {
        const project = Store.getProject(projectId);
        if (!project) {
            App.toast('Project not found', 'error');
            return;
        }

        const d = project.details || {};
        const productName = d.productName || project.name || 'Product';
        const annotations = project.annotations || [];
        const annotatedImage = Annotator.getAnnotatedImage();

        // Build the manual HTML
        let html = '';

        // --- Cover Page ---
        html += `
        <div class="manual-cover">
            <h1>${_esc(productName)}</h1>
            <div class="cover-subtitle">User Manual</div>
            ${annotatedImage ? `<div class="cover-image"><img src="${annotatedImage}" alt="${_esc(productName)}"></div>` : ''}
            <div class="cover-meta">
                ${d.modelNumber ? `Model: ${_esc(d.modelNumber)}<br>` : ''}
                ${d.manufacturer ? `${_esc(d.manufacturer)}` : ''}
            </div>
        </div>`;

        // --- Table of Contents ---
        const sections = [];
        if (d.description) sections.push({ title: 'Product Overview', num: sections.length + 1 });
        if (annotations.length > 0) sections.push({ title: 'Parts Diagram', num: sections.length + 1 });
        if (d.specifications && d.specifications.length > 0) sections.push({ title: 'Specifications', num: sections.length + 1 });
        if (d.safetyWarnings) sections.push({ title: 'Safety Warnings', num: sections.length + 1 });
        if (d.installationSteps && d.installationSteps.length > 0) sections.push({ title: 'Setup & Installation', num: sections.length + 1 });
        if (d.maintenanceSteps && d.maintenanceSteps.length > 0) sections.push({ title: 'Maintenance & Care', num: sections.length + 1 });
        if (d.troubleshooting && d.troubleshooting.length > 0) sections.push({ title: 'Troubleshooting', num: sections.length + 1 });
        if (d.warrantyInfo) sections.push({ title: 'Warranty', num: sections.length + 1 });
        if (d.contactInfo) sections.push({ title: 'Contact & Support', num: sections.length + 1 });

        if (sections.length > 0) {
            html += `
            <div class="manual-toc">
                <h2>Table of Contents</h2>
                <ul class="toc-list">
                    ${sections.map(s => `<li><span>${s.title}</span><span>${s.num}</span></li>`).join('')}
                </ul>
            </div>`;
        }

        // --- Product Overview ---
        if (d.description) {
            html += `
            <div class="manual-section">
                <h2>Product Overview</h2>
                ${_paragraphs(d.description)}
            </div>`;
        }

        // --- Parts Diagram ---
        if (annotations.length > 0 && annotatedImage) {
            html += `
            <div class="manual-section">
                <h2>Parts Diagram</h2>
                <div class="parts-diagram">
                    <img src="${annotatedImage}" alt="Parts Diagram">
                </div>
                <div class="parts-legend">
                    ${annotations.map((a, i) => `
                        <div class="legend-item">
                            <span class="legend-number">${i + 1}</span>
                            <span>${_esc(a.label || 'Unlabeled')}</span>
                        </div>
                    `).join('')}
                </div>
            </div>`;
        }

        // --- Specifications ---
        if (d.specifications && d.specifications.length > 0) {
            const validSpecs = d.specifications.filter(s => s.key || s.value);
            if (validSpecs.length > 0) {
                html += `
                <div class="manual-section">
                    <h2>Specifications</h2>
                    <table class="spec-table">
                        <thead><tr><th>Feature</th><th>Details</th></tr></thead>
                        <tbody>
                            ${validSpecs.map(s => `<tr><td><strong>${_esc(s.key)}</strong></td><td>${_esc(s.value)}</td></tr>`).join('')}
                        </tbody>
                    </table>
                </div>`;
            }
        }

        // --- Safety Warnings ---
        if (d.safetyWarnings) {
            const warnings = d.safetyWarnings.split('\n').filter(w => w.trim());
            html += `
            <div class="manual-section">
                <h2>Safety Warnings</h2>
                ${warnings.map(w => `<div class="warning-box">⚠️ ${_esc(w.trim())}</div>`).join('')}
            </div>`;
        }

        // --- Installation Steps ---
        if (d.installationSteps && d.installationSteps.length > 0) {
            const validSteps = d.installationSteps.filter(s => s.trim());
            if (validSteps.length > 0) {
                html += `
                <div class="manual-section">
                    <h2>Setup & Installation</h2>
                    ${validSteps.map((s, i) => `
                        <div class="step-instruction">
                            <span class="step-num">${i + 1}</span>
                            <span class="step-text">${_esc(s)}</span>
                        </div>
                    `).join('')}
                </div>`;
            }
        }

        // --- Maintenance ---
        if (d.maintenanceSteps && d.maintenanceSteps.length > 0) {
            const validSteps = d.maintenanceSteps.filter(s => s.trim());
            if (validSteps.length > 0) {
                html += `
                <div class="manual-section">
                    <h2>Maintenance & Care</h2>
                    ${validSteps.map((s, i) => `
                        <div class="step-instruction">
                            <span class="step-num">${i + 1}</span>
                            <span class="step-text">${_esc(s)}</span>
                        </div>
                    `).join('')}
                </div>`;
            }
        }

        // --- Troubleshooting ---
        if (d.troubleshooting && d.troubleshooting.length > 0) {
            const valid = d.troubleshooting.filter(t => t.problem || t.solution);
            if (valid.length > 0) {
                html += `
                <div class="manual-section">
                    <h2>Troubleshooting</h2>
                    <table class="spec-table">
                        <thead><tr><th>Problem</th><th>Solution</th></tr></thead>
                        <tbody>
                            ${valid.map(t => `<tr><td>${_esc(t.problem)}</td><td>${_esc(t.solution)}</td></tr>`).join('')}
                        </tbody>
                    </table>
                </div>`;
            }
        }

        // --- Warranty ---
        if (d.warrantyInfo) {
            html += `
            <div class="manual-section">
                <h2>Warranty</h2>
                ${_paragraphs(d.warrantyInfo)}
            </div>`;
        }

        // --- Contact ---
        if (d.contactInfo) {
            html += `
            <div class="manual-section">
                <h2>Contact & Support</h2>
                ${_paragraphs(d.contactInfo)}
            </div>`;
        }

        // --- Footer ---
        html += `
        <div class="manual-footer">
            <p>${_esc(productName)} — User Manual</p>
            <p>${d.manufacturer ? `© ${new Date().getFullYear()} ${_esc(d.manufacturer)}. All rights reserved.` : `© ${new Date().getFullYear()}`}</p>
            <p style="margin-top: 8px; font-size: 0.75rem;">Generated with ManualForge</p>
        </div>`;

        // Insert into preview
        const preview = document.getElementById('manual-preview');
        const placeholder = document.getElementById('preview-placeholder');

        if (preview && placeholder) {
            preview.innerHTML = html;
            preview.classList.remove('hidden');
            placeholder.classList.add('hidden');
        }

        // Enable export buttons
        const pdfBtn = document.getElementById('btn-export-pdf');
        const htmlBtn = document.getElementById('btn-export-html');
        if (pdfBtn) pdfBtn.disabled = false;
        if (htmlBtn) htmlBtn.disabled = false;

        App.toast('Manual generated successfully!', 'success');
    }

    function _esc(str) {
        if (!str) return '';
        const d = document.createElement('div');
        d.textContent = str;
        return d.innerHTML;
    }

    function _paragraphs(text) {
        if (!text) return '';
        return text.split('\n').filter(l => l.trim()).map(l => `<p>${_esc(l.trim())}</p>`).join('');
    }

    function exportPDF() {
        const preview = document.getElementById('manual-preview');
        if (!preview || preview.classList.contains('hidden')) {
            App.toast('Please generate the manual first', 'error');
            return;
        }

        // Create a new window with only the manual content
        const project = Store.getProject(projectId);
        const productName = project?.details?.productName || project?.name || 'Manual';

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${_esc(productName)} - User Manual</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: 'Inter', sans-serif; color: #1a1a1a; background: #fff; }
                ${_getManualStyles()}
            </style>
        </head>
        <body>
            ${preview.innerHTML}
            <script>
                window.onload = function() {
                    setTimeout(function() { window.print(); }, 500);
                };
            <\/script>
        </body>
        </html>`);
        printWindow.document.close();
    }

    function exportHTML() {
        const preview = document.getElementById('manual-preview');
        if (!preview || preview.classList.contains('hidden')) {
            App.toast('Please generate the manual first', 'error');
            return;
        }

        const project = Store.getProject(projectId);
        const productName = project?.details?.productName || project?.name || 'Manual';

        const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${_esc(productName)} - User Manual</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; color: #1a1a1a; background: #fff; max-width: 850px; margin: 0 auto; }
        ${_getManualStyles()}
    </style>
</head>
<body>
${preview.innerHTML}
</body>
</html>`;

        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${productName.replace(/[^a-zA-Z0-9]/g, '_')}_Manual.html`;
        a.click();
        URL.revokeObjectURL(url);

        App.toast('HTML manual downloaded!', 'success');
    }

    function _getManualStyles() {
        return `
            .manual-cover {
                background: linear-gradient(145deg, #7c5cfc 0%, #3ecfb2 100%);
                color: #fff;
                padding: 80px 60px;
                text-align: center;
            }
            .manual-cover h1 {
                font-family: 'Outfit', sans-serif;
                font-size: 2.5rem;
                margin-bottom: 12px;
            }
            .cover-subtitle { font-size: 1.1rem; opacity: 0.9; }
            .cover-meta { margin-top: 40px; font-size: 0.9rem; opacity: 0.7; }
            .cover-image {
                margin: 30px auto;
                max-width: 300px;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 8px 24px rgba(0,0,0,0.2);
            }
            .cover-image img { width: 100%; display: block; }
            .manual-toc { padding: 40px 60px; border-bottom: 1px solid #e0e0e0; }
            .manual-toc h2 { font-size: 1.5rem; color: #7c5cfc; margin-bottom: 20px; }
            .toc-list { list-style: none; }
            .toc-list li {
                padding: 8px 0;
                border-bottom: 1px dotted #ddd;
                display: flex;
                justify-content: space-between;
                font-size: 0.95rem;
                color: #333;
            }
            .toc-list li span:last-child { color: #999; }
            .manual-section { padding: 40px 60px; border-bottom: 1px solid #eee; }
            .manual-section:last-child { border-bottom: none; }
            .manual-section h2 {
                font-size: 1.4rem;
                color: #7c5cfc;
                margin-bottom: 20px;
                padding-bottom: 8px;
                border-bottom: 2px solid #7c5cfc;
            }
            .manual-section p { font-size: 0.95rem; line-height: 1.8; color: #444; margin-bottom: 12px; }
            .parts-diagram { text-align: center; margin: 20px 0; }
            .parts-diagram img { max-width: 100%; margin: 0 auto; border-radius: 8px; border: 1px solid #eee; }
            .parts-legend {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                gap: 8px;
                margin-top: 20px;
            }
            .legend-item { display: flex; align-items: center; gap: 10px; font-size: 0.9rem; color: #333; }
            .legend-number {
                width: 26px; height: 26px; border-radius: 50%;
                background: #7c5cfc; color: #fff;
                display: flex; align-items: center; justify-content: center;
                font-size: 0.75rem; font-weight: 800; flex-shrink: 0;
            }
            .spec-table { width: 100%; border-collapse: collapse; margin: 16px 0; }
            .spec-table th, .spec-table td {
                padding: 10px 16px; text-align: left; border-bottom: 1px solid #eee; font-size: 0.9rem;
            }
            .spec-table th { background: #f8f7ff; font-weight: 700; color: #555; }
            .spec-table td { color: #333; }
            .warning-box {
                background: #fff8e1; border-left: 4px solid #ffb74d;
                padding: 16px 20px; border-radius: 0 8px 8px 0;
                margin: 12px 0; font-size: 0.9rem; color: #5d4037;
            }
            .step-instruction {
                display: flex; align-items: flex-start; gap: 14px;
                padding: 12px 0; border-bottom: 1px solid #f0f0f0;
            }
            .step-num {
                width: 30px; height: 30px; border-radius: 50%;
                background: #3ecfb2; color: #fff;
                display: flex; align-items: center; justify-content: center;
                font-weight: 800; font-size: 0.85rem; flex-shrink: 0;
            }
            .step-text { padding-top: 4px; font-size: 0.95rem; color: #333; line-height: 1.6; }
            .manual-footer {
                background: #f8f7ff; padding: 30px 60px;
                text-align: center; font-size: 0.85rem; color: #888;
            }
            @media print {
                .manual-cover { page-break-after: always; }
                .manual-section { page-break-inside: avoid; }
            }
        `;
    }

    return { init, generate, exportPDF, exportHTML };
})();
