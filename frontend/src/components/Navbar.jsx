import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Stethoscope, LogOut, User, Calendar, ShieldCheck } from "lucide-react";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 text-blue-600 font-bold text-xl">
                    <Stethoscope className="w-7 h-7" />
                    <span>CarePlus HMS</span>
                </Link>

                {/* Navigation Links */}
                <div className="flex items-center gap-6">
                    <Link
                        to="/doctors"
                        className="text-slate-600 hover:text-blue-600 font-medium transition"
                    >
                        Doctors
                    </Link>

                    {user ? (
                        <>
                            <Link
                                to="/appointments"
                                className="flex items-center gap-1.5 text-slate-600 hover:text-blue-600 font-medium transition"
                            >
                                <Calendar className="w-4 h-4" />
                                <span>Appointments</span>
                            </Link>

                            {user.role === "admin" && (
                                <Link
                                    to="/admin"
                                    className="flex items-center gap-1.5 text-slate-600 hover:text-blue-600 font-medium transition"
                                >
                                    <ShieldCheck className="w-4 h-4" />
                                    <span>Admin</span>
                                </Link>
                            )}

                            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                                <div className="flex items-center gap-2 text-sm">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
                                        {user.fullName?.charAt(0).toUpperCase() || <User className="w-4 h-4" />}
                                    </div>
                                    <div className="hidden sm:block leading-tight">
                                        <p className="font-medium text-slate-800">{user.fullName}</p>
                                        <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                                    </div>
                                </div>

                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span className="hidden sm:inline">Logout</span>
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link
                                to="/login"
                                className="text-slate-700 hover:text-blue-600 font-medium px-3 py-1.5 transition"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
                            >
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;