// js/dashboard.js
document.addEventListener('DOMContentLoaded', () => {
    if (!api.getToken()) {
        window.location.href = 'index.html';
        return;
    }

    const logoutBtn = document.getElementById('logout-btn');
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('clipdrop_token');
        window.location.href = 'index.html';
    });

    const tabBtns = document.querySelectorAll('.tab-btn');
    const creatorPanels = document.querySelectorAll('.creator-panel');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            creatorPanels.forEach(p => p.classList.remove('active'));
            document.getElementById(`${btn.dataset.tab}-creator`).classList.add('active');
        });
    });

    document.getElementById('save-text-btn').addEventListener('click', () => saveItem('text'));
    document.getElementById('save-url-btn').addEventListener('click', () => saveItem('url'));

    async function saveItem(type) {
        const content = document.getElementById(`${type}-input`).value.trim();
        if (!content) return alert('Content cannot be empty.');
        try {
            await api.request('/api/items', 'POST', { type, content });
            document.getElementById(`${type}-input`).value = '';
            loadItems();
        } catch (error) {
            alert(`Error saving item: ${error.message}`);
        }
    }

    const fileInput = document.getElementById('file-input');
    const uploadBtn = document.getElementById('upload-file-btn');
    const uploadProgress = document.getElementById('upload-progress');
    uploadBtn.addEventListener('click', async () => {
        const file = fileInput.files[0];
        if (!file) return alert('Please select a file.');
        uploadProgress.style.display = 'block';
        uploadBtn.disabled = true;
        try {
            const { uploadUrl } = await api.request('/api/upload', 'POST', { filename: file.name });
            await fetch(uploadUrl, { method: 'PUT', body: file });
            alert('File uploaded successfully!');
            fileInput.value = '';
            loadItems();
        } catch (error) {
            alert(`Upload failed: ${error.message}`);
        } finally {
            uploadProgress.style.display = 'none';
            uploadBtn.disabled = false;
        }
    });
    
    const itemsGrid = document.getElementById('items-grid');
    async function loadItems() {
        try {
            const items = await api.request('/api/items');
            itemsGrid.innerHTML = '';
            items.forEach(item => itemsGrid.appendChild(createItemCard(item)));
        } catch (error) {
            if (error.message.includes('token')) logoutBtn.click();
            else alert(`Failed to load items: ${error.message}`);
        }
    }

    function createItemCard(item) {
        const card = document.createElement('div');
        card.className = 'item-card';
        const publicUrlBase = `${API_BASE_URL}/public/item/${item.id}`;
        let contentHtml = '', actionsHtml = '';
        switch (item.type) {
            case 'text':
                contentHtml = `<h3>Text Snippet</h3><p>${item.content.substring(0, 100)}...</p>`;
                actionsHtml = `<button class="copy-btn" data-id="${item.id}">Copy Content</button>`;
                break;
            case 'url':
                contentHtml = `<h3>Link</h3><p><a href="${item.content}" target="_blank">${item.content}</a></p>`;
                actionsHtml = `<button class="copy-btn" data-id="${item.id}">Copy URL</button>`;
                break;
            case 'file':
                contentHtml = `<h3>File</h3><p>${item.filename}</p>`;
                actionsHtml = `<a href="${publicUrlBase}?action=download" target="_blank"><button>Download</button></a><button class="copy-link-btn" data-url="${publicUrlBase}?action=download">Copy Link</button>`;
                break;
        }
        card.innerHTML = `${contentHtml}<div class="stats" data-item-id="${item.id}">Actions: ${item.action_count} (view details)</div><div class="actions">${actionsHtml}</div>`;
        
        card.querySelector('.copy-btn')?.addEventListener('click', async () => {
            await navigator.clipboard.writeText(await api.request(`/public/item/${item.id}?action=copy`));
            alert('Copied to clipboard!');
            loadItems();
        });
        card.querySelector('.copy-link-btn')?.addEventListener('click', (e) => {
            navigator.clipboard.writeText(e.target.dataset.url);
            alert('Download link copied!');
        });
        card.querySelector('.stats').addEventListener('click', () => showLogs(item.id));
        return card;
    }
    
    const modal = document.getElementById('log-modal');
    const closeBtn = document.querySelector('.close-btn');
    const logDetailsDiv = document.getElementById('log-details');
    closeBtn.onclick = () => modal.style.display = "none";
    window.onclick = (event) => { if (event.target == modal) modal.style.display = "none"; }
    async function showLogs(itemId) {
        const logs = await api.request(`/api/logs/${itemId}`);
        logDetailsDiv.innerHTML = logs.length ? '' : '<p>No actions recorded yet.</p>';
        logs.forEach(log => {
            const p = document.createElement('p');
            p.textContent = `[${new Date(log.timestamp).toLocaleString()}] - Action: ${log.action_type}`;
            logDetailsDiv.appendChild(p);
        });
        modal.style.display = 'block';
    }
    loadItems();
});