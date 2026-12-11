import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '@/components/layout';
import { Badge, Card, EmptyState, MaterialIcon } from '@/components/ui';
import { useOnboarding } from '@/context/OnboardingContext';
import { useUserWorkspace } from '@/context/UserWorkspaceContext';
import { DEMO_CONVERSATIONS } from '@/data/mockSeed';
import type { Conversation, Message } from '@/types';
import { generateMockAssistantReply } from '@/utils/mockAssistantEngine';

const ASSISTANT_STORAGE_KEY = 'findmybenefit_assistant_v1';

const SUGGESTED_QUESTIONS = [
  'Find scholarships based on my profile.',
  'Find paid internships for B.Tech students.',
  'Am I eligible for government schemes?',
  'What documents do I need for a scholarship?',
  'Find remote opportunities.',
  "Help me understand an opportunity's eligibility criteria.",
];

const DOC_TILES = [
  { id: 'Resume', icon: 'description', label: 'Resume' },
  { id: 'Marksheets', icon: 'school', label: 'Marksheets' },
  { id: 'Income Cert.', icon: 'receipt_long', label: 'Income Cert.' },
  { id: 'Other Docs', icon: 'upload_file', label: 'Other Docs' },
];

function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(ASSISTANT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Conversation[];
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].id && Array.isArray(parsed[0].messages)) {
        return parsed;
      }
    }
  } catch {
    // Ignore invalid stored state
  }
  return DEMO_CONVERSATIONS;
}

