import Groq from 'groq-sdk';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

// Vérifier que la clé API est présente
if (!process.env.GROQ_API_KEY) {
  throw new Error('GROQ_API_KEY manquante dans le fichier .env');
}

// Initialiser le client Groq
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Modèles Whisper disponibles sur Groq
export const WHISPER_MODELS = {
  LARGE_V3: 'whisper-large-v3',         // Le plus précis
  LARGE_V3_TURBO: 'whisper-large-v3-turbo', // Plus rapide (si disponible)
};

// Langues supportées
export const SUPPORTED_LANGUAGES = {
  FRENCH: 'fr',
  ENGLISH: 'en',
  SPANISH: 'es',
  GERMAN: 'de',
  ITALIAN: 'it',
  PORTUGUESE: 'pt',
  ARABIC: 'ar',
  AUTO: undefined, // Détection automatique
};

// Formats de réponse
export const RESPONSE_FORMATS = {
  JSON: 'json',
  VERBOSE_JSON: 'verbose_json', // Avec timestamps et confiance
  TEXT: 'text',
  SRT: 'srt',  // Sous-titres
  VTT: 'vtt',  // Sous-titres WebVTT
};

export default groq;