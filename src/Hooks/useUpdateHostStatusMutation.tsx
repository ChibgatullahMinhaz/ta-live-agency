import { useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import api from "../services/api.service";

interface IUpdateHostStatusPayload {
  docId: string;
  status: "approved" | "rejected";
}

export const useUpdateHostStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ docId, status }: IUpdateHostStatusPayload) => {
      const response = await api.patch(`/host/update-status/${docId}`, {
        status,
      });
      return response.data;
    },
    onMutate: () => {
      toast.info("Updating host application status...", { autoClose: 1000 });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["hostDetails"] });
      queryClient.invalidateQueries({ queryKey: ["hosts"] });

      Swal.fire({
        icon: variables.status === "approved" ? "success" : "error",
        title:
          variables.status === "approved"
            ? "APPLICATION APPROVED"
            : "APPLICATION REJECTED",
        text:
          variables.status === "approved"
            ? "User has been successfully granted host privileges."
            : "The application has been marked as rejected.",
        confirmButtonColor:
          variables.status === "approved" ? "#10b981" : "#e11d48",
        customClass: { popup: "rounded-[2rem]" },
      });
    },
    onError: (err: unknown) => {
      console.error("Host Status Update Error:", err);
      const apiError = err as { response?: { data?: { message?: string } } };
      Swal.fire({
        icon: "error",
        title: "ACTION FAILED",
        text:
          apiError.response?.data?.message ||
          "Something went wrong while updating status.",
        confirmButtonColor: "#f43f5e",
      });
    },
  });
};
