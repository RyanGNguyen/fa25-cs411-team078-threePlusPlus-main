import React, { useState } from "react";
import SearchBar from "./SearchBar";
import ResultsDisplay from "./ResultsDisplay";
import AdvancedSearchModal from "./AdvancedSearchModal";

import { useQueryPrograms } from "../../hooks/useQueryPrograms";
import { usePagination } from "../../hooks/usePagination";

const SearchProgramsPage: React.FC = () => {
  const {
    programs,
    metadata,
    filters,
    setFilters,
    isFetching,
    submitSearch,
    applyFiltersToURL,
  } = useQueryPrograms();

  const {
    curPage,
    totalPages,
    visiblePages,
    goToPage,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
  } = usePagination({ filters, setFilters, metadata });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tempFilters, setTempFilters] = useState(filters);

  const openModal = () => {
    setTempFilters(filters);
    setIsModalOpen(true);
  };

  const handleSubmitSearch = () => {
    setFilters(tempFilters);
    submitSearch();
    applyFiltersToURL();
  };

  const handleApply = () => {
    handleSubmitSearch();
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="max-w-3xl mx-auto p-6 font-sans">
      <div className="flex gap-2 mb-4">
        <SearchBar
          value={tempFilters.program_name || ""}
          onChange={(value) => setTempFilters({ ...tempFilters, program_name: value || null })}
          onSubmit={handleSubmitSearch}
        />
        <button
          type="button"
          onClick={openModal}
          className="px-4 py-2 rounded-full border border-gray-300 bg-gray-100 dark:bg-base-200 cursor-pointer hover:bg-gray-200 dark:hover:bg-base-300 transition"
        >
          Advanced Search
        </button>
      </div>

      <AdvancedSearchModal
        isOpen={isModalOpen}
        tempFilters={tempFilters}
        setTempFilters={setTempFilters}
        onApply={handleApply}
        onClose={handleCancel}
      />

      <ResultsDisplay programs={programs} isFetching={isFetching} />

      {!isFetching && metadata && (
        <div className="flex justify-center mt-6">
          <div className="join">
            <button className="join-item btn btn-sm" onClick={firstPage} disabled={curPage === 1}>
              « First
            </button>
            <button className="join-item btn btn-sm" onClick={prevPage} disabled={curPage === 1}>
              ‹ Prev
            </button>

            {visiblePages.map((pageNum, idx) =>
              typeof pageNum === "number" ? (
                <button
                  key={idx}
                  className={`join-item btn btn-sm ${pageNum === curPage ? "btn-active" : ""}`}
                  onClick={() => goToPage(pageNum)}
                >
                  {pageNum}
                </button>
              ) : (
                <span key={idx} className="join-item btn btn-sm cursor-default opacity-50">
                  {pageNum}
                </span>
              )
            )}

            <button className="join-item btn btn-sm" onClick={nextPage} disabled={curPage === totalPages}>
              Next ›
            </button>
            <button className="join-item btn btn-sm" onClick={lastPage} disabled={curPage === totalPages}>
              Last »
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchProgramsPage;