# Deeper-Reference

![GitHub](https://img.shields.io/badge/version-1.0.0-blue)
![GitHub](https://img.shields.io/badge/license-MIT-green)
![GitHub](https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Firefox-orange)

一个为DeepSeek聊天页面添加引用按钮的浏览器插件。在每个消息旁添加"引用"按钮，点击可将内容附加到输入框，方便进行对话引用和回复。

**作者：最中幻想**  
**GitHub仓库：https://github.com/qingshanjiluo/Deeper-Reference**

## ✨ 功能特性

- **一键引用**：在每个消息旁添加"引用"按钮
- **智能检测**：自动检测新消息并添加按钮
- **完美融合**：UI设计完美融入DeepSeek原网站
- **主题适配**：支持亮色/暗色主题
- **操作反馈**：引用成功时显示通知提示
- **响应式设计**：适配不同屏幕尺寸
- **无干扰设计**：不使用表情包，完美融入原网站

## 🚀 快速开始

### 安装方法

#### Chrome/Edge浏览器
1. 下载本仓库代码（点击Code → Download ZIP）
2. 解压到本地文件夹
3. 打开浏览器，进入 `chrome://extensions/` 或 `edge://extensions/`
4. 开启右上角的"开发者模式"
5. 点击"加载已解压的扩展程序"
6. 选择解压后的 `Deeper-Reference` 文件夹
7. 插件安装完成，图标将出现在浏览器工具栏

#### Firefox浏览器
1. 打开 `about:debugging`
2. 点击"此Firefox"
3. 点击"临时载入附加组件"
4. 选择本插件的 `manifest.json` 文件
5. 插件将临时加载（重启浏览器后需要重新加载）

### 使用方法
1. 访问 [DeepSeek聊天页面](https://chat.deepseek.com)
2. 在任意消息旁会出现"引用"按钮
3. 点击"引用"按钮，该消息内容将自动添加到输入框
4. 添加的内容会以引用格式（`> ` 前缀）显示
5. 可继续编辑或直接发送

## 📁 项目结构

```
Deeper-Reference/
├── manifest.json          # 插件配置文件
├── content.js            # 主功能脚本
├── styles.css            # 样式文件
├── popup.html            # 弹出窗口界面
├── popup.js              # 弹出窗口脚本
├── README.md             # 说明文档
└── icons/                # 插件图标
    ├── icon16.png        # 16x16图标
    ├── icon48.png        # 48x48图标
    └── icon128.png       # 128x128图标
```

## 🔧 技术实现

### 消息检测
- 使用多种CSS选择器匹配消息容器
- 通过MutationObserver监听DOM变化
- 为每个消息生成唯一ID避免重复处理

### 引用功能
- 提取消息文本内容
- 添加引用前缀（`> `）
- 智能附加到输入框（保留原有内容）
- 触发输入事件确保UI更新

### UI设计
- 使用DeepSeek原生CSS变量确保风格一致
- 按钮设计简洁，不干扰原界面
- 支持悬停、点击状态反馈
- 响应式适配移动端

## ⚙️ 配置选项

在 `content.js` 中可以修改以下配置：

```javascript
const CONFIG = {
  buttonText: '引用',           // 按钮显示文本
  buttonTitle: '点击将此内容添加到输入框', // 按钮提示文字
  quotePrefix: '> ',           // 引用前缀
  appendNewLine: true,         // 是否在新行添加
  showNotification: true,      // 是否显示通知
  notificationDuration: 2000   // 通知显示时长(ms)
};
```

## 🧪 开发说明

### 本地测试
1. 按照上述安装方法加载插件
2. 打开DeepSeek聊天页面
3. 打开开发者工具控制台查看插件日志
4. 测试引用功能是否正常工作

### 调试技巧
- 插件日志以 `[DeepSeek Quote Helper]` 开头
- 使用popup窗口的"测试功能"按钮进行快速测试
- 检查控制台是否有错误信息

## ❓ 常见问题

### Q: 引用按钮没有显示
A: 请确保：
1. 插件已正确安装并启用
2. 当前页面是 `chat.deepseek.com`
3. 页面已完全加载
4. 刷新页面后重试

### Q: 点击按钮没有反应
A: 请检查：
1. 输入框是否被正确找到
2. 控制台是否有错误信息
3. 尝试刷新页面

### Q: 按钮样式不匹配
A: 插件使用DeepSeek的CSS变量，如果网站更新可能导致样式变化，需要更新CSS选择器。

## 📝 更新日志

### v1.0.0 (2026-03-15)
- 初始版本发布
- 实现基本引用功能
- 添加消息自动检测
- 设计完美融合的UI
- 添加popup管理界面
- 创建GitHub仓库

## 📄 许可证

本项目基于 [MIT License](LICENSE) 开源。

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个插件！

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## ⚠️ 注意事项

- 本插件仅用于增强DeepSeek用户体验
- 不会收集或传输用户数据
- 功能依赖于DeepSeek网站结构，网站更新可能导致功能失效
- 建议定期检查更新

## 📞 联系作者

- **GitHub**: [qingshanjiluo](https://github.com/qingshanjiluo)
- **项目地址**: https://github.com/qingshanjiluo/Deeper-Reference

## 🌟 Star历史

[![Star History Chart](https://api.star-history.com/svg?repos=qingshanjiluo/Deeper-Reference&type=Date)](https://star-history.com/#qingshanjiluo/Deeper-Reference&Date)

---

**如果这个插件对你有帮助，请给个⭐️支持一下！**