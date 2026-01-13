const notes = [];

exports.create = (note) => {
  notes.push(note);
};

exports.findAll = () => notes;
