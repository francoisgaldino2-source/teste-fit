import React, { useState } from 'react';
import { UserProfile, Goal } from '../types';
import { Button } from './Button';

interface ProgressViewProps {
  user: UserProfile;
  onUpdateWeight: (newWeight: number) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ user, onUpdateWeight }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newWeight, setNewWeight] = useState(user.weight.toString());

  // Calculations
  const start = user.startWeight;
  const current = user.weight;
  const target = user.targetWeight;

  let progressPercent = 0;
  if (user.goal === Goal.LOSE) {
    const totalToLose = start - target;
    const lostSoFar = start - current;
    progressPercent = Math.max(0, Math.min(100, (lostSoFar / totalToLose) * 100));
  } else if (user.goal === Goal.GAIN) {
    const totalToGain = target - start;
    const gainedSoFar = current - start;
    progressPercent = Math.max(0, Math.min(100, (gainedSoFar / totalToGain) * 100));
  } else {
    // Maintenance
    progressPercent = 100;
  }

  const bmi = (user.weight / ((user.height / 100) * (user.height / 100))).toFixed(1);
  const bmiNumber = parseFloat(bmi);
  let bmiStatus = '';
  let bmiColor = '';

  if (bmiNumber < 18.5) { bmiStatus = 'Abaixo do Peso'; bmiColor = 'text-blue-300'; }
  else if (bmiNumber < 24.9) { bmiStatus = 'Peso Normal'; bmiColor = 'text-green-400'; }
  else if (bmiNumber < 29.9) { bmiStatus = 'Sobrepeso'; bmiColor = 'text-orange-300'; }
  else { bmiStatus = 'Obesidade'; bmiColor = 'text-red-400'; }

  const handleSaveWeight = () => {
    const w = parseFloat(newWeight);
    if (!isNaN(w) && w > 0) {
      onUpdateWeight(w);
      setIsEditing(false);
    }
  };

  // Simple Chart Mockup Logic
  const history = user.weightHistory.length > 0 ? user.weightHistory : [{date: 'Início', weight: start}];
  const maxWeight = Math.max(...history.map(h => h.weight), start, target) + 5;
  const minWeight = Math.min(...history.map(h => h.weight), start, target) - 5;
  const range = maxWeight - minWeight;

  const getY = (w: number) => 100 - ((w - minWeight) / range) * 100;

  return (
    <div className="p-6 pb-24 md:pb-10 md:p-10 animate-fade-in max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Meu Progresso</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Main Goal Card */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-6 shadow-xl text-white relative overflow-hidden flex flex-col justify-between h-full min-h-[200px]">
          <div className="absolute right-0 top-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          
          <div className="relative z-10">
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-blue-200 text-sm uppercase font-semibold">Peso Atual</p>
                <h2 className="text-5xl font-bold tracking-tight">{user.weight} <span className="text-xl font-normal opacity-70">kg</span></h2>
              </div>
              <div className="text-right">
                <p className="text-blue-200 text-xs uppercase mb-1">Meta</p>
                <p className="text-2xl font-bold">{user.targetWeight} kg</p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2 relative z-10 mt-auto">
            <div className="flex justify-between text-xs opacity-80">
              <span>Início: {user.startWeight}kg</span>
              <span>{Math.round(progressPercent)}% concluído</span>
            </div>
            <div className="w-full bg-black/20 h-4 rounded-full overflow-hidden backdrop-blur-sm">
              <div 
                className="bg-white h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(255,255,255,0.5)]" 
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 h-full">
          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md flex flex-col justify-center">
             <p className="text-purple-300 text-xs uppercase font-bold mb-2">IMC Atual</p>
             <h3 className={`text-4xl font-bold ${bmiColor}`}>{bmi}</h3>
             <p className={`text-sm ${bmiColor} mt-1 font-medium`}>{bmiStatus}</p>
          </div>
          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md flex flex-col justify-center">
             <p className="text-purple-300 text-xs uppercase font-bold mb-2">Total {user.goal === Goal.GAIN ? 'Ganho' : 'Perdido'}</p>
             <h3 className="text-4xl font-bold text-white">
               {Math.abs(user.weight - user.startWeight).toFixed(1)} <span className="text-lg opacity-70">kg</span>
             </h3>
             <p className="text-xs text-gray-400 mt-1">Desde o início</p>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">Histórico de Peso</h3>
          <button 
            onClick={() => setIsEditing(true)}
            className="text-sm bg-cyan-500 hover:bg-cyan-400 text-white font-semibold px-4 py-2 rounded-xl transition-all shadow-lg shadow-cyan-500/20"
          >
            + Registrar Peso
          </button>
        </div>

        {/* Simple SVG Line Chart */}
        <div className="h-64 w-full relative">
          <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
             {/* Target Line */}
             <line 
                x1="0" y1={getY(user.targetWeight)} 
                x2="100%" y2={getY(user.targetWeight)} 
                stroke="rgba(255,255,255,0.2)" 
                strokeDasharray="4" 
                strokeWidth="1" 
             />
             <text x="0" y={getY(user.targetWeight) - 10} fill="rgba(255,255,255,0.3)" fontSize="12">Meta ({user.targetWeight}kg)</text>

             {/* Line Path */}
             <polyline
                fill="none"
                stroke="#22d3ee" // Cyan 400
                strokeWidth="3"
                points={history.map((h, i) => {
                  const x = (i / (history.length - 1 || 1)) * 100;
                  return `${x}%,${getY(h.weight)}`;
                }).join(' ')}
             />
             
             {/* Dots */}
             {history.map((h, i) => {
               const x = (i / (history.length - 1 || 1)) * 100;
               return (
                 <circle 
                  key={i}
                  cx={`${x}%`} 
                  cy={getY(h.weight)} 
                  r="6" 
                  fill="#fff" 
                  className="shadow-lg hover:r-8 transition-all cursor-pointer"
                 >
                   <title>{h.date}: {h.weight}kg</title>
                 </circle>
               );
             })}
          </svg>
          
          {/* X Axis Labels (Dates) */}
          <div className="flex justify-between text-xs text-gray-500 mt-4">
             <span>{history[0].date}</span>
             {history.length > 1 && <span>{history[history.length-1].date}</span>}
          </div>
        </div>
      </div>

      {/* Update Weight Modal Overlay */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-[#1a1b4b] border border-white/20 p-8 rounded-3xl w-full max-w-sm shadow-2xl relative">
            <button 
              onClick={() => setIsEditing(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              ✕
            </button>
            <h3 className="text-2xl font-bold mb-4">Atualizar Peso</h3>
            <p className="text-purple-300 text-sm mb-6">Registre seu peso de hoje para acompanhar sua evolução.</p>
            
            <div className="flex items-center gap-4 mb-8">
              <input 
                type="number" 
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                className="flex-1 bg-white/10 border border-purple-500/50 rounded-2xl p-5 text-3xl font-bold text-center text-white focus:border-cyan-400 focus:outline-none focus:bg-white/20 transition-all"
              />
              <span className="text-2xl font-bold text-purple-300">kg</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancelar</Button>
              <Button onClick={handleSaveWeight}>Salvar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};