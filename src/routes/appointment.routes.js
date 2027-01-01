import { Router } from "express";
import {
    bookAppointment,
    getAppointments,
    updateAppointmentStatus,
    uploadMedicalReport,
    deleteAppointment,
    getBookedSlots,
} from "../controllers/appointment.controller.js";
import { verifyJWT, verifyRole } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// All appointment routes require authentication
router.use(verifyJWT);

router
    .route("/")
    .post(verifyRole("patient", "admin"), bookAppointment)
    .get(getAppointments);

router
    .route("/:id/status")
    .patch(verifyRole("admin", "doctor"), updateAppointmentStatus);

router
    .route("/:id/report")
    .patch(
        verifyRole("admin", "doctor"),
        upload.single("report"),
        uploadMedicalReport
    );

router.route("/:id").delete(deleteAppointment);
router.get("/booked-slots", verifyJWT, getBookedSlots);

export default router;