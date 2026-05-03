// background.js: 监听工具栏图标点击事件，打开独立编辑页面

chrome.action.onClicked.addListener(() => {
  // 当用户点击工具栏图标时，打开我们的独立编辑页面
  // chrome.tabs.create 是高权限操作，必须在 background 脚本中执行
  chrome.tabs.create({ url: 'editor.html' });
});