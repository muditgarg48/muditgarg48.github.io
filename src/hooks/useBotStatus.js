"use client";

import { useSyncExternalStore } from 'react';
import axios from 'axios';

export const DEPLOYMENT_URL = "https://self-rag-system.onrender.com";

// ALFRED's server: waiting · online · offline. Checked once from page load (the first subscriber), so the
// butler by the rail and the one in the chat always agree on whether he's awake
let status = "waiting";
let inflight = null;
const listeners = new Set();

const setStatus = (next) => {
  status = next;
  listeners.forEach((listener) => listener());
};

// Shares a check already on its way (a cold server can take a minute to answer)
export const checkBotStatus = () => {
  inflight ??= axios.get(DEPLOYMENT_URL)
    .then((response) => setStatus(response.status === 200 ? "online" : "offline"))
    .catch((error) => {
      setStatus("offline");
      console.error("Server status check failed:", error);
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
};

let checked = false;
const subscribe = (listener) => {
  listeners.add(listener);
  if (!checked) {
    checked = true;
    checkBotStatus();
  }
  return () => listeners.delete(listener);
};

export const useBotStatus = () => useSyncExternalStore(subscribe, () => status, () => "waiting");
