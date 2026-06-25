import React, { useState, useEffect } from "react";
import { 
  X, 
  Sparkles, 
  BrainCircuit, 
  Layers, 
  CheckCircle, 
  XCircle, 
  ChevronRight, 
  RotateCcw,
  Sparkle,
  Loader2,
  ChevronLeft
} from "lucide-react";
import { api } from "../services/api.js";
import { toast } from "sonner";

interface StudyModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfId: string;
  pdfName: string;
  pdfTextContext: string;
}

export const StudyModal: React.FC<StudyModalProps> = ({ isOpen, onClose, pdfId, pdfName, pdfTextContext }) => {
  const [studyMode, setStudyMode] = useState<"quiz" | "flashcards" | null>(null);
  const [loading, setLoading] = useState(false);

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Flashcards state
  const [flashcards, setFlashcards] = useState<any[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStudyMode(null);
      setQuizQuestions([]);
      setFlashcards([]);
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setAnswered(false);
      setScore(0);
      setQuizFinished(false);
      setCurrentCardIndex(0);
      setIsFlipped(false);
    }
  }, [isOpen, pdfId]);

  if (!isOpen) return null;

  // Generate Quiz
  const handleStartQuiz = async () => {
    setLoading(true);
    setStudyMode("quiz");
    try {
      const res = await api.post("/ai/quiz", { text: pdfTextContext });
      if (res.data.quiz && res.data.quiz.length > 0) {
        setQuizQuestions(res.data.quiz);
      } else {
        toast.error("Failed to extract quiz questions. Try again.");
        setStudyMode(null);
      }
    } catch (err) {
      toast.error("AI quiz generation failed.");
      setStudyMode(null);
    } finally {
      setLoading(false);
    }
  };

  // Generate Flashcards
  const handleStartFlashcards = async () => {
    setLoading(true);
    setStudyMode("flashcards");
    try {
      const res = await api.post("/ai/flashcards", { text: pdfTextContext });
      if (res.data && res.data.length > 0) {
        setFlashcards(res.data);
      } else {
        toast.error("Failed to extract study cards.");
        setStudyMode(null);
      }
    } catch (err) {
      toast.error("AI flashcards generation failed.");
      setStudyMode(null);
    } finally {
      setLoading(false);
    }
  };

  // Quiz: handle selecting an option
  const handleSelectOption = (option: string) => {
    if (answered) return;
    setSelectedAnswer(option);
    setAnswered(true);
    
    const correct = option === quizQuestions[currentQuestionIndex].correctAnswer;
    if (correct) {
      setScore(score + 1);
      toast.success("Correct Answer!", { duration: 1500 });
    } else {
      toast.error("Incorrect Answer.", { duration: 1500 });
    }
  };

  // Quiz: next question
  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setAnswered(false);
    if (currentQuestionIndex + 1 < quizQuestions.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setQuizFinished(true);
    }
  };

  // Quiz: restart
  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswered(false);
    setScore(0);
    setQuizFinished(false);
  };

  // Flashcards: Flip card
  const handleFlipCard = () => {
    setIsFlipped(!isFlipped);
  };

  // Flashcards: Nav card
  const handleCardNav = (direction: "prev" | "next") => {
    setIsFlipped(false);
    setTimeout(() => {
      if (direction === "prev") {
        setCurrentCardIndex(Math.max(0, currentCardIndex - 1));
      } else {
        setCurrentCardIndex(Math.min(flashcards.length - 1, currentCardIndex + 1));
      }
    }, 150);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#07070d] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[80vh] animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-black/25">
          <div>
            <h3 className="font-display font-semibold text-white flex items-center gap-2 text-sm md:text-base">
              <BrainCircuit className="w-4 h-4 text-neon-cyan" />
              <span>Cognitive Study Suite</span>
            </h3>
            <p className="text-xs text-gray-500 truncate max-w-md mt-0.5">{pdfName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Inner Panel Area */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center items-center">
          
          {/* 1. Mode Selection Screen */}
          {studyMode === null && (
            <div className="text-center space-y-6 max-w-md">
              <Sparkles className="w-10 h-10 text-electric-purple mx-auto animate-pulse" />
              <div>
                <h4 className="text-lg font-display font-bold text-white">How would you like to study?</h4>
                <p className="text-xs text-gray-400 mt-2">
                  Gemini will analyze your document, summarize its details, and create interactive testing materials.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={handleStartQuiz}
                  className="p-6 text-left border border-white/10 hover:border-neon-cyan bg-white/5 hover:bg-neon-cyan/5 rounded-2xl transition-all group space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-neon-cyan/10 flex items-center justify-center text-neon-cyan group-hover:scale-110 transition-transform">
                    <BrainCircuit className="w-5 h-5" />
                  </div>
                  <h5 className="font-semibold text-white text-sm">Interactive Quiz</h5>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    Test your knowledge with 3 smart multiple-choice questions with answers & explanations.
                  </p>
                </button>

                <button
                  onClick={handleStartFlashcards}
                  className="p-6 text-left border border-white/10 hover:border-electric-purple bg-white/5 hover:bg-electric-purple/5 rounded-2xl transition-all group space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-electric-purple/10 flex items-center justify-center text-electric-purple group-hover:scale-110 transition-transform">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h5 className="font-semibold text-white text-sm">3D Flashcards</h5>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    Review definitions and question terms with custom double-sided study cards.
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* 2. Loading State */}
          {loading && (
            <div className="text-center space-y-4">
              <Loader2 className="w-10 h-10 text-neon-cyan animate-spin mx-auto" />
              <div>
                <p className="text-sm font-semibold text-white font-mono uppercase tracking-widest">Generating Content...</p>
                <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                  Gemini is digesting pages of PDF metadata to construct study models...
                </p>
              </div>
            </div>
          )}

          {/* 3. Quiz Mode */}
          {studyMode === "quiz" && !loading && quizQuestions.length > 0 && (
            <div className="w-full max-w-lg space-y-6">
              {!quizFinished ? (
                <>
                  {/* Progress Header */}
                  <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
                    <span>Question {currentQuestionIndex + 1} of {quizQuestions.length}</span>
                    <span>Score: {score}/{quizQuestions.length}</span>
                  </div>

                  {/* Question Title */}
                  <h4 className="text-base md:text-lg font-medium text-white leading-relaxed">
                    {quizQuestions[currentQuestionIndex].question}
                  </h4>

                  {/* Multiple Choice Options */}
                  <div className="grid grid-cols-1 gap-2.5">
                    {quizQuestions[currentQuestionIndex].options.map((opt: string) => {
                      const isSelected = selectedAnswer === opt;
                      const isCorrect = opt === quizQuestions[currentQuestionIndex].correctAnswer;
                      let optionStyle = "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-gray-200";

                      if (answered) {
                        if (isCorrect) {
                          optionStyle = "border-green-500 bg-green-500/10 text-green-400";
                        } else if (isSelected) {
                          optionStyle = "border-red-500 bg-red-500/10 text-red-400";
                        } else {
                          optionStyle = "border-white/5 bg-white/5 text-gray-500 opacity-60";
                        }
                      }

                      return (
                        <button
                          key={opt}
                          disabled={answered}
                          onClick={() => handleSelectOption(opt)}
                          className={`w-full p-3.5 text-left rounded-xl border text-sm font-medium transition-all flex items-center justify-between group ${optionStyle}`}
                        >
                          <span>{opt}</span>
                          {answered && isCorrect && <CheckCircle className="w-4.5 h-4.5 text-green-400" />}
                          {answered && isSelected && !isCorrect && <XCircle className="w-4.5 h-4.5 text-red-400" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation Block */}
                  {answered && (
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-xs text-gray-300 leading-relaxed animate-in fade-in slide-in-from-bottom-2 duration-200">
                      <p className="font-semibold text-neon-orange font-mono uppercase mb-1 text-[10px]">AI Explanation</p>
                      {quizQuestions[currentQuestionIndex].explanation}
                    </div>
                  )}

                  {/* Controls */}
                  {answered && (
                    <button
                      onClick={handleNextQuestion}
                      className="w-full py-3 bg-gradient-to-r from-electric-purple to-neon-cyan hover:opacity-90 text-white rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-1 shadow-lg"
                    >
                      <span>{currentQuestionIndex + 1 === quizQuestions.length ? "Finish Quiz" : "Next Question"}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </>
              ) : (
                /* Quiz Finished Summary */
                <div className="text-center py-6 space-y-6 max-w-sm mx-auto">
                  <div className="relative inline-flex p-4 bg-green-500/10 text-green-400 rounded-full border border-green-500/20">
                    <CheckCircle className="w-12 h-12" />
                  </div>
                  <div>
                    <h4 className="text-xl font-display font-bold text-white">Quiz Completed!</h4>
                    <p className="text-sm text-gray-400 mt-2">
                      You scored <span className="font-bold text-white">{score}</span> out of <span className="font-semibold">{quizQuestions.length}</span> correct answers.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setStudyMode(null)}
                      className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-semibold transition-all"
                    >
                      Back to Modes
                    </button>
                    <button
                      onClick={handleRestartQuiz}
                      className="flex-1 py-3 bg-gradient-to-r from-electric-purple to-neon-cyan text-white rounded-xl text-xs font-semibold shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retake Quiz</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. Flashcards Mode */}
          {studyMode === "flashcards" && !loading && flashcards.length > 0 && (
            <div className="w-full max-w-md flex flex-col items-center space-y-6">
              {/* Card Index */}
              <div className="text-xs text-gray-400 font-mono">
                Card {currentCardIndex + 1} of {flashcards.length}
              </div>

              {/* 3D Flip Flashcard structure */}
              <div 
                className="relative w-full h-64 cursor-pointer perspective"
                onClick={handleFlipCard}
              >
                {/* Rotatable outer box */}
                <div 
                  className={`w-full h-full relative duration-500 transform-style-3d ${
                    isFlipped ? "rotate-y-180" : ""
                  }`}
                >
                  {/* Front Side */}
                  <div className="absolute inset-0 bg-[#0c0c16] border border-white/15 rounded-2xl p-6 flex flex-col justify-between backface-hidden shadow-2xl hover:border-electric-purple/50 transition-all">
                    <div className="flex justify-between items-center text-[10px] font-semibold text-electric-purple uppercase tracking-wider font-mono">
                      <span>Card Front (Question)</span>
                      <Sparkle className="w-3.5 h-3.5 animate-spin-slow" />
                    </div>
                    <div className="text-center font-display font-semibold text-white text-base md:text-lg px-2">
                      {flashcards[currentCardIndex].front}
                    </div>
                    <div className="text-center text-[10px] text-gray-500 font-mono uppercase">
                      Tap to Flip
                    </div>
                  </div>

                  {/* Back Side (Rotated) */}
                  <div className="absolute inset-0 bg-[#0c1613] border border-white/15 rounded-2xl p-6 flex flex-col justify-between backface-hidden rotate-y-180 shadow-2xl hover:border-neon-cyan/50 transition-all">
                    <div className="flex justify-between items-center text-[10px] font-semibold text-neon-cyan uppercase tracking-wider font-mono">
                      <span>Card Back (Answer)</span>
                      <CheckCircle className="w-3.5 h-3.5" />
                    </div>
                    <div className="text-center text-sm text-gray-300 px-2 overflow-y-auto max-h-36 leading-relaxed">
                      {flashcards[currentCardIndex].back}
                    </div>
                    <div className="text-center text-[10px] text-gray-500 font-mono uppercase">
                      Tap to Flip back
                    </div>
                  </div>
                </div>
              </div>

              {/* Nav Buttons */}
              <div className="flex items-center gap-4 w-full">
                <button
                  disabled={currentCardIndex === 0}
                  onClick={() => handleCardNav("prev")}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-white rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1 border border-white/5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  disabled={currentCardIndex === flashcards.length - 1}
                  onClick={() => handleCardNav("next")}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-white rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1 border border-white/5"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Back selector */}
              <button
                onClick={() => setStudyMode(null)}
                className="text-xs text-gray-500 hover:text-white transition-all underline decoration-dotted mt-2"
              >
                Choose another study method
              </button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-6 py-4 border-t border-white/5 bg-black/40 text-[10px] text-gray-500 flex justify-between items-center">
          <span>*Study structures generated on-the-fly</span>
          <span>© 2026 MemoryOS Study AI</span>
        </div>
      </div>

      {/* Style overrides for flip animations */}
      <style>{`
        .perspective {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
};
