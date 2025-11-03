// src/components/Sidebar/FileList.js
import React from 'react';
import fileUtils from '../../utils/fileUtils';
import { FILE_ICON_MAP } from '../../utils/constants';

const FileList = ({
  appStyles,
  tree,
  handleFileSelect,
  openTabs,
  selectedFiles,
  handleDrop,
  handleDragOver,
  onFileDoubleClick
}) => {
  const handleDoubleClick = (node, e) => {
    console.log('🖱️ 文件双击事件:', node.name, '类型:', node.type);
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    
    // 使用专门的回调函数处理双击逻辑
    if (onFileDoubleClick) {
      onFileDoubleClick(node);
    } else {
      // 回退到原来的逻辑
      console.log('⚠️ 使用回退逻辑处理双击');
      handleFileSelect(node, 'dblclick');
    }
  };

  const handleClick = (node, e) => {
    console.log('🖱️ 文件单击事件:', node.name, '类型:', node.type);
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    
    if (node.type === 'parent') return;
    
    // 处理 Ctrl 键多选
    const isCtrlPressed = e.ctrlKey || e.metaKey;
    
    // 直接调用处理函数，传递简单参数
    handleFileSelect(node, 'click', isCtrlPressed);
  };

  const renderTree = (nodes) => (
    <ul className="file-list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {nodes.map(node => (
        <li
          key={node.path}
          className={`file-item ${node.type} ${openTabs.some(tab => tab.filePath === node.path) ? 'active' : ''}`}
          onClick={(e) => handleClick(node, e)}
          onDoubleClick={(e) => handleDoubleClick(node, e)}
          title={`${node.name} (${node.type === 'dir' ? '目录' : node.type === 'file' ? '文件' : '父目录'})`}
          style={{
            padding: '8px 20px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            borderLeft: `3px solid ${
              selectedFiles.some(selected => selected.path === node.path)
                ? '#10b981' // 选中状态的颜色
                : openTabs.some(tab => tab.filePath === node.path)
                ? appStyles.primaryColor // 打开状态的颜色
                : 'transparent'
            }`,
            background: selectedFiles.some(selected => selected.path === node.path)
              ? 'rgba(16, 185, 129, 0.1)' // 选中状态的背景色
              : openTabs.some(tab => tab.filePath === node.path)
              ? appStyles.primaryColor + '20' // 打开状态的背景色（更浅）
              : 'transparent',
            color: appStyles.textPrimary
          }}
        >
          <div className="file-item-content" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="file-icon" style={{ 
              color: node.type === 'dir' ? '#fbbf24' : 
                     node.type === 'parent' ? '#60a5fa' : 
                     appStyles.textPrimary 
            }}>
              {fileUtils.getFileIcon(node, FILE_ICON_MAP)}
            </span>
            <span className="file-name" style={{ 
              flex: 1, 
              fontSize: '14px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontWeight: node.type === 'dir' ? '600' : 'normal',
              color: selectedFiles.some(selected => selected.path === node.path)
                ? '#10b981' // 选中状态的文字颜色
                : appStyles.textPrimary
            }}>
              {node.name}
              {node.type === 'dir' && (
                <span style={{ 
                  fontSize: '10px', 
                  color: selectedFiles.some(selected => selected.path === node.path)
                    ? '#10b981'
                    : '#fbbf24',
                  marginLeft: '4px'
                }}>[目录]</span>
              )}
            </span>
            {node.type === 'file' && node.info?.fileSize && (
              <span className="file-size" style={{
                fontSize: '11px',
                color: appStyles.textSecondary,
                background: appStyles.bgTertiary,
                padding: '2px 6px',
                borderRadius: '4px'
              }}>
                {(node.info.fileSize / 1024).toFixed(1)}KB
              </span>
            )}
            {/* 打开状态指示器 */}
            {openTabs.some(tab => tab.filePath === node.path) && (
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: appStyles.primaryColor,
                marginLeft: '4px'
              }} title="已打开"></span>
            )}
            {/* 选中状态指示器 */}
            {selectedFiles.some(selected => selected.path === node.path) && (
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#10b981',
                marginLeft: '4px',
                animation: 'pulse 2s infinite'
              }} title="已选中"></span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <div 
      style={{ 
        flex: 1, 
        overflow: 'auto', 
        padding: '8px 0',
        background: appStyles.bgSecondary
      }}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onClick={(e) => {
        // 点击空白处清除选中
        if (e.target === e.currentTarget) {
          handleFileSelect({ type: 'clear' }, 'click');
        }
      }}
    >
      {tree.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          color: appStyles.textSecondary, 
          padding: '40px 20px', 
          fontSize: '14px' 
        }}>
          当前目录为空
          <div style={{ marginTop: '10px', fontSize: '12px' }}>
            拖拽文件到此处上传
          </div>
        </div>
      ) : (
        <div>
          <div style={{ 
            padding: '8px 20px', 
            fontSize: '12px', 
            color: appStyles.textSecondary,
            borderBottom: `1px solid ${appStyles.borderColor}`,
            marginBottom: '8px',
            background: appStyles.bgSecondary
          }}>
            共 {tree.length} 个项目
            {tree.filter(item => item.type === 'dir').length > 0 && (
              <span> • {tree.filter(item => item.type === 'dir').length} 个目录</span>
            )}
            {tree.filter(item => item.type === 'file').length > 0 && (
              <span> • {tree.filter(item => item.type === 'file').length} 个文件</span>
            )}
            {selectedFiles.length > 0 && (
              <span style={{ color: '#10b981' }}> • {selectedFiles.length} 个选中</span>
            )}
          </div>
          {renderTree(tree)}
        </div>
      )}

      <style>
        {`
          @keyframes pulse {
            0% {
              transform: scale(0.95);
              box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
            }
            70% {
              transform: scale(1);
              box-shadow: 0 0 0 4px rgba(16, 185, 129, 0);
            }
            100% {
              transform: scale(0.95);
              box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
            }
          }
        `}
      </style>
    </div>
  );
};

export default FileList;