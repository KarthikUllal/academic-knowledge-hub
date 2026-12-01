
import { X } from "lucide-react";

import Button from "../../common/Button";
import Select from "../../common/Select";

const CreatePostModal = ({
    formData,
    formError,
    creating,
    categoryOptions,
    onChange,
    onSubmit,
    onClose,
}) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto w-full max-w-2xl rounded-2xl bg-surface p-5 shadow-xl sm:p-6">

                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-text-primary">
                            Create a Post
                        </h2>

                        <p className="mt-1 text-sm text-text-secondary">
                            Share a question or start a discussion.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-text-secondary hover:bg-background"
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={onSubmit} className="space-y-4">

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-text-primary">
                            Post Type
                        </label>

                        <Select
                            name="type"
                            value={formData.type}
                            onChange={onChange}
                            options={[
                                { label: "Question", value: "question" },
                                { label: "Discussion", value: "discussion" },
                            ]}
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-text-primary">
                            Title
                        </label>

                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={onChange}
                            placeholder="Enter a clear title"
                            maxLength={150}
                            required
                            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-text-primary">
                            Description
                        </label>

                        <textarea
                            name="content"
                            value={formData.content}
                            onChange={onChange}
                            placeholder="Explain your question or share your thoughts..."
                            rows={5}
                            required
                            className="w-full resize-y rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-text-primary">
                            Category
                        </label>

                        <Select
                            name="category"
                            value={formData.category}
                            onChange={onChange}
                            options={categoryOptions}
                            placeholder="Choose a category"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-text-primary">
                            Tags
                        </label>

                        <input
                            type="text"
                            name="tags"
                            value={formData.tags}
                            onChange={onChange}
                            placeholder="React, JavaScript, MongoDB"
                            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />

                        <p className="mt-1 text-xs text-text-secondary">
                            Separate multiple tags with commas.
                        </p>
                    </div>

                    {formError && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-error">
                            {formError}
                        </p>
                    )}

                    <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={creating}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={creating}
                        >
                            {creating ? "Publishing..." : "Publish Post"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreatePostModal;
