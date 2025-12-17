import React, { useState } from 'react';
import { UserProfile, WorkoutPlan, MealLog } from '../types';
import { Button } from './Button';
import { generateDailyWorkout } from '../services/geminiService';

interface WorkoutPlanViewProps {
  user: UserProfile;
  dailyLogs: MealLog[];
  currentWorkout: WorkoutPlan | null;
  onSetWorkout: (plan: WorkoutPlan) => void;
  onUpdateWorkout: (plan: WorkoutPlan) => void;
}

export const WorkoutPlanView: React.FC<WorkoutPlanViewProps> = ({ 
  user, 
  dailyLogs, 
  currentWorkout, 
  onSetWorkout,
  onUpdateWorkout
}) => {
  const [loading, setLoading] = useState(false);

  // Generate a new workout
  const handleGenerate = async () => {
    setLoading(true);
    try {
      const totalCals = dailyLogs.reduce((acc, l) => acc + l.macros.calories, 0);
      const newPlanRaw = await generateDailyWorkout(user, totalCals);
      
      // Add IDs and initial state to exercises
      const newPlan: WorkoutPlan = {
        ...newPlanRaw,
        exercises: newPlanRaw.exercises.map((ex, i) => ({
          ...ex,
          id: `ex-${Date.now()}-${i}`,
          isCompleted: false
        })),
        isCompleted: false
      };

      onSetWorkout(newPlan);
    } catch (e) {
      console.error(e);
      alert("Não foi possível gerar o treino agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const toggleExercise = (exerciseId: string) => {
    if (!currentWorkout) return;

    const updatedExercises = currentWorkout.exercises.map(ex => 
      ex.id === exerciseId ? { ...ex, isCompleted: !ex.isCompleted } : ex
    );

    const allDone = updatedExercises.every(ex => ex.isCompleted);

    const updatedPlan: WorkoutPlan = {
      ...currentWorkout,
      exercises: updatedExercises,
      isCompleted: allDone
    };

    onUpdateWorkout(updatedPlan);
  };

  // -- RENDER: LOADING --
  if (loading) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold">Analisando seu dia...</h2>
        <p className="text-purple-300 mt-2 max-w-xs">A IA está criando o treino ideal para suas calorias e energia de hoje.</p>
      </div>
    );
  }

  // -- RENDER: NO WORKOUT (GENERATE STATE) --
  if (!currentWorkout) {
    const totalCals = dailyLogs.reduce((acc, l) => acc + l.macros.calories, 0);
    
    return (
      <div className="p-6 pb-32 md:p-10 animate-fade-in flex flex-col max-w-5xl mx-auto h-full justify-center">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-4">Treino do Dia</h2>
            <p className="text-purple-300 text-lg mb-8">Nenhum treino ativo para hoje.</p>
            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                <span className="text-2xl">🔥</span>
                <div>
                  <p className="text-sm text-gray-400">Calorias Hoje</p>
                  <p className="text-xl font-bold">{totalCals} kcal</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                <span className="text-2xl">🎯</span>
                <div>
                  <p className="text-sm text-gray-400">Objetivo</p>
                  <p className="text-xl font-bold">{user.goal}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-purple-800 rounded-3xl p-8 shadow-2xl text-white relative overflow-hidden text-center flex flex-col items-center">
            <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            
            <div className="bg-white/10 p-6 rounded-full mb-6 backdrop-blur-sm">
              <span className="text-5xl">💪</span>
            </div>
            
            <h3 className="text-2xl font-bold mb-4">Hora de mover o corpo!</h3>
            <p className="opacity-80 mb-8 max-w-sm">
              Vamos criar um treino personalizado para equilibrar sua energia e atingir seus objetivos.
            </p>

            <Button onClick={handleGenerate} variant="glass" className="w-full max-w-xs">
              Gerar Treino de Hoje
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // -- RENDER: ACTIVE WORKOUT --
  const completedCount = currentWorkout.exercises.filter(e => e.isCompleted).length;
  const totalCount = currentWorkout.exercises.length;
  const progress = (completedCount / totalCount) * 100;

  return (
    <div className="p-6 pb-32 md:p-10 animate-fade-in max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-8 gap-4">
         <div>
           <h2 className="text-4xl font-bold mb-2">Treino de Hoje</h2>
           <div className="flex items-center gap-3">
             <p className="text-purple-300 text-sm">{new Date(currentWorkout.date).toLocaleDateString('pt-BR')}</p>
             <span className="w-1 h-1 bg-purple-500 rounded-full"></span>
             <p className="text-purple-300 text-sm italic">"{currentWorkout.rationale}"</p>
           </div>
         </div>
         <div className="w-full md:w-auto">
            <div className="flex justify-between md:justify-end items-center gap-4 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">Progresso</span>
              <span className="text-sm font-bold text-white">{Math.round(progress)}%</span>
            </div>
            <div className="w-full md:w-64 bg-white/10 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-cyan-400 to-blue-500 h-3 rounded-full transition-all duration-500 relative overflow-hidden"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </div>
            </div>
         </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        
        {/* Sidebar Info Card (Desktop) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-lg font-bold mb-4 text-white">Detalhes</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400 uppercase font-bold mb-1">Intensidade</p>
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${currentWorkout.intensity === 'Intenso' ? 'bg-red-500' : currentWorkout.intensity === 'Moderado' ? 'bg-yellow-500' : 'bg-green-500'}`}></span>
                  <p className="font-semibold">{currentWorkout.intensity}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-bold mb-1">Duração Estimada</p>
                <p className="font-semibold">{currentWorkout.duration}</p>
              </div>
              <div>
                 <p className="text-xs text-gray-400 uppercase font-bold mb-1">Exercícios</p>
                 <p className="font-semibold">{totalCount}</p>
              </div>
            </div>
          </div>
          
          {currentWorkout.isCompleted && (
            <div className="p-6 bg-green-500/20 border border-green-500/50 rounded-2xl text-center animate-bounce-short">
              <p className="text-4xl mb-2">🎉</p>
              <h3 className="text-xl font-bold text-green-300">Parabéns!</h3>
              <p className="text-green-100 text-sm mt-1">Treino concluído com sucesso.</p>
            </div>
          )}
        </div>

        {/* Exercises List */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentWorkout.exercises.map((ex) => (
            <div 
              key={ex.id} 
              onClick={() => toggleExercise(ex.id)}
              className={`
                relative overflow-hidden p-5 rounded-2xl border transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[140px]
                ${ex.isCompleted 
                  ? 'bg-green-500/10 border-green-500/30' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-cyan-500/30'
                }
              `}
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`
                  w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300
                  ${ex.isCompleted ? 'bg-green-500 border-green-500 scale-110' : 'border-gray-500 group-hover:border-cyan-400'}
                `}>
                  {ex.isCompleted && <span className="text-white font-bold">✓</span>}
                </div>
                <span className="text-xs font-bold uppercase bg-white/10 px-2 py-1 rounded text-gray-300">{ex.type}</span>
              </div>
              
              <div>
                <h4 className={`font-bold text-lg mb-1 transition-colors ${ex.isCompleted ? 'line-through text-gray-500' : 'text-white group-hover:text-cyan-300'}`}>
                  {ex.name}
                </h4>
                <p className={`text-sm ${ex.isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>{ex.instructions}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center">
                 <span className="text-xs text-gray-500 uppercase">Duração/Reps</span>
                 <span className={`font-bold ${ex.isCompleted ? 'text-gray-500' : 'text-cyan-300'}`}>{ex.duration}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};