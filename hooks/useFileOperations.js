// src/hooks/useFileOperations.js
import { useState, useCallback } from 'react';
import fileUtils from '../utils/fileUtils';

export const useFileOperations = (currentPath) => {
  const [tree, setTree] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const fetchFileList = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8082/api/file/list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          directoryPath: currentPath,
          includeSubdirectories: false
        })
      });
      const list = await response.json();
      const currentDirFiles = fileUtils.buildCurrentDirectoryList(list, currentPath);
      setTree(currentDirFiles);
      setSelectedFiles([]);
    } catch {
      setTree([]);
      setSelectedFiles([]);
    }
  }, [currentPath]);

  const readFileContent = async (filePath) => {
    try {
      console.log('📖 读取文件内容:', filePath);
      const response = await fetch('http://localhost:8082/api/file/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: filePath })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('📄 文件读取响应:', result);
      
      if (result.success) {
        return result.fileContent ?? result.content ?? '';
      } else {
        console.error('文件读取失败:', result.message);
        return "读取失败：" + (result.message || '未知错误');
      }
    } catch (error) {
      console.error('文件读取出错:', error);
      return "读取出错：" + error.message;
    }
  };

  const saveFile = async (filePath, content) => {
    try {
      const response = await fetch('http://localhost:8082/api/file/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: filePath,
          fileContent: content
        })
      });
      
      if (response.ok) {
        alert('保存成功!');
        return true;
      } else {
        alert('保存失败!');
        return false;
      }
    } catch (error) {
      alert('保存出错: ' + error.message);
      return false;
    }
  };

  const uploadFiles = async (files, currentPath) => {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    try {
      const response = await fetch('http://localhost:8082/api/file/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.errors && result.errors.length > 0) {
        alert(`上传完成！成功: ${result.successCount} 个，失败: ${result.errorCount} 个\n失败文件: ${result.errors.join('\n')}`);
      } else {
        alert(`上传成功！共上传 ${result.successCount} 个文件`);
      }
      return true;
      
    } catch (error) {
      console.error('上传错误详情:', error);
      
      if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        alert('网络连接失败，请检查：\n1. 后端服务是否运行\n2. 端口8082是否被占用\n3. 文件大小是否超过限制');
      } else if (error.message.includes('ERR_CONNECTION_RESET')) {
        alert('连接被重置，可能是文件太大或服务器配置问题');
      } else {
        alert('上传出错: ' + error.message);
      }
      return false;
    }
  };

  const deleteFiles = async (filePaths) => {
    try {
      const response = await fetch('http://localhost:8082/api/file/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePaths: filePaths,
          recursive: true
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        alert('删除成功！');
        return true;
      } else {
        alert(`删除失败: ${JSON.stringify(result)}`);
        return false;
      }
    } catch (error) {
      alert('删除出错: ' + error.message);
      return false;
    }
  };

  return {
    tree,
    selectedFiles,
    setSelectedFiles,
    fetchFileList,
    readFileContent,
    saveFile,
    uploadFiles,
    deleteFiles
  };
};