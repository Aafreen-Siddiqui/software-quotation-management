import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function Dashboard({ user, setUser, setCurrentPage, setSelectedQuotationId }) {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchQuotations();
  }, []);

  const fetchQuotations = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("quotations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      alert("Error loading quotations: " + error.message);
    } else {
      setQuotations(data);
    }

    setLoading(false);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setUser(null);
  };
  const handleDeleteQuotation = async (quotationId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this quotation? This action cannot be undone.",
    );

    if (!confirmDelete) return;

    try {
      // First delete all quotation items
      const { error: itemsError } = await supabase
        .from("quotation_items")
        .delete()
        .eq("quotation_id", quotationId);

      if (itemsError) {
        throw itemsError;
      }

      // Then delete the quotation
      const { error: quotationError } = await supabase
        .from("quotations")
        .delete()
        .eq("id", quotationId);

      if (quotationError) {
        throw quotationError;
      }

      // Remove it from UI immediately
      setQuotations((prevQuotations) =>
        prevQuotations.filter((quotation) => quotation.id !== quotationId),
      );

      alert("Quotation deleted successfully!");
    } catch (error) {
      console.error("Error deleting quotation:", error);
      alert("Error deleting quotation: " + error.message);
    }
  };

  const filteredQuotations = quotations.filter((quotation) => {
    const search = searchTerm.toLowerCase();

    return (
      quotation.quotation_number?.toLowerCase().includes(search) ||
      quotation.customer_name?.toLowerCase().includes(search) ||
      quotation.company_name?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="dashboard-page">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">Q</div>
          <span>QuoteFlow</span>
        </div>

        <nav className="sidebar-nav">
          <button className="nav-item active">
            <span className="nav-icon">▦</span>
            Dashboard
          </button>

          <button className="nav-item" onClick={() => setCurrentPage("create")}>
            <span className="nav-icon">＋</span>
            Create Quotation
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="user-info">
            <div className="user-avatar">
              {user?.email?.charAt(0).toUpperCase()}
            </div>

            <div className="user-details">
              <span className="user-email">{user?.email}</span>
              <span className="user-role">Account</span>
            </div>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="page-eyebrow">OVERVIEW</p>

            <h1>Dashboard</h1>

            <p className="page-description">
              Manage and track all your quotations from one place.
            </p>
          </div>

          <button
            className="create-button"
            onClick={() => setCurrentPage("create")}
          >
            + New Quotation
          </button>
        </header>

        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📄</div>

            <div className="stat-content">
              <p>Total Quotations</p>

              <h2>{loading ? "..." : quotations.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">₹</div>

            <div className="stat-content">
              <p>Total Value</p>

              <h2>
                ₹{" "}
                {loading
                  ? "..."
                  : quotations
                      .reduce(
                        (sum, quotation) => sum + Number(quotation.total || 0),
                        0,
                      )
                      .toLocaleString("en-IN")}
              </h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">◷</div>

            <div className="stat-content">
              <p>Recent Activity</p>

              <h2>
                {loading ? "..." : quotations.length > 0 ? "Active" : "No Data"}
              </h2>
            </div>
          </div>
        </section>

        {/* Recent Quotations */}
        <section className="quotation-section">
          <div className="section-header">
            <div className="quotation-search">
              <input
                type="text"
                placeholder="Search by quotation number, customer or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <h2>Recent Quotations</h2>

              <p>Your latest created quotations.</p>
            </div>

            {quotations.length > 5 && (
              <span className="quotation-count">{quotations.length} total</span>
            )}
          </div>

          {loading ? (
            <div className="dashboard-message">Loading quotations...</div>
          ) : quotations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📄</div>

              <h3>No quotations yet</h3>

              <p>
                Create your first quotation to start managing your business
                estimates.
              </p>

              <button
                className="primary-button empty-button"
                onClick={() => setCurrentPage("create")}
              >
                + Create First Quotation
              </button>
            </div>
          ) : filteredQuotations.length === 0 ? (
            <div className="dashboard-message">
              No quotations found matching "{searchTerm}".
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="quotation-table">
                <thead>
                  <tr>
                    <th>Quotation No.</th>
                    <th>Customer</th>
                    <th>Company</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredQuotations.slice(0, 5).map((quotation) => (
                    <tr key={quotation.id}>
                      <td className="quotation-number">
                        {quotation.quotation_number}
                      </td>

                      <td>{quotation.customer_name}</td>

                      <td>{quotation.company_name || "-"}</td>

                      <td>{quotation.quotation_date}</td>

                      <td className="quotation-total">
                        ₹ {Number(quotation.total || 0).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <div className="quotation-actions">
                          <button
                            className="view-btn"
                            onClick={() => {
                              setSelectedQuotationId(quotation.id);
                              setCurrentPage("view");
                            }}
                          >
                            View
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteQuotation(quotation.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
