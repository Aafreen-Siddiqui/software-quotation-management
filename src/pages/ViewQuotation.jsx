import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function ViewQuotation({ quotationId, setCurrentPage, setSelectedQuotationId, }) {
  const [quotation, setQuotation] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        setLoading(true);

        // Fetch quotation details
        const { data: quotationData, error: quotationError } = await supabase
          .from("quotations")
          .select("*")
          .eq("id", quotationId)
          .single();

        if (quotationError) {
          throw quotationError;
        }

        setQuotation(quotationData);

        // Fetch quotation items
        const { data: itemsData, error: itemsError } = await supabase
          .from("quotation_items")
          .select("*")
          .eq("quotation_id", quotationId);

        if (itemsError) {
          throw itemsError;
        }

        setItems(itemsData || []);
      } catch (error) {
        console.error("Error fetching quotation:", error);
        alert("Error loading quotation: " + error.message);
      } finally {
        setLoading(false);
      }
    };

    if (quotationId) {
      fetchQuotation();
    }
  }, [quotationId]);

  // Format currency
  const formatCurrency = (value) => {
    return `₹ ${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">Loading quotation...</div>
      </div>
    );
  }

  if (!quotation) {
    return (
      <div className="page-container">
        <div className="not-found-card">
          <h2>Quotation not found</h2>

          <p>The quotation you are looking for does not exist.</p>

          <button
            className="secondary-btn"
            onClick={() => setCurrentPage("dashboard")}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(22);
    doc.text("QUOTATION", 14, 20);

    // Quotation number
    doc.setFontSize(12);
    doc.text(`Quotation Number: ${quotation.quotation_number}`, 14, 32);

    doc.text(`Quotation Date: ${quotation.quotation_date}`, 14, 40);

    doc.text(`Valid Until: ${quotation.valid_until || "-"}`, 14, 48);

    // Customer details
    doc.setFontSize(16);
    doc.text("Customer Details", 14, 62);

    doc.setFontSize(11);

    doc.text(`Customer Name: ${quotation.customer_name}`, 14, 72);

    doc.text(`Company: ${quotation.company_name || "-"}`, 14, 80);

    doc.text(`Email: ${quotation.email || "-"}`, 14, 88);

    doc.text(`Phone: ${quotation.phone || "-"}`, 14, 96);

    // Items table
    autoTable(doc, {
      startY: 110,

      head: [
        ["Product / Service", "Quantity", "Unit Price", "Discount", "Amount"],
      ],

      body: items.map((item) => [
        item.product_name,
        item.quantity,
        `Rs. ${Number(item.unit_price).toLocaleString("en-IN")}`,
        `Rs. ${Number(item.discount).toLocaleString("en-IN")}`,
        `Rs. ${Number(item.amount).toLocaleString("en-IN")}`,
      ]),
    });

    // Get position after table
    const finalY = doc.lastAutoTable.finalY + 15;

    // Totals
    doc.setFontSize(12);

    doc.text(
      `Subtotal: Rs. ${Number(quotation.subtotal).toLocaleString("en-IN")}`,
      140,
      finalY,
    );

    doc.text(
      `GST (${quotation.gst_percentage || 0}%): Rs. ${Number(
        quotation.gst,
      ).toLocaleString("en-IN")}`,
      140,
      finalY + 10,
    );

    doc.setFontSize(14);

    doc.text(
      `Total: Rs. ${Number(quotation.total).toLocaleString("en-IN")}`,
      140,
      finalY + 22,
    );

    // Download
    doc.save(`${quotation.quotation_number}.pdf`);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <p className="eyebrow">QUOTATION DETAILS</p>

          <h1>{quotation.quotation_number}</h1>

          <p className="page-description">
            View quotation information and items.
          </p>
        </div>

        <div className="header-actions">

  <button
    className="primary-btn"
    onClick={() => {
      setSelectedQuotationId(quotation.id);
      setCurrentPage("edit");
    }}
  >
    Edit Quotation
  </button>

  <button
    className="secondary-btn"
    onClick={handleDownloadPDF}
  >
    Download PDF
  </button>

  <button
    className="secondary-btn"
    onClick={() => setCurrentPage("dashboard")}
  >
    ← Back to Dashboard
  </button>

</div>
      </div>

      {/* Customer + Quotation Information */}
      <div className="quotation-info-grid">
        {/* Customer Details */}
        <div className="form-card">
          <h2>Customer Details</h2>

          <div className="details-grid">
            <div className="detail-item">
              <span>Customer Name</span>
              <strong>{quotation.customer_name || "-"}</strong>
            </div>

            <div className="detail-item">
              <span>Company Name</span>
              <strong>{quotation.company_name || "-"}</strong>
            </div>

            <div className="detail-item">
              <span>Email Address</span>
              <strong>{quotation.email || "-"}</strong>
            </div>

            <div className="detail-item">
              <span>Phone Number</span>
              <strong>{quotation.phone || "-"}</strong>
            </div>
          </div>
        </div>

        {/* Quotation Information */}
        <div className="form-card">
          <h2>Quotation Information</h2>

          <div className="details-grid">
            <div className="detail-item">
              <span>Quotation Number</span>
              <strong>{quotation.quotation_number}</strong>
            </div>

            <div className="detail-item">
              <span>Quotation Date</span>
              <strong>{formatDate(quotation.quotation_date)}</strong>
            </div>

            <div className="detail-item">
              <span>Valid Until</span>
              <strong>{formatDate(quotation.valid_until)}</strong>
            </div>

            <div className="detail-item">
              <span>GST Percentage</span>
              <strong>{quotation.gst_percentage || 0}%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Quotation Items */}
      <div className="form-card quotation-items-card">
        <div className="section-heading">
          <div>
            <h2>Quotation Items</h2>

            <p>Products and services included in this quotation.</p>
          </div>

          <div className="item-count">
            {items.length} {items.length === 1 ? "Item" : "Items"}
          </div>
        </div>

        <div className="table-wrapper">
          <table className="quotation-table">
            <thead>
              <tr>
                <th>Product / Service</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Discount</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {items.length > 0 ? (
                items.map((item) => (
                  <tr key={item.id}>
                    <td className="product-name">{item.product_name}</td>

                    <td>{item.quantity}</td>

                    <td>{formatCurrency(item.unit_price)}</td>

                    <td>{formatCurrency(item.discount)}</td>

                    <td className="item-amount">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-items">
                    No items found for this quotation.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Total Summary */}
      <div className="summary-section">
        <div className="summary-card">
          <div className="summary-row">
            <span>Subtotal</span>

            <strong>{formatCurrency(quotation.subtotal)}</strong>
          </div>

          <div className="summary-row">
            <span>GST ({quotation.gst_percentage || 0}%)</span>

            <strong>{formatCurrency(quotation.gst)}</strong>
          </div>

          <div className="summary-divider"></div>

          <div className="summary-total">
            <span>Total Amount</span>

            <strong>{formatCurrency(quotation.total)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewQuotation;
