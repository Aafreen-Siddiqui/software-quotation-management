# QuoteFlow - Software Quotation Management System

QuoteFlow is a web-based quotation management application built with React and Supabase. The application enables authenticated users to create, manage, search, view, edit, delete, and download professional quotations as PDF files.

Each quotation can contain multiple products or services, with automatic calculation of item amounts, subtotal, GST, and the final total.

## Features

### Authentication

* User registration and login
* Authentication using Supabase Authentication
* User session management
* Logout functionality
* Password visibility toggle

### Dashboard

The dashboard provides an overview of the user's quotations.

It displays:

* Total number of quotations
* Total value of all quotations
* Recent quotations

Each quotation includes:

* Quotation Number
* Customer Name
* Company Name
* Quotation Date
* Total Amount

Users can:

* Create a new quotation
* Search quotations
* View quotation details
* Delete quotations
* Logout from the application

### Create Quotation

Users can create a quotation by entering customer details, quotation information, and one or more products or services.

#### Customer Details

* Customer Name
* Company Name
* Email Address
* Phone Number

#### Quotation Information

* Quotation Number
* Quotation Date
* Valid Until Date
* GST Percentage

#### Quotation Items

Each quotation can contain multiple products or services.

Each item includes:

* Product / Service Name
* Quantity
* Unit Price
* Discount
* Automatically Calculated Amount

Users can dynamically add or remove quotation items while creating a quotation.

### Input Validation

The following validations are implemented:

* Customer name is required.
* Email address must be in a valid format.
* Quotation date is required.
* At least one product or service is required.
* Quantity must be greater than 0.
* Unit price cannot be negative.

### Automatic Calculations

The application automatically calculates quotation values whenever the quantity, unit price, discount, or GST percentage changes.

```text
Item Amount = (Quantity × Unit Price) - Discount

Subtotal = Sum of all Item Amounts

GST Amount = (Subtotal × GST Percentage) / 100

Total Amount = Subtotal + GST Amount
```

### Search Quotations

Users can search quotations using:

* Quotation Number
* Customer Name
* Company Name

The quotation list updates based on the entered search value.

### View Quotation

Users can view the complete details of an existing quotation.

The quotation details page displays:

#### Customer Details

* Customer Name
* Company Name
* Email Address
* Phone Number

#### Quotation Information

* Quotation Number
* Quotation Date
* Valid Until Date
* GST Percentage

#### Quotation Items

All products or services associated with the quotation are displayed in a table containing:

* Product / Service Name
* Quantity
* Unit Price
* Discount
* Item Amount

The page also displays:

* Subtotal
* GST Amount
* Total Amount

### Edit Quotation

Users can edit an existing quotation.

The following details can be updated:

* Customer Name
* Company Name
* Email Address
* Phone Number
* Quotation Date
* Valid Until Date
* GST Percentage
* Product / Service Name
* Quantity
* Unit Price
* Discount

Users can also:

* Add new items
* Remove existing items

The quotation totals are automatically recalculated after changes are made. The updated quotation and its associated items are then saved to the Supabase database.

### Delete Quotation

Users can delete quotations from the dashboard.

Before deletion, the application asks for confirmation.

When a quotation is deleted:

1. All associated quotation items are deleted.
2. The quotation is deleted from the database.
3. The quotation is immediately removed from the dashboard.

### PDF Generation

Users can download a quotation as a PDF file.

The generated PDF contains:

* Quotation Number
* Quotation Date
* Valid Until Date
* Customer Details
* Product / Service Details
* Quantity
* Unit Price
* Discount
* Item Amount
* Subtotal
* GST Amount
* Total Amount

## Technology Stack

### Frontend

* React
* JavaScript
* CSS
* Vite

### Backend and Database

* Supabase
* Supabase Authentication
* PostgreSQL

### PDF Generation

* jsPDF
* jsPDF AutoTable

## Database Structure

The application uses two main tables.

### `quotations`

This table stores quotation information and customer details.

```text
id
user_id
quotation_number
customer_name
company_name
email
phone
quotation_date
valid_until
gst_percentage
subtotal
gst
total
created_at
```

### `quotation_items`

This table stores the individual products or services associated with each quotation.

```text
id
quotation_id
product_name
quantity
unit_price
discount
amount
created_at
```

The `quotation_id` field connects each quotation item to its corresponding quotation.

This relationship allows one quotation to contain multiple products or services.

```text
One Quotation
      │
      ├── Item 1
      ├── Item 2
      ├── Item 3
      └── More Items
```

## Project Structure

```text
src/
│
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── CreateQuotation.jsx
│   ├── ViewQuotation.jsx
│   └── EditQuotation.jsx
│
├── supabaseClient.js
├── App.jsx
├── main.jsx
└── index.css
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
```

### 2. Navigate to the Project Directory

```bash
cd <project-folder-name>
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory of the project.

Add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Do not commit your `.env.local` file to GitHub.

Make sure it is included in your `.gitignore` file:

```text
.env.local
```

### 5. Run the Application

Start the development server:

```bash
npm run dev
```

The application will start using the Vite development server.

## Build for Production

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Application Workflow

```text
User Authentication
        │
        ▼
    Dashboard
        │
        ├──────────────► Search Quotations
        │
        ├──────────────► Delete Quotation
        │
        ▼
Create Quotation
        │
        ▼
Add One or More Items
        │
        ▼
Automatic Calculation
        │
        ▼
Save to Supabase
        │
        ▼
View Quotation
        │
        ├──────────────► Edit Quotation
        │                    │
        │                    ▼
        │              Update Database
        │
        ├──────────────► Download PDF
        │
        └──────────────► Back to Dashboard
```

## Additional Features

* Search quotations
* Edit existing quotations
* Add items while editing
* Remove items while editing
* Automatic recalculation of totals
* Download quotation as PDF
* Delete confirmation
* Password visibility toggle
* User-specific quotation management through authentication

## Author

**Afreen Siddiqui**
