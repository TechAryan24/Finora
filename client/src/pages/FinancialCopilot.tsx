import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Send, 
  Paperclip, 
  Square, 
  RotateCcw,
  X,
  Bot,
  Settings as SettingsIcon,
  AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { CopilotService } from "@/services/copilotService";
import type { CopilotMessage, ConversationSession } from "@/services/copilotService";
import { ChatMessageItem } from "@/components/chat/ChatMessageItem";
import { ConversationSidebar } from "@/components/chat/ConversationSidebar";
import { SuggestedPrompts } from "@/components/chat/SuggestedPrompts";
import { ReceiptUploadModal } from "@/components/chat/ReceiptUploadModal";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function FinancialCopilot() {
  const navigate = useNavigate();
  const { dbUser } = useAuth();
  const isCopilotDisabled = dbUser?.preferences?.enableCopilot === false;

  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [inputQuery, setInputQuery] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | undefined>();
  const [conversations, setConversations] = useState<ConversationSession[]>([]);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [activeToolStatus, setActiveToolStatus] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<boolean>(false);



  // Load user conversation sessions on mount
  useEffect(() => {
    loadConversations();
    const initialPrompt = sessionStorage.getItem('finora_initial_ai_prompt');
    if (initialPrompt) {
      setInputQuery(initialPrompt);
      sessionStorage.removeItem('finora_initial_ai_prompt');
    }
  }, []);

  const loadConversations = async () => {
    try {
      const list = await CopilotService.getConversations();
      setConversations(list);
    } catch (err) {
      console.warn("Failed to fetch conversations history:", err);
    }
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming, activeToolStatus]);

  // Initial welcome greeting
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome-1',
          sender: 'copilot',
          text: 'Hi there! I am your AI Money Assistant. I can help you check your spending, track your budget, and answer any money questions. How can I help you today?',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          insights: [
            "Connected to your accounts",
            "Accurate & reliable answers",
            "Live financial data"
          ]
        }
      ]);
    }
  }, []);

  const handleNewChat = () => {
    setActiveConversationId(undefined);
    setMessages([
      {
        id: Date.now(),
        sender: 'copilot',
        text: 'Started a new financial session! Ask anything about your spending, budget, or financial goals.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleSelectConversation = async (convId: string) => {
    setActiveConversationId(convId);
    try {
      const fullConv = await CopilotService.getConversationById(convId);
      if (fullConv && Array.isArray(fullConv.messages) && fullConv.messages.length > 0) {
        const formatted: CopilotMessage[] = fullConv.messages.map((m: any) => ({
          id: m.id,
          sender: m.role === 'user' ? 'user' : 'copilot',
          text: m.content,
          time: m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
          insights: Array.isArray(m.insights) ? m.insights : undefined,
          feedback: m.feedback
        }));
        setMessages(formatted);
      }
    } catch (err) {
      console.error('[FinancialCopilot UI] Failed to load conversation messages:', err);
    }
  };

  const handleDeleteConversation = async (convId: string) => {
    await CopilotService.deleteConversation(convId);
    setConversations(prev => prev.filter(c => c.id !== convId));
    if (activeConversationId === convId) {
      handleNewChat();
    }
  };

  const [selectedFile, setSelectedFile] = useState<{
    file: File;
    previewUrl: string;
    base64: string;
    mimeType: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const mimeType = file.type || 'image/jpeg';
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64Data = result.includes(',') ? result.split(',')[1] : result;
      setSelectedFile({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: base64Data,
        mimeType
      });
    };
    reader.readAsDataURL(file);
    // Reset file input value so re-selecting same file triggers onChange
    e.target.value = '';
  };

  const handleRemoveFile = () => {
    if (selectedFile?.previewUrl) {
      URL.revokeObjectURL(selectedFile.previewUrl);
    }
    setSelectedFile(null);
  };

  const handleSendMessage = async (queryText?: string, receiptBase64?: string, receiptMimeType?: string) => {
    if (isCopilotDisabled) return;
    const textToSend = queryText || inputQuery;
    const base64ToSend = receiptBase64 || selectedFile?.base64;
    const mimeToSend = receiptMimeType || selectedFile?.mimeType;

    if (!textToSend.trim() && !base64ToSend) return;

    const displayText = textToSend.trim() || (selectedFile ? `[Attached File: ${selectedFile.file.name}] Analyze this file.` : "Analyze file");

    abortControllerRef.current = false;

    const userMsg: CopilotMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: displayText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery("");
    handleRemoveFile();
    setIsStreaming(true);

    const botMessageId = `bot-${Date.now()}`;
    const botMsgPlaceholder: CopilotMessage = {
      id: botMessageId,
      sender: "copilot",
      text: "",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      insights: []
    };

    setMessages(prev => [...prev, botMsgPlaceholder]);

    await CopilotService.streamChatMessage({
      message: textToSend.trim() || "Analyze attached receipt file.",
      conversationId: activeConversationId,
      receiptBase64: base64ToSend,
      receiptMimeType: mimeToSend,
      onIntent: (intent) => {
        setActiveToolStatus(`Analyzing Intent: ${intent}...`);
      },
      onToolStart: (toolName) => {
        setActiveToolStatus(`Executing Financial Tool: ${toolName}...`);
      },
      onToolEnd: () => {
        setActiveToolStatus(`Validating database results...`);
      },
      onChunk: (chunkText) => {
        if (abortControllerRef.current) return;
        setActiveToolStatus(null);
        setMessages(prev =>
          prev.map(m => m.id === botMessageId ? { ...m, text: m.text + chunkText } : m)
        );
      },
      onDone: (data) => {
        setIsStreaming(false);
        setActiveToolStatus(null);
        if (data.conversationId) setActiveConversationId(data.conversationId);
        if (data.insights) {
          setMessages(prev =>
            prev.map(m => m.id === botMessageId ? { ...m, insights: data.insights } : m)
          );
        }
        loadConversations();
      },
      onError: (errMessage) => {
        console.error("[FinancialCopilot UI] Chatbot execution error:", errMessage);
        setIsStreaming(false);
        setActiveToolStatus(null);
        setMessages(prev =>
          prev.map(m => m.id === botMessageId 
            ? { ...m, text: m.text || "I apologize, but I encountered a temporary service issue. Please try asking your question again in a moment." } 
            : m
          )
        );
      }
    });
  };

  const handleStopGeneration = () => {
    abortControllerRef.current = true;
    setIsStreaming(false);
    setActiveToolStatus(null);
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-4 h-[calc(100vh-10.5rem)] flex flex-col min-h-[500px]">
      {/* Header */}
      <motion.div variants={item} className="flex flex-col gap-0.5 shrink-0">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">AI Financial Copilot</h2>
        <p className="text-muted-foreground text-xs font-medium">Personalized AI financial assistant for spending, budgets, and financial guidance.</p>
      </motion.div>

      {/* Main Console Grid */}
      <motion.div variants={item} className="grid gap-4 lg:grid-cols-12 flex-1 min-h-0 overflow-hidden">
        {/* Left Column: Interactive Chat Box (8 cols) */}
        <Card className="lg:col-span-8 shadow-sm border-border/60 rounded-2xl bg-card flex flex-col overflow-hidden h-full min-h-0">
          <CardHeader className="border-b border-border/40 py-3 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-1 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center overflow-hidden h-9 w-9">
                  <img src="/chatbot-avatar.png" alt="Finora AI Chatbot" className="h-7 w-7 object-contain drop-shadow-sm" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-foreground">Finora AI Copilot</CardTitle>
                  <CardDescription className="text-xs font-medium text-emerald-500 flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Active
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isStreaming && (
                  <Button variant="outline" size="sm" onClick={handleStopGeneration} className="h-8 text-xs font-bold text-rose-500 gap-1 rounded-xl">
                    <Square className="h-3 w-3 fill-current" /> Stop
                  </Button>
                )}
                <Button variant="ghost" size="icon" onClick={handleNewChat} className="h-8 w-8 rounded-xl" title="Start new session">
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>

          {/* Messages Stream Container */}
          <CardContent className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, index) => {
              const isLastMsg = index === messages.length - 1;
              return (
                <ChatMessageItem
                  key={msg.id}
                  msg={msg}
                  isStreaming={isLastMsg && isStreaming}
                  statusText={isLastMsg ? activeToolStatus : undefined}
                />
              );
            })}
            <div ref={chatEndRef} />
          </CardContent>

          {/* Bottom Input Console Form */}
          <div className="p-3 border-t border-border/40 bg-card shrink-0 space-y-2">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*,.pdf"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Attached File Preview Badge */}
            {selectedFile && (
              <div className="flex items-center gap-2 p-1.5 px-3 rounded-xl bg-primary/10 border border-primary/20 text-xs font-semibold text-primary w-fit">
                <Paperclip className="h-3.5 w-3.5" />
                <span className="truncate max-w-[220px]">{selectedFile.file.name}</span>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="ml-1 text-primary/70 hover:text-rose-500 transition-colors p-0.5 rounded"
                  title="Remove attachment"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {isCopilotDisabled ? (
              <div className="flex items-center justify-between p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-600 dark:text-amber-400">
                <div className="flex items-center gap-2.5 text-sm font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
                  <span>AI Copilot is currently disabled in your AI settings.</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/settings')}
                  className="rounded-lg text-xs font-semibold gap-1.5 border-amber-500/30 hover:bg-amber-500/20"
                >
                  <SettingsIcon className="w-3.5 h-3.5" /> Enable in Settings
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl h-11 w-11 shrink-0 hover:bg-primary/10"
                  title="Attach receipt or document for AI Vision analysis"
                >
                  <Paperclip className="h-4 w-4 text-primary" />
                </Button>

                <Input
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  placeholder="Ask anything about your money, e.g. 'How much did I spend this month?'..."
                  className="flex-1 rounded-xl h-11 text-sm font-semibold"
                />

                <Button
                  type="submit"
                  disabled={(!inputQuery.trim() && !selectedFile) || isStreaming}
                  className="rounded-xl h-11 px-5 font-bold gap-2 bg-primary text-primary-foreground"
                >
                  <span>Send</span> <Send className="h-4 w-4" />
                </Button>
              </form>
            )}
          </div>
        </Card>

        {/* Right Column: Suggested Questions & Conversation Sidebar (4 cols) */}
        <div className="lg:col-span-4 gap-4 flex flex-col h-full min-h-0 overflow-hidden">
          <SuggestedPrompts onSelectPrompt={(p) => handleSendMessage(p)} />
          <ConversationSidebar
            conversations={conversations}
            activeId={activeConversationId}
            onSelectConversation={handleSelectConversation}
            onNewChat={handleNewChat}
            onDeleteConversation={handleDeleteConversation}
          />
        </div>
      </motion.div>

      {/* Receipt Upload Modal */}
      <ReceiptUploadModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        onUploadReceipt={(base64, mime, promptMsg) => {
          handleSendMessage(promptMsg, base64, mime);
        }}
      />
    </motion.div>
  );
}
