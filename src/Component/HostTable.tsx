import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  UserCircle,
  Clock,
  Edit3,
  CheckCircle2,
  LayoutGrid,
  Video,
  Mic,
  TableProperties,
  CheckCircle,
  XCircle,
  MoreVertical,
  Eye,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { getLazyImageProps } from "../util/lazyImage";
import api from "../services/api.service";
import Swal from "sweetalert2";
import { useUpdateHostStatusMutation } from "../Hooks/useUpdateHostStatusMutation";

type HostTimestamp = {
  _seconds?: number;
  toDate?: () => Date;
};

interface Host {
  userId: string;
  agencyCode: string;
  email: string;
  idNumber: string;
  selfieUrl: string;
  hostType: string;
  location: string;
  locationFlag: string;
  status: string;
  submittedAt?: HostTimestamp;
  updatedAt?: HostTimestamp;
  user?: {
    uid?: string;
    displayId?: string;
    displayName?: string;
    email?: string;
    photoUrl?: string;
    country?: string;
    countryFlagEmoji?: string;
    gender?: string;
    bio?: string;
    balance?: number;
    followerCount?: number;
    followingCount?: number;
    totalReceived?: number;
    totalSent?: number;
  } | null;
}

interface HostTableProps {
  hosts: Host[];
  title: string;
  type: "pending" | "rejected" | "approved";
  refetch?: () => void;
}

