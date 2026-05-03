// editor.js: 处理富文本编辑页面的逻辑

document.addEventListener('DOMContentLoaded', () => {
    const hostInput = document.getElementById('current-host-input');
    const saveBtn = document.getElementById('save-btn');
    const deleteBtn = document.getElementById('delete-btn');
    const notesListDiv = document.getElementById('notes-list');

    // 1. 初始化 Quill 编辑器
    const toolbarOptions = [
      ['bold', 'italic', 'underline', 'strike'],        
      ['blockquote', 'code-block'],                     

      [{ 'header': 1 }, { 'header': 2 }],               
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],    
      [{ 'script': 'sub'}, { 'script': 'super' }],      
      [{ 'indent': '-1'}, { 'indent': '+1' }],          

      [{ 'color': [] }, { 'background': [] }],          
      [{ 'font': [] }],
      [{ 'align': [] }],
      
      ['link'],                                         
      ['clean']                                         
    ];

    const quill = new Quill('#editor-container', {
        modules: {
            toolbar: toolbarOptions
        },
        theme: 'snow',
        placeholder: '在此输入富文本备注内容...'
    });
    
    let currentEditingHost = '';

    // 2. 监听 host 输入框变化，自动加载备注
    hostInput.addEventListener('change', loadNoteForHost);
    
    function loadNoteForHost() {
        currentEditingHost = hostInput.value.trim();
        if (!currentEditingHost) {
            quill.setContents([]); 
            deleteBtn.style.display = 'none';
            saveBtn.textContent = "保存备注";
            return;
        }

        chrome.storage.sync.get([currentEditingHost], (result) => {
            const noteContent = result[currentEditingHost];
            
            if (noteContent) {
                // 将存储的 HTML 内容加载到 Quill 编辑器
                quill.clipboard.dangerouslyPasteHTML(noteContent);
                deleteBtn.style.display = 'inline-block';
                saveBtn.textContent = "更新备注";
            } else {
                quill.setContents([]); // 清空
                deleteBtn.style.display = 'none';
                saveBtn.textContent = "添加备注";
            }
        });
    }

    // 3. 保存/更新备注
    saveBtn.addEventListener('click', () => {
        const host = hostInput.value.trim();
        // 关键：获取 Quill 生成的 HTML 内容
        const htmlContent = quill.root.innerHTML.trim(); 
        
        if (!host || htmlContent === '<p><br></p>') {
            alert('域名或备注内容不能为空！');
            return;
        }

        const data = {};
        data[host] = htmlContent;

        chrome.storage.sync.set(data, () => {
            // 提示用户保存成功
            console.log(`备注已成功保存到: ${host}`);
            loadAllNotes();
            loadNoteForHost();
        });
    });

    // 4. 删除备注
    deleteBtn.addEventListener('click', () => {
        if (confirm(`确定要删除 ${currentEditingHost} 的备注吗？`)) {
            chrome.storage.sync.remove(currentEditingHost, () => {
                console.log(`备注已删除: ${currentEditingHost}`);
                // 确保删除后编辑器状态也被清除
                hostInput.value = ''; 
                loadNoteForHost(); 
                loadAllNotes();
            });
        }
    });
    
    // 5. 加载所有备注列表
    function loadAllNotes() {
        chrome.storage.sync.get(null, (items) => {
            notesListDiv.innerHTML = '';
            const allHosts = Object.keys(items);
            if (allHosts.length === 0) {
                notesListDiv.innerHTML = '<p style="color:#999;">暂无任何备注。</p>';
                return;
            }

            allHosts.forEach(host => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'note-item';
                
                // 为了显示简洁，列表只显示纯文本的前 50 个字符
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = items[host];
                const snippet = tempDiv.textContent.substring(0, 50) + (tempDiv.textContent.length > 50 ? '...' : '');

                itemDiv.innerHTML = `
                    <div class="note-content"><b>${host}</b>: ${snippet}</div>
                    <div class="note-actions">
                        <button data-host="${host}" class="edit-note-btn">编辑</button>
                        <button data-host="${host}" class="delete-note-btn action-btn-danger">删除</button>
                    </div>
                `;
                notesListDiv.appendChild(itemDiv);
            });

            // 绑定列表操作事件: 编辑
            document.querySelectorAll('.edit-note-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const hostToEdit = e.target.getAttribute('data-host');
                    hostInput.value = hostToEdit;
                    loadNoteForHost();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
            });

            // 绑定列表操作事件: 删除
            document.querySelectorAll('.delete-note-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    currentEditingHost = e.target.getAttribute('data-host');
                    deleteBtn.click(); // 触发删除逻辑
                });
            });
        });
    }

    // 页面加载时自动加载所有备注
    loadAllNotes();
});