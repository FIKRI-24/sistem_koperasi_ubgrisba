const ROLES = {
  MANAGER: 'Manager',
  BENDAHARA: 'Bendahara',
  KASIR: 'Kasir',
  LOGISTIK: 'Logistik',
};

const normalizeRole = (role) => String(role || '').toLowerCase().replace(/\s+/g, '_');

const hasRole = (user, allowedRoles) => {
  const userRole = normalizeRole(user?.role?.name);
  return allowedRoles.map(normalizeRole).includes(userRole);
};

module.exports = {
  ROLES,
  normalizeRole,
  hasRole,
};
