import React from "react";
import type { ProgramFilters } from "../../types/program";

interface AdvancedSearchModalProps {
  isOpen: boolean;
  tempFilters: ProgramFilters;
  setTempFilters: (f: ProgramFilters) => void;
  onApply: () => void; // Apply tempFilters to global state and submit search
  onClose: () => void; // Cancel modal without changes
}

const AdvancedSearchModal: React.FC<AdvancedSearchModalProps> = ({
  isOpen,
  tempFilters,
  setTempFilters,
  onApply,
  onClose,
}) => {
  if (!isOpen) return null;

  const handleNumberChange = (key: keyof ProgramFilters) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const value = e.target.value;
    const num = Number(value);
    setTempFilters({ ...tempFilters, [key]: value === "" || isNaN(num) ? null : num });
  };

  const handleStringChange = (key: keyof ProgramFilters) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setTempFilters({ ...tempFilters, [key]: e.target.value === "" ? null : e.target.value });
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-3xl bg-gradient-to-r from-gray-50 to-white dark:from-base-200 dark:to-base-300 rounded-2xl border border-gray-300 dark:border-base-300 shadow-lg">
        
        {/* Search Input */}
        <div className="mb-3">
          <label className="block mb-1 text-sm text-gray-700 dark:text-gray-200">Program Name</label>
          <input
            type="text"
            value={tempFilters.program_name || ""}
            onChange={handleStringChange("program_name")}
            placeholder="Search programs..."
            className="input input-bordered w-full bg-white dark:bg-base-100 text-base-content dark:text-base-content focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
          />
        </div>

        {/* Degree Type */}
        <div className="mb-3">
          <label className="block mb-1 text-sm text-gray-700 dark:text-gray-200">Degree Type</label>
          <select
            value={tempFilters.degree_type || ""}
            onChange={handleStringChange("degree_type")}
            className="select select-bordered w-full bg-white dark:bg-base-100 text-base-content dark:text-base-content border-gray-300 dark:border-base-300 focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
          >
            <option value="">Any</option>
            <option value="Bachelor's Degree">Bachelor's Degree</option>
            <option value="Associate's Degree">Associate's Degree</option>
            <option value="Undergraduate Certificate or Diploma">Undergraduate Certificate or Diploma</option>
            <option value="Master's Degree">Master's Degree</option>
            <option value="Graduate/Professional Certificate">Graduate/Professional Certificate</option>
            <option value="Doctoral Degree">Doctoral Degree</option>
            <option value="First Professional Degree">First Professional Degree</option>
            <option value="Post-baccalaureate Certificate">Post-baccalaureate Certificate</option>
          </select>
        </div>

        {/* University Name */}
        <div className="mb-3">
          <label className="block mb-1 text-sm text-gray-700 dark:text-gray-200">University Name</label>
          <input
            type="text"
            value={tempFilters.university_name || ""}
            onChange={handleStringChange("university_name")}
            placeholder="Any"
            className="input input-bordered w-full bg-white dark:bg-base-100 text-base-content dark:text-base-content border-gray-300 dark:border-base-300 focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
          />
        </div>

        {/* Department */}
        <div className="mb-3">
          <label className="block mb-1 text-sm text-gray-700 dark:text-gray-200">Department</label>
          <input
            type="text"
            value={tempFilters.department || ""}
            onChange={handleStringChange("department")}
            placeholder="Any"
            className="input input-bordered w-full bg-white dark:bg-base-100 text-base-content dark:text-base-content border-gray-300 dark:border-base-300 focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
          />
        </div>

        {/* Numeric Filters */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {[
            { key: "tuition", label: "Tuition" },
            { key: "gpa", label: "GPA" },
            { key: "sat", label: "SAT" },
            { key: "act", label: "ACT" },
            { key: "lsat", label: "LSAT" },
            { key: "mcat", label: "MCAT" },
            { key: "gmat", label: "GMAT" },
            { key: "dat", label: "DAT" },
            { key: "recommendation_letter", label: "Recommendation Letters" },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block mb-1 text-sm text-gray-700 dark:text-gray-200">{label}</label>
              <input
                type="number"
                min="0"
                value={(tempFilters as any)[key] ?? ""}
                onChange={handleNumberChange(key as keyof ProgramFilters)}
                placeholder="Any"
                className="input input-bordered w-full bg-white dark:bg-base-100 text-base-content dark:text-base-content border-gray-300 dark:border-base-300 focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
              />
            </div>
          ))}
        </div>

        {/* Sorting and Pagination */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block mb-1 text-sm text-gray-700 dark:text-gray-200">Per Page</label>
            <select
              value={tempFilters.per_page || 20}
              onChange={handleNumberChange("per_page")}
              className="select select-bordered w-full bg-white dark:bg-base-100 text-base-content dark:text-base-content border-gray-300 dark:border-base-300 focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20 </option>
              <option value="50">50</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 text-sm text-gray-700 dark:text-gray-200">Sort By</label>
            <select
              value={tempFilters.sort_by || "program_name"}
              onChange={handleStringChange("sort_by")}
              className="select select-bordered w-full bg-white dark:bg-base-100 text-base-content dark:text-base-content border-gray-300 dark:border-base-300 focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
            >
              <option value="program_name">Program Name </option>
              <option value="degree_type">Degree Type</option>
              <option value="department">Department</option>
              <option value="tuition">Tuition</option>
              <option value="gpa">GPA</option>
              <option value="sat">SAT</option>
              <option value="act">ACT</option>
              <option value="lsat">LSAT</option>
              <option value="mcat">MCAT</option>
              <option value="gmat">GMAT</option>
              <option value="dat">DAT</option>
              <option value="recommendation_letter">Recommendation Letters</option>
              <option value="university_name">University</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 text-sm text-gray-700 dark:text-gray-200">Order</label>
            <select
              value={tempFilters.order || "asc"}
              onChange={handleStringChange("order")}
              className="select select-bordered w-full bg-white dark:bg-base-100 text-base-content dark:text-base-content border-gray-300 dark:border-base-300 focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-500 transition"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="modal-action">
          <button className="btn btn-primary" onClick={onApply}>
            Apply
          </button>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdvancedSearchModal;
