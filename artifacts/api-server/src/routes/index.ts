import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import templesRouter from "./temples";
import mantrasRouter from "./mantras";
import pilgrimageRouter from "./pilgrimage";
import favoritesRouter from "./favorites";
import aiRouter from "./ai";
import adminRouter from "./admin";
import openaiChatRouter from "./openai-chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(templesRouter);
router.use(mantrasRouter);
router.use(pilgrimageRouter);
router.use(favoritesRouter);
router.use(aiRouter);
router.use(adminRouter);
router.use(openaiChatRouter);

export default router;
