import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { Search, Calendar, IndianRupee, GraduationCap, Briefcase, ChevronLeft, ChevronRight } from "lucide-react";

const Doctors = () => {
    const { user } = useAuth();
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDoctors = async (searchQuery = "", pageNum = 1) => {
        setLoading(true);
        setError("");
        try {
            const res = await api.get("/doctors", {
                params: { search: searchQuery, page: pageNum, limit: 6 },
            });
            setDoctors(res.data?.data?.doctors || []);
            setPagination(res.data?.data?.pagination || { totalPages: 1, total: 0 });
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load doctors");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors(search, page);
    }, [page]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchDoctors(search, 1);
    };

    const visibleDoctors = doctors.filter((doc) => {
        if (user?.role === "doctor" && doc.user?._id === user._id) {
            return false;
        }
        return true;
    });

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header & Search */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Our Doctors</h1>
                    <p className="text-slate-500 mt-1">
                        Find specialists and book your appointment online
                    </p>
                </div>

                <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-96">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search specialization or qualification..."
                            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition cursor-pointer"
                    >
                        Search
                    </button>
                </form>
            </div>

            {error && (
                <div className="mb-6 p-4 rounded-lg bg-red-50 text-red-600 border border-red-200">
                    {error}
                </div>
            )}

            {/* Doctors Grid */}
            {loading ? (
                <div className="min-h-[40vh] flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : visibleDoctors.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
                    <p className="text-slate-500 text-lg">No doctors found.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleDoctors.map((doc) => (
                        <div
                            key={doc._id}
                            className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold shrink-0 overflow-hidden">
                                        {doc.user?.avatar ? (
                                            <img
                                                src={doc.user.avatar}
                                                alt={doc.user.fullName}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            doc.user?.fullName?.charAt(0).toUpperCase() || "D"
                                        )}
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-800">
                                            {doc.user?.fullName || "Doctor"}
                                        </h2>
                                        <span className="inline-block px-2.5 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 rounded-full">
                                            {doc.specialization}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2 text-sm text-slate-600 mb-4">
                                    <p className="flex items-center gap-2">
                                        <GraduationCap className="w-4 h-4 text-slate-400" />
                                        {doc.qualification}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <Briefcase className="w-4 h-4 text-slate-400" />
                                        {doc.experience} years experience
                                    </p>
                                    <p className="flex items-center gap-2 font-medium text-slate-800">
                                        <IndianRupee className="w-4 h-4 text-green-600" />
                                        {doc.consultationFee} consultation fee
                                    </p>
                                </div>
                            </div>

                            <Link
                                to={`/book/${doc._id}`}
                                className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2 transition"
                            >
                                <Calendar className="w-4 h-4" />
                                Book Appointment
                            </Link>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-8">
                    <button
                        disabled={page <= 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="flex items-center gap-1 px-4 py-2 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                    >
                        <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <span className="text-sm font-medium text-slate-600">
                        Page {page} of {pagination.totalPages}
                    </span>
                    <button
                        disabled={page >= pagination.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                        className="flex items-center gap-1 px-4 py-2 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                    >
                        Next <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default Doctors;