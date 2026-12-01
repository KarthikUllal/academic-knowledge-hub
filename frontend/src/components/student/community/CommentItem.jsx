
import { useState } from "react";
import {
    Reply,
    Pencil,
    Trash2,
    Send,
    Flag,
} from "lucide-react";

import ReportModal from "./ReportModal";

const CommentItem = ({
    comment,
    isReply = false,
    userId,
    formatDate,
    editingComment,
    setEditingComment,
    editText,
    setEditText,
    replyingTo,
    setReplyingTo,
    replyText,
    setReplyText,
    submitting,
    handleEditComment,
    handleDeleteComment,
    handleAddReply,
}) => {
    const [showReportModal, setShowReportModal] = useState(false);

    const authorId =
        typeof comment.author === "object"
            ? comment.author?._id
            : comment.author;

    const isMyComment =
        authorId?.toString() === userId?.toString();

    return (
        <div
            className={`rounded-xl border border-border p-4 ${
                isReply ? "ml-5 mt-3 sm:ml-10" : "mt-4"
            }`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-text-primary">
                        {comment.author?.fullName || "Student"}
                    </p>

                    <p className="mt-0.5 text-xs text-text-secondary">
                        {comment.author?.college || "College"}
                        {" · "}
                        {formatDate(comment.createdAt)}
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                    {isMyComment ? (
                        <>
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingComment(comment._id);
                                    setEditText(comment.content);
                                    setReplyingTo(null);
                                }}
                                className="rounded-lg p-2 text-text-secondary hover:bg-background hover:text-primary"
                                title="Edit comment"
                            >
                                <Pencil size={15} />
                            </button>

                            <button
                                type="button"
                                onClick={() => handleDeleteComment(comment._id)}
                                className="rounded-lg p-2 text-text-secondary hover:bg-red-50 hover:text-error"
                                title="Delete comment"
                            >
                                <Trash2 size={15} />
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setShowReportModal(true)}
                            className="rounded-lg p-2 text-text-secondary hover:bg-red-50 hover:text-error"
                            title="Report comment"
                        >
                            <Flag size={15} />
                        </button>
                    )}
                </div>
            </div>

            {editingComment === comment._id ? (
                <form
                    onSubmit={(e) => handleEditComment(e, comment._id)}
                    className="mt-3 space-y-2"
                >
                    <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={3}
                        required
                        className="w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-primary outline-none focus:border-primary"
                    />

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setEditingComment(null);
                                setEditText("");
                            }}
                            className="rounded-lg px-3 py-2 text-sm text-text-secondary hover:bg-background"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                        >
                            {submitting ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            ) : (
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-text-secondary">
                    {comment.content}
                </p>
            )}

            {!isReply && (
                <button
                    type="button"
                    onClick={() => {
                        setReplyingTo(
                            replyingTo === comment._id ? null : comment._id
                        );
                        setReplyText("");
                        setEditingComment(null);
                    }}
                    className="mt-3 flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                    <Reply size={15} />
                    Reply
                </button>
            )}

            {replyingTo === comment._id && (
                <form
                    onSubmit={(e) => handleAddReply(e, comment._id)}
                    className="mt-3 space-y-2"
                >
                    <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write your reply..."
                        rows={3}
                        required
                        className="w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-primary outline-none focus:border-primary"
                    />

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setReplyingTo(null)}
                            className="rounded-lg px-3 py-2 text-sm text-text-secondary hover:bg-background"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                        >
                            <Send size={15} />
                            {submitting ? "Sending..." : "Reply"}
                        </button>
                    </div>
                </form>
            )}

            {comment.replies?.length > 0 && (
                <div className="mt-3 space-y-3">
                    {comment.replies.map((reply) => (
                        <CommentItem
                            key={reply._id}
                            comment={reply}
                            isReply={true}
                            userId={userId}
                            formatDate={formatDate}
                            editingComment={editingComment}
                            setEditingComment={setEditingComment}
                            editText={editText}
                            setEditText={setEditText}
                            replyingTo={replyingTo}
                            setReplyingTo={setReplyingTo}
                            replyText={replyText}
                            setReplyText={setReplyText}
                            submitting={submitting}
                            handleEditComment={handleEditComment}
                            handleDeleteComment={handleDeleteComment}
                            handleAddReply={handleAddReply}
                        />
                    ))}
                </div>
            )}

            {showReportModal && (
                <ReportModal
                    targetId={comment._id}
                    targetType="comment"
                    onClose={() => setShowReportModal(false)}
                />
            )}
        </div>
    );
};

export default CommentItem;
