import { Router } from "express";
import {
    createDoctor,
    getAllDoctors,
    getDoctorById,
    updateDoctor,
    deleteDoctor,
} from "../controllers/doctor.controller.js";
import { verifyJWT, verifyRole } from "../middlewares/auth.middleware.js";

const router = Router();

// Public routes
router.route("/").get(getAllDoctors);
router.route("/:id").get(getDoctorById);

// Protected routes
router.route("/").post(verifyJWT, verifyRole("admin"), createDoctor);
router
    .route("/:id")
    .patch(verifyJWT, verifyRole("admin", "doctor"), updateDoctor)
    .delete(verifyJWT, verifyRole("admin"), deleteDoctor);

export default router;