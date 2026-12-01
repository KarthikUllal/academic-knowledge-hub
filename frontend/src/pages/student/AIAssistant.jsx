
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
    Bot,
    Plus,
    Send,
    MessageSquare,
    Trash2,
    User,
    BookOpen,
    Menu,
    X,
    Sparkles,
    FileText,
} from "lucide-react";

import {
    askAIQuestion,
    getConversations,
    getConversationMessages,
    deleteConversation,
} from "../../services/ai.service";

import Button from "../../components/common/Button";
import Textarea from "../../components/common/Textarea";
import Loader from "../../components/common/Loader";
import MarkdownRenderer from "../../components/common/MarkdownRenderer";

const AIAssistant = () => {
    const location = useLocation();

    const [conversations, setConversations] = useState([]);
    const [activeConversationId, setActiveConversationId] = useState(null);
    const [activeResourceId, setActiveResourceId] = useState(
        location.state?.resourceId || null
    );

    const [messages, setMessages] = useState([]);
    const [question, setQuestion] = useState("");

    const [isLoadingConversations, setIsLoadingConversations] = useState(true);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const [error, setError] = useState("");

    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, isSending]);

    const fetchConversations = async () => {
        try {
            setIsLoadingConversations(true);

            const response = await getConversations();

            setConversations(response.data.conversations || []);
        } catch (error) {
            console.error("Failed to fetch conversations:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load your conversations."
            );
        } finally {
            setIsLoadingConversations(false);
        }
    };

    // Start a new conversation without the previous resource context
    const handleNewChat = () => {
        setActiveConversationId(null);
        setActiveResourceId(null);
        setMessages([]);
        setQuestion("");
        setError("");
        setIsSidebarOpen(false);
    };

    // Load an existing conversation and restore its resource context
    const handleSelectConversation = async (conversationId) => {
        if (conversationId === activeConversationId) {
            setIsSidebarOpen(false);
            return;
        }

        try {
            const selectedConversation = conversations.find(
                (conversation) => conversation._id === conversationId
            );

            setActiveConversationId(conversationId);
            setActiveResourceId(selectedConversation?.resourceId || null);
            setMessages([]);
            setError("");
            setIsLoadingMessages(true);
            setIsSidebarOpen(false);

            const response = await getConversationMessages(conversationId);

            setMessages(response.data.messages || []);
        } catch (error) {
            console.error("Failed to load conversation:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load this conversation."
            );
        } finally {
            setIsLoadingMessages(false);
        }
    };

    const handleDeleteConversation = async (conversationId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this conversation?"
        );

        if (!confirmed) return;

        try {
            await deleteConversation(conversationId);

            setConversations((prev) =>
                prev.filter((conversation) => conversation._id !== conversationId)
            );

            if (activeConversationId === conversationId) {
                handleNewChat();
            }
        } catch (error) {
            console.error("Failed to delete conversation:", error);

            setError(
                error.response?.data?.message ||
                "Unable to delete this conversation."
            );
        }
    };

    // Send a question with the resource context when creating a new conversation
    const handleSendMessage = async (event) => {
        event.preventDefault();

        const trimmedQuestion = question.trim();

        if (!trimmedQuestion || isSending) return;

        const userMessage = {
            role: "user",
            content: trimmedQuestion,
        };

        setMessages((prev) => [...prev, userMessage]);
        setQuestion("");
        setError("");
        setIsSending(true);

        try {
            const response = await askAIQuestion({
                question: trimmedQuestion,

                ...(!activeConversationId && activeResourceId && {
                    resourceId: activeResourceId,
                }),

                ...(activeConversationId && {
                    conversationId: activeConversationId,
                }),
            });

            const data = response.data.data;

            setActiveConversationId(data.conversationId);

            const assistantMessage = {
                role: "assistant",
                content: data.answer,
                sources: data.sources || [],
            };

            setMessages((prev) => [...prev, assistantMessage]);

            await fetchConversations();
        } catch (error) {
            console.error("Failed to get AI response:", error);

            setError(
                error.response?.data?.message ||
                "Something went wrong while generating the answer. Please try again."
            );
        } finally {
            setIsSending(false);
        }
    };

    const handleInputKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSendMessage(event);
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

    const renderSources = (sources = []) => {
        if (!sources.length) return null;

        return (
            <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                    <BookOpen size={16} />
                    Referenced Resources
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                    {sources.map((source, index) => (
                        <div
                            key={source.resourceId || index}
                            className="rounded-lg border border-border bg-background p-3"
                        >
                            <div className="flex items-start gap-2">
                                <FileText size={17} className="mt-0.5 shrink-0 text-primary" />

                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-text-primary">
                                        {source.title || "Academic Resource"}
                                    </p>

                                    {source.college && (
                                        <p className="mt-1 text-xs text-text-secondary">
                                            {source.college}
                                        </p>
                                    )}

                                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-text-secondary">
                                        {source.category && <span>{source.category}</span>}

                                        {source.course && <span>• {source.course}</span>}

                                        {source.semester && (
                                            <span>• Semester {source.semester}</span>
                                        )}
                                    </div>

                                    {source.pages?.length > 0 && (
                                        <p className="mt-2 text-xs text-text-secondary">
                                            Pages: {source.pages.join(", ")}
                                        </p>
                                    )}

                                    {source.fileUrl && (
                                        <a
                                            href={source.fileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
                                        >
                                            View resource
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="flex h-[calc(100vh-9rem)] min-h-[550px] overflow-hidden rounded-xl border border-border bg-surface">
            {/* Conversation Sidebar */}
            <aside
                className={`${
                    isSidebarOpen ? "flex" : "hidden"
                } absolute inset-0 z-30 w-full flex-col border-r border-border bg-surface md:relative md:flex md:w-72 md:shrink-0`}
            >
                <div className="flex items-center justify-between border-b border-border p-4">
                    <div className="flex items-center gap-2">
                        <Bot size={22} className="text-primary" />
                        <h2 className="font-semibold text-text-primary">AI Assistant</h2>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsSidebarOpen(false)}
                        className="rounded-lg p-2 text-text-secondary hover:bg-background md:hidden"
                        aria-label="Close conversations"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-3">
                    <Button onClick={handleNewChat} className="w-full">
                        <Plus size={17} />
                        New Chat
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto px-3 pb-4">
                    <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                        Recent Conversations
                    </p>

                    {isLoadingConversations ? (
                        <div className="py-8">
                            <Loader size={25} text="Loading conversations..." />
                        </div>
                    ) : conversations.length === 0 ? (
                        <p className="px-2 py-4 text-sm text-text-secondary">
                            No conversations yet. Start a new chat!
                        </p>
                    ) : (
                        <div className="space-y-1">
                            {conversations.map((conversation) => (
                                <div
                                    key={conversation._id}
                                    className={`group flex items-center gap-1 rounded-lg transition-colors ${
                                        activeConversationId === conversation._id
                                            ? "bg-primary-soft"
                                            : "hover:bg-background"
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleSelectConversation(conversation._id)}
                                        className="min-w-0 flex-1 px-3 py-3 text-left"
                                    >
                                        <div className="flex items-center gap-2">
                                            <MessageSquare
                                                size={15}
                                                className="shrink-0 text-text-secondary"
                                            />

                                            <span className="truncate text-sm font-medium text-text-primary">
                                                {conversation.title || "New Conversation"}
                                            </span>
                                        </div>

                                        <p className="mt-1 pl-6 text-xs text-text-secondary">
                                            {formatDate(conversation.updatedAt)}
                                        </p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDeleteConversation(conversation._id)}
                                        className="mr-2 rounded-md p-2 text-text-secondary opacity-100 transition-colors hover:bg-red-50 hover:text-error md:opacity-0 md:group-hover:opacity-100"
                                        aria-label="Delete conversation"
                                        title="Delete conversation"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </aside>

            {/* Chat Area */}
            <section className="flex min-w-0 flex-1 flex-col">
                {/* Chat Header */}
                <header className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-6">
                    <button
                        type="button"
                        onClick={() => setIsSidebarOpen(true)}
                        className="rounded-lg p-2 text-text-secondary hover:bg-background md:hidden"
                        aria-label="Open conversations"
                    >
                        <Menu size={21} />
                    </button>

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-primary">
                        <Sparkles size={19} />
                    </div>

                    <div>
                        <h1 className="text-sm font-semibold text-text-primary">
                            Academic AI Assistant
                        </h1>
                        <p className="text-xs text-text-secondary">
                            Ask questions about your academic resources
                        </p>
                    </div>
                </header>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
                    {isLoadingMessages ? (
                        <div className="flex h-full items-center justify-center">
                            <Loader text="Loading conversation..." />
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-center">
                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                                <Bot size={34} />
                            </div>

                            <h2 className="text-xl font-bold text-text-primary sm:text-2xl">
                                How can I help you today?
                            </h2>

                            <p className="mt-2 max-w-md text-sm text-text-secondary">
                                Ask questions and get answers based on the academic resources
                                available in Academic Hub.
                            </p>

                            <div className="mt-6 grid w-full max-w-lg gap-3 sm:grid-cols-2">
                                {[
                                    "Explain a topic from my study materials",
                                    "Summarize an academic resource",
                                    "Help me understand a difficult concept",
                                    "Find relevant information in my resources",
                                ].map((suggestion) => (
                                    <button
                                        key={suggestion}
                                        type="button"
                                        onClick={() => setQuestion(suggestion)}
                                        className="rounded-xl border border-border bg-surface p-3 text-left text-sm text-text-secondary transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary"
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="mx-auto max-w-3xl space-y-6">
                            {messages.map((message, index) => (
                                <div
                                    key={message._id || index}
                                    className={`flex gap-3 ${
                                        message.role === "user"
                                            ? "flex-row-reverse"
                                            : "flex-row"
                                    }`}
                                >
                                    <div
                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                            message.role === "user"
                                                ? "bg-primary text-white"
                                                : "bg-primary-soft text-primary"
                                        }`}
                                    >
                                        {message.role === "user" ? (
                                            <User size={17} />
                                        ) : (
                                            <Bot size={18} />
                                        )}
                                    </div>

                                    <div
                                        className={`min-w-0 max-w-[88%] rounded-xl px-4 py-3 sm:max-w-[85%] ${
                                            message.role === "user"
                                                ? "bg-primary text-white"
                                                : "border border-border bg-surface text-text-primary"
                                        }`}
                                    >
                                        {message.role === "assistant" ? (
                                            <MarkdownRenderer content={message.content} />
                                        ) : (
                                            <div className="whitespace-pre-wrap break-words text-sm leading-6">
                                                {message.content}
                                            </div>
                                        )}

                                        {message.role === "assistant" &&
                                            renderSources(message.sources)}
                                    </div>
                                </div>
                            ))}

                            {isSending && (
                                <div className="flex items-start gap-3">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                                        <Bot size={18} />
                                    </div>

                                    <div className="rounded-xl border border-border bg-surface px-4 py-3">
                                        <Loader size={20} text="Thinking..." />
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mx-4 mb-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-error sm:mx-6">
                        {error}
                    </div>
                )}

                {/* Message Input */}
                <div className="border-t border-border bg-surface p-3 sm:p-4">
                    <form
                        onSubmit={handleSendMessage}
                        onKeyDown={handleInputKeyDown}
                        className="mx-auto flex max-w-3xl items-end gap-2"
                    >
                        <div className="flex-1">
                            <Textarea
                                name="question"
                                value={question}
                                onChange={(event) => setQuestion(event.target.value)}
                                placeholder="Ask your academic question..."
                                rows={2}
                                disabled={isSending || isLoadingMessages}
                                className="max-h-36 min-h-12 resize-none"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={!question.trim() || isSending || isLoadingMessages}
                            className="mb-0.5 h-11 w-11 shrink-0 px-0"
                            aria-label="Send message"
                        >
                            <Send size={18} />
                        </Button>
                    </form>

                    <p className="mt-2 text-center text-xs text-text-secondary">
                        AI-generated answers may not always be accurate. Verify important
                        information with the original resources.
                    </p>
                </div>
            </section>
        </div>
    );
};

export default AIAssistant;
