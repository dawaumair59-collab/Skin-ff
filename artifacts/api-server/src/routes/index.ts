import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import quizRouter from "./quiz";
import productsRouter from "./products";
import kitsRouter from "./kits";
import routinesRouter from "./routines";
import consultationsRouter from "./consultations";
import progressRouter from "./progress";
import cartRouter from "./cart";
import ordersRouter from "./orders";
import reviewsRouter from "./reviews";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(quizRouter);
router.use(productsRouter);
router.use(kitsRouter);
router.use(routinesRouter);
router.use(consultationsRouter);
router.use(progressRouter);
router.use(cartRouter);
router.use(ordersRouter);
router.use(reviewsRouter);
router.use(adminRouter);

export default router;
