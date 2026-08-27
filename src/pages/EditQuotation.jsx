import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function EditQuotation({
  quotationId,
  setCurrentPage,
  setSelectedQuotationId,
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    customer_name: "",
    company_name: "",
    email: "",
    phone: "",
    quotation_number: "",
    quotation_date: "",
    valid_until: "",
    gst_percentage: 18,
  });

  const [items, setItems] = useState([]);

  // Load quotation and quotation items
  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        setLoading(true);

        const { data: quotationData, error: quotationError } =
          await supabase
            .from("quotations")
            .select("*")
            .eq("id", quotationId)
            .single();

        if (quotationError) {
          throw quotationError;
        }

        setFormData({
          customer_name: quotationData.customer_name || "",
          company_name: quotationData.company_name || "",
          email: quotationData.email || "",
          phone: quotationData.phone || "",
          quotation_number: quotationData.quotation_number || "",
          quotation_date: quotationData.quotation_date || "",
          valid_until: quotationData.valid_until || "",
          gst_percentage: quotationData.gst_percentage ?? 18,
        });

        const { data: itemsData, error: itemsError } =
          await supabase
            .from("quotation_items")
            .select("*")
            .eq("quotation_id", quotationId);

        if (itemsError) {
          throw itemsError;
        }

        setItems(
          (itemsData || []).map((item) => ({
            id: item.id,
            product_name: item.product_name || "",
            quantity: item.quantity || 1,
            unit_price: item.unit_price || 0,
            discount: item.discount || 0,
          }))
        );
      } catch (error) {
        console.error("Error loading quotation:", error);
        alert("Error loading quotation: " + error.message);
      } finally {
        setLoading(false);
      }
    };

    if (quotationId) {
      fetchQuotation();
    }
  }, [quotationId]);

  // Update normal form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update quotation item
  const handleItemChange = (index, field, value) => {
    setItems((prevItems) =>
      prevItems.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  // Add new product
  const handleAddItem = () => {
    setItems((prevItems) => [
      ...prevItems,
      {
        product_name: "",
        quantity: 1,
        unit_price: 0,
        discount: 0,
      },
    ]);
  };

  // Remove product
  const handleRemoveItem = (index) => {
    if (items.length === 1) {
      alert("At least one product is required.");
      return;
    }

    setItems((prevItems) =>
      prevItems.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  // Calculate amount for one item
  const calculateItemAmount = (item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unit_price) || 0;
    const discount = Number(item.discount) || 0;

    const grossAmount = quantity * unitPrice;

    return Math.max(grossAmount - discount, 0);
  };

  // Calculate subtotal
  const subtotal = items.reduce(
    (sum, item) => sum + calculateItemAmount(item),
    0
  );

  // Calculate GST
  const gst =
    subtotal * (Number(formData.gst_percentage) || 0) / 100;

  // Calculate total
  const total = subtotal + gst;

  // Validation
  const validateForm = () => {
    if (!formData.customer_name.trim()) {
      alert("Customer name is required.");
      return false;
    }

    if (!formData.quotation_date) {
      alert("Quotation date is required.");
      return false;
    }

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(formData.email.trim())) {
        alert("Please enter a valid email address.");
        return false;
      }
    }

    if (items.length === 0) {
      alert("At least one product is required.");
      return false;
    }

    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      if (!item.product_name.trim()) {
        alert(`Product name is required for item ${i + 1}.`);
        return false;
      }

      if (Number(item.quantity) <= 0) {
        alert(`Quantity must be greater than 0 for item ${i + 1}.`);
        return false;
      }

      if (Number(item.unit_price) < 0) {
        alert(`Price cannot be negative for item ${i + 1}.`);
        return false;
      }

      if (Number(item.discount) < 0) {
        alert(`Discount cannot be negative for item ${i + 1}.`);
        return false;
      }
    }

    return true;
  };

  // Save updated quotation
  const handleUpdateQuotation = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);

      // Update quotation
      const { error: quotationError } = await supabase
        .from("quotations")
        .update({
          customer_name: formData.customer_name.trim(),
          company_name: formData.company_name.trim() || null,
          email: formData.email.trim() || null,
          phone: formData.phone.trim() || null,
          quotation_number: formData.quotation_number.trim(),
          quotation_date: formData.quotation_date,
          valid_until: formData.valid_until || null,
          gst_percentage: Number(formData.gst_percentage) || 0,
          subtotal: subtotal,
          gst: gst,
          total: total,
        })
        .eq("id", quotationId);

      if (quotationError) {
        throw quotationError;
      }

      // Delete existing quotation items
      const { error: deleteItemsError } = await supabase
        .from("quotation_items")
        .delete()
        .eq("quotation_id", quotationId);

      if (deleteItemsError) {
        throw deleteItemsError;
      }

      // Prepare updated items
      const updatedItems = items.map((item) => ({
        quotation_id: quotationId,
        product_name: item.product_name.trim(),
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        discount: Number(item.discount),
        amount: calculateItemAmount(item),
      }));

      // Insert updated items
      const { error: insertItemsError } = await supabase
        .from("quotation_items")
        .insert(updatedItems);

      if (insertItemsError) {
        throw insertItemsError;
      }

      alert("Quotation updated successfully!");

      setSelectedQuotationId(quotationId);
      setCurrentPage("view");
    } catch (error) {
      console.error("Error updating quotation:", error);
      alert("Error updating quotation: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Format currency
  const formatCurrency = (value) => {
    return `₹ ${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          Loading quotation...
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <p className="eyebrow">EDIT QUOTATION</p>

          <h1>{formData.quotation_number}</h1>

          <p className="page-description">
            Update quotation details and items.
          </p>
        </div>

        <button
          type="button"
          className="secondary-btn"
          onClick={() => {
            setSelectedQuotationId(quotationId);
            setCurrentPage("view");
          }}
        >
          ← Back to Quotation
        </button>
      </div>

      <form onSubmit={handleUpdateQuotation}>
        {/* Customer Information */}
        <div className="form-card">
          <h2>Customer Details</h2>

          <div className="details-grid">
            <div className="form-group">
              <label>Customer Name *</label>

              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                placeholder="Enter customer name"
              />
            </div>

            <div className="form-group">
              <label>Company Name</label>

              <input
                type="text"
                name="company_name"
                value={formData.company_name}
                onChange={handleChange}
                placeholder="Enter company name"
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>

              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>
          </div>
        </div>

        {/* Quotation Information */}
        <div className="form-card">
          <h2>Quotation Information</h2>

          <div className="details-grid">
            <div className="form-group">
              <label>Quotation Number</label>

              <input
                type="text"
                name="quotation_number"
                value={formData.quotation_number}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Quotation Date *</label>

              <input
                type="date"
                name="quotation_date"
                value={formData.quotation_date}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Valid Until</label>

              <input
                type="date"
                name="valid_until"
                value={formData.valid_until}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>GST Percentage</label>

              <select
                name="gst_percentage"
                value={formData.gst_percentage}
                onChange={handleChange}
              >
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
              </select>
            </div>
          </div>
        </div>

        {/* Quotation Items */}
        <div className="form-card quotation-items-card">
          <div className="section-heading">
            <div>
              <h2>Quotation Items</h2>

              <p>Add, remove, or update products and services.</p>
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={handleAddItem}
            >
              + Add Item
            </button>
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
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item, index) => (
                  <tr key={item.id || index}>
                    <td>
                      <input
                        type="text"
                        value={item.product_name}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "product_name",
                            e.target.value
                          )
                        }
                        placeholder="Product name"
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "quantity",
                            e.target.value
                          )
                        }
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        min="0"
                        value={item.unit_price}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "unit_price",
                            e.target.value
                          )
                        }
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        min="0"
                        value={item.discount}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "discount",
                            e.target.value
                          )
                        }
                      />
                    </td>

                    <td className="item-amount">
                      {formatCurrency(calculateItemAmount(item))}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => handleRemoveItem(index)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary */}
        <div className="summary-section">
          <div className="summary-card">
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>

            <div className="summary-row">
              <span>
                GST ({Number(formData.gst_percentage) || 0}%)
              </span>

              <strong>{formatCurrency(gst)}</strong>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span>Total Amount</span>
              <strong>{formatCurrency(total)}</strong>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              setSelectedQuotationId(quotationId);
              setCurrentPage("view");
            }}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={saving}
          >
            {saving ? "Updating Quotation..." : "Update Quotation"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditQuotation;