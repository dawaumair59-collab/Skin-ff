import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import quizRouter from "./quiz";
import productsRouter from "./products";
import routinesRouter from "./routines";
import consultationsRouter from "./consultations";
import progressRouter from "./progress";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(quizRouter);
router.use(productsRouter);
router.use(routinesRouter);
router.use(consultationsRouter);
router.use(progressRouter);

export default router;
