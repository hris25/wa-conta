import notesService from '../services/notes.service.js';

export const create = (req, res) => { 
    notesService.create(req.body.note);
    res.json({ ok: true });
  };
  
export const findAll = (req, res) => {
    res.json(notesService.findAll());
  };