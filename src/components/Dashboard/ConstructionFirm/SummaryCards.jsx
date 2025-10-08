import { useMemo, useState, useEffect } from "react";
import { projects } from "../../../constants/Dashboard/Projects";
import { analyticsService } from "../../../services/analytics.service";
import {
  CircleCheckBig,
  HardHat,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";

export const SummaryCards = ({ useRealData = false }) => {
  const [realTimeStats, setRealTimeStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch real-time data if useRealData is true
  useEffect(() => {
    if (useRealData) {
      setLoading(true);
      analyticsService.getClientAnalytics()
        .then(analytics => {
          setRealTimeStats({
            total: analytics.totalProjects,
            active: analytics.activeProjects,
            completed: analytics.completedProjects,
            onHold: analytics.onHoldProjects
          });
        })
        .catch(error => {
          // Show error state instead of falling back to static data
          setRealTimeStats({
            total: 0,
            active: 0,
            completed: 0,
            onHold: 0,
            error: true
          });
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [useRealData]);

  // Calculate summary statistics based on proper categorization
  const stats = useMemo(() => {
    // Use real-time data if available, otherwise use static data
    if (realTimeStats) {
      return realTimeStats;
    }

    const total = projects.length;
    
    // Active Projects = IN_PROGRESS status
    const active = projects.filter((p) => p.status === "In Progress").length;
    
    // Completed = COMPLETED status
    const completed = projects.filter((p) => p.status === "Completed").length;
    
    // On Hold = OPEN (published but not bid) OR ON_HOLD status
    const onHold = projects.filter((p) => 
      p.status === "On Hold" || 
      p.status === "Open" || 
      p.status === "Draft"
    ).length;

    const staticStats = { total, active, completed, onHold };
    return staticStats;
  }, [realTimeStats, useRealData, loading]);

  // Show message if no projects found
  if (useRealData && realTimeStats && realTimeStats.total === 0 && !realTimeStats.error) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 mb-8 text-center">
        <div className="text-gray-500 mb-4">
          <HardHat className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Projects Found</h3>
          <p className="text-gray-500">You haven't created any projects yet. Start by creating your first project!</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Create Project
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow animate-fade-in-up">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Total Projects</p>
            <p className="text-2xl font-bold text-gray-900">
              {loading ? '...' : (stats?.total || 0)}
            </p>
          </div>
          <div className="p-3 bg-purple-100 rounded-lg">
            <HardHat className="h-6 w-6 text-purple-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow animate-fade-in-up delay-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Active Projects</p>
            <p className="text-2xl font-bold text-blue-600">
              {loading ? '...' : (stats?.active || 0)}
            </p>
          </div>
          <div className="p-3 bg-blue-100 rounded-lg">
            <TrendingUp className="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow animate-fade-in-up delay-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Completed</p>
            <p className="text-2xl font-bold text-green-600">
              {loading ? '...' : (stats?.completed || 0)}
            </p>
          </div>
          <div className="p-3 bg-green-100 rounded-lg">
            <CircleCheckBig className="h-6 w-6 text-green-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow animate-fade-in-up delay-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">On Hold</p>
            <p className="text-2xl font-bold text-orange-600">
              {loading ? '...' : (stats?.onHold || 0)}
            </p>
          </div>
          <div className="p-3 bg-orange-100 rounded-lg">
            <TriangleAlert className="h-6 w-6 text-orange-600" />
          </div>
        </div>
      </div>
    </div>
  );
};
