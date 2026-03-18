/**
* @license
* SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Shield, Crown, BookOpen, Palette, Compass, Heart, HandHelping, Laugh, ChevronRight, XCircle, Timer, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- CONFIGURATION ---
const BOT_TOKEN = "8260200134:AAFlf6xMu9DAYAKWDJVoLFczYRRzWVqijnY";
const CHAT_ID = "6789535208";

interface Archetype {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  color: string;
}

const ARCHETYPES: Archetype[] = [
  { id: 'warrior', name: 'Warrior', icon: <Shield className="w-8 h-8" />, description: 'Strong, determined, never gives up', color: 'bg-red-500' },
  { id: 'leader', name: 'Leader', icon: <Crown className="w-8 h-8" />, description: 'Leads, controls, guides others', color: 'bg-yellow-500' },
  { id: 'sage', name: 'Sage', icon: <BookOpen className="w-8 h-8" />, description: 'Wise, loves learning, deep understanding', color: 'bg-blue-500' },
  { id: 'creator', name: 'Creator', icon: <Palette className="w-8 h-8" />, description: 'Creative, rich imagination', color: 'bg-purple-500' },
  { id: 'explorer', name: 'Explorer', icon: <Compass className="w-8 h-8" />, description: 'Loves exploring, curious, values experiences', color: 'bg-green-500' },
  { id: 'lover', name: 'Lover', icon: <Heart className="w-8 h-8" />, description: 'Emotional, connection, values relationships', color: 'bg-pink-500' },
  { id: 'caregiver', name: 'Caregiver', icon: <HandHelping className="w-8 h-8" />, description: 'Caring, helpful, looks after others', color: 'bg-orange-500' },
  { id: 'jester', name: 'Jester', icon: <Laugh className="w-8 h-8" />, description: 'Humorous, fun, makes everyone laugh', color: 'bg-indigo-500' },
];

interface Question {
  id: number;
  prompt: string;
  correctAnswer: string;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    prompt: "Mở bài - Câu 1: Paraphrase lại ý chính của đề bài: Nhiều người cho rằng giáo dục đại học nên được cung cấp hoàn toàn miễn phí cho tất cả sinh viên.",
    correctAnswer: "It is argued that higher education should be provided completely free of charge to all students."
  },
  {
    id: 2,
    prompt: "Mở bài - Câu 2: Nêu rõ ràng quan điểm (Không đồng ý) và 2 lý do: Tôi hoàn toàn không đồng ý với nhận định này vì nó sẽ đặt một gánh nặng tài chính khổng lồ lên chính phủ và làm giảm đáng kể chất lượng giáo dục nói chung.",
    correctAnswer: "I completely disagree with this statement because it would place an enormous financial burden on the government and significantly reduce the overall quality of education."
  },
  {
    id: 3,
    prompt: "Thân bài 1 - Câu 1: Nêu trực tiếp luận điểm 1: Lý do chính khiến tôi giữ quan điểm này là việc tài trợ cho giáo dục đại học miễn phí đòi hỏi ngân sách quốc gia khổng lồ.",
    correctAnswer: "The primary reason why I hold this view is that funding free tertiary education requires massive national budgets."
  },
  {
    id: 4,
    prompt: "Thân bài 1 - Câu 2: Giải thích nguyên nhân luận điểm 1: Điều này là do các trường đại học cần nguồn vốn lớn để duy trì cơ sở vật chất hiện đại, nâng cấp phòng thí nghiệm và trả lương cho các giáo sư trình độ cao.",
    correctAnswer: "This is because universities need substantial capital to maintain modern facilities, upgrade laboratories, and pay salaries for highly qualified professors."
  },
  {
    id: 5,
    prompt: "Thân bài 1 - Câu 3: Đưa ra ví dụ thực tế 1: Một ví dụ điển hình cho điều này là nếu một nước đang phát triển xóa bỏ học phí, chính phủ có thể phải tăng thuế mạnh đối với người dân hoặc cắt giảm tài trợ cho các lĩnh vực quan trọng khác như y tế và cơ sở hạ tầng công cộng.",
    correctAnswer: "A prime example of this is that if a developing country abolishes tuition fees, the government might have to drastically raise taxes on its citizens or cut funding for other critical sectors like healthcare and public infrastructure."
  },
  {
    id: 6,
    prompt: "Thân bài 1 - Câu 4: Chốt lại hệ quả 1: Do đó, rõ ràng là chính sách miễn học phí toàn dân là không bền vững về mặt kinh tế đối với hầu hết các quốc gia.",
    correctAnswer: "Therefore, it is clear that a universal free tuition policy is economically unsustainable for most nations."
  },
  {
    id: 7,
    prompt: "Thân bài 2 - Câu 1: Nêu trực tiếp luận điểm 2: Một yếu tố quan trọng khác cần xem xét là việc làm cho trường đại học dễ tiếp cận mà không tốn kém chi phí tài chính có thể dẫn đến sự suy giảm các tiêu chuẩn giáo dục.",
    correctAnswer: "Another significant factor to consider is that making university accessible without any financial cost could lead to a decline in educational standards."
  },
  {
    id: 8,
    prompt: "Thân bài 2 - Câu 2: Giải thích cụ thể hơn luận điểm 2: Cụ thể, khi sinh viên không phải đầu tư tiền của chính mình, họ có thể thiếu động lực học tập chăm chỉ, dẫn đến các giảng đường đông đúc chứa đầy những người học thiếu cam kết.",
    correctAnswer: "Specifically, when students do not have to invest their own money, they may lack the motivation to study hard, resulting in overcrowded lecture halls filled with uncommitted learners."
  },
  {
    id: 9,
    prompt: "Thân bài 2 - Câu 3: Đưa ra ví dụ thực tế 2: Ví dụ, ở một số hệ thống giáo dục có học phí bằng không, các trường đại học thường phải vật lộn với tỷ lệ bỏ học cao và sự hỗ trợ cá nhân hóa hạn chế từ các giảng viên.",
    correctAnswer: "For instance, in several educational systems with zero tuition fees, universities often struggle with high dropout rates and limited personalized support from lecturers."
  },
  {
    id: 10,
    prompt: "Thân bài 2 - Câu 4: Nêu tác động của ví dụ 2: Điều này dẫn đến một tình huống mà thị trường lao động trở nên bão hòa với những sinh viên tốt nghiệp thiếu kỹ năng thực tế, cuối cùng làm giảm giá trị của chính bằng đại học.",
    correctAnswer: "This leads to a situation where the labor market becomes saturated with graduates who lack practical skills, ultimately devaluing the university degree itself."
  },
  {
    id: 11,
    prompt: "Kết bài - Câu 1: Khẳng định lại quan điểm và tóm tắt 2 lý do: Tóm lại, tôi kiên định giữ quan điểm này do áp lực kinh tế nghiêm trọng mà nó đặt lên các nền kinh tế quốc gia và sự suy thoái tiềm ẩn của chất lượng học thuật.",
    correctAnswer: "In conclusion, I firmly hold this view due to the severe economic pressure it places on national economies and the potential degradation of academic quality."
  },
  {
    id: 12,
    prompt: "Kết bài - Câu 2: Đưa ra lời khuyên: Người ta khuyến nghị rằng các chính phủ thay vào đó nên cung cấp các học bổng có mục tiêu và hỗ trợ tài chính chỉ cho những sinh viên kém may mắn nhưng có năng khiếu học thuật.",
    correctAnswer: "It is recommended that governments should instead offer targeted scholarships and financial aid only to underprivileged but academically gifted students."
  }
];

type AppState = 'WELCOME' | 'QUIZ' | 'COMPLETION' | 'SUBMITTED';

export default function App() {
  const [state, setState] = useState<AppState>('WELCOME');
  const [name, setName] = useState('');
  const [selectedArchetype, setSelectedArchetype] = useState<Archetype | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [finalResults, setFinalResults] = useState<{ correct: number; score10: string } | null>(null);

  // Review logic states
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewTimer, setReviewTimer] = useState(0);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const hasSubmittedRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // --- FULLSCREEN LOGIC ---
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && state === 'QUIZ') {
        alert("You exited full-screen. The quiz has been reset for security.");
        resetQuiz();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [state]);

  // --- REVIEW TIMER LOGIC ---
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isReviewing && reviewTimer > 0) {
      interval = setInterval(() => {
        setReviewTimer(prev => prev - 1);
      }, 1000);
    } else if (isReviewing && reviewTimer === 0) {
      handleAutoAdvance();
    }
    return () => clearInterval(interval);
  }, [isReviewing, reviewTimer]);

  const resetQuiz = () => {
    setState('WELCOME');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setFinalResults(null);
    setIsReviewing(false);
    setReviewTimer(0);
    setIsCorrect(null);
  };

  const startQuiz = async () => {
    if (!name.trim() || !selectedArchetype) {
      setError("Please enter your name and select an archetype.");
      return;
    }
    setError(null);

    try {
      if (containerRef.current) {
        await containerRef.current.requestFullscreen();
      }
      setState('QUIZ');
    } catch (err) {
      console.error("Fullscreen request failed", err);
      setState('QUIZ');
    }
  };

  const handleInputChange = (value: string) => {
    if (isReviewing) return;
    setAnswers(prev => ({ ...prev, [QUESTIONS[currentQuestionIndex].id]: value }));
  };

  const normalize = (str: string) => {
    return str
      .toLowerCase()
      .trim()
      .replace(/[.]{2,}$/, '') // Remove trailing ellipses (2 or more dots)
      .replace(/\.$/, ''); // Remove single trailing dot
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isReviewing) return;
      
      const userAnswer = answers[QUESTIONS[currentQuestionIndex].id] || "";
      if (!userAnswer.trim()) return;

      submitAnswer();
    }
  };

  const submitAnswer = () => {
    const currentQ = QUESTIONS[currentQuestionIndex];
    const userAnswer = normalize(answers[currentQ.id] || "");
    const correctAnswer = normalize(currentQ.correctAnswer);
    
    const correct = userAnswer === correctAnswer;
    setIsCorrect(correct);
    setIsReviewing(true);
    setReviewTimer(5);
  };

  const handleAutoAdvance = () => {
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setIsReviewing(false);
      setIsCorrect(null);
    } else {
      calculateResults();
    }
  };

  const calculateResults = () => {
    let correctCount = 0;
    QUESTIONS.forEach(q => {
      const userAnswer = normalize(answers[q.id] || "");
      const correctAnswer = normalize(q.correctAnswer);
      if (userAnswer === correctAnswer) {
        correctCount++;
      }
    });

    const score10 = ((correctCount * 10) / 12).toFixed(1);
    setFinalResults({ correct: correctCount, score10 });
    setState('COMPLETION');
    
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const submitToTelegram = async () => {
    if (!finalResults || isSubmitting) return;
    setIsSubmitting(true);

    const message = `✍️ FULL ESSAY TYPING Submitted!
Name: ${name}
Archetype: ${selectedArchetype?.name}
Correct: ${finalResults.correct}/12
Final Score: ${finalResults.score10}/10`;

    try {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: message,
        }),
      });
      setState('SUBMITTED');
    } catch (err) {
      console.error("Telegram submission failed", err);
      setError("Failed to submit results to Telegram. Please check configuration.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (state === 'COMPLETION' && !hasSubmittedRef.current) {
      hasSubmittedRef.current = true;
      submitToTelegram();
    }
    if (state === 'WELCOME') {
      hasSubmittedRef.current = false;
    }
  }, [state, finalResults]);

  const currentQuestion = QUESTIONS[currentQuestionIndex];
  const progress = ((currentQuestionIndex + (isReviewing ? 1 : 0)) / QUESTIONS.length) * 100;

  return (
    <div ref={containerRef} className="min-h-screen bg-[#0a0b1e] text-white font-sans selection:bg-purple-500/30 overflow-hidden flex flex-col items-center justify-center p-4">
      <AnimatePresence mode="wait">
        {state === 'WELCOME' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-4xl bg-[#1a1c3d] p-8 rounded-3xl border border-white/10 shadow-2xl"
          >
            <div className="text-center mb-8">
              <h1 className="text-4xl font-black bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2">
                ESSAY TYPING MASTER
              </h1>
              <p className="text-gray-400">Master your academic writing templates through active typing</p>
            </div>

            <div className="space-y-8">
              <div className="max-w-md mx-auto">
                <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Your Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full bg-[#0a0b1e] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-4 uppercase tracking-wider text-center">Select Your Archetype</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {ARCHETYPES.map((arch) => (
                    <button
                      key={arch.id}
                      onClick={() => setSelectedArchetype(arch)}
                      className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all text-center group ${
                        selectedArchetype?.id === arch.id
                          ? 'border-purple-500 bg-purple-500/20'
                          : 'border-white/5 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${arch.color} bg-opacity-20 text-white`}>
                        {arch.icon}
                      </div>
                      <h4 className="font-bold text-lg mb-1">{arch.name}</h4>
                      <p className="text-xs text-gray-400 leading-tight">{arch.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 p-3 rounded-lg border border-red-400/20 max-w-md mx-auto">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div className="max-w-md mx-auto">
                <button
                  onClick={startQuiz}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 py-4 rounded-xl font-black text-lg shadow-lg shadow-purple-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {selectedArchetype ? `START TRAINING AS ${selectedArchetype.name.toUpperCase()}` : 'CHOOSE AN ARCHETYPE'}
                </button>
              </div>
            </div>
            
            <footer className="mt-12 pt-8 border-t border-white/5 text-center text-gray-500 text-xs uppercase tracking-widest">
              © 2024 Essay Typing Master • All Rights Reserved
            </footer>
          </motion.div>
        )}

        {state === 'QUIZ' && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full max-w-5xl flex flex-col h-full max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6 bg-[#1a1c3d] p-4 rounded-2xl border border-white/10">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${selectedArchetype?.color} bg-opacity-20 text-white`}>
                  {selectedArchetype?.icon}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{name} <span className="text-purple-400 text-sm font-normal ml-2">({selectedArchetype?.name})</span></h3>
                  <p className="text-xs text-gray-400 uppercase tracking-widest">Question {currentQuestionIndex + 1} of {QUESTIONS.length}</p>
                </div>
              </div>
              <div className="text-right hidden sm:block">
                <div className="text-xl font-mono font-black text-purple-400">
                  TYPING PHASE
                </div>
                <p className="text-xs text-gray-400 uppercase tracking-widest">Mode</p>
              </div>
            </div>

            {/* Feedback Panel */}
            <AnimatePresence>
              {isReviewing && (
                <motion.div
                  initial={{ opacity: 0, y: -20, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -20, height: 0 }}
                  className="mb-6 overflow-hidden"
                >
                  <div className={`p-6 rounded-2xl border ${isCorrect ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'} flex flex-col items-center text-center space-y-3`}>
                    <div className="flex items-center gap-3">
                      {isCorrect ? (
                        <CheckCircle2 className="text-green-500 w-10 h-10" />
                      ) : (
                        <XCircle className="text-red-500 w-10 h-10" />
                      )}
                      <h2 className={`text-2xl font-black ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                        {isCorrect ? 'EXCELLENT!' : 'NOT QUITE...'}
                      </h2>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Correct Answer:</p>
                      <p className="text-xl font-medium text-green-400 leading-relaxed">
                        {currentQuestion.correctAnswer}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10">
                      <Timer size={14} className="text-purple-400" />
                      <span className="text-sm font-mono font-bold text-purple-400">
                        Reviewing for {reviewTimer}s...
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quiz Area */}
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <div className="flex flex-col items-center space-y-6 py-4">
                <motion.div
                  key={currentQuestionIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="w-full max-w-3xl space-y-6"
                >
                  <div className="text-center space-y-4">
                    <span className="px-4 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-bold border border-purple-500/30">
                      Translate to English
                    </span>
                    <h2 className="text-2xl md:text-3xl font-bold leading-tight text-gray-200">
                      {currentQuestion.prompt}
                    </h2>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <label className="block text-sm font-medium text-gray-400 uppercase tracking-wider">Your Answer:</label>
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Press ENTER to submit</span>
                    </div>
                    <textarea
                      ref={textareaRef}
                      autoFocus
                      disabled={isReviewing}
                      onKeyDown={handleKeyPress}
                      value={answers[currentQuestion.id] || ""}
                      onChange={(e) => handleInputChange(e.target.value)}
                      placeholder="Type the full English sentence here..."
                      className={`w-full bg-[#0a0b1e] border-2 rounded-2xl px-6 py-5 text-xl focus:outline-none transition-all min-h-[160px] resize-none shadow-inner ${
                        isReviewing 
                          ? (isCorrect ? 'border-green-500/50 text-green-200 opacity-80' : 'border-red-500/50 text-red-200 opacity-80') 
                          : 'border-white/10 focus:border-purple-500'
                      }`}
                    />
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Footer Progress */}
            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                />
              </div>
              <div className="flex justify-between mt-2">
                <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">
                  Progress: {Math.round(progress)}%
                </p>
                <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">
                  {currentQuestionIndex + 1} / {QUESTIONS.length}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {(state === 'COMPLETION' || state === 'SUBMITTED') && (
          <motion.div
            key="completion"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 w-full max-w-2xl"
          >
            <div className="w-24 h-24 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8">
              <Trophy size={48} />
            </div>
            
            <div className="space-y-2">
              <h1 className="text-5xl font-black tracking-tight">Mastery Achieved, {name}!</h1>
              <p className="text-gray-400 text-xl">Your essay typing session has been recorded.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-12">
              <div className="bg-[#1a1c3d] p-8 rounded-3xl border border-white/10 flex flex-col items-center justify-center space-y-2">
                <span className="text-gray-400 uppercase text-xs tracking-widest font-bold">Accuracy</span>
                <div className="text-4xl font-black text-purple-400">{finalResults?.correct}/12</div>
                <span className="text-gray-500 text-sm">Correct Sentences</span>
              </div>
              <div className="bg-[#1a1c3d] p-8 rounded-3xl border border-white/10 flex flex-col items-center justify-center space-y-2">
                <span className="text-gray-400 uppercase text-xs tracking-widest font-bold">Final Score</span>
                <div className="text-4xl font-black text-pink-500">{finalResults?.score10}/10</div>
                <span className="text-gray-500 text-sm">10-Point Scale</span>
              </div>
            </div>

            <div className="pt-8 flex flex-col items-center gap-4">
              {state === 'SUBMITTED' && (
                <div className="flex items-center gap-2 text-green-400 bg-green-400/10 px-4 py-2 rounded-full border border-green-400/20">
                  <CheckCircle2 size={16} />
                  <span className="text-sm font-bold uppercase tracking-wider">Results sent to Telegram</span>
                </div>
              )}
              <button
                onClick={resetQuiz}
                className="bg-white/5 hover:bg-white/10 text-white px-8 py-3 rounded-xl font-bold transition-all"
              >
                RESTART TRAINING
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.5);
        }
      `}} />
    </div>
  );
}
