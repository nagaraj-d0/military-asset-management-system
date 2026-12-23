import AuditLogs from "./AuditLogs";
import Reports from "./Reports";
import Transactions from "./Transactions";
import Bases from "./Bases";
import Assets from "./Assets";
import { useEffect, useState } from "react";
import {
    Package,
    Building2,
    ArrowLeftRight,
    Boxes,
    AlertTriangle,
    RefreshCw,
} from "lucide-react";

import api from "../services/api";
import Sidebar from "../components/Sidebar";



function Dashboard({ onLogout }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activePage, setActivePage] = useState("Dashboard");
    const [userRole, setUserRole] = useState(null);

    const fetchCurrentUser = async () => {
    try {
        const response = await api.get("me/");
        setUserRole(response.data.role);
    } catch (error) {
        console.error("Unable to fetch user details:", error);
    }
    };

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("dashboard/");
            setData(response.data);
        } catch (err) {
            if (err.response?.status === 401) {
                setError("Your session has expired. Please log in again.");
            } else {
                setError("Unable to load dashboard data. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
        fetchCurrentUser();

    }, []);

    const stats = [
        {
            title: "Total Assets",
            value: data?.total_assets ?? 0,
            icon: Package,
            color: "blue",
        },
        {
            title: "Military Bases",
            value: data?.total_bases ?? 0,
            icon: Building2,
            color: "green",
        },
        {
            title: "Transactions",
            value: data?.total_transactions ?? 0,
            icon: ArrowLeftRight,
            color: "orange",
        },
        {
            title: "Total Stoc Quantity",
            value: data?.total_stock ?? 0,
            icon: Boxes,
            color: "purple",
        },
    ];

    return (
        <div className="app-layout">
            <Sidebar
                activePage={activePage}
                onNavigate={setActivePage}
                onLogout={onLogout}
                userRole={userRole}
            />

            <main className="main-content">
                <header className="topbar">
                    <div>
                        <h1>{activePage}</h1>
                        <p>Military Asset Management System</p>
                    </div>
                {activePage === "Dashboard" && (
                    <button className="refresh-button" onClick={fetchDashboard}>
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                )}
                </header>

                {activePage === "Assets" ? (
                     <Assets />
                ) : activePage === "Bases" ? (
                     <Bases />
                ) : activePage === "Transactions" ? (
                    <Transactions userRole={userRole} />
                ) : activePage === "Reports" ? (
                    <Reports />
                ) : activePage === "Audit Logs" ? (
                    <AuditLogs />
                ) : loading ? (
                    <div className="loading-message">Loading dashboard...</div>
                ) : error ? (
                    <div className="error-panel">
                        <p>{error}</p>
                        <button onClick={fetchDashboard}>Try Again</button>
                        {error.includes("session has expired") && (
                            <button onClick={onLogout}>Go to Login</button>
                        )}
                    </div>
                ) : (
                    <>
                        <section className="stats-grid">
                            {stats.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div className="stat-card" key={item.title}>
                                        <div className={`stat-icon ${item.color}`}>
                                            <Icon size={23} />
                                        </div>

                                        <div>
                                            <p>{item.title}</p>
                                            <h2>{item.value.toLocaleString()}</h2>
                                        </div>
                                    </div>
                                );
                            })}
                        </section>

                        <section className="dashboard-grid">
                            <div className="content-card">
                                <div className="card-heading">
                                    <div>
                                        <h2>Low Stock Alerts</h2>
                                        <p>Assets requiring stock attention</p>
                                    </div>

                                    <span className="alert-count">
                                        {data.low_stock_count ?? 0}
                                    </span>
                                </div>

                                {data.low_stock_assets?.length > 0 ? (
                                    <div className="table-wrapper">
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Asset</th>
                                                    <th>Asset Code</th>
                                                    <th>Current Stock</th>
                                                    <th>Minimum Stock</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {data.low_stock_assets.map((asset) => (
                                                    <tr key={asset.asset_code}>
                                                        <td>{asset.asset_name}</td>
                                                        <td>{asset.asset_code}</td>
                                                        <td>{asset.current_stock}</td>
                                                        <td>{asset.minimum_stock}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="empty-message">
                                        No low-stock alerts.
                                    </p>
                                )}
                            </div>

                            <div className="content-card recent-card">
                                <div className="card-heading">
                                    <div>
                                        <h2>Recent Transactions</h2>
                                        <p>Latest inventory movements</p>
                                    </div>
                                </div>

                                {data.recent_transactions?.length > 0 ? (
                                    <div className="transaction-list">
                                        {data.recent_transactions.map((transaction) => (
                                            <div
                                                className="transaction-item"
                                                key={transaction.id}
                                            >
                                                <div className="transaction-icon">
                                                    <ArrowLeftRight size={18} />
                                                </div>

                                                <div className="transaction-info">
                                                    <strong>
                                                        {transaction.asset_name || "Asset"}
                                                    </strong>
                                                    <span>
                                                        {transaction.transaction_type_display ||
                                                            transaction.transaction_type}
                                                    </span>
                                                </div>

                                                <strong className="quantity">
                                                    {transaction.quantity}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="empty-message">
                                        No transactions available.
                                    </p>
                                )}
                            </div>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default Dashboard;
