import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "./api.service";
import { toast } from "react-toastify";

interface TopUpFormFields {
    userDisplayId: string;
    amount: number;
}

const topUpAgencyToUser = async (values: TopUpFormFields) => {
    const response = await api.post("/topup/reseller/user", {
        userDisplayId: values.userDisplayId,
        amount: values.amount,
    });

    return response.data;
};

export const useTopUpMutation = (agencyUid?: string, refetch?: () => void, reset?: () => void) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: topUpAgencyToUser,
        onSuccess: (res) => {
            toast.success("Top-Up successful!");

            if (res?.data?.newBalance !== undefined && agencyUid) {
                queryClient.setQueryData(
                    ["agencyBalance", agencyUid],
                    res.data.newBalance
                );
            }

            if (refetch) refetch();
            if (reset) reset();
        },
        onError: (err: unknown) => {
            const axiosError = err as { response?: { data?: { message?: string } } };
            const errorMessage = axiosError.response?.data?.message || "Failed to top up";

            if (errorMessage === "INSUFFICIENT_FUNDS") {
                toast.error("Apnar account-e porjopto balance nei!");
            } else if (errorMessage === "USER_NOT_FOUND") {
                toast.error("Oi display ID-r kono user paoa jayni.");
            } else {
                toast.error(errorMessage);
            }
        },
    });
};