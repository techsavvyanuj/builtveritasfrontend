import React from 'react';
import { 
  X, 
  Calendar, 
  Users, 
  DollarSign, 
  Target, 
  CheckCircle, 
  AlertTriangle,
  FileText,
  Clock,
  MapPin,
  IndianRupee
} from 'lucide-react';

const ProjectPlanViewModal = ({ plan, onClose, onApprove, onReject }) => {
  if (!plan) return null;

  const formatCurrency = (amount) => {
    if (!amount) return 'Not specified';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'revision_requested':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Project Plan Details</h2>
            <p className="text-sm text-gray-500">Submitted by vendor</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(plan.status)}`}>
              {plan.status?.charAt(0).toUpperCase() + plan.status?.slice(1)}
            </span>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Basic Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plan Title</label>
                <p className="text-gray-900">{plan.planTitle}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Team Size</label>
                <p className="text-gray-900">{plan.resources?.teamSize} members</p>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{plan.planDescription}</p>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Timeline
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <p className="text-gray-900">{formatDate(plan.timeline?.startDate)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <p className="text-gray-900">{formatDate(plan.timeline?.endDate)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                <p className="text-gray-900">
                  {plan.timeline?.duration?.value} {plan.timeline?.duration?.unit}
                </p>
              </div>
            </div>

            {/* Milestones */}
            {plan.timeline?.milestones && plan.timeline.milestones.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Project Milestones</label>
                <div className="space-y-3">
                  {plan.timeline.milestones.map((milestone, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{milestone.name}</h4>
                        <span className="text-sm text-gray-500">{formatDate(milestone.expectedDate)}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{milestone.description}</p>
                      {milestone.deliverables && milestone.deliverables.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-gray-700 mb-1">Deliverables:</p>
                          <ul className="text-xs text-gray-600 list-disc list-inside">
                            {milestone.deliverables.map((deliverable, idx) => (
                              <li key={idx}>{deliverable}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Resource Planning
            </h3>
            
            {plan.resources?.teamRoles && plan.resources.teamRoles.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Team Roles</label>
                <div className="space-y-2">
                  {plan.resources.teamRoles.map((role, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-900">{role.role}</span>
                        <span className="text-sm text-gray-500">{role.count} people</span>
                      </div>
                      {role.responsibilities && role.responsibilities.length > 0 && (
                        <ul className="text-sm text-gray-600 list-disc list-inside">
                          {role.responsibilities.map((responsibility, idx) => (
                            <li key={idx}>{responsibility}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Budget */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Budget
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Budget</label>
                <p className="text-lg font-semibold text-gray-900">
                  {formatCurrency(plan.budget?.totalAmount)}
                </p>
              </div>
            </div>

            {plan.budget?.breakdown && plan.budget.breakdown.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Budget Breakdown</label>
                <div className="space-y-2">
                  {plan.budget.breakdown.map((item, index) => (
                    <div key={index} className="flex items-center justify-between border border-gray-200 rounded-lg p-3">
                      <div>
                        <span className="font-medium text-gray-900">{item.category}</span>
                        {item.description && (
                          <p className="text-sm text-gray-600">{item.description}</p>
                        )}
                      </div>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quality Assurance */}
          {plan.qualityAssurance?.standards && plan.qualityAssurance.standards.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                Quality Assurance
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quality Standards</label>
                <div className="space-y-2">
                  {plan.qualityAssurance.standards.map((standard, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3">
                      <h4 className="font-medium text-gray-900">{standard.name}</h4>
                      <p className="text-sm text-gray-600">{standard.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Risk Management */}
          {plan.riskManagement?.identifiedRisks && plan.riskManagement.identifiedRisks.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Risk Management
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Identified Risks</label>
                <div className="space-y-2">
                  {plan.riskManagement.identifiedRisks.map((risk, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{risk.risk}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          risk.impact === 'high' ? 'bg-red-100 text-red-800' :
                          risk.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {risk.impact} impact
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{risk.mitigationStrategy}</p>
                      {risk.contingencyPlan && (
                        <p className="text-sm text-gray-500">Contingency: {risk.contingencyPlan}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Communication Plan */}
          {plan.communication && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Communication Plan
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reporting Frequency</label>
                  <p className="text-gray-900 capitalize">{plan.communication.reportingFrequency}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reporting Format</label>
                  <p className="text-gray-900">{plan.communication.reportingFormat}</p>
                </div>
              </div>
            </div>
          )}

          {/* Review Section */}
          {plan.review && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                Review Information
              </h3>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reviewed At</label>
                    <p className="text-gray-900">{formatDate(plan.review.reviewedAt)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(plan.review.status)}`}>
                      {plan.review.status?.charAt(0).toUpperCase() + plan.review.status?.slice(1)}
                    </span>
                  </div>
                </div>
                
                {plan.review.feedback && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Feedback</label>
                    <p className="text-gray-900 bg-white p-3 rounded-lg">{plan.review.feedback}</p>
                  </div>
                )}
                
                {plan.review.approvalNotes && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Approval Notes</label>
                    <p className="text-gray-900 bg-white p-3 rounded-lg">{plan.review.approvalNotes}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {plan.status === 'submitted' && (
          <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex items-center justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => onReject(plan._id)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Reject Plan
            </button>
            <button
              onClick={() => onApprove(plan._id)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Approve Plan
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectPlanViewModal;
