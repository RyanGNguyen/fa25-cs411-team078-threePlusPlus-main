import React from "react";
import { ChartBarIcon } from "@heroicons/react/24/outline";
import type { ProgramStatsResponse } from "../../../../types/application";

interface ProgramStatsProps {
  statsData: ProgramStatsResponse | undefined;
  isLoading: boolean;
  error: Error | null;
}

const ProgramStats: React.FC<ProgramStatsProps> = ({
  statsData,
  isLoading,
  error,
}) => {
  if (isLoading) {
    return (
      <div className="card bg-base-200 mb-4">
        <div className="card-body">
          <div className="flex justify-center py-4">
            <span className="loading loading-spinner loading-md"></span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error text-sm py-2 mb-4">
        <span>Failed to load program statistics</span>
      </div>
    );
  }

  if (!statsData) {
    return null;
  }

  const { stats, metrics } = statsData;

  return (
    <div className="card bg-base-200 mb-4">
      <div className="card-body">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg text-green-600 dark:text-green-200">
            <ChartBarIcon className="w-5 h-5" />
          </div>
          <h4 className="card-title text-base">Program Statistics</h4>
        </div>

        {/* Application Status Breakdown */}
        <div className="bg-gray-50 dark:bg-base-300 p-3 rounded-lg mb-3">
          <h5 className="font-semibold text-sm mb-2">{stats.program_name}</h5>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-500 dark:text-gray-400">Considering:</span>
              <span className="ml-1 font-semibold">{stats.num_considering}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Applied:</span>
              <span className="ml-1 font-semibold">{stats.num_applied}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Admitted:</span>
              <span className="ml-1 font-semibold">{stats.num_admitted}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Committed:</span>
              <span className="ml-1 font-semibold">{stats.num_committed}</span>
            </div>
          </div>

          {/* Acceptance and Yield Rates */}
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500 dark:text-gray-400">Acceptance Rate:</span>
              <span className="font-semibold">
                {stats.acceptance_rate
                  ? `${(stats.acceptance_rate * 100).toFixed(1)}%`
                  : "N/A"}
              </span>
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span className="text-gray-500 dark:text-gray-400">Yield Rate:</span>
              <span className="font-semibold">
                {stats.yield_rate
                  ? `${(stats.yield_rate * 100).toFixed(1)}%`
                  : "N/A"}
              </span>
            </div>
          </div>
        </div>

        {/* Numeric Metrics */}
        {metrics.length > 0 && (
          <div className="space-y-2">
            <h5 className="font-semibold text-sm">
              Admitted Student Stats (24 months)
            </h5>
            {metrics.map((metric) => (
              <div
                key={metric.metric_name}
                className="bg-gray-50 dark:bg-base-300 p-2 rounded"
              >
                <div className="font-medium text-xs mb-1">
                  {metric.metric_name}
                </div>
                <div className="grid grid-cols-3 gap-1 text-xs">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">
                      Avg:
                    </span>
                    <span className="ml-1 font-semibold">
                      {metric.avg_val?.toFixed(2) ?? "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">
                      Median:
                    </span>
                    <span className="ml-1 font-semibold">
                      {metric.median_val?.toFixed(2) ?? "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">
                      Range:
                    </span>
                    <span className="ml-1 font-semibold">
                      {metric.min_val && metric.max_val
                        ? `${metric.min_val.toFixed(1)}-${metric.max_val.toFixed(1)}`
                        : "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgramStats;
