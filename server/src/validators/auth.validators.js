import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2),
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  password: z.string().min(6)
});

export const loginSchema = z.object({
  emailOrUsername: z.string().min(3),
  password: z.string().min(6)
});

export const forgotSchema = z.object({
  email: z.string().email()
});

export const resetSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(6)
});
