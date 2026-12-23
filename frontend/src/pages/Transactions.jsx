
import { useEffect, useState } from "react";
import {
    Search,
    RefreshCw,
    ArrowLeftRight,
    Plus,
    X
} from "lucide-react";
import api from "../services/api";

function Transactions({ userRole }) {
    const canCreate = ["admin", "logistics"].includes(userRole);
    const [transactions, setTransactions] = useState([]);
    const [assets, setAssets] = useState([]);
    const [bases, setBases] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState("");
    const [formError, setFormError] = useState("");

    const [form, setForm] = useState({
        asset: "",
        transaction_type: "purchase",
        quantity: "",
        source_base: "",
        destination_base: "",
        reference_number: "",
        notes: ""
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [transactionResponse, assetResponse, baseResponse] =
                await Promise.all([
                    api.get("transactions/"),
                    api.get("assets/"),
                    api.get("bases/")
                ]);

            setTransactions(
                transactionResponse.data.results ??
                transactionResponse.data
            );

            setAssets(
                assetResponse.data.results ??
                assetResponse.data
            );

            setBases(
                baseResponse.data.results ??
                baseResponse.data
            );

        } catch (err) {
            console.error("Transaction page error:", err.response?.data || err.message);
            setError("Unable to load transaction data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleTypeChange = (value) => {
        setForm({
            ...form,
            transaction_type: value,
            source_base: "",
            destination_base: ""
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setFormError("");
        setSuccess("");

        const outgoing = ["transfer", "issue", "expenditure"];
        const incoming = ["opening", "purchase", "return"];

        const payload = {
            asset: Number(form.asset),
            transaction_type: form.transaction_type,
            quantity: Number(form.quantity),
            source_base: outgoing.includes(form.transaction_type)
                ? Number(form.source_base)
                : null,
            destination_base: incoming.includes(form.transaction_type) ||
                form.transaction_type === "transfer"
                ? Number(form.destination_base)
                : null,
            reference_number: form.reference_number,
            notes: form.notes
        };

        try {
            await api.post("transactions/", payload);

            setSuccess("Transaction recorded successfully!");

            setForm({
                asset: "",
                transaction_type: "purchase",
                quantity: "",
                source_base: "",
                destination_base: "",
                reference_number: "",
                notes: ""
            });

            await fetchData();

        } catch (err) {
            const errorData = err.response?.data;

            if (errorData && typeof errorData === "object") {
                const messages = Object.entries(errorData)
                    .map(([field, value]) => {
                        const message = Array.isArray(value)
                            ? value.join(", ")
                            : typeof value === "string"
                                ? value
                                : JSON.stringify(value);

                        return `${field}: ${message}`;
                    });

                setFormError(messages.join(" | "));
            } else {
                setFormError("Unable to save transaction. Please try again.");
            }
        } finally {
            setSaving(false);
        }
    };

    const transactionTypes = [
        "All",
        ...new Set(
            transactions.map((item) => item.transaction_type)
                .filter(Boolean)
        )
    ];

    const filteredTransactions = transactions.filter((item) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            item.asset_name?.toLowerCase().includes(searchText) ||
            item.reference_number?.toLowerCase().includes(searchText) ||
            item.source_base_name?.toLowerCase().includes(searchText) ||
            item.destination_base_name?.toLowerCase().includes(searchText);

        const matchesType =
            typeFilter === "All" ||
            item.transaction_type === typeFilter;

        return matchesSearch && matchesType;
    });

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const outgoing = ["transfer", "issue", "expenditure"];
    const incoming = ["opening", "purchase", "return"];

    return (
        <div className="page-container">

            <div className="page-header">
                <div>
                    <h2>Stock Transactions</h2>
                    <p>Monitor asset movements and stock activities.</p>
                </div>

                <div className="transaction-actions">
                    <button
                        className="refresh-button"
                        onClick={fetchData}
                    >
                        <RefreshCw size={16} /> Refresh
                    </button>

                    {canCreate && (
                        <button
                            className="add-button"
                            onClick={() => {
                                setShowForm(!showForm);
                                setFormError("");
                                setSuccess("");
                            }}
                        >
                            {showForm ? <X size={17} /> : <Plus size={17} />}
                            {showForm ? "Close Form" : "New Transaction"}
                        </button>
                    )}
                </div>
            </div>

            {canCreate && showForm && (
                <div className="content-card transaction-form-card">
                    <div className="card-heading">
                        <div>
                            <h2>Create Transaction</h2>
                            <p>Enter the details of the stock movement.</p>
                        </div>
                    </div>

                    {success && (
                        <div className="success-message">{success}</div>
                    )}

                    {formError && (
                        <div className="error-panel">
                            <p>{formError}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="transaction-form-grid">

                            <div className="form-field">
                                <label>Transaction Type *</label>
                                <select
                                    value={form.transaction_type}
                                    onChange={(e) =>
                                        handleTypeChange(e.target.value)
                                    }
                                >
                                    <option value="opening">Opening Stock</option>
                                    <option value="purchase">Purchase</option>
                                    <option value="transfer">Transfer</option>
                                    <option value="issue">Issue / Assignment</option>
                                    <option value="return">Return</option>
                                    <option value="expenditure">Expenditure</option>
                                </select>
                            </div>

                            <div className="form-field">
                                <label>Select Asset *</label>
                                <select
                                    required
                                    value={form.asset}
                                    onChange={(e) =>
                                        setForm({ ...form, asset: e.target.value })
                                    }
                                >
                                    <option value="">Choose an asset</option>
                                    {assets.map((asset) => (
                                        <option key={asset.id} value={asset.id}>
                                            {asset.asset_code} - {asset.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-field">
                                <label>Quantity *</label>
                                <input
                                    type="number"
                                    min="1"
                                    required
                                    value={form.quantity}
                                    onChange={(e) =>
                                        setForm({ ...form, quantity: e.target.value })
                                    }
                                    placeholder="Enter quantity"
                                />
                            </div>

                            {outgoing.includes(form.transaction_type) && (
                                <div className="form-field">
                                    <label>Source Base *</label>
                                    <select
                                        required
                                        value={form.source_base}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                source_base: e.target.value
                                            })
                                        }
                                    >
                                        <option value="">Choose source base</option>
                                        {bases.map((base) => (
                                            <option key={base.id} value={base.id}>
                                                {base.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {(incoming.includes(form.transaction_type) ||
                                form.transaction_type === "transfer") && (
                                <div className="form-field">
                                    <label>Destination Base *</label>
                                    <select
                                        required
                                        value={form.destination_base}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                destination_base: e.target.value
                                            })
                                        }
                                    >
                                        <option value="">Choose destination base</option>
                                        {bases.map((base) => (
                                            <option
                                                key={base.id}
                                                value={base.id}
                                                disabled={
                                                    form.transaction_type === "transfer" &&
                                                    Number(form.source_base) === base.id
                                                }
                                            >
                                                {base.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="form-field">
                                <label>Reference Number</label>
                                <input
                                    type="text"
                                    value={form.reference_number}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            reference_number: e.target.value
                                        })
                                    }
                                    placeholder="e.g. PUR-2026-001"
                                />
                            </div>

                            <div className="form-field full-width">
                                <label>Notes</label>
                                <textarea
                                    value={form.notes}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            notes: e.target.value
                                        })
                                    }
                                    placeholder="Enter additional details..."
                                    rows="3"
                                />
                            </div>

                        </div>

                        <div className="form-actions">
                            <button
                                type="button"
                                className="cancel-button"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="add-button"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Transaction"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="asset-summary">
                <div className="asset-summary-icon">
                    <ArrowLeftRight size={25} />
                </div>
                <div>
                    <span>Total Transactions</span>
                    <h2>{transactions.length}</h2>
                </div>
            </div>

            <div className="asset-toolbar">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search asset or reference number..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                >
                    {transactionTypes.map((type) => (
                        <option key={type} value={type}>
                            {type === "All"
                                ? "All Transaction Types"
                                : type.replace("_", " ").toUpperCase()}
                        </option>
                    ))}
                </select>
            </div>

            <div className="content-card assets-table-card">
                <div className="card-heading">
                    <div>
                        <h2>Transaction History</h2>
                        <p>
                            Showing {filteredTransactions.length} of{" "}
                            {transactions.length} transactions
                        </p>
                    </div>
                </div>

                {loading ? (
                    <p className="empty-message">Loading transactions...</p>
                ) : error ? (
                    <div className="error-panel">
                        <p>{error}</p>
                        <button onClick={fetchData}>Try Again</button>
                    </div>
                ) : filteredTransactions.length === 0 ? (
                    <p className="empty-message">No transactions found.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Asset</th>
                                    <th>Type</th>
                                    <th>Quantity</th>
                                    <th>Source Base</th>
                                    <th>Destination Base</th>
                                    <th>Reference</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredTransactions.map((item) => (
                                    <tr key={item.id}>
                                        <td>{formatDate(item.transaction_date)}</td>
                                        <td>{item.asset_name || "-"}</td>
                                        <td>
                                            {item.transaction_type_display ||
                                                item.transaction_type}
                                        </td>
                                        <td>{item.quantity}</td>
                                        <td>{item.source_base_name || "-"}</td>
                                        <td>{item.destination_base_name || "-"}</td>
                                        <td>{item.reference_number || "-"}</td>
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

export default Transactions;
