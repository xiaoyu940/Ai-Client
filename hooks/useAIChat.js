import { useState, useCallback, useRef } from 'react';

export const useAIChat = (openTabs, setOpenTabs, setActiveTab) => {
  const [showAgentDialog, setShowAgentDialog] = useState(true);
  const [agentPrompt, setAgentPrompt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 新增：对话历史引用，使用 useRef 避免重复渲染
  const conversationHistory = useRef([]);

  // 新增：管理对话历史的函数
  const updateConversationHistory = useCallback((userInput, aiResponse = null) => {
    // 添加用户输入
    const userMessage = {
      role: 'user',
      content: userInput,
      timestamp: new Date().toISOString()
    };
    
    conversationHistory.current.push(userMessage);
    
    // 如果有AI回复，也添加到历史
    if (aiResponse) {
      const aiMessage = {
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString()
      };
      conversationHistory.current.push(aiMessage);
    }
    
    // 保持最多20轮对话（40条消息）
    const MAX_HISTORY_LENGTH = 40; // 用户和AI各20条
    if (conversationHistory.current.length > MAX_HISTORY_LENGTH) {
      conversationHistory.current = conversationHistory.current.slice(-MAX_HISTORY_LENGTH);
    }
  }, []);

  // 新增：构建提交给后端的请求数据，现在接收 currentPath 参数
  const buildRequestData = useCallback((currentPrompt, currentPath) => {
    // 复制当前历史记录
    const history = [...conversationHistory.current];
    
    // 添加当前用户输入到临时历史中用于提交
    const currentUserMessage = {
      role: 'user',
      content: currentPrompt,
      timestamp: new Date().toISOString()
    };
    
    // 构建完整的对话上下文
    const fullConversation = [...history, currentUserMessage];
    
    return {
      request: currentPrompt,
      conversation_history: fullConversation,
      timestamp: new Date().toISOString(),
      current_directory: currentPath  // 新增：包含当前目录
    };
  }, []);

  // 修改：handleAgentSubmit 现在接收 currentPath 参数
  const handleAgentSubmit = async (currentPath = '') => {
    if (!agentPrompt.trim()) return;

    setIsSubmitting(true);
    
    const userInput = agentPrompt;
    
    try {
      setAgentPrompt('');

      let conversationFilePath;
      
      setOpenTabs(tabs => {
        const existingTab = tabs.find(tab => tab.type === 'conversation');
        if (existingTab) {
          conversationFilePath = existingTab.filePath;
          setActiveTab(conversationFilePath);
          return tabs;
        } else {
          conversationFilePath = `agent-conversation-${Date.now()}`;
          const newTab = {
            fileName: `AI对话`,
            filePath: conversationFilePath,
            content: '# AI助手对话记录\n\n',
            type: 'conversation'
          };
          setActiveTab(conversationFilePath);
          return [...tabs, newTab];
        }
      });

      await new Promise(resolve => setTimeout(resolve, 50));

      const userMessage = `## 用户 (${new Date().toLocaleString()})\n\n${userInput}\n\n`;
      const thinkingMessage = '## 系统\n\n⏳ 正在思考中...\n\n';
      
      setOpenTabs(tabs => {
        return tabs.map(tab => {
          if (tab.filePath === conversationFilePath) {
            const newContent = tab.content + userMessage + thinkingMessage;
            return { ...tab, content: newContent };
          }
          return tab;
        });
      });

      // 构建包含历史对话和当前目录的请求数据
      const requestData = buildRequestData(userInput, currentPath);

      const response = await fetch('http://localhost:8082/api/ai/file-operations/process', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestData)  // 修改：发送包含历史和目录的数据
      });

      if (!response.ok) {
        throw new Error(`HTTP错误! 状态: ${response.status}`);
      }

      const result = await response.json();

      const aiMessage = `## AI助手 (${new Date().toLocaleString()})\n\n${result.result}\n\n---\n\n`;
      
      // 新增：更新对话历史（用户输入 + AI回复）
      updateConversationHistory(userInput, result.result);
      
      setOpenTabs(tabs => {
        return tabs.map(tab => {
          if (tab.filePath === conversationFilePath) {
            const newContent = tab.content.replace(
              '## 系统\n\n⏳ 正在思考中...\n\n',
              aiMessage
            );
            return { ...tab, content: newContent };
          }
          return tab;
        });
      });

    } catch (error) {
      console.error('AI请求失败:', error);
      
      const errorMessage = `## 系统\n\n❌ 请求失败: ${error.message}\n\n---\n\n`;
      
      // 新增：即使出错也记录用户输入到历史
      updateConversationHistory(userInput);
      
      setOpenTabs(tabs => {
        return tabs.map(tab => {
          if (tab.type === 'conversation') {
            const newContent = tab.content.replace(
              '## 系统\n\n⏳ 正在思考中...\n\n',
              errorMessage
            );
            return { ...tab, content: newContent };
          }
          return tab;
        });
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 新增：清空对话历史的函数（可选）
  const clearConversationHistory = useCallback(() => {
    conversationHistory.current = [];
  }, []);

  // 新增：获取当前对话历史的函数（用于调试）
  const getConversationHistory = useCallback(() => {
    return [...conversationHistory.current];
  }, []);

  const handleAgentKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAgentSubmit();
    }
  };

  return {
    showAgentDialog,
    setShowAgentDialog,
    agentPrompt,
    setAgentPrompt,
    isSubmitting,
    handleAgentSubmit,
    handleAgentKeyPress,
    clearConversationHistory,  // 新增：导出清空历史函数
    getConversationHistory     // 新增：导出获取历史函数（可选）
  };
};