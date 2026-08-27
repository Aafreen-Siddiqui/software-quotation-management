import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import ViewQuotation from "./pages/ViewQuotation";
import EditQuotation from "./pages/EditQuotation";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateQuotation from "./pages/CreateQuotation";

function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [
    selectedQuotationId,
    setSelectedQuotationId,
  ] = useState(null);

  // Check if user is already logged in
  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUser(user);
      }
    };

    getUser();
  }, []);

  // Show login page if user is not logged in
  if (!user) {
    return <Login setUser={setUser} />;
  }

  // Show Create Quotation page
  if (currentPage === "create") {
    return (
      <CreateQuotation
        user={user}
        setCurrentPage={setCurrentPage}
      />
    );
  }
  if (currentPage === "view") {
  return (
    <ViewQuotation
      quotationId={selectedQuotationId}
      setCurrentPage={setCurrentPage}
      setSelectedQuotationId={setSelectedQuotationId}
    />
  );
}
if (currentPage === "edit") {
  return (
    <EditQuotation
      quotationId={selectedQuotationId}
      setCurrentPage={setCurrentPage}
      setSelectedQuotationId={setSelectedQuotationId}
    />
  );
}

  // Default: Show Dashboard
  return (
    <Dashboard
      user={user}
      setUser={setUser}
      setCurrentPage={setCurrentPage}
      setSelectedQuotationId={
    setSelectedQuotationId
  }
    />
  );
}

export default App;