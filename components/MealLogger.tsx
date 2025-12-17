import React, { useState, useRef } from 'react';
import { Button } from './Button';
import { fileToGenerativePart, analyzeMealWithAI } from '../services/geminiService';
import { UserProfile, MealLog } from '../types';

interface MealLoggerProps {
  userProfile: UserProfile;
  onSave: (log: MealLog) => void;
  onCancel: () => void;
}

export const MealLogger: React.FC<MealLoggerProps> = ({ userProfile, onSave, onCancel }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<Omit<MealLog, 'id' | 'timestamp'> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      
      const base64 = await fileToGenerativePart(selectedFile);
      setPreview(`data:image/jpeg;base64,${base64}`);
    }
  };

  const handleAnalyze = async () => {
    if (!description && !file) return;
    
    setIsAnalyzing(true);
    try {
      const base64Data = file ? (await fileToGenerativePart(file)) : null;
      const result = await analyzeMealWithAI(base64Data, description, userProfile);
      setAnalysisResult(result);
    } catch (error) {
      console.error(error);
      alert("Erro ao analisar a refeição. Tente novamente.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (analysisResult) {
      onSave({
        id: Date.now().toString(),
        timestamp: Date.now(),
        ...analysisResult
      });
    }
  };

  if (analysisResult) {
    return (
      <div className="p-6 min-h-screen pb-40 animate-fade-in">
        <h2 className="text-2xl font-bold mb-6">Análise da IA</h2>
        
        <div className="bg-white text-gray-800 rounded-3xl overflow-hidden shadow-2xl mb-6">
          {preview && <img src={preview} alt="Meal" className="w-full h-48 object-cover" />}
          <div className="p-6">
             <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold">{analysisResult.name}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${analysisResult.isHealthy ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                  {analysisResult.isHealthy ? 'Saudável' : 'Consumo Moderado'}
                </span>
             </div>
             
             <div className="flex justify-between text-center my-6 bg-gray-50 p-4 rounded-xl">
               <div>
                 <p className="text-xs text-gray-500 uppercase font-bold">Calorias</p>
                 <p className="text-2xl font-bold text-blue-600">{analysisResult.macros.calories}</p>
               </div>
               <div>
                 <p className="text-xs text-gray-500 uppercase font-bold">Proteína</p>
                 <p className="text-lg font-semibold">{analysisResult.macros.protein}g</p>
               </div>
               <div>
                 <p className="text-xs text-gray-500 uppercase font-bold">Carbo</p>
                 <p className="text-lg font-semibold">{analysisResult.macros.carbs}g</p>
               </div>
               <div>
                 <p className="text-xs text-gray-500 uppercase font-bold">Gord.</p>
                 <p className="text-lg font-semibold">{analysisResult.macros.fat}g</p>
               </div>
             </div>

             <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-xl">
                  <p className="text-sm text-blue-800 font-medium">💬 Feedback</p>
                  <p className="text-sm text-gray-600 mt-1">{analysisResult.feedback}</p>
                </div>

                {analysisResult.suggestions.length > 0 && (
                  <div className="bg-purple-50 p-4 rounded-xl">
                    <p className="text-sm text-purple-800 font-medium">💡 Sugestões</p>
                    <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                      {analysisResult.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                )}
             </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button variant="secondary" onClick={() => setAnalysisResult(null)}>Voltar</Button>
          <Button onClick={handleSave}>Confirmar Registro</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 pb-40 min-h-screen flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Registrar Refeição</h2>
        <button onClick={onCancel} className="text-purple-300">✕</button>
      </div>

      <div className="flex-1 space-y-6">
        {/* Image Upload Area */}
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-purple-500/30 bg-white/5 rounded-3xl h-64 flex flex-col items-center justify-center cursor-pointer hover:bg-white/10 transition-colors relative overflow-hidden"
        >
          {preview ? (
            <img src={preview} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <>
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-purple-600/30">
                📷
              </div>
              <p className="text-purple-200 font-medium">Toque para tirar foto</p>
              <p className="text-xs text-purple-400 mt-2">ou escolher da galeria</p>
            </>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            capture="environment" // Forces camera on mobile
            onChange={handleFileChange}
          />
        </div>

        <div>
          <label className="text-sm text-purple-300 mb-2 block">Descrição (Opcional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Arroz, feijão e frango grelhado..."
            className="w-full bg-white/10 border border-purple-500/30 rounded-xl p-4 text-white focus:outline-none focus:border-cyan-400 h-24"
          />
        </div>
      </div>

      <Button 
        onClick={handleAnalyze} 
        disabled={(!file && !description)}
        isLoading={isAnalyzing}
      >
        {isAnalyzing ? 'Analisando com IA...' : 'Analisar Refeição'}
      </Button>
    </div>
  );
};