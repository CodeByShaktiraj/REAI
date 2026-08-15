import { describe, expect, it, vi, beforeEach } from "vitest";

const scanRepositoryMock = {
  create: vi.fn(),
  findByIdForOwner: vi.fn(),
  listForOwner: vi.fn(),
  searchForOwner: vi.fn(),
  setFavorite: vi.fn(),
};
const userRepositoryMock = {
  deductCredit: vi.fn(),
  getCredits: vi.fn(),
};
const scanQueueMock = { add: vi.fn() };
const notificationServiceMock = { notifyLowCredits: vi.fn() };

vi.mock("@/repositories/scanRepository", () => ({ scanRepository: scanRepositoryMock }));
vi.mock("@/repositories/userRepository", () => ({ userRepository: userRepositoryMock }));
vi.mock("@/queue/scanQueue", () => ({ scanQueue: scanQueueMock }));
vi.mock("@/services/notificationService", () => ({ notificationService: notificationServiceMock }));

const { scanService } = await import("@/services/scanService");

describe("scanService.submitScan", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws and never creates a scan when the user has no credits left", async () => {
    userRepositoryMock.deductCredit.mockResolvedValue(false);

    await expect(scanService.submitScan("user1", "https://example.com")).rejects.toThrow(
      /out of scan credits/i
    );
    expect(scanRepositoryMock.create).not.toHaveBeenCalled();
    expect(scanQueueMock.add).not.toHaveBeenCalled();
  });

  it("creates a scan and enqueues a job when a credit is successfully deducted", async () => {
    userRepositoryMock.deductCredit.mockResolvedValue(true);
    userRepositoryMock.getCredits.mockResolvedValue(40);
    scanRepositoryMock.create.mockResolvedValue({ id: "scan1" });

    const scan = await scanService.submitScan("user1", "https://example.com");

    expect(scan).toEqual({ id: "scan1" });
    expect(scanQueueMock.add).toHaveBeenCalledWith("process-scan", {
      scanId: "scan1",
      url: "https://example.com",
      ownerId: "user1",
    });
    expect(notificationServiceMock.notifyLowCredits).not.toHaveBeenCalled();
  });

  it("sends a low-credit notification when the remaining balance is at or below the threshold", async () => {
    userRepositoryMock.deductCredit.mockResolvedValue(true);
    userRepositoryMock.getCredits.mockResolvedValue(5);
    scanRepositoryMock.create.mockResolvedValue({ id: "scan1" });

    await scanService.submitScan("user1", "https://example.com");

    expect(notificationServiceMock.notifyLowCredits).toHaveBeenCalledWith("user1", 5);
  });
});

describe("scanService.listScans", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses the plain owner listing when no filters are given", async () => {
    scanRepositoryMock.listForOwner.mockResolvedValue([]);
    await scanService.listScans("user1", {});
    expect(scanRepositoryMock.listForOwner).toHaveBeenCalledWith("user1");
    expect(scanRepositoryMock.searchForOwner).not.toHaveBeenCalled();
  });

  it("uses the search path when a query or favorites filter is given", async () => {
    scanRepositoryMock.searchForOwner.mockResolvedValue([]);
    await scanService.listScans("user1", { query: "example" });
    expect(scanRepositoryMock.searchForOwner).toHaveBeenCalledWith("user1", { query: "example" });
    expect(scanRepositoryMock.listForOwner).not.toHaveBeenCalled();
  });
});
