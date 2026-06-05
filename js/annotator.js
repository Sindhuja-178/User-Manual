/* ==========================================
   ManualForge — Image Annotator (annotator.js)
   Canvas-based image annotation with
   numbered pins and labels
   ========================================== */

const Annotator = (() => {
    let canvas, ctx;
    let img = null;
    let imgNatW = 0, imgNatH = 0;
    let displayW = 0, displayH = 0;
    let offsetX = 0, offsetY = 0;
    let pins = []; // {id, x, y, label}  — x,y in 0-1 normalized coords
    let currentTool = 'pin';
    let draggingPin = null;
    let projectId = null;

    function init(projId) {
        projectId = projId;
        canvas = document.getElementById('annotation-canvas');
        if (!canvas) return;
        ctx = canvas.getContext('2d');

        const project = Store.getProject(projectId);
        if (!project) return;

        pins = project.annotations ? [...project.annotations] : [];

        // Set up upload zone
        const uploadZone = document.getElementById('upload-zone');
        const fileInput = document.getElementById('image-upload');
        const canvasContainer = document.getElementById('canvas-container');

        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('drag-over');
        });
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('drag-over');
        });
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('drag-over');
            if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
        });
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length) handleFile(e.target.files[0]);
        });

        // If project already has an image, load it
        if (project.image) {
            loadImage(project.image);
        }

        // Canvas events
        canvas.addEventListener('click', onCanvasClick);
        canvas.addEventListener('mousedown', onMouseDown);
        canvas.addEventListener('mousemove', onMouseMove);
        canvas.addEventListener('mouseup', onMouseUp);

        // Resize
        window.addEventListener('resize', () => {
            if (img) resizeCanvas();
        });

        // Render parts list
        renderPartsList();
    }

    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            App.toast('Please upload an image file', 'error');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            App.toast('Image must be under 10MB', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            loadImage(e.target.result);
            Store.updateProject(projectId, { image: e.target.result });
            App.showSaveIndicator();
        };
        reader.readAsDataURL(file);
    }

    function loadImage(dataUrl) {
        const image = new Image();
        image.onload = () => {
            img = image;
            imgNatW = image.naturalWidth;
            imgNatH = image.naturalHeight;

            // Show canvas, hide upload
            document.getElementById('upload-zone').classList.add('hidden');
            document.getElementById('canvas-container').classList.remove('hidden');

            resizeCanvas();
        };
        image.src = dataUrl;
    }

    function resizeCanvas() {
        if (!img) return;
        const wrapper = document.getElementById('canvas-wrapper');
        const wrapperW = wrapper.clientWidth;
        const wrapperH = wrapper.clientHeight;

        const aspectRatio = imgNatW / imgNatH;
        if (wrapperW / wrapperH > aspectRatio) {
            displayH = wrapperH;
            displayW = displayH * aspectRatio;
        } else {
            displayW = wrapperW;
            displayH = displayW / aspectRatio;
        }

        canvas.width = displayW;
        canvas.height = displayH;
        offsetX = (wrapperW - displayW) / 2;
        offsetY = (wrapperH - displayH) / 2;

        draw();
    }

    function draw() {
        if (!ctx || !img) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw image
        ctx.drawImage(img, 0, 0, displayW, displayH);

        // Draw pins
        pins.forEach((pin, i) => {
            const px = pin.x * displayW;
            const py = pin.y * displayH;
            drawPin(px, py, i + 1);
        });
    }

    function drawPin(x, y, num) {
        // Shadow
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;

        // Pin body
        ctx.beginPath();
        ctx.arc(x, y - 14, 14, Math.PI, 0, false);
        ctx.lineTo(x, y + 4);
        ctx.closePath();
        ctx.fillStyle = '#7c5cfc';
        ctx.fill();
        ctx.restore();

        // White circle
        ctx.beginPath();
        ctx.arc(x, y - 14, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();

        // Number
        ctx.fillStyle = '#7c5cfc';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(num, x, y - 14);
    }

    function onCanvasClick(e) {
        if (currentTool !== 'pin') return;

        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / displayW;
        const y = (e.clientY - rect.top) / displayH;

        // Clamp
        if (x < 0 || x > 1 || y < 0 || y > 1) return;

        const pin = {
            id: Store.generateId(),
            x,
            y,
            label: ''
        };
        pins.push(pin);
        saveAnnotations();
        draw();
        renderPartsList();

        // Focus new label input
        setTimeout(() => {
            const input = document.querySelector(`.part-item[data-id="${pin.id}"] input`);
            if (input) input.focus();
        }, 50);
    }

    function onMouseDown(e) {
        if (currentTool !== 'move') return;

        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) / displayW;
        const my = (e.clientY - rect.top) / displayH;

        // Find closest pin within threshold
        const threshold = 25 / displayW;
        let closestDist = Infinity;
        let closestPin = null;

        pins.forEach(pin => {
            const dist = Math.hypot(pin.x - mx, pin.y - my);
            if (dist < threshold && dist < closestDist) {
                closestDist = dist;
                closestPin = pin;
            }
        });

        if (closestPin) {
            draggingPin = closestPin;
            canvas.style.cursor = 'grabbing';
        }
    }

    function onMouseMove(e) {
        if (!draggingPin) return;

        const rect = canvas.getBoundingClientRect();
        draggingPin.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / displayW));
        draggingPin.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / displayH));
        draw();
    }

    function onMouseUp() {
        if (draggingPin) {
            draggingPin = null;
            canvas.style.cursor = currentTool === 'move' ? 'grab' : 'crosshair';
            saveAnnotations();
        }
    }

    function setTool(tool) {
        currentTool = tool;
        document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
        const btn = document.getElementById(`tool-${tool}`);
        if (btn) btn.classList.add('active');

        const wrapper = document.getElementById('canvas-wrapper');
        if (wrapper) {
            wrapper.style.cursor = tool === 'move' ? 'grab' : 'crosshair';
        }
    }

    function renderPartsList() {
        const list = document.getElementById('parts-list');
        if (!list) return;

        if (pins.length === 0) {
            list.innerHTML = '<p class="empty-parts">No parts added yet.<br>Click on the image to add markers.</p>';
            return;
        }

        list.innerHTML = pins.map((pin, i) => `
            <div class="part-item" data-id="${pin.id}">
                <span class="part-number">${i + 1}</span>
                <input type="text" value="${_esc(pin.label)}" placeholder="Name this part..."
                    oninput="Annotator.updateLabel('${pin.id}', this.value)">
                <button class="part-delete" onclick="Annotator.deletePin('${pin.id}')" title="Remove">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
            </div>
        `).join('');
    }

    function _esc(str) {
        if (!str) return '';
        const d = document.createElement('div');
        d.textContent = str;
        return d.innerHTML;
    }

    function updateLabel(pinId, value) {
        const pin = pins.find(p => p.id === pinId);
        if (pin) {
            pin.label = value;
            saveAnnotations();
        }
    }

    function deletePin(pinId) {
        pins = pins.filter(p => p.id !== pinId);
        saveAnnotations();
        draw();
        renderPartsList();
    }

    function clearAll() {
        if (pins.length === 0) return;
        if (!confirm('Remove all annotations?')) return;
        pins = [];
        saveAnnotations();
        draw();
        renderPartsList();
    }

    function changeImage() {
        document.getElementById('image-upload').click();
    }

    function saveAnnotations() {
        Store.updateProject(projectId, { annotations: pins });
        App.showSaveIndicator();
    }

    function getAnnotatedImage() {
        // Return the canvas as a data URL (with annotations drawn)
        if (!canvas || !img) return null;
        draw(); // ensure latest
        return canvas.toDataURL('image/png');
    }

    function getPins() {
        return [...pins];
    }

    return {
        init, setTool, updateLabel, deletePin, clearAll, changeImage,
        getAnnotatedImage, getPins
    };
})();
