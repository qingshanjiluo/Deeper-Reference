// DeepSeek 引用助手 - Popup Script

document.addEventListener('DOMContentLoaded', function() {
  console.log('[DeepSeek Quote Helper] Popup loaded');
  
  // 获取DOM元素
  const testButton = document.getElementById('test-button');
  const optionsButton = document.getElementById('options-button');
  
  // 测试按钮点击事件
  if (testButton) {
    testButton.addEventListener('click', function() {
      // 发送消息到content script进行测试
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0] && tabs[0].url.includes('chat.deepseek.com')) {
          chrome.tabs.sendMessage(tabs[0].id, {
            type: 'TEST_QUOTE_FUNCTION'
          }, function(response) {
            if (chrome.runtime.lastError) {
              console.warn('无法发送消息到content script:', chrome.runtime.lastError);
              alert('请刷新DeepSeek页面后重试');
            } else {
              alert('测试消息已发送到插件');
            }
          });
        } else {
          alert('请先打开DeepSeek聊天页面 (chat.deepseek.com)');
        }
      });
    });
  }
  
  // 设置按钮点击事件
  if (optionsButton) {
    optionsButton.addEventListener('click', function() {
      // 打开选项页面（未来功能）
      alert('设置功能将在后续版本中添加');
    });
  }
  
  // 检查当前标签页状态
  updateStatus();
});

// 更新状态显示
function updateStatus() {
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    const statusElement = document.querySelector('.status span');
    
    if (!tabs[0]) {
      if (statusElement) {
        statusElement.textContent = '未检测到活动标签页';
      }
      return;
    }
    
    const url = tabs[0].url || '';
    
    if (url.includes('chat.deepseek.com')) {
      if (statusElement) {
        statusElement.textContent = '插件已启用，正在DeepSeek页面运行';
      }
      
      // 尝试与content script通信验证
      chrome.tabs.sendMessage(tabs[0].id, {
        type: 'PING'
      }, function(response) {
        if (chrome.runtime.lastError) {
          console.log('Content script未响应，可能页面需要刷新');
          if (statusElement) {
            statusElement.textContent = '插件已启用（请刷新页面）';
          }
        } else {
          console.log('Content script响应:', response);
          if (statusElement && response && response.status === 'active') {
            statusElement.textContent = '插件运行正常';
          }
        }
      });
    } else {
      if (statusElement) {
        statusElement.textContent = '请在DeepSeek聊天页面使用此插件';
      }
    }
  });
}