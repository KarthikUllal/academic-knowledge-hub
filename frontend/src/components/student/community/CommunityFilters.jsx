
import { RefreshCw } from "lucide-react";

import Card from "../../common/Card";
import SearchBar from "../../common/SearchBar";
import Select from "../../common/Select";
import Tabs from "../../common/Tabs";

const CommunityFilters = ({
    search,
    onSearchChange,
    onSearch,
    tabs,
    activeTab,
    onTabChange,
    category,
    onCategoryChange,
    categoryOptions,
    totalPosts,
    onReset,
}) => {
    return (
        <>
            <Card>
                <h2 className="mb-3 font-semibold text-text-primary">
                    Find a discussion
                </h2>

                <SearchBar
                    value={search}
                    onChange={onSearchChange}
                    onSubmit={onSearch}
                    placeholder="Search questions and discussions..."
                />
            </Card>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <Tabs
                        tabs={tabs}
                        activeTab={activeTab}
                        onChange={onTabChange}
                    />
                </div>

                <div className="w-full sm:w-52">
                    <Select
                        name="category"
                        value={category}
                        onChange={onCategoryChange}
                        options={categoryOptions}
                        placeholder="All Categories"
                    />
                </div>
            </div>

            <div className="flex items-center justify-between">
                <p className="text-sm text-text-secondary">
                    {totalPosts} {totalPosts === 1 ? "post" : "posts"} found
                </p>

                <button
                    type="button"
                    onClick={onReset}
                    className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                    <RefreshCw size={14} />
                    Reset filters
                </button>
            </div>
        </>
    );
};

export default CommunityFilters;
