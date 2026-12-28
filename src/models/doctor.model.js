import mongoose, { Schema } from "mongoose";

const doctorSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },
        specialization: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },
        experience: {
            type: Number, // in years
            required: true,
            min: 0,
        },
        consultationFee: {
            type: Number,
            required: true,
            min: 0,
        },
        qualification: {
            type: String,
            required: true,
            trim: true,
        },
        availability: {
            type: [String], // e.g., ["Mon", "Wed", "Fri"]
            default: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        },
        bio: {
            type: String,
            trim: true,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

export const Doctor = mongoose.model("Doctor", doctorSchema);