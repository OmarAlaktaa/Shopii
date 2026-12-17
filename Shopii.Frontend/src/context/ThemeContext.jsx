import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { applyTheme } from "../theme/applyTheme.js";
import { themeConfig } from "../theme/config.js";

const ThemeContext = createContext(null);

/* Keep this slightly longer than the CSS transition so the class is not
   removed while colours are still animating. */
const THEME_TRANSITION_MS = 450;

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(themeConfig.mode);
  const transitionTimer = useRef();

  useEffect(() => {
    applyTheme({ mode });
  }, [mode]);

  useEffect(
    () => () => {
      window.clearTimeout(transitionTimer.current);
      document.documentElement.classList.remove("theme-transition");
    },
    [],
  );

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    const next = mode === "dark" ? "light" : "dark";

    root.getBoundingClientRect();
    applyTheme({ mode: next });
    setMode(next);

    transitionTimer.current = window.setTimeout(() => {
      root.classList.remove("theme-transition");
      transitionTimer.current = undefined;
    }, THEME_TRANSITION_MS);
  }, [mode]);

  const value = useMemo(() => ({ mode, toggleTheme }), [mode, toggleTheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
