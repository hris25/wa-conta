import groq, {
    WHISPER_MODELS,
    SUPPORTED_LANGUAGES,
    RESPONSE_FORMATS,
  } from '../config/groq.config.js';
  import fs from 'fs';
  import path from 'path';
  
  /**
   * Service de transcription Speech-to-Text avec Whisper (Groq)
   */
/**
 * Transcrit un fichier audio en texte
 * @param {string} filePath - Chemin vers le fichier audio
 * @param {Object} options - Options de transcription
 * @param {string} options.language - Code langue (ex: 'fr', 'en')
 * @param {string} options.model - Modèle Whisper à utiliser
 * @param {string} options.responseFormat - Format de réponse
 * @param {number} options.temperature - Créativité (0-1)
 * @param {string} options.prompt - Contexte pour améliorer la précision
 * @returns {Promise<Object>} Résultat de la transcription
 */
export async function transcribeAudio(filePath, options = {}) {
      const startTime = Date.now();
  
      try {
        console.log(`🎤 [STT] Début transcription: ${filePath}`);
  
        // 1. Valider le fichier
        validateFile(filePath);

        // 2. Lire le fichier
        const fileBuffer = fs.readFileSync(filePath);
        const fileName = path.basename(filePath);
        const fileSize = fileBuffer.length;

        console.log(`📁 [STT] Fichier lu: ${fileName} (${formatBytes(fileSize)})`);

        // 3. Déterminer le type MIME
        const mimeType = getMimeType(filePath);
  
        // 4. Créer un objet File pour Groq
        const audioFile = fs.createReadStream(filePath);
  
        // 5. Préparer les options
        const transcriptionOptions = {
          file: audioFile,
          model: options.model || WHISPER_MODELS.LARGE_V3,
          language: options.language || SUPPORTED_LANGUAGES.FRENCH,
          response_format: options.responseFormat || RESPONSE_FORMATS.VERBOSE_JSON,
          temperature: options.temperature ?? 0, // 0 = pas de créativité
        };
  
        // Ajouter le prompt si fourni (aide à la précision)
        if (options.prompt) {
          transcriptionOptions.prompt = options.prompt;
        }
  
        console.log('🔄 [STT] Envoi à Whisper (Groq)...');
  
        // 6. Appeler Whisper
        const transcription = await groq.audio.transcriptions.create(
          transcriptionOptions
        );
  
        const duration = Date.now() - startTime;
  
        // 7. Extraire le texte
        const text = transcription.text?.trim();
  
        // 8. Valider la transcription
        if (!text || text.length < 2) {
          throw new Error('Transcription vide ou invalide');
        }
  
        if (text === '...' || text === '.') {
          throw new Error('Audio inaudible ou trop court');
        }
  
        console.log(`✅ [STT] Transcription réussie en ${duration}ms`);
        console.log(`📝 [STT] Texte (${text.length} caractères): "${text.substring(0, 100)}..."`);
  
        // 9. Construire la réponse
        const result = {
          success: true,
          text: text,
          metadata: {
            filePath: filePath,
            fileName: fileName,
            fileSize: fileSize,
            mimeType: mimeType,
            duration: `${duration}ms`,
            model: transcriptionOptions.model,
            language: transcription.language || options.language,
            textLength: text.length,
            timestamp: new Date().toISOString(),
          },
        };
  
        // Ajouter les infos détaillées si verbose_json
        if (options.responseFormat === RESPONSE_FORMATS.VERBOSE_JSON) {
          result.segments = transcription.segments; // Segments avec timestamps
          result.words = transcription.words; // Mots individuels
        }
  
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
  
        console.error(`❌ [STT] Erreur transcription (${duration}ms):`, error.message);
  
        return {
          success: false,
          error: error.message,
          metadata: {
            filePath: filePath,
            duration: `${duration}ms`,
            timestamp: new Date().toISOString(),
          },
        };
      }
    }
  
    /**
     * Transcrit un buffer audio directement
     * @param {Buffer} buffer - Buffer audio
     * @param {string} fileName - Nom du fichier (pour extension)
     * @param {Object} options - Options de transcription
     * @returns {Promise<Object>} Résultat de la transcription
     */
/**
 * Transcrit un buffer audio directement
 * @param {Buffer} buffer - Buffer audio
 * @param {string} fileName - Nom du fichier (pour extension)
 * @param {Object} options - Options de transcription
 * @returns {Promise<Object>} Résultat de la transcription
 */
