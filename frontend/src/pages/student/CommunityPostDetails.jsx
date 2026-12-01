
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    MessageCircle,
    Send,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
    getCommunityPostById,
    getPostComments,
    createPostComment,
    updatePostComment,
    deletePostComment,
} from "../../services/community.service";

import CommentItem from "../../components/student/community/CommentItem";

const CommunityPostDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();

    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);

    const [commentText, setCommentText] = useState("");
    const [replyText, setReplyText] = useState("");
    const [replyingTo, setReplyingTo] = useState(null);

    const [editingComment, setEditingComment] = useState(null);
    const [editText, setEditText] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalComments, setTotalComments] = useState(0);

    const formatDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    };

    const fetchPostAndComments = async () => {
        try {
            setLoading(true);
            setError("");

            const [postResponse, commentsResponse] = await Promise.all([
                getCommunityPostById(id),
                getPostComments(id, {
                    page: currentPage,
                    limit: 10,
                }),
            ]);

            setPost(postResponse.data.post);

            setComments(commentsResponse.data.comments || []);
            setTotalComments(commentsResponse.data.totalComments || 0);
            setTotalPages(commentsResponse.data.totalPages || 1);
        } catch (error) {
            console.error("Failed to load discussion:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load this discussion."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPostAndComments();
    }, [id, currentPage]);

    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!commentText.trim()) return;

        try {
            setSubmitting(true);

            await createPostComment(id, {
                content: commentText.trim(),
            });

            setCommentText("");

            if (currentPage !== 1) {
                setCurrentPage(1);
            } else {
                await fetchPostAndComments();
            }
        } catch (error) {
            console.error("Failed to add comment:", error);
            alert(
                error.response?.data?.message ||
                "Unable to add comment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddReply = async (e, parentCommentId) => {
        e.preventDefault();

        if (!replyText.trim()) return;

        try {
            setSubmitting(true);

            await createPostComment(id, {
                content: replyText.trim(),
                parentComment: parentCommentId,
            });

            setReplyText("");
            setReplyingTo(null);

            await fetchPostAndComments();
        } catch (error) {
            console.error("Failed to add reply:", error);
            alert(
                error.response?.data?.message ||
                "Unable to add reply."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditComment = async (e, commentId) => {
        e.preventDefault();

        if (!editText.trim()) return;

        try {
            setSubmitting(true);

            await updatePostComment(commentId, {
                content: editText.trim(),
            });

            setEditingComment(null);
            setEditText("");

            await fetchPostAndComments();
        } catch (error) {
            console.error("Failed to update comment:", error);
            alert(
                error.response?.data?.message ||
                "Unable to update comment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteComment = async (commentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this comment and its replies?"
        );

        if (!confirmed) return;

        try {
            await deletePostComment(commentId);

            await fetchPostAndComments();
        } catch (error) {
            console.error("Failed to delete comment:", error);
            alert(
                error.response?.data?.message ||
                "Unable to delete comment."
            );
        }
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-sm text-text-secondary">
                Loading discussion...
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="space-y-4 py-10 text-center">
                <p className="text-error">
                    {error || "Post not found."}
                </p>

                <Link
                    to="/student/community"
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                    <ArrowLeft size={16} />
                    Back to Community
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <Link
                to="/student/community"
                className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"
            >
                <ArrowLeft size={17} />
                Back to Community
            </Link>

            <article className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold capitalize text-primary">
                        {post.type}
                    </span>

                    <span className="rounded-full bg-background px-3 py-1 text-xs text-text-secondary">
                        {post.category}
                    </span>
                </div>

                <h1 className="mt-4 text-2xl font-bold text-text-primary sm:text-3xl">
                    {post.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
                    <span className="font-semibold text-text-primary">
                        {post.author?.fullName || "Student"}
                    </span>

                    <span>·</span>

                    <span>{post.author?.college || "College"}</span>

                    <span>·</span>

                    <span>{formatDate(post.createdAt)}</span>
                </div>

                <p className="mt-6 whitespace-pre-line text-sm leading-7 text-text-secondary sm:text-base">
                    {post.content}
                </p>

                {post.tags?.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                        {post.tags.map((tag, index) => (
                            <span
                                key={`${tag}-${index}`}
                                className="rounded-full bg-background px-3 py-1 text-xs text-text-secondary"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}

                <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-sm text-text-secondary">
                    <MessageCircle size={17} />
                    {post.commentsCount || 0} comments
                </div>
            </article>

            <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
                <h2 className="text-lg font-bold text-text-primary">
                    Join the discussion
                </h2>

                <form onSubmit={handleAddComment} className="mt-4 space-y-3">
                    <textarea
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Write your comment..."
                        rows={4}
                        required
                        className="w-full rounded-xl border border-border bg-surface p-4 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={submitting || !commentText.trim()}
                            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Send size={16} />
                            {submitting ? "Posting..." : "Post Comment"}
                        </button>
                    </div>
                </form>
            </section>

            <section>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-text-primary">
                        Comments ({totalComments})
                    </h2>
                </div>

                {comments.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border bg-surface px-5 py-10 text-center">
                        <MessageCircle
                            size={30}
                            className="mx-auto text-text-secondary"
                        />

                        <p className="mt-3 font-medium text-text-primary">
                            No comments yet
                        </p>

                        <p className="mt-1 text-sm text-text-secondary">
                            Be the first to join this discussion.
                        </p>
                    </div>
                ) : (
                    <div>
                        {comments.map((comment) => (
                            <CommentItem
                                key={comment._id}
                                comment={comment}
                                userId={user?._id}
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

                {totalPages > 1 && (
                    <div className="mt-6 flex items-center justify-center gap-4">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((page) => page - 1)}
                            className="rounded-lg border border-border px-4 py-2 text-sm text-text-primary disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <span className="text-sm text-text-secondary">
                            Page {currentPage} of {totalPages}
                        </span>

                        <button
                            type="button"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage((page) => page + 1)}
                            className="rounded-lg border border-border px-4 py-2 text-sm text-text-primary disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
};

export default CommunityPostDetails;
