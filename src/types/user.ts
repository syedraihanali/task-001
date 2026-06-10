import type { Role } from "./role";

/** Plain, serializable user shape passed between server and client components. */
export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}
