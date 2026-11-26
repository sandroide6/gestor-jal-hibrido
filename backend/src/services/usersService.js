'use strict';
const { v4: uuidv4 } = require('uuid');
const { Sequelize } = require('sequelize');
const { User, Jal } = require('../models');
const { hashPassword } = require('./authService');

async function listEdiles(jalId) {
  return User.findAll({
    where: { jal_id: jalId, role: 'edil', active: true },
    attributes: ['id', 'name', 'cargo_titulo'],
    order: [['name', 'ASC']],
  });
}

async function listAdmins(jalId) {
  return User.findAll({
    where: { jal_id: jalId, role: 'administrador', active: true },
    attributes: ['id'],
  });
}

async function listUsers(jalId, { page = 1, limit = 50 } = {}) {
  const offset = (page - 1) * limit;
  const { count, rows } = await User.findAndCountAll({
    where: { jal_id: jalId },
    attributes: ['id', 'name', 'email', 'role', 'active', 'cargo_titulo', 'created_at'],
    order: [['name', 'ASC']],
    limit,
    offset,
  });
  return { data: rows, total: count, page, limit, pages: Math.ceil(count / limit) };
}

// Los correos se guardan en minúsculas y se comparan sin distinguir mayúsculas: el
// ingreso con Google busca así, y dos cuentas «Ana@x.co» y «ana@x.co» harían que alguien
// entrara en la cuenta equivocada (auditoría 2026-11-26, M-3).
function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : email;
}

// Una contraseña temporal sirve 72 horas (TEMP_PASSWORD_HOURS): auditoría 2026-11-26, M-1
function tempPasswordExpiry(now = Date.now()) {
  const hours = parseInt(process.env.TEMP_PASSWORD_HOURS || '72', 10) || 72;
  return new Date(now + hours * 60 * 60 * 1000);
}

async function findUserByEmail(email) {
  return User.findOne({
    where: Sequelize.where(Sequelize.fn('lower', Sequelize.col('email')), normalizeEmail(email)),
  });
}

async function findUserInJal(id, jalId) {
  return User.findOne({ where: { id, jal_id: jalId } });
}

async function findUserByPk(userId) {
  return User.findByPk(userId);
}

async function findUserWithPassword(userId) {
  return User.scope('withPassword').findByPk(userId);
}

async function getUserProfile(userId) {
  return User.findByPk(userId, {
    attributes: ['id', 'name', 'email', 'role', 'cargo_titulo', 'signature_path', 'signature_data', 'totp_enabled', 'created_at'],
  });
}

async function findJalById(jalId) {
  return Jal.findByPk(jalId, { attributes: ['id', 'name'] });
}

async function createUser({ jalId, name, email, role, password, cargo_titulo }) {
  const password_hash = await hashPassword(password);
  // La contraseña la eligió el administrador: el usuario debe cambiarla al entrar
  return User.create({
    id: uuidv4(), jal_id: jalId, name, email: normalizeEmail(email), role, password_hash, must_change_password: true,
    temp_password_expires_at: tempPasswordExpiry(),
    cargo_titulo: cargo_titulo || null,
  });
}

async function countActiveAdmins(jalId) {
  return User.count({ where: { jal_id: jalId, role: 'administrador', active: true } });
}

async function deactivateUser(user) {
  await user.update({ active: false, tokens_invalid_before: new Date() });
}

async function updateUser(user, updates) {
  await user.update(updates);
}

async function saveSignature(user, base64) {
  await user.update({ signature_data: base64, signature_path: null });
}

async function getSignatureData(userId) {
  return User.unscoped().findByPk(userId, { attributes: ['signature_data'] });
}

async function clearSignature(user) {
  if (user) await user.update({ signature_data: null, signature_path: null });
}

async function hardDeleteUser(user) {
  await user.destroy({ force: true });
}

module.exports = {
  normalizeEmail,
  tempPasswordExpiry,
  listEdiles,
  listAdmins,
  listUsers,
  findUserByEmail,
  findUserInJal,
  findUserByPk,
  findUserWithPassword,
  getUserProfile,
  findJalById,
  createUser,
  countActiveAdmins,
  deactivateUser,
  updateUser,
  saveSignature,
  getSignatureData,
  clearSignature,
  hardDeleteUser,
};
