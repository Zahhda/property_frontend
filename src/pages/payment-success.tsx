import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";

type StatusResponse = {
  ok?: boolean;
  success?: boolean;
  transaction?: {
    status?: string;
    receiptUrl?: string;
    amount?: number | string;
    paymentMethod?: string;
  };
  message?: string;
};

const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const transactionId = params.get("transactionId") || "";
  const [loading, setLoading] = useState<boolean>(Boolean(transactionId));
  const [status, setStatus] = useState<string | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const API_BASE = useMemo(() => {
    const devBase = "http://localhost:3001";
    const envBase = import.meta.env.VITE_API_URL || window.location.origin;
    const base = import.meta.env.DEV ? devBase : envBase;
    return base.replace(/\/$/, "");
  }, []);

  useEffect(() => {
    if (!transactionId) {
      setMessage("Transaction ID missing. Returning to payments.");
      setTimeout(() => navigate("/payrent"), 1500);
      return;
    }

    const fetchStatus = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/payments/status/${transactionId}`);
        const data: StatusResponse = await res.json();
        if (res.ok && (data.ok || data.success)) {
          setStatus(data.transaction?.status || "success");
          if (data.transaction?.receiptUrl) setReceiptUrl(data.transaction.receiptUrl);
        } else {
          setStatus("success");
          setMessage(data.message || "Payment succeeded.");
        }
      } catch (err) {
        setStatus("success");
        setMessage("Payment succeeded. Unable to fetch latest status.");
        console.error("status check error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [API_BASE, navigate, transactionId]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-24 pb-12 text-center">
        <h1 className="text-3xl font-semibold text-green-600 mb-2">Payment Successful</h1>
        <p className="text-gray-700 mb-6">
          Thank you! Your payment has been initiated successfully.
        </p>

        {loading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-600">Confirming payment status...</p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm">
              <span className="font-medium">Transaction ID:</span> {transactionId}
            </p>
            <p className="text-sm capitalize">
              <span className="font-medium">Status:</span> {status || "success"}
            </p>
            {message && <p className="text-xs text-gray-600">{message}</p>}
            {receiptUrl && (
              <Link
                to={receiptUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline text-sm"
              >
                View Receipt
              </Link>
            )}
          </div>
        )}

        <div className="mt-10 flex justify-center gap-3">
          <Button onClick={() => navigate("/payrent")}>Make Another Payment</Button>
          <Button variant="outline" onClick={() => navigate("/dashboard/TransactionHistory")}>
            View History
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;

