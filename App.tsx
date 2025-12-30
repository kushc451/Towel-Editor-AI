import React, { useState, useCallback } from 'react';
import { Wand2, Download, Image as ImageIcon, RotateCcw, Send, Sparkles } from 'lucide-react';
import { UploadZone } from './components/UploadZone';
import { Button } from './components/Button';
import { ImageUploadState, ProcessingStatus } from './types';
import { processTowelImage, editTowelImage } from './services/geminiService';

const initialImageState: ImageUploadState = {
  file: null,
  preview: null,
  base64Data: null,
  mimeType: ''
};

function App() {
  const [subjectImage, setSubjectImage] = useState<ImageUploadState>(initialImageState);
  const [referenceImage, setReferenceImage] = useState<ImageUploadState>(initialImageState);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [editPrompt, setEditPrompt] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!subjectImage.base64Data || !referenceImage.base64Data) return;

    setStatus(ProcessingStatus.PROCESSING);
    setErrorMsg(null);
    setGeneratedImage(null); // Clear previous result

    try {
      const resultBase64 = await processTowelImage(
        subjectImage.base64Data,
        subjectImage.mimeType,
        referenceImage.base64Data,
        referenceImage.mimeType
      );
      setGeneratedImage(`data:image/png;base64,${resultBase64}`);
      setStatus(ProcessingStatus.SUCCESS);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to generate image. Please try again.");
      setStatus(ProcessingStatus.ERROR);
    }
  };

  const handleEdit = async () => {
    if (!generatedImage || !editPrompt.trim()) return;

    // Extract base64 from current generated image (which might be the result of a previous gen or edit)
    const matches = generatedImage.match(/^data:(.+);base64,(.+)$/);
    if (!matches) return;

    const currentMime = matches[1];
    const currentBase64 = matches[2];

    const prevImage = generatedImage;
    setGeneratedImage(null); // Show loading state on image area if desired, or keep it. 
    // Better UX: keep image, show loading overlay or button loading
    setStatus(ProcessingStatus.PROCESSING);
    
    try {
      const resultBase64 = await editTowelImage(currentBase64, currentMime, editPrompt);
      setGeneratedImage(`data:image/png;base64,${resultBase64}`);
      setStatus(ProcessingStatus.SUCCESS);
      setEditPrompt(''); // Clear prompt on success
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to edit image.");
      setStatus(ProcessingStatus.ERROR);
      setGeneratedImage(prevImage); // Revert if failed
    }
  };

  const handleReset = () => {
    setSubjectImage(initialImageState);
    setReferenceImage(initialImageState);
    setGeneratedImage(null);
    setStatus(ProcessingStatus.IDLE);
    setErrorMsg(null);
    setEditPrompt('');
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = 'processed-towel.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const isGenerating = status === ProcessingStatus.PROCESSING;
  const canGenerate = subjectImage.base64Data && referenceImage.base64Data && !isGenerating;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">TowelGenie</h1>
          </div>
          <div>
            <Button variant="secondary" onClick={handleReset} leftIcon={<RotateCcw size={16} />} className="text-sm">
              Start Over
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Intro */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Studio Quality Towels with AI</h2>
          <p className="text-gray-500 text-lg">
            Upload your product and a reference style. We'll remove creases, match the fold, 
            and perfect the lighting instantly.
          </p>
        </div>

        {/* Input Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <UploadZone 
            label="1. Subject Towel" 
            subLabel="The actual product (color/texture preserved)"
            imageState={subjectImage}
            onImageChange={setSubjectImage}
          />
          <UploadZone 
            label="2. Reference Style" 
            subLabel="Target fold, arrangement & vibe"
            imageState={referenceImage}
            onImageChange={setReferenceImage}
          />
        </div>

        {/* Action Bar */}
        <div className="flex justify-center pt-4">
          <Button 
            onClick={handleGenerate} 
            disabled={!canGenerate}
            isLoading={isGenerating && !generatedImage} // Only show spinner here if we don't have a generated image yet (initial gen)
            className="w-full md:w-auto md:min-w-[200px] h-12 text-lg shadow-xl shadow-indigo-200/50"
          >
            {generatedImage ? 'Regenerate' : 'Generate Product Image'}
          </Button>
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-center mx-auto max-w-lg">
            {errorMsg}
          </div>
        )}

        {/* Results Section */}
        {(generatedImage || isGenerating) && (
          <div className="mt-16 border-t border-gray-200 pt-16">
            <div className="max-w-4xl mx-auto">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Studio Result</h3>
              
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <div className="relative aspect-[4/3] w-full bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center group">
                  {generatedImage ? (
                    <>
                      <img 
                        src={generatedImage} 
                        alt="Generated Towel" 
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                         <Button onClick={handleDownload} variant="secondary" leftIcon={<Download size={16}/>}>
                           Download
                         </Button>
                      </div>
                    </>
                  ) : (
                     <div className="flex flex-col items-center justify-center text-gray-400">
                       <div className="animate-spin mb-4">
                        <Wand2 size={48} className="text-indigo-400" />
                       </div>
                       <p className="animate-pulse">Processing your image...</p>
                     </div>
                  )}
                </div>

                {/* Editor Bar */}
                {generatedImage && (
                  <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Wand2 className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                        placeholder="Describe changes (e.g., 'Add a warm sunset glow', 'Remove background')..."
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-400 focus:outline-none focus:placeholder-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleEdit();
                        }}
                      />
                    </div>
                    <Button 
                      onClick={handleEdit} 
                      disabled={!editPrompt.trim() || isGenerating}
                      isLoading={isGenerating && !!generatedImage} // Show loading here if we are editing
                      variant="primary"
                    >
                      <span className="hidden sm:inline">Apply Edit</span>
                      <span className="sm:hidden"><Send size={18}/></span>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
