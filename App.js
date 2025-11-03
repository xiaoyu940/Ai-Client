// src/App.js
import React, { useState, useRef, useEffect } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Sidebar from './components/Sidebar/Sidebar';
import EditorArea from './components/Editor/EditorArea';
import AgentDialog from './components/AI/AgentDialog';
import { useFileOperations } from './hooks/useFileOperations';
import { useAIChat } from './hooks/useAIChat';
import { useSidebarResize } from './hooks/useSidebarResize';
import { getAppStyles } from './utils/themeUtils';
import { DEFAULT_DIRECTORY } from './utils/constants';

function App() {
  // 状态管理
  const [openTabs, setOpenTabs] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [editorTheme, setEditorTheme] = useState('vs-dark');
  const [currentPath, setCurrentPath] = useState(DEFAULT_DIRECTORY);
  const [pathHistory, setPathHistory] = useState([DEFAULT_DIRECTORY]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // 自定义 Hook
  const {
    tree,
    selectedFiles,
    setSelectedFiles,
    fetchFileList,
    readFileContent,
    saveFile: saveFileOperation,
    uploadFiles,
    deleteFiles
  } = useFileOperations(currentPath);

  const {
    showAgentDialog,
    setShowAgentDialog,
    agentPrompt,
    setAgentPrompt,
    isSubmitting,
    handleAgentSubmit,
    handleAgentKeyPress
  } = useAIChat(openTabs, setOpenTabs, setActiveTab);

  const {
    sidebarWidth,
    isResizing,
    startResizing
  } = useSidebarResize(320);

  // Refs
  const fileInputRef = useRef(null);

  // 获取样式
  const appStyles = getAppStyles(editorTheme);

  // 副作用
  useEffect(() => {
    fetchFileList();
  }, [fetchFileList]);

  // 调试状态变化
  useEffect(() => {
    console.log('🔄 App 状态更新:', {
      openTabs: openTabs.map(tab => ({
        name: tab.fileName,
        path: tab.filePath,
        contentLength: tab.content?.length,
        type: tab.type
      })),
      activeTab,
      currentTab: openTabs.find(tab => tab.filePath === activeTab),
      selectedFiles: selectedFiles.map(f => ({ name: f.name, path: f.path }))
    });
  }, [openTabs, activeTab, selectedFiles]);

  // 文件打开函数
  const handleFileOpen = async (node) => {
    const filePath = node.info?.filePath || node.path;
    
    console.group('🔍 文件打开调试信息');
    console.log('📁 节点信息:', node);
    console.log('📍 文件路径:', filePath);
    console.log('📊 当前打开的标签页:', openTabs);
    
    if (openTabs.some(tab => tab.filePath === filePath)) {
      console.log('✅ 文件已在标签页中，切换到该标签');
      setActiveTab(filePath);
      console.groupEnd();
      return;
    }

    try {
      console.log('📨 开始读取文件内容...');
      const content = await readFileContent(filePath);
      console.log('📄 文件内容读取成功');
      console.log('📏 内容长度:', content?.length || 0);
      console.log('📋 内容类型:', typeof content);
      console.log('🔤 内容预览:', content?.substring(0, 100) + '...');
      
      const newTab = {
        fileName: node.info?.fileName || node.name,
        filePath: filePath,
        content: content || '',
        type: 'file'
      };
      
      console.log('➕ 创建新标签页:', newTab);
      
      setOpenTabs(tabs => {
        const newTabs = [...tabs, newTab];
        console.log('🔄 更新后的标签页列表:', newTabs);
        return newTabs;
      });
      
      setActiveTab(filePath);
      console.log('🎯 设置活动标签:', filePath);
      
    } catch (error) {
      console.error('❌ 打开文件失败:', error);
      alert('打开文件失败: ' + error.message);
    } finally {
      console.groupEnd();
    }
  };

  // 目录导航函数
  const navigateToDirectory = (newPath) => {
    console.log('📁 导航到目录:', newPath);
    setCurrentPath(newPath);
    setPathHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(newPath);
      setHistoryIndex(newHistory.length - 1);
      return newHistory;
    });
  };

  // 专门处理文件双击的函数
  const handleFileDoubleClick = (node) => {
    console.log('🖱️ 文件双击处理:', node.name, '类型:', node.type);
    
    if (node.type === "parent") {
      console.log('📁 进入父目录:', node.path);
      navigateToDirectory(node.path);
    } else if (node.type === "dir") {
      console.log('📁 进入目录:', node.path);
      navigateToDirectory(node.path);
    } else if (node.type === "file") {
      console.log('📄 打开文件:', node.path);
      handleFileOpen(node);
    } else {
      console.warn('❌ 未知节点类型:', node.type);
    }
  };

  // 原有的 handleFileSelect 函数（仅处理单击选择）
  const handleFileSelect = (node, eventType, isCtrlPressed = false) => {
    console.log('🖱️ 文件选择事件:', {
      name: node.name,
      type: node.type,
      path: node.path,
      eventType: eventType,
      isCtrlPressed: isCtrlPressed
    });
    
    // 清除选中状态的特殊处理
    if (node.type === 'clear') {
      setSelectedFiles([]);
      return;
    }
    
    if (node.type === 'parent') return;
    
    // 只处理单击逻辑
    if (eventType === 'click') {
      console.log('🖱️ 单击事件 - 只选中:', node.name);
      
      setSelectedFiles(prev => {
        const isSelected = prev.some(selected => selected.path === node.path);
        if (isSelected) {
          // 如果已经选中，再次单击取消选中
          return prev.filter(selected => selected.path !== node.path);
        } else {
          if (isCtrlPressed) {
            // Ctrl+单击：多选
            return [...prev, node];
          } else {
            // 普通单击：单选，清除之前的选择
            return [node];
          }
        }
      });
    }
  };

  const handleDelete = async () => {
    if (selectedFiles.length === 0) {
      alert('请先选择要删除的文件或目录');
      return;
    }

    const filePaths = selectedFiles.map(file => file.path);
    const fileNames = selectedFiles.map(file => file.name).join(', ');
    
    const confirmDelete = window.confirm(`确定要删除以下文件吗？\n${fileNames}`);
    if (!confirmDelete) return;

    const success = await deleteFiles(filePaths);
    if (success) {
      setSelectedFiles([]);
      fetchFileList();
      
      setOpenTabs(tabs => tabs.filter(tab => !filePaths.includes(tab.filePath)));
      if (filePaths.includes(activeTab)) {
        const remain = openTabs.filter(tab => !filePaths.includes(tab.filePath));
        setActiveTab(remain.length > 0 ? remain[remain.length - 1].filePath : null);
      }
    }
  };

  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const success = await uploadFiles(files, currentPath);
    if (success) {
      fetchFileList();
    }
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      uploadFiles(files, currentPath);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleTabClick = (filePath) => {
    setActiveTab(filePath);
  };

  const handleTabClose = (filePath, e) => {
    e.stopPropagation();
    setOpenTabs(tabs => tabs.filter(t => t.filePath !== filePath));
    if (activeTab === filePath) {
      const remain = openTabs.filter(t => t.filePath !== filePath);
      setActiveTab(remain.length > 0 ? remain[remain.length - 1].filePath : null);
    }
  };

  const handleEditorChange = (value, ev) => {
    setOpenTabs(tabs =>
      tabs.map(tab =>
        tab.filePath === activeTab ? { ...tab, content: value } : tab
      )
    );
  };

  const saveFile = async () => {
    const tab = openTabs.find(t => t.filePath === activeTab);
    if (!tab) return;
    await saveFileOperation(tab.filePath, tab.content);
  };

  const handleEditorDidMount = (editor, monaco) => {
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
      () => saveFile()
    );
  };

  const handleThemeChange = (theme) => {
    setEditorTheme(theme);
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const newPath = pathHistory[newIndex];
      setCurrentPath(newPath);
    }
  };

  const handleForward = () => {
    if (historyIndex < pathHistory.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const newPath = pathHistory[newIndex];
      setCurrentPath(newPath);
    }
  };

  const handleOpenWorkflow = () => {
    window.open('http://localhost:1880', '_blank');
  };

  const handleOpenWorkflow2 = () => {
    window.open('/redirect/wordflow', '_blank');
  };

  // 修改：创建一个新的处理函数来传递 currentPath
  const handleAgentSubmitWithPath = () => {
    handleAgentSubmit(currentPath);
  };

  const currentTab = openTabs.find(tab => tab.filePath === activeTab);

  return (
    <div className="app-container" style={{ 
      display: 'flex', 
      height: '100vh', 
      overflow: 'hidden',
      fontFamily: 'Inter, system-ui, sans-serif',
      background: appStyles.bgPrimary,
      color: appStyles.textPrimary
    }}>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        multiple
        onChange={handleFileInputChange}
      />
	  
      <Sidebar
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
        sidebarWidth={sidebarWidth}
        isResizing={isResizing}
        startResizing={startResizing}
        appStyles={appStyles}
        currentPath={currentPath}
        pathHistory={pathHistory}
        historyIndex={historyIndex}
        handleBack={handleBack}
        handleForward={handleForward}
        selectedFiles={selectedFiles}
        handleDelete={handleDelete}
        saveFile={saveFile}
        currentTab={currentTab}
        handleUpload={handleUpload}
        setShowAgentDialog={setShowAgentDialog}
        handleOpenWorkflow={handleOpenWorkflow}
        editorTheme={editorTheme}
        handleThemeChange={handleThemeChange}
        tree={tree}
        handleFileSelect={handleFileSelect}
        openTabs={openTabs}
        handleDrop={handleDrop}
        handleDragOver={handleDragOver}
        fileInputRef={fileInputRef}
        handleFileInputChange={handleFileInputChange}
        fetchFileList={fetchFileList}
        onFileDoubleClick={handleFileDoubleClick} // 新增双击处理函数
      />

      <EditorArea
        appStyles={appStyles}
        openTabs={openTabs}
        activeTab={activeTab}
        currentTab={currentTab}
        handleTabClick={handleTabClick}
        handleTabClose={handleTabClose}
        editorTheme={editorTheme}
        handleEditorDidMount={handleEditorDidMount}
        handleEditorChange={handleEditorChange}
        saveFile={saveFile}
      />

      <AgentDialog
        showAgentDialog={showAgentDialog}
        setShowAgentDialog={setShowAgentDialog}
        agentPrompt={agentPrompt}
        setAgentPrompt={setAgentPrompt}
        isSubmitting={isSubmitting}
        handleAgentSubmit={handleAgentSubmitWithPath}
        handleAgentKeyPress={handleAgentKeyPress}
        appStyles={appStyles}
        currentPath={currentPath}
      />

      {isResizing && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            cursor: 'col-resize'
          }}
        />
      )}

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}

function AppWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

export default AppWithErrorBoundary;