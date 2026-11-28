export function findUserById(store, id) {
  return store.users.find((user) => user.id === id) || null;
}

export function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    createdAt: user.createdAt,
  };
}
