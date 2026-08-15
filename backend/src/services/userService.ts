import { userRepository } from "@/repositories/userRepository";
import { scanRepository } from "@/repositories/scanRepository";
import { AppError } from "@/utils/errors";

export const userService = {
  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw AppError.notFound("User not found");

    const monthlyUsage = await scanRepository.countThisMonthForOwner(userId);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      credits: user.credits,
      emailVerified: user.emailVerified,
      monthlyUsage,
      createdAt: user.createdAt,
    };
  },
};
