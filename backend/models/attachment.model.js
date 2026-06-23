const pool = require('../config/database');

async function getAttachments() {
  const [rows] = await pool.query('SELECT * FROM attachments ORDER BY uploaded_at DESC');
  return rows;
}

async function getAttachmentById(id) {
  const [rows] = await pool.query('SELECT * FROM attachments WHERE id = ? LIMIT 1', [id]);
  return rows.length ? rows[0] : null;
}

async function createAttachment({ reference_type, reference_id, file_name, file_path, uploaded_by }) {
  const [result] = await pool.query(
    'INSERT INTO attachments (reference_type, reference_id, file_name, file_path, uploaded_by) VALUES (?, ?, ?, ?, ?)',
    [reference_type, reference_id, file_name, file_path, uploaded_by]
  );
  return result.insertId;
}

async function deleteAttachment(id) {
  const [result] = await pool.query('DELETE FROM attachments WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  getAttachments,
  getAttachmentById,
  createAttachment,
  deleteAttachment,
};
