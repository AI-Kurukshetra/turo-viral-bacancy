import { z } from "zod";

export const driverLicenseSchema = z
  .string()
  .min(8, "License number is too short")
  .refine((value) => value.toLowerCase().startsWith("bacancy"), {
    message: "License number must start with bacancy"
  });
