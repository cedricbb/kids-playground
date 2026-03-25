import { z } from 'zod';

export const emailSchema = z
  .string()
  .email('Adresse email invalide.');

export const passwordSchema = z
  .string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères.');

export const displayNameSchema = z
  .string()
  .min(2, 'Le nom doit contenir au moins 2 caractères.')
  .max(50, 'Le nom ne peut pas dépasser 50 caractères.');

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  displayName: displayNameSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Le mot de passe est requis.'),
});

export const magicLinkSchema = z.object({
  email: emailSchema,
});
