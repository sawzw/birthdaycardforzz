import React, { useRef, useState } from 'react';
import { CardData } from '../types';
import { Download, RefreshCw, Loader2, Sparkles } from 'lucide-react';
import { toPng } from 'html-to-image';

interface BirthdayCardProps {
  data: CardData;
  onReset: () => void;
}

const BirthdayCard: React.FC<BirthdayCardProps> = ({ data, onReset }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (cardRef.current) {
      try {
        setIsDownloading(true);
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const dataUrl = await toPng(cardRef.current, { 
          cacheBust: true, 
          pixelRatio: 2 
        });
        
        const link = document.createElement('a');
        link.download = `birthday-card-${data.personName.replace(/\s+/g, '-').toLowerCase() || 'fun'}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error("Download failed", err);
        alert("Could not generate image. Please try again.");
      } finally {
        setIsDownloading(false);
      }
    }
  };

  // Helper to determine grid class based on number of images
  const getGridClass = (count: number) => {
    if (count === 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-2';
    return 'grid-cols-2'; // 3 and 4 also use 2x2 grid
  };

  return (
    <div className="w-full max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col lg:flex-row gap-8 items-center justify-center">
        
        {/* The Card Component */}
        <div 
          ref={cardRef}
          className="relative w-full max-w-md aspect-[3/4] rounded-xl shadow-2xl overflow-hidden bg-white group perspective-1000 transform transition-transform duration-300"
        >
          
          {/* Background Art */}
          <div className="absolute inset-0 w-full h-full">
            <img 
              src={data.generatedArt} 
              alt="Birthday Art" 
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30" />
          </div>

          {/* Content Overlay */}
          <div className="absolute inset-0 flex flex-col items-center p-8 text-center h-full">
            
            {/* Top Badge */}
            <div className="bg-white/20 backdrop-blur-md border border-white/30 px-4 py-1.5 rounded-full mb-6">
              <span className="text-white text-xs font-semibold tracking-wider uppercase flex items-center gap-2">
                <Sparkles size={12} /> Birthday Edition
              </span>
            </div>

            {/* Images Grid */}
            <div className="flex-1 w-full flex items-center justify-center mb-6">
              <div className={`grid ${getGridClass(data.originalImages.length)} gap-3 w-full max-w-[300px]`}>
                 {data.originalImages.map((img, idx) => (
                   <div 
                    key={idx}
                    className={`
                      relative rounded-2xl border-4 border-white shadow-lg overflow-hidden bg-white
                      ${data.originalImages.length === 1 ? 'w-48 h-48 mx-auto rounded-full' : 'aspect-square'}
                      ${data.originalImages.length === 3 && idx === 0 ? 'col-span-2 aspect-[2/1]' : ''}
                      transform hover:scale-105 transition-transform duration-300
                    `}
                   >
                     <img src={img} alt="Memory" className="w-full h-full object-cover" />
                   </div>
                 ))}
              </div>
            </div>

            {/* Message Area */}
            <div className="space-y-4 w-full mt-auto">
              <h1 className="font-handwriting text-4xl md:text-5xl text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] leading-tight">
                Happy Birthday <br/>
                <span className="text-brand-200">{data.personName || "To You"}!</span>
              </h1>
              <div className="bg-white/95 backdrop-blur-sm p-6 rounded-2xl shadow-lg transform -rotate-1 w-full border-2 border-brand-100">
                <p className="font-display text-lg text-slate-800 leading-relaxed break-words">
                  "{data.generatedMessage}"
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Sidebar */}
        <div className="flex flex-col gap-4 w-full max-w-xs">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 text-center">
            <h3 className="font-display text-xl text-slate-800 mb-2">Looks great! 🎉</h3>
            <p className="text-slate-500 text-sm">
              We've created a custom card for {data.personName || "your friend"}.
            </p>
          </div>

          <button 
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full py-4 bg-slate-900 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-md hover:shadow-xl disabled:opacity-70 disabled:cursor-wait"
          >
            {isDownloading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Download size={20} />
                Download Card
              </>
            )}
          </button>

          <button 
             onClick={onReset}
             disabled={isDownloading}
             className="w-full py-4 bg-white text-slate-600 border border-slate-200 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw size={20} />
            Create Another
          </button>
        </div>

      </div>
    </div>
  );
};

export default BirthdayCard;