import React, { useState, useEffect, useCallback } from 'react';
import { Button } from './components/Button';
import { Display } from './components/Display';
import { History } from './components/History';
import { solveMathWithGemini } from './services/geminiService';
import { CalculatorMode, HistoryItem } from './types';
import { 
  History as HistoryIcon, 
  Delete, 
  Sparkles, 
  Equal, 
  Search,
  ChevronLeft
} from 'lucide-react';

const App: React.FC = () => {
  const [display, setDisplay] = useState('');
  const [previousDisplay, setPreviousDisplay] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [mode, setMode] = useState<CalculatorMode>(CalculatorMode.STANDARD);
  const [isLoading, setIsLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  // Handle Standard Calculator Logic
  const handleNumber = (num: string) => {
    setDisplay(prev => {
        if (prev === 'Error' || prev === 'Infinity') return num;
        return prev + num;
    });
  };

  const handleOperator = (op: string) => {
    if (display === '' && op !== '-') return; // Allow negative start
    const lastChar = display.slice(-1);
    const operators = ['+', '-', '*', '/', '%', '.'];
    
    if (operators.includes(lastChar)) {
        // Replace operator if already present
        setDisplay(prev => prev.slice(0, -1) + op);
    } else {
        setDisplay(prev => prev + op);
    }
  };

  const handleClear = () => {
    setDisplay('');
    setPreviousDisplay('');
    if (mode === CalculatorMode.AI) {
        setAiPrompt('');
    }
  };

  const handleDelete = () => {
    setDisplay(prev => prev.slice(0, -1));
  };

  const calculateResult = useCallback(() => {
    try {
      // Basic sanitization: only allow numbers and basic math operators
      // For a real-world app, use a dedicated math parser library like mathjs
      // Here we use Function constructor which is safer than direct eval but still needs care.
      const safeExpression = display.replace(/[^0-9+\-*/().%]/g, '');
      
      if (!safeExpression) return;

      // eslint-disable-next-line no-new-func
      const result = new Function(`return ${safeExpression}`)();
      
      const resultString = String(Math.round(result * 100000000) / 100000000); // Avoid floating point errors
      
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        expression: display,
        result: resultString,
        timestamp: Date.now()
      };

      setHistory(prev => [newHistoryItem, ...prev]);
      setPreviousDisplay(display);
      setDisplay(resultString);
    } catch (error) {
      setDisplay('Error');
    }
  }, [display]);

  // Handle AI Logic
  const handleAiSubmit = async () => {
    if (!aiPrompt.trim()) return;
    
    setIsLoading(true);
    setPreviousDisplay(aiPrompt); // Show question in small text
    
    const { result, explanation } = await solveMathWithGemini(aiPrompt);
    
    setIsLoading(false);
    setDisplay(result);
    setAiPrompt(''); // Clear input after sending
    
    const newHistoryItem: HistoryItem = {
      id: Date.now().toString(),
      expression: aiPrompt,
      result: result, // Store result
      timestamp: Date.now(),
      isAi: true
    };
    
    // Optionally show explanation as a toast or secondary display text? 
    // For now, we put explanation in previousDisplay if it fits, or just keep the prompt.
    // Let's store explanation in history implicitly or just show it temporarily if we had a UI for it.
    // For this minimalist UI, let's just show the result on the main screen.
    
    setHistory(prev => [newHistoryItem, ...prev]);
  };

  const toggleMode = () => {
    setMode(prev => prev === CalculatorMode.STANDARD ? CalculatorMode.AI : CalculatorMode.STANDARD);
    handleClear();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-background md:bg-surface/50 md:backdrop-blur-xl md:border md:border-slate-800 rounded-3xl shadow-2xl overflow-hidden relative flex flex-col h-[800px] max-h-[90vh]">
        
        {/* Header / Mode Switcher */}
        <div className="absolute top-4 left-0 right-0 px-6 flex justify-between items-center z-10">
          <button 
            onClick={() => setShowHistory(true)}
            className="p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-slate-800"
          >
            <HistoryIcon size={20} />
          </button>
          
          <button 
            onClick={toggleMode}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 border ${mode === CalculatorMode.AI ? 'bg-accent/10 border-accent text-accent' : 'bg-slate-800 border-transparent text-slate-300'}`}
          >
            {mode === CalculatorMode.AI ? (
                <>
                    <Sparkles size={12} /> AI MODE
                </>
            ) : 'STANDARD'}
          </button>
        </div>

        {/* Display Area */}
        <div className="mt-12 flex-none">
            {mode === CalculatorMode.AI && isLoading ? (
                <div className="h-40 w-full flex flex-col items-center justify-center text-accent animate-pulse">
                    <Sparkles size={32} className="mb-4 animate-spin-slow" />
                    <span className="text-sm font-medium tracking-widest">THINKING</span>
                </div>
            ) : (
                <Display 
                    value={display} 
                    previousValue={previousDisplay} 
                    isAiMode={mode === CalculatorMode.AI}
                />
            )}
        </div>

        {/* Input Area (Dynamic based on Mode) */}
        <div className="flex-1 bg-surface/30 backdrop-blur-md rounded-t-3xl p-6 flex flex-col justify-end pb-8">
            
            {mode === CalculatorMode.AI ? (
                <div className="flex flex-col gap-4 h-full">
                    <div className="flex-1 flex flex-col justify-center gap-4">
                        <textarea
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="Type a math problem... e.g., 'Area of a circle with radius 5' or 'Solve 2x + 4 = 10'"
                            className="w-full h-40 bg-slate-800/50 rounded-2xl p-4 text-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-accent/50 placeholder:text-slate-500 font-sans text-lg"
                        />
                        <p className="text-xs text-slate-500 text-center px-4">
                            Powered by Gemini 2.5 Flash. Can solve word problems, algebra, and conversions.
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-3">
                         <Button 
                            label={<ChevronLeft size={24} />} 
                            onClick={toggleMode} 
                            variant="secondary"
                        />
                         <Button 
                            label="Clear" 
                            onClick={handleClear} 
                            variant="secondary"
                        />
                        <Button 
                            label={<Sparkles size={24} />} 
                            onClick={handleAiSubmit} 
                            variant="accent"
                            doubleWidth
                            className="flex items-center justify-center gap-2"
                        />
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-4 gap-3">
                    {/* Scientific / Top Row */}
                    <Button label="AC" onClick={handleClear} variant="secondary" className="text-red-300" />
                    <Button label={<Delete size={20} />} onClick={handleDelete} variant="secondary" />
                    <Button label="%" onClick={() => handleOperator('%')} variant="secondary" />
                    <Button label="/" onClick={() => handleOperator('/')} variant="primary" />

                    {/* Numbers & Operators */}
                    <Button label="7" onClick={() => handleNumber('7')} />
                    <Button label="8" onClick={() => handleNumber('8')} />
                    <Button label="9" onClick={() => handleNumber('9')} />
                    <Button label="×" onClick={() => handleOperator('*')} variant="primary" />

                    <Button label="4" onClick={() => handleNumber('4')} />
                    <Button label="5" onClick={() => handleNumber('5')} />
                    <Button label="6" onClick={() => handleNumber('6')} />
                    <Button label="-" onClick={() => handleOperator('-')} variant="primary" />

                    <Button label="1" onClick={() => handleNumber('1')} />
                    <Button label="2" onClick={() => handleNumber('2')} />
                    <Button label="3" onClick={() => handleNumber('3')} />
                    <Button label="+" onClick={() => handleOperator('+')} variant="primary" />

                    {/* Bottom Row */}
                    <Button label="." onClick={() => handleOperator('.')} />
                    <Button label="0" onClick={() => handleNumber('0')} />
                    <Button 
                        label={<Equal size={24} />} 
                        onClick={calculateResult} 
                        variant="accent"
                        doubleWidth 
                    />
                </div>
            )}
        </div>

        {/* History Overlay */}
        <History 
            isOpen={showHistory} 
            onClose={() => setShowHistory(false)} 
            items={history}
            onClear={() => setHistory([])}
            onSelect={(item) => {
                setDisplay(item.result);
                setShowHistory(false);
            }}
        />
      </div>
    </div>
  );
};

export default App;