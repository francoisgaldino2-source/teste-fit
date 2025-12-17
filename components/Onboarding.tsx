import React, { useState } from 'react';
import { UserProfile, Gender, ActivityLevel, Goal } from '../types';
import { Button } from './Button';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    name: '',
    age: 25,
    height: 170,
    weight: 70,
    targetWeight: 65,
    gender: Gender.MALE,
    activityLevel: ActivityLevel.MODERATE,
    goal: Goal.LOSE,
    dietaryRestrictions: ''
  });

  const updateField = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const finish = () => {
    // Basic Harris-Benedict Calculation (Miffin-St Jeor is better, using that)
    const { weight, height, age, gender, activityLevel, goal } = formData as UserProfile;
    
    let bmr = 0;
    if (gender === Gender.MALE) {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    let multiplier = 1.2;
    switch (activityLevel) {
      case ActivityLevel.SEDENTARY: multiplier = 1.2; break;
      case ActivityLevel.LIGHT: multiplier = 1.375; break;
      case ActivityLevel.MODERATE: multiplier = 1.55; break;
      case ActivityLevel.VERY: multiplier = 1.725; break;
      case ActivityLevel.EXTRA: multiplier = 1.9; break;
    }

    const tdee = Math.round(bmr * multiplier);
    
    let targetCalories = tdee;
    if (goal === Goal.LOSE) targetCalories -= 500;
    else if (goal === Goal.GAIN) targetCalories += 300;

    // Basic Macros Split (40/30/30)
    const protein = Math.round((targetCalories * 0.30) / 4);
    const fat = Math.round((targetCalories * 0.30) / 9);
    const carbs = Math.round((targetCalories * 0.40) / 4);

    const fullProfile: UserProfile = {
      ...(formData as UserProfile),
      startWeight: weight,
      weightHistory: [{ date: new Date().toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'}), weight: weight }],
      tdee,
      targetCalories,
      macros: { protein, fat, carbs }
    };

    onComplete(fullProfile);
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold">Olá! Vamos começar.</h2>
            <p className="text-purple-200">Como você gostaria de ser chamado?</p>
            <input 
              type="text" 
              className="w-full bg-white/10 border border-purple-500/30 rounded-xl p-4 text-white focus:outline-none focus:border-cyan-400"
              placeholder="Seu nome"
              value={formData.name}
              onChange={(e) => updateField('name', e.target.value)}
            />
             <div className="space-y-4">
               <p className="text-purple-200">Qual seu sexo biológico?</p>
               <div className="flex gap-2">
                 {[Gender.MALE, Gender.FEMALE].map((g) => (
                   <button 
                    key={g}
                    onClick={() => updateField('gender', g)}
                    className={`flex-1 p-3 rounded-xl border ${formData.gender === g ? 'bg-cyan-500 border-cyan-500 text-white' : 'border-purple-500/30 text-purple-300'}`}
                   >
                     {g}
                   </button>
                 ))}
               </div>
             </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Medidas Corporais</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-purple-300">Idade</label>
                <input type="number" value={formData.age} onChange={(e) => updateField('age', Number(e.target.value))} className="w-full bg-white/10 p-4 rounded-xl mt-1" />
              </div>
              <div>
                <label className="text-sm text-purple-300">Altura (cm)</label>
                <input type="number" value={formData.height} onChange={(e) => updateField('height', Number(e.target.value))} className="w-full bg-white/10 p-4 rounded-xl mt-1" />
              </div>
              <div>
                <label className="text-sm text-purple-300">Peso Atual (kg)</label>
                <input type="number" value={formData.weight} onChange={(e) => updateField('weight', Number(e.target.value))} className="w-full bg-white/10 p-4 rounded-xl mt-1" />
              </div>
              <div>
                <label className="text-sm text-purple-300">Peso Meta (kg)</label>
                <input type="number" value={formData.targetWeight} onChange={(e) => updateField('targetWeight', Number(e.target.value))} className="w-full bg-white/10 p-4 rounded-xl mt-1" />
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Estilo de Vida</h2>
            <div>
              <label className="text-sm text-purple-300 mb-2 block">Nível de Atividade</label>
              <select 
                value={formData.activityLevel} 
                onChange={(e) => updateField('activityLevel', e.target.value)}
                className="w-full bg-white/10 p-4 rounded-xl text-white border-none"
              >
                {Object.values(ActivityLevel).map(l => <option key={l} value={l} className="text-black">{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-purple-300 mb-2 block">Objetivo Principal</label>
              <div className="space-y-2">
                {Object.values(Goal).map(g => (
                   <button 
                   key={g}
                   onClick={() => updateField('goal', g)}
                   className={`w-full p-4 rounded-xl border text-left transition-colors ${formData.goal === g ? 'bg-purple-600 border-purple-500 text-white' : 'bg-white/5 border-purple-500/20 text-purple-300'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 4:
         return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Restrições Alimentares</h2>
            <p className="text-purple-200">Possui alguma alergia ou dieta específica? (Ex: Vegano, sem glúten, lactose)</p>
            <textarea 
              className="w-full bg-white/10 border border-purple-500/30 rounded-xl p-4 text-white focus:outline-none focus:border-cyan-400 h-32"
              placeholder="Digite aqui..."
              value={formData.dietaryRestrictions}
              onChange={(e) => updateField('dietaryRestrictions', e.target.value)}
            />
          </div>
         );
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 bg-gradient-to-br from-[#1a1b4b] to-[#2e1a4b]">
      <div className="flex-1 flex flex-col justify-center">
        {renderStep()}
      </div>
      
      <div className="mt-8 flex gap-4">
        {step > 1 && (
          <Button variant="secondary" onClick={prevStep} className="w-1/3">
            Voltar
          </Button>
        )}
        <Button onClick={step === 4 ? finish : nextStep} className="flex-1">
          {step === 4 ? 'Finalizar Perfil' : 'Próximo'}
        </Button>
      </div>
    </div>
  );
};