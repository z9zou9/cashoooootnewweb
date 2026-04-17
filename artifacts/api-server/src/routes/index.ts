import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import walletRouter from "./wallet.js";
import offerwallsRouter from "./offerwalls.js";
import withdrawalsRouter from "./withdrawals.js";
import referralsRouter from "./referrals.js";
import leaderboardRouter from "./leaderboard.js";
import gamificationRouter from "./gamification.js";
import dashboardRouter from "./dashboard.js";
import adminRouter from "./admin.js";
import notificationsRouter from "./notifications.js";
import promoRouter from "./promo.js";
import conversionsRouter from "./conversions.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/wallet", walletRouter);
router.use("/offerwalls", offerwallsRouter);
router.use("/withdrawals", withdrawalsRouter);
router.use("/referrals", referralsRouter);
router.use("/leaderboard", leaderboardRouter);
router.use("/gamification", gamificationRouter);
router.use("/dashboard", dashboardRouter);
router.use("/admin", adminRouter);
router.use("/notifications", notificationsRouter);
router.use("/promo-codes", promoRouter);
router.use("/conversions", conversionsRouter);

export default router;
