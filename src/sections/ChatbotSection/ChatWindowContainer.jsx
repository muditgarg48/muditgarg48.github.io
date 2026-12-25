import React, {useState, useEffect, useRef, useCallback} from 'react';
import axios from 'axios';
import ChatWindow from './ChatWindow/ChatWindow';
import { useSiteMode } from '../../context/SiteModeContext';
import { DEPLOYMENT_URL, checkBotStatus, useBotStatus } from '../../hooks/useBotStatus';
import { bump } from '../../utils/achievements';

const PING_INTERVAL = 14 * 60 * 1000; // 14 minutes
const THINKING_MESSAGE = "Thinking ...";

const getInitMessage = (isFreelance) => ({
  person: "bot",
  message: isFreelance 
    ? "Hi! I'm A.L.F.R.E.D., Mudit's freelance assistant. Ask me anything and I'll try to help you with information as much as I can." 
    : "Hi! I'm A.L.F.R.E.D., Mudit's portfolio assistant. Ask me anything about his professional background, skills, and projects!",
  sources: [],
});

const ChatWindowContainer = ({ onMinimize, onClose }) => {
  const { isFreelance } = useSiteMode();
  
  const [query, setQuery] = useState("");
  const botStatus = useBotStatus();
  const chatActive = botStatus === "online";
  const [chatHistory, setChatHistory] = useState([getInitMessage(isFreelance)]);

  // Re-initialize chat message when site mode changes
  useEffect(() => {
    setChatHistory([getInitMessage(isFreelance)]);
  }, [isFreelance]);

  const botEndRef = useRef(null);

  // Scroll the transcript itself, not via scrollIntoView, which would also nudge the overflow-hidden dock
  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      const history = botEndRef.current?.parentElement;
      history?.scrollTo({ top: history.scrollHeight, behavior: "smooth" });
    });
  }, []);

  // On every change, not just length: the answer replaces "Thinking ..." in place
  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, scrollToBottom]);

  const pingServer = useCallback(async () => {
    try {
      await axios.get(`${DEPLOYMENT_URL}/stay_alive`);
    } catch (error) {
      console.error("Stay-alive ping failed:", error);
    }
  }, []);

  useEffect(() => {
    checkBotStatus(); // the page checked on load; opening the chat tries again (an offline server may be back)
    pingServer();
    const intervalId = setInterval(pingServer, PING_INTERVAL);
    return () => clearInterval(intervalId);
  }, [pingServer]);

  const resetChat = useCallback(() => {
    setChatHistory([getInitMessage(isFreelance)]);
  }, [isFreelance]);

  const replaceThinkingMessage = useCallback((newMessage) => {
    setChatHistory(prevHistory => {
      const lastIndex = prevHistory.length - 1;
      if (prevHistory[lastIndex]?.message === THINKING_MESSAGE) {
        return [
          ...prevHistory.slice(0, lastIndex),
          newMessage
        ];
      }
      return prevHistory;
    });
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    e.target.reset();
    
    const userQuery = query.trim();
    if (!userQuery) return;
    
    setQuery("");
    
    const userMessage = { person: "user", message: userQuery };
    const thinkingMessage = { person: "bot", message: THINKING_MESSAGE, pending: true };
    
    setChatHistory(prevHistory => [...prevHistory, userMessage, thinkingMessage]);

    try {
      const formData = new FormData();
      formData.append('user_query', userQuery);
      formData.append('site_mode', isFreelance ? 'freelance' : 'recruiter');
      const response = await axios.post(`${DEPLOYMENT_URL}/query`, formData);
      bump('questions');

      replaceThinkingMessage({
        person: "bot",
        message: response.data.answer,
        sources: response.data.sources || []
      });
    } catch (error) {
      const errorMessage = error.response?.data?.error
        ? `Could not retrieve an answer because ${error.response.data.error}`
        : "Could not retrieve an answer due to a server error";
      
      replaceThinkingMessage({
        person: "system",
        message: errorMessage
      });
      console.error("Chat error:", error);
    }
  }, [query, replaceThinkingMessage]);

  return (
    <ChatWindow 
      query={query}
      setQuery={setQuery}
      chatHistory={chatHistory}
      chatActive={chatActive}
      botStatus={botStatus}
      botEndRef={botEndRef}
      handleSubmit={handleSubmit}
      resetChat={resetChat}
      onMinimize={onMinimize}
      onClose={onClose}
    />
  );
};

export default ChatWindowContainer;