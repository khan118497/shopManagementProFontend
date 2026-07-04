import { Permission } from "./permission";
import { Role } from "./role";

export interface User {

  id?: number;

  nom: string;

  email: string;

  password?: string;

  role: Role;

  permissions: Permission[];

}