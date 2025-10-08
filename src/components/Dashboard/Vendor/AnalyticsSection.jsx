import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  Package,
  BarChart3,
  Calendar,
  DollarSign,
  Target,
  Activity,
  Plus,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import ModalProjectAnalytics from "./ModalProjectAnalytics";
import ProjectPlanForm from "./ProjectPlanForm";
import { vendorAnalyticsService } from "../../../services/vendorAnalytics.service";

const Analytics = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [showProjectPlanForm, setShowProjectPlanForm] = useState(false);
  const [selectedProjectForPlan, setSelectedProjectForPlan] = useState(null);
  const [vendorProjects, setVendorProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [projectPlans, setProjectPlans] = useState({});
  const [plansLoading, setPlansLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch vendor projects on component mount
  useEffect(() => {
    fetchVendorProjects();
  }, []);

  const fetchVendorProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await vendorAnalyticsService.getVendorProjects();
      
      // Handle the specific API response structure: { status, message, data: { projects: [...] } }
      const projects = response?.data?.projects || [];
      
      // Validate response
      if (!Array.isArray(projects)) {
        throw new Error('Invalid projects data format received from server');
      }
      
      setVendorProjects(projects);
      
      // Fetch project plans for each project with loading state
      if (projects.length > 0) {
        setPlansLoading(true);
        const plans = {};
        
        // Use Promise.allSettled for parallel fetching
        const planPromises = projects.map(async (project) => {
          try {
            const plansResponse = await vendorAnalyticsService.getProjectPlans(project._id);
            const projectPlans = plansResponse?.data?.docs || plansResponse?.data || [];
            return { projectId: project._id, plan: projectPlans.length > 0 ? projectPlans[0] : null };
          } catch (error) {
            console.error(`Error fetching plans for project ${project._id}:`, error);
            return { projectId: project._id, plan: null };
          }
        });

        const planResults = await Promise.allSettled(planPromises);
        planResults.forEach((result) => {
          if (result.status === 'fulfilled') {
            plans[result.value.projectId] = result.value.plan;
          }
        });
        
        setProjectPlans(plans);
        setPlansLoading(false);
      }
    } catch (error) {
      console.error('Error fetching vendor projects:', error);
      setError(error.message || 'Failed to fetch vendor projects');
      setVendorProjects([]);
      setProjectPlans({});
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProjectPlan = (project) => {
    setSelectedProjectForPlan(project);
    setShowProjectPlanForm(true);
  };

  const handlePlanSubmitted = () => {
    // Refresh projects and plans after plan submission
    fetchVendorProjects();
  };


  const projectAnalytics = [
    {
      id: "1",
      name: "Downtown Commercial Complex",
      totalBudget: 2500000,
      usedBudget: 1625000,
      progress: 65,
      efficiency: 92,
      materialsUsed: 78,
      timeline: "8 months",
      status: "in-progress",
    },
    {
      id: "2",
      name: "Residential Housing Development",
      totalBudget: 1800000,
      usedBudget: 1800000,
      progress: 100,
      efficiency: 96,
      materialsUsed: 100,
      timeline: "12 months",
      status: "completed",
    },
    {
      id: "3",
      name: "City Bridge Renovation",
      totalBudget: 950000,
      usedBudget: 285000,
      progress: 30,
      efficiency: 78,
      materialsUsed: 35,
      timeline: "6 months",
      status: "hold",
    },
    {
      id: "4",
      name: "Shopping Mall Extension",
      totalBudget: 3200000,
      usedBudget: 1440000,
      progress: 45,
      efficiency: 88,
      materialsUsed: 52,
      timeline: "10 months",
      status: "in-progress",
    },
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "in-progress":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "hold":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // Analytics will be fetched from backend
  const totalRevenue = 0;
  const totalItemsSold = 0;
  const averageGrowth = 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      {/* <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Analytics Dashboard
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Track performance, sales, and project analytics
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-lg">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <span className="text-blue-900 font-medium">
                  Revenue: {formatCurrency(totalRevenue)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div> */}

      <div className="max-w-7xl mx-auto py-4">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Revenue
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totalRevenue)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Package className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Items Sold</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalItemsSold.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Growth</p>
                <p className="text-2xl font-bold text-gray-900">
                  {averageGrowth.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-orange-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Active Projects
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {
                    projectAnalytics.filter((p) => p.status === "in-progress")
                      .length
                  }
                </p>
              </div>
            </div>
          </div>
        </div>


        {/* Project Analytics */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Project Analytics
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Detailed performance analysis for each project
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">
                  Performance Overview
                </span>
              </div>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Loading projects...</span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <AlertCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Projects</h3>
                <p className="text-red-600 mb-4">{error}</p>
                <button 
                  onClick={fetchVendorProjects}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : !Array.isArray(vendorProjects) || vendorProjects.length === 0 ? (
              <div className="text-center py-8">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Projects Found</h3>
                <p className="text-gray-500">You don't have any accepted projects yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {(Array.isArray(vendorProjects) ? vendorProjects : []).map((project) => (
                <div
                  key={project._id}
                  className="bg-gray-50 rounded-lg p-6 hover:shadow-md transition-shadow duration-200 border border-gray-100"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {project.title}
                        </h3>
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                            project.status?.current || project.status
                          )}`}
                        >
                          {(project.status?.current || project.status)?.replace("-", " ")}
                        </span>
                      </div>

                              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
                        <div className="bg-white p-3 rounded-lg">
                          <div className="flex items-center space-x-2 mb-1">
                            <DollarSign className="w-4 h-4 text-blue-600" />
                            <span className="text-sm text-gray-600">
                              Budget
                            </span>
                          </div>
                          <p className="font-bold text-gray-900">
                            {formatCurrency(project.budget?.range?.max || 0)}
                          </p>
                          <p className="text-xs text-gray-500">
                            Total Budget
                          </p>
                        </div>
                                <div className="bg-white p-3 rounded-lg">
                                  <div className="flex items-center space-x-2 mb-1">
                                    <Target className="w-4 h-4 text-green-600" />
                                    <span className="text-sm text-gray-600">
                                      Bid Status
                                    </span>
                                  </div>
                                  <p className={`font-bold ${
                                    project.vendorBid?.status?.current === 'ACCEPTED' ? 'text-green-600' :
                                    project.vendorBid?.status?.current === 'PENDING' ? 'text-yellow-600' :
                                    project.vendorBid?.status?.current === 'REJECTED' ? 'text-red-600' :
                                    'text-gray-600'
                                  }`}>
                                    {project.vendorBid?.status?.current || 'No Bid'}
                                  </p>
                                </div>
                        <div className="bg-white p-3 rounded-lg">
                          <div className="flex items-center space-x-2 mb-1">
                            <Calendar className="w-4 h-4 text-purple-600" />
                            <span className="text-sm text-gray-600">
                              Duration
                            </span>
                          </div>
                          <p className="font-bold text-purple-600">
                            {project.timeline?.expectedDuration?.value} {project.timeline?.expectedDuration?.unit}
                          </p>
                        </div>
                                <div className="bg-white p-3 rounded-lg">
                                  <div className="flex items-center space-x-2 mb-1">
                                    <Package className="w-4 h-4 text-orange-600" />
                                    <span className="text-sm text-gray-600">
                                      Type
                                    </span>
                                  </div>
                                  <p className="font-bold text-orange-600">
                                    {project.projectType}
                                  </p>
                                </div>
                                {project.vendorBid && (
                                  <div className="bg-white p-3 rounded-lg">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <DollarSign className="w-4 h-4 text-blue-600" />
                                      <span className="text-sm text-gray-600">
                                        Your Bid
                                      </span>
                                    </div>
                                    <p className="font-bold text-blue-600">
                                      {formatCurrency(project.vendorBid.proposedCost?.total || 0)}
                                    </p>
                                  </div>
                                )}
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-gray-600">
                            Project Completion
                          </span>
                          <span className="font-medium text-blue-600">
                            {project.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${project.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                            <div className="flex items-center space-x-2">
                              {plansLoading && (
                                <div className="flex items-center px-4 py-2 text-gray-500">
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400 mr-2"></div>
                                  <span className="text-sm">Loading plans...</span>
                                </div>
                              )}
                              {!plansLoading && project.vendorBid?.status?.current === 'ACCEPTED' && (
                                <>
                                  {!projectPlans[project._id] && (
                                    <button
                                      onClick={() => handleSubmitProjectPlan(project)}
                                      className="flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors duration-200"
                                    >
                                      <Plus className="w-4 h-4 mr-2" />
                                      Submit Plan
                                    </button>
                                  )}
                                  {projectPlans[project._id] && (
                                    <>
                                      {projectPlans[project._id].status === 'submitted' && (
                                        <button
                                          className="flex items-center px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-lg cursor-not-allowed opacity-75"
                                        >
                                          <Clock className="w-4 h-4 mr-2" />
                                          Plan Submitted
                                        </button>
                                      )}
                                      {projectPlans[project._id].status === 'approved' && (
                                        <button
                                          className="flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg cursor-not-allowed opacity-75"
                                        >
                                          <CheckCircle className="w-4 h-4 mr-2" />
                                          Plan Approved
                                        </button>
                                      )}
                                      {projectPlans[project._id].status === 'rejected' && (
                                        <button
                                          onClick={() => handleSubmitProjectPlan(project)}
                                          className="flex items-center px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 transition-colors duration-200"
                                        >
                                          <Plus className="w-4 h-4 mr-2" />
                                          Resubmit Plan
                                        </button>
                                      )}
                                      {projectPlans[project._id].status === 'revision_requested' && (
                                        <button
                                          onClick={() => handleSubmitProjectPlan(project)}
                                          className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
                                        >
                                          <Plus className="w-4 h-4 mr-2" />
                                          Revise Plan
                                        </button>
                                      )}
                                    </>
                                  )}
                                </>
                              )}
                              {project.vendorBid?.status?.current === 'PENDING' && (
                                <button
                                  className="flex items-center px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-lg cursor-not-allowed opacity-75"
                                >
                                  <Clock className="w-4 h-4 mr-2" />
                                  Bid Pending
                                </button>
                              )}
                              {project.vendorBid?.status?.current === 'REJECTED' && (
                                <button
                                  className="flex items-center px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg cursor-not-allowed opacity-75"
                                >
                                  <AlertCircle className="w-4 h-4 mr-2" />
                                  Bid Rejected
                                </button>
                              )}
                              <button
                                onClick={() => setSelectedProject(project)}
                                className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
                              >
                                <BarChart3 className="w-4 h-4 mr-2" />
                                View Details
                              </button>
                            </div>
                  </div>
                </div>
              ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedProject && (
        <ModalProjectAnalytics
          project={projectAnalytics.find((p) => p.id === selectedProject.id)}
          onClose={() => setSelectedProject(null)}
        />
      )}

      {/* Project Plan Form Modal */}
      {showProjectPlanForm && selectedProjectForPlan && (
        <ProjectPlanForm
          project={selectedProjectForPlan}
          onClose={() => {
            setShowProjectPlanForm(false);
            setSelectedProjectForPlan(null);
          }}
          onSuccess={handlePlanSubmitted}
        />
      )}
    </div>
  );
};

export default Analytics;
