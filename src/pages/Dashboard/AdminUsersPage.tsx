import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getUsers,
  type User,
  type UsersResponse,
} from "../../services/adminService";
import dayjs from "dayjs";
import { RefreshCcw, Crown } from "lucide-react";

function formatDate(value?: string) {
  return value ? dayjs(value).format("DD MMM YYYY, HH:mm") : "-";
}

function hasSubscription(user: User) {
  if (!user.status) return false;
  const status = user.status.toLowerCase();
  return ["subscribed", "active", "premium", "paid"].some((keyword) =>
    status.includes(keyword),
  );
}

export default function AdminUsersPage() {
  const [page, setPage] = React.useState(1);
  const [subscriptionFilter, setSubscriptionFilter] = React.useState<
    "all" | "subscribed" | "nonsubscribed"
  >("all");

  const { data, isLoading, isError, refetch } = useQuery<UsersResponse, Error>({
    queryKey: ["admin", "users", page],
    queryFn: () => getUsers(page),
    staleTime: 1000 * 60,
  });

  const users: User[] = data?.users ?? [];
  const visibleUsers = users.filter((user) => {
    if (subscriptionFilter === "all") return true;
    const subscribed = hasSubscription(user);
    return subscriptionFilter === "subscribed" ? subscribed : !subscribed;
  });

  return (
    <div className="mx-auto px-5 py-10">
      <div className="page-header">
        <div>
          <p style={{ color: "var(--text)" }}>Users Management</p>
          <h1 style={{ color: "var(--text)" }}>Admin user administration</h1>
        </div>
        <div className="month-selector">
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-secondary/40"
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            type="button"
            onClick={() => setSubscriptionFilter("all")}
            className={`rounded-md px-3 py-1 text-sm ${subscriptionFilter === "all" ? "bg-secondary/40 font-semibold" : "bg-transparent"} cursor-pointer`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setSubscriptionFilter("subscribed")}
            className={`rounded-md px-3 py-1 text-sm ${subscriptionFilter === "subscribed" ? "bg-secondary/40 font-semibold" : "bg-transparent"} cursor-pointer`}
          >
            Subscribed
          </button>
          <button
            type="button"
            onClick={() => setSubscriptionFilter("nonsubscribed")}
            className={`rounded-md px-3 py-1 text-sm ${subscriptionFilter === "nonsubscribed" ? "bg-secondary/40 font-semibold" : "bg-transparent"} cursor-pointer`}
          >
            Non-subscribed
          </button>
        </div>
        {isLoading && (
          <div className="py-12 text-center text-muted-foreground">
            Loading users…
          </div>
        )}
        {isError && (
          <div className="py-8 text-center text-destructive">
            Failed to load users.
          </div>
        )}
        {!isLoading && visibleUsers.length === 0 && (
          <div className="py-8 text-center text-muted-foreground">
            No users found.
          </div>
        )}

        {!isLoading && visibleUsers.length > 0 && (
          <div className="report-table-wrapper rounded-lg border border-border bg-card">
            <table className="report-table">
              <thead>
                <tr className="text-left text-sm text-muted-foreground">
                  <th className="px-4 py-3 w-24">ID</th>
                  <th className="px-4 py-3 w-32">Name</th>
                  <th className="px-4 py-3 w-52">Email</th>
                  <th className="px-4 py-3 w-52">Family Name</th>
                  <th className="px-4 py-3 w-52">Members count</th>
                  <th className="px-4 py-3 w-32">Role</th>
                  <th className="px-4 py-3 w-32">Status</th>
                  <th className="px-4 py-3 w-40">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visibleUsers.map((user: any) => (
                  <tr key={user.id ?? user._id} className="align-top">
                    <td className="px-4 py-3 text-sm text-secondary-foreground">
                      {String(user.id ?? user._id ?? "").slice(0, 8)}
                    </td>
                    <td className="px-4 py-3 text-sm">{user.name ?? "-"}</td>
                    <td className="px-4 py-3 text-sm">{user.email ?? "-"}</td>
                    <td className="px-4 py-3 text-sm">
                      {user?.family?.name ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {user?.family?.memberCount ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-sm">{user.role ?? "-"}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="inline-flex items-center gap-2">
                        {hasSubscription(user) ? (
                          <Crown
                            size={14}
                            className="member-role-icon owner-icon"
                          />
                        ) : (
                          <Crown size={14} style={{ color: "#94a3b8" }} />
                        )}
                        <span
                          className={
                            hasSubscription(user)
                              ? "text-emerald-700"
                              : "text-slate-500"
                          }
                        >
                          {hasSubscription(user)
                            ? "Subscribed"
                            : "No subscription"}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data?.pagination && data.pagination.totalPages > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
            <div>
              Page {data.pagination.page} of {data.pagination.totalPages} •{" "}
              {data.pagination.total} total
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={data.pagination.page <= 1}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                className="rounded-md border border-border bg-background px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              {[...Array(data.pagination.totalPages)].map((_, index) => {
                const pageIndex = index + 1;
                return (
                  <button
                    key={pageIndex}
                    type="button"
                    onClick={() => setPage(pageIndex)}
                    className={`rounded-md px-3 py-1 text-sm ${data.pagination.page === pageIndex ? "bg-secondary/40 font-semibold" : "bg-transparent"} cursor-pointer`}
                  >
                    {pageIndex}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={data.pagination.page >= data.pagination.totalPages}
                onClick={() =>
                  setPage((prev) =>
                    Math.min(prev + 1, data.pagination.totalPages),
                  )
                }
                className="rounded-md border border-border bg-background px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
