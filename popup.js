document.addEventListener('DOMContentLoaded', () => {
    const hostLabel = document.getElementById('current-host');
    const noteInput = document.getElementById('note-input');
    const saveBtn = document.getElementById('save-btn');
    const deleteBtn = document.getElementById('delete-btn');
    const notesListDiv = document.getElementById('notes-list');

    let currentHost = '';

    // 1. 获取当前标签页的域名
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0) {
            const url = new URL(tabs[0].url);
            currentHost = url.hostname; // 例如：www.google.com
            hostLabel.textContent = `当前域名: ${currentHost}`;
            
            // 加载当前域名的备注
            loadNoteForCurrentHost();
        }
    });

    // 2. 加载所有备注列表
    loadAllNotes();

    // 功能：加载当前域名的备注
    function loadNoteForCurrentHost() {
        chrome.storage.sync.get([currentHost], (result) => {
            if (result[currentHost]) {
                noteInput.value = result[currentHost];
                deleteBtn.style.display = 'inline-block';
                saveBtn.textContent = "更新备注";
            } else {
                noteInput.value = '';
                deleteBtn.style.display = 'none';
                saveBtn.textContent = "添加备注";
            }
        });
    }

    // 功能：保存备注
    saveBtn.addEventListener('click', () => {
        const note = noteInput.value.trim();
        if (!note) return;

        const data = {};
        data[currentHost] = note;

        chrome.storage.sync.set(data, () => {
            loadNoteForCurrentHost();
            loadAllNotes();
            // 尝试通知当前页面刷新（可选，为了简单，用户手动刷新页面即可生效）
            alert('保存成功！请刷新网页查看效果。');
        });
    });

    // 功能：删除当前备注
    deleteBtn.addEventListener('click', () => {
        chrome.storage.sync.remove(currentHost, () => {
            loadNoteForCurrentHost();
            loadAllNotes();
        });
    });

    // 功能：加载所有备注列表
    function loadAllNotes() {
        chrome.storage.sync.get(null, (items) => {
            notesListDiv.innerHTML = '';
            if (Object.keys(items).length === 0) {
                notesListDiv.innerHTML = '<p style="color:#999; font-size:12px;">暂无任何备注。</p>';
                return;
            }

            for (let host in items) {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'note-item';
                itemDiv.innerHTML = `
                    <span><b>${host}</b>: ${items[host]}</span>
                    <a class="delete-small" data-host="${host}">[删除]</a>
                `;
                notesListDiv.appendChild(itemDiv);
            }

            // 绑定列表中的删除事件
            document.querySelectorAll('.delete-small').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const hostToDelete = e.target.getAttribute('data-host');
                    chrome.storage.sync.remove(hostToDelete, () => {
                        loadAllNotes();
                        // 如果删除的是当前页面的，也更新上面的UI
                        if(hostToDelete === currentHost) loadNoteForCurrentHost();
                    });
                });
            });
        });
    }
});