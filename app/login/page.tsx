"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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

      <style jsx>{`
        .login-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(
            135deg,
            #f0ebe0 0%,
            #e8e1d3 50%,
            #ede6d8 100%
          );
          position: relative;
          overflow: hidden;
          padding: 1.5rem;
        }

        /* Decorative blobs */
        .blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.35;
          pointer-events: none;
        }
        .blob-1 {
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, #6b9e82 0%, #3e6b56 100%);
          top: -150px;
          left: -150px;
        }
        .blob-2 {
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, #d4876a 0%, #c86d51 100%);
          bottom: -120px;
          right: -100px;
        }
        .blob-3 {
          width: 300px;
          height: 300px;
          background: radial-gradient(circle, #d4a85a 0%, #c9933b 100%);
          top: 50%;
          left: 60%;
          transform: translate(-50%, -50%);
        }

        /* Grain texture */
        .grain-overlay {
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 0;
        }

        /* Main wrapper */
        .login-wrapper {
          display: flex;
          width: 100%;
          max-width: 960px;
          min-height: 580px;
          background: rgba(253, 251, 247, 0.75);
          backdrop-filter: blur(24px) saturate(160%);
          border-radius: 28px;
          border: 1px solid rgba(226, 218, 203, 0.8);
          box-shadow:
            0 32px 80px rgba(80, 66, 50, 0.18),
            0 8px 24px rgba(80, 66, 50, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          overflow: hidden;
          position: relative;
          z-index: 1;
          opacity: 0;
          transform: translateY(20px);
          transition:
            opacity 0.5s ease,
            transform 0.5s ease;
        }
        .login-wrapper.mounted {
          opacity: 1;
          transform: translateY(0);
        }

        /* Left side panel */
        .login-side-panel {
          width: 42%;
          background: linear-gradient(
            160deg,
            #3e6b56 0%,
            #2a4a3b 60%,
            #1d3329 100%
          );
          padding: 3rem 2.5rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }
        .login-side-panel::before {
          content: "";
          position: absolute;
          top: -60px;
          right: -60px;
          width: 220px;
          height: 220px;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 50%;
        }
        .login-side-panel::after {
          content: "";
          position: absolute;
          bottom: -80px;
          left: -40px;
          width: 280px;
          height: 280px;
          background: rgba(255, 255, 255, 0.04);
          border-radius: 50%;
        }
        .side-panel-inner {
          position: relative;
          z-index: 1;
        }
        .side-logo-mark {
          width: 64px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          color: #fff;
          margin-bottom: 1.75rem;
        }
        .side-title {
          font-size: 1.6rem;
          font-weight: 700;
          color: #ffffff;
          line-height: 1.2;
          margin-bottom: 0.75rem;
          letter-spacing: -0.02em;
        }
        .side-subtitle {
          font-size: 0.875rem;
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.6;
          margin-bottom: 2rem;
        }
        .side-features {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 2.5rem;
        }
        .feature-item {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.8);
        }
        .feature-dot {
          width: 6px;
          height: 6px;
          background: #7ec8a0;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .side-footer-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 9999px;
          padding: 0.4rem 0.875rem;
          font-size: 0.75rem;
          color: rgba(255, 255, 255, 0.85);
        }
        .badge-dot {
          width: 7px;
          height: 7px;
          background: #4ade80;
          border-radius: 50%;
          animation: pulse-green 2s ease-in-out infinite;
        }

        @keyframes pulse-green {
          0%,
          100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(0.85);
          }
        }

        /* Right form panel */
        .login-form-panel {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3rem 2.5rem;
        }
        .form-inner {
          width: 100%;
          max-width: 380px;
        }
        .form-header {
          margin-bottom: 2rem;
        }
        .form-logo {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          color: #3e6b56;
          margin-bottom: 1.25rem;
        }
        .form-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #2c2825;
          margin-bottom: 0.35rem;
          letter-spacing: -0.02em;
        }
        .form-subtitle {
          font-size: 0.875rem;
          color: #6e675f;
        }

        /* Form elements */
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.125rem;
        }
        .field-group {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .field-label {
          font-size: 0.8rem;
          font-weight: 600;
          color: #4a4540;
          letter-spacing: 0.01em;
        }
        .field-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        .field-icon {
          position: absolute;
          left: 0.875rem;
          color: #9a9089;
          display: flex;
          align-items: center;
          pointer-events: none;
        }
        .field-input {
          width: 100%;
          padding: 0.75rem 0.875rem 0.75rem 2.5rem;
          background: linear-gradient(145deg, #fdfbf7, #f5f0e8);
          border: 1.5px solid #e2dacb;
          border-radius: 12px;
          font-size: 0.875rem;
          color: #2c2825;
          outline: none;
          transition: all 0.2s ease;
          box-shadow:
            inset 2px 2px 5px rgba(140, 128, 110, 0.08),
            inset -2px -2px 5px rgba(255, 255, 255, 0.8);
          font-family: inherit;
        }
        .field-input::placeholder {
          color: #b8b0a4;
        }
        .field-input:focus {
          border-color: #3e6b56;
          background: #fdfbf7;
          box-shadow:
            0 0 0 3px rgba(62, 107, 86, 0.12),
            inset 2px 2px 5px rgba(140, 128, 110, 0.06);
        }
        .field-input:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .field-input-password {
          padding-right: 2.75rem;
        }
        .password-toggle {
          position: absolute;
          right: 0.875rem;
          background: none;
          border: none;
          color: #9a9089;
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 0.25rem;
          border-radius: 6px;
          transition:
            color 0.15s ease,
            background 0.15s ease;
        }
        .password-toggle:hover {
          color: #3e6b56;
          background: rgba(62, 107, 86, 0.08);
        }

        /* Error banner */
        .error-banner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: linear-gradient(135deg, #fff5f3, #fee8e4);
          border: 1.5px solid #f5c5bb;
          border-radius: 10px;
          padding: 0.625rem 0.875rem;
          font-size: 0.8rem;
          color: #b84a30;
          animation: shake 0.4s ease;
        }
        .error-icon {
          font-size: 0.9rem;
          flex-shrink: 0;
        }

        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          20% {
            transform: translateX(-5px);
          }
          40% {
            transform: translateX(5px);
          }
          60% {
            transform: translateX(-3px);
          }
          80% {
            transform: translateX(3px);
          }
        }

        /* Login button */
        .login-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          width: 100%;
          padding: 0.85rem 1.5rem;
          background: linear-gradient(135deg, #3e6b56 0%, #2a4a3b 100%);
          color: #ffffff;
          border: none;
          border-radius: 12px;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow:
            0 6px 18px rgba(42, 74, 59, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.15);
          font-family: inherit;
          letter-spacing: 0.01em;
          margin-top: 0.25rem;
        }
        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow:
            0 10px 24px rgba(42, 74, 59, 0.38),
            inset 0 1px 0 rgba(255, 255, 255, 0.2);
          background: linear-gradient(135deg, #46785f 0%, #2f5244 100%);
        }
        .login-btn:active:not(:disabled) {
          transform: translateY(0);
          box-shadow: 0 4px 12px rgba(42, 74, 59, 0.25);
        }
        .login-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
          transform: none;
        }
        .spin-icon {
          animation: spin 0.9s linear infinite;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        /* Form footer */
        .demo-box {
          margin-top: 0.25rem;
          padding: 0.65rem 0.85rem;
          border-radius: 10px;
          background: rgba(62, 107, 86, 0.08);
          border: 1px dashed rgba(62, 107, 86, 0.35);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          flex-wrap: wrap;
        }
        .demo-box-text {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          font-size: 0.73rem;
          color: #4a4540;
        }
        .demo-badge {
          display: inline-block;
          width: fit-content;
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          color: #2a4a3b;
          background: rgba(62, 107, 86, 0.16);
          padding: 0.1rem 0.45rem;
          border-radius: 9999px;
        }
        .demo-fill-btn {
          padding: 0.35rem 0.7rem;
          border-radius: 8px;
          border: 1px solid #3e6b56;
          background: #ffffff;
          color: #2a4a3b;
          font-size: 0.72rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
          font-family: inherit;
        }
        .demo-fill-btn:hover:not(:disabled) {
          background: #3e6b56;
          color: #ffffff;
        }
        .form-footer {
          margin-top: 1.75rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.4rem;
        }
        .footer-security {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.75rem;
          color: #6e675f;
        }
        .security-dot {
          width: 6px;
          height: 6px;
          background: #3e6b56;
          border-radius: 50%;
        }
        .footer-hint {
          font-size: 0.7rem;
          color: #a8a09a;
          text-align: center;
        }

        /* Responsive */
        @media (max-width: 680px) {
          .login-side-panel {
            display: none;
          }
          .login-wrapper {
            max-width: 440px;
          }
          .login-form-panel {
            padding: 2.5rem 1.75rem;
          }
        }
      `}</style>
    </div>
  );
}
