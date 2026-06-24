const Role = {
  tableName: 'roles',
  columns: {
    id: 'id',
    name: 'name',
    description: 'description',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
  relations: {
    users: {
      table: 'users',
      foreignKey: 'role_id',
      localKey: 'id',
    },
  },
};

module.exports = Role;
