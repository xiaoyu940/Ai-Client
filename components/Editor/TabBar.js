import React from 'react';

const TabBar = ({ openTabs, activeTab, handleTabClick, handleTabClose, appStyles }) => {
  return (
    <div style={{
      display: 'flex',
      background: appStyles.bgSecondary,
      borderBottom: `1px solid ${appStyles.borderColor}`,
      height: '42px',
      alignItems: 'center',
      padding: '0 8px',
      overflowX: 'auto',
      flexShrink: 0
    }}>
      {openTabs.map(tab => (
        <div
          key={tab.filePath}
          onClick={() => handleTabClick(tab.filePath)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '0 16px',
            height: '32px',
            background: tab.filePath === activeTab ? appStyles.primaryColor : appStyles.bgTertiary,
            borderRadius: '6px',
            marginRight: '4px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            border: tab.filePath === activeTab ? `1px solid ${appStyles.primaryColor}` : `1px solid ${appStyles.borderColor}`,
            minWidth: '120px',
            flexShrink: 0,
            color: tab.filePath === activeTab ? '#ffffff' : appStyles.textPrimary
          }}
        >
          <span style={{ fontSize: '12px' }}>📄</span>
          <span style={{ 
            flex: 1, 
            fontSize: '13px', 
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {tab.fileName}
          </span>
          <span
            onClick={e => handleTabClose(tab.filePath, e)}
            style={{
              color: tab.filePath === activeTab ? '#ffffff' : appStyles.textSecondary,
              fontSize: '16px',
              width: '16px',
              height: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '2px',
              cursor: 'pointer'
            }}
            title="关闭"
          >×</span>
        </div>
      ))}
    </div>
  );
};

export default TabBar;