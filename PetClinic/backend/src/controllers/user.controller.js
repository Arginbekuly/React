
const prisma = require("../config/database");
const { z } = require("zod");

const profileSchema = z.object({
    fullName: z.string().trim().min(2).max(100)
});

async function updateProfile(req, res) {
    try {

        const result = profileSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const user = await prisma.user.update({
            where: {
                id: req.user.id
            },

            data: {
                fullName: result.data.fullName
            },

            select: {
                id: true,
                fullName: true,
                email: true,
                role: true
            }
        });

        return res.status(200).json({
            message: "Profile updated successfully.",
            user
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}

module.exports = {
    updateProfile
};
