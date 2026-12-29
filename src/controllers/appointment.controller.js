import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Appointment } from "../models/appointment.model.js";
import { Doctor } from "../models/doctor.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

// POST /api/v1/appointments (Patient / Admin)
const bookAppointment = asyncHandler(async (req, res) => {
    const { doctorId, appointmentDate, timeSlot, symptoms } = req.body;

    if (!doctorId || !appointmentDate || !timeSlot || !symptoms) {
        throw new ApiError(
            400,
            "doctorId, appointmentDate, timeSlot, and symptoms are required"
        );
    }

    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
        throw new ApiError(400, "Invalid doctorId");
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    const appointment = await Appointment.create({
        patient: req.user._id,
        doctor: doctorId,
        appointmentDate: new Date(appointmentDate),
        timeSlot,
        symptoms,
    });

    return res
        .status(201)
        .json(
            new ApiResponse(201, appointment, "Appointment booked successfully")
        );
});

// GET /api/v1/appointments?status=pending&page=1&limit=10
const getAppointments = asyncHandler(async (req, res) => {
    const { status = "", page = 1, limit = 10 } = req.query;

    const query = {};

    // Role-based filtering: patients see their own, doctors see theirs, admins see all
    if (req.user.role === "patient") {
        query.patient = req.user._id;
    } else if (req.user.role === "doctor") {
        const doctorProfile = await Doctor.findOne({ user: req.user._id });
        if (!doctorProfile) {
            throw new ApiError(404, "Doctor profile not found for this user");
        }
        query.doctor = doctorProfile._id;
    }

    if (status) {
        query.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [appointments, totalAppointments] = await Promise.all([
        Appointment.find(query)
            .populate("patient", "fullName email phone avatar")
            .populate({
                path: "doctor",
                select: "specialization consultationFee qualification",
                populate: { path: "user", select: "fullName email phone avatar" },
            })
            .sort({ appointmentDate: -1 })
            .skip(skip)
            .limit(limitNum),
        Appointment.countDocuments(query),
    ]);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                appointments,
                pagination: {
                    total: totalAppointments,
                    page: pageNum,
                    limit: limitNum,
                    totalPages: Math.ceil(totalAppointments / limitNum),
                },
            },
            "Appointments fetched successfully"
        )
    );
});

// PATCH /api/v1/appointments/:id/status (Doctor / Admin)
const updateAppointmentStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid appointment ID");
    }

    const allowedStatuses = ["pending", "confirmed", "completed", "cancelled"];
    if (!status || !allowedStatuses.includes(status)) {
        throw new ApiError(
            400,
            `Status must be one of: ${allowedStatuses.join(", ")}`
        );
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
        throw new ApiError(404, "Appointment not found");
    }

    if (req.user.role === "doctor") {
        const doctorProfile = await Doctor.findOne({ user: req.user._id });
        if (
            !doctorProfile ||
            appointment.doctor.toString() !== doctorProfile._id.toString()
        ) {
            throw new ApiError(
                403,
                "You are not authorized to update this appointment"
            );
        }
    }

    appointment.status = status;
    if (notes !== undefined) appointment.notes = notes;
    await appointment.save();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                appointment,
                "Appointment status updated successfully"
            )
        );
});

// PATCH /api/v1/appointments/:id/report (Doctor / Admin - File Upload)
const uploadMedicalReport = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid appointment ID");
    }

    const reportLocalPath = req.file?.path;
    if (!reportLocalPath) {
        throw new ApiError(400, "Medical report file is required");
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
        throw new ApiError(404, "Appointment not found");
    }

    const uploadedReport = await uploadOnCloudinary(reportLocalPath);
    if (!uploadedReport?.url) {
        throw new ApiError(500, "Failed to upload medical report to Cloudinary");
    }

    appointment.reportUrl = uploadedReport.url;
    await appointment.save();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                appointment,
                "Medical report uploaded successfully"
            )
        );
});

// DELETE /api/v1/appointments/:id (Admin or Patient who booked it)
const deleteAppointment = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid appointment ID");
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
        throw new ApiError(404, "Appointment not found");
    }

    if (req.user.role === "doctor") {
        const doctorProfile = await Doctor.findOne({ user: req.user._id });
        if (
            !doctorProfile ||
            appointment.doctor.toString() !== doctorProfile._id.toString()
        ) {
            throw new ApiError(
                403,
                "You are not authorized to upload a report for this appointment"
            );
        }
    }

    if (
        req.user.role !== "admin" &&
        appointment.patient.toString() !== req.user._id.toString()
    ) {
        throw new ApiError(403, "Not authorized to delete this appointment");
    }

    await appointment.deleteOne();

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Appointment deleted successfully"));
});

export {
    bookAppointment,
    getAppointments,
    updateAppointmentStatus,
    uploadMedicalReport,
    deleteAppointment,
};