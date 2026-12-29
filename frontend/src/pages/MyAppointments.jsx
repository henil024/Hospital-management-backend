import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { Calendar, Clock, FileText, Trash2, Upload } from "lucide-react";

const STATUS_COLORS = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    confirmed: "bg-blue-50 text-blue-700 border-blue-200",
    completed: "bg-green-50 text-green-700 border-green-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
};

const MyAppointments = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [uploadingId, setUploadingId] = useState(null);

    const fetchAppointments = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await api.get("/appointments", { params: { page: 1, limit: 20 } });
            setAppointments(res.data?.data?.appointments || []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load appointments");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const handleStatusChange = async (id, status) => {
        try {
            await api.patch(`/appointments/${id}/status`, { status });
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to update status");
        }
    };

    const handleReportUpload = async (id, file) => {
        if (!file) return;
        setUploadingId(id);
        try {
            const formData = new FormData();
            formData.append("report", file);
            await api.patch(`/appointments/${id}/report`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to upload report");
        } finally {
            setUploadingId(null);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this appointment?")) return;
        try {
            await api.delete(`/appointments/${id}`);
            setAppointments((prev) => prev.filter((a) => a._id !== id));
        } catch (err) {
            alert(err.response?.data?.message || "Failed to delete appointment");
        }
    };

    const canManage = user?.role === "admin" || user?.role === "doctor";

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Appointments</h1>
            <p className="text-slate-500 mb-8">
                {canManage
                    ? "Manage appointment statuses and upload medical reports"
                    : "View your booked appointments and download reports"}
            </p>

            {error && (
                <div className="mb-6 p-4 rounded-lg bg-red-50 text-red-600 border border-red-200">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="min-h-[40vh] flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : appointments.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
                    <p className="text-slate-500 text-lg">No appointments found.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {appointments.map((apt) => (
                        <div
                            key={apt._id}
                            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-lg font-bold text-slate-800">
                                        {user?.role === "doctor"
                                            ? apt.patient?.fullName || "Patient"
                                            : apt.doctor?.user?.fullName || "Doctor"}
                                    </h2>
                                    <span
                                        className={`px-2.5 py-0.5 text-xs font-medium rounded-full border capitalize ${
                                            STATUS_COLORS[apt.status] || STATUS_COLORS.pending
                                        }`}
                                    >
                                        {apt.status}
                                    </span>
                                </div>

                                {apt.doctor?.specialization && user?.role !== "doctor" && (
                                    <p className="text-sm text-blue-600 font-medium">
                                        {apt.doctor.specialization}
                                    </p>
                                )}

                                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="w-4 h-4 text-slate-400" />
                                        {new Date(apt.appointmentDate).toLocaleDateString()}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Clock className="w-4 h-4 text-slate-400" />
                                        {apt.timeSlot}
                                    </span>
                                </div>

                                <p className="text-sm text-slate-600">
                                    <span className="font-medium text-slate-700">Symptoms:</span> {apt.symptoms}
                                </p>

                                {apt.reportUrl && (
                                    <a
                                        href={apt.reportUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-sm text-green-700 font-medium hover:underline mt-1"
                                    >
                                        <FileText className="w-4 h-4" /> View Medical Report
                                    </a>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {canManage && (
                                    <>
                                        <select
                                            value={apt.status}
                                            onChange={(e) => handleStatusChange(apt._id, e.target.value)}
                                            className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="confirmed">Confirmed</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>

                                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer transition">
                                            <Upload className="w-4 h-4" />
                                            <span>{uploadingId === apt._id ? "Uploading..." : "Upload Report"}</span>
                                            <input
                                                type="file"
                                                className="hidden"
                                                accept="image/*,.pdf"
                                                onChange={(e) =>
                                                    handleReportUpload(apt._id, e.target.files?.[0])
                                                }
                                            />
                                        </label>
                                    </>
                                )}

                                {(user?.role === "admin" || apt.patient?._id === user?._id) && (
                                    <button
                                        onClick={() => handleDelete(apt._id)}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                        title="Delete appointment"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyAppointments;