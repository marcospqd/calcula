import React from 'react';
import { HistoryItem } from '../types';
import { Clock, Trash2, Sparkles } from 'lucide-react';

interface HistoryProps {
  items: HistoryItem[];
  onClear: () => void;
  onSelect: (item: HistoryItem) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const History: React.FC<HistoryProps> = ({ items, onClear, onSelect, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-20 bg-background/95 backdrop-blur-md flex flex-col p-6 animate-in fade-in slide-in-from-bottom-4 duration-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-medium text-slate-200 flex items-center gap-2">
          <Clock size={18} /> History
        </h2>
        <div className="flex gap-2">
            <button 
                onClick={onClear}
                className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-red-400 transition-colors"
                title="Clear History"
            >
                <Trash2 size={18} />
            </button>
            <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors"
            >
                Close
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 opacity-60">
            <p>No calculations yet</p>
          </div>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className="w-full text-right p-4 rounded-xl bg-surface hover:bg-slate-700 transition-colors group flex flex-col items-end gap-1 border border-slate-800"
            >
              <div className="text-xs text-slate-400 font-mono mb-1 flex items-center gap-1">
                 {item.isAi && <Sparkles size={10} className="text-accent" />}
                 {item.expression}
              </div>
              <div className="text-xl text-slate-100 font-light">{item.result}</div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};