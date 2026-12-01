
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Flag,
    Clock,
    CheckCircle,
    XCircle,
    MessageSquare,
    FileText,
    RefreshCw,
} from "lucide-react";

import { getMyCommunityReports } from "../../services/community.service";

const CommunityReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchReports = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getMyCommunityReports({
                page: currentPage,
                limit: 10,
            });

            setReports(response.data.reports || []);
            setTotalPages(response.data.totalPages || 1);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load your reports."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, [currentPage]);

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const getStatusDetails = (status) => {
        switch (status) {
            case "resolved":
                return {
                    label: "Resolved",
                    icon: CheckCircle,
                    className: "bg-green-50 text-green-700",
                };

            case "dismissed":
                return {
                    label: "Dismissed",
                    icon: XCircle,
                    className: "bg-red-50 text-red-700",
                };

            default:
                return {
                    label: "Pending",
                    icon: Clock,
                    className: "bg-yellow-50 text-yellow-700",
                };
        }
    };

    const getReportedContent = (report) => {
        if (report.post) {
            return {
                type: "Post",
                content: report.post.title || "Reported post",
                icon: FileText,
            };
        }

        if (report.comment) {
            return {
                type: "Comment",
                content: report.comment.content || "Reported comment",
                icon: MessageSquare,
            };
        }

        return {
            type: "Content",
            content: "This content may no longer be available.",
            icon: Flag,
        };
    };

    return (
        <div className="mx-auto w-full max-w-5xl space-y-6">
            <div>
                <Link
                    to="/student/community"
                    className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"
                >
                    <ArrowLeft size={16} />
                    Back to Community
                </Link>

                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-3 text-primary">
                        <Flag size={22} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-text-primary">
                            My Reports
                        </h1>
                        <p className="mt-1 text-sm text-text-secondary">
                            Track the reports you have submitted.
                        </p>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-16">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                </div>
            ) : error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="text-sm text-red-700">{error}</p>

                    <button
                        type="button"
                        onClick={fetchReports}
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
                    >
                        <RefreshCw size={15} />
                        Try Again
                    </button>
                </div>
            ) : reports.length === 0 ? (
                <div className="rounded-xl border border-border bg-surface px-6 py-16 text-center">
                    <Flag
                        size={36}
                        className="mx-auto text-text-secondary"
                    />

                    <h2 className="mt-4 text-lg font-semibold text-text-primary">
                        No reports yet
                    </h2>

                    <p className="mt-2 text-sm text-text-secondary">
                        Reports you submit about posts and comments will appear here.
                    </p>

                    <Link
                        to="/student/community"
                        className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
                    >
                        Explore Community
                    </Link>
                </div>
            ) : (
                <>
                    <div className="space-y-4">
                        {reports.map((report) => {
                            const status = getStatusDetails(report.status);
                            const StatusIcon = status.icon;
                            const content = getReportedContent(report);
                            const ContentIcon = content.icon;

                            return (
                                <div
                                    key={report._id}
                                    className="rounded-xl border border-border bg-surface p-5"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <ContentIcon
                                                size={18}
                                                className="text-text-secondary"
                                            />

                                            <span className="text-sm font-semibold text-text-primary">
                                                Reported {content.type}
                                            </span>
                                        </div>

                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                                        >
                                            <StatusIcon size={14} />
                                            {status.label}
                                        </span>
                                    </div>

                                    <div className="mt-4">
                                        <p className="text-sm font-medium text-text-primary">
                                            Reported content
                                        </p>

                                        <p className="mt-1 whitespace-pre-line break-words text-sm text-text-secondary">
                                            {content.content}
                                        </p>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-text-secondary">
                                        <span>
                                            Reason:{" "}
                                            <span className="font-medium capitalize text-text-primary">
                                                {report.reason}
                                            </span>
                                        </span>

                                        <span>
                                            Submitted: {formatDate(report.createdAt)}
                                        </span>
                                    </div>

                                    {report.description && (
                                        <div className="mt-4 rounded-lg bg-background p-3">
                                            <p className="text-xs font-semibold text-text-primary">
                                                Your description
                                            </p>

                                            <p className="mt-1 whitespace-pre-line text-sm text-text-secondary">
                                                {report.description}
                                            </p>
                                        </div>
                                    )}

                                    {report.adminNote && (
                                        <div className="mt-3 rounded-lg border border-border p-3">
                                            <p className="text-xs font-semibold text-text-primary">
                                                Admin review note
                                            </p>

                                            <p className="mt-1 whitespace-pre-line text-sm text-text-secondary">
                                                {report.adminNote}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-border pt-5">
                            <p className="text-sm text-text-secondary">
                                Page {currentPage} of {totalPages}
                            </p>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        setCurrentPage((page) => page - 1)
                                    }
                                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() =>
                                        setCurrentPage((page) => page + 1)
                                    }
                                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default CommunityReports;
