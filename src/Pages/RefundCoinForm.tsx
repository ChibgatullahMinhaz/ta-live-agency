import { useForm, useWatch } from "react-hook-form";
import { motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import {
  Hash,
  DollarSign,
  ArrowLeftRight,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import db from "../Firebase/Firebase.config";

interface RefundFormFields {
  id: string;
  confirmId: string;
  amount: number;
  confirmAmount: number;
}

export default function RefundCoinForm() {
  const queryClient = useQueryClient();

  // Form setup
  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
    reset,
  } = useForm<RefundFormFields>({
    mode: "onChange",
  });

  const targetId = useWatch({ control, name: "id" });

  // Fetch target user balance dynamically when ID is entered
  const { data: targetUserBalance, isPending: balanceLoading } = useQuery({
    queryKey: ["userBalance", targetId],
    queryFn: async () => {
      if (!targetId) return null;
      const ref = doc(db, "users", targetId);
      const snap = await getDoc(ref);
      return snap.exists() ? snap.data().balance : null;
    },
    enabled: !!targetId && targetId.length > 5, // Only fetch if ID looks valid
  });

  // Refund Mutation
  const refundMutation = useMutation({
    mutationFn: async (values: RefundFormFields) => {
      const userRef = doc(db, "users", values.id);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) throw new Error("User ID not found in database");

      const currentBalance = userSnap.data().balance || 0;

      if (values.amount > currentBalance)
        throw new Error(
          `Insufficient balance. User has only ${currentBalance} coins.`,
        );

      // Using increment with negative value for atomic update (Safer)
      await updateDoc(userRef, {
        balance: increment(-values.amount),
      });

      return { id: values.id, amount: values.amount };
    },
    onSuccess: (data) => {
      toast.success(`${data.amount} Coins refunded from ${data.id}`);
      queryClient.invalidateQueries({ queryKey: ["userBalance"] });
      queryClient.invalidateQueries({ queryKey: ["hosts"] }); // ইনভ্যালিডেশান আপনার প্রোজেক্ট অনুযায়ী
      reset();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Refund operation failed");
    },
  });

  const onSubmit = (data: RefundFormFields) => {
    refundMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4 font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.08)] border border-slate-100 overflow-hidden"
      >
        {/* Header Section */}
        <div className="bg-slate-900 p-8 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ArrowLeftRight size={100} />
          </div>
          <div className="relative z-10">
            <h1 className="text-2xl font-black uppercase tracking-[0.2em] mb-1">
              Refund System
            </h1>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              Deduct coins from user account
            </p>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Balance Display Card */}
          <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 text-left">
                Live User Balance
              </p>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter">
                {balanceLoading
                  ? "..."
                  : targetUserBalance !== null
                    ? targetUserBalance.toLocaleString()
                    : "0"}
                <span className="text-[10px] font-bold text-slate-400 ml-2 uppercase">
                  Coins
                </span>
              </h3>
            </div>
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 text-slate-900">
              <DollarSign size={20} />
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* ID Section */}
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Hash size={12} /> User ID Number
                </label>
                <input
                  type="text"
                  placeholder="Enter User ID"
                  {...register("id", { required: "ID is required" })}
                  className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-sm font-bold focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                />
                {errors.id && (
                  <p className="text-rose-500 text-[9px] font-black uppercase tracking-tighter ml-2">
                    {errors.id.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <ShieldCheck size={12} /> Confirm User ID
                </label>
                <input
                  type="text"
                  placeholder="Re-type User ID"
                  {...register("confirmId", {
                    required: "Confirmation required",
                    validate: (v) =>
                      v === getValues("id") || "ID numbers do not match",
                  })}
                  className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-sm font-bold focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                />
                {errors.confirmId && (
                  <p className="text-rose-500 text-[9px] font-black uppercase tracking-tighter ml-2">
                    {errors.confirmId.message}
                  </p>
                )}
              </div>
            </div>

            {/* Amount Section */}
            <div className="grid grid-cols-1 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <AlertCircle size={12} /> Deduction Amount
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  {...register("amount", {
                    required: "Amount required",
                    valueAsNumber: true,
                    min: { value: 1, message: "Min 1 coin required" },
                  })}
                  className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-sm font-black focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                />
                {errors.amount && (
                  <p className="text-rose-500 text-[9px] font-black uppercase tracking-tighter ml-2">
                    {errors.amount.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <AlertCircle size={12} /> Confirm Amount
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  {...register("confirmAmount", {
                    required: "Confirmation required",
                    valueAsNumber: true,
                    validate: (v) =>
                      v === getValues("amount") || "Amounts do not match",
                  })}
                  className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-sm font-black focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                />
                {errors.confirmAmount && (
                  <p className="text-rose-500 text-[9px] font-black uppercase tracking-tighter ml-2">
                    {errors.confirmAmount.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={refundMutation.isPending}
              className="w-full mt-4 bg-slate-900 text-white p-5 rounded-[1.8rem] font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-slate-200 hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {refundMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing Transaction...
                </>
              ) : (
                "Execute Refund"
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
