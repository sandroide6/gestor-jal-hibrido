'use strict';
// Auditoría 2026-11-26 (M-3): el correo era único distinguiendo mayúsculas, pero el ingreso
// con Google y el inicio de sesión buscan sin distinguirlas. Dos cuentas «Ana@x.co» y
// «ana@x.co» harían entrar a alguien en la cuenta equivocada.
//
// 1. Pasa a minúsculas los correos que no chocan con otro.
// 2. Si no queda ningún choque, crea el índice único sobre lower(email).
// Si hay choques NO falla el despliegue: los deja como están y avisa en el log (solo el
// conteo). Una vez resueltos, el índice se crea a mano en Supabase con:
//   CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));
// El código nuevo ya guarda y compara en minúsculas.
module.exports = {
  async up(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);
    await q(`UPDATE users u SET email = lower(u.email)
             WHERE u.email <> lower(u.email)
               AND NOT EXISTS (SELECT 1 FROM users o WHERE o.id <> u.id AND lower(o.email) = lower(u.email))`);
    const [[{ n }]] = await q('SELECT count(*)::int AS n FROM (SELECT lower(email) FROM users GROUP BY lower(email) HAVING count(*) > 1) x');
    if (n > 0) {
      console.warn(`[migración 0036] ${n} correo(s) repetidos con distinta mayúscula: no se creó el índice único. Resuélvalos y cree el índice a mano (ver la migración).`);
      return;
    }
    await q('CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_key ON users (lower(email))');
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS users_email_lower_key');
  },
};
