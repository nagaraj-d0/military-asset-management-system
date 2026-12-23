import { useEffect, useState } from "react";
import {
    FileBarChart,
    Package,
    Building2,
    AlertTriangle,
    RefreshCw,
    Download
} from "lucide-react";
import api from "../services/api";

function Reports() {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReport = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("reports/");
            setReport(response.data);

        } catch (err) {
            console.error(
                "Reports API Error:",
                err.response?.data || err.message
            );
            setError("Unable to load stock reports. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, []);

    const exportCSV = () => {
        if (!report?.stock_report?.length) return;

        const headers = [
            "Asset Code",
            "Asset Name",
            "Category",
            "Base",
            "Unit",
            "Opening Balance",
            "Purchases",
            "Transfers In",
            "Transfers Out",
            "Issues",
            "Returns",
            "Expenditure",
            "Net Movements",
            "Closing Balance",
            "Minimum Stock",
            "Status"
        ];

        const rows = report.stock_report.map((item) => {
            const isLow = item.closing_balance <= item.minimum_stock;

            return [
                item.asset_code,
                item.asset_name,
                item.category,
                item.base_name,
                item.unit,
                item.opening_balance,
                item.purchases,
                item.transfers_in,
                item.transfers_out,
                item.issues,
                item.returns,
                item.expenditure,
                item.net_movements,
                item.closing_balance,
                item.minimum_stock,
                isLow ? "Low Stock" : "Available"
            ];
        });

        const escapeCSV = (value) => {
            const text = String(value ?? "");
            return `"${text.replace(/"/g, '""')}"`;
        };

        const csvContent = [
            headers.map(escapeCSV).join(","),
            ...rows.map((row) => row.map(escapeCSV).join(","))
        ].join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "military-asset-stock-report.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="page-container">
                <p className="empty-message">Loading reports...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page-container">
                <div className="error-panel">
                    <p>{error}</p>
                    <button onClick={fetchReport}>Try Again</button>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">

            <div className="page-header">
                <div>
                    <h2>Inventory Reports</h2>
                    <p>
                        Monitor stock balances and movements across military bases.
                    </p>
                </div>

                <div className="transaction-actions">
                    <button
                        className="refresh-button"
                        onClick={fetchReport}
                    >
                        <RefreshCw size={16} /> Refresh
                    </button>

                    <button
                        className="add-button"
                        onClick={exportCSV}
                        disabled={!report.stock_report.length}
                    >
                        <Download size={16} /> Export CSV
                    </button>
                </div>
            </div>

            <div className="report-summary-grid">

                <div className="report-summary-card">
                    <div className="report-icon">
                        <Package size={22} />
                    </div>
                    <span>Total Assets</span>
                    <h2>{report.total_assets}</h2>
                </div>

                <div className="report-summary-card">
                    <div className="report-icon">
                        <Building2 size={22} />
                    </div>
                    <span>Total Bases</span>
                    <h2>{report.total_bases}</h2>
                </div>

                <div className="report-summary-card">
                    <div className="report-icon">
                        <FileBarChart size={22} />
                    </div>
                    <span>Total Stock</span>
                    <h2>{report.total_stock}</h2>
                </div>

                <div className="report-summary-card">
                    <div className="report-icon warning-icon">
                        <AlertTriangle size={22} />
                    </div>
                    <span>Low Stock Assets</span>
                    <h2>{report.low_stock_count}</h2>
                </div>

            </div>

            <div className="content-card assets-table-card">
                <div className="card-heading">
                    <div>
                        <h2>Stock Movement Report</h2>
                        <p>
                            Opening balances, incoming and outgoing movements,
                            and closing stock at each base.
                        </p>
                    </div>
                </div>

                {report.stock_report.length === 0 ? (
                    <p className="empty-message">
                        No stock records available.
                    </p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Asset Code</th>
                                    <th>Asset Name</th>
                                    <th>Base</th>
                                    <th>Opening</th>
                                    <th>Purchases</th>
                                    <th>Transfer In</th>
                                    <th>Transfer Out</th>
                                    <th>Issues</th>
                                    <th>Returns</th>
                                    <th>Expenditure</th>
                                    <th>Net Movement</th>
                                    <th>Closing Balance</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {report.stock_report.map((item) => {
                                    // Check stock separately for each base.
                                    const isLow =
                                        item.closing_balance <= item.minimum_stock;

                                    return (
                                        <tr key={`${item.asset_id}-${item.base_id}`}>
                                            <td>{item.asset_code}</td>
                                            <td>{item.asset_name}</td>
                                            <td>{item.base_name}</td>
                                            <td>
                                                {item.opening_balance} {item.unit}
                                            </td>
                                            <td>{item.purchases}</td>
                                            <td>{item.transfers_in}</td>
                                            <td>{item.transfers_out}</td>
                                            <td>{item.issues}</td>
                                            <td>{item.returns}</td>
                                            <td>{item.expenditure}</td>
                                            <td>{item.net_movements}</td>
                                            <td>
                                                <strong>
                                                    {item.closing_balance} {item.unit}
                                                </strong>
                                            </td>
                                            <td>
                                                <span
                                                    className={`status-badge ${
                                                        isLow
                                                            ? "status-inactive"
                                                            : "status-active"
                                                    }`}
                                                >
                                                    {isLow ? "Low Stock" : "Available"}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="content-card assets-table-card report-low-stock">
                <div className="card-heading">
                    <div>
                        <h2>Low Stock Summary</h2>
                        <p>
                            Assets requiring stock replenishment across all bases.
                        </p>
                    </div>
                </div>

                {report.low_stock_assets.length === 0 ? (
                    <p className="empty-message">
                        No low-stock assets found.
                    </p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Asset Code</th>
                                    <th>Asset Name</th>
                                    <th>Current Stock</th>
                                    <th>Minimum Stock</th>
                                </tr>
                            </thead>

                            <tbody>
                                {report.low_stock_assets.map((item) => (
                                    <tr key={item.asset_code}>
                                        <td>{item.asset_code}</td>
                                        <td>{item.asset_name}</td>
                                        <td>{item.current_stock}</td>
                                        <td>{item.minimum_stock}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
}

export default Reports;