function saveConversations(list: Conversation[]) {
  try {
    localStorage.setItem(ASSISTANT_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

export function AiAssistantPage() {
  const { profile } = useOnboarding();
  const { opportunities, isSaved, toggleSaveOpportunity } = useUserWorkspace();

  const [conversations, setConversations] = useState<Conversation[]>(loadConversations);
  const [activeConvId, setActiveConvId] = useState<string>(() => conversations[0]?.id ?? 'conv-1');
  const [inputText, setInputText] = useState('');
  const [attachedDocLabel, setAttachedDocLabel] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [inputError, setInputError] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  const composerInputRef = useRef<HTMLTextAreaElement>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  const activeConversation =
    conversations.find((c) => c.id === activeConvId) ?? conversations[0] ?? null;

  function sendPrompt(rawText: string) {
    const text = rawText.trim();
    if (!text) {
      setInputError('Please enter a question or choose a suggested prompt.');
      return;
    }
    if (text.length > 500) {
      setInputError('Please keep your question under 500 characters.');
      return;
    }
    if (!activeConversation) return;

    setInputError('');
    const targetConvId = activeConversation.id;
    const docTag = attachedDocLabel;

    const userMsg: Message = {
      id: `msg-${Date.now()}-u`,
      conversationId: targetConvId,
      sender: 'user',
      content: docTag ? `[Sample Doc Ref: ${docTag}] ${text}` : text,
      createdAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === targetConvId
          ? {
              ...c,
              updatedAt: 'Just now',
              title:
                c.messages.length === 0 && c.title.startsWith('New Conversation')
                  ? text.slice(0, 32) + (text.length > 32 ? '…' : '')
                  : c.title,
              messages: [...c.messages, userMsg],
            }
          : c
      )
    );

    setInputText('');
    setAttachedDocLabel(null);
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateMockAssistantReply(
        targetConvId,
        text,
        opportunities,
        profile,
        docTag
      );
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                updatedAt: 'Just now',
                messages: [...c.messages, reply],
              }
            : c
        )
      );
      setIsTyping(false);
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  }

  function handleComposerSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendPrompt(inputText);
  }

  function handleNewConversation() {
    const newId = `conv-${Date.now()}`;
    const nextConv: Conversation = {
      id: newId,
      title: `New Conversation ${conversations.length + 1}`,
      updatedAt: 'Just now',
      messages: [],
    };
    setConversations((prev) => [nextConv, ...prev]);
    setActiveConvId(newId);
    setConfirmClearOpen(false);
    setInputError('');
  }

  function handleClearCurrentChat() {
    if (!activeConversation) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id ? { ...c, messages: [], updatedAt: 'Cleared' } : c
      )
    );
    setConfirmClearOpen(false);
  }

  function handleDeleteConversation(id: string) {
    setConversations((prev) => {
      if (prev.length <= 1) {
        const resetConv: Conversation = {
          id: `conv-${Date.now()}`,
          title: 'New Conversation',
          updatedAt: 'Just now',
          messages: [],
        };
        setActiveConvId(resetConv.id);
        return [resetConv];
      }
      const next = prev.filter((c) => c.id !== id);
      if (activeConvId === id && next[0]) {
        setActiveConvId(next[0].id);
      }
      return next;
    });
  }

  function startRename(conv: Conversation) {
    setRenamingId(conv.id);
    setRenameDraft(conv.title);
  }

  function commitRename(id: string) {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title: trimmed } : c)));
    }
    setRenamingId(null);
  }

  return (
    <AppShell searchPlaceholder="Search opportunities, conversations...">
      {/* Welcome Section */}
      <Card padding="lg" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-start gap-gutter-sm min-w-0">
            <span className="w-10 h-10 rounded-DEFAULT bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <MaterialIcon name="auto_awesome" filled className="text-title-md" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-headline-md sm:text-headline-lg text-brand-navy">
                  Your Personal Opportunity Assistant
                </h1>
                <Badge variant="primary">Mock Prototype • Illustrative</Badge>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                Ask anything about scholarships, internships, jobs, government schemes and your
                eligibility. Responses use deterministic sample data only (not a live LLM).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
            {activeConversation && activeConversation.messages.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:text-light-error hover:border-light-error font-label text-label-md transition-colors duration-state-change"
              >
                <MaterialIcon name="delete_sweep" className="text-label-md" />
                <span>Clear Chat</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleNewConversation}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-brand-navy hover:border-brand-violet font-label text-label-md transition-colors duration-state-change"
            >
              <MaterialIcon name="add" className="text-label-md" />
              <span>New Conversation</span>
            </button>
          </div>
        </div>

        {/* Clear Chat Confirmation Banner */}
        {confirmClearOpen && (
          <div
            role="alertdialog"
            aria-label="Confirm clear conversation"
            className="p-gutter-md rounded-lg bg-light-error-container/50 border border-light-error/30 flex flex-wrap items-center justify-between gap-gutter-sm"
          >
            <p className="font-body text-body-sm text-brand-navy">
              Clear all messages in &ldquo;{activeConversation?.title}&rdquo;? This cannot be
              undone.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-brand-navy"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearCurrentChat}
                className="px-3 py-1.5 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-sm"
              >
                Confirm Clear
              </button>
            </div>
          </div>
        )}

        {/* Suggested Questions */}
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Suggested questions
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendPrompt(q)}
                className="text-left p-3 rounded-lg bg-light-surface border border-light-outline-variant hover:border-brand-violet hover:bg-primary-95 font-body text-body-sm text-brand-navy transition-colors duration-state-change"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Chat Thread + Right History & Document Rail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 8 Columns: Conversational Interface */}
        <div className="xl:col-span-8 flex flex-col gap-gutter-md min-w-0">
          <div id="chat-thread" className="flex flex-col gap-gutter-md">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <EmptyState
                icon="auto_awesome"
                title="Start a new guidance thread"
                description="Click one of the suggested questions above or ask about scholarships, paid internships, required documents, or profile gaps below."
              />
            ) : (
              activeConversation.messages.map((msg) => {
                if (msg.sender === 'user') {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[90%] sm:max-w-xl bg-brand-navy text-brand-white rounded-xl rounded-tr-sm px-gutter-md sm:px-gutter-lg py-gutter-md shadow-sm">
                        <p className="font-body text-body-md break-words">{msg.content}</p>
                        <span className="block text-right font-mono text-mono-sm text-secondary-90 mt-1">
                          {msg.createdAt}
                        </span>
                      </div>
                    </div>
                  );
                }

                return (
                  <article
                    key={msg.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md min-w-0"
                  >
                    <div className="flex items-start gap-gutter-sm min-w-0">
                      <span className="w-8 h-8 rounded-DEFAULT bg-primary-95 text-light-primary flex items-center justify-center shrink-0 mt-0.5">
                        <MaterialIcon name="auto_awesome" filled className="text-title-md" />
                      </span>
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-label text-label-md text-brand-navy">
                            FindMyBenefit AI
                          </span>
                          <Badge variant="primary">Illustrative Guidance</Badge>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            {msg.createdAt}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-brand-navy text-pretty">
                          {msg.content}
                        </p>
                      </div>
                    </div>

                    {/* Structured Opportunity Cards inside AI Response */}
                    {msg.recommendedOpportunities && msg.recommendedOpportunities.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                        {msg.recommendedOpportunities.map((rec) => {
                          const saved = isSaved(rec.opportunityId);
                          const matchedOpp = opportunities.find((o) => o.id === rec.opportunityId);
                          return (
                            <div
                              key={rec.opportunityId}
                              className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm"
                            >
                              <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <Badge variant="primary">{rec.categoryLabel}</Badge>
                                  <span className="font-mono text-mono-sm text-light-success tabular-nums">
                                    {rec.matchBadgeLabel}
                                  </span>
                                </div>
                                <h2 className="font-title text-title-md text-brand-navy">
                                  {rec.title}
                                </h2>
                                <p className="font-body text-label-sm text-light-on-surface-variant">
                                  {rec.organization}
                                </p>
                                <p className="font-body text-body-sm text-brand-navy">
                                  <strong>Why it matches:</strong> {rec.whyItMatches}
                                </p>
                                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 font-body text-label-sm text-light-on-surface-variant tabular-nums">
                                  <span>{rec.stipendOrBenefit}</span>
                                  <span>{rec.deadlineLabel}</span>
                                  <span>{rec.locationLabel}</span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                                <Link
                                  to={`/opportunities/${rec.opportunityId}`}
                                  className="px-3 py-1.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 font-label text-label-sm"
                                >
                                  View Details
                                </Link>
                                <div className="flex items-center gap-1.5">
                                  <Link
                                    to={`/opportunities/${rec.opportunityId}#official-source`}
                                    className="font-label text-label-sm text-light-primary hover:underline"
                                  >
                                    Official Source
                                  </Link>
                                  {matchedOpp && (
                                    <button
                                      type="button"
                                      aria-label={
                                        saved
                                          ? `Remove ${rec.title} from saved`
                                          : `Save ${rec.title}`
                                      }
                                      onClick={() => toggleSaveOpportunity(matchedOpp)}
                                      className={`p-1.5 rounded-DEFAULT border transition-colors ${
                                        saved
                                          ? 'border-brand-violet text-light-primary'
                                          : 'border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-brand-violet'
                                      }`}
                                    >
                                      <MaterialIcon
                                        name={saved ? 'bookmark' : 'bookmark_border'}
                                        filled={saved}
                                        className="text-label-md"
                                      />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Follow-Up Prompt Chips */}
                    {msg.followUpPrompts && msg.followUpPrompts.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {msg.followUpPrompts.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => sendPrompt(prompt)}
                            className="px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-brand-violet font-label text-label-sm text-brand-navy transition-colors"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Trust & Source Citations */}
                    {msg.sourceCitation && (
                      <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-sm text-brand-navy flex items-center gap-1.5">
                            <MaterialIcon
                              name="verified_user"
                              className="text-label-md text-light-on-surface-variant"
                            />
                            <span>Source Reference &amp; Verification Status</span>
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            Illustrative Sample Data
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-label-sm font-body text-light-on-surface-variant">
                          <span>Source Organizations: {msg.sourceCitation.organizations}</span>
                          <span>Last Verified: {msg.sourceCitation.lastVerified}</span>
                        </div>
                        <p className="font-body text-label-sm text-light-on-surface-variant">
                          {msg.sourceCitation.disclaimer}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })
            )}

            {/* Typing / Thinking Indicator */}
            {isTyping && (
              <div
                aria-live="polite"
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex items-center gap-2.5 text-light-on-surface-variant"
              >
                <MaterialIcon
                  name="auto_awesome"
                  filled
                  className="text-title-md text-light-primary animate-pulse"
                />
                <span className="font-body text-body-sm">
                  Matching illustrative catalog against your profile...
                </span>
              </div>
            )}
            <div ref={threadEndRef} />
          </div>

          {/* Conversational Composer */}
          <form
            onSubmit={handleComposerSubmit}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-sm sm:p-gutter-md shadow-sm flex flex-col gap-gutter-sm"
          >
            {attachedDocLabel && (
              <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-DEFAULT bg-primary-95 border border-primary-90">
                <span className="font-label text-label-sm text-light-primary inline-flex items-center gap-1.5 min-w-0 break-words">
                  <MaterialIcon name="description" className="text-label-md shrink-0" />
                  <span>Sample Reference Attached: {attachedDocLabel} (Mock label only)</span>
                </span>
                <button
                  type="button"
                  aria-label="Remove sample attachment"
                  onClick={() => setAttachedDocLabel(null)}
                  className="text-light-primary hover:text-brand-navy shrink-0"
                >
                  <MaterialIcon name="close" className="text-label-md" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-2 sm:gap-gutter-sm min-w-0">
              <a
                href="#doc-assist"
                aria-label="Attach sample eligibility document label"
                className="inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:text-light-primary hover:border-brand-violet shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet"
              >
                <MaterialIcon name="attach_file" className="text-title-md" />
              </a>
              <textarea
                ref={composerInputRef}
                rows={2}
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  if (inputError) setInputError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendPrompt(inputText);
                  }
                }}
                aria-label="Ask FindMyBenefit AI"
                placeholder="Ask me anything... For example, find paid internships for B.Tech CSE students."
                className="flex-1 min-w-0 rounded-DEFAULT border border-light-outline-variant bg-light-surface px-3 sm:px-gutter-md py-2 font-body text-body-md text-brand-navy placeholder:text-light-on-surface-variant focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none resize-none"
              />
              <button
                type="submit"
                disabled={isTyping}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-gutter-lg py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 disabled:opacity-50 font-label text-label-md sm:text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet shadow-sm shrink-0"
              >
                <span className="hidden sm:inline">Send</span>
                <MaterialIcon name="send" className="text-title-md" />
              </button>
            </div>
            {inputError && (
              <p className="font-body text-body-sm text-light-error" role="alert">
                {inputError}
              </p>
            )}
          </form>
        </div>

        {/* Right 4 Columns: Conversation History & Document Assistance */}
        <aside className="xl:col-span-4 flex flex-col gap-gutter-lg min-w-0">
          {/* Conversation History Panel */}
          <Card padding="lg" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-brand-navy">Conversations</h2>
              <button
                type="button"
                onClick={handleNewConversation}
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                + New
              </button>
            </div>

            <ul className="flex flex-col gap-1.5">
              {conversations.map((conv) => {
                const isActive = conv.id === activeConversation?.id;
                const isRenaming = renamingId === conv.id;
                return (
                  <li
                    key={conv.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-DEFAULT transition-colors ${
                      isActive
                        ? 'bg-primary-95 text-light-primary'
                        : 'hover:bg-light-surface-container-low text-brand-navy'
                    }`}
                  >
                    {isRenaming ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitRename(conv.id);
                        }}
                        className="flex-1 flex items-center gap-1"
                      >
                        <input
                          type="text"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => commitRename(conv.id)}
                          autoFocus
                          aria-label="Rename conversation title"
                          className="w-full rounded-sm border border-brand-violet bg-light-surface-container-lowest px-2 py-0.5 font-body text-body-sm text-brand-navy focus:outline-none"
                        />
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveConvId(conv.id);
                          setConfirmClearOpen(false);
                        }}
                        className={`flex-1 text-left truncate ${
                          isActive ? 'font-label text-label-md' : 'font-body text-body-sm'
                        }`}
                      >
                        {conv.title}
                      </button>
                    )}

                    <div className="flex items-center gap-1 shrink-0 text-light-on-surface-variant">
                      <button
                        type="button"
                        aria-label={`Rename ${conv.title}`}
                        onClick={() => startRename(conv)}
                        className="p-1 rounded-sm hover:text-brand-navy hover:bg-light-surface-container-lowest"
                      >
                        <MaterialIcon name="edit" className="text-label-md" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${conv.title}`}
                        onClick={() => handleDeleteConversation(conv.id)}
                        className="p-1 rounded-sm hover:text-light-error hover:bg-light-surface-container-lowest"
                      >
                        <MaterialIcon name="delete_outline" className="text-label-md" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>

          {/* Optional Document Assistance Panel */}
          <Card id="doc-assist" padding="lg" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-brand-navy">
                Document Assistance
              </h2>
              <Badge variant="neutral">Optional • Mock</Badge>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Select a sample document type to attach a checklist reference to your next question
              (no real file upload or OCR processing occurs in this prototype).
            </p>

            <div className="grid grid-cols-2 gap-2">
              {DOC_TILES.map((tile) => {
                const selected = attachedDocLabel === tile.id;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => {
                      setAttachedDocLabel(selected ? null : tile.id);
                      composerInputRef.current?.focus();
                    }}
                    className={`p-3 rounded-lg border border-dashed flex flex-col items-center gap-1 text-center transition-colors duration-state-change ${
                      selected
                        ? 'border-brand-violet bg-primary-95'
                        : 'border-light-outline-variant hover:border-brand-violet hover:bg-primary-95'
                    }`}
                  >
                    <MaterialIcon name={tile.icon} className="text-title-md text-light-primary" />
                    <span className="font-label text-label-sm text-brand-navy">{tile.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2">
              <MaterialIcon
                name="lock"
                className="text-label-md text-light-on-surface-variant shrink-0 mt-0.5"
              />
              <p className="font-body text-label-sm text-light-on-surface-variant">
                Documents may contain sensitive information—never upload real Aadhaar/PAN/bank
                files in a prototype. FindMyBenefit does not automatically verify document
                authenticity.
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </AppShell>
  );
}
