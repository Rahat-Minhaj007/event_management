import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

// signup and login user
// /api/v1/auth
router.post("/signup", authController.signUpController);
router.post("/login", authController.loginController);

export const authRoutes = router;
