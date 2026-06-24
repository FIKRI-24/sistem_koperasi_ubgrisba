const User = {
  tableName: 'users',
  columns: {
    id: 'id',
    roleId: 'role_id',
    name: 'name',
    username: 'username',
    email: 'email',
    password: 'password',
    status: 'status',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
  relations: {
    role: {
      table: 'roles',
      foreignKey: 'role_id',
      localKey: 'id',
    },
  },
};

module.exports = User;
