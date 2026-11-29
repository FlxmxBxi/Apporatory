/* Turns a typed or pasted list into student names: one per line (or comma
   separated when it's all on one line), trimmed, blanks dropped. */
window.parseStudentNames = function (text) {
  var lines = String(text || '').split(/\r?\n|\t/);
  if (lines.filter(function (l) { return l.trim(); }).length === 1 && lines.join('').indexOf(',') >= 0) {
    lines = lines.join('').split(',');
  }
  return lines
    .map(function (l) { return l.replace(/^\s*\d+[.)]\s+/, '').replace(/\s+/g, ' ').trim().slice(0, 60); })
    .filter(Boolean);
};
