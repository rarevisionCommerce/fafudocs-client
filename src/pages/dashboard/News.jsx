import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useAuth from "../../hooks/useAuth";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import {
  IconBook2,
  IconLogin,
  IconShieldCheck,
  IconMail,
  IconKey,
  IconChecklist,
  IconArrowRight,
  IconSparkles,
  IconCopy,
  IconCheck,
  IconUsers,
} from "@tabler/icons-react";
import { PageHeader } from "../../components/dashboard/DashboardUI";

function News() {
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const [copiedRef, setCopiedRef] = useState(false);

  const { data: userAccountData } = useQuery(
    [`buyer-profile-${auth?.userId}`],
    () => axiosPrivate.get(`/users/account/${auth?.userId}`),
    { enabled: !!auth?.userId }
  );

  const referralCode = userAccountData?.data?.referralCode;
  const referralQuota = userAccountData?.data?.referralQuota ?? 3;
  const referralsUsed = userAccountData?.data?.referralsUsed ?? 0;
  const remainingReferrals = Math.max(0, referralQuota - referralsUsed);
  const referralLink = referralCode
    ? `${window.location.origin}/register?ref=${referralCode}`
    : "";

  const copyReferral = () => {
    if (!referralLink) return;
    navigator.clipboard.writeText(referralLink);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };
  const options = [
    {
      badge: "Recommended",
      highlight: true,
      icon: <IconShieldCheck size={20} />,
      title: "Option 1: Login Using 2FA",
      steps: [
        <>
          Click on <span className="text-white font-semibold">"Enter Code"</span> — Authenticator App option.
        </>,
        <>
          Open our built-in{" "}
          <Link
            to="/dash/2fa"
            className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 font-semibold"
          >
            2FA Code Generator
          </Link>{" "}
          (or{" "}
          <a
            href="https://fafudocs.com/2fa"
            target="_blank"
            rel="noreferrer"
            className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
          >
            fafudocs.com/2fa
          </a>
          ).
        </>,
        "Paste your 2FA secret key and copy the live 6-digit code.",
        "Enter the code to access the account.",
      ],
    },
    {
      badge: "Recovery",
      highlight: false,
      icon: <IconKey size={20} />,
      title: "Option 2: Login Using Backup Code",
      steps: [
        <>
          Click <span className="text-white font-semibold">"Help me access my account"</span> instead of "Send Code".
        </>,
        <>
          Select <span className="text-white font-semibold">"Backup Code"</span> and click{" "}
          <span className="text-white font-semibold">"Enter Code"</span>.
        </>,
        <>
          Enter the Backup Code from the fullz and click{" "}
          <span className="text-white font-semibold">"Continue"</span>.
        </>,
        "Answer the Security Questions from the fullz to complete login.",
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<IconBook2 size={22} />}
        title="Instructions: Matched Fullz Playbook"
        subtitle="Follow these steps carefully to access and secure your FAFUDOCS matched fullz."
        right={
          <Link
            to="/dash/accounts"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors"
          >
            Browse Accounts
            <IconArrowRight size={15} />
          </Link>
        }
      />

      {/* Referral Invite Card */}
      {referralCode && (
        <div className="vault-card rounded-2xl p-5 border border-emerald-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
              <IconUsers size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-base font-bold text-white">
                  Your Referral Code:{" "}
                  <span className="font-mono-code text-emerald-400">
                    {referralCode}
                  </span>
                </h3>
                <span className="text-xs font-mono-code px-2 py-0.5 rounded bg-white/[0.06] text-slate-300">
                  {remainingReferrals} / {referralQuota} invites left
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Registration is invite-only. Share your link below with trusted buyers.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={copyReferral}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-semibold text-white shrink-0 transition-colors"
          >
            {copiedRef ? (
              <>
                <IconCheck size={15} className="text-emerald-400" />
                Copied Invite Link
              </>
            ) : (
              <>
                <IconCopy size={15} />
                Copy Invite Link
              </>
            )}
          </button>
        </div>
      )}

      {/* Step 1 Banner */}
      <div className="vault-card-accent rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0">
            <IconLogin size={20} />
          </div>
          <div>
            <span className="text-[11px] font-mono-code uppercase tracking-widest text-emerald-400">
              Step 01 — Initial Access
            </span>
            <h2 className="font-display text-lg font-bold text-white">
              Login to FSAID
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              num: "01",
              text: (
                <>
                  Navigate to the <span className="text-white font-semibold">FSAID</span> website.
                </>
              ),
            },
            {
              num: "02",
              text: (
                <>
                  Enter the <span className="text-white font-semibold">"Username / Email"</span> on the login screen.
                </>
              ),
            },
            {
              num: "03",
              text: (
                <>
                  Enter <span className="text-white font-semibold">"FA Pass"</span> as the password.
                </>
              ),
            },
          ].map((item) => (
            <div
              key={item.num}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-black/30 border border-white/[0.06]"
            >
              <span className="font-mono-code text-xs font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-md">
                {item.num}
              </span>
              <p className="text-sm text-slate-300 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Verification Options Grid */}
      <div>
        <div className="flex items-center gap-2 mb-3 px-1">
          <span className="text-[11px] font-mono-code uppercase tracking-widest text-slate-400">
            Step 02 — Choose Verification Method
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {options.map((opt) => (
            <div
              key={opt.title}
              className={`rounded-2xl p-5 flex flex-col justify-between transition-all ${
                opt.highlight ? "vault-card-accent" : "vault-card"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      opt.highlight
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-white/[0.05] text-slate-300 border border-white/[0.08]"
                    }`}
                  >
                    {opt.icon}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      opt.highlight
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-white/[0.05] text-slate-400 border border-white/[0.08]"
                    }`}
                  >
                    {opt.highlight && <IconSparkles size={12} />}
                    {opt.badge}
                  </span>
                </div>

                <h3 className="font-display text-base font-bold text-white mb-3">
                  {opt.title}
                </h3>

                <ol className="space-y-2.5">
                  {opt.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <span className="w-5 h-5 rounded-full bg-white/[0.06] text-slate-400 font-mono-code text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Final Steps */}
      <div className="vault-card rounded-2xl p-6 border-l-4 border-l-amber-400">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center shrink-0">
            <IconChecklist size={20} />
          </div>
          <div>
            <span className="text-[11px] font-mono-code uppercase tracking-widest text-amber-400">
              Step 03 — Post-Login Checklist
            </span>
            <h3 className="font-display text-lg font-bold text-white mt-0.5 mb-2">
              Final Steps After Logging In
            </h3>
            <p className="text-sm text-slate-400 mb-3">
              Once logged in, remember to secure the account immediately:
            </p>
            <div className="flex flex-wrap gap-3">
              <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-slate-200">
                1. Change the email to your own
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-slate-200">
                2. Update the address and username
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default News;
