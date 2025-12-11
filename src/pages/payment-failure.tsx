import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";

type StatusResponse = {
  message?: string;
  transaction?: {
    status?: string;
    failureReason?: string;
  };
};

const PaymentFailure = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const transactionId = params.get("transactionId") || "";
  const [reason, setReason] = useState<string>("Payment failed. Please try again.");

  const API_BASE = useMemo(() => {
    const devBase = "http://localhost:3001";
    const envBase = import.meta.env.VITE_API_URL || window.location.origin;
    const base = import.meta.env.DEV ? devBase : envBase;
    return base.replace(/\/$/, "");
  }, []);

  useEffect(() => {
    const fetchStatus = async () => {
      if (!transactionId) return;
      try {
        const res = await fetch(`${API_BASE}/api/payments/status/${transactionId}`);
        const data: StatusResponse = await res.json();
        if (res.ok && data.transaction?.failureReason) {
          setReason(data.transaction.failureReason);
        } else if (data.message) {
          setReason(data.message);
        }
      } catch (err) {
        console.error("status check error", err);
      }
    };
    fetchStatus();
  }, [API_BASE, transactionId]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-24 pb-12 text-center">
        <h1 className="text-3xl font-semibold text-red-600 mb-2">Payment Failed</h1>
        <p className="text-gray-700 mb-4">{reason}</p>
        {transactionId && (
          <p className="text-xs text-gray-600 mb-6">
            Transaction ID: {transactionId}
          </p>
        )}

        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={() => navigate("/payrent")}>Try Again</Button>
          <Button variant="outline" onClick={() => navigate("/")}>Go Home</Button>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailure;

