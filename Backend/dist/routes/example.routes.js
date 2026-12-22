import { Router } from "express";
import { databasePool, queryOne, queryRows } from "../lib/db.js";
import { requireAdmin } from "../auth.js";
const router = Router();
router.get("/", requireAdmin, async (_req, res, next) => {
    try {
        const bookings = await queryRows(databasePool(), 'SELECT * FROM bookings ORDER BY "createdAt" DESC LIMIT 100');
        res.json({ success: true, data: bookings, count: bookings.length });
    }
    catch (error) {
        next(error);
    }
});
router.get("/:id", requireAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const booking = await queryOne(databasePool(), "SELECT * FROM bookings WHERE id = $1", [id]);
        if (!booking) {
            res.status(404).json({ success: false, message: "Booking not found" });
            return;
        }
        res.json({ success: true, data: booking });
    }
    catch (error) {
        next(error);
    }
});
export default router;
