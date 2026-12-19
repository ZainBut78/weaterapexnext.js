// City / country insight blocks ka text — har zaban ki apni file (SEO recovery, Dec 2026)
import en from './en';
import de from './de';
import it from './it';
import ja from './ja';
import fr from './fr';
import es from './es';

const TEXTS = { en, de, it, ja, fr, es };

export function insightText(lang) {
  return TEXTS[lang] || en;
}
