import { describe, expect, it } from "vitest";
import { sanitizeRedirectPath } from "@/lib/auth";
import { loginSchema, registerSchema } from "@/validation/authValidation";

describe("authValidation", () => {
  describe("registerSchema", () => {
    const validBase = {
      fullName: "Amina Rahman",
      email: "amina@example.com",
      phone: "+8801712345678",
      password: "Password123",
      confirmPassword: "Password123",
      agreeTerms: true,
    };

    it("accepts TENANT and OWNER roles with valid fields", () => {
      expect(
        registerSchema.safeParse({ ...validBase, role: "TENANT" }).success,
      ).toBe(true);
      expect(
        registerSchema.safeParse({ ...validBase, role: "OWNER" }).success,
      ).toBe(true);
    });

    it("rejects ADMIN role escalation", () => {
      const result = registerSchema.safeParse({ ...validBase, role: "ADMIN" });
      expect(result.success).toBe(false);
    });

    it("rejects passwords shorter than 8 characters", () => {
      const result = registerSchema.safeParse({
        ...validBase,
        role: "TENANT",
        password: "short",
        confirmPassword: "short",
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid email addresses", () => {
      const result = registerSchema.safeParse({
        ...validBase,
        role: "TENANT",
        email: "not-an-email",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("loginSchema", () => {
    it("accepts a valid email and password", () => {
      const result = loginSchema.safeParse({
        email: "tenant@example.com",
        password: "secret123",
      });
      expect(result.success).toBe(true);
    });

    it("rejects an invalid email", () => {
      const result = loginSchema.safeParse({
        email: "invalid-email",
        password: "secret123",
      });
      expect(result.success).toBe(false);
    });

    it("requires a password of at least 6 characters", () => {
      expect(
        loginSchema.safeParse({ email: "tenant@example.com", password: "" })
          .success,
      ).toBe(false);
      expect(
        loginSchema.safeParse({
          email: "tenant@example.com",
          password: "12345",
        }).success,
      ).toBe(false);
    });
  });

  describe("sanitizeRedirectPath", () => {
    it("accepts safe relative paths with query strings", () => {
      expect(sanitizeRedirectPath("/properties/123?tab=rooms")).toBe(
        "/properties/123?tab=rooms",
      );
      expect(sanitizeRedirectPath(" /dashboard/tenant#overview ")).toBe(
        "/dashboard/tenant#overview",
      );
    });

    it("rejects protocol-relative, external URLs, and javascript: URIs", () => {
      expect(sanitizeRedirectPath("//evil.com")).toBeNull();
      expect(sanitizeRedirectPath("https://evil.com")).toBeNull();
      expect(sanitizeRedirectPath("javascript:alert(1)")).toBeNull();
      expect(sanitizeRedirectPath("/\\evil.com")).toBeNull();
      expect(sanitizeRedirectPath("")).toBeNull();
      expect(sanitizeRedirectPath(null)).toBeNull();
    });
  });
});
