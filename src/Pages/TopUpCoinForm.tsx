import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { Coins, UserCheck, ShieldCheck, ArrowRightCircle } from "lucide-react";
import { useAuth } from "../provider/useAuth";
import { getBalance } from "../services/check.balance.service";
import { useTopUpMutation } from "../services/topuo.service";

type TopUpFormFields = {
  userDisplayId: string;
  confirmDisplayId: string;
  amount: number;
  confirmAmount: number;
};

export default function TopUpUserForm() {
  const { user: agency } = useAuth();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
    reset,
  } = useForm<TopUpFormFields>();

  const {
    data: agencyBalance,
    isLoading: balanceLoading,
    refetch,
  } = useQuery({
    queryKey: ["agencyBalance", agency?.uid],
    queryFn: getBalance,
    enabled: !!agency?.uid,
  });
  const { mutate, isPending } = useTopUpMutation(agency?.uid, refetch, reset);

  const onSubmit = useCallback(
    (data: TopUpFormFields) => {
      mutate(data);
    },
    [mutate],
  );

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <Toaster position="top-center" />
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-premium p-8 border border-slate-50"
      >
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-slate-900 rounded-2xl text-white mb-3">
            <Coins size={30} />
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            Top-Up User
          </h1>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
            Instant Coin Transfer
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem] text-center mb-8">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
            Available Balance
          </p>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter">
            {balanceLoading ? "..." : agencyBalance?.balance?.toLocaleString()}
            <span className="text-sm font-bold text-slate-300 ml-2 italic tracking-normal">
              Coins
            </span>
          </h2>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          <div className="space-y-1">
            <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase ml-1">
              <UserCheck size={12} /> Target ID
            </label>
            <input
              {...register("userDisplayId", { required: true })}
              className="w-full p-4 rounded-xl bg-slate-50 border border-slate-100 focus:border-slate-900 outline-none font-bold text-sm"
              placeholder="Ex: 123456"
            />
            {errors.userDisplayId && (
              <p className="text-[10px] font-bold text-red-500 ml-1">
                {errors.userDisplayId.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase ml-1">
              <ShieldCheck size={12} /> Confirm ID
            </label>
            <input
              {...register("confirmDisplayId", {
                validate: (v) => v === getValues("userDisplayId") || "Mismatch",
              })}
              className="w-full p-4 rounded-xl bg-slate-50 border border-slate-100 focus:border-slate-900 outline-none font-bold text-sm"
              placeholder="Confirm ID"
            />
            {errors.confirmDisplayId && (
              <p className="text-[10px] font-bold text-red-500 ml-1">
                {errors.confirmDisplayId.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Amount
            </label>
            <input
              type="number"
              {...register("amount", {
                required: true,
                min: 1,
                valueAsNumber: true,
              })}
              className="w-full p-4 rounded-xl bg-slate-50 border border-slate-100 focus:border-slate-900 outline-none font-black text-sm"
            />
            {errors.amount && (
              <p className="text-[10px] font-bold text-red-500 ml-1">
                {errors.amount.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Confirm Amount
            </label>
            <input
              type="number"
              {...register("confirmAmount", {
                validate: (v) => v === getValues("amount") || "Mismatch",
                valueAsNumber: true,
              })}
              className="w-full p-4 rounded-xl bg-slate-50 border border-slate-100 focus:border-slate-900 outline-none font-black text-sm"
            />
            {errors.confirmAmount && (
              <p className="text-[10px] font-bold text-red-500 ml-1">
                {errors.confirmAmount.message}
              </p>
            )}
          </div>

          <button
            disabled={isPending}
            className="md:col-span-2 cursor-pointer mt-2 w-full p-4 bg-slate-900 text-white rounded-xl font-black uppercase tracking-widest text-xs shadow-xl hover:-translate-y-1 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {isPending ? (
              "Syncing Ledger..."
            ) : (
              <>
                Confirm Transfer <ArrowRightCircle size={18} />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
