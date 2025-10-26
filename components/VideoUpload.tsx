
import React, { useState, useCallback, useRef } from 'react';
import type { AppState } from '../types';
import { UploadIcon } from './Icons';

interface VideoUploadProps {
  onVideoSelect: (file: File) => void;
  setStatus: (status: AppState) => void;
  setError: (error: string | null) => void;
}

const VideoUpload: React.FC<VideoUploadProps> = ({ onVideoSelect, setStatus, setError }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File | undefined | null) => {
    if (file) {
      if (file.type.startsWith('video/')) {
        onVideoSelect(file);
      } else {
        setError('Invalid file type. Please upload a video file.');
        setStatus('error');
      }
    }
  }, [onVideoSelect, setStatus, setError]);
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  return (
    <div
      className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${isDragging ? 'border-indigo-500 bg-gray-700/50 scale-105' : 'border-gray-600 hover:border-indigo-500'}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <div className="flex flex-col items-center justify-center space-y-4 text-gray-400">
        <UploadIcon className="w-12 h-12" />
        <p className="text-lg font-semibold text-gray-200">Drag & drop your video clip here</p>
        <p>or</p>
        <button type="button" className="px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75">
          Browse Files
        </button>
        <p className="text-xs text-gray-500 mt-2">MP4, WebM, MOV (5-15 seconds recommended)</p>
      </div>
    </div>
  );
};

export default VideoUpload;
