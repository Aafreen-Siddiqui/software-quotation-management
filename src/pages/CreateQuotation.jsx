import { useState } from "react";
import { supabase } from "../supabaseClient";

function CreateQuotation({ user, setCurrentPage }) {
  // Customer details
  const [customerName, setCustomerName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Dates
  const [quotationDate, setQuotationDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  const [validUntil, setValidUntil] = useState("");

  // GST
  const [gstPercentage, setGstPercentage] = useState(18);

  // Items
  const [items, setItems] = useState([
    {
      product_name: "",
      quantity: 1,
      unit_price: 0,
      discount: 0,
    },
  ]);

  const [loading, setLoading] = useState(false);

  // Calculate amount for one item
  const calculateItemAmount = (item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unit_price) || 0;
    const discount = Number(item.discount) || 0;

    const itemTotal = quantity * unitPrice;

    return itemTotal - discount;
  };

  // Calculate subtotal
  const subtotal = items.reduce(
    (sum, item) => sum + calculateItemAmount(item),
    0,
  );

  // Calculate GST
  const gst = subtotal * (Number(gstPercentage) / 100);

  // Final total
  const total = subtotal + gst;

  // Add item
  const addItem = () => {
    setItems([
      ...items,
      {
        product_name: "",
        quantity: 1,
        unit_price: 0,
        discount: 0,
      },
    ]);
  };

  // Remove item
  const removeItem = (index) => {
    if (items.length === 1) {
      return;
    }

    setItems(items.filter((_, itemIndex) => itemIndex !== index));
  };

  // Update item
  const updateItem = (index, field, value) => {
    const updatedItems = [...items];

    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value,
    };

    setItems(updatedItems);
  };

  // Generate quotation number
  const generateQuotationNumber = () => {
    const timestamp = Date.now().toString().slice(-6);

    return `QT-${timestamp}`;
  };

  // Submit quotation
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!customerName.trim()) {
      alert("Please enter customer name");
      return;
    }
    // 2. Email should be valid
    // Email validation
    if (email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email.trim())) {
        alert("Please enter a valid email address");
        return;
      }
    }

    if (!quotationDate) {
      alert("Please select quotation date");
      return;
    }

    // 4. At least one product is required
    if (!items || items.length === 0) {
      alert("Please add at least one product");
      return;
    }

    if (items.some((item) => !item.product_name.trim())) {
      alert("Please enter a product or service name for all items");
      return;
    }

    if (
      items.some(
        (item) => Number(item.quantity) <= 0 || Number(item.unit_price) < 0,
      )
    ) {
      alert("Please enter valid quantity and unit price");
      return;
    }

    // 6. Price cannot be negative
    if (items.some((item) => Number(item.unit_price) < 0)) {
      alert("Price cannot be negative");
      return;
    }

    setLoading(true);

    const quotationNumber = generateQuotationNumber();

    try {
      // STEP 1: Create quotation
      const { data: quotation, error: quotationError } = await supabase
        .from("quotations")
        .insert([
          {
            user_id: user.id,
            quotation_number: quotationNumber,
            customer_name: customerName,
            company_name: companyName || null,
            email: email || null,
            phone: phone || null,
            quotation_date: quotationDate,
            valid_until: validUntil || null,
            subtotal: subtotal,
            gst_percentage: Number(gstPercentage) || 0,
            gst: gst,
            total: total,
          },
        ])
        .select()
        .single();

      if (quotationError) {
        throw quotationError;
      }

      // STEP 2: Prepare quotation items
      const quotationItems = items.map((item) => ({
        quotation_id: quotation.id,
        product_name: item.product_name,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        discount: Number(item.discount) || 0,
        amount: calculateItemAmount(item),
      }));

      // STEP 3: Save quotation items
      const { error: itemsError } = await supabase
        .from("quotation_items")
        .insert(quotationItems);

      if (itemsError) {
        throw itemsError;
      }

      alert("Quotation created successfully!");

      setCurrentPage("dashboard");
    } catch (error) {
      console.error("Error creating quotation:", error);

      alert("Error creating quotation: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-quotation-page">
      {/* Header */}
      <div className="create-header">
        <div>
          <p className="page-eyebrow">QUOTATIONS</p>

          <h1>Create Quotation</h1>

          <p className="page-description">
            Create a professional quotation for your customer.
          </p>
        </div>

        <button
          type="button"
          className="back-button"
          onClick={() => setCurrentPage("dashboard")}
        >
          ← Back to Dashboard
        </button>
      </div>

      <form className="quotation-form" onSubmit={handleSubmit}>
        {/* Customer Details */}
        <section className="form-section">
          <h2>Customer Details</h2>

          <div className="form-grid">
            <div className="input-group">
              <label>Customer Name *</label>

              <input
                type="text"
                placeholder="Enter customer name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>Company Name</label>

              <input
                type="text"
                placeholder="Enter company name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>Email</label>

              <input
                type="email"
                placeholder="customer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>Phone</label>

              <input
                type="tel"
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Quotation Details */}
        <section className="form-section">
          <h2>Quotation Details</h2>

          <div className="form-grid">
            <div className="input-group">
              <label>Quotation Date *</label>

              <input
                type="date"
                value={quotationDate}
                onChange={(e) => setQuotationDate(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>Valid Until</label>

              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>GST Percentage (%)</label>

              <input
                type="number"
                min="0"
                value={gstPercentage}
                onChange={(e) => setGstPercentage(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Items */}
        <section className="form-section">
          <div className="items-header">
            <div>
              <h2>Quotation Items</h2>

              <p>Add products or services to this quotation.</p>
            </div>

            <button type="button" className="add-item-button" onClick={addItem}>
              + Add Item
            </button>
          </div>

          <div className="items-table-wrapper">
            <table className="items-table">
              <thead>
                <tr>
                  <th>Product / Service</th>
                  <th>Quantity</th>
                  <th>Unit Price (₹)</th>
                  <th>Discount (₹)</th>
                  <th>Amount</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {items.map((item, index) => (
                  <tr key={index}>
                    <td>
                      <input
                        type="text"
                        placeholder="Website Development"
                        value={item.product_name}
                        onChange={(e) =>
                          updateItem(index, "product_name", e.target.value)
                        }
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(index, "quantity", e.target.value)
                        }
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        min="0"
                        value={item.unit_price}
                        onChange={(e) =>
                          updateItem(index, "unit_price", e.target.value)
                        }
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        min="0"
                        value={item.discount}
                        onChange={(e) =>
                          updateItem(index, "discount", e.target.value)
                        }
                      />
                    </td>

                    <td className="item-total">
                      ₹ {calculateItemAmount(item).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="remove-item-button"
                        onClick={() => removeItem(index)}
                        disabled={items.length === 1}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Totals */}
        <section className="quotation-total-section">
          <div className="total-summary">
            <div>
              <span>Subtotal</span>

              <strong>₹ {subtotal.toLocaleString("en-IN")}</strong>
            </div>

            <div>
              <span>GST ({Number(gstPercentage) || 0}%)</span>

              <strong>₹ {gst.toLocaleString("en-IN")}</strong>
            </div>

            <div className="grand-total">
              <span>Total Amount</span>

              <h2>₹ {total.toLocaleString("en-IN")}</h2>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => setCurrentPage("dashboard")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-quotation-button"
            disabled={loading}
          >
            {loading ? "Creating Quotation..." : "Create Quotation"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateQuotation;
