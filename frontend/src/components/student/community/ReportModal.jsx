
import { useState } from "react";
import { X, Flag } from "lucide-react";

import { reportCommunityContent } from "../../../services/community.service";

const ReportModal = ({
    targetId,
    targetType,
    onClose,
    onSuccess,
}) => {
    const [reason, setReason] = useState("spam");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const reasons = [
        { label: "Spam", value: "spam" },
        { label: "Harassment", value: "harassment" },
        { label: "Inappropriate content", value: "inappropriate" },
        { label: "Misinformation", value: "misinformation" },
        { label: "Irrelevant content", value: "irrelevant" },
        { label: "Other", value: "other" },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);
            setError("");

            const reportData = {
                [targetType]: targetId,
                reason,
                description: description.trim(),
            };

            await reportCommunityContent(reportData);

            onSuccess?.();
            onClose();
        } catch (error) {
            console.error("Failed to submit report:", error);

            setError(
                error.response?.data?.message ||
                "Unable to submit your report. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl border border-border bg-surface shadow-xl">
                <div className="flex items-center justify-between border-b border-border p-5">
                    <div className="flex items-center gap-2">
                        <Flag size={19} className="text-error" />

                        <h2 className="text-lg font-bold text-text-primary">
                            Report {targetType === "post" ? "Post" : "Comment"}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-lg p-2 text-text-secondary hover:bg-background"
                    >
                        <X size={19} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-text-primary">
                            Why are you reporting this?
                        </label>

                        <select
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text-primary outline-none focus:border-primary"
                        >
                            {reasons.map((item) => (
                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-text-primary">
                            Additional details
                            <span className="ml-1 font-normal text-text-secondary">
                                (Optional)
                            </span>
                        </label>

                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            maxLength={1000}
                            placeholder="Explain why you are reporting this content..."
                            className="w-full resize-none rounded-lg border border-border bg-background p-3 text-sm text-text-primary outline-none focus:border-primary"
                        />

                        <p className="mt-1 text-right text-xs text-text-secondary">
                            {description.length}/1000
                        </p>
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-error">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-background"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-lg bg-error px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                        >
                            {submitting ? "Submitting..." : "Submit Report"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReportModal;
