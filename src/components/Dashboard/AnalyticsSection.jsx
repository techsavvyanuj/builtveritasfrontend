import {
  CheckCircle2,
  FolderOpen,
  TrendingUp,
} from "lucide-react";
import { analyticsData } from "../../constants/Dashboard/AnalyticsData";
import { stepProgress } from "../../constants/Dashboard/StepProgress";
import { SummaryCards } from "./ConstructionFirm/SummaryCards";
import { ProjectWorkflowSection } from "./ProjectWorkflowSection";

export const AnalyticsSection = () => {
  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Analytics Stats - Now using SummaryCards component */}
      <SummaryCards 
        useRealData={true} 
      />

      {/* Project Workflow Status Section */}
      <div className="mb-8">
        <ProjectWorkflowSection />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Progress Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 animate-fade-in-up delay-300">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Project Progress Analytics
          </h3>
          <div className="space-y-4">
            {stepProgress.map((step, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      step.status === "completed"
                        ? "bg-green-500"
                        : step.status === "ongoing"
                        ? "bg-blue-500"
                        : "bg-gray-300"
                    }`}
                  ></div>
                  <span className="font-medium text-gray-900">{step.step}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full animate-progress-bar ${
                        step.status === "completed"
                          ? "bg-green-500"
                          : step.status === "ongoing"
                          ? "bg-blue-500"
                          : "bg-gray-400"
                      }`}
                      style={{ "--progress": `${step.progress}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-600 w-12">
                    {step.progress}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 animate-fade-in-up delay-400">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Performance Metrics
          </h3>
          <div className="space-y-14">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-3 relative">
                <svg
                  className="w-20 h-20 transform -rotate-90"
                  viewBox="0 0 36 36"
                >
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="3"
                    strokeDasharray={`${analyticsData.avgCompletion}, 100`}
                    className="animate-progress-bar"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-bold text-gray-900">
                    {analyticsData.avgCompletion}%
                  </span>
                </div>
              </div>
              <p className="text-sm font-medium text-gray-900">
                Avg Completion
              </p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-3 relative">
                <svg
                  className="w-20 h-20 transform -rotate-90"
                  viewBox="0 0 36 36"
                >
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="3"
                    strokeDasharray={`${analyticsData.onTimeDelivery}, 100`}
                    className="animate-progress-bar"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-bold text-gray-900">
                    {analyticsData.onTimeDelivery}%
                  </span>
                </div>
              </div>
              <p className="text-sm font-medium text-gray-900">
                On-Time Delivery
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