export async function transcribeBuffer(buffer, fileName, options = {}) {
      const startTime = Date.now();
  
      try {
        console.log(`🎤 [STT] Transcription buffer: ${fileName}`);
  
        // Valider le buffer
        if (!buffer || buffer.length === 0) {
          throw new Error('Buffer vide');
        }
  
        if (buffer.length > 25 * 1024 * 1024) {
          throw new Error('Buffer trop volumineux (max 25 MB)');
        }
  
        const mimeType = getMimeType(fileName);
        const audioFile = new File([buffer], fileName, { type: mimeType });
  
        const transcriptionOptions = {
          file: audioFile,
          model: options.model || WHISPER_MODELS.LARGE_V3,
          language: options.language || SUPPORTED_LANGUAGES.FRENCH,
          response_format: options.responseFormat || RESPONSE_FORMATS.JSON,
          temperature: options.temperature ?? 0,
        };
  
        if (options.prompt) {
          transcriptionOptions.prompt = options.prompt;
        }
  
        console.log('🔄 [STT] Envoi à Whisper...');
  
        const transcription = await groq.audio.transcriptions.create(
          transcriptionOptions
        );
  
        const text = transcription.text?.trim();
        const duration = Date.now() - startTime;
  
        if (!text || text.length < 2 || text === '...') {
          throw new Error('Transcription invalide');
        }
  
        console.log(`✅ [STT] Transcription buffer réussie en ${duration}ms`);
  
        return {
          success: true,
          text: text,
          metadata: {
            fileName: fileName,
            fileSize: buffer.length,
            mimeType: mimeType,
            duration: `${duration}ms`,
            model: transcriptionOptions.model,
            language: transcription.language || options.language,
            textLength: text.length,
            timestamp: new Date().toISOString(),
          },
        };
      } catch (error) {
        const duration = Date.now() - startTime;
  
        console.error(`❌ [STT] Erreur transcription buffer (${duration}ms):`, error.message);
  
        return {
          success: false,
          error: error.message,
          metadata: {
            fileName: fileName,
            duration: `${duration}ms`,
            timestamp: new Date().toISOString(),
          },
        };
      }
    }
  
    /**
     * Transcrit plusieurs fichiers en batch
     * @param {string[]} filePaths - Tableau de chemins de fichiers
     * @param {Object} options - Options de transcription
     * @returns {Promise<Object[]>} Résultats des transcriptions
     */
/**
 * Transcrit plusieurs fichiers en batch
 * @param {string[]} filePaths - Tableau de chemins de fichiers
 * @param {Object} options - Options de transcription
 * @returns {Promise<Object[]>} Résultats des transcriptions
 */
export async function transcribeBatch(filePaths, options = {}) {
      console.log(`🎤 [STT] Transcription batch: ${filePaths.length} fichiers`);
  
      const results = [];
  
      for (const filePath of filePaths) {
        const result = await transcribeAudio(filePath, options);
        results.push(result);
      }
  
      const successCount = results.filter((r) => r.success).length;
      console.log(`✅ [STT] Batch terminé: ${successCount}/${filePaths.length} succès`);
  
      return results;
    }
  
    /**
     * Valide qu'un fichier existe et est accessible
     * @private
     */
function validateFile(filePath) {
    if (!filePath) {
      throw new Error('Chemin de fichier non fourni');
    }

    if (!fs.existsSync(filePath)) {
      throw new Error(`Fichier introuvable: ${filePath}`);
    }

    const stats = fs.statSync(filePath);

    if (!stats.isFile()) {
      throw new Error(`Le chemin ne pointe pas vers un fichier: ${filePath}`);
    }

    if (stats.size === 0) {
      throw new Error('Fichier vide');
    }

    if (stats.size > 25 * 1024 * 1024) {
      throw new Error(`Fichier trop volumineux: ${formatBytes(stats.size)} (max 25 MB)`);
    }

    // Vérifier l'extension
    const ext = path.extname(filePath).toLowerCase();
    const supportedExts = ['.ogg', '.mp3', '.wav', '.m4a', '.webm', '.mp4', '.mpeg', '.mpga'];

    if (!supportedExts.includes(ext)) {
      throw new Error(`Extension non supportée: ${ext}`);
    }
  }
  
    /**
     * Détermine le type MIME depuis l'extension
     * @private
     */
function getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();

    const mimeTypes = {
      '.ogg': 'audio/ogg',
      '.mp3': 'audio/mpeg',
      '.wav': 'audio/wav',
      '.m4a': 'audio/m4a',
      '.webm': 'audio/webm',
      '.mp4': 'audio/mp4',
      '.mpeg': 'audio/mpeg',
      '.mpga': 'audio/mpeg',
    };

    return mimeTypes[ext] || 'audio/mpeg';
  }
  
    /**
     * Formate les bytes en unités lisibles
     * @private
     */
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
