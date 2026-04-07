import { prisma } from "../../lib/prisma";
import { Request, Response } from 'express';

import { User } from "../../../generated/prisma/client";
import clerkClient from "@clerk/clerk-sdk-node";



export const userController = {

    async syncUserWithClerk(req: Request, res: Response) {
        console.log("in user")
        try {
            // @ts-ignore
            const clerkId = req.auth?.sub;
            const clerkUser = await clerkClient.users.getUser(clerkId);

            const email = clerkUser.emailAddresses[0]?.emailAddress || "";

            let user = await prisma.user.findUnique({
                where: { email: email },
            });

            if (!user) {
                return prisma.$transaction(async (tx) => {
                    const user = await tx.user.create({
                        data: {
                            email: email || "",
                            fullName: clerkUser.firstName + " " + clerkUser.lastName || "",
                            experienceLevel: 'recruit',



                            preferences: {
                                create: {
                                    pressureLevel: 'realistic',
                                    interviewerPersona: 'generic',
                                    feedbackDetail: 'detailed',
                                    defaultInterviewTypes: { technical: true, behavioral: true, systemDesign: false },
                                },



                            },

                            stats: {
                                create: {
                                    rank: 'recruit',
                                    battlePoints: 0,
                                },
                            },
                            subscription: {
                                create: {
                                    plan: 'recruit',
                                    status: 'active',
                                    interviewsLimit: 10,
                                    aiFeedbackEnabled: false,
                                },
                            }
                        },
                        include: {
                            preferences: true,
                            stats: true,
                            subscription: true
                        }



                    });

                    console.log(user);
                    return user;
                });
            }



        } catch (error) {
            console.error("Error syncing user with Clerk:", error);
            res.status(500).json({ message: "Error syncing user with Clerk" });
        }
    },



    async getUserProfile(req: Request, res: Response) {
        try {
            console.log("in get profile")
            // @ts-ignore
            const clerkId = req.auth?.sub;

            const clerkUser = await clerkClient.users.getUser(clerkId);

            const email = clerkUser.emailAddresses[0]?.emailAddress || "";

            const userProfile = await prisma.user.findUniqueOrThrow({
                where: { email: email },
                include: {
                    preferences: true,
                    stats: true,
                    subscription: true,
                    achievements: {
                        include: { achievement: true },
                        orderBy: { earnedAt: 'desc' },
                        take: 10,
                    },
                }
            })

            console.log("UserProfile", userProfile);

            if (!userProfile) {
                return res.status(404).json({ message: "User not found" });
            }

            return res.json({
                userProfile
            });

        } catch (error) {
            console.error("Error fetching user profile:", error);
            res.status(500).json({ message: "Error fetching user profile" });
        }
    }


}






export async function updatePreferences(
    userId: string,
    data: Partial<{
        pressureLevel: string;
        interviewerPersona: string;
        feedbackDetail: string;
        preferredLanguage: string;
        defaultInterviewTypes: Record<string, boolean>;
    }>
) {
    return prisma.userPreferences.update({
        where: { userId },
        data,
    });
}



export async function updateStreak(userId: string) {
    const stats = await prisma.userStats.findUniqueOrThrow({ where: { userId } });
    const now = new Date();
    const last = stats.lastActivityAt;

    let newStreak = stats.streakDays;

    if (last) {
        const daysSinceLast = Math.floor(
            (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysSinceLast === 1) {
            newStreak += 1;
        } else if (daysSinceLast > 1) {
            newStreak = 1; // reset
        }
        // daysSinceLast === 0 → same day, no change
    } else {
        newStreak = 1;
    }

    return prisma.userStats.update({
        where: { userId },
        data: {
            streakDays: newStreak,
            longestStreak: Math.max(newStreak, stats.longestStreak),
            lastActivityAt: now,
        },
    });
}
