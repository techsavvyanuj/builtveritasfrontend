import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  Clock, 
  FileText, 
  Upload, 
  BarChart3, 
  AlertTriangle,
  Calendar,
  TrendingUp,
  Users,
  Target,
  MapPin,
  IndianRupee,
  Eye,
  MoreVertical,
  Pause
} from 'lucide-react';
import { analyticsService } from '../../services/analytics.service';
import { vendorProjectPlanAPI } from '../../services/vendorProjectPlan.service';
import ProjectPlanViewModal from './ProjectPlanViewModal';

export const ProjectWorkflowSection = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPlanModal, setShowPlanModal] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const analytics = await analyticsService.getClientAnalytics();
      
      // Validate analytics data
      if (!analytics || typeof analytics !== 'object') {
        throw new Error('Invalid analytics data received');
      }
      
      const projects = analytics.projects || [];
      if (!Array.isArray(projects)) {
        throw new Error('Projects data is not an array');
      }
      
      setProjects(projects);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects([]);
      // You could add a toast notification here
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPlan = async (projectId) => {
    try {
      await vendorProjectPlanAPI.requestPlan(projectId);
      alert('Project plan request sent to vendor successfully!');
      // Optionally refresh the projects to show updated status
      fetchProjects();
    } catch (error) {
      console.error('Error requesting project plan:', error);
      alert('Failed to send project plan request. Please try again.');
    }
  };

  const handleRequestProgressUpdate = async (projectId) => {
    try {
      await vendorProjectPlanAPI.requestProgressUpdate(projectId);
      alert('Progress update request sent to vendor successfully!');
    } catch (error) {
      console.error('Error requesting progress update:', error);
      alert('Failed to send progress update request. Please try again.');
    }
  };

  const handleApprovePlan = async (projectId) => {
    try {
      // Find the project plan for this project
      const project = projects.find(p => p._id === projectId);
      if (project?.projectPlan) {
        await vendorProjectPlanAPI.updatePlanStatus(
          project.projectPlan._id, 
          'approved', 
          'Plan approved by client',
          'Project plan looks good, approved for execution'
        );
        alert('Project plan approved successfully!');
        fetchProjects(); // Refresh to show updated status
      } else {
        alert('No project plan found for this project');
      }
    } catch (error) {
      console.error('Error approving project plan:', error);
      alert('Failed to approve project plan. Please try again.');
    }
  };

  const handleRejectPlan = async (projectId) => {
    try {
      // Find the project plan for this project
      const project = projects.find(p => p._id === projectId);
      if (project?.projectPlan) {
        const feedback = prompt('Please provide feedback for rejecting this plan:');
        if (feedback) {
          await vendorProjectPlanAPI.updatePlanStatus(
            project.projectPlan._id, 
            'rejected', 
            feedback,
            'Plan rejected by client'
          );
          alert('Project plan rejected successfully!');
          fetchProjects(); // Refresh to show updated status
        }
      } else {
        alert('No project plan found for this project');
      }
    } catch (error) {
      console.error('Error rejecting project plan:', error);
      alert('Failed to reject project plan. Please try again.');
    }
  };

  const handleViewPlan = (project) => {
    if (project?.projectPlan) {
      setSelectedPlan(project.projectPlan);
      setShowPlanModal(true);
    } else {
      alert('No project plan found for this project');
    }
  };

  const handleApprovePlanFromModal = async (planId) => {
    try {
      await vendorProjectPlanAPI.updatePlanStatus(
        planId, 
        'approved', 
        'Plan approved by client',
        'Project plan looks good, approved for execution'
      );
      alert('Project plan approved successfully!');
      setShowPlanModal(false);
      setSelectedPlan(null);
      fetchProjects(); // Refresh to show updated status
    } catch (error) {
      console.error('Error approving project plan:', error);
      alert('Failed to approve project plan. Please try again.');
    }
  };

  const handleRejectPlanFromModal = async (planId) => {
    try {
      const feedback = prompt('Please provide feedback for rejecting this plan:');
      if (feedback) {
        await vendorProjectPlanAPI.updatePlanStatus(
          planId, 
          'rejected', 
          feedback,
          'Plan rejected by client'
        );
        alert('Project plan rejected successfully!');
        setShowPlanModal(false);
        setSelectedPlan(null);
        fetchProjects(); // Refresh to show updated status
      }
    } catch (error) {
      console.error('Error rejecting project plan:', error);
      alert('Failed to reject project plan. Please try again.');
    }
  };

  const getProjectWorkflowStatus = (project) => {
    const status = project.status?.current || project.status;
    const hasAcceptedBid = project.acceptedBid || project.vendorSelected;
    const hasProjectPlan = project.projectPlan; // Check if project has a plan
    
    if (status === 'COMPLETED') {
      return {
        phase: 'completed',
        title: 'Project Completed',
        description: 'All phases completed successfully',
        icon: <CheckCircle className="w-5 h-5 text-green-600" />,
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200'
      };
    }
    
    if (status === 'IN_PROGRESS') {
      if (hasAcceptedBid) {
        if (hasProjectPlan) {
          // Check project plan status
          const planStatus = hasProjectPlan.status;
          if (planStatus === 'approved') {
            return {
              phase: 'tracking',
              title: 'Progress Tracking Active',
              description: 'AI-powered progress monitoring in progress',
              icon: <BarChart3 className="w-5 h-5 text-blue-600" />,
              color: 'text-blue-600',
              bgColor: 'bg-blue-50',
              borderColor: 'border-blue-200'
            };
          } else if (planStatus === 'submitted') {
            return {
              phase: 'planning',
              title: 'Project Plan Submitted',
              description: 'Vendor has submitted project plan, awaiting your approval',
              icon: <FileText className="w-5 h-5 text-yellow-600" />,
              color: 'text-yellow-600',
              bgColor: 'bg-yellow-50',
              borderColor: 'border-yellow-200'
            };
          } else if (planStatus === 'rejected') {
            return {
              phase: 'planning',
              title: 'Project Plan Rejected',
              description: 'Project plan was rejected, vendor needs to resubmit',
              icon: <AlertTriangle className="w-5 h-5 text-red-600" />,
              color: 'text-red-600',
              bgColor: 'bg-red-50',
              borderColor: 'border-red-200'
            };
          } else {
            return {
              phase: 'planning',
              title: 'Project Plan Under Review',
              description: 'Project plan is being reviewed',
              icon: <Clock className="w-5 h-5 text-orange-600" />,
              color: 'text-orange-600',
              bgColor: 'bg-orange-50',
              borderColor: 'border-orange-200'
            };
          }
        } else {
          return {
            phase: 'planning',
            title: 'Awaiting Vendor Plan',
            description: 'Waiting for detailed project plan from vendor',
            icon: <FileText className="w-5 h-5 text-orange-600" />,
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
            borderColor: 'border-orange-200'
          };
        }
      } else {
        return {
          phase: 'planning',
          title: 'Awaiting Vendor Plan',
          description: 'Waiting for detailed project plan from vendor',
          icon: <FileText className="w-5 h-5 text-orange-600" />,
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200'
        };
      }
    }
    
    
    return {
      phase: 'draft',
      title: 'Project Draft',
      description: 'Project is being prepared',
      icon: <Clock className="w-5 h-5 text-gray-600" />,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
      borderColor: 'border-gray-200'
    };
  };

  const getNextSteps = (workflowStatus) => {
    switch (workflowStatus.phase) {
      case 'planning':
        if (workflowStatus.title === 'Project Plan Submitted') {
          return [
            'Review the submitted project plan',
            'Approve or request revisions',
            'Provide feedback to vendor'
          ];
        } else if (workflowStatus.title === 'Project Plan Rejected') {
          return [
            'Wait for vendor to resubmit plan',
            'Review revised plan when received',
            'Provide clear feedback on requirements'
          ];
        } else if (workflowStatus.title === 'Project Plan Under Review') {
          return [
            'Project plan is being reviewed',
            'Wait for review completion',
            'Check back for updates'
          ];
        } else {
          return [
            'Vendor will submit detailed project plan',
            'AI will analyze plan for feasibility',
            'Progress tracking will begin automatically'
          ];
        }
      case 'tracking':
        return [
          'Vendor provides weekly progress updates',
          'AI compares progress with original plan',
          'Real-time analytics and alerts'
        ];
      case 'completed':
        return [
          'Project successfully completed',
          'Final analytics report available',
          'Vendor performance evaluation'
        ];
      default:
        return [
          'Complete project details',
          'Publish project for bidding',
          'Wait for vendor responses'
        ];
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return 'Not specified';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateProgress = (project) => {
    // If project has progress field, use it
    if (project.progress !== undefined) {
      return project.progress;
    }
    
    // Calculate based on timeline if available
    if (project.timeline?.expectedDuration) {
      const startDate = new Date(project.timeline.expectedStartDate);
      const endDate = new Date(startDate);
      const duration = project.timeline.expectedDuration.value;
      const unit = project.timeline.expectedDuration.unit;
      
      // Add duration based on unit
      if (unit === 'days') {
        endDate.setDate(endDate.getDate() + duration);
      } else if (unit === 'weeks') {
        endDate.setDate(endDate.getDate() + (duration * 7));
      } else if (unit === 'months') {
        endDate.setMonth(endDate.getMonth() + duration);
      }
      
      const now = new Date();
      const totalTime = endDate - startDate;
      const elapsedTime = now - startDate;
      
      if (elapsedTime < 0) return 0;
      if (elapsedTime >= totalTime) return 100;
      
      return Math.round((elapsedTime / totalTime) * 100);
    }
    
    return 0;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-4">
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  // Show all projects, not just IN_PROGRESS ones
  const activeProjects = projects;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Project Workflow Status</h3>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Target className="w-4 h-4" />
          <span>{activeProjects.length} project{activeProjects.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {activeProjects.length === 0 ? (
        <div className="text-center py-8">
          <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Projects Found</h4>
          <p className="text-gray-500">Create a project to see workflow status and next steps.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeProjects.map((project) => {
            const workflowStatus = getProjectWorkflowStatus(project);
            const nextSteps = getNextSteps(workflowStatus);
            const progress = calculateProgress(project);
            
            return (
              <div key={project._id} className={`border rounded-lg p-4 ${workflowStatus.borderColor} ${workflowStatus.bgColor}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      {workflowStatus.icon}
                      <h4 className="font-medium text-gray-900">{project.title}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${workflowStatus.color} ${workflowStatus.bgColor}`}>
                        {workflowStatus.title}
                      </span>
                      {project.projectPlan && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                          <FileText className="w-3 h-3 mr-1" />
                          Plan Available
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {project.description}
                    </p>
                    
                    {/* Project Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-3">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          {project.location?.city}, {project.location?.state}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <IndianRupee className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          {formatCurrency(project.budget?.range?.max)}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          {formatDate(project.timeline?.expectedStartDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Progress</span>
                    <span className="text-sm text-gray-500">{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Next Steps */}
                <div className="border-t border-gray-200 pt-3">
                  <h5 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    Next Steps
                  </h5>
                  <ul className="space-y-1">
                    {nextSteps.map((step, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-center">
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2 flex-shrink-0"></div>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Project Stats */}
                <div className="flex items-center justify-between text-sm text-gray-500 mt-3">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span>Type: {project.projectType}</span>
                    </span>
                    {project.timeline?.expectedDuration && (
                      <span>
                        Duration: {project.timeline.expectedDuration.value} {project.timeline.expectedDuration.unit}
                      </span>
                    )}
                  </div>
                  <span className="text-xs">
                    Created: {formatDate(project.metadata?.createdAt)}
                  </span>
                </div>

                {/* Progress Indicator for Tracking Phase */}
                {workflowStatus.phase === 'tracking' && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-blue-700 font-medium">AI Progress Tracking</span>
                      <span className="text-blue-600">Active</span>
                    </div>
                    <div className="mt-2 text-xs text-blue-600">
                      Monitoring progress against original plan • Weekly updates expected
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-4 flex space-x-2">
                  {workflowStatus.phase === 'planning' && workflowStatus.title === 'Awaiting Vendor Plan' && (
                    <button 
                      onClick={() => handleRequestPlan(project._id)}
                      className="px-3 py-1.5 bg-orange-600 text-white text-sm rounded-md hover:bg-orange-700 transition-colors"
                    >
                      Request Project Plan
                    </button>
                  )}
                  {workflowStatus.phase === 'planning' && workflowStatus.title === 'Project Plan Submitted' && (
                    <>
                      <button 
                        onClick={() => handleViewPlan(project)}
                        className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Plan
                      </button>
                      <button 
                        onClick={() => handleApprovePlan(project._id)}
                        className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
                      >
                        Approve Plan
                      </button>
                      <button 
                        onClick={() => handleRejectPlan(project._id)}
                        className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
                      >
                        Reject Plan
                      </button>
                    </>
                  )}
                  {workflowStatus.phase === 'tracking' && (
                    <button 
                      onClick={() => handleRequestProgressUpdate(project._id)}
                      className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Request Progress Update
                    </button>
                  )}
                  {project.projectPlan && (
                    <button 
                      onClick={() => handleViewPlan(project)}
                      className="px-3 py-1.5 bg-purple-600 text-white text-sm rounded-md hover:bg-purple-700 transition-colors"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View Plan
                    </button>
                  )}
                  <button className="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 transition-colors">
                    Project Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Plan View Modal */}
      {showPlanModal && (
        <ProjectPlanViewModal
          plan={selectedPlan}
          onClose={() => {
            setShowPlanModal(false);
            setSelectedPlan(null);
          }}
          onApprove={handleApprovePlanFromModal}
          onReject={handleRejectPlanFromModal}
        />
      )}

    </div>
  );
};
