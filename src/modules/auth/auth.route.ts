import { Router } from "express";
import { authController } from "./auth.controller";
import validateRequest from "../../middleware/validation.middleware";
import { loginSchema, signupSchema } from "../../utils/auth.validation";

const router = Router();

// signup and login user
// /api/v1/auth
router.post(
  "/signup",
  validateRequest(signupSchema),
  authController.signUpController,
);
router.post(
  "/login",
  validateRequest(loginSchema),
  authController.loginController,
);

export const authRoutes = router;
