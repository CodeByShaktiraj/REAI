import { describe, expect, it, vi, beforeEach } from "vitest";

const userRepositoryMock = {
  findByEmail: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  setRefreshTokenHash: vi.fn(),
  setVerificationToken: vi.fn(),
  findByVerificationToken: vi.fn(),
  markEmailVerified: vi.fn(),
  setPasswordResetToken: vi.fn(),
  findByPasswordResetToken: vi.fn(),
  resetPassword: vi.fn(),
  findByOAuthId: vi.fn(),
  createOAuthUser: vi.fn(),
  linkOAuthId: vi.fn(),
};
const emailServiceMock = {
  sendVerificationEmail: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
};

vi.mock("@/repositories/userRepository", () => ({ userRepository: userRepositoryMock }));
vi.mock("@/services/emailService", () => ({ emailService: emailServiceMock }));

const { authService } = await import("@/services/authService");

describe("authService.register", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects registration when the email is already taken", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue({ id: "existing" });

    await expect(authService.register("taken@example.com", "password123")).rejects.toThrow(
      /already registered/i
    );
    expect(userRepositoryMock.create).not.toHaveBeenCalled();
  });

  it("creates a user, sends a verification email, and issues tokens on success", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue(null);
    userRepositoryMock.create.mockResolvedValue({
      id: "new-user",
      email: "new@example.com",
      role: "user",
    });

    const result = await authService.register("new@example.com", "password123");

    expect(userRepositoryMock.create).toHaveBeenCalled();
    expect(emailServiceMock.sendVerificationEmail).toHaveBeenCalledWith(
      "new@example.com",
      expect.stringContaining("/verify-email/")
    );
    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(result.user).toEqual({ userId: "new-user", role: "user" });
  });
});

describe("authService.login", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects login for a nonexistent user without revealing that", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue(null);
    await expect(authService.login("nobody@example.com", "password123")).rejects.toThrow(
      /invalid credentials/i
    );
  });

  it("rejects login for an OAuth-only account with no password set", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue({ id: "oauth-user", passwordHash: null });
    await expect(authService.login("oauth@example.com", "password123")).rejects.toThrow(
      /invalid credentials/i
    );
  });
});

describe("authService.forgotPassword", () => {
  beforeEach(() => vi.clearAllMocks());

  it("does nothing (but does not throw) when the account doesn't exist", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue(null);
    await expect(authService.forgotPassword("nobody@example.com")).resolves.toBeUndefined();
    expect(emailServiceMock.sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it("sets a reset token and emails a reset link for an existing account", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue({ id: "user1", email: "real@example.com" });
    await authService.forgotPassword("real@example.com");

    expect(userRepositoryMock.setPasswordResetToken).toHaveBeenCalledWith(
      "user1",
      expect.any(String),
      expect.any(Date)
    );
    expect(emailServiceMock.sendPasswordResetEmail).toHaveBeenCalledWith(
      "real@example.com",
      expect.stringContaining("/reset-password/")
    );
  });
});

describe("authService.resetPassword", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects an invalid or expired token", async () => {
    userRepositoryMock.findByPasswordResetToken.mockResolvedValue(null);
    await expect(authService.resetPassword("bad-token", "newpassword123")).rejects.toThrow(
      /invalid or has expired/i
    );
    expect(userRepositoryMock.resetPassword).not.toHaveBeenCalled();
  });

  it("hashes the new password and clears the reset token for a valid token", async () => {
    userRepositoryMock.findByPasswordResetToken.mockResolvedValue({ id: "user1" });
    await authService.resetPassword("good-token", "newpassword123");
    expect(userRepositoryMock.resetPassword).toHaveBeenCalledWith("user1", expect.any(String));
  });
});

describe("authService.loginWithOAuth", () => {
  beforeEach(() => vi.clearAllMocks());

  it("links to an existing account with the same email instead of creating a duplicate", async () => {
    userRepositoryMock.findByOAuthId.mockResolvedValue(null);
    userRepositoryMock.findByEmail.mockResolvedValue({ id: "existing-user", role: "user" });

    await authService.loginWithOAuth("googleId", "g-123", "existing@example.com");

    expect(userRepositoryMock.linkOAuthId).toHaveBeenCalledWith(
      "existing-user",
      "googleId",
      "g-123"
    );
    expect(userRepositoryMock.createOAuthUser).not.toHaveBeenCalled();
  });

  it("creates a new pre-verified account when no match exists by provider id or email", async () => {
    userRepositoryMock.findByOAuthId.mockResolvedValue(null);
    userRepositoryMock.findByEmail.mockResolvedValue(null);
    userRepositoryMock.createOAuthUser.mockResolvedValue({ id: "brand-new", role: "user" });

    await authService.loginWithOAuth("githubId", "gh-456", "fresh@example.com", "Fresh User");

    expect(userRepositoryMock.createOAuthUser).toHaveBeenCalledWith({
      email: "fresh@example.com",
      name: "Fresh User",
      provider: "githubId",
      providerId: "gh-456",
    });
  });
});
