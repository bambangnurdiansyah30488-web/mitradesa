import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface FormWizardProps {
  steps: string[] | { title: string; description: string; content: React.ReactNode }[];
  currentStep?: number;
  onStepChange?: (step: number) => void;
  onComplete: () => void;
  onCancel?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  isFirstStep?: boolean;
  isLastStep?: boolean;
  isSubmitting?: boolean;
  submitLabel?: string;
  className?: string;
  children?: React.ReactNode;
  loading?: boolean;
  disableNext?: boolean;
  showProgress?: boolean;
  variant?: "default" | "industrial" | "minimal";
  id?: string;
}

export const FormWizard: React.FC<FormWizardProps> = ({
  steps,
  currentStep: externalStep,
  onStepChange,
  onComplete,
  onCancel,
  onNext,
  onPrev,
  isFirstStep: externalIsFirst,
  isLastStep: externalIsLast,
  submitLabel = "Simpan Data",
  className = "",
  children,
  loading = false,
  disableNext = false,
  showProgress = true,
  id = "wizard"
}) => {
  const [internalStep, setInternalStep] = useState(1);
  const isControlled = externalStep !== undefined;
  const currentStep = isControlled ? externalStep : internalStep;
  
  const stepCount = steps.length;
  const stepData = Array.isArray(steps) && typeof steps[0] === 'string' 
    ? (steps as string[]).map((s) => ({ title: s, description: `Langkah kearah ${s}`, content: null }))
    : steps as { title: string; description: string; content: React.ReactNode }[];

  const isFirst = isControlled ? externalIsFirst : currentStep === 1;
  const isLast = isControlled ? externalIsLast : currentStep === stepCount;

  const handleNext = () => {
    if (disableNext) return;
    if (isLast) {
      onComplete();
    } else {
      if (onNext) onNext();
      if (!isControlled) setInternalStep(prev => prev + 1);
      if (onStepChange) onStepChange(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (isFirst) return;
    if (onPrev) onPrev();
    if (!isControlled) setInternalStep(prev => prev - 1);
    if (onStepChange) onStepChange(currentStep - 1);
  };

  const progress = (currentStep / stepCount) * 100;

  return (
    <div id={id} className={`flex flex-col w-full min-h-[500px] h-auto md:min-h-[700px] bg-[#0A0A0A] border border-white/5 overflow-hidden ${className}`}>
      {/* Wizard Header & Progress Bar */}
      <div className="pt-6 px-6 md:pt-8 md:px-10 border-b border-white/5 bg-white/[0.01]">
        <div className="flex justify-between items-end mb-4 md:mb-6">
          <div className="space-y-0.5 md:space-y-1">
            <h3 className="text-xl md:text-2xl font-oswald font-bold tracking-widest text-[#FF7F11]">
              {stepData[currentStep - 1]?.title.toUpperCase()}
            </h3>
            <p className="text-[8px] md:text-[9px] text-white/20 uppercase tracking-[0.4em] font-space font-bold">
              PHASE {String(currentStep).padStart(2, '0')} // {stepData[currentStep - 1]?.description.toUpperCase()}
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl md:text-4xl font-bold text-white/5 font-oswald select-none tracking-tighter">
              {String(currentStep).padStart(2, '0')} / {String(stepCount).padStart(2, '0')}
            </span>
          </div>
        </div>
        
        {/* Progress Bar Container */}
        {showProgress && (
          <div className="h-[2px] w-full bg-white/5 overflow-hidden relative mb-6 md:mb-8">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-[#FF7F11] shadow-[0_0_20px_rgba(255,127,17,0.4)]"
            />
          </div>
        )}
      </div>

      {/* Wizard Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 relative bg-gradient-to-b from-transparent to-white/[0.01]">
        {children ? children : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              className="h-full"
            >
              {stepData[currentStep - 1]?.content}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Wizard Footer Controls */}
      <div className="p-6 md:p-8 border-t border-white/5 bg-white/[0.02] flex flex-col md:flex-row justify-between items-center gap-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:pb-8">
        <div className="w-full md:w-auto">
          {onCancel && (
            <button 
              onClick={onCancel}
              className="w-full md:w-auto px-8 py-3 text-white/30 hover:text-[#FF7F11] text-[10px] font-space font-bold uppercase tracking-[0.3em] transition-all border border-white/5 md:border-none"
            >
              BATALKAN PROSES
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-4 md:gap-6 w-full md:w-auto">
          {!isFirst && (
            <button 
              onClick={handlePrev}
              className="order-2 md:order-1 px-8 py-4 md:py-3 bg-white/5 hover:bg-white/10 text-white text-[10px] font-space font-bold uppercase tracking-[0.3em] transition-all border border-white/5 flex items-center justify-center gap-3 group"
            >
              <span className="group-hover:-translate-x-1 transition-transform">←</span> KEMBALI
            </button>
          )}
          
          <button 
            disabled={loading || disableNext}
            onClick={handleNext}
            className={`order-1 md:order-2 w-full md:min-w-[200px] px-10 py-5 md:py-3 text-[10px] font-space font-bold uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 shadow-2xl ${loading || disableNext ? 'bg-white/5 text-white/10' : 'bg-[#FF7F11] text-white hover:brightness-110 active:scale-[0.98]'}`}
          >
            {loading ? "PROCESSING..." : (isLast ? submitLabel.toUpperCase() : "LANJUTKAN →")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FormWizard;
