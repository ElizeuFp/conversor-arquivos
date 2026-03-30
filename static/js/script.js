// ======================== UTILITÁRIOS ========================
function showResult(elementId, content, isError = false) {
    const div = document.getElementById(elementId);
    div.classList.add('show');
    if (isError) {
        div.innerHTML = `<div class="error-msg">❌ ${content}</div>`;
    } else {
        div.innerHTML = content;
    }
}

function clearResult(elementId) {
    const div = document.getElementById(elementId);
    div.classList.remove('show');
    div.innerHTML = '';
}

function updateProgress(barId, percent) {
    const bar = document.getElementById(barId);
    if (bar && bar.style.display !== 'none') {
        const fill = bar.querySelector('.progress-fill');
        fill.style.width = `${percent}%`;
    }
}

function showProgressBar(barId, show = true) {
    const bar = document.getElementById(barId);
    if (bar) bar.style.display = show ? 'block' : 'none';
}

function animateProgress(barId, duration = 1500) {
    const startTime = Date.now();
    const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        let percent = Math.min(100, (elapsed / duration) * 100);
        updateProgress(barId, percent);
        if (percent >= 100) clearInterval(interval);
    }, 50);
}

async function sendFile(file, url, barId, resultId, isImageConversion = false) {
    if (!file) {
        showResult(resultId, 'Nenhum arquivo selecionado.', true);
        return;
    }

    clearResult(resultId);
    showProgressBar(barId, true);
    updateProgress(barId, 0);
    animateProgress(barId);

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(url, { method: 'POST', body: formData });
        if (!response.ok) {
            let errMsg = `HTTP ${response.status}`;
            try { const text = await response.text(); errMsg = text || errMsg; } catch(e) {}
            throw new Error(errMsg);
        }

        if (isImageConversion) {
            const blob = await response.blob();
            const urlBlob = URL.createObjectURL(blob);
            const previewHtml = `<img src="${urlBlob}" class="preview-img" alt="Convertida"><br>
                                 <a href="${urlBlob}" download="imagem_convertida.jpg" class="download-link">⬇️ Baixar JPG</a>`;
            showResult(resultId, `<div class="success-msg">✅ Conversão concluída!</div>${previewHtml}`);
        } else {
            const text = await response.text();
            const downloadLink = `<a href="data:text/plain;charset=utf-8,${encodeURIComponent(text)}" download="texto_extraido.txt" class="download-link">⬇️ Baixar como .txt</a>`;
            const preview = `<div style="max-height:200px; overflow:auto; background:#fff; padding:8px; border-radius:12px; margin-top:10px;">${escapeHtml(text.substring(0, 1500))}${text.length > 1500 ? '…' : ''}</div>`;
            showResult(resultId, `<div class="success-msg">✅ Texto extraído (${text.length} caracteres)</div>${preview}${downloadLink}`);
        }
    } catch (err) {
        showResult(resultId, `Erro: ${err.message}`, true);
    } finally {
        showProgressBar(barId, false);
        updateProgress(barId, 0);
    }
}

function escapeHtml(str) {
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    }).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function(c) {
        return c;
    });
}

// ========== Drag & Drop + Preview ==========
function setupDropzone(dropzoneId, inputId, previewAreaId, fileType = 'image') {
    const dropzone = document.getElementById(dropzoneId);
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewAreaId);

    if (!dropzone || !input) return;

    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-over');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length) input.files = files;
        triggerPreview(input, preview, fileType);
    });
    input.addEventListener('change', () => triggerPreview(input, preview, fileType));
}

function triggerPreview(input, previewArea, type) {
    if (!previewArea) return;
    if (!input.files.length) { previewArea.innerHTML = ''; return; }
    const file = input.files[0];
    if (type === 'image') {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => { previewArea.innerHTML = `<img src="${e.target.result}" class="preview-img" alt="Preview">`; };
            reader.readAsDataURL(file);
        } else {
            previewArea.innerHTML = `<span style="font-size:0.75rem;">⚠️ Arquivo: ${file.name}</span>`;
        }
    } else {
        previewArea.innerHTML = `<span style="font-size:0.75rem;">📄 ${file.name} (${(file.size/1024).toFixed(1)} KB)</span>`;
    }
}

// Inicialização quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    setupDropzone('dropzoneImg', 'imagemInput', 'previewImgArea', 'image');
    setupDropzone('dropzonePdf', 'pdfInput', 'previewPdfArea', 'file');
    setupDropzone('dropzoneDocx', 'docxInput', 'previewDocxArea', 'file');

    document.getElementById('btnConverterImg').onclick = () => {
        const file = document.getElementById('imagemInput').files[0];
        sendFile(file, '/imagem/converter-para-jpg', 'progressImgBar', 'imagemResultado', true);
    };
    document.getElementById('btnExtrairPdf').onclick = () => {
        const file = document.getElementById('pdfInput').files[0];
        sendFile(file, '/pdf/extrair-texto', 'progressPdfBar', 'pdfResultado', false);
    };
    document.getElementById('btnExtrairDocx').onclick = () => {
        const file = document.getElementById('docxInput').files[0];
        sendFile(file, '/documento/extrair-texto-docx', 'progressDocxBar', 'docxResultado', false);
    };
});