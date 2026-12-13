import { useEffect } from 'react';

let count = 0;
/** Full-screen mode for quizzes, lessons and drawing: hides the kid tab bar so it can't cover answers
 *  (and can't be tapped by accident mid-quiz). The ✕ / back buttons on each screen still exit. */
export function useFocusMode() {
  useEffect(() => {
    count++;
    document.body.classList.add('focus-mode');
    return () => {
      count--;
      if (count <= 0) { count = 0; document.body.classList.remove('focus-mode'); }
    };
  }, []);
}

/** Ref callback: when a button appears (e.g. "Next ▸" after an answer), scroll just enough to show it. */
export const reveal = (el: HTMLElement | null) => {
  if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
};
/** New question: back to the top so the question and answers start in view. */
export const toTop = () => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
