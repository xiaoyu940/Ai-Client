import React from 'react';

const Navigation = ({
  appStyles,
  currentPath,
  historyIndex,
  pathHistory,
  handleBack,
  handleForward,
  selectedFiles,
  handleDelete,
  saveFile,
  currentTab,
  handleUpload,
  setShowAgentDialog,
  handleOpenWorkflow,
  editorTheme,
  handleThemeChange,
  fileInputRef,
  handleFileInputChange,
  fetchFileList
}) => {
  const handleDeleteWithPrompt = () => {
    if (selectedFiles.length === 0) {
      alert('请先选择要删除的文件');
      return;
    }
    handleDelete();
  };

  return (
    <>
      {/* 导航控制 */}
      <div style={{ 
        padding: '16px 20px', 
        borderBottom: `1px solid ${appStyles.borderColor}`,
        display: 'flex',
        gap: '8px',
        alignItems: 'center'
      }}>
        <button
          onClick={handleBack}
          disabled={historyIndex === 0}
          style={{
            background: historyIndex === 0 ? appStyles.bgTertiary : appStyles.bgTertiary,
            border: `1px solid ${appStyles.borderColor}`,
            color: historyIndex === 0 ? appStyles.textSecondary : appStyles.textPrimary,
            borderRadius: '6px',
            padding: '8px 12px',
            cursor: historyIndex === 0 ? 'not-allowed' : 'pointer',
            fontSize: '12px',
            opacity: historyIndex === 0 ? 0.5 : 1
          }}
        >
          ←
        </button>
        <button
          onClick={handleForward}
          disabled={historyIndex === pathHistory.length - 1}
          style={{
            background: historyIndex === pathHistory.length - 1 ? appStyles.bgTertiary : appStyles.bgTertiary,
            border: `1px solid ${appStyles.borderColor}`,
            color: historyIndex === pathHistory.length - 1 ? appStyles.textSecondary : appStyles.textPrimary,
            borderRadius: '6px',
            padding: '8px 12px',
            cursor: historyIndex === pathHistory.length - 1 ? 'not-allowed' : 'pointer',
            fontSize: '12px',
            opacity: historyIndex === pathHistory.length - 1 ? 0.5 : 1
          }}
        >
          →
        </button>
        <div style={{ 
          flex: 1,
          marginLeft: '8px',
          fontSize: '12px',
          color: appStyles.textSecondary,
          background: appStyles.bgTertiary,
          padding: '6px 10px',
          borderRadius: '4px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {currentPath}
        </div>
      </div>

      {/* 文件操作按钮 */}
      <div style={{ 
        padding: '12px 20px', 
        borderBottom: `1px solid ${appStyles.borderColor}`,
        display: 'flex',
        gap: '8px'
      }}>
        <button
          onClick={handleDeleteWithPrompt}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#dc3545',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '12px',
            fontWeight: '500',
            cursor: 'pointer',
            flex: 1
          }}
          title="删除选中的文件"
        >
          <span>🗑️</span>
          删除
        </button>
        <button
          onClick={saveFile}
          disabled={!currentTab}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: !currentTab ? appStyles.bgTertiary : '#28a745',
            color: !currentTab ? appStyles.textSecondary : '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '12px',
            fontWeight: '500',
            cursor: !currentTab ? 'not-allowed' : 'pointer',
            opacity: !currentTab ? 0.5 : 1,
            flex: 1
          }}
          title={!currentTab ? '请先打开文件' : '保存当前文件'}
        >
          <span>💾</span>
          保存
        </button>
        <button
          onClick={handleUpload}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: appStyles.primaryColor,
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '12px',
            fontWeight: '500',
            cursor: 'pointer',
            flex: 1
          }}
          title="上传文件"
        >
          <span>📤</span>
          上传
        </button>
      </div>

      {/* AI助手和工作流按钮 */}
      <div style={{ 
        padding: '12px 20px', 
        borderBottom: `1px solid ${appStyles.borderColor}`,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <button
          onClick={() => setShowAgentDialog(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#8b5cf6',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '12px',
            fontWeight: '500',
            cursor: 'pointer',
            flex: 1
          }}
          title="与AI代理对话"
        >
          <span>🤖</span>
          AI助手
        </button>
        <button
          onClick={handleOpenWorkflow}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#06b6d4',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '12px',
            fontWeight: '500',
            cursor: 'pointer',
            flex: 1
          }}
          title="打开中创工作流"
        >
          <span>🔗</span>
          打开中创工作流
        </button>
      </div>

      {/* 主题选择器和刷新按钮 */}
      <div style={{ 
        padding: '16px 20px', 
        borderBottom: `1px solid ${appStyles.borderColor}`,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          gap: '10px'
        }}>
          <div style={{ fontSize: '12px', color: appStyles.textSecondary, fontWeight: '500' }}>
            主题
          </div>
          <button
            onClick={fetchFileList}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: appStyles.bgTertiary,
              color: appStyles.textPrimary,
              border: `1px solid ${appStyles.borderColor}`,
              borderRadius: '6px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            title="刷新文件列表"
            onMouseEnter={(e) => {
              e.target.style.background = appStyles.primaryColor;
              e.target.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = appStyles.bgTertiary;
              e.target.style.color = appStyles.textPrimary;
            }}
          >
            <span>🔄</span>
            刷新
          </button>
        </div>
        <select 
          value={editorTheme}
          onChange={(e) => handleThemeChange(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            borderRadius: '6px',
            border: `1px solid ${appStyles.borderColor}`,
            background: appStyles.bgTertiary,
            color: appStyles.textPrimary,
            fontSize: '14px'
          }}
        >
          <option value="vs">浅色</option>
          <option value="vs-dark">深色</option>
          <option value="hc-light">高对比度浅色</option>
          <option value="hc-black">高对比度黑色</option>
        </select>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        multiple
        onChange={handleFileInputChange}
      />
    </>
  );
};

export default Navigation;