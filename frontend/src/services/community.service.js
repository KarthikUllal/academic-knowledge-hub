
import api from "./api";

// Fetch community posts with search, filters and pagination
export const getCommunityPosts = (params) => {
    return api.get("/posts", { params });
};

// Fetch a single post
export const getCommunityPostById = (postId) => {
    return api.get(`/posts/${postId}`);
};

// Create a new post
export const createCommunityPost = (data) => {
    return api.post("/posts", data);
};

// Update an existing post
export const updateCommunityPost = (postId, data) => {
    return api.put(`/posts/${postId}`, data);
};

// Delete a post
export const deleteCommunityPost = (postId) => {
    return api.delete(`/posts/${postId}`);
};

// Toggle post upvote
export const toggleCommunityUpvote = (postId) => {
    return api.patch(`/posts/${postId}/upvote`);
};

// Fetch comments for a post
export const getPostComments = (postId, params) => {
    return api.get(`/posts/${postId}/comments`, { params });
};

// Create a comment or reply
export const createPostComment = (postId, data) => {
    return api.post(`/posts/${postId}/comments`, data);
};

// Update a comment
export const updatePostComment = (commentId, data) => {
    return api.put(`/comments/${commentId}`, data);
};

// Delete a comment
export const deletePostComment = (commentId) => {
    return api.delete(`/comments/${commentId}`);
};

// Submit a report
export const reportCommunityContent = (data) => {
    return api.post("/reports", data);
};

// Fetch reports submitted by the logged-in student
export const getMyCommunityReports = (params) => {
    return api.get("/reports/my-reports", { params });
};
