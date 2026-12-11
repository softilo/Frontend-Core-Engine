/**
 * Core User Roles
 * (প্রয়োজনে ক্লায়েন্ট প্রজেক্টের জন্য এখানে নতুন রোল যোগ করতে পারবেন)
 */
export enum IUserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  ADMIN = "ADMIN",
  USER = "USER",
}

/**
 * User Account Status
 */
export enum IUserStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  BLOCKED = "BLOCKED",
}

/**
 * Core User Interface
 */
export interface IUser {
  id: string;
  name: string;
  email: string;
  role: IUserRole;
  status: IUserStatus;
  avatar?: string;
  phone?: string;
  isEmailVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Auth Session / Token Payload Interface
 */
export interface IAuthUser {
  id: string;
  name: string;
  email: string;
  role: IUserRole;
  avatar?: string;
}