import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Doctor } from "../models/doctor.model.js";
import { User } from "../models/user.model.js";

// POST /api/v1/doctors (Admin only)
const createDoctor = asyncHandler(async (req, res) => {
    const {
        userId,
        specialization,
        experience,
        consultationFee,
        qualification,
        availability,
        bio,
    } = req.body;

    if (
        !userId ||
        !specialization ||
        experience === undefined ||
        consultationFee === undefined ||
        !qualification
    ) {
        throw new ApiError(
            400,
            "userId, specialization, experience, consultationFee, and qualification are required"
        );
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new ApiError(400, "Invalid userId");
    }

    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const existingDoctor = await Doctor.findOne({ user: userId });
    if (existingDoctor) {
        throw new ApiError(409, "Doctor profile already exists for this user");
    }

    // Ensure the user's role is updated to "doctor"
    if (user.role !== "doctor") {
        user.role = "doctor";
        await user.save({ validateBeforeSave: false });
    }

    const doctor = await Doctor.create({
        user: userId,
        specialization,
        experience,
        consultationFee,
        qualification,
        availability: availability || ["Mon", "Tue", "Wed", "Thu", "Fri"],
        bio: bio || "",
    });

    return res
        .status(201)
        .json(new ApiResponse(201, doctor, "Doctor profile created successfully"));
});

// GET /api/v1/doctors?search=cardio&page=1&limit=10 (Public / Logged-in)
const getAllDoctors = asyncHandler(async (req, res) => {
    const { search = "", specialization = "", page = 1, limit = 10 } = req.query;

    const query = {};

    if (specialization) {
        query.specialization = { $regex: specialization, $options: "i" };
    }

    if (search) {
        query.$or = [
            { specialization: { $regex: search, $options: "i" } },
            { qualification: { $regex: search, $options: "i" } },
        ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [doctors, totalDoctors] = await Promise.all([
        Doctor.find(query)
            .populate("user", "fullName email phone avatar role")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum),
        Doctor.countDocuments(query),
    ]);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                doctors,
                pagination: {
                    total: totalDoctors,
                    page: pageNum,
                    limit: limitNum,
                    totalPages: Math.ceil(totalDoctors / limitNum),
                },
            },
            "Doctors fetched successfully"
        )
    );
});

// GET /api/v1/doctors/:id
const getDoctorById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid doctor ID");
    }

    const doctor = await Doctor.findById(id).populate(
        "user",
        "fullName email phone avatar role"
    );

    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, doctor, "Doctor fetched successfully"));
});

// PATCH /api/v1/doctors/:id (Admin or Doctor)
const updateDoctor = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid doctor ID");
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    // Only admin or the doctor themselves can update
    if (
        req.user.role !== "admin" &&
        doctor.user.toString() !== req.user._id.toString()
    ) {
        throw new ApiError(403, "You are not authorized to update this profile");
    }

    const {
        specialization,
        experience,
        consultationFee,
        qualification,
        availability,
        bio,
    } = req.body;

    if (specialization !== undefined) doctor.specialization = specialization;
    if (experience !== undefined) doctor.experience = experience;
    if (consultationFee !== undefined) doctor.consultationFee = consultationFee;
    if (qualification !== undefined) doctor.qualification = qualification;
    if (availability !== undefined) doctor.availability = availability;
    if (bio !== undefined) doctor.bio = bio;

    await doctor.save();

    return res
        .status(200)
        .json(new ApiResponse(200, doctor, "Doctor profile updated successfully"));
});

// DELETE /api/v1/doctors/:id (Admin only)
const deleteDoctor = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid doctor ID");
    }

    const doctor = await Doctor.findByIdAndDelete(id);
    if (!doctor) {
        throw new ApiError(404, "Doctor not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Doctor profile deleted successfully"));
});

export {
    createDoctor,
    getAllDoctors,
    getDoctorById,
    updateDoctor,
    deleteDoctor,
};