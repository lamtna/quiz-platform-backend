const PERMISSIONS = {
  // Admin management
  manage_admins: 'manage_admins',

  // Role management
  manage_roles: 'manage_roles',

  // Content management
  manage_questions: 'manage_questions',
  view_questions: 'view_questions',
  manage_categories: 'manage_categories',
  view_categories: 'view_categories',

  // Media
  upload_media: 'upload_media',

  // Packages & Payments
  manage_packages: 'manage_packages',
  manage_coupons: 'manage_coupons',
  manage_orders: 'manage_orders',
  manage_payments: 'manage_payments',

  // Games
  manage_games: 'manage_games',
  view_games: 'view_games',

  // Statistics
  view_statistics: 'view_statistics',

  // Backups
  manage_backups: 'manage_backups',

  // Settings
  manage_settings: 'manage_settings',
};

const ROLE_PERMISSIONS = {
  SuperAdmin: Object.values(PERMISSIONS),
  Editor: [
    PERMISSIONS.manage_questions,
    PERMISSIONS.view_questions,
    PERMISSIONS.manage_categories,
    PERMISSIONS.view_categories,
    PERMISSIONS.upload_media,
    PERMISSIONS.view_games,
    PERMISSIONS.view_statistics,
  ],
  Viewer: [
    PERMISSIONS.view_questions,
    PERMISSIONS.view_categories,
    PERMISSIONS.view_games,
    PERMISSIONS.view_statistics,
  ],
};

module.exports = { PERMISSIONS, ROLE_PERMISSIONS };
