import React, { useState } from 'react';
import { Upload, Search, ShieldAlert, CheckCircle2, AlertTriangle, Loader2, HardDrive } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface AnalysisResult {
  diseaseName: string;
  confidence: string;
  description: string;
  recommendation: string;
}

export default function DiseaseDetectionView() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [showUploadOptions, setShowUploadOptions] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setResult(null);
        setError(null);
        setShowUploadOptions(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;
    
    setIsAnalyzing(true);
    setError(null);
    try {
      const res = await fetch('/api/analyze-strawberry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: selectedImage })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze image');
      }
      
      setResult(data);
    } catch (err: any) {
      console.error("Analysis failed:", err);
      setError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto">
      <header>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Disease Detection</h2>
        <p className="text-sm text-muted-foreground mt-1">AI-powered diagnostic tool for strawberry health</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className={cn(
            "aspect-square border-2 border-dashed rounded-3xl flex flex-col items-center justify-center relative overflow-hidden bg-muted/50 transition-all",
            selectedImage ? "border-emerald-500/50" : "border-border"
          )}>
            {selectedImage ? (
              <>
                <img src={selectedImage} alt="Selected" className="w-full h-full object-cover" />
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                >
                  <Search className="rotate-45" size={20} />
                </button>
              </>
            ) : (
              <label className="cursor-pointer flex flex-col items-center space-y-4 p-12 text-center">
                <div className="p-6 bg-emerald-500/10 rounded-full text-emerald-600">
                  <Upload size={48} />
                </div>
                <div className="flex flex-col items-center gap-3">
                  <p className="font-semibold text-lg">Upload Strawberry Photo</p>
                  <p className="text-sm text-muted-foreground mt-1">Take a clear photo of the leaves or fruit</p>
                  
                  <div className="mt-4 w-full max-w-xs">
                    {!showUploadOptions ? (
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          setShowUploadOptions(true);
                        }}
                        className="w-full px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                      >
                        <Upload size={20} />
                        Upload Photo
                      </button>
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col gap-2"
                      >
                        <div className="grid grid-cols-2 gap-2">
                          <label className="cursor-pointer px-4 py-3 bg-emerald-500 text-white rounded-xl text-sm font-bold flex flex-col items-center justify-center gap-2 hover:bg-emerald-600 transition-colors">
                            <Upload size={18} />
                            Local File
                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                          </label>
                          <button 
                            onClick={(e) => {
                              e.preventDefault();
                              window.open('https://drive.google.com', '_blank');
                              setShowUploadOptions(false);
                            }}
                            className="px-4 py-3 bg-blue-500 text-white rounded-xl text-sm font-bold flex flex-col items-center justify-center gap-2 hover:bg-blue-600 transition-colors"
                          >
                            <HardDrive size={18} />
                            Google Drive
                          </button>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            setShowUploadOptions(false);
                          }}
                          className="text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                        >
                          Cancel
                        </button>
                      </motion.div>
                    )}
                  </div>
                </div>
              </label>
            )}
          </div>

          <button
            onClick={analyzeImage}
            disabled={!selectedImage || isAnalyzing}
            className={cn(
              "w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all",
              selectedImage && !isAnalyzing 
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-600" 
                : "bg-muted text-muted-foreground cursor-not-allowed"
            )}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="animate-spin" size={24} />
                Analyzing with AI...
              </>
            ) : (
              <>
                <Search size={24} />
                Start Diagnosis
              </>
            )}
          </button>
        </div>

        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex items-start gap-3 text-rose-600"
              >
                <ShieldAlert size={20} className="shrink-0 mt-0.5" />
                <div className="text-sm font-medium">{error}</div>
              </motion.div>
            )}

            {result ? (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-card border border-border rounded-3xl p-8 shadow-sm space-y-8"
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "p-3 rounded-2xl",
                    result.diseaseName.toLowerCase().includes('healthy') ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
                  )}>
                    {result.diseaseName.toLowerCase().includes('healthy') ? <CheckCircle2 size={32} /> : <ShieldAlert size={32} />}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">{result.diseaseName}</h3>
                    <p className="text-sm text-muted-foreground">Confidence Score: {result.confidence}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Description</h4>
                    <p className="text-foreground leading-relaxed">{result.description}</p>
                  </div>

                  <div className="p-6 bg-muted rounded-2xl space-y-3">
                    <h4 className="text-sm font-bold flex items-center gap-2">
                      <AlertTriangle size={16} className="text-amber-500" />
                      Recommended Action
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{result.recommendation}</p>
                  </div>
                </div>
              </motion.div>
            ) : !error && (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-border rounded-3xl bg-muted/20"
              >
                <div className="p-6 bg-muted rounded-full text-muted-foreground mb-4">
                  <Search size={48} />
                </div>
                <h3 className="font-semibold text-xl">Diagnosis Results</h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                  Upload an image and start the diagnosis to see AI-powered health analysis here.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
