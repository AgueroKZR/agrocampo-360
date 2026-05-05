import { users } from "@/data/seed";

export const DEFAULT_USER_ID = "u-supervisor";

export function getUserById(userId?: string | null) {
  return users.find((user) => user.id === userId) ?? users.find((user) => user.id === DEFAULT_USER_ID) ?? users[0];
}