const HostTable: React.FC<HostTableProps> = ({
  hosts,
  title,
  type,
  refetch,
}) => {
  const navigate = useNavigate();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [openAction, setOpenAction] = useState<{ id: string; top: number; left: number } | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "card">(() =>
    window.matchMedia("(min-width: 1024px)").matches ? "table" : "card",
  );
  const statusMutation = useUpdateHostStatusMutation();

  const handleStatusUpdate = (
    status: "approved" | "rejected",
    hostid: string,
  ) => {
    if (hostid) {
      statusMutation.mutate({ docId: hostid, status });
    }
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateViewMode = (event: MediaQueryListEvent) =>
      setViewMode(event.matches ? "table" : "card");
    mediaQuery.addEventListener("change", updateViewMode);
    return () => mediaQuery.removeEventListener("change", updateViewMode);
  }, []);

  useEffect(() => {
    const closeActionMenu = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-host-actions]") && !target.closest("[data-host-action-menu]")) {
        setOpenAction(null);
      }
    };
    const closeActionMenuWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenAction(null);
    };
    const closeOnViewportChange = () => setOpenAction(null);

    document.addEventListener("mousedown", closeActionMenu);
    document.addEventListener("keydown", closeActionMenuWithEscape);
    window.addEventListener("resize", closeOnViewportChange);
    window.addEventListener("scroll", closeOnViewportChange, true);
    return () => {
      document.removeEventListener("mousedown", closeActionMenu);
      document.removeEventListener("keydown", closeActionMenuWithEscape);
      window.removeEventListener("resize", closeOnViewportChange);
      window.removeEventListener("scroll", closeOnViewportChange, true);
    };
  }, []);

  const handleTypeUpdate = async (
    e: React.MouseEvent,
    userId: string,
    currentType: string,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      setUpdatingId(userId);

      const { data } = await api.patch("/host/update-type", {
        userId,
        currentType,
      });

      if (data.success) {
        toast.success(`Updated to ${data.data.hostType}`);
        refetch?.();
      }
    } catch (error) {
      console.error(error);
      toast.error("Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleHostDelete = async (e: React.MouseEvent, targetId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (isDeleting) return;

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      allowOutsideClick: false,
      focusConfirm: false,
    });

    if (!result.isConfirmed) return;

    try {
      setIsDeleting(true);
      const response = await api.delete(`/host/${targetId}`);

      if (response.data.success) {
        await Swal.fire({
          title: "Deleted!",
          text: "The host has been deleted.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
        refetch?.();
      }
    } catch (err: unknown) {
      console.error("Error deleting host:", err);
      const apiError = err as {
        response?: { data?: { message?: string; error?: string } };
      };
      const errMsg =
        apiError.response?.data?.message ||
        apiError.response?.data?.error ||
        "Failed to delete host.";

      await Swal.fire({
        title: "Error!",
        text: errMsg,
        icon: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const isRejected = type === "rejected";
  const activeActionHost = openAction
    ? hosts.find((host) => host.userId === openAction.id)
    : undefined;
  const formatDate = (timestamp?: HostTimestamp) => {
    const date =
      timestamp?.toDate?.() ||
      (timestamp?._seconds ? new Date(timestamp._seconds * 1000) : null);

    return date
      ? date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "N/A";
  };

  return (
    <div className="w-full space-y-5 animate-in fade-in duration-500">
      {/* Header Info - Responsive Flex */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
        <div>
          <h2
            className={`text-2xl sm:text-3xl font-black tracking-tighter uppercase ${isRejected ? "text-red-600" : "text-slate-900"}`}
          >
            {title}
          </h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
            Management Overview
          </p>
        </div>
        <div className="flex items-center gap-2 sm:justify-end">
          <span className="rounded-xl border border-slate-100 bg-white px-3 py-1.5 shadow-sm text-[10px] font-black text-slate-600 uppercase tracking-widest">
            {hosts.length} Records
          </span>
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Show table view"
              title="Table view"
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${viewMode === "table" ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"}`}
            >
              <TableProperties size={18} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("card")}
              aria-label="Show card view"
              title="Card view"
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${viewMode === "card" ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"}`}
            >
              <LayoutGrid size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Table Wrapper */}
      {viewMode === "table" ? (
        <div className="rounded-[1.5rem] sm:rounded-[2.5rem] border border-slate-100 bg-white shadow-premium overflow-hidden">
          <div className="w-full overflow-x-auto scrollbar-thin">
            <table className="w-full table-fixed border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 whitespace-nowrap">
                  {[
                    "Identity",
                    "Details",
                    "Type / Location",
                    "Profile / Activity",
                    "Timeline",
                    "Action",
                  ].map((head) => (
                    <th
                      key={head}
                      className={`px-4 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400 ${head === "Action" ? "w-20 text-center" : ""}`}
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {hosts.map((host) => (
                  <tr
                    key={host.userId}
                    onClick={() => navigate(`/host/list/${host.userId}`)}
                    className="group cursor-pointer hover:bg-slate-50/50 transition-all duration-300 whitespace-nowrap" // 👈 whitespace-nowrap ব্যবহারে টেক্সট ভাঙবে না
                  >
                    {/* Identity Column */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative flex-shrink-0">
                          <img
                            {...getLazyImageProps(
                              host.user?.photoUrl || host.selfieUrl,
                              host.user?.displayName || host.email,
                            )}
                            className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover ring-4 ring-slate-50 shadow-md group-hover:scale-105 transition-transform"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100">
                            {host.status === "approved" ? (
                              <CheckCircle2
                                size={12}
                                className="text-green-500"
                              />
                            ) : (
                              <Clock size={12} className="text-amber-500" />
                            )}
                          </div>
                        </div>
                        <div className="max-w-52">
                          <p
                            className="truncate text-sm font-black text-slate-800 leading-none mb-1"
                            title={host.user?.displayName || host.email}
                          >
                            {host.user?.displayName || host.email.split("@")[0]}
                          </p>
                          <p
                            className="truncate text-[10px] font-bold text-slate-400"
                            title={host.user?.email || host.email}
                          >
                            {host.user?.email || host.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Details Column */}
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5---">
                          <UserCircle size={14} className="text-slate-300" />{" "}
                          ID: {host.user?.displayId || host.idNumber}
                        </p>
                        <p className="text-[10px] font-black text-indigo-500 uppercase">
                          Agency: {host.agencyCode}
                        </p>
                        <p
                          className="max-w-40 truncate text-[10px] font-bold text-slate-400"
                          title={host.user?.uid || host.userId}
                        >
                          UID: {host.user?.uid || host.userId}
                        </p>
                      </div>
                    </td>

                    {/* Type & Location */}
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">
                            {host.user?.countryFlagEmoji || host.locationFlag}
                          </span>
                          <span className="text-[11px] font-black text-slate-500 uppercase tracking-tight">
                            {host.user?.country || host.location}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) =>
                            handleTypeUpdate(e, host.userId, host.hostType)
                          }
                          disabled={updatingId === host.userId}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase transition-all ${
                            host.hostType === "Video"
                              ? "bg-purple-50 text-purple-600 ring-1 ring-purple-100"
                              : "bg-blue-50 text-blue-600 ring-1 ring-blue-100"
                          } hover:scale-105 active:scale-95 cursor-pointer`}
                        >
                          {host.hostType === "Video" ? (
                            <Video size={10} />
                          ) : (
                            <Mic size={10} />
                          )}
                          {updatingId === host.userId
                            ? "Updating..."
                            : host.hostType}
                          <Edit3 size={10} className="ml-1 opacity-40" />
                        </button>
                      </div>
                    </td>

                    {/* Profile & Activity */}
                    <td className="px-6 py-4">
                      <div className="max-w-56 space-y-1">
                        <p
                          className="truncate text-[10px] font-bold text-slate-500"
                          title={host.user?.bio}
                        >
                          {host.user?.bio || "No bio provided"}
                        </p>
                        <p className="text-[10px] font-black uppercase text-slate-700">
                          {host.user?.gender || "N/A"} · Balance:{" "}
                          {(host.user?.balance ?? 0).toLocaleString()}
                        </p>
                        <p className="text-[10px] font-bold text-slate-400">
                          Followers {host.user?.followerCount ?? 0} · Following{" "}
                          {host.user?.followingCount ?? 0}
                        </p>
                        <p className="text-[10px] font-bold text-slate-400">
                          Received{" "}
                          {(host.user?.totalReceived ?? 0).toLocaleString()} ·
                          Sent {(host.user?.totalSent ?? 0).toLocaleString()}
                        </p>
                      </div>
                    </td>

                    {/* Timeline */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-400 uppercase">
                          Submitted
                        </span>
                        <span className="text-xs font-bold text-slate-600">
                          {formatDate(host.submittedAt)}
                        </span>
                        <span className="mt-1 text-[10px] font-bold text-slate-400">
                          Updated: {formatDate(host.updatedAt)}
                        </span>
                      </div>
                    </td>

                    {/* Action */}
                    <td className="w-20 px-2 py-3">
                      <div className="relative flex justify-center" data-host-actions>
                        <button
                          type="button"
                          aria-label={`Open actions for ${host.user?.displayName || host.email}`}
                          aria-expanded={openAction?.id === host.userId}
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            const rect = event.currentTarget.getBoundingClientRect();
                            const menuWidth = 176;
                            const menuHeight = type === "pending" ? 190 : 104;
                            const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
                            const top = rect.bottom + menuHeight + 8 > window.innerHeight
                              ? Math.max(8, rect.top - menuHeight - 6)
                              : rect.bottom + 6;
                            setOpenAction((current) =>
                              current?.id === host.userId
                                ? null
                                : { id: host.userId, top, left },
                            );
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
                        >
                          <MoreVertical size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {hosts.map((host) => (
            <article
              key={host.userId}
              className="flex min-h-[410px] flex-col rounded-2xl border border-slate-100 bg-white p-4 shadow-premium"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  {...getLazyImageProps(
                    host.user?.photoUrl || host.selfieUrl,
                    host.user?.displayName || host.email,
                  )}
                  className="h-12 w-12 shrink-0 rounded-xl object-cover ring-2 ring-slate-100"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-sm font-black text-slate-800"
                    title={host.user?.displayName || host.email}
                  >
                    {host.user?.displayName || host.email.split("@")[0]}
                  </p>
                  <p
                    className="truncate text-[10px] font-bold text-slate-400"
                    title={host.user?.email || host.email}
                  >
                    {host.user?.email || host.email}
                  </p>
                  <p className="mt-1 text-[10px] font-black text-indigo-500">
                    ID: {host.user?.displayId || host.idNumber}
                  </p>
                </div>
                <span className="text-lg">
                  {host.user?.countryFlagEmoji || host.locationFlag}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-y border-slate-100 py-3 text-[10px]">
                <div>
                  <p className="font-bold uppercase text-slate-400">Location</p>
                  <p className="mt-1 truncate font-black text-slate-700">
                    {host.user?.country || host.location}
                  </p>
                </div>
                <div>
                  <p className="font-bold uppercase text-slate-400">
                    Gender / Type
                  </p>
                  <p className="mt-1 font-black text-slate-700">
                    {host.user?.gender || "N/A"} / {host.hostType}
                  </p>
                </div>
                <div>
                  <p className="font-bold uppercase text-slate-400">Balance</p>
                  <p className="mt-1 font-black text-slate-700">
                    {(host.user?.balance ?? 0).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="font-bold uppercase text-slate-400">
                    Followers
                  </p>
                  <p className="mt-1 font-black text-slate-700">
                    {host.user?.followerCount ?? 0} /{" "}
                    {host.user?.followingCount ?? 0}
                  </p>
                </div>
                <div>
                  <p className="font-bold uppercase text-slate-400">
                    Received / Sent
                  </p>
                  <p className="mt-1 font-black text-slate-700">
                    {(host.user?.totalReceived ?? 0).toLocaleString()} /{" "}
                    {(host.user?.totalSent ?? 0).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="font-bold uppercase text-slate-400">
                    Submitted
                  </p>
                  <p className="mt-1 font-black text-slate-700">
                    {formatDate(host.submittedAt)}
                  </p>
                </div>
              </div>

              <p
                className="mt-3 truncate text-[10px] font-medium text-slate-500"
                title={host.user?.bio}
              >
                {host.user?.bio || "No bio provided"}
              </p>
              <p
                className="mt-1 truncate text-[9px] font-bold text-slate-400"
                title={host.user?.uid || host.userId}
              >
                UID: {host.user?.uid || host.userId}
              </p>

              <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                {type === "pending" && (
                  <>
                    <button
                      disabled={statusMutation.isPending}
                      onClick={() =>
                        handleStatusUpdate("rejected", host.userId)
                      }
                      className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-rose-100 text-[10px] font-black text-rose-500 transition-colors hover:bg-rose-50 disabled:opacity-50"
                    >
                      <XCircle size={14} />{" "}
                      {statusMutation.isPending
                        ? "Syncing..."
                        : "Decline"}
                    </button>
                    <button
                      disabled={statusMutation.isPending}
                      onClick={() =>
                        handleStatusUpdate("approved", host.userId)
                      }
                      className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-900 text-[10px] font-black text-white transition-colors hover:bg-slate-700 disabled:opacity-50"
                    >
                      <CheckCircle size={14} />{" "}
                      {statusMutation.isPending
                        ? "Syncing..."
                        : "Approve"}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => navigate(`/host/list/${host.userId}`)}
                  className="h-9 rounded-lg bg-slate-900 px-3 text-[10px] font-black text-white transition-colors hover:bg-slate-700"
                >
                  Profile
                </button>
                <button
                  type="button"
                  onClick={(event) =>
                    handleTypeUpdate(event, host.userId, host.hostType)
                  }
                  disabled={updatingId === host.userId}
                  className="h-9 rounded-lg border border-slate-200 px-3 text-[10px] font-black text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  {updatingId === host.userId ? "Updating" : host.hostType}
                </button>
                <button
                  type="button"
                  onClick={(event) => handleHostDelete(event, host.userId)}
                  disabled={isDeleting}
                  className="col-span-2 h-9 rounded-lg bg-red-50 px-3 text-[10px] font-black text-red-600 ring-1 ring-inset ring-red-100 transition-colors hover:bg-red-100 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {openAction && activeActionHost && createPortal(
        <div
          role="menu"
          data-host-action-menu
          onClick={(event) => event.stopPropagation()}
          className="fixed z-[9999] w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl"
          style={{ top: openAction.top, left: openAction.left }}
        >
          {type === "pending" && (
            <>
              <button
                role="menuitem"
                disabled={statusMutation.isPending}
                onClick={() => {
                  handleStatusUpdate("approved", activeActionHost.userId);
                  setOpenAction(null);
                }}
                className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-50 disabled:opacity-50"
              >
                <CheckCircle size={14} />
                {statusMutation.isPending ? "Syncing..." : "Approve host"}
              </button>
              <button
                role="menuitem"
                disabled={statusMutation.isPending}
                onClick={() => {
                  handleStatusUpdate("rejected", activeActionHost.userId);
                  setOpenAction(null);
                }}
                className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50"
              >
                <XCircle size={14} />
                {statusMutation.isPending ? "Syncing..." : "Decline host"}
              </button>
            </>
          )}
          <button
            role="menuitem"
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setOpenAction(null);
              navigate(`/host/list/${activeActionHost.userId}`);
            }}
            className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100"
          >
            <Eye size={14} />
            View profile
          </button>
          <button
            role="menuitem"
            type="button"
            disabled={isDeleting}
            onClick={(event) => {
              setOpenAction(null);
              void handleHostDelete(event, activeActionHost.userId);
            }}
            className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={14} />
            {isDeleting ? "Deleting..." : "Delete host"}
          </button>
        </div>,
        document.body,
      )}
    </div>
  );
};

export default React.memo(HostTable);
