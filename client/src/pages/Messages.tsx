import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Send, CheckCircle2, Lock, Globe, MoreVertical,
  MessageCircle, UserPlus, Clock, Check, CheckCheck, X, ShieldCheck
} from "lucide-react";
import {
  mockConversations, DMConversation, DMMessage, ConvoStatus, currentUser
} from "@/lib/mockData";
import { cn } from "@/lib/utils";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function statusLabel(s: ConvoStatus) {
  if (s === 'pending_received') return { label: 'Request', color: 'bg-amber-500' };
  if (s === 'pending_sent') return { label: 'Sent', color: 'bg-sky-500' };
  return null;
}

function totalUnread(convos: DMConversation[]) {
  return convos.reduce((n, c) => n + c.unreadCount, 0);
}

// ─── Conversation List Item ───────────────────────────────────────────────────
function ConvoItem({
  convo, active, onClick,
}: {
  convo: DMConversation; active: boolean; onClick: () => void;
}) {
  const last = convo.messages[convo.messages.length - 1];
  const badge = statusLabel(convo.status);

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors border-b border-border",
        active ? "bg-primary/8" : "hover:bg-secondary/50"
      )}
      data-testid={`convo-item-${convo.id}`}
    >
      <div className="relative flex-shrink-0">
        <Avatar className="w-12 h-12">
          <AvatarImage src={convo.participant.avatar} />
          <AvatarFallback>{convo.participant.name[0]}</AvatarFallback>
        </Avatar>
        {convo.participant.isVerified && (
          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center border-2 border-background">
            <Check className="w-2 h-2 text-white" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-sm truncate">{convo.participant.name}</span>
          <span className="text-[10px] text-muted-foreground flex-shrink-0">{convo.lastMessageAt}</span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          {badge ? (
            <span className={`text-[10px] font-bold text-white px-1.5 py-0.5 rounded-full ${badge.color}`}>
              {badge.label}
            </span>
          ) : null}
          <span className="text-xs text-muted-foreground truncate flex-1">
            {last.senderId === 'me' ? 'You: ' : ''}{last.content}
          </span>
          {convo.unreadCount > 0 && (
            <span className="flex-shrink-0 w-5 h-5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
              {convo.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

// ─── Chat Bubble ─────────────────────────────────────────────────────────────
function Bubble({ msg, participantAvatar }: { msg: DMMessage; participantAvatar: string }) {
  const isMe = msg.senderId === 'me';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.18 }}
      className={cn("flex items-end gap-2 mb-2", isMe ? "flex-row-reverse" : "flex-row")}
    >
      {!isMe && (
        <Avatar className="w-7 h-7 flex-shrink-0 mb-0.5">
          <AvatarImage src={participantAvatar} />
          <AvatarFallback>P</AvatarFallback>
        </Avatar>
      )}
      <div className={cn("max-w-[70%]", isMe ? "items-end" : "items-start", "flex flex-col gap-1")}>
        <div className={cn(
          "px-3.5 py-2 rounded-2xl text-sm leading-relaxed",
          isMe
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "bg-secondary text-foreground rounded-bl-sm"
        )}>
          {msg.content}
        </div>
        <div className={cn("flex items-center gap-1 text-[10px] text-muted-foreground", isMe && "flex-row-reverse")}>
          <span>{msg.timestamp}</span>
          {isMe && (msg.read ? <CheckCheck className="w-3 h-3 text-primary" /> : <Check className="w-3 h-3" />)}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Request Banner ───────────────────────────────────────────────────────────
function RequestBanner({
  convo, onAccept, onDecline,
}: {
  convo: DMConversation; onAccept: () => void; onDecline: () => void;
}) {
  if (convo.status === 'pending_sent') {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-sky-500/10 border-b border-sky-200 text-sm">
        <Clock className="w-4 h-4 text-sky-500 flex-shrink-0" />
        <span className="text-sky-700 flex-1">
          Waiting for <strong>{convo.participant.name}</strong> to accept your message request.
        </span>
      </div>
    );
  }
  if (convo.status === 'pending_received') {
    return (
      <div className="px-4 py-3 bg-amber-500/10 border-b border-amber-200">
        <div className="flex items-start gap-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-300">
            <strong>{convo.participant.name}</strong> wants to send you a private message. Accept to allow replies.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="flex-1 h-8 text-xs font-bold" onClick={onAccept} data-testid="button-accept-request">
            Accept Request
          </Button>
          <Button size="sm" variant="outline" className="flex-1 h-8 text-xs text-red-500 border-red-200 hover:bg-red-50" onClick={onDecline} data-testid="button-decline-request">
            Decline
          </Button>
        </div>
      </div>
    );
  }
  return null;
}

// ─── Conversation View ────────────────────────────────────────────────────────
function ConversationView({
  convo,
  onBack,
  onUpdateStatus,
}: {
  convo: DMConversation;
  onBack: () => void;
  onUpdateStatus: (id: string, status: ConvoStatus) => void;
}) {
  const [messages, setMessages] = useState<DMMessage[]>(convo.messages);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const canReply = convo.status === 'accepted';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function sendMessage() {
    const text = input.trim();
    if (!text || !canReply) return;
    setMessages(prev => [...prev, {
      id: `m_${Date.now()}`,
      senderId: 'me',
      content: text,
      timestamp: 'Just now',
      read: false,
    }]);
    setInput("");
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background flex-shrink-0">
        <button onClick={onBack} className="md:hidden w-8 h-8 flex items-center justify-center rounded-full hover:bg-secondary" data-testid="button-back-convo">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <Avatar className="w-9 h-9">
          <AvatarImage src={convo.participant.avatar} />
          <AvatarFallback>{convo.participant.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-sm">{convo.participant.name}</span>
            {convo.participant.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />}
          </div>
          <span className="text-xs text-muted-foreground">{convo.participant.handle}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="flex items-center gap-1 text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-full">
            <Lock className="w-3 h-3" />
            <span>Private</span>
          </div>
          <Button variant="ghost" size="icon" className="w-8 h-8">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Consent banner */}
      <RequestBanner
        convo={convo}
        onAccept={() => onUpdateStatus(convo.id, 'accepted')}
        onDecline={() => onBack()}
      />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="flex flex-col">
          {messages.map(msg => (
            <Bubble key={msg.id} msg={msg} participantAvatar={convo.participant.avatar} />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-border bg-background flex-shrink-0">
        {canReply ? (
          <div className="flex items-end gap-2">
            <Avatar className="w-8 h-8 flex-shrink-0">
              <AvatarImage src={currentUser.avatar} />
              <AvatarFallback>AR</AvatarFallback>
            </Avatar>
            <div className="flex-1 flex items-end gap-2 bg-secondary/50 rounded-2xl border border-border px-3 py-2">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Write a private message…"
                rows={1}
                className="flex-1 bg-transparent text-sm resize-none focus:outline-none max-h-28 overflow-y-auto"
                data-testid="input-dm-message"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center disabled:opacity-40 flex-shrink-0 hover:bg-primary/90 transition-colors"
                data-testid="button-send-dm"
              >
                <Send className="w-3.5 h-3.5 text-primary-foreground" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>You can reply once {convo.participant.name.split(' ')[0]} accepts your request</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-8 text-muted-foreground">
      <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
        <MessageCircle className="w-8 h-8 opacity-40" />
      </div>
      <p className="font-semibold text-foreground mb-1">No conversation selected</p>
      <p className="text-sm">Choose a conversation from the list, or start a new DM by visiting someone's profile.</p>
    </div>
  );
}

// ─── Messages Page ────────────────────────────────────────────────────────────
export default function MessagesPage() {
  const [convos, setConvos] = useState<DMConversation[]>(mockConversations);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'requests'>('all');
  const [showConvo, setShowConvo] = useState(false);

  const requests = convos.filter(c => c.status === 'pending_received' || c.status === 'pending_sent');
  const displayed = filter === 'requests' ? requests : convos;
  const active = convos.find(c => c.id === activeId) ?? null;
  const unread = totalUnread(convos);

  function openConvo(id: string) {
    setActiveId(id);
    setShowConvo(true);
    setConvos(prev => prev.map(c =>
      c.id === id ? { ...c, unreadCount: 0, messages: c.messages.map(m => ({ ...m, read: true })) } : c
    ));
  }

  function updateStatus(id: string, status: ConvoStatus) {
    setConvos(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-0 md:px-4 pb-20 md:pb-8">
        <div className="flex h-[calc(100vh-5rem-5rem)] md:h-[calc(100vh-5rem-2rem)] border border-border rounded-none md:rounded-xl overflow-hidden mt-0 md:mt-4 bg-background shadow-sm">

          {/* ── Sidebar (always visible on desktop, hidden on mobile when chat open) ── */}
          <div className={cn(
            "w-full md:w-80 lg:w-96 flex-shrink-0 flex flex-col border-r border-border",
            showConvo ? "hidden md:flex" : "flex"
          )}>
            {/* Sidebar header */}
            <div className="px-4 pt-4 pb-3 border-b border-border flex-shrink-0">
              <div className="flex items-center justify-between mb-3">
                <h1 className="font-heading font-bold text-xl">Messages</h1>
                {unread > 0 && (
                  <span className="text-xs font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                    {unread} new
                  </span>
                )}
              </div>
              {/* Filter tabs */}
              <div className="flex gap-1 bg-secondary/50 p-0.5 rounded-xl">
                <button
                  onClick={() => setFilter('all')}
                  className={cn("flex-1 text-xs font-semibold py-1.5 rounded-lg transition-all", filter === 'all' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
                  data-testid="filter-all-messages"
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('requests')}
                  className={cn("flex-1 text-xs font-semibold py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5", filter === 'requests' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
                  data-testid="filter-requests"
                >
                  Requests
                  {requests.length > 0 && <span className="w-4 h-4 bg-amber-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{requests.length}</span>}
                </button>
              </div>
            </div>

            {/* Privacy note */}
            <div className="px-4 py-2 bg-secondary/30 border-b border-border flex items-center gap-2 text-xs text-muted-foreground flex-shrink-0">
              <Lock className="w-3 h-3 flex-shrink-0" />
              <span>Private messages are end-to-end encrypted and only visible to you and the recipient.</span>
            </div>

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence>
                {displayed.map((convo, i) => (
                  <motion.div
                    key={convo.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <ConvoItem
                      convo={convo}
                      active={activeId === convo.id}
                      onClick={() => openConvo(convo.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              {displayed.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground px-6 text-center">
                  <UserPlus className="w-10 h-10 opacity-30 mb-3" />
                  <p className="text-sm font-medium">No {filter === 'requests' ? 'requests' : 'messages'} yet</p>
                  <p className="text-xs mt-1">Visit a profile to start a private conversation</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Chat Panel ─────────────────────────────────────────────────────── */}
          <div className={cn(
            "flex-1 flex flex-col",
            !showConvo && "hidden md:flex"
          )}>
            {active ? (
              <ConversationView
                key={active.id}
                convo={active}
                onBack={() => setShowConvo(false)}
                onUpdateStatus={updateStatus}
              />
            ) : (
              <EmptyState />
            )}
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
