
import React, { useState, useEffect } from 'react';
import { FilmReelIcon } from './Icons';

const loadingMessages = [
  "Extracting key frames from video...",
  "Generating visual embeddings...",
  "Searching cinematic database...",
  "Analyzing scene composition...",
  "Finalizing top matches...",
];

const Loader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-6">
      <FilmReelIcon className="w-20 h-20 text-indigo-400 animate-spin" style={{ animationDuration: '3s' }}/>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-100 mb-2">Analyzing Clip...</h2>
        <p className="text-gray-400 transition-opacity duration-500">
          {loadingMessages[messageIndex]}
        </p>
      </div>
    </div>
  );
};

export default Loader;
