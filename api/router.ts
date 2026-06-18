import { authRouter } from "./auth-router";
import { localAuthRouter } from "./local-auth";
import { userRouter } from "./user-router";
import { departmentRouter } from "./department-router";
import { paymentRouter } from "./payment-router";
import { socialAreaRouter } from "./social-area-router";
import { reservationRouter } from "./reservation-router";
import { dashboardRouter } from "./dashboard-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  localAuth: localAuthRouter,
  user: userRouter,
  department: departmentRouter,
  payment: paymentRouter,
  socialArea: socialAreaRouter,
  reservation: reservationRouter,
  dashboard: dashboardRouter,
});

export type AppRouter = typeof appRouter;
