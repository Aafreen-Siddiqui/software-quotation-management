
import { useState } from "react";
import { supabase } from "../supabaseClient";

function Login({ setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) throw error;

        if (!data.user.email_confirmed_at) {
          alert("Please verify your email before logging in.");

          await supabase.auth.signOut();
          return;
        }

        setUser(data.user);
        alert("Login successful!");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        alert(
          "Signup successful! Please check your email and verify your account before logging in."
        );

        setIsLogin(true);
      }

      setEmail("");
      setPassword("");
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleModeChange = () => {
    setIsLogin(!isLogin);
    setEmail("");
    setPassword("");
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">

        {/* Left branding section */}
        <div className="auth-brand">

          <div className="brand-logo">
            Q
          </div>

          <h1>QuoteFlow</h1>

          <p className="brand-subtitle">
            Create, manage, and track professional
            software quotations in one place.
          </p>

          <div className="brand-features">

            <div className="brand-feature">
              <div className="feature-icon">✓</div>

              <div>
                <h3>Create quotations</h3>
                <p>Generate accurate quotations quickly.</p>
              </div>
            </div>

            <div className="brand-feature">
              <div className="feature-icon">✓</div>

              <div>
                <h3>Manage everything</h3>
                <p>Keep customers and quotations organized.</p>
              </div>
            </div>

            <div className="brand-feature">
              <div className="feature-icon">✓</div>

              <div>
                <h3>Automatic calculations</h3>
                <p>GST, discounts and totals calculated for you.</p>
              </div>
            </div>

          </div>

          <div className="brand-footer">
            Software Quotation Management System
          </div>

        </div>

        {/* Right authentication section */}
        <div className="auth-content">

          <div className="auth-card">

            <div className="auth-header">

              <span className="auth-badge">
                QUOTATION MANAGEMENT
              </span>

              <h2>
                {isLogin
                  ? "Welcome back"
                  : "Create your account"}
              </h2>

              <p>
                {isLogin
                  ? "Enter your credentials to access your workspace."
                  : "Get started with your quotation management workspace."}
              </p>

            </div>

            <form
              onSubmit={handleSubmit}
              className="auth-form"
            >

              <div className="input-group">
                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="password">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                />
              </div>

              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                  ? "Sign In"
                  : "Create Account"}
              </button>

            </form>

            <div className="auth-divider">
              <span></span>
            </div>

            <div className="auth-switch">

              <p>
                {isLogin
                  ? "Don't have an account?"
                  : "Already have an account?"}
              </p>

              <button
                type="button"
                className="text-button"
                onClick={handleModeChange}
              >
                {isLogin
                  ? "Create an account"
                  : "Sign in instead"}
              </button>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

export default Login;