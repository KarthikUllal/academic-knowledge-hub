
import { useState } from "react";
import { Link } from "react-router-dom";
import {
    ThumbsUp,
    MessageCircle,
    Flag,
} from "lucide-react";

import Card from "../../common/Card";
import Badge from "../../common/Badge";
import Avatar from "../../common/Avatar";
import ReportModal from "./ReportModal";

const CommunityPostCard = ({
    post,
    userId,
    onUpvote,
    formatDate,
}) => {
    const [showReportModal, setShowReportModal] = useState(false);

    const hasUpvoted = post.upvotes?.some((id) => {
        const upvoteId = typeof id === "object" ? id._id : id;

        return upvoteId?.toString() === userId?.toString();
    });

    return (
        <>
            <Card className="transition-shadow hover:shadow-sm">
                <div className="flex flex-col gap-4">

                    <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <Avatar
                                src={post.author?.profilePicture}
                                name={post.author?.fullName || "Student"}
                                size="md"
                            />

                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-text-primary">
                                    {post.author?.fullName || "Student"}
                                </p>

                                <p className="text-xs text-text-secondary">
                                    {post.author?.college || "College"}
                                    {" · "}
                                    {formatDate(post.createdAt)}
                                </p>
                            </div>
                        </div>

                        <Badge
                            variant={post.type === "question" ? "primary" : "info"}
                        >
                            {post.type === "question" ? "Question" : "Discussion"}
                        </Badge>
                    </div>

                    <div>
                        <Link
                            to={`/student/community/${post._id}`}
                            className="text-lg font-semibold text-text-primary hover:text-primary"
                        >
                            {post.title}
                        </Link>

                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-text-secondary">
                            {post.content.length > 250
                                ? `${post.content.slice(0, 250)}...`
                                : post.content}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Badge>{post.category}</Badge>

                        {post.tags?.map((tag, index) => (
                            <Badge key={`${tag}-${index}`} variant="default">
                                #{tag}
                            </Badge>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                        <div className="flex flex-wrap items-center gap-4">
                            <button
                                type="button"
                                onClick={() => onUpvote(post._id)}
                                className={`flex items-center gap-1.5 text-sm transition-colors ${
                                    hasUpvoted
                                        ? "font-semibold text-primary"
                                        : "text-text-secondary hover:text-primary"
                                }`}
                            >
                                <ThumbsUp size={17} />
                                {post.upvotes?.length || 0}
                            </button>

                            <Link
                                to={`/student/community/${post._id}`}
                                className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-primary"
                            >
                                <MessageCircle size={17} />
                                {post.commentsCount || 0} Comments
                            </Link>
                        </div>

                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => setShowReportModal(true)}
                                className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-error"
                            >
                                <Flag size={15} />
                                Report
                            </button>

                            <Link
                                to={`/student/community/${post._id}`}
                                className="text-sm font-medium text-primary hover:underline"
                            >
                                View Discussion
                            </Link>
                        </div>
                    </div>
                </div>
            </Card>

            {showReportModal && (
                <ReportModal
                    targetId={post._id}
                    targetType="post"
                    onClose={() => setShowReportModal(false)}
                />
            )}
        </>
    );
};

export default CommunityPostCard;
