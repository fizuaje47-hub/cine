
import React, { useState, useCallback } from 'react';
import type { AppState, MovieMatch } from './types';
import { identifyMovieFromFrames } from './services/geminiService';
import { extractFramesFromVideo } from './utils/videoProcessor';
import VideoUpload from './components/VideoUpload';
import Loader from './components/Loader';
import ResultDisplay from './components/ResultDisplay';
import { FilmIcon } from './components/Icons';

export default function App(): React.ReactElement {
  const [appState, setAppState] = useState<AppState>('idle');
  const [results, setResults] = useState<MovieMatch[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVideoSelect = useCallback(async (videoFile: File) => {
    if (!videoFile) return;

    setAppState('processing');
    setError(null);
    setResults(null);

    try {
      // Step 1: Extract frames from the video
      const frames = await extractFramesFromVideo(videoFile, 8); // Extract 8 frames
      if (frames.length === 0) {
        throw new Error('Could not extract frames from the video. The file might be corrupted or in an unsupported format.');
      }

      // Step 2: Send frames to Gemini for identification
      const movieMatches = await identifyMovieFromFrames(frames);
      setResults(movieMatches);
      setAppState('success');

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Analysis failed: ${errorMessage}`);
      setAppState('error');
    }
  }, []);

  const handleReset = useCallback(() => {
    setAppState('idle');
    setResults(null);
    setError(null);
  }, []);

  const renderContent = () => {
    switch (appState) {
      case 'processing':
        return <Loader />;
      case 'success':
        return <ResultDisplay results={results} onReset={handleReset} />;
      case 'error':
        return (
          <div className="text-center text-red-400">
            <p className="mb-4">{error}</p>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75"
            >
              Try Again
            </button>
          </div>
        );
      case 'idle':
      default:
        return <VideoUpload onVideoSelect={handleVideoSelect} setStatus={setAppState} setError={setError} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <FilmIcon className="w-10 h-10 text-indigo-400" />
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-500 text-transparent bg-clip-text">
              Cinematch AI
            </h1>
          </div>
          <p className="text-gray-400 text-lg">Identify movies and TV shows from video clips.</p>
        </header>

        <main className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-gray-700">
          {renderContent()}
        </main>
        
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>Powered by Gemini. For demonstration purposes only.</p>
        </footer>
      </div>
    </div>
  );
}
