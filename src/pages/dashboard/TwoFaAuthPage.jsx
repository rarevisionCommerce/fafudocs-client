import React, { useState, useEffect } from "react";
import { TOTP } from "totp-generator";
import { FaKey, FaCopy, FaCheck, FaTimes } from "react-icons/fa";
import { IconShieldLock } from "@tabler/icons-react";
import { PageHeader } from "../../components/dashboard/DashboardUI";

function TwoFaAuthPage() {
  const [secret, setSecret] = useState("");
  const [token, setToken] = useState("");
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let interval;

    const updateToken = async () => {
      if (secret) {
        try {
          const cleanSecret = secret.replace(/\s+/g, "").toUpperCase();
          const { otp } = await TOTP.generate(cleanSecret);
          setToken(otp);
          const epoch = Math.floor(Date.now() / 1000);
          const timeUsed = epoch % 30;
          setTimeRemaining(30 - timeUsed);
        } catch (error) {
          setToken("Invalid Secret");
          setTimeRemaining(0);
        }
      } else {
        setToken("");
        setTimeRemaining(30);
      }
    };

    updateToken();

    interval = setInterval(() => {
      updateToken();
    }, 1000);

    return () => clearInterval(interval);
  }, [secret]);

  const handleCopy = () => {
    if (token && token !== "Invalid Secret") {
      navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const calculateProgress = () => {
    return ((30 - timeRemaining) / 30) * 100;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        icon={<IconShieldLock size={22} />}
        title="2FA Authenticator"
        subtitle="Hardware-style TOTP generator for your secret keys."
      />

      <div className="vault-card rounded-2xl p-6 md:p-8 space-y-6">
        <div>
          <label
            htmlFor="totp-secret"
            className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider font-display"
          >
            Secret Key
          </label>
          <div className="relative">
            <input
              id="totp-secret"
              type="text"
              value={secret}
              onChange={(e) =>
                setSecret(e.target.value.replace(/\s+/g, "").toUpperCase())
              }
              placeholder="Enter 2FA Secret Key (e.g., JBSWY3DPEHPK3PXP)"
              className="vault-input pr-10 font-mono-code tracking-wider py-3"
            />
            {secret && (
              <button
                type="button"
                onClick={() => setSecret("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-rose-400 transition-colors rounded-lg"
                title="Clear secret"
              >
                <FaTimes size={14} />
              </button>
            )}
          </div>
        </div>

        {secret ? (
          <div className="vault-card-accent rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-white/[0.06]">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-1000 ease-linear"
                style={{ width: `${calculateProgress()}%` }}
              />
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1 text-center md:text-left">
                <p className="text-xs uppercase tracking-widest text-slate-400 mb-2 font-mono-code">
                  Verification Code
                </p>
                <h3 className="text-4xl md:text-5xl font-mono-code font-bold tracking-[0.22em]">
                  {token ? (
                    token === "Invalid Secret" ? (
                      <span className="text-rose-400 text-2xl tracking-normal">
                        {token}
                      </span>
                    ) : (
                      <span className="text-emerald-300">
                        {token.slice(0, 3)} {token.slice(3)}
                      </span>
                    )
                  ) : (
                    <span className="text-slate-600">--- ---</span>
                  )}
                </h3>
              </div>

              {token && token !== "Invalid Secret" && (
                <div className="flex flex-col items-center gap-4 border-t md:border-t-0 md:border-l border-white/[0.08] pt-5 md:pt-0 md:pl-8 w-full md:w-auto">
                  <div className="relative inline-flex items-center justify-center">
                    <svg className="w-16 h-16 transform -rotate-90">
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="4"
                        fill="transparent"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray="175"
                        strokeDashoffset={
                          175 - (175 * calculateProgress()) / 100
                        }
                        className={`transition-all duration-1000 ease-linear ${
                          timeRemaining <= 5
                            ? "text-rose-500"
                            : timeRemaining <= 10
                            ? "text-amber-400"
                            : "text-emerald-400"
                        }`}
                      />
                    </svg>
                    <span
                      className={`absolute text-base font-bold font-mono-code ${
                        timeRemaining <= 5
                          ? "text-rose-400"
                          : timeRemaining <= 10
                          ? "text-amber-400"
                          : "text-emerald-300"
                      }`}
                    >
                      {timeRemaining}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors text-xs font-bold w-full justify-center"
                  >
                    {copied ? (
                      <>
                        <FaCheck /> Copied
                      </>
                    ) : (
                      <>
                        <FaCopy /> Copy Code
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl p-10 text-center border border-dashed border-white/[0.12] bg-white/[0.02]">
            <FaKey className="mx-auto text-slate-600 mb-3" size={32} />
            <p className="text-slate-400 text-sm">
              Enter a valid 2FA Secret Key to generate your live verification
              code.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default TwoFaAuthPage;
