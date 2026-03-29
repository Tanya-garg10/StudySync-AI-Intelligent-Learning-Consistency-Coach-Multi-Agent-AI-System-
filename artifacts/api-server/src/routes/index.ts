import { Router, type IRouter } from "express";
import healthRouter from "./health";
import studyRouter from "./study";
import authRouter from "./auth";
import localAuthRouter from "./local-auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(studyRouter);
router.use(authRouter);
router.use(localAuthRouter);

export default router;
