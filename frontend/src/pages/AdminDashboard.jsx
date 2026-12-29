import { useEffect, useState } from "react";
import api from "../api/axios";
import { PlusCircle, Trash2, Loader2 } from "lucide-react";

const AdminDashboard = () => {
    const [doctors, setDoctors] = useState([]);
    const [form, setForm] = useState({
        userId: "",
        specialization: "",
        experience: "",
        consultationFee: "",
        qualification: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const fetchDoctors = async () => {
        try {
            const res = await api.get("/doctors", { params: { page: 1, limit: 50 } });
            setDoctors(res.data?.data?.doctors || []);
        } catch (err) {
            setError("Failed to load doctors");
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleCreateDoctor = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setSubmitting(true);
        try {
            await api.post("/doctors", {
                ...form,
                experience: Number(form.experience),
                consultationFee: Number(form.consultationFee),
            });
            setMessage("Doctor profile created successfully!");
            setForm({
                userId: "",
                specialization: "",
                experience: "",
                consultationFee: "",
                qualification: "",
            });
            fetchDoctors();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to create doctor");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteDoctor = async (id) => {
        if (!window.confirm("Delete this doctor profile?")) return;
        try {
            await api.delete(`/doctors/${id}`);
            setDoctors((prev) => prev.filter((d) => d._id !== id));
        } catch (err) {
            alert(err.response?.data?.message || "Failed to delete doctor");
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
                <p className="text-slate-500 mt-1">Manage doctors in the hospital</p>
            </div>

            {/* Add Doctor Form */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <PlusCircle className="w-5 h-5 text-blue-600" /> Add Doctor Profile
                </h2>

                {message && (
                    <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700 text-sm border border-green-200">
                        {message}
                    </div>
                )}
                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleCreateDoctor} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        name="userId"
                        required
                        value={form.userId}
                        onChange={handleChange}
                        placeholder="Registered User ID (from MongoDB)"
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        name="specialization"
                        required
                        value={form.specialization}
                        onChange={handleChange}
                        placeholder="Specialization (e.g. Cardiology)"
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        name="qualification"
                        required
                        value={form.qualification}
                        onChange={handleChange}
                        placeholder="Qualification (e.g. MD Cardiology)"
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        name="experience"
                        type="number"
                        min="0"
                        required
                        value={form.experience}
                        onChange={handleChange}
                        placeholder="Experience (years)"
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        name="consultationFee"
                        type="number"
                        min="0"
                        required
                        value={form.consultationFee}
                        onChange={handleChange}
                        placeholder="Consultation Fee (₹)"
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        {submitting ? "Adding..." : "Add Doctor"}
                    </button>
                </form>
            </div>

            {/* Doctors List */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h2 className="text-xl font-bold text-slate-800 mb-4">
                    All Doctors ({doctors.length})
                </h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                                <th className="py-3 px-2">Name</th>
                                <th className="py-3 px-2">Specialization</th>
                                <th className="py-3 px-2">Experience</th>
                                <th className="py-3 px-2">Fee</th>
                                <th className="py-3 px-2 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {doctors.map((doc) => (
                                <tr key={doc._id} className="border-b border-slate-100">
                                    <td className="py-3 px-2 font-medium text-slate-800">
                                        {doc.user?.fullName || "N/A"}
                                    </td>
                                    <td className="py-3 px-2 text-slate-600">{doc.specialization}</td>
                                    <td className="py-3 px-2 text-slate-600">{doc.experience} yrs</td>
                                    <td className="py-3 px-2 text-slate-600">₹{doc.consultationFee}</td>
                                    <td className="py-3 px-2 text-right">
                                        <button
                                            onClick={() => handleDeleteDoctor(doc._id)}
                                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;