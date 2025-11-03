// src/components/Editor/EditorArea.js
import React from 'react';
import MonacoEditor from '@monaco-editor/react';
import MarkdownRenderer from './MarkdownRenderer';
import TabBar from './TabBar';
import fileUtils from '../../utils/fileUtils';

const EditorArea = ({
  appStyles,
  openTabs,
  activeTab,
  currentTab,
  handleTabClick,
  handleTabClose,
  editorTheme,
  handleEditorDidMount,
  handleEditorChange,
  saveFile
}) => {
  // 安全地获取当前标签页
  const safeCurrentTab = currentTab || openTabs.find(tab => tab.filePath === activeTab);
  
  console.log('🎨 EditorArea 渲染信息:', {
    activeTab,
    currentTab: safeCurrentTab,
    openTabsCount: openTabs.length,
    hasContent: safeCurrentTab?.content != null,
    fileType: safeCurrentTab?.type,
    fileName: safeCurrentTab?.fileName,
    isMarkdownFile: safeCurrentTab?.fileName?.endsWith?.('.md') || safeCurrentTab?.fileName?.endsWith?.('.markdown')
  });

  // 判断是否应该使用 Markdown 渲染器
  const shouldUseMarkdownRenderer = () => {
    if (!safeCurrentTab) return false;
    
    // 如果是对话类型，使用 Markdown 渲染器
    if (safeCurrentTab.type === 'conversation') {
      return true;
    }
    
    // 如果是 Markdown 文件，使用 Markdown 渲染器
    if (safeCurrentTab.fileName && 
        (safeCurrentTab.fileName.endsWith('.md') || 
         safeCurrentTab.fileName.endsWith('.markdown'))) {
      return true;
    }
    
    return false;
  };

  const isMarkdownContent = shouldUseMarkdownRenderer();

  return (
    <div style={{ 
      flex: 1, 
      display: 'flex', 
      flexDirection: 'column',
      background: appStyles.bgPrimary,
      minWidth: 0
    }}>
      <TabBar
        openTabs={openTabs}
        activeTab={activeTab}
        handleTabClick={handleTabClick}
        handleTabClose={handleTabClose}
        appStyles={appStyles}
      />
      
      <div style={{ 
        flex: 1, 
        minHeight: 0,
        background: appStyles.bgPrimary,
        position: 'relative'
      }}>
        {safeCurrentTab ? (
          isMarkdownContent ? (
            <MarkdownRenderer
              content={safeCurrentTab.content || ''}
              appStyles={appStyles}
              fileName={safeCurrentTab.fileName}
              fileType={safeCurrentTab.type}
            />
          ) : (
            <MonacoEditor
              key={safeCurrentTab.filePath}
              height="100%"
              theme={editorTheme}
              language={fileUtils.getFileLanguage(safeCurrentTab.fileName)}
              value={safeCurrentTab.content || ''}
              onMount={handleEditorDidMount}
              onChange={handleEditorChange}
              loading={<div style={{ color: appStyles.textPrimary, padding: '20px' }}>加载编辑器中...</div>}
              options={{ 
                fontSize: 14,
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                lineNumbers: 'on',
                automaticLayout: true
              }}
            />
          )
        ) : (
          <WelcomeScreen appStyles={appStyles} saveFile={saveFile} />
        )}
      </div>

      <StatusBar 
        currentTab={safeCurrentTab} 
        appStyles={appStyles} 
        isMarkdown={isMarkdownContent}
      />
    </div>
  );
};

const WelcomeScreen = ({ appStyles, saveFile }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    background: appStyles.bgPrimary,
    color: appStyles.textSecondary
  }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>👋</div>
      <h2 style={{ color: appStyles.textPrimary, marginBottom: '8px' }}>欢迎使用中创智能体</h2>
      <p style={{ marginBottom: '20px' }}>双击左侧文件开始编辑</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <kbd style={{ 
            background: appStyles.bgTertiary, 
            border: `1px solid ${appStyles.borderColor}`,
            borderRadius: '4px',
            padding: '2px 6px',
            fontSize: '12px',
            color: appStyles.textPrimary
          }}>Ctrl</kbd>
          <span>+</span>
          <kbd style={{ 
            background: appStyles.bgTertiary, 
            border: `1px solid ${appStyles.borderColor}`,
            borderRadius: '4px',
            padding: '2px 6px',
            fontSize: '12px',
            color: appStyles.textPrimary
          }}>S</kbd>
          <span>保存文件</span>
        </div>
      </div>
    </div>
  </div>
);

const StatusBar = ({ currentTab, appStyles, isMarkdown = false }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    background: appStyles.bgSecondary,
    borderTop: `1px solid ${appStyles.borderColor}`,
    height: '36px',
    flexShrink: 0,
    position: 'relative'
  }}>
    <div style={{ fontSize: '12px', color: appStyles.textSecondary }}>
      {currentTab && (
        <span>
          {currentTab.fileName} • {currentTab.content?.length || 0} 字符
          {isMarkdown && (
            <span style={{ 
              marginLeft: '8px',
              background: appStyles.primaryColor + '20',
              color: appStyles.primaryColor,
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '11px'
            }}>
              📝 Markdown
            </span>
          )}
        </span>
      )}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <span style={{ 
        fontSize: '11px', 
        color: appStyles.textSecondary, 
        background: appStyles.bgTertiary,
        padding: '2px 6px',
        borderRadius: '4px'
      }}>
        Ctrl+S
      </span>
    </div>
  </div>
);

export default EditorArea;