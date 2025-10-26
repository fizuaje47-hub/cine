
import React from 'react';
import type { MovieMatch } from '../types';

interface ResultCardProps {
  match: MovieMatch;
  index: number;
}

const ResultCard: React.FC<ResultCardProps> = ({ match, index }) => {
  const confidencePercentage = Math.round(match.confidence * 100);

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col sm:flex-row transition-transform duration-300 hover:scale-105 hover:shadow-indigo-500/20">
      <div className="sm:w-1/3 flex-shrink-0">
        <img 
          src={`https://picsum.photos/seed/${match.title.replace(/\s/g, '')}/400/600`} 
          alt={`Poster for ${match.title}`} 
          className="w-full h-48 sm:h-full object-cover" 
        />
      </div>
      <div className="p-5 flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-bold text-white">{index + 1}. {match.title} <span className="text-gray-400 font-normal">({match.year})</span></h3>
          <p className="text-gray-300 mt-2 text-sm">{match.synopsis}</p>
        </div>
        <div className="mt-4">
          <p className="text-sm text-gray-400 mb-1">Confidence: {confidencePercentage}%</p>
          <div className="w-full bg-gray-600 rounded-full h-2.5">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2.5 rounded-full" 
              style={{ width: `${confidencePercentage}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ResultDisplayProps {
  results: MovieMatch[] | null;
  onReset: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ results, onReset }) => {
  if (!results || results.length === 0) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-100 mb-4">No Matches Found</h2>
        <p className="text-gray-400 mb-6">We couldn't identify a movie from the provided clip. Please try a different one.</p>
        <button
          onClick={onReset}
          className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75"
        >
          Analyze Another Clip
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <h2 className="text-3xl font-bold text-center mb-6">Top Matches</h2>
      <div className="w-full space-y-6">
        {results.map((match, index) => (
          <ResultCard key={`${match.title}-${index}`} match={match} index={index} />
        ))}
      </div>
      <button
        onClick={onReset}
        className="mt-8 px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75"
      >
        Analyze Another Clip
      </button>
    </div>
  );
};

export default ResultDisplay;
