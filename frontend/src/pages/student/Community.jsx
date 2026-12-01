
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    MessageSquare,
    Plus,
    RefreshCw,
    Flag,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
    getCommunityPosts,
    createCommunityPost,
    toggleCommunityUpvote,
} from "../../services/community.service";

import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";

import CreatePostModal from "../../components/student/community/CreatePostModal";
import CommunityPostCard from "../../components/student/community/CommunityPostCard";
import CommunityFilters from "../../components/student/community/CommunityFilters";

const Community = () => {
    const { user } = useAuth();

    const [posts, setPosts] = useState([]);

    const [search, setSearch] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const [category, setCategory] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalPosts, setTotalPosts] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [creating, setCreating] = useState(false);
    const [formError, setFormError] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        content: "",
        type: "question",
        category: "",
        tags: "",
    });

    const limit = 10;

    const tabs = [
        { label: "All Posts", value: "all" },
        { label: "Questions", value: "question" },
        { label: "Discussions", value: "discussion" },
    ];

    const categoryOptions = [
        { label: "General", value: "General" },
        { label: "Programming", value: "Programming" },
        { label: "Computer Science", value: "Computer Science" },
        { label: "Projects", value: "Projects" },
        { label: "Exams", value: "Exams" },
        { label: "Career", value: "Career" },
        { label: "Other", value: "Other" },
    ];

    const fetchPosts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getCommunityPosts({
                search: appliedSearch,
                type: activeTab === "all" ? "" : activeTab,
                category,
                page: currentPage,
                limit,
            });

            const data = response.data;

            setPosts(data.posts || []);
            setTotalPosts(data.totalPosts || 0);
            setTotalPages(data.totalPages || 0);
            setCurrentPage(data.currentPage || 1);
        } catch (error) {
            console.error("Failed to fetch community posts:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load community posts. Please try again."
            );

            setPosts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, [
        appliedSearch,
        activeTab,
        category,
        currentPage,
        retryCount,
    ]);

    const handleSearch = () => {
        setCurrentPage(1);
        setAppliedSearch(search.trim());
    };

    const handleResetFilters = () => {
        setSearch("");
        setAppliedSearch("");
        setActiveTab("all");
        setCategory("");
        setCurrentPage(1);
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();

        try {
            setCreating(true);
            setFormError("");

            const postData = {
                title: formData.title.trim(),
                content: formData.content.trim(),
                type: formData.type,
                category: formData.category,
                tags: formData.tags
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter(Boolean),
            };

            await createCommunityPost(postData);

            setFormData({
                title: "",
                content: "",
                type: "question",
                category: "",
                tags: "",
            });

            setShowCreateModal(false);
            setCurrentPage(1);
            setAppliedSearch("");
            setSearch("");
            setActiveTab("all");
            setCategory("");

            setRetryCount((previous) => previous + 1);
        } catch (error) {
            console.error("Failed to create post:", error);

            setFormError(
                error.response?.data?.message ||
                "Unable to create your post. Please try again."
            );
        } finally {
            setCreating(false);
        }
    };

    const handleUpvote = async (postId) => {
        try {
            await toggleCommunityUpvote(postId);
            await fetchPosts();
        } catch (error) {
            console.error("Failed to update upvote:", error);
        }
    };

    const formatDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="space-y-6">
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                        <MessageSquare size={18} />
                        Student Community
                    </div>

                    <h1 className="mt-2 text-2xl font-bold text-text-primary sm:text-3xl">
                        Community
                    </h1>

                    <p className="mt-2 text-sm text-text-secondary sm:text-base">
                        Ask questions, share knowledge and learn together with
                        other students.
                    </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Link
                        to="/student/community/reports"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-primary transition hover:bg-background sm:w-auto"
                    >
                        <Flag size={17} />
                        My Reports
                    </Link>

                    <Button
                        onClick={() => {
                            setFormError("");
                            setShowCreateModal(true);
                        }}
                        className="w-full sm:w-auto"
                    >
                        <Plus size={18} />
                        Create Post
                    </Button>
                </div>
            </section>

            <CommunityFilters
                search={search}
                onSearchChange={(e) => setSearch(e.target.value)}
                onSearch={handleSearch}
                tabs={tabs}
                activeTab={activeTab}
                onTabChange={(value) => {
                    setActiveTab(value);
                    setCurrentPage(1);
                }}
                category={category}
                onCategoryChange={(e) => {
                    setCategory(e.target.value);
                    setCurrentPage(1);
                }}
                categoryOptions={categoryOptions}
                totalPosts={totalPosts}
                onReset={handleResetFilters}
            />

            {loading ? (
                <Card>
                    <div className="py-10">
                        <Loader text="Loading community posts..." />
                    </div>
                </Card>
            ) : error ? (
                <Card>
                    <EmptyState
                        title="Unable to load posts"
                        description={error}
                        actionLabel="Try Again"
                        onAction={() => setRetryCount((previous) => previous + 1)}
                        icon={RefreshCw}
                    />
                </Card>
            ) : posts.length === 0 ? (
                <Card>
                    <EmptyState
                        title="No posts found"
                        description="There are no discussions matching your search. Be the first to start one!"
                        actionLabel="Create Post"
                        onAction={() => setShowCreateModal(true)}
                        icon={MessageSquare}
                    />
                </Card>
            ) : (
                <div className="space-y-4">
                    {posts.map((post) => (
                        <CommunityPostCard
                            key={post._id}
                            post={post}
                            userId={user?._id}
                            onUpvote={handleUpvote}
                            formatDate={formatDate}
                        />
                    ))}
                </div>
            )}

            {!loading && !error && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                />
            )}

            {showCreateModal && (
                <CreatePostModal
                    formData={formData}
                    formError={formError}
                    creating={creating}
                    categoryOptions={categoryOptions}
                    onChange={handleFormChange}
                    onSubmit={handleCreatePost}
                    onClose={() => setShowCreateModal(false)}
                />
            )}
        </div>
    );
};

export default Community;
