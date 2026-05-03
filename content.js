// content.js: URL 备注助手 富文本显示和可拖拽逻辑

(function() {
    const currentHost = window.location.hostname;

    // 从存储中检查当前域名是否有备注
    chrome.storage.sync.get([currentHost], (result) => {
        // noteContent 存储的是富文本 HTML 字符串
        const noteContent = result[currentHost]; 
        
        // 关键检查：确保内容不是空的或 Quill 默认的空标签
        if (noteContent && noteContent.trim() !== '<p><br></p>') {
            showNoteOverlay(noteContent);
        }
    });

    function showNoteOverlay(htmlContent) {
        // 1. 创建容器
        const container = document.createElement('div');
        container.id = "chrome-url-note-extension-container";
        
        // 2. 设置样式
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            width: 350px;
            max-height: 80vh;
            overflow-y: auto;
            background-color:rgb(247, 231, 201);
            opacity:0.9;
            color: #333;
            padding: 15px;
            padding-top: 40px;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(247, 231, 231, 0.3);
            z-index: 2147483647;
            font-family: sans-serif;
            font-size: 14px;
            line-height: 1.5;
            text-align: left;
            border: 2px solid #fff;
            box-sizing: border-box;
        `;

        // 专用拖拽手柄
        const dragHandle = document.createElement('div');
        dragHandle.textContent = "page  notes";
        dragHandle.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 28px;
            background:rgb(221, 221, 221);
            color: #fff;
            display: flex;
            align-items: center;
            padding: 0 12px;
            box-sizing: border-box;
            border-radius: 6px 6px 0 0;
            cursor: move;
            user-select: none;
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.5px;
        `;

        // 3. 备注内容 (使用 innerHTML 渲染富文本)
        const content = document.createElement('div');
        content.innerHTML = htmlContent; // 关键：使用 innerHTML
        
        // 确保富文本内容能够被选择和点击
        content.style.cursor = "text";
        content.style.userSelect = "text";
        
        // 4. 关闭按钮
        const closeBtn = document.createElement('span');
        closeBtn.innerHTML = "&times;";
        closeBtn.style.cssText = `
            position: absolute;
            top: -5px;
            right: 8px;
            cursor: pointer;
            font-size: 24px;
            font-weight: bold;
            color: #fff;
            opacity: 0.7;
            z-index: 2;
        `;
        closeBtn.onmouseover = () => closeBtn.style.opacity = 1;
        closeBtn.onmouseout = () => closeBtn.style.opacity = 0.7;
        
        // 阻止点击关闭按钮时触发拖拽
        closeBtn.onmousedown = (e) => e.stopPropagation();
        closeBtn.onclick = () => container.remove();

        // 5. 组装并添加到页面
        container.appendChild(dragHandle);
        container.appendChild(closeBtn);
        container.appendChild(content);
        document.body.appendChild(container);

        // --- 拖拽逻辑开始 ---
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        dragHandle.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            const rect = container.getBoundingClientRect();
            initialLeft = rect.left;
            initialTop = rect.top;

            container.style.right = 'auto';
            container.style.left = initialLeft + 'px';
            container.style.top = initialTop + 'px';
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            container.style.left = `${initialLeft + dx}px`;
            container.style.top = `${initialTop + dy}px`;
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
        });
        // --- 拖拽逻辑结束 ---
    }
})();
