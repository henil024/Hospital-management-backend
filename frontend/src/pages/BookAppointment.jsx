import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api/axios";
import { Calendar, Clock, ArrowLeft, Loader2 } from "lucide-react";

const TIME_SLOTS = [
    "09:30 AM",
    "10:30 AM",
    "11:30 AM",
    "02:00 PM",
    "03:30 PM",
    "05:00 PM",
];

const isSlotPassed = (dateStr, slotStr) => {
    if (!dateStr) return false;

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    // Only check past time if the selected date is today
    if (dateStr !== todayStr) return false;

    // Parse "09:30 AM" / "02:00 PM" into hours & minutes (24-hour format)
    const [time, modifier] = slotStr.split(" ");
    let [hours, minutes] = time.split(":").map(Number);

    if (modifier === "PM" && hours !== 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;

    const slotTime = new Date(now);
    slotTime.setHours(hours, minutes, 0, 0);

    return slotTime <= now;
};

const BookAppointment = () => {
    const { doctorId } = useParams();
    const navigate = useNavigate();

    const [doctor, setDoctor] = useState(null);
    const [appointmentDate, setAppointmentDate] = useState("");
    const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
    const [symptoms, setSymptoms] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [bookedSlots, setBookedSlots] = useState([]);

    useEffect(() => {
        const fetchDoctor = async () => {
            try {
                const res = await api.get(`/doctors/${doctorId}`);
                setDoctor(res.data?.data);
            } catch (err) {
                setError("Doctor not found");
            } finally {
                setLoading(false);
            }
        };
        fetchDoctor();
    }, [doctorId]);

    useEffect(() => {
        if (!appointmentDate || !doctorId) return;

        const fetchBookedSlots = async () => {
            try {
                const res = await api.get("/appointments/booked-slots", {
                    params: { doctorId, date: appointmentDate },
                });
                const slots = res.data?.data?.bookedSlots || [];
                setBookedSlots(slots);
                if (slots.includes(timeSlot)) {
                    setTimeSlot("");
                }
            } catch (err) {
                console.error("Failed to fetch booked slots", err);
            }
        };

        fetchBookedSlots();
    }, [appointmentDate, doctorId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (!timeSlot) {
            setError("Please select an available time slot");
            return;
        }
        setSubmitting(true);
        try {
            await api.post("/appointments", {
                doctorId,
                appointmentDate,
                timeSlot,
                symptoms,
            });
            navigate("/appointments");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to book appointment");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <Link
                to="/doctors"
                className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-600 mb-6"
            >
                <ArrowLeft className="w-4 h-4" /> Back to Doctors
            </Link>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                <h1 className="text-2xl font-bold text-slate-800 mb-1">Book Appointment</h1>
                {doctor && (
                    <p className="text-slate-600 text-sm mb-6">
                        with <span className="font-semibold text-slate-800">{doctor.user?.fullName}</span> • {doctor.specialization} (₹{doctor.consultationFee})
                    </p>
                )}

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Appointment Date
                        </label>
                        <div className="relative">
                            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                            <input
                                type="date"
                                required
                                value={appointmentDate}
                                onChange={(e) => setAppointmentDate(e.target.value)}
                                min={new Date().toISOString().split("T")[0]}
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-slate-400" /> Select Time Slot
                            </span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {TIME_SLOTS.map((slot) => {
                                const isBooked = bookedSlots.includes(slot); // <-- 1. NAYA: check ki slot booked hai ya nahi
                                const isPast = isSlotPassed(appointmentDate,slot);
                                const isUnavailable = isBooked || isPast
                                const isSelected = timeSlot === slot && !isUnavailable;
                                return (<button
                                    key={slot}
                                    type="button"
                                    aria-disabled={isUnavailable}
                                    onClick={() => {                     // <-- 4. CHANGE: agar booked hai to error dikhao
                                        if (isPast) {
                                            setError("Slot already booked");
                                            return;
                                        }
                                        setError("");
                                        setTimeSlot(slot);
                                    }}
                                    className={`py-2 px-3 rounded-lg text-sm font-medium border transition cursor-pointer ${
                                        isUnavailable
                                        ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through"
                                            : isSelected
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : "bg-white text-slate-700 border-slate-300 hover:border-blue-400"
                                    }`}
                                >
                                    {slot}
                                </button>)
                                })}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Symptoms / Reason for Visit
                        </label>
                        <textarea
                            required
                            rows={3}
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                            placeholder="Describe your symptoms briefly..."
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        {submitting ? "Booking..." : "Confirm Appointment"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default BookAppointment;