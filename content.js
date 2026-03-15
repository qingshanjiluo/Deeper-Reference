// DeepSeek 引用助手 - Content Script
// 为DeepSeek的每个会话添加引用按钮

(function() {
  'use strict';

  console.log('[DeepSeek Quote Helper] 插件已加载');

  // 配置选项
  const CONFIG = {
    buttonText: '引用',
    buttonTitle: '点击将此内容添加到输入框',
    quotePrefix: '> ',
    appendNewLine: true,
    showNotification: true,
    notificationDuration: 2000
  };

  // 存储已处理的消息ID
  const processedMessages = new Set();

  // 主初始化函数
  function init() {
    console.log('[DeepSeek Quote Helper] 初始化...');
    
    // 添加样式
    addStyles();
    
    // 开始观察消息变化
    startMessageObserver();
    
    // 初始扫描现有消息
    scanExistingMessages();
    
    // 设置消息监听器
    setupMessageListener();
    
    console.log('[DeepSeek Quote Helper] 初始化完成');
  }

  // 添加CSS样式
  function addStyles() {
    if (document.getElementById('deepseek-quote-helper-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'deepseek-quote-helper-styles';
    style.textContent = `
      .deepseek-quote-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 24px;
        padding: 0 8px;
        margin-left: 8px;
        font-size: 11px;
        font-weight: 500;
        color: var(--dsw-alias-label-secondary, #6b7280);
        background: var(--dsr-bg-2, #f3f4f6);
        border: 1px solid var(--dsr-border-2, #e5e7eb);
        border-radius: 4px;
        cursor: pointer;
        user-select: none;
        transition: all 0.15s ease;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        vertical-align: middle;
        line-height: 1;
      }
      
      .deepseek-quote-button:hover {
        color: var(--dsw-alias-brand-text, #4d6bfe);
        background: var(--dsr-bg-3, #e8eaf6);
        border-color: var(--dsw-alias-brand-border, #4d6bfe);
      }
      
      .deepseek-quote-button:active {
        transform: translateY(1px);
      }
      
      .deepseek-quote-button-container {
        display: inline-flex;
        align-items: center;
        margin-left: 8px;
      }
      
      .deepseek-quote-notification {
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        padding: 10px 16px;
        background: var(--dsw-alias-brand-bg, #4d6bfe);
        color: white;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 500;
        z-index: 999999;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: deepseek-quote-fade-in 0.3s ease;
      }
      
      @keyframes deepseek-quote-fade-in {
        from { opacity: 0; transform: translateX(-50%) translateY(-10px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }
      
      @keyframes deepseek-quote-fade-out {
        from { opacity: 1; transform: translateX(-50%) translateY(0); }
        to { opacity: 0; transform: translateX(-50%) translateY(-10px); }
      }
    `;
    
    document.head.appendChild(style);
  }

  // 查找消息容器
  function findMessageContainers() {
    // 尝试多种选择器来找到消息容器
    const selectors = [
      '[data-message-id]',
      '.chat-message',
      '.message-item',
      '.ds-message',
      '[class*="message"]',
      'article',
      'div[role="article"]'
    ];
    
    const containers = [];
    
    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        // 过滤掉可能不是消息的元素
        for (const el of elements) {
          if (el.textContent && el.textContent.trim().length > 10) {
            containers.push(el);
          }
        }
      }
    }
    
    // 去重
    return Array.from(new Set(containers));
  }

  // 获取消息的唯一标识符
  function getMessageId(element) {
    // 尝试从data属性获取
    if (element.dataset.messageId) {
      return element.dataset.messageId;
    }
    
    // 尝试从类名获取
    const classList = Array.from(element.classList);
    const messageClass = classList.find(cls => cls.includes('message'));
    if (messageClass) {
      return `${messageClass}-${element.textContent.length}`;
    }
    
    // 使用内容哈希作为后备
    const text = element.textContent || '';
    return `msg-${text.length}-${hashCode(text.substring(0, 50))}`;
  }

  // 简单的哈希函数
  function hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  // 提取消息文本
  function extractMessageText(element) {
    // 尝试找到消息内容区域
    const contentSelectors = [
      '.message-content',
      '.prose',
      '.markdown-body',
      '[class*="content"]',
      'p',
      'div'
    ];
    
    for (const selector of contentSelectors) {
      const contentEl = element.matches(selector) ? element : element.querySelector(selector);
      if (contentEl && contentEl.textContent && contentEl.textContent.trim().length > 0) {
        return contentEl.textContent.trim();
      }
    }
    
    // 回退到元素本身的文本
    return element.textContent.trim();
  }

  // 为消息添加引用按钮
  function addQuoteButtonToMessage(messageElement) {
    const messageId = getMessageId(messageElement);
    
    // 检查是否已处理过
    if (processedMessages.has(messageId)) {
      return false;
    }
    
    // 标记为已处理
    processedMessages.add(messageId);
    
    // 查找消息的头部或操作区域
    const headerSelectors = [
      '.message-header',
      '[class*="header"]',
      'header',
      '.flex.items-center',
      '.flex.justify-between'
    ];
    
    let headerElement = null;
    
    for (const selector of headerSelectors) {
      const el = messageElement.querySelector(selector);
      if (el) {
        headerElement = el;
        break;
      }
    }
    
    // 如果没有找到头部，尝试在消息元素内部添加
    const targetElement = headerElement || messageElement;
    
    // 检查是否已存在引用按钮
    if (targetElement.querySelector('.deepseek-quote-button')) {
      return false;
    }
    
    // 创建按钮容器
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'deepseek-quote-button-container';
    
    // 创建引用按钮
    const quoteButton = document.createElement('button');
    quoteButton.className = 'deepseek-quote-button';
    quoteButton.textContent = CONFIG.buttonText;
    quoteButton.title = CONFIG.buttonTitle;
    quoteButton.dataset.messageId = messageId;
    
    // 添加点击事件
    quoteButton.addEventListener('click', (event) => {
      event.stopPropagation();
      const messageText = extractMessageText(messageElement);
      quoteMessage(messageText);
    });
    
    // 添加到容器
    buttonContainer.appendChild(quoteButton);
    
    // 添加到目标元素
    try {
      targetElement.appendChild(buttonContainer);
      return true;
    } catch (error) {
      console.warn('[DeepSeek Quote Helper] 添加按钮失败:', error);
      return false;
    }
  }

  // 引用消息到输入框
  function quoteMessage(messageText) {
    console.log('[DeepSeek Quote Helper] 引用消息:', messageText.substring(0, 100) + '...');
    
    // 格式化引用文本
    let quotedText = messageText;
    
    // 添加引用前缀
    if (CONFIG.quotePrefix) {
      quotedText = quotedText.split('\n').map(line => CONFIG.quotePrefix + line).join('\n');
    }
    
    // 查找输入框
    const inputElement = findInputElement();
    
    if (!inputElement) {
      console.warn('[DeepSeek Quote Helper] 未找到输入框');
      showNotification('未找到输入框', 'error');
      return;
    }
    
    // 获取当前输入框内容
    const currentValue = inputElement.value || '';
    
    // 构建新内容
    let newValue = '';
    
    if (currentValue.trim() === '') {
      newValue = quotedText;
    } else {
      if (CONFIG.appendNewLine) {
        newValue = currentValue + '\n\n' + quotedText;
      } else {
        newValue = currentValue + ' ' + quotedText;
      }
    }
    
    // 设置新值
    inputElement.value = newValue;
    
    // 触发输入事件以确保UI更新
    inputElement.dispatchEvent(new Event('input', { bubbles: true }));
    inputElement.dispatchEvent(new Event('change', { bubbles: true }));
    
    // 聚焦输入框
    inputElement.focus();
    
    // 显示通知
    if (CONFIG.showNotification) {
      showNotification('已添加到输入框');
    }
    
    console.log('[DeepSeek Quote Helper] 消息已添加到输入框');
  }

  // 查找输入框元素
  function findInputElement() {
    const selectors = [
      'textarea[placeholder*="发送消息"]',
      'textarea[placeholder*="Message"]',
      'textarea[placeholder*="输入"]',
      'textarea[placeholder*="说"]',
      '.ds-scroll-area textarea',
      'textarea',
      'div[contenteditable="true"]',
      '[data-testid="chat-input"]',
      '.chat-input textarea'
    ];
    
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el) {
        return el;
      }
    }
    
    return null;
  }

  // 显示通知
  function showNotification(message, type = 'success') {
    // 移除现有通知
    const existingNotification = document.querySelector('.deepseek-quote-notification');
    if (existingNotification) {
      existingNotification.remove();
    }
    
    // 创建新通知
    const notification = document.createElement('div');
    notification.className = 'deepseek-quote-notification';
    notification.textContent = message;
    
    // 设置颜色
    if (type === 'error') {
      notification.style.background = '#ef4444';
    } else if (type === 'warning') {
      notification.style.background = '#f59e0b';
    }
    
    document.body.appendChild(notification);
    
    // 自动移除
    setTimeout(() => {
      notification.style.animation = 'deepseek-quote-fade-out 0.3s ease';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, CONFIG.notificationDuration);
  }

  // 扫描现有消息
  function scanExistingMessages() {
    console.log('[DeepSeek Quote Helper] 扫描现有消息...');
    
    const messageContainers = findMessageContainers();
    console.log(`[DeepSeek Quote Helper] 找到 ${messageContainers.length} 个消息容器`);
    
    let addedCount = 0;
    
    for (const container of messageContainers) {
      if (addQuoteButtonToMessage(container)) {
        addedCount++;
      }
    }
    
    console.log(`[DeepSeek Quote Helper] 为 ${addedCount} 个消息添加了引用按钮`);
  }

  // 启动消息观察器
  function startMessageObserver() {
    const observer = new MutationObserver((mutations) => {
      let shouldScan = false;
      
      for (const mutation of mutations) {
        // 检查是否有新节点添加
        if (mutation.addedNodes.length > 0) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // 检查是否是消息或包含消息
              const isMessage = node.matches && (
                node.matches('[data-message-id]') ||
                node.matches('.chat-message') ||
                node.matches('.message-item') ||
                node.matches('[class*="message"]') ||
                node.textContent && node.textContent.trim().length > 10
              );
              
              if (isMessage) {
                shouldScan = true;
                break;
              }
              
              // 检查节点内部是否有消息
              const hasMessage = node.querySelector && node.querySelector(
                '[data-message-id], .chat-message, .message-item, [class*="message"]'
              );
              
              if (hasMessage) {
                shouldScan = true;
                break;
              }
            }
          }
        }
      }
      
      if (shouldScan) {
        // 延迟扫描以确保DOM完全加载
        setTimeout(scanExistingMessages, 100);
      }
    });
    
    // 开始观察整个文档
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    console.log('[DeepSeek Quote Helper] 消息观察器已启动');
  }

  // 设置消息监听器
  function setupMessageListener() {
    if (!chrome.runtime || !chrome.runtime.onMessage) {
      console.warn('[DeepSeek Quote Helper] chrome.runtime.onMessage API 不可用');
      return;
    }
    
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('[DeepSeek Quote Helper] 收到消息:', message);
      
      if (message.type === 'PING') {
        sendResponse({ status: 'active', version: '1.0.0' });
        return true;
      }
      
      if (message.type === 'TEST_QUOTE_FUNCTION') {
        // 测试功能：模拟引用一条消息
        const messageContainers = findMessageContainers();
        if (messageContainers.length > 0) {
          const testMessage = '这是测试引用消息。插件功能正常！';
          quoteMessage(testMessage);
          showNotification('测试成功：已添加测试消息到输入框');
          sendResponse({ success: true, message: '测试完成' });
        } else {
          showNotification('未找到消息进行测试', 'warning');
          sendResponse({ success: false, message: '未找到消息' });
        }
        return true;
      }
      
      if (message.type === 'GET_STATS') {
        const messageContainers = findMessageContainers();
        sendResponse({
          processedMessages: processedMessages.size,
          totalMessages: messageContainers.length,
          config: CONFIG
        });
        return true;
      }
      
      if (message.type === 'QUOTE_MESSAGE') {
        if (message.text) {
          quoteMessage(message.text);
          sendResponse({ success: true });
        } else {
          sendResponse({ success: false, error: '未提供消息文本' });
        }
        return true;
      }
      
      // 默认响应
      sendResponse({ received: true });
      return true;
    });
    
    console.log('[DeepSeek Quote Helper] 消息监听器已设置');
  }

  // 页面加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();