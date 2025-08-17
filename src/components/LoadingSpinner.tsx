
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-screen w-full bg-background">
      <div className="flex flex-col items-center">
        <div className="h-12 w-12 border-4 border-t-finBlue-600 border-r-transparent border-b-finBlue-600 border-l-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-finBlue-700 font-medium">Loading...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
