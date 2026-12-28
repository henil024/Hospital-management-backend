import mongoose, { Schema } from "mongoose";

const appointmentSchema = new Schema(
    {
        patient: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        doctor: {
            type: Schema.Types.ObjectId,
            ref: "Doctor",
            required: true,
        },
        appointmentDate: {
            type: Date,
            required: true,
        },
        timeSlot: {
            type: String, // e.g., "10:30 AM"
            required: true,
            trim: true,
        },
        symptoms: {
            type: String,
            required: true,
            trim: true,
        },
        status: {
            type: String,
            enum: ["pending", "confirmed", "completed", "cancelled"],
            default: "pending",
        },
        notes: {
            type: String,
            trim: true,
            default: "",
        },
        reportUrl: {
            type: String, // Cloudinary URL for medical report/prescription
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

export const Appointment = mongoose.model("Appointment", appointmentSchema);