import React, { useState, useCallback, useRef, useLayoutEffect, useEffect, useId, memo } from 'react';
import './ChatWindow.css';
import { BotIntroContent } from '../BotIntro/BotIntro';
import LoadingLogo from '../../../components/LoadingLogo/LoadingLogo';
import AlfredMascot from './AlfredMascot';
import { LAMP, PART, PX, draw } from './mascot/sprites';
import ThinkingLine from './ThinkingLine';
import InfoIcon from '../../../assets/svg/InfoIcon';

const STATUS_TEXT = {
  online: 'online',
  offline: 'offline',
  waiting: 'waking'
};

const ALFRED_WAKEUP_MESSAGES = [
  "ALFRED is waking up...",
  "Connecting to server...",
  "Powering up AI modules...",
  "Initializing context..."
];

const getStatusText = (status) => STATUS_TEXT[status] || STATUS_TEXT.waiting;

const ChatInactive = memo(() => (
  <p id="chat-inactive">
    <span className="alfred-prompt">alfred:</span> hibernating. try again later.
  </p>
));

// Sources are secondary: a small SOURCES toggle under the answer that expands the list in place, in the
// transcript (a popup covered the answer it belonged to, and got clipped under the title bar)
const Sources = ({ sources }) => {
  const [open, setOpen] = useState(false);
  const listRef = useRef(null);
  const id = useId();

  // Under the last answer the list opens below the fold; bring it up once it has grown (0.28s in CSS)
  useEffect(() => {
    if (!open) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = setTimeout(() => listRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), still ? 0 : 280);
    return () => clearTimeout(id);
  }, [open]);

  return (
    <div className="context-sources">
      <button
        type="button"
        className={`alfred-action context-sources-toggle${open ? ' active' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
      >
        SOURCES
        <InfoIcon />
      </button>
      {/* Always rendered so its height can animate; inert while collapsed */}
      <div className={`context-sources-panel${open ? ' open' : ''}`} inert={!open}>
        <ul className="context-sources-list" id={id} ref={listRef}>
          {sources.map((source) => <li key={source}>{source}</li>)}
        </ul>
      </div>
    </div>
  );
};

// A transcript, not bubbles: the guest's line is a command, ALFRED's answer is content (design.md §3)
const MessageBubble = memo(({ chat }) => {
  const shouldShowSources = chat.person === 'bot' && chat.sources?.length > 0;

  if (chat.person === 'user') {
    return (
      <p className="alfred-entry user-message">
        <span className="alfred-prompt" aria-hidden="true">&gt;</span>
        <span>{chat.message}</span>
      </p>
    );
  }

  if (chat.person === 'system') {
    return <p className="alfred-entry system-message">! {chat.message}</p>;
  }

  if (chat.pending) {
    return (
      <div className="alfred-entry bot-message">
        <ThinkingLine />
      </div>
    );
  }

  return (
    <div className="alfred-entry bot-message">
      <p className="bot-message-text">{chat.message}</p>
      {shouldShowSources && <Sources sources={chat.sources} />}
    </div>
  );
});

const ChatHistory = memo(({ chatHistory, botEndRef }) => (
  <div id="chat-history" aria-live="polite">
    {chatHistory.map((chat, index) => (
      <MessageBubble
        key={`${chat.person}-${index}-${chat.message.substring(0, 20)}`}
        chat={chat}
      />
    ))}
    <div ref={botEndRef} />
  </div>
));

const ChatWindow = ({
  query,
  setQuery,
  chatHistory,
  chatActive,
  botStatus,
  botEndRef,
  handleSubmit,
  resetChat,
  onMinimize,
  onClose,
}) => {
  const [isInfoOverlayOpen, setIsInfoOverlayOpen] = useState(false);

  const toggleInfoOverlay = useCallback(() => {
    setIsInfoOverlayOpen(prev => !prev);
  }, []);

  const closeInfoOverlay = useCallback(() => {
    setIsInfoOverlayOpen(false);
  }, []);

  const canClear = chatActive && chatHistory.length > 0;

  // Grow with what's typed instead of scrolling sideways (CSS caps the height, then it scrolls)
  const inputRef = useRef(null);
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [query]);

  // Where the butler stands follows the input's focus; whether he types follows its text
  const [inputFocused, setInputFocused] = useState(false);
  const last = chatHistory[chatHistory.length - 1];
  const mascotState =
    botStatus === 'waiting' ? 'sleeping'
    : botStatus === 'offline' ? 'offline'
    : last?.pending ? 'thinking'
    : inputFocused ? (query ? 'typing' : 'ready')
    : last?.person === 'system' ? 'sorry'
    : 'idle';

  return (
    <div id="chat-window">
      <header id="window-titlebar">
        <div className="titlebar-row">
          <p className="alfred-path" aria-hidden="true">
            ~/mudit/<span className="alfred-path-leaf">alfred</span>
          </p>
          <div className="titlebar-actions">
            <button
              type="button"
              className={`alfred-action${isInfoOverlayOpen ? ' active' : ''}`}
              onClick={toggleInfoOverlay}
              aria-pressed={isInfoOverlayOpen}
              aria-label={isInfoOverlayOpen ? 'Hide A.L.F.R.E.D. info' : 'Show A.L.F.R.E.D. info'}
            >
              man
            </button>
            {onMinimize && (
              <button
                type="button"
                className="alfred-action alfred-hide"
                onClick={onMinimize}
                aria-label="Minimize A.L.F.R.E.D."
              >
                hide
              </button>
            )}
            {onClose && (
              <button
                type="button"
                className="alfred-action alfred-exit"
                onClick={onClose}
                aria-label="Close A.L.F.R.E.D. and clear chat"
              >
                exit
              </button>
            )}
          </div>
        </div>
        <div className="titlebar-row">
          <h2 className="title-text" aria-label="A.L.F.R.E.D.">ALFRED</h2>
          <p id="bot-status" className={`status-${botStatus}`}>
            <span className="status-key">STATUS</span> {getStatusText(botStatus)}
          </p>
        </div>
      </header>

      <div className={`info-overlay ${isInfoOverlayOpen ? 'open' : ''}`} aria-hidden={!isInfoOverlayOpen}>
        <p className="info-overlay-command" aria-hidden="true">
          <span className="alfred-prompt">$</span> man alfred
        </p>
        <BotIntroContent />
      </div>

      <div className="chat-area-container" onClick={closeInfoOverlay}>
        {chatActive ? (
          <ChatHistory
            chatHistory={chatHistory}
            botEndRef={botEndRef}
          />
        ) : (
          <div className="chat-empty-state">
            {botStatus === 'waiting' ? (
              <LoadingLogo isMajor={true} textArray={ALFRED_WAKEUP_MESSAGES} />
            ) : (
              <ChatInactive />
            )}
          </div>
        )}
      </div>

      <div className="message-input-container" onClick={closeInfoOverlay}>
        {/* His floor lamp, on the rule in the right corner, behind him */}
        <svg className="alfred-lamp" aria-hidden="true" width={LAMP[0].length * PX} height={LAMP.length * PX} viewBox={`0 0 ${LAMP[0].length} ${LAMP.length}`} shapeRendering="crispEdges">
          {Object.entries(draw([{ rows: LAMP }])).map(([ch, path]) => <path key={ch} className={`px-${PART[ch]}`} d={path} />)}
        </svg>
        <AlfredMascot state={mascotState} activity={query} />
        <form
          onSubmit={handleSubmit}
          id="message-input"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="alfred-prompt" aria-hidden="true">&gt;</span>
          <textarea
            ref={inputRef}
            id="alfred-input"
            rows={1}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Enter sends, Shift+Enter breaks the line, like Claude Code
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form.requestSubmit();
              }
            }}
            onFocus={() => {
              closeInfoOverlay();
              setInputFocused(true);
            }}
            onBlur={() => setInputFocused(false)}
            placeholder="ask about mudit…"
            autoComplete="off"
            aria-label="Message A.L.F.R.E.D."
          />
          <button type="submit" className="alfred-action alfred-send" disabled={!query.trim()} aria-label="Send message">
            ↵
          </button>
        </form>
        <div className="alfred-hints">
          <span className="alfred-hint-keys">↵ send · shift+↵ new line</span>
          {canClear && (
            <button
              type="button"
              className="alfred-action alfred-clear"
              onClick={(e) => {
                e.stopPropagation();
                resetChat();
              }}
              aria-label="Clear chat"
            >
              clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(ChatWindow);
