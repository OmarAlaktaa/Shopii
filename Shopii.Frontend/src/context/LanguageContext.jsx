import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  loadLabels,
  loadLanguages,
} from "../services/localization/labelService.js";
import { setTranslator } from "../services/localization/translator.js";
import { applyLanguage } from "../theme/applyLanguage.js";
import { setFormatLocale } from "../utils/format.js";

const LanguageContext = createContext(null);
const DEFAULT_CODE = "en";

function interpolate(template, params) {
  if (!params) return template;
  return template.replaceAll(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(params, name)
      ? String(params[name])
      : match,
  );
}

function makeTranslator(labels, fallback, code) {
  const locale = code === "ar" ? "ar-u-nu-latn" : "en-US";

  return function translate(key, params) {
    let template;

    if (params && Object.prototype.hasOwnProperty.call(params, "count")) {
      const category = new Intl.PluralRules(locale).select(params.count);
      template =
        labels[`${key}.${category}`] ??
        fallback[`${key}.${category}`] ??
        labels[`${key}.other`] ??
        fallback[`${key}.other`];
    }

    template = template ?? labels[key] ?? fallback[key] ?? key;
    return interpolate(template, params);
  };
}

export function LanguageProvider({ children }) {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [dir, setDir] = useState("ltr");
  const [languages, setLanguages] = useState([]);
  const [dictionaries, setDictionaries] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([loadLanguages(), loadLabels(DEFAULT_CODE)])
      .then(([available, defaults]) => {
        if (!active) return;
        setLanguages(available);
        setDictionaries({ [DEFAULT_CODE]: defaults });
        setDir(
          available.find((language) => language.code === DEFAULT_CODE)?.dir ??
            "ltr",
        );
        setReady(true);
      })
      .catch(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const t = useMemo(
    () =>
      makeTranslator(
        dictionaries[code] ?? {},
        dictionaries[DEFAULT_CODE] ?? {},
        code,
      ),
    [dictionaries, code],
  );

  // Register synchronously during render so non-React helpers (lazy label
  // getters, formatters, API errors) see the new language on the same render.
  setTranslator(t);

  useEffect(() => {
    setFormatLocale(code);
    applyLanguage(code, dir);
  }, [code, dir]);

  const setLanguage = useCallback(
    async (nextCode) => {
      const language = languages.find((entry) => entry.code === nextCode);
      if (!language) return;

      try {
        const labels = await loadLabels(nextCode);
        setDictionaries((current) => ({ ...current, [nextCode]: labels }));
        setDir(language.dir);
        setCode(nextCode);
      } catch {
        // Keep the current language if the API cannot serve the new labels.
      }
    },
    [languages],
  );

  const value = useMemo(
    () => ({ code, dir, languages, ready, t, setLanguage }),
    [code, dir, languages, ready, t, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {ready ? children : null}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context)
    throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
