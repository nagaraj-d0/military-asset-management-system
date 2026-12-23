import {
    LayoutDashboard,
    Package,
    Building2,
    ArrowLeftRight,
    FileBarChart,
    ScrollText,
    LogOut,
} from "lucide-react";

function Sidebar({ activePage, onNavigate, onLogout, userRole }) {
    const menuItems = [
        { name: "Dashboard", icon: LayoutDashboard },
        { name: "Assets", icon: Package },
        { name: "Bases", icon: Building2 },
        { name: "Transactions", icon: ArrowLeftRight },
        { name: "Reports", icon: FileBarChart },

        ...(userRole === "admin"
        ? [{ name: "Audit Logs", icon: ScrollText }]
        : []),
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-icon">M</div>
                <div>
                    <h2>Military Assets</h2>
                    <span>Management System</span>
                </div>
            </div>

            <div className="sidebar-section">MAIN MENU</div>

            <nav className="sidebar-menu">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.name}
                            className={`menu-item ${
                                activePage === item.name ? "active" : ""
                            }`}
                            onClick={() => onNavigate(item.name)}
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="sidebar-bottom">
                <button className="menu-item logout-button" onClick={onLogout}>
                    <LogOut size={19} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;