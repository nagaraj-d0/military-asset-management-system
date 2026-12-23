import { useEffect, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import api from "../services/api";

function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAuditLogs = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("audit-logs/");

            // Handle both paginated and non-paginated API responses
            const results = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            setLogs(results);
        } catch (err) {
            if (err.response?.status === 401) {
                setError("Your session has expired. Please log in again.");
            } else if (err.response?.status === 403) {
                setError("You do not have permission to view audit logs. Admin access is required.");
            } else {
                setError("Unable to load audit logs. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAuditLogs();
    }, []);

    return (
        <div className="content-card">
            <div className="card-heading">
                <div>
                    <h2>Audit Logs</h2>
                    <p>Track system activities and user actions</p>
                </div>

                <button className="refresh-button" onClick={fetchAuditLogs}>
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="loading-message">
                    Loading audit logs...
                </div>
            ) : error ? (
                <div className="error-panel">
                    <p>{error}</p>
                    {error.includes("session has expired") && (
                        <button onClick={() => window.location.reload()}>
                            Reload
                        </button>
                    )}
                </div>
            ) : logs.length === 0 ? (
                <div className="empty-message">
                    <ShieldCheck size={24} />
                    <p>No audit records available.</p>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Action</th>
                                <th>Description</th>
                                <th>Date & Time</th>
                            </tr>
                        </thead>

                        <tbody>
                            {logs.map((log) => (
                                <tr key={log.id}>
                                    <td>{log.id}</td>
                                    <td>{log.username || "System"}</td>
                                    <td>{log.action}</td>
                                    <td>{log.description}</td>
                                    <td>
                                        {new Date(log.created_at).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AuditLogs;