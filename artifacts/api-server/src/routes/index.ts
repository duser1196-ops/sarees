import { Router, type IRouter } from "express";
import healthRouter       from "./health.js";
import authRouter         from "./auth.routes.js";
import customerAuthRouter from "./customer-auth.routes.js";
import collectionRouter   from "./collection.routes.js";
import sareeRouter        from "./saree.routes.js";
import homepageRouter     from "./homepage.routes.js";
import broadcastRouter    from "./broadcast.routes.js";
import analyticsRouter    from "./analytics.routes.js";
import enquiryRouter      from "./enquiry.routes.js";
import orderRouter        from "./order.routes.js";
import paymentRouter      from "./payment.routes.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth",        authRouter);
router.use("/customers",   customerAuthRouter);
router.use("/collections", collectionRouter);
router.use("/sarees",      sareeRouter);
router.use("/homepage",    homepageRouter);
router.use("/broadcast",   broadcastRouter);
router.use("/analytics",   analyticsRouter);
router.use("/enquiry",     enquiryRouter);
router.use("/orders",      orderRouter);
router.use("/payment",     paymentRouter);

export default router;
