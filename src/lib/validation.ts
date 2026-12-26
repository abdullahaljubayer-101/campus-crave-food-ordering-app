import { z } from "zod";

const text = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} can have ${max} characters at most`);

export const phone = z.string().trim().regex(/^01[0-9]{9}$/, "Use an 11 digit number that starts with 01");
export const email = z.email("Enter a valid email");
export const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use 72 characters at most")
  .regex(/[a-zA-Z]/, "Add at least one letter")
  .regex(/[0-9]/, "Add at least one number");

/** "user id/random id.jpg", the only shape the photos bucket accepts. */
const photoPath = z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/).nullable();

export const customerSignUp = z.object({ fullName: text("Name", 80), email, phone, password });
export const vendorSignUp = customerSignUp.extend({ shopName: text("Shop name", 60) });

export const profileForm = z.object({
  full_name: text("Name", 80),
  phone: z.union([phone, z.literal("").transform(() => null)]),
  avatar_path: photoPath,
});
export const shopForm = z.object({
  name: text("Shop name", 60),
  description: z.string().trim().max(400, "Use 400 characters at most"),
  logo_path: photoPath,
});
export const productForm = z.object({
  id: z.number().int().positive().nullable(),
  name: text("Name", 80),
  description: text("Description", 600),
  price: z.coerce.number("Enter a price").min(1, "The price must be at least ৳1").max(100000, "This price is too high"),
  isAvailable: z.boolean(),
  imagePath: photoPath,
  categories: z.array(z.number().int()).min(1, "Pick at least one category"),
});

export const id = z.number().int().positive();
export const uuid = z.uuid();

/** The first problem in a form, as a sentence. */
export const firstIssue = (error: z.ZodError) => error.issues[0]?.message ?? "Please check the form";
