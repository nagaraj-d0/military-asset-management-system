import { useEffect, useState } from "react";
import { Search, Building2, RefreshCw } from "lucide-react";
import api from "../services/api";

function Bases() {
    const [bases, setBases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const fetchBases = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("bases/");
            const baseData = response.data.results ?? response.data;

            setBases(baseData);
        } catch (err) {
            setError("Unable to load bases. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBases();
    }, []);

    const filteredBases = bases.filter((base) =>
        base.name?.toLowerCase().includes(search.toLowerCase()) ||
        base.code?.toLowerCase().includes(search.toLowerCase()) ||
        base.location?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h2>Military Bases</h2>
                    <p>View and monitor registered military bases.</p>
                </div>

                <button className="refresh-button" onClick={fetchBases}>
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            <div className="asset-summary">
                <div className="asset-summary-icon">
                    <Building2 size={25} />
                </div>
                <div>
                    <span>Total Registered Bases</span>
                    <h2>{bases.length}</h2>
                </div>
            </div>

            <div className="asset-toolbar">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search base name, code or location..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="content-card assets-table-card">
                <div className="card-heading">
                    <div>
                        <h2>Registered Bases</h2>
                        <p>
                            Showing {filteredBases.length} of {bases.length} bases
                        </p>
                    </div>
                </div>

                {loading ? (
                    <p className="empty-message">Loading bases...</p>
                ) : error ? (
                    <div className="error-panel">
                        <p>{error}</p>
                        <button onClick={fetchBases}>Try Again</button>
                    </div>
                ) : filteredBases.length === 0 ? (
                    <p className="empty-message">No matching bases found.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Base Code</th>
                                    <th>Base Name</th>
                                    <th>Location</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredBases.map((base) => (
                                    <tr key={base.id}>
                                        <td>{base.code}</td>
                                        <td>{base.name}</td>
                                        <td>{base.location}</td>
                                        <td>
                                            <span
                                                className={`status-badge ${
                                                    base.is_active
                                                        ? "status-active"
                                                        : "status-inactive"
                                                }`}
                                            >
                                                {base.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>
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

export default Bases;