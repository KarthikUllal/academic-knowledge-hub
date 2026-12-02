
import { useEffect, useState } from "react";
import {
    Eye,
    Flag,
    Loader2,
    ChevronLeft,
    ChevronRight,
    X,
    MessageSquare,
    FileText,
    AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import Select from "../../components/common/Select";

import {
    getAllReports,
    reviewReport,
} from "../../services/admin.service";

const ManageReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    const [statusFilter, setStatusFilter] = useState("pending");
    const [reasonFilter, setReasonFilter] = useState("all");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalReports, setTotalReports] = useState(0);

    const [selectedReport, setSelectedReport] = useState(null);
    const [reviewAction, setReviewAction] = useState("");
    const [adminNote, setAdminNote] = useState("");
    const [reviewing, setReviewing] = useState(false);

    const fetchReports = async () => {
        try {
            setLoading(true);

            const params = {
                page,
                limit: 10,
            };

            if (statusFilter !== "all") {
                params.status = statusFilter;
            }

            if (reasonFilter !== "all") {
                params.reason = reasonFilter;
            }

            const response = await getAllReports(params);

            setReports(response.data.reports || []);
            setTotalPages(response.data.totalPages || 1);
            setTotalReports(response.data.totalReports || 0);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to fetch reports"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, [page, statusFilter, reasonFilter]);

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const formatReason = (reason) => {
        if (!reason) return "N/A";

        return reason.charAt(0).toUpperCase() + reason.slice(1);
    };

    const getReportedContent = (report) => {
        if (report.comment) {
            return {
                type: "Comment",
                content: report.comment.content || "Comment content unavailable",
            };
        }

        if (report.post) {
            return {
                type: "Post",
                content: report.post.title || "Post title unavailable",
            };
        }

        return {
            type: "Unknown",
            content: "Reported content is unavailable",
        };
    };

    const getStatusVariant = (status) => {
        switch (status) {
            case "pending":
                return "warning";
            case "resolved":
                return "success";
            case "dismissed":
                return "default";
            default:
                return "default";
        }
    };

    const handleFilterChange = (setter, value) => {
        setter(value);
        setPage(1);
    };

    const openReviewModal = (action) => {
        setReviewAction(action);
        setAdminNote("");
    };

    const closeReviewModal = () => {
        setReviewAction("");
        setAdminNote("");
    };

    const closeDetailsModal = () => {
        if (reviewing) return;

        setSelectedReport(null);
        closeReviewModal();
    };

    const handleReviewReport = async () => {
        if (!selectedReport || !reviewAction) return;

        try {
            setReviewing(true);

            const response = await reviewReport(selectedReport._id, {
                action: reviewAction,
                adminNote: adminNote.trim(),
            });

            toast.success(
                response.data.message || "Report reviewed successfully"
            );

            closeReviewModal();
            setSelectedReport(null);

            await fetchReports();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to review report"
            );
        } finally {
            setReviewing(false);
        }
    };

    const reportedContent = selectedReport
        ? getReportedContent(selectedReport)
        : null;

    const reasonOptions = [
        { value: "all", label: "All Reasons" },
        { value: "spam", label: "Spam" },
        { value: "harassment", label: "Harassment" },
        { value: "inappropriate", label: "Inappropriate" },
        { value: "misinformation", label: "Misinformation" },
        { value: "irrelevant", label: "Irrelevant" },
        { value: "other", label: "Other" },
    ];

    return (
        <div className="space-y-6">
            {/* Page heading */}
            <div>
                <h1 className="text-2xl font-bold text-text-primary">
                    Manage Reports
                </h1>

                <p className="mt-1 text-sm text-text-secondary">
                    Review and manage reports submitted by students in the community.
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                    {["pending", "resolved", "dismissed", "all"].map((status) => (
                        <Button
                            key={status}
                            variant={
                                statusFilter === status
                                    ? "primary"
                                    : "outline"
                            }
                            size="sm"
                            className="capitalize"
                            onClick={() =>
                                handleFilterChange(setStatusFilter, status)
                            }
                        >
                            {status}
                        </Button>
                    ))}
                </div>

                <div className="w-full sm:w-56">
                    <Select
                        name="reasonFilter"
                        value={reasonFilter}
                        onChange={(e) =>
                            handleFilterChange(
                                setReasonFilter,
                                e.target.value
                            )
                        }
                        options={reasonOptions}
                        placeholder="Select reason"
                    />
                </div>
            </div>

            {/* Reports table */}
            <Card
                padding="none"
                className="overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px] text-left">
                        <thead className="border-b border-border bg-background">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                    Reported Content
                                </th>

                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                    Reported By
                                </th>

                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                    Reason
                                </th>

                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                    Date
                                </th>

                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                    Status
                                </th>

                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-border">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="py-16 text-center"
                                    >
                                        <Loader2 className="mx-auto h-7 w-7 animate-spin text-primary" />

                                        <p className="mt-3 text-sm text-text-secondary">
                                            Loading reports...
                                        </p>
                                    </td>
                                </tr>
                            ) : reports.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="py-16 text-center"
                                    >
                                        <Flag className="mx-auto h-10 w-10 text-text-secondary/50" />

                                        <p className="mt-3 font-medium text-text-primary">
                                            No reports found
                                        </p>

                                        <p className="mt-1 text-sm text-text-secondary">
                                            There are no reports matching the selected filters.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                reports.map((report) => {
                                    const content = getReportedContent(report);

                                    return (
                                        <tr
                                            key={report._id}
                                            className="transition-colors hover:bg-background/70"
                                        >
                                            <td className="max-w-[280px] px-6 py-4">
                                                <div className="flex items-start gap-3">
                                                    {content.type === "Post" ? (
                                                        <FileText
                                                            size={18}
                                                            className="mt-1 shrink-0 text-primary"
                                                        />
                                                    ) : (
                                                        <MessageSquare
                                                            size={18}
                                                            className="mt-1 shrink-0 text-primary"
                                                        />
                                                    )}

                                                    <div>
                                                        <p className="text-xs font-medium text-text-secondary">
                                                            {content.type}
                                                        </p>

                                                        <p className="mt-1 truncate text-sm font-medium text-text-primary">
                                                            {content.content}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <p className="text-sm font-medium text-text-primary">
                                                    {report.reportedBy?.fullName || "Unknown"}
                                                </p>

                                                <p className="mt-1 text-xs text-text-secondary">
                                                    {report.reportedBy?.email || "N/A"}
                                                </p>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className="text-sm text-text-primary">
                                                    {formatReason(report.reason)}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-sm text-text-secondary">
                                                {formatDate(report.createdAt)}
                                            </td>

                                            <td className="px-6 py-4">
                                                <Badge
                                                    variant={getStatusVariant(report.status)}
                                                    className="capitalize"
                                                >
                                                    {report.status}
                                                </Badge>
                                            </td>

                                            <td className="px-6 py-4">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        setSelectedReport(report)
                                                    }
                                                >
                                                    <Eye size={15} />
                                                    View
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Pagination */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-text-secondary">
                    Showing {reports.length} of {totalReports} reports
                </p>

                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page === 1 || loading}
                        onClick={() =>
                            setPage((prev) => Math.max(prev - 1, 1))
                        }
                    >
                        <ChevronLeft size={18} />
                    </Button>

                    <span className="px-3 text-sm text-text-secondary">
                        Page {page} of {totalPages}
                    </span>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages || loading}
                        onClick={() =>
                            setPage((prev) =>
                                Math.min(prev + 1, totalPages)
                            )
                        }
                    >
                        <ChevronRight size={18} />
                    </Button>
                </div>
            </div>

            {/* Report details modal */}
            {selectedReport && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-surface shadow-2xl">
                        <div className="flex items-center justify-between border-b border-border px-6 py-4">
                            <div>
                                <h2 className="text-lg font-semibold text-text-primary">
                                    Report Details
                                </h2>

                                <p className="mt-1 text-xs text-text-secondary">
                                    Review the reported content and submission details.
                                </p>
                            </div>

                            <button
                                onClick={closeDetailsModal}
                                disabled={reviewing}
                                className="rounded-lg p-2 text-text-secondary transition hover:bg-background disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-5 p-6">
                            {/* Reported content */}
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                    Reported Content ({reportedContent.type})
                                </p>

                                <div className="mt-2 rounded-lg bg-background p-4">
                                    <p className="whitespace-pre-wrap text-sm text-text-primary">
                                        {reportedContent.content}
                                    </p>
                                </div>

                                {selectedReport.comment?.post?.title && (
                                    <p className="mt-2 text-xs text-text-secondary">
                                        In post: {selectedReport.comment.post.title}
                                    </p>
                                )}
                            </div>

                            {/* Reporter and report information */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                        Reported By
                                    </p>

                                    <p className="mt-2 text-sm font-medium text-text-primary">
                                        {selectedReport.reportedBy?.fullName || "Unknown"}
                                    </p>

                                    <p className="text-sm text-text-secondary">
                                        {selectedReport.reportedBy?.email || "N/A"}
                                    </p>

                                    <p className="text-xs text-text-secondary">
                                        {selectedReport.reportedBy?.college || ""}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                        Report Information
                                    </p>

                                    <p className="mt-2 text-sm text-text-primary">
                                        Reason: {formatReason(selectedReport.reason)}
                                    </p>

                                    <p className="mt-1 text-sm text-text-primary">
                                        Submitted: {formatDate(selectedReport.createdAt)}
                                    </p>

                                    <div className="mt-2 flex items-center gap-2">
                                        <span className="text-sm text-text-primary">
                                            Status:
                                        </span>

                                        <Badge
                                            variant={getStatusVariant(selectedReport.status)}
                                            className="capitalize"
                                        >
                                            {selectedReport.status}
                                        </Badge>
                                    </div>
                                </div>
                            </div>

                            {/* Report description */}
                            {selectedReport.description && (
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                        Report Description
                                    </p>

                                    <p className="mt-2 rounded-lg border border-border p-4 text-sm text-text-primary">
                                        {selectedReport.description}
                                    </p>
                                </div>
                            )}

                            {/* Admin note */}
                            {selectedReport.adminNote && (
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                        Admin Note
                                    </p>

                                    <p className="mt-2 rounded-lg bg-primary-soft p-4 text-sm text-primary">
                                        {selectedReport.adminNote}
                                    </p>
                                </div>
                            )}

                            {/* Review actions */}
                            {selectedReport.status === "pending" && (
                                <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            openReviewModal("dismiss")
                                        }
                                    >
                                        Dismiss Report
                                    </Button>

                                    <Button
                                        variant="danger"
                                        onClick={() =>
                                            openReviewModal("remove")
                                        }
                                    >
                                        Remove Content
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Review confirmation modal */}
            {reviewAction && selectedReport && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl border border-border bg-surface shadow-2xl">
                        <div className="flex items-center justify-between border-b border-border px-6 py-4">
                            <h2 className="text-lg font-semibold text-text-primary">
                                {reviewAction === "remove"
                                    ? "Remove Reported Content?"
                                    : "Dismiss Report?"}
                            </h2>

                            <button
                                onClick={closeReviewModal}
                                disabled={reviewing}
                                className="rounded-lg p-2 text-text-secondary transition hover:bg-background disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4 p-6">
                            <div className="flex gap-3 rounded-lg bg-amber-50 p-4">
                                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />

                                <p className="text-sm text-amber-800">
                                    {reviewAction === "remove"
                                        ? "This action will remove the reported content from the community. Students will no longer be able to see it."
                                        : "This will mark the report as dismissed. The reported content will remain available to students."}
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="adminNote"
                                    className="mb-2 block text-sm font-medium text-text-primary"
                                >
                                    Admin Note (Optional)
                                </label>

                                <textarea
                                    id="adminNote"
                                    value={adminNote}
                                    onChange={(e) =>
                                        setAdminNote(e.target.value)
                                    }
                                    rows={3}
                                    placeholder="Add a note about your decision..."
                                    className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div className="flex justify-end gap-3">
                                <Button
                                    variant="outline"
                                    disabled={reviewing}
                                    onClick={closeReviewModal}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    variant={
                                        reviewAction === "remove"
                                            ? "danger"
                                            : "primary"
                                    }
                                    disabled={reviewing}
                                    onClick={handleReviewReport}
                                >
                                    {reviewing && (
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )}

                                    {reviewing
                                        ? "Submitting..."
                                        : reviewAction === "remove"
                                        ? "Confirm Remove"
                                        : "Confirm Dismiss"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageReports;
