import QuizFlow from "@/components/QuizFlow";
import { Sparkles } from "lucide-react";

export const metadata = {
  title: 'What Should I Read? | Interactive Book Matchmaker',
  description: 'Take our fast, interactive quiz to find the perfect book based on your current mood, life situation, and reading time.',
};

export default function QuizPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center pt-24 pb-12 px-4">
       <div className="text-center max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold uppercase tracking-wider mb-6">
            <Sparkles className="w-4 h-4" /> The Book Matchmaker
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
            Find the exact book you <span className="text-indigo-600">need right now.</span>
          </h1>
          <p className="text-lg text-slate-600 font-medium">
            Tell us how you're feeling and we'll scan our library to find the book that speaks directly to you.
          </p>
       </div>
       
       <div className="w-full">
         <QuizFlow />
       </div>
    </div>
  );
}
