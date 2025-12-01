import React, { useState } from 'react';
import { AppState, CardData } from './types';
import FileUpload from './components/FileUpload';
import BirthdayCard from './components/BirthdayCard';
import { analyzeImageForBirthday, generateBirthdayArt } from './services/geminiService';
import { Cake, Sparkles, Loader2, PartyPopper, MessageCircleHeart, User } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [cardData, setCardData] = useState<CardData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // State for user inputs
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [personName, setPersonName] = useState<string>("");
  const [customMessage, setCustomMessage] = useState<string>("");

  const handleProcess = async () => {
    if (selectedImages.length === 0) return;
    
    setAppState(AppState.ANALYZING);
    setErrorMsg(null);

    try {
      // Step 1: Analyze
      const analysis = await analyzeImageForBirthday(selectedImages, personName, customMessage);
      
      setAppState(AppState.GENERATING_ART);
      
      // Step 2: Generate Art
      const artBase64 = await generateBirthdayArt(analysis.artPrompt);

      setCardData({
        originalImages: selectedImages,
        personName: personName,
        generatedMessage: analysis.message,
        generatedArt: artBase64,
        theme: analysis.themeColor
      });

      setAppState(AppState.SUCCESS);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong. Please try again.");
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setCardData(null);
    setSelectedImages([]);
    setPersonName("");
    setCustomMessage("");
    setErrorMsg(null);
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.IDLE:
      case AppState.ERROR:
        return (
          <div className="w-full max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center p-3 bg-brand-100 rounded-2xl mb-4">
                 <Cake className="w-8 h-8 text-brand-600" />
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-semibold text-slate-900 tracking-tight">
                Birthday Magic Generator
              </h1>
              <p className="text-lg text-slate-600 max-w-lg mx-auto leading-relaxed">
                Upload photos of the birthday star. We'll use AI to create a custom card just for them.
              </p>
            </div>

            <div className="space-y-6 bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-slate-100">
              
              {/* 1. Image Upload */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-xs">1</div>
                  Upload Photos
                </label>
                <FileUpload 
                  images={selectedImages}
                  onImagesChange={setSelectedImages} 
                  disabled={false} 
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* 2. Name Input */}
                <div className="space-y-3">
                   <label className="text-sm font-semibold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-xs">2</div>
                    Birthday Person
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 text-slate-400" size={18} />
                    <input
                      type="text"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-brand-400 focus:ring-4 focus:ring-brand-100 outline-none transition-all text-slate-700"
                      placeholder="Name (e.g. Alice)"
                      value={personName}
                      onChange={(e) => setPersonName(e.target.value)}
                    />
                  </div>
                </div>

                 {/* 3. Message Input */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-xs">3</div>
                    Your Blessing <span className="text-slate-400 font-normal normal-case ml-auto text-xs">(Optional)</span>
                  </label>
                  <div className="relative">
                    <MessageCircleHeart className="absolute left-3 top-3.5 text-slate-400" size={18} />
                    <textarea
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-brand-400 focus:ring-4 focus:ring-brand-100 outline-none transition-all resize-none text-slate-700 h-[50px] min-h-[50px]"
                      rows={1}
                      placeholder="Leave blank for AI magic..."
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {selectedImages.length > 0 && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={handleProcess}
                  className="bg-brand-500 hover:bg-brand-600 text-white text-lg font-semibold px-12 py-4 rounded-full shadow-lg hover:shadow-brand-200 hover:scale-105 transition-all duration-200 flex items-center gap-2 group"
                >
                  <Sparkles className="w-5 h-5 group-hover:animate-spin" />
                  Generate {personName ? `${personName}'s` : 'Birthday'} Card
                </button>
              </div>
            )}

            {appState === AppState.ERROR && (
               <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center border border-red-100">
                 {errorMsg}
               </div>
            )}
          </div>
        );

      case AppState.ANALYZING:
      case AppState.GENERATING_ART:
        return (
          <div className="w-full max-w-md mx-auto text-center space-y-8 pt-12 animate-in fade-in zoom-in duration-300">
            <div className="relative w-32 h-32 mx-auto">
              <div className="absolute inset-0 bg-brand-100 rounded-full animate-ping opacity-20"></div>
              <div className="relative w-full h-full bg-white rounded-full shadow-xl flex items-center justify-center border-4 border-brand-50">
                <Loader2 className="w-12 h-12 text-brand-500 animate-spin" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-display font-semibold text-slate-800">
                {appState === AppState.ANALYZING ? "Planning the party..." : "Painting the card..."}
              </h2>
              <p className="text-slate-500">
                {appState === AppState.ANALYZING 
                  ? `Finding the best vibe for ${personName || "the birthday star"}.` 
                  : "Creating unique artwork just for you."}
              </p>
            </div>

            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="h-full bg-brand-500 transition-all duration-1000 ease-out"
                style={{ width: appState === AppState.ANALYZING ? '40%' : '85%' }}
              />
            </div>
          </div>
        );

      case AppState.SUCCESS:
        return cardData ? (
          <BirthdayCard data={cardData} onReset={handleReset} />
        ) : null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-brand-50/50 flex flex-col">
      {/* Navbar */}
      <nav className="p-6">
        <div className="max-w-6xl mx-auto flex items-center gap-2">
          <PartyPopper className="text-brand-500" />
          <span className="font-display font-semibold text-slate-800 text-lg">BirthdayGen</span>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-8 flex flex-col items-center justify-center min-h-[600px]">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-slate-400 text-sm">
        <p>Powered by Gemini 2.5 Flash & Imagen</p>
      </footer>
    </div>
  );
};

export default App;