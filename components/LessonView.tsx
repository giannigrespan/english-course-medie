import React, { useState, useEffect, useRef } from 'react';
import { LessonTopic, LessonContent, QuizQuestion, ChatMessage } from '../types';
import { GeminiService } from '../services/geminiService';
import { Button } from './Button';
import { Card } from './Card';
import { BookOpen, CheckCircle, MessageCircle, ArrowRight, RefreshCw, Send, Volume2 } from 'lucide-react';
import { Chat } from '@google/genai';

interface LessonViewProps {
  topic: LessonTopic;
  onBack: () => void;
}

type Tab = 'theory' | 'quiz' | 'chat';

export const LessonView: React.FC<LessonViewProps> = ({ topic, onBack }) => {
  const [activeTab, setActiveTab] = useState<Tab>('theory');
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState<LessonContent | null>(null);
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  
  // Quiz State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadLessonData();
  }, [topic]);

  useEffect(() => {
    if (activeTab === 'chat' && !chatSession) {
      initializeChat();
    }
  }, [activeTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadLessonData = async () => {
    setLoading(true);
    try {
      const lessonData = await GeminiService.getLessonContent(topic.title);
      setContent(lessonData);
      const quizData = await GeminiService.getQuiz(topic.title);
      setQuiz(quizData);
    } catch (error) {
      console.error(error);
      alert("Ops! Qualcosa è andato storto nel caricamento della lezione. Riprova.");
    } finally {
      setLoading(false);
    }
  };

  const initializeChat = async () => {
    const session = GeminiService.createChatSession();
    setChatSession(session);
    setChatLoading(true);
    try {
      // Initial greeting
      const response = await session.sendMessage({ message: `Ciao! Sono uno studente e voglio imparare: ${topic.title}. Inizia la conversazione in inglese.` });
      setMessages([{ role: 'model', text: response.text || "Hello! Ready to learn?" }]);
    } catch (e) {
      console.error(e);
    } finally {
      setChatLoading(false);
    }
  };

  const handleQuizAnswer = (optionIndex: number) => {
    if (showResult) return;
    setSelectedOption(optionIndex);
    setShowResult(true);
    if (optionIndex === quiz[currentQuestionIdx].correctAnswerIndex) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    setSelectedOption(null);
    setShowResult(false);
    if (currentQuestionIdx < quiz.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      // Quiz finished logic could go here
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !chatSession) return;
    
    const userMsg = inputMessage;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInputMessage('');
    setChatLoading(true);

    try {
      const result = await chatSession.sendMessage({ message: userMsg });
      setMessages(prev => [...prev, { role: 'model', text: result.text || "Sorry, I didn't catch that." }]);
    } catch (error) {
      console.error(error);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[500px] animate-pulse">
        <div className="h-16 w-16 bg-indigo-200 rounded-full mb-4"></div>
        <div className="h-6 w-48 bg-slate-200 rounded mb-2"></div>
        <div className="h-4 w-32 bg-slate-200 rounded"></div>
        <p className="mt-8 text-slate-500">Il Prof. Gemini sta preparando la lezione...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={onBack}>← Torna</Button>
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <span className="text-3xl">{topic.icon}</span> {topic.title}
        </h2>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl mb-6">
        {[
          { id: 'theory', label: 'Teoria', icon: BookOpen },
          { id: 'quiz', label: 'Quiz', icon: CheckCircle },
          { id: 'chat', label: 'Conversazione', icon: MessageCircle },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold text-sm transition-all ${
              activeTab === tab.id 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto pb-10">
        
        {/* THEORY TAB */}
        {activeTab === 'theory' && content && (
          <div className="space-y-6 animate-fadeIn">
            <Card className="p-6 md:p-8">
              <h3 className="text-xl font-bold text-slate-800 mb-4">La Lezione di Oggi</h3>
              <div className="prose prose-indigo prose-lg max-w-none text-slate-600">
                 {/* Simple rendering of markdown-like bolding since we don't have a full md parser */}
                 {content.theoryMarkdown.split('\n').map((line, i) => (
                   <p key={i} className="mb-2">
                     {line.startsWith('#') ? <span className="block text-lg font-bold text-indigo-700 mt-4">{line.replace(/#/g, '')}</span> : 
                      line.startsWith('-') ? <span className="block ml-4">• {line.substring(1)}</span> :
                      line}
                   </p>
                 ))}
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.vocabulary.map((item, idx) => (
                <Card key={idx} className="p-4 bg-amber-50 border-amber-100">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-lg text-amber-800">{item.word}</h4>
                    <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded-full font-bold">Vocab</span>
                  </div>
                  <p className="text-sm text-slate-600 italic mb-1">"{item.definition}"</p>
                  <p className="text-sm font-bold text-slate-500">= {item.translation}</p>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* QUIZ TAB */}
        {activeTab === 'quiz' && quiz.length > 0 && (
          <div className="max-w-2xl mx-auto animate-fadeIn">
            <div className="flex justify-between items-center mb-4 text-slate-500 text-sm font-bold">
              <span>Domanda {currentQuestionIdx + 1} di {quiz.length}</span>
              <span>Punteggio: {score}</span>
            </div>
            
            <Card className="p-8">
              <h3 className="text-xl font-bold text-slate-800 mb-6">{quiz[currentQuestionIdx].question}</h3>
              
              <div className="space-y-3">
                {quiz[currentQuestionIdx].options.map((option, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === quiz[currentQuestionIdx].correctAnswerIndex;
                  const showCorrectness = showResult && isCorrect;
                  const showError = showResult && isSelected && !isCorrect;

                  let btnClass = "w-full text-left p-4 rounded-xl border-2 transition-all font-medium ";
                  
                  if (showResult) {
                    if (isCorrect) btnClass += "bg-green-100 border-green-500 text-green-800";
                    else if (isSelected) btnClass += "bg-red-50 border-red-300 text-red-800 opacity-70";
                    else btnClass += "border-slate-100 text-slate-400";
                  } else {
                    if (isSelected) btnClass += "border-indigo-500 bg-indigo-50 text-indigo-700";
                    else btnClass += "border-slate-100 hover:border-indigo-200 hover:bg-slate-50 text-slate-700";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleQuizAnswer(idx)}
                      disabled={showResult}
                      className={btnClass}
                    >
                      <div className="flex items-center justify-between">
                        <span>{option}</span>
                        {showCorrectness && <CheckCircle className="w-5 h-5 text-green-600" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {showResult && (
                <div className="mt-6 pt-6 border-t border-slate-100 animate-fadeIn">
                  <div className={`p-4 rounded-lg mb-4 ${selectedOption === quiz[currentQuestionIdx].correctAnswerIndex ? 'bg-green-50 text-green-800' : 'bg-orange-50 text-orange-800'}`}>
                    <p className="font-bold mb-1">{selectedOption === quiz[currentQuestionIdx].correctAnswerIndex ? 'Ben fatto! 🎉' : 'Quasi... 😅'}</p>
                    <p className="text-sm">{quiz[currentQuestionIdx].explanation}</p>
                  </div>
                  
                  <div className="flex justify-end">
                    {currentQuestionIdx < quiz.length - 1 ? (
                      <Button onClick={nextQuestion}>Prossima Domanda <ArrowRight className="w-4 h-4 ml-2" /></Button>
                    ) : (
                      <div className="text-center w-full">
                        <p className="font-bold text-indigo-600 mb-2">Quiz Completato!</p>
                        <Button onClick={() => window.location.reload()} variant="outline">Ricomincia Lezione</Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* CHAT TAB */}
        {activeTab === 'chat' && (
          <div className="h-[600px] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
            <div className="bg-indigo-600 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">🤖</div>
                <div>
                  <h3 className="font-bold">Prof. Gemini</h3>
                  <p className="text-xs text-indigo-200">Il tuo tutor personale</p>
                </div>
              </div>
              <Button size="sm" variant="ghost" className="text-white hover:bg-white/10" onClick={() => initializeChat()}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`
                    max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed
                    ${msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-br-none' 
                      : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'}
                  `}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-bl-none shadow-sm flex gap-2">
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-slate-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Scrivi in inglese..."
                  className="flex-1 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <Button onClick={sendMessage} disabled={chatLoading || !inputMessage.trim()}>
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};