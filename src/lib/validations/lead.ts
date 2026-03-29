import { z } from "zod";

export const leadFormSchema = z.object({
  name: z.string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres")
    .regex(/^[a-zA-ZÀ-ÿ\s'-]+$/, "Nome contém caracteres inválidos"),
  
  phone: z.string()
    .min(10, "Telefone deve ter pelo menos 10 dígitos")
    .max(15, "Telefone deve ter no máximo 15 dígitos")
    .regex(/^[\d\s()+-]+$/, "Telefone contém caracteres inválidos"),
  
  email: z.string()
    .email("Email inválido")
    .max(255, "Email muito longo")
    .optional()
    .or(z.literal("")),
  
  message: z.string()
    .max(2000, "Mensagem deve ter no máximo 2000 caracteres")
    .optional()
    .or(z.literal("")),
});

export type LeadFormData = z.infer<typeof leadFormSchema>;
