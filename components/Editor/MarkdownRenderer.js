// src/components/Editor/MarkdownRenderer.js
import React from 'react';
import { marked } from 'marked';

const MarkdownRenderer = ({ content, appStyles, fileName, fileType }) => {
  // 配置 marked 选项
  marked.setOptions({
    highlight: function(code, lang) {
      // 这里可以添加代码高亮逻辑
      return code;
    },
    breaks: true,
    gfm: true
  });

  return (
    <div style={{
      height: '100%',
      overflow: 'auto',
      padding: '20px',
      background: appStyles.bgPrimary,
      color: appStyles.textPrimary,
      lineHeight: '1.6',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    }}>
      {/* 文件信息头部（仅对普通文件显示） */}
      {fileType !== 'conversation' && (
        <div style={{
          marginBottom: '20px',
          paddingBottom: '10px',
          borderBottom: `1px solid ${appStyles.borderColor}`,
          color: appStyles.textSecondary,
          fontSize: '14px'
        }}>
          📄 <strong>{fileName}</strong> - Markdown 预览模式
        </div>
      )}
      
      <div 
        className="markdown-rendered"
        dangerouslySetInnerHTML={{ 
          __html: marked.parse(content || (fileType === 'conversation' ? '# AI助手对话记录\n\n' : '# 文档预览\n\n')) 
        }}
        style={{
          maxWidth: fileType === 'conversation' ? '100%' : '800px',
          margin: '0 auto'
        }}
      />
      
      <style>
        {`
          .markdown-rendered h1,
          .markdown-rendered h2,
          .markdown-rendered h3,
          .markdown-rendered h4,
          .markdown-rendered h5,
          .markdown-rendered h6 {
            margin-top: 1.5em;
            margin-bottom: 0.5em;
            font-weight: 600;
            line-height: 1.25;
            color: ${appStyles.textPrimary};
          }

          .markdown-rendered h1 {
            font-size: 2em;
            border-bottom: 1px solid ${appStyles.borderColor};
            padding-bottom: 0.3em;
          }

          .markdown-rendered h2 {
            font-size: 1.5em;
            border-bottom: 1px solid ${appStyles.borderColor};
            padding-bottom: 0.3em;
          }

          .markdown-rendered h3 {
            font-size: 1.25em;
          }

          .markdown-rendered p {
            margin-bottom: 1em;
          }

          .markdown-rendered blockquote {
            margin: 1em 0;
            padding: 0 1em;
            border-left: 4px solid ${appStyles.primaryColor};
            background: ${appStyles.bgSecondary};
            color: ${appStyles.textSecondary};
          }

          .markdown-rendered code {
            background: ${appStyles.bgTertiary};
            padding: 2px 6px;
            border-radius: 3px;
            font-family: 'JetBrains Mono', 'Fira Code', monospace;
            font-size: 0.9em;
          }

          .markdown-rendered pre {
            background: ${appStyles.bgSecondary};
            border: 1px solid ${appStyles.borderColor};
            border-radius: 6px;
            padding: 1em;
            overflow: auto;
            margin: 1em 0;
          }

          .markdown-rendered pre code {
            background: none;
            padding: 0;
          }

          .markdown-rendered table {
            border-collapse: collapse;
            width: 100%;
            margin: 1em 0;
          }

          .markdown-rendered table th,
          .markdown-rendered table td {
            border: 1px solid ${appStyles.borderColor};
            padding: 8px 12px;
            text-align: left;
          }

          .markdown-rendered table th {
            background: ${appStyles.bgSecondary};
            font-weight: 600;
          }

          .markdown-rendered ul,
          .markdown-rendered ol {
            margin: 1em 0;
            padding-left: 2em;
          }

          .markdown-rendered li {
            margin: 0.5em 0;
          }

          .markdown-rendered a {
            color: ${appStyles.primaryColor};
            text-decoration: none;
          }

          .markdown-rendered a:hover {
            text-decoration: underline;
          }

          .markdown-rendered img {
            max-width: 100%;
            height: auto;
            border-radius: 6px;
          }
        `}
      </style>
    </div>
  );
};

export default MarkdownRenderer;