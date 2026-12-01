
/**
 * Purpose: Handle academic document retrieval, metadata filtering
 * and reranking for the RAG pipeline.
 */

const { generateEmbedding } = require("../embeddings/embedding.service");
const {
    searchDocumentChunks,
} = require("../vector-store/chroma.service");
const {
    rerankDocuments,
} = require("../reranking/reranking.service");

// Configure the minimum relevance score for academic chunks
const MIN_RELEVANCE_SCORE = -3.2;

// Build optional metadata filters for ChromaDB search
const buildSearchFilter = ({ college, resourceId } = {}) => {
    const conditions = [];

    if (college) {
        conditions.push({ college: { $eq: college } });
    }

    if (resourceId) {
        conditions.push({ resourceId: { $eq: String(resourceId) } });
    }

    if (conditions.length === 0) return null;
    if (conditions.length === 1) return conditions[0];

    return { $and: conditions };
};

// Retrieve and rerank relevant academic chunks
const retrieveRelevantChunks = async (
    question,
    filters = {},
    retrievalLimit = 10,
    resultLimit = 5
) => {
    const queryEmbedding = await generateEmbedding(question, "query");

    const searchFilter = buildSearchFilter(filters);

    const retrievedResults = await searchDocumentChunks(
        queryEmbedding,
        retrievalLimit,
        searchFilter
    );

    if (!retrievedResults.ids?.[0]?.length) {
        return [];
    }

    // Rerank retrieved chunks according to query relevance
    const rerankedResults = await rerankDocuments(
        question,
        retrievedResults
    );

    // Keep only chunks that meet the minimum relevance score
    const relevantResults = rerankedResults.filter(
        (item) =>
            typeof item.relevanceScore === "number" &&
            item.relevanceScore >= MIN_RELEVANCE_SCORE
    );

    console.log(
        "\nRelevant Academic Chunks:",
        relevantResults.map((item) => ({
            resourceId: item.metadata?.resourceId,
            title: item.metadata?.title,
            relevanceScore: item.relevanceScore,
        }))
    );

    return relevantResults.slice(0, resultLimit);
};

module.exports = {
    buildSearchFilter,
    retrieveRelevantChunks,
};
