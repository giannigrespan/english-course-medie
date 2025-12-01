import React, { useState } from 'react';
import { TOPICS } from './constants';
import { LessonTopic } from './types';
import { LessonView } from './components/LessonView';
import { Card } from './components/Card';
import { Button } from './components/Button';
import { Sparkles, Trophy, Star } from 'lucide-react';

const App: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState<LessonTopic | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-indigo-900 tracking-tight">EnglishQuest</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-amber-50 rounded-full border border-amber-100">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-bold text-amber-800">Livello 1</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!selectedTopic ? (
          <div className="animate-fadeIn">
            <div className="mb-8 text-center sm:text-left">
              <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Ciao! 👋 Cosa vuoi imparare oggi?</h2>
              <p className="text-lg text-slate-500">Scegli una missione e inizia la tua avventura in inglese.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {TOPICS.map((topic) => (
                <Card 
                  key={topic.id} 
                  hoverEffect 
                  onClick={() => setSelectedTopic(topic)}
                  className="p-6 flex flex-col h-full border-2 border-transparent hover:border-indigo-100"
                >
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-4xl">{topic.icon}</span>
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide 
                      ${topic.difficulty === 'Principiante' ? 'bg-green-100 text-green-700' : 
                        topic.difficulty === 'Intermedio' ? 'bg-blue-100 text-blue-700' : 
                        'bg-purple-100 text-purple-700'}`}>
                      {topic.difficulty}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">{topic.title}</h3>
                  <p className="text-slate-500 text-sm mb-6 flex-1">{topic.description}</p>
                  <Button variant="outline" className="w-full group">
                    Inizia Lezione
                    <Star className="w-4 h-4 ml-2 text-indigo-400 group-hover:text-indigo-600 fill-current" />
                  </Button>
                </Card>
              ))}
            </div>

            {/* Gamification Banner */}
            <div className="mt-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="text-2xl font-bold mb-2">L'AI è il tuo nuovo Tutor! 🤖</h3>
                  <p className="text-indigo-100 max-w-lg">
                    Con Gemini puoi fare pratica di conversazione illimitata. Non essere timido, prova a parlare!
                  </p>
                </div>
                <div className="flex-shrink-0 bg-white/20 backdrop-blur-sm p-4 rounded-2xl border border-white/30 text-center">
                  <span className="block text-3xl font-bold">Free</span>
                  <span className="text-xs uppercase tracking-wider opacity-80">Accesso Illimitato</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <LessonView 
            topic={selectedTopic} 
            onBack={() => setSelectedTopic(null)} 
          />
        )}
      </main>
    </div>
  );
};

export default App;