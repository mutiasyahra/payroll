"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "./login.css";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  LogIn,
  Loader2,
  CircleDollarSign,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function fillDemoCredentials() {
    setEmail("admin@payroll.com");
    setPassword("admin123");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push("/");
        router.refresh();
      } else {
        setError(data.error || "Login gagal. Silakan coba lagi.");
      }
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi Anda.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="login-root">
      {/* Decorative background blobs */}
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      {/* Floating grain texture overlay */}
      <div className="grain-overlay" />

      <div className={`login-wrapper ${mounted ? "mounted" : ""}`}>
        {/* Left decorative panel */}
        <div className="login-side-panel">
          <div className="side-panel-inner">
            <div className="side-logo-mark">
              <CircleDollarSign size={36} strokeWidth={1.8} />
            </div>
            <h1 className="side-title">Payroll Dashboard</h1>
            <p className="side-subtitle">
              Sistem pengelolaan data penggajian karyawan.
            </p>

            <div className="side-features">
              <div className="feature-item">
                <span className="feature-dot" />
                <span>Manajemen Data Karyawan</span>
              </div>
              <div className="feature-item">
                <span className="feature-dot" />
                <span>Laporan Payroll Bulanan</span>
              </div>
              <div className="feature-item">
                <span className="feature-dot" />
                <span>Analitik Penggajian Real-time</span>
              </div>
              <div className="feature-item">
                <span className="feature-dot" />
                <span>Ekspor Data Excel & PDF</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="login-form-panel">
          <div className="form-inner">
            <div className="form-header">
              <div className="form-logo">
                <CircleDollarSign size={36} strokeWidth={1.8} />
              </div>
              <h2 className="form-title">Selamat Datang</h2>
              <p className="form-subtitle">
                Masuk ke sistem Payroll Dashboard Anda
              </p>
            </div>

            <form onSubmit={handleSubmit} className="login-form" noValidate>
              {/* Email field */}
              <div className="field-group">
                <label htmlFor="login-email" className="field-label">
                  Alamat Email
                </label>
                <div className="field-input-wrapper">
                  <span className="field-icon">
                    <Mail size={16} />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    placeholder="admin@payroll.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                    autoComplete="email"
                    className="field-input"
                  />
                </div>
              </div>

              {/* Password field */}
              <div className="field-group">
                <label htmlFor="login-password" className="field-label">
                  Password
                </label>
                <div className="field-input-wrapper">
                  <span className="field-icon">
                    <Lock size={16} />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    autoComplete="current-password"
                    className="field-input field-input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="password-toggle"
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Error message */}
              {error && (
                <div className="error-banner" role="alert">
                  <span className="error-icon">⚠</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Submit button */}
              <button
                id="login-submit-btn"
                type="submit"
                disabled={isLoading || !email || !password}
                className="login-btn"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="spin-icon" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <>
                    <LogIn size={18} />
                    <span>Masuk ke Dashboard</span>
                  </>
                )}
              </button>

              {/* Demo credentials helper for portfolio visitors */}
              <div className="demo-box">
                <div className="demo-box-text">
                  <span>DEMO ACCOUNT</span>
                  <span>
                    Email: <strong>admin@payroll.com</strong> · Pass:{" "}
                    <strong>admin123</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  disabled={isLoading}
                  className="demo-fill-btn"
                >
                  Isi Otomatis
                </button>
              </div>
            </form>

            <div className="form-footer">
              <p className="footer-hint">
                © 2026 Payroll Dashboard &ndash; Hak Cipta Dilindungi
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
