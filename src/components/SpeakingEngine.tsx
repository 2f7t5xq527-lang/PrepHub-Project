import { useState, useRef, useEffect } from 'react';
import { speakingPrompts } from '../data/mockData';
import { motion, AnimatePresence } from 'motion/react';
import { Lightbulb, CheckCircle2, Loader2, RefreshCw, Mic, Square, Info, ExternalLink } from 'lucide-react';
import { analyzeGrammar, analyzeSpeakingAudio } from '../services/geminiService';
import Markdown from 'react-markdown';

export function SpeakingEngine() {
  const [currentPromptIdx, setCurrentPromptIdx] = useState<number | null>(null);
  const [speechText, setSpeechText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const generatePrompt = () => {
    const randomIdx = Math.floor(Math.random() * speakingPrompts.length);
    setCurrentPromptIdx(randomIdx);
    setSpeechText("");
    setFeedback(null);
    if (isRecording) {
      stopRecording();
    }
  };

  const startRecording = async () => {
    setFeedback(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      let mimeType = 'audio/webm';
      if (typeof MediaRecorder.isTypeSupported === 'function') {
        if (!MediaRecorder.isTypeSupported('audio/webm')) {
            if (MediaRecorder.isTypeSupported('audio/mp4')) {
                mimeType = 'audio/mp4';
            } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
                mimeType = 'audio/ogg';
            } else {
                mimeType = ''; // Default to browser's chosen mime type
            }
        }
      }

      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const actualMimeType = mediaRecorder.mimeType || mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: actualMimeType });
        stream.getTracks().forEach(track => track.stop()); // Stop microphone
        await handleAnalyzeAudio(audioBlob, actualMimeType);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err: any) {
      console.error("Error accessing microphone:", err);
      let errMsg = "Unknown error finding microphone.";
      if (err.name === 'NotAllowedError' || err.message.includes('Permission dismissed') || err.message.includes('denied')) {
        errMsg = "Microphone access blocked. If you are using this inside AI Studio, you may need to open the app in a new tab to grant microphone permissions. Click the 'Open in New Tab' button below.";
      } else if (err.name === 'NotFoundError') {
        errMsg = "No microphone found on your device.";
      } else {
        errMsg = err.message || String(err);
      }
      setFeedback(`**Microphone Error:** ${errMsg}`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
      } catch(e) {
        console.error("Error stopping recorder", e);
      }
      setIsRecording(false);
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          // Exclude the data URL prefix (e.g., "data:audio/webm;base64,")
          const base64Data = reader.result.split(',')[1];
          resolve(base64Data);
        } else {
          reject(new Error("Failed to convert blob to base64"));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleAnalyzeAudio = async (blob: Blob, mimeType: string) => {
    setIsAnalyzing(true);
    try {
      const base64Audio = await blobToBase64(blob);
      const topic = currentPromptIdx !== null ? speakingPrompts[currentPromptIdx].topic : "Unknown topic";
      
      const response = await analyzeSpeakingAudio(topic, base64Audio, mimeType);
      setFeedback(response);
    } catch (err: any) {
      setFeedback(`**Microphone/AI Error:** ${err.message || String(err)}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="w-full flex flex-col">
      <div className="mb-8 border-b border-slate-100 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-1">Speaking Engine</h2>
          <p className="text-slate-500 font-medium text-sm">Academic discourse generation & grammar analysis.</p>
        </div>
        <button
          onClick={generatePrompt}
          className="flex items-center gap-2 bg-blue-50 text-blue-600 border border-blue-200 px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-100 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Generate Topic
        </button>
      </div>

      <AnimatePresence mode="wait">
        {currentPromptIdx !== null ? (
          <motion.div
            key={currentPromptIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full flex flex-col gap-6"
          >
            {/* Prompt Area */}
            <div className="bg-slate-50 rounded-2xl p-6 md:p-8 text-center border border-slate-200">
              <h3 className="text-2xl md:text-3xl font-bold text-slate-800 leading-snug">
                "{speakingPrompts[currentPromptIdx].topic}"
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {/* Left Column: Phrases */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col">
                <div className="flex items-center gap-2 mb-6">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700">Recommended Phrases</h4>
                </div>
                <ul className="space-y-4">
                  {speakingPrompts[currentPromptIdx].phrases.map((phrase, idx) => (
                    <li key={idx} className="flex items-start">
                      <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold mr-3 shrink-0">
                        {idx + 1}
                      </div>
                      <span className="font-medium text-slate-700 pt-0.5">{phrase}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right Column: Drafting & Feedback */}
              <div className="flex flex-col gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 flex-1 flex flex-col items-center justify-center min-h-[300px]">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700 w-full mb-6">Your Audio Response</h4>
                  
                  {!isRecording ? (
                    <button
                      onClick={startRecording}
                      disabled={isAnalyzing}
                      className="w-24 h-24 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      <Mic className="w-10 h-10" />
                    </button>
                  ) : (
                    <button
                      onClick={stopRecording}
                      className="w-24 h-24 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow-md animate-pulse cursor-pointer"
                    >
                      <Square className="w-8 h-8" />
                    </button>
                  )}
                  
                  <p className="mt-6 text-slate-500 font-medium text-center">
                    {isRecording ? "Recording... Click to finish and analyze." : "Click to start speaking"}
                  </p>
                  
                  {isAnalyzing && (
                    <div className="mt-4 flex items-center gap-2 text-blue-600 font-bold text-sm bg-blue-50 px-4 py-2 rounded-full">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing audio response...
                    </div>
                  )}
                </div>
                
                <AnimatePresence>
                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className={`p-6 rounded-2xl border ${feedback.includes('Microphone Error:') || feedback.includes('Microphone/AI Error:') ? 'bg-red-50 border-red-200 text-red-900' : 'bg-blue-50 border-blue-200 text-blue-900'}`}
                    >
                      <h5 className={`font-bold flex items-center gap-2 mb-4 ${feedback.includes('Microphone Error:') || feedback.includes('Microphone/AI Error:') ? 'text-red-800' : 'text-blue-800'}`}>
                        <Info className="w-5 h-5" /> {feedback.includes('Error:') ? 'Action Required' : 'AI Speaking Feedback'}
                      </h5>
                      <div className="prose prose-slate max-w-none prose-sm leading-relaxed">
                        <Markdown>{feedback}</Markdown>
                      </div>
                      
                      {feedback.includes('Microphone Error:') && (
                        <div className="mt-4 flex justify-center">
                          <button
                            onClick={() => window.open(window.location.href, '_blank')}
                            className="flex items-center gap-2 text-blue-600 bg-white border border-blue-200 px-4 py-2 rounded-lg font-bold text-sm hover:bg-slate-50 shadow-sm"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Open in New Tab
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="py-24 bg-slate-50 rounded-2xl border border-slate-200 border-dashed flex justify-center text-slate-400 font-semibold">
            Click 'Generate Topic' to start.
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
