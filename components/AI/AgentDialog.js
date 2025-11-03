// src/components/AI/AgentDialog.js
import React, { useState, useRef, useCallback, useEffect } from 'react';

const AgentDialog = ({
  showAgentDialog,
  setShowAgentDialog,
  agentPrompt,
  setAgentPrompt,
  isSubmitting,
  handleAgentSubmit,
  handleAgentKeyPress,
  appStyles,
  currentPath
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dialogRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // 计算初始位置 - 在右侧编辑栏下方正中
  const calculateInitialPosition = useCallback(() => {
    if (!dialogRef.current) return { x: 0, y: 0 };

    const dialogWidth = dialogRef.current.offsetWidth;
    const dialogHeight = dialogRef.current.offsetHeight;
    
    // 假设侧边栏宽度为 320px（根据实际情况调整）
    const sidebarWidth = 320;
    const editorAreaLeft = sidebarWidth;
    const editorAreaWidth = window.innerWidth - sidebarWidth;
    
    // 计算在编辑区域下方的居中位置
    const x = editorAreaLeft + (editorAreaWidth - dialogWidth) / 2;
    
    // 位置在窗口底部，留出一些边距
    const y = window.innerHeight - dialogHeight - 20;
    
    return {
      x: Math.max(0, x),
      y: Math.max(0, y)
    };
  }, []);

  // 初始化位置
  useEffect(() => {
    if (showAgentDialog && !isInitialized) {
      // 短暂延迟确保 DOM 已渲染
      setTimeout(() => {
        const initialPosition = calculateInitialPosition();
        setPosition(initialPosition);
        setIsInitialized(true);
      }, 100);
    }
  }, [showAgentDialog, isInitialized, calculateInitialPosition]);

  // 窗口大小变化时重新计算位置
  useEffect(() => {
    const handleResize = () => {
      if (showAgentDialog && isInitialized) {
        const newPosition = calculateInitialPosition();
        setPosition(newPosition);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [showAgentDialog, isInitialized, calculateInitialPosition]);

  // 开始拖拽
  const handleMouseDown = useCallback((e) => {
    if (e.target.closest('textarea') || e.target.closest('button')) {
      return; // 如果是文本区域或按钮，不触发拖拽
    }
    
    setIsDragging(true);
    const rect = dialogRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    
    e.preventDefault();
  }, []);

  // 拖拽移动
  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    // 限制在窗口范围内
    const maxX = window.innerWidth - (dialogRef.current?.offsetWidth || 0);
    const maxY = window.innerHeight - (dialogRef.current?.offsetHeight || 0);
    
    setPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY))
    });
  }, [isDragging, dragOffset]);

  // 结束拖拽
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // 添加全局鼠标事件监听
  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'grabbing';
      document.body.style.userSelect = 'none';
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  if (!showAgentDialog) return null;

  return (
    <div 
      ref={dialogRef}
      style={{
        position: 'fixed',
        top: `${position.y}px`,
        left: `${position.x}px`,
        width: '80%',
        maxWidth: '800px',
        minWidth: '500px',
        background: appStyles.bgSecondary,
        border: `1px solid ${appStyles.borderColor}`,
        borderRadius: '12px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
        zIndex: 1000,
        overflow: 'hidden',
        cursor: isDragging ? 'grabbing' : 'grab',
        transition: isDragging ? 'none' : 'all 0.3s ease'
      }}
      onMouseDown={handleMouseDown}
    >
      {/* 拖拽头部 */}
      <div 
        style={{
          padding: '16px',
          borderBottom: `1px solid ${appStyles.borderColor}`,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: isDragging ? appStyles.bgTertiary : appStyles.bgSecondary,
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: 'none'
        }}
        onMouseDown={handleMouseDown}
      >
        <span style={{ fontSize: '16px', color: appStyles.primaryColor }}>🤖</span>
        <span style={{ fontWeight: 'bold', color: appStyles.textPrimary }}>AI助手</span>
        <span style={{ 
          fontSize: '12px', 
          color: appStyles.textSecondary,
          background: appStyles.bgTertiary,
          padding: '2px 8px',
          borderRadius: '4px'
        }}>
          深度思考
        </span>
        
        {/* 拖拽提示 */}
        <span style={{ 
          fontSize: '11px', 
          color: appStyles.textSecondary,
          marginLeft: 'auto',
          marginRight: '10px',
          opacity: 0.7
        }}>
          🖱️ 拖拽移动
        </span>
        
        {/* 当前目录 */}
        {currentPath && (
          <span style={{ 
            fontSize: '12px', 
            color: appStyles.textSecondary,
            background: appStyles.primaryColor + '20',
            padding: '4px 8px',
            borderRadius: '4px',
            marginRight: '10px',
            maxWidth: '200px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }} title={currentPath}>
            目录: {currentPath.split('/').pop() || currentPath}
          </span>
        )}
        
        <button
          onClick={() => {
            setShowAgentDialog(false);
            setIsInitialized(false); // 重置初始化状态
          }}
          style={{
            background: 'none',
            border: 'none',
            color: appStyles.textSecondary,
            cursor: 'pointer',
            fontSize: '18px',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '4px',
            transition: 'background-color 0.2s ease',
            flexShrink: 0
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = appStyles.bgTertiary;
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
          }}
          title="关闭"
        >
          ×
        </button>
      </div>
      
      {/* 内容区域 */}
      <div style={{ padding: '16px' }}>
        <div style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'flex-end'
        }}>
          <div style={{ flex: 1 }}>
            <textarea
              value={agentPrompt}
              onChange={(e) => setAgentPrompt(e.target.value)}
              onKeyPress={handleAgentKeyPress}
              placeholder="请输入您的指令..."
              disabled={isSubmitting}
              style={{
                width: '100%',
                minHeight: '80px',
                maxHeight: '160px',
                padding: '12px',
                border: `1px solid ${appStyles.borderColor}`,
                borderRadius: '8px',
                background: appStyles.bgTertiary,
                color: appStyles.textPrimary,
                fontSize: '14px',
                resize: 'vertical',
                fontFamily: 'inherit',
                opacity: isSubmitting ? 0.6 : 1,
                cursor: 'text'
              }}
            />
          </div>
          <button
            onClick={() => handleAgentSubmit(currentPath)}
            disabled={!agentPrompt.trim() || isSubmitting}
            style={{
              background: !agentPrompt.trim() || isSubmitting ? appStyles.bgTertiary : '#8b5cf6',
              color: !agentPrompt.trim() || isSubmitting ? appStyles.textSecondary : '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 20px',
              cursor: !agentPrompt.trim() || isSubmitting ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              minWidth: '80px',
              opacity: !agentPrompt.trim() || isSubmitting ? 0.5 : 1,
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              if (agentPrompt.trim() && !isSubmitting) {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 8px rgba(139, 92, 246, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              if (agentPrompt.trim() && !isSubmitting) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }
            }}
          >
            {isSubmitting ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  width: '12px',
                  height: '12px',
                  border: `2px solid #ffffff40`,
                  borderTop: `2px solid #ffffff`,
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}></div>
                发送中...
              </div>
            ) : (
              '发送'
            )}
          </button>
        </div>
        <div style={{
          marginTop: '8px',
          fontSize: '12px',
          color: appStyles.textSecondary,
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}>
          {isSubmitting && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: appStyles.primaryColor
            }}>
              <div style={{
                width: '12px',
                height: '12px',
                border: `2px solid ${appStyles.primaryColor}40`,
                borderTop: `2px solid ${appStyles.primaryColor}`,
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
              大模型正在思考中...
            </div>
          )}
          {!isSubmitting && '按 Enter 发送，Shift + Enter 换行'}
        </div>
      </div>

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
};

export default AgentDialog;