import React, { useState } from 'react';
import { Upload, Image as ImageIcon, Camera as CameraIcon, Brain, Loader2, ChevronLeft, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { CameraCapture } from './components/CameraCapture';
import { solveMathProblem } from './services/gemini';
import { cn } from './lib/utils';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [solution, setSolution] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("Analyzing problem...");

  const loadingMessages = [
    "Analyzing problem...",
    "Identifying mathematical concepts...",
    "Calculating step-by-step solution...",
    "Double-checking the logic...",
    "Formatting the explanation..."
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImage(base64);
        processImage(base64, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = (base64: string) => {
    setImage(base64);
    setIsCameraOpen(false);
    processImage(base64, 'image/jpeg');
  };

  const processImage = async (base64: string, mimeType: string) => {
    setIsLoading(true);
    setError(null);
    setSolution(null);
    
    let messageIndex = 0;
    const interval = setInterval(() => {
      messageIndex = (messageIndex + 1) % loadingMessages.length;
      setLoadingMessage(loadingMessages[messageIndex]);
    }, 2000);

    try {
      const result = await solveMathProblem(base64, mimeType);
      setSolution(result || "No solution found.");
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      clearInterval(interval);
      setIsLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setSolution(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center text-white">
              <Brain size={20} />
            </div>
            <h1 className="font-bold text-lg tracking-tight">MathSolver AI</h1>
          </div>
          {solution && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-zinc-500 hover:text-zinc-900 flex items-center gap-1 transition-colors"
            >
              <ChevronLeft size={16} />
              New Problem
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8">
        <AnimatePresence mode="wait">
          {!image && !isLoading && (
            <motion.div
              key="upload-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="h-full flex flex-col items-center justify-center py-12"
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 mb-4 tracking-tight">
                  Solve math in a snap.
                </h2>
                <p className="text-zinc-500 text-lg max-w-md mx-auto">
                  Take a photo or upload an image of any math problem for a step-by-step solution.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
                <button
                  onClick={() => setIsCameraOpen(true)}
                  className="group relative h-64 bg-white border-2 border-dashed border-zinc-200 rounded-3xl flex flex-col items-center justify-center gap-4 hover:border-zinc-900 hover:bg-zinc-50 transition-all duration-300"
                >
                  <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-600 group-hover:bg-zinc-900 group-hover:text-white transition-colors">
                    <CameraIcon size={32} />
                  </div>
                  <div className="text-center">
                    <span className="block font-bold text-lg">Take Photo</span>
                    <span className="text-sm text-zinc-400">Use your camera</span>
                  </div>
                </button>

                <label className="group relative h-64 bg-white border-2 border-dashed border-zinc-200 rounded-3xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-zinc-900 hover:bg-zinc-50 transition-all duration-300">
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleImageUpload}
                  />
                  <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-600 group-hover:bg-zinc-900 group-hover:text-white transition-colors">
                    <Upload size={32} />
                  </div>
                  <div className="text-center">
                    <span className="block font-bold text-lg">Upload Image</span>
                    <span className="text-sm text-zinc-400">From your gallery</span>
                  </div>
                </label>
              </div>
            </motion.div>
          )}

          {isLoading && (
            <motion.div
              key="loading-section"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center py-20"
            >
              <div className="relative mb-8">
                <div className="w-24 h-24 rounded-full border-4 border-zinc-100 border-t-zinc-900 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-zinc-900">
                  <Brain size={32} />
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2">{loadingMessage}</h3>
              <p className="text-zinc-500 animate-pulse">This usually takes a few seconds...</p>
            </motion.div>
          )}

          {solution && (
            <motion.div
              key="solution-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="bg-white rounded-3xl overflow-hidden border border-zinc-200 shadow-sm">
                <div className="p-4 border-b border-zinc-100 bg-zinc-50/50 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Your Problem</span>
                  <button 
                    onClick={reset}
                    className="text-xs font-bold uppercase tracking-widest text-zinc-900 hover:underline"
                  >
                    Change
                  </button>
                </div>
                <div className="p-6 flex justify-center bg-zinc-100/30">
                  <img 
                    src={image!} 
                    alt="Math Problem" 
                    className="max-h-64 rounded-xl shadow-md"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <div className="bg-white rounded-3xl p-8 md:p-10 border border-zinc-200 shadow-sm">
                <div className="mb-8 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-white">
                    <Brain size={20} />
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight">Step-by-Step Solution</h3>
                </div>
                
                <div className="markdown-body prose prose-zinc max-w-none">
                  <Markdown>{solution}</Markdown>
                </div>
              </div>

              <div className="flex justify-center pb-12">
                <button
                  onClick={reset}
                  className="px-8 py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-colors shadow-lg shadow-zinc-900/10"
                >
                  Solve Another Problem
                </button>
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error-section"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-50 border border-red-100 rounded-3xl p-8 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center text-red-600 mx-auto mb-4">
                <X size={32} />
              </div>
              <h3 className="text-xl font-bold text-red-900 mb-2">Oops! Something went wrong</h3>
              <p className="text-red-700 mb-6">{error}</p>
              <button
                onClick={reset}
                className="px-6 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {isCameraOpen && (
        <CameraCapture 
          onCapture={handleCapture} 
          onClose={() => setIsCameraOpen(false)} 
        />
      )}
    </div>
  );
}
