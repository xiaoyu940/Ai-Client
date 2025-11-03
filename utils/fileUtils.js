// src/utils/fileUtils.js
import { FILE_ICON_MAP, LANGUAGE_MAP } from './constants';

/**
 * 构建当前目录的文件树结构
 */
export const buildCurrentDirectoryList = (fileList, currentPath) => {
  console.log('📁 构建目录列表:', { 
    fileList, 
    currentPath,
    itemCount: fileList ? fileList.length : 0
  });
  
  const tree = [];
  
  // 检查 fileList 是否有效
  if (!fileList || !Array.isArray(fileList)) {
    console.error('❌ fileList 无效:', fileList);
    return tree;
  }
  
  // 添加父目录项（如果不是根目录）
  if (currentPath && currentPath !== '/') {
    const pathParts = currentPath.split('/').filter(part => part.trim() !== '');
    const parentPath = pathParts.length > 1 
      ? pathParts.slice(0, -1).join('/') 
      : '/';
    
    console.log('⬆️ 添加父目录:', { currentPath, parentPath });
    
    tree.push({
      name: '..',
      path: parentPath,
      type: 'parent',
      info: {
        fileName: '..',
        filePath: parentPath,
        fileSize: 0,
        lastModified: '',
        directory: true
      }
    });
  }
  
  // 处理文件和目录
  fileList.forEach(item => {
    if (!item || !item.fileName) {
      console.warn('⚠️ 跳过无效项目:', item);
      return;
    }
    
    // 确定项目类型
    let type;
    if (item.directory === true) {
      type = 'dir';
    } else if (item.directory === false) {
      type = 'file';
    } else {
      // 兼容性处理：如果没有 directory 字段，根据 fileSize 或其他特征判断
      type = item.fileSize === 0 && !item.fileName.includes('.') ? 'dir' : 'file';
    }
    
    const node = {
      name: item.fileName,
      path: item.filePath || item.fileName,
      type: type,
      info: {
        ...item,
        fileName: item.fileName,
        filePath: item.filePath || item.fileName,
        fileSize: item.fileSize || 0,
        lastModified: item.lastModified || '',
        directory: type === 'dir'
      }
    };
    
    console.log(`📄 处理项目: ${node.name}, 类型: ${node.type}, 路径: ${node.path}`);
    tree.push(node);
  });
  
  // 排序：目录在前，文件在后，按名称排序
  tree.sort((a, b) => {
    // 父目录始终在最前面
    if (a.type === 'parent') return -1;
    if (b.type === 'parent') return 1;
    
    // 目录优先
    if (a.type === 'dir' && b.type !== 'dir') return -1;
    if (a.type !== 'dir' && b.type === 'dir') return 1;
    
    // 按名称排序
    return a.name.localeCompare(b.name, 'zh-CN');
  });
  
  console.log('🌳 最终树结构:', tree.map(item => ({
    name: item.name,
    type: item.type,
    path: item.path
  })));
  return tree;
};

/**
 * 获取文件图标
 */
export const getFileIcon = (node, iconMap = FILE_ICON_MAP) => {
  if (node.type === 'dir') {
    return '📁';
  }
  
  if (node.type === 'parent') {
    return '⬆️';
  }
  
  const fileName = node.name || node.info?.fileName || '';
  const extension = fileName.split('.').pop().toLowerCase();
  
  // 特殊文件类型处理
  if (fileName === 'README.md' || fileName === 'readme.md') {
    return '📖';
  }
  
  if (fileName === 'package.json' || fileName === 'pom.xml') {
    return '📦';
  }
  
  // 根据扩展名返回图标
  return iconMap[extension] || '📄';
};

/**
 * 获取文件的语言类型（用于代码高亮）
 */
export const getFileLanguage = (fileName) => {
  if (!fileName) return 'plaintext';
  
  const extension = fileName.split('.').pop().toLowerCase();
  return LANGUAGE_MAP[extension] || 'plaintext';
};

/**
 * 格式化文件大小
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * 格式化日期时间
 */
export const formatDate = (dateString) => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  } catch (error) {
    console.error('日期格式化错误:', error);
    return dateString;
  }
};

/**
 * 检查是否为图片文件
 */
export const isImageFile = (fileName) => {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'];
  const extension = fileName.split('.').pop().toLowerCase();
  return imageExtensions.includes(extension);
};

/**
 * 检查是否为文本文件
 */
export const isTextFile = (fileName) => {
  const textExtensions = [
    'txt', 'md', 'json', 'xml', 'yml', 'yaml', 'ini', 'cfg', 'conf',
    'js', 'jsx', 'ts', 'tsx', 'java', 'py', 'cpp', 'c', 'h', 'cs',
    'php', 'rb', 'go', 'rs', 'swift', 'kt', 'scala',
    'html', 'htm', 'css', 'scss', 'less', 'sass',
    'sql', 'sh', 'bash', 'ps1', 'bat',
    'log', 'csv', 'tsv'
  ];
  const extension = fileName.split('.').pop().toLowerCase();
  return textExtensions.includes(extension);
};

/**
 * 获取文件类型描述
 */
export const getFileTypeDescription = (node) => {
  switch (node.type) {
    case 'dir':
      return '目录';
    case 'parent':
      return '上级目录';
    case 'file':
      const extension = (node.name || '').split('.').pop().toLowerCase();
      const typeMap = {
        'js': 'JavaScript 文件',
        'jsx': 'React JSX 文件',
        'ts': 'TypeScript 文件',
        'tsx': 'React TSX 文件',
        'java': 'Java 文件',
        'py': 'Python 文件',
        'html': 'HTML 文件',
        'css': 'CSS 文件',
        'md': 'Markdown 文档',
        'json': 'JSON 文件',
        'xml': 'XML 文件',
        'sql': 'SQL 脚本',
        'txt': '文本文件',
        'pdf': 'PDF 文档',
        'jpg': 'JPEG 图片',
        'png': 'PNG 图片',
        'gif': 'GIF 图片'
      };
      return typeMap[extension] || '文件';
    default:
      return '未知类型';
  }
};

export default {
  buildCurrentDirectoryList,
  getFileIcon,
  getFileLanguage,
  formatFileSize,
  formatDate,
  isImageFile,
  isTextFile,
  getFileTypeDescription
};