import React from 'react';
import { UserProfile, MealLog, MacroData } from '../types';
import { Button } from './Button';

interface DashboardProps {
  user: UserProfile;
  dailyLogs: MealLog[];
  onLogMeal: () => void;
  onViewWorkout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, dailyLogs, onLogMeal, onViewWorkout }) => {
  
  const todayMacros: MacroData = dailyLogs.reduce((acc, log) => ({
    calories: acc.calories + log.macros.calories,
    protein: acc.protein + log.macros.protein,
    carbs: acc.carbs + log.macros.carbs,
    fat: acc.fat + log.macros.fat
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const remainingCals = user.targetCalories - todayMacros.calories;
  const progress = Math.min(100, (todayMacros.calories / user.targetCalories) * 100);

  // Determine dashboard mood/color based on progress
  const isOver = remainingCals < -100;
  
  return (
    <div className="p-6 space-y-6 pb-24 md:p-10 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <div>
          <h1 className="text-3xl font-bold">Olá, {user.name}</h1>
          <p className="text-purple-300 text-sm">Vamos focar no seu objetivo hoje.</p>
        </div>
        <div className="md:hidden h-10 w-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-bold">
          {user.name.charAt(0)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Ticket Card - Glassmorphism - Spans 2 cols on Desktop */}
        {/* MOVED TO TOP FOR MOBILE */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-3xl bg-white text-gray-800 shadow-2xl flex flex-col justify-between min-h-[300px]">
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-blue-600 to-purple-600 opacity-90"></div>
          
          <div className="relative p-6 pt-8 text-white">
            <div className="flex justify-between items-end mb-2">
              <div>
                <p className="text-sm opacity-80 uppercase tracking-wider">Calorias Diárias</p>
                <h2 className="text-5xl font-bold">{todayMacros.calories} <span className="text-xl font-normal opacity-70">/ {user.targetCalories}</span></h2>
              </div>
              <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                🔥 {Math.round(progress)}%
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-black/20 rounded-full h-4 mb-8">
              <div 
                className={`h-4 rounded-full ${isOver ? 'bg-red-300' : 'bg-cyan-300'} transition-all duration-1000 shadow-lg`} 
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            {/* Macros Row */}
            <div className="bg-white rounded-2xl p-6 flex justify-between text-gray-800 shadow-lg transform translate-y-2">
              <div className="text-center flex-1">
                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Proteína</p>
                <p className="font-bold text-xl">{todayMacros.protein}g</p>
                <div className="w-full bg-gray-100 h-1 mt-2 rounded-full overflow-hidden">
                   <div className="bg-blue-500 h-full" style={{ width: `${Math.min(100, (todayMacros.protein / user.macros.protein) * 100)}%` }}></div>
                </div>
              </div>
              <div className="w-px bg-gray-200 mx-4"></div>
              <div className="text-center flex-1">
                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Carbo</p>
                <p className="font-bold text-xl">{todayMacros.carbs}g</p>
                <div className="w-full bg-gray-100 h-1 mt-2 rounded-full overflow-hidden">
                   <div className="bg-orange-500 h-full" style={{ width: `${Math.min(100, (todayMacros.carbs / user.macros.carbs) * 100)}%` }}></div>
                </div>
              </div>
              <div className="w-px bg-gray-200 mx-4"></div>
              <div className="text-center flex-1">
                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Gordura</p>
                <p className="font-bold text-xl">{todayMacros.fat}g</p>
                <div className="w-full bg-gray-100 h-1 mt-2 rounded-full overflow-hidden">
                   <div className="bg-yellow-500 h-full" style={{ width: `${Math.min(100, (todayMacros.fat / user.macros.fat) * 100)}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Insight Section */}
          <div className="p-6 pt-6 bg-gray-50 mt-auto">
            <div className="flex items-start gap-4">
               <div className="bg-purple-100 p-3 rounded-full text-purple-600 text-xl">
                 ✨
               </div>
               <div>
                 <h3 className="font-bold text-gray-700 text-sm">Insight da IA</h3>
                 <p className="text-sm text-gray-500 mt-1">
                   {isOver 
                     ? "Você passou um pouco do limite calórico. Sugiro um jantar leve com proteínas e vegetais." 
                     : remainingCals > 500 
                       ? "Ainda tem bastante espaço! Que tal um lanche rico em fibras agora?"
                       : "Você está no caminho certo! Mantenha o equilíbrio na próxima refeição."}
                 </p>
               </div>
            </div>
          </div>
        </div>

        {/* Mobile: Action Grid */}
        {/* Rendered AFTER the Card on mobile, but keeps consistent Grid on desktop */}
        
        <div className="lg:hidden grid grid-cols-2 gap-4">
            <div 
              onClick={onLogMeal}
              className="bg-gradient-to-br from-orange-400 to-pink-500 p-5 rounded-2xl shadow-lg cursor-pointer transform hover:scale-[1.02] transition-all text-white flex flex-row items-center gap-3"
            >
              <div className="bg-white/20 w-10 h-10 rounded-full flex items-center justify-center text-xl">
                📷
              </div>
              <div className="text-left">
                <h3 className="font-bold text-base leading-tight">Registrar</h3>
                <p className="text-[10px] opacity-90">Nova refeição</p>
              </div>
            </div>

            <div 
              onClick={onViewWorkout}
              className="bg-gradient-to-br from-emerald-400 to-teal-500 p-5 rounded-2xl shadow-lg cursor-pointer transform hover:scale-[1.02] transition-all text-white flex flex-row items-center gap-3"
            >
              <div className="bg-white/20 w-10 h-10 rounded-full flex items-center justify-center text-xl">
                💪
              </div>
              <div className="text-left">
                <h3 className="font-bold text-base leading-tight">Treinar</h3>
                <p className="text-[10px] opacity-90">Plano de hoje</p>
              </div>
            </div>
        </div>

        {/* Right Column: Actions (Desktop) & Recent Logs */}
        <div className="flex flex-col gap-6">
          
          {/* Action Grid (Desktop only) */}
          <div className="hidden lg:grid grid-cols-2 gap-4">
            <div 
              onClick={onLogMeal}
              className="bg-gradient-to-br from-orange-400 to-pink-500 p-6 rounded-3xl shadow-lg cursor-pointer transform hover:scale-[1.02] transition-all text-white flex flex-col items-center justify-center text-center gap-2"
            >
              <div className="bg-white/20 w-12 h-12 rounded-full flex items-center justify-center text-2xl">
                📷
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">Registrar</h3>
                <p className="text-xs opacity-90">Nova refeição</p>
              </div>
            </div>

            <div 
              onClick={onViewWorkout}
              className="bg-gradient-to-br from-emerald-400 to-teal-500 p-6 rounded-3xl shadow-lg cursor-pointer transform hover:scale-[1.02] transition-all text-white flex flex-col items-center justify-center text-center gap-2"
            >
              <div className="bg-white/20 w-12 h-12 rounded-full flex items-center justify-center text-2xl">
                💪
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">Treinar</h3>
                <p className="text-xs opacity-90">Plano de hoje</p>
              </div>
            </div>
          </div>

          {/* Recent Logs List */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex-1">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span>🍽️</span> Refeições de Hoje
            </h3>
            <div className="space-y-3 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
              {dailyLogs.length === 0 ? (
                <div className="text-center py-8 opacity-50 border-2 border-dashed border-white/10 rounded-xl">
                  <p className="text-sm">Nenhuma refeição registrada.</p>
                </div>
              ) : (
                dailyLogs.map(log => (
                  <div key={log.id} className="bg-white/5 hover:bg-white/10 transition-colors border border-white/10 rounded-2xl p-3 flex items-center gap-4 group">
                    {log.imageUrl ? (
                      <img src={log.imageUrl} alt={log.name} className="w-14 h-14 rounded-xl object-cover shadow-md" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-gray-700 flex items-center justify-center text-2xl">🍽️</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-white truncate group-hover:text-cyan-300 transition-colors">{log.name}</h4>
                      <p className="text-xs text-purple-300">{log.macros.calories} kcal • {log.macros.protein}g prot</p>
                    </div>
                    <div className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${log.isHealthy ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                      {log.isHealthy ? 'Ok' : 'Atenção'}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};