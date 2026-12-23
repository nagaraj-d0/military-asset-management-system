
import { useEffect, useState } from "react";
import { Search, Package, RefreshCw } from "lucide-react";
import api from "../services/api";

function Assets() {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");

    const fetchAssets = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("assets/");
            const assetData = response.data.results ?? response.data;

            setAssets(assetData);
        } catch (err) {
            setError("Unable to load assets. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAssets();
    }, []);

    const categories = [
        "All",
        ...new Set(
            assets.map((asset) => asset.category_name).filter(Boolean)
        ),
    ];

    const filteredAssets = assets.filter((asset) => {
        const matchesSearch =
            asset.name?.toLowerCase().includes(search.toLowerCase()) ||
            asset.asset_code?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            categoryFilter === "All" ||
            asset.category_name === categoryFilter;

        return matchesSearch && matchesCategory;
    });

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h2>Asset Inventory</h2>
                    <p>View and manage registered military assets.</p>
                </div>

                <button className="refresh-button" onClick={fetchAssets}>
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="asset-summary">
                <div className="asset-summary-icon">
                    <Package size={25} />
                </div>

                <div>
                    <span>Total Registered Assets</span>
                    <h2>{assets.length}</h2>
                </div>
            </div>

            <div className="asset-toolbar">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search asset name or code..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    {categories.map((category) => (
                        <option key={category} value={category}>
                            {category === "All" ? "All Categories" : category}
                        </option>
                    ))}
                </select>
            </div>

            <div className="content-card assets-table-card">
                <div className="card-heading">
                    <div>
                        <h2>Registered Assets</h2>
                        <p>
                            Showing {filteredAssets.length} of {assets.length} assets
                        </p>
                    </div>
                </div>

                {loading ? (
                    <p className="empty-message">Loading assets...</p>
                ) : error ? (
                    <div className="error-panel">
                        <p>{error}</p>
                        <button onClick={fetchAssets}>Try Again</button>
                    </div>
                ) : filteredAssets.length === 0 ? (
                    <p className="empty-message">No matching assets found.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Asset Code</th>
                                    <th>Asset Name</th>
                                    <th>Category</th>
                                    <th>Unit</th>
                                    <th>Minimum Stock</th>
                                    <th>Serialized</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredAssets.map((asset) => (
                                    <tr key={asset.id}>
                                        <td>{asset.asset_code}</td>
                                        <td>{asset.name}</td>
                                        <td>{asset.category_name || asset.category}</td>
                                        <td>{asset.unit}</td>
                                        <td>{asset.minimum_stock_level}</td>
                                        <td>
                                            {asset.is_serialized ? "Yes" : "No"}
                                        </td>
                                        <td>
                                            <span
                                                className={`status-badge ${
                                                    asset.is_active
                                                        ? "status-active"
                                                        : "status-inactive"
                                                }`}
                                            >
                                                {asset.is_active
                                                    ? "Active"
                                                    : "Inactive"}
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

export default Assets;
