"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Users,
    Wrench,
    LayoutDashboard,
    Leaf,
    MapPin,
} from "lucide-react";

const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/clienti", label: "Clienti", icon: Users },
    { href: "/interventi", label: "Interventi", icon: Wrench },
    { href: "/mappa", label: "Mappa", icon: MapPin },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 h-full w-64 bg-green-900 text-white flex flex-col shadow-2xl z-50">
            {/* Logo */}
            <div className="flex items-center gap-3 px-6 py-6 border-b border-green-800">
                <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Leaf className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-lg font-bold leading-tight">Garden</h1>
                    <p className="text-xs text-green-400 font-medium">Manager</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-1">
                {navItems.map(({ href, label, icon: Icon }) => {
                    const isActive =
                        href === "/" ? pathname === "/" : pathname.startsWith(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                                    ? "bg-green-600 text-white shadow-lg shadow-green-900/50"
                                    : "text-green-200 hover:bg-green-800 hover:text-white"
                                }`}
                        >
                            <Icon
                                className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${isActive ? "text-white" : "text-green-400"
                                    }`}
                            />
                            <span className="font-medium text-sm">{label}</span>
                            {isActive && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-green-300" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-green-800">
                <p className="text-xs text-green-500 text-center">
                    © 2025 Garden Manager
                </p>
            </div>
        </aside>
    );
}
