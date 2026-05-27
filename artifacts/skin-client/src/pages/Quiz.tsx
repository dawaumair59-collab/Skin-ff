import { useState } from "react";
import { useLocation } from "wouter";
import { useGetQuizQuestions, useSubmitQuiz } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Leaf, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Quiz() {
  const [, setLocation] = useLocation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [completed, setCompleted] = useState(false);

  const { data: questions, isLoading } = useGetQuizQuestions();
  const submitMutation = useSubmitQuiz();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-lg space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-8 w-3/4" />
          <div className="space-y-3 mt-8">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6 text-center">
        <div>
          <p className="text-muted-foreground">No quiz questions available at the moment.</p>
          <Button className="mt-4" onClick={() => setLocation("/dashboard")}>Go to Dashboard</Button>
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h2 className="font-serif text-3xl font-normal text-foreground mb-2">Analysis complete</h2>
            <p className="text-muted-foreground">Your personalized skin analysis is ready. Let's see what we found.</p>
          </div>
          <Button size="lg" className="w-full" onClick={() => setLocation("/dashboard")} data-testid="button-view-results">
            View my results
          </Button>
        </div>
      </div>
    );
  }

  const question = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const selectedAnswer = answers[question.id];

  const handleSelect = (option: string) => {
    setAnswers(prev => ({ ...prev, [question.id]: option }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
    } else {
      const answerArray = Object.entries(answers).map(([qId, answer]) => ({
        questionId: parseInt(qId, 10),
        answer,
      }));
      submitMutation.mutate(
        { data: { answers: answerArray } },
        {
          onSuccess: () => setCompleted(true),
          onError: () => setCompleted(true),
        }
      );
    }
  };

  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/60 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-serif text-lg text-primary font-semibold">
          <Leaf className="h-4 w-4" /> DermaCare
        </div>
        <span className="text-sm text-muted-foreground">
          {currentIndex + 1} of {questions.length}
        </span>
      </header>

      <Progress value={progress} className="h-1 rounded-none" />

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg space-y-8">
          <div>
            <p className="text-xs font-medium text-primary uppercase tracking-widest mb-3">
              {question.category}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-foreground leading-snug">
              {question.question}
            </h2>
          </div>

          <div className="space-y-3" data-testid="quiz-options">
            {question.options.map((option) => (
              <button
                key={option}
                onClick={() => handleSelect(option)}
                data-testid={`option-${option.slice(0, 20).replace(/\s+/g, "-").toLowerCase()}`}
                className={`w-full text-left px-5 py-4 rounded-xl border-2 text-sm font-medium transition-all duration-150 ${
                  selectedAnswer === option
                    ? "border-primary bg-primary/6 text-primary"
                    : "border-border bg-card hover:border-primary/40 hover:bg-muted/50 text-foreground"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                    selectedAnswer === option ? "border-primary bg-primary" : "border-muted-foreground/40"
                  }`}>
                    {selectedAnswer === option && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>
                  {option}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="gap-2"
              data-testid="button-back"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={!selectedAnswer || submitMutation.isPending}
              className="gap-2"
              data-testid="button-next"
            >
              {submitMutation.isPending
                ? "Analyzing..."
                : isLastQuestion
                ? "Get my analysis"
                : "Next question"}
              {!isLastQuestion && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
