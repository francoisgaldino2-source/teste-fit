import React, { useState, useEffect } from 'react';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';
import { MealLogger } from './components/MealLogger';
import { WorkoutPlanView } from './components/WorkoutPlanView';
import { ProgressView } from './components/ProgressView';
import { UserProfile, MealLog, Screen, WorkoutPlan } from './types';

function App() {
  // State
  const [screen, setScreen] = useState<Screen>('onboarding');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [dailyLogs, setDailyLogs] = useState<MealLog[]>([]);
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutPlan | null>(null);

  // -- LOGIC: CHECK DATE FOR WORKOUT --
  useEffect(() => {
    if (currentWorkout) {
      const planDate = new Date(currentWorkout.date);
      const today = new Date();
      
      const isSameDay = 
        planDate.getDate() === today.getDate() &&
        planDate.getMonth() === today.getMonth() &&
        planDate.getFullYear() === today.getFullYear();

      // If stored workout is not from today, delete it so user generates a new one
      if (!isSameDay) {
        setCurrentWorkout(null);
      }
    }
  }, [screen]); // Check whenever screen changes

  // Handlers
  const handleOnboardingComplete = (profile: UserProfile) => {
    setUserProfile(profile);
    setScreen('dashboard');
  };

  const handleSaveMeal = (log: MealLog) => {
    setDailyLogs(prev => [log, ...prev]);
    setScreen('dashboard');
  };

  const handleUpdateWeight = (newWeight: number) => {
    if (!userProfile) return;
    
    const newEntry = {
      date: new Date().toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'}),
      weight: newWeight
    };

    setUserProfile(prev => {
      if (!prev) return null;
      return {
        ...prev,
        weight: newWeight,
        weightHistory: [...prev.weightHistory, newEntry]
      };
    });
  };

  // Render logic for Onboarding (Full Screen, Centered)
  if (screen === 'onboarding') {
    return (
      <div className="min-h-screen bg-[#1a1b4b] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Onboarding onComplete={handleOnboardingComplete} />
        </div>
      </div>
    );
  }

  if (!userProfile) return null;

  // Render Main Layout (Responsive)
  return (
    <div className="min-h-screen bg-[#1a1b4b] text-white flex flex-col md:flex-row overflow-hidden font-sans">
      
      {/* Navigation: Sidebar on Desktop, Bottom Bar on Mobile */}
      <nav className={`
        fixed bottom-0 left-0 w-full bg-[#1a1b4b]/95 backdrop-blur-xl border-t border-white/10 px-4 py-2 z-50
        md:relative md:w-64 md:h-screen md:border-t-0 md:border-r md:flex md:flex-col md:justify-start md:items-start md:p-6 md:gap-2
      `}>
        
        {/* Logo (Desktop Only) */}
        <div className="hidden md:block mb-8 px-2">
           <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
             NutriFlow AI
           </h1>
        </div>

        <div className="flex justify-between items-end w-full md:flex-col md:items-start md:justify-start md:gap-2 md:space-y-2">
          
          <button 
            className={`
              flex flex-col md:flex-row md:gap-3 items-center md:px-4 md:py-3 md:w-full md:rounded-xl transition-all flex-1 md:flex-none
              ${screen === 'dashboard' ? 'text-cyan-400 md:bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}
            `}
            onClick={() => setScreen('dashboard')}
          >
            <span className="text-2xl md:text-xl">🏠</span>
            <span className="text-[10px] md:text-sm mt-1 md:mt-0 font-medium">Home</span>
          </button>
          
          {/* TREINO TAB: Hidden on Mobile Bottom Bar, Visible on Desktop Sidebar */}
          <button 
            className={`
              hidden md:flex flex-col md:flex-row md:gap-3 items-center md:px-4 md:py-3 md:w-full md:rounded-xl transition-all flex-1 md:flex-none
              ${screen === 'workout-tab' ? 'text-cyan-400 md:bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}
            `}
            onClick={() => setScreen('workout-tab')}
          >
            <span className="text-2xl md:text-xl">💪</span>
            <span className="text-[10px] md:text-sm mt-1 md:mt-0 font-medium">Treino</span>
          </button>

          {/* Special Logic for Meal Button - Fixed Layout */}
          <button 
            className="group relative flex flex-col items-center justify-end md:w-full flex-shrink-0 mx-2 md:mx-0" 
            onClick={() => setScreen('meal-log')}
          >
             {/* Mobile: Floating Action Button */}
             <div className="md:hidden absolute bottom-6 left-1/2 transform -translate-x-1/2 w-20 h-20 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full shadow-2xl shadow-cyan-500/50 border-[6px] border-[#1a1b4b] flex items-center justify-center z-50 active:scale-95 transition-transform">
                <span className="text-4xl text-white font-bold mb-1">+</span>
             </div>
             {/* Spacer for Mobile layout flow */}
             <div className="md:hidden w-14 h-10"></div>
             
             {/* Desktop version */}
             <div className="hidden md:flex flex-row gap-3 items-center px-4 py-3 w-full rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all">
                <span className="text-xl">📷</span>
                <span className="text-sm font-medium">Registrar</span>
             </div>
          </button>
          
           <button 
            className={`
              flex flex-col md:flex-row md:gap-3 items-center md:px-4 md:py-3 md:w-full md:rounded-xl transition-all flex-1 md:flex-none
              ${screen === 'progress' ? 'text-cyan-400 md:bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}
            `}
            onClick={() => setScreen('progress')}
           >
            <span className="text-2xl md:text-xl">📊</span>
            <span className="text-[10px] md:text-sm mt-1 md:mt-0 font-medium">Progresso</span>
          </button>
          
        </div>

        {/* User Info (Desktop Only Footer) */}
        <div className="hidden md:block mt-auto pt-6 border-t border-white/10 w-full px-2">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center font-bold">
               {userProfile.name.charAt(0)}
             </div>
             <div className="overflow-hidden">
               <p className="font-bold truncate">{userProfile.name}</p>
               <p className="text-xs text-gray-400 truncate">{userProfile.goal}</p>
             </div>
           </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen relative scroll-smooth bg-gradient-to-br from-[#1a1b4b] to-[#121336]">
        <div className="w-full h-full">
          
          {screen === 'dashboard' && (
            <Dashboard 
              user={userProfile} 
              dailyLogs={dailyLogs}
              onLogMeal={() => setScreen('meal-log')}
              onViewWorkout={() => setScreen('workout-tab')}
            />
          )}

          {screen === 'meal-log' && (
            <div className="max-w-2xl mx-auto">
              <MealLogger 
                userProfile={userProfile}
                onSave={handleSaveMeal}
                onCancel={() => setScreen('dashboard')}
              />
            </div>
          )}

          {screen === 'workout-tab' && (
            <WorkoutPlanView 
              user={userProfile}
              dailyLogs={dailyLogs}
              currentWorkout={currentWorkout}
              onSetWorkout={setCurrentWorkout}
              onUpdateWorkout={setCurrentWorkout}
            />
          )}

          {screen === 'progress' && (
            <ProgressView 
              user={userProfile}
              onUpdateWeight={handleUpdateWeight}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;