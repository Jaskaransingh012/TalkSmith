import clerkClient from "@clerk/clerk-sdk-node";
import userModel from "../../models/user.model.js";

export const syncUser = async (req, res) => {
    try {
        const clerkId = req.auth.sub;
        const clerkUser = await clerkClient.users.getUser(clerkId);

        const email = clerkUser.emailAddresses[0].emailAddress;

        console.log("clerk id", clerkId);
        console.log("email", email);

        let user = await userModel.findOne({ clerkId });

        console.log(user);
        if (!user) {
            user = await userModel.create({
                clerkId,
                email
            });
        }

        res.json({
            success: true,
            user
        });

    }
    catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: "User Sync failed"
        });
    }


}