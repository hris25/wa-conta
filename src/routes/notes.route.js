import express from 'express';
const router = express.Router();
import notesController from '../controllers/notes.controller.js';

router.post('/', notesController.create);
router.get('/', notesController.findAll);

export default router;
