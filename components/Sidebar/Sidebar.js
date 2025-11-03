// src/components/Sidebar/Sidebar.js
import React from 'react';
import Navigation from './Navigation';
import FileList from './FileList';

const Sidebar = ({
  sidebarCollapsed,
  setSidebarCollapsed,
  sidebarWidth,
  isResizing,
  startResizing,
  appStyles,
  currentPath,
  pathHistory,
  historyIndex,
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
  tree,
  handleFileSelect,
  openTabs,
  handleDrop,
  handleDragOver,
  fileInputRef,
  handleFileInputChange,
  fetchFileList,
  onFileDoubleClick
}) => {
  return (
    <div 
      className="sidebar" 
      style={{ 
        width: sidebarCollapsed ? '60px' : sidebarWidth,
        minWidth: sidebarCollapsed ? '60px' : '200px',
        maxWidth: sidebarCollapsed ? '60px' : '600px',
        background: appStyles.bgSecondary,
        borderRight: `1px solid ${appStyles.borderColor}`,
        display: 'flex',
        flexDirection: 'column',
        transition: isResizing ? 'none' : (sidebarCollapsed ? 'width 0.3s ease' : 'width 0.2s ease'),
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      {/* 拖动条 */}
      {!sidebarCollapsed && (
        <div
          className="resize-handle"
          onMouseDown={startResizing}
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: '8px',
            cursor: 'col-resize',
            backgroundColor: isResizing ? appStyles.primaryColor + '80' : 'transparent',
            zIndex: 10,
            transition: 'background-color 0.2s ease'
          }}
          onMouseEnter={(e) => {
            if (!isResizing) {
              e.currentTarget.style.backgroundColor = appStyles.primaryColor + '40';
            }
          }}
          onMouseLeave={(e) => {
            if (!isResizing) {
              e.currentTarget.style.backgroundColor = 'transparent';
            }
          }}
        />
      )}

      <div className="sidebar-header" style={{
        padding: '16px 20px',
        borderBottom: `1px solid ${appStyles.borderColor}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: '60px'
      }}>
        {!sidebarCollapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '20px' }}>⚡</span>
            <span style={{ fontWeight: 'bold', fontSize: '16px' }}>中创软件铸造辉煌</span>
          </div>
        )}
        <button 
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          style={{
            background: appStyles.bgTertiary,
            border: `1px solid ${appStyles.borderColor}`,
            color: appStyles.textPrimary,
            borderRadius: '6px',
            padding: '6px 10px',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          {sidebarCollapsed ? '→' : '←'}
        </button>
      </div>

      {!sidebarCollapsed && (
        <>
          <Navigation
            appStyles={appStyles}
            currentPath={currentPath}
            historyIndex={historyIndex}
            pathHistory={pathHistory}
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
            fileInputRef={fileInputRef}
            handleFileInputChange={handleFileInputChange}
            fetchFileList={fetchFileList}
          />

          <FileList
            appStyles={appStyles}
            tree={tree}
            handleFileSelect={handleFileSelect}
            openTabs={openTabs}
            selectedFiles={selectedFiles}
            handleDrop={handleDrop}
            handleDragOver={handleDragOver}
            onFileDoubleClick={onFileDoubleClick}
          />
        </>
      )}
    </div>
  );
};

export default Sidebar;