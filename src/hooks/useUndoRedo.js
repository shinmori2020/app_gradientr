import { useState, useCallback, useRef } from 'react';

const MAX_HISTORY_SIZE = 50;

export const useUndoRedo = (initialState) => {
  const [state, setState] = useState(initialState);
  const historyRef = useRef([initialState]);
  const currentIndexRef = useRef(0);
  const isUndoRedoActionRef = useRef(false);

  // Update state and add to history
  const updateState = useCallback((newState) => {
    // If this is being called from undo/redo, don't add to history
    if (isUndoRedoActionRef.current) {
      setState(newState);
      return;
    }

    // Get state value (handle function updaters)
    const stateValue = typeof newState === 'function' ? newState(state) : newState;

    // Don't add to history if state hasn't changed
    if (JSON.stringify(stateValue) === JSON.stringify(state)) {
      return;
    }

    // Remove any future states if we're not at the end
    const newHistory = historyRef.current.slice(0, currentIndexRef.current + 1);

    // Add new state to history
    newHistory.push(stateValue);

    // Limit history size
    if (newHistory.length > MAX_HISTORY_SIZE) {
      newHistory.shift();
    } else {
      currentIndexRef.current++;
    }

    historyRef.current = newHistory;
    setState(stateValue);
  }, [state]);

  // Undo
  const undo = useCallback(() => {
    if (currentIndexRef.current > 0) {
      currentIndexRef.current--;
      isUndoRedoActionRef.current = true;
      setState(historyRef.current[currentIndexRef.current]);
      isUndoRedoActionRef.current = false;
    }
  }, []);

  // Redo
  const redo = useCallback(() => {
    if (currentIndexRef.current < historyRef.current.length - 1) {
      currentIndexRef.current++;
      isUndoRedoActionRef.current = true;
      setState(historyRef.current[currentIndexRef.current]);
      isUndoRedoActionRef.current = false;
    }
  }, []);

  // Check if undo/redo is available
  const canUndo = currentIndexRef.current > 0;
  const canRedo = currentIndexRef.current < historyRef.current.length - 1;

  // Reset history
  const resetHistory = useCallback((newInitialState) => {
    historyRef.current = [newInitialState];
    currentIndexRef.current = 0;
    setState(newInitialState);
  }, []);

  return {
    state,
    setState: updateState,
    undo,
    redo,
    canUndo,
    canRedo,
    resetHistory,
  };
};
