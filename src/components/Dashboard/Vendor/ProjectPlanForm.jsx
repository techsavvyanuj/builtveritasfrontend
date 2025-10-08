import React, { useState } from 'react';
import { 
  X, 
  Save, 
  Upload, 
  Plus, 
  Trash2, 
  Calendar,
  DollarSign,
  Users,
  Target,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { vendorAnalyticsService } from '../../../services/vendorAnalytics.service';

const ProjectPlanForm = ({ project, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    planTitle: '',
    planDescription: '',
    timeline: {
      startDate: '',
      endDate: '',
      duration: {
        value: 1,
        unit: 'months'
      },
      milestones: []
    },
    resources: {
      teamSize: '',
      teamRoles: [],
      equipment: [],
      materials: []
    },
    budget: {
      totalAmount: '',
      breakdown: [],
      paymentSchedule: []
    },
    qualityAssurance: {
      standards: [],
      checkpoints: [],
      testingProcedures: []
    },
    riskManagement: {
      identifiedRisks: [],
      safetyMeasures: []
    },
    communication: {
      reportingFrequency: 'weekly',
      reportingFormat: 'Email',
      contactPersons: [],
      meetingSchedule: []
    },
    documents: []
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleInputChange = (section, field, value) => {
    if (section === '') {
      // Handle top-level fields
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    } else {
      // Handle nested fields
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));
    }
  };

  const handleNestedInputChange = (section, subSection, field, value) => {
    if (subSection === '') {
      // Handle direct nested fields (e.g., resources.teamSize)
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));
    } else {
      // Handle deeply nested fields (e.g., timeline.duration.unit)
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [subSection]: {
            ...prev[section][subSection],
            [field]: value
          }
        }
      }));
    }
  };

  const addArrayItem = (section, subSection, newItem) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subSection]: [...prev[section][subSection], newItem]
      }
    }));
  };

  const removeArrayItem = (section, subSection, index) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subSection]: prev[section][subSection].filter((_, i) => i !== index)
      }
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    // Basic validation
    if (!formData.planTitle.trim()) newErrors.planTitle = 'Plan title is required';
    if (!formData.planDescription.trim()) newErrors.planDescription = 'Plan description is required';
    if (!formData.timeline.startDate) newErrors.startDate = 'Start date is required';
    if (!formData.timeline.endDate) newErrors.endDate = 'End date is required';
    if (!formData.timeline.duration.value) newErrors.durationValue = 'Duration value is required';
    if (!formData.resources.teamSize) newErrors.teamSize = 'Team size is required';
    if (!formData.budget.totalAmount) newErrors.totalAmount = 'Total budget is required';
    if (!formData.communication.reportingFormat.trim()) newErrors.reportingFormat = 'Reporting format is required';

    // Date validation
    if (formData.timeline.startDate && formData.timeline.endDate) {
      const startDate = new Date(formData.timeline.startDate);
      const endDate = new Date(formData.timeline.endDate);
      if (endDate <= startDate) {
        newErrors.endDate = 'End date must be after start date';
      }
    }

    // Number validation
    if (formData.resources.teamSize && (isNaN(formData.resources.teamSize) || formData.resources.teamSize < 1)) {
      newErrors.teamSize = 'Team size must be a positive number';
    }
    if (formData.budget.totalAmount && (isNaN(formData.budget.totalAmount) || formData.budget.totalAmount < 0)) {
      newErrors.totalAmount = 'Total budget must be a positive number';
    }
    if (formData.timeline.duration.value && (isNaN(formData.timeline.duration.value) || formData.timeline.duration.value < 1)) {
      newErrors.durationValue = 'Duration must be a positive number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const planData = {
        projectId: project._id,
        ...formData
      };

      await vendorAnalyticsService.submitProjectPlan(planData);
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Error submitting project plan:', error);
      alert('Failed to submit project plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const addMilestone = () => {
    addArrayItem('timeline', 'milestones', {
      name: '',
      description: '',
      expectedDate: '',
      deliverables: [],
      dependencies: []
    });
  };

  const addTeamRole = () => {
    addArrayItem('resources', 'teamRoles', {
      role: '',
      count: '',
      responsibilities: []
    });
  };

  const addBudgetBreakdown = () => {
    addArrayItem('budget', 'breakdown', {
      category: '',
      amount: '',
      description: ''
    });
  };

  const addRisk = () => {
    addArrayItem('riskManagement', 'identifiedRisks', {
      risk: '',
      impact: 'medium',
      probability: 'medium',
      mitigationStrategy: '',
      contingencyPlan: ''
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Submit Project Plan</h2>
            <p className="text-sm text-gray-500">Project: {project?.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Basic Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plan Title *
                </label>
                <input
                  type="text"
                  value={formData.planTitle}
                  onChange={(e) => handleInputChange('', 'planTitle', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.planTitle ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter plan title"
                />
                {errors.planTitle && (
                  <p className="text-red-500 text-xs mt-1">{errors.planTitle}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Team Size *
                </label>
                <input
                  type="number"
                  value={formData.resources.teamSize}
                  onChange={(e) => handleNestedInputChange('resources', '', 'teamSize', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.teamSize ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Number of team members"
                />
                {errors.teamSize && (
                  <p className="text-red-500 text-xs mt-1">{errors.teamSize}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Plan Description *
              </label>
              <textarea
                value={formData.planDescription}
                onChange={(e) => handleInputChange('', 'planDescription', e.target.value)}
                rows={4}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.planDescription ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Describe your project plan in detail"
              />
              {errors.planDescription && (
                <p className="text-red-500 text-xs mt-1">{errors.planDescription}</p>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Timeline
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={formData.timeline.startDate}
                  onChange={(e) => handleNestedInputChange('timeline', '', 'startDate', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.startDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.startDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.startDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date *
                </label>
                <input
                  type="date"
                  value={formData.timeline.endDate}
                  onChange={(e) => handleNestedInputChange('timeline', '', 'endDate', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.endDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.endDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.endDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration Value *
                </label>
                <input
                  type="number"
                  value={formData.timeline.duration.value}
                  onChange={(e) => handleNestedInputChange('timeline', 'duration', 'value', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.durationValue ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter duration value"
                  min="1"
                />
                {errors.durationValue && (
                  <p className="text-red-500 text-xs mt-1">{errors.durationValue}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration Unit *
                </label>
                <select
                  value={formData.timeline.duration.unit}
                  onChange={(e) => handleNestedInputChange('timeline', 'duration', 'unit', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                </select>
              </div>
            </div>

            {/* Milestones */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Project Milestones
                </label>
                <button
                  type="button"
                  onClick={addMilestone}
                  className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Milestone
                </button>
              </div>
              
              {formData.timeline.milestones.map((milestone, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 mb-3">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">Milestone {index + 1}</h4>
                    <button
                      type="button"
                      onClick={() => removeArrayItem('timeline', 'milestones', index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Milestone name"
                      value={milestone.name}
                      onChange={(e) => {
                        const newMilestones = [...formData.timeline.milestones];
                        newMilestones[index].name = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          timeline: { ...prev.timeline, milestones: newMilestones }
                        }));
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      type="date"
                      value={milestone.expectedDate}
                      onChange={(e) => {
                        const newMilestones = [...formData.timeline.milestones];
                        newMilestones[index].expectedDate = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          timeline: { ...prev.timeline, milestones: newMilestones }
                        }));
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <textarea
                    placeholder="Milestone description"
                    value={milestone.description}
                    onChange={(e) => {
                      const newMilestones = [...formData.timeline.milestones];
                      newMilestones[index].description = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        timeline: { ...prev.timeline, milestones: newMilestones }
                      }));
                    }}
                    rows={2}
                    className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Budget
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Budget *
                </label>
                <input
                  type="number"
                  value={formData.budget.totalAmount}
                  onChange={(e) => handleNestedInputChange('budget', '', 'totalAmount', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.totalAmount ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Total project budget"
                />
                {errors.totalAmount && (
                  <p className="text-red-500 text-xs mt-1">{errors.totalAmount}</p>
                )}
              </div>
            </div>

            {/* Budget Breakdown */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Budget Breakdown
                </label>
                <button
                  type="button"
                  onClick={addBudgetBreakdown}
                  className="flex items-center px-3 py-1 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Category
                </button>
              </div>
              
              {formData.budget.breakdown.map((item, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                  <input
                    type="text"
                    placeholder="Category"
                    value={item.category}
                    onChange={(e) => {
                      const newBreakdown = [...formData.budget.breakdown];
                      newBreakdown[index].category = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        budget: { ...prev.budget, breakdown: newBreakdown }
                      }));
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Amount"
                    value={item.amount}
                    onChange={(e) => {
                      const newBreakdown = [...formData.budget.breakdown];
                      newBreakdown[index].amount = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        budget: { ...prev.budget, breakdown: newBreakdown }
                      }));
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) => {
                        const newBreakdown = [...formData.budget.breakdown];
                        newBreakdown[index].description = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          budget: { ...prev.budget, breakdown: newBreakdown }
                        }));
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem('budget', 'breakdown', index)}
                      className="ml-2 p-2 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Risk Management */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              Risk Management
            </h3>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Identified Risks
                </label>
                <button
                  type="button"
                  onClick={addRisk}
                  className="flex items-center px-3 py-1 text-sm bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Risk
                </button>
              </div>
              
              {formData.riskManagement.identifiedRisks.map((risk, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 mb-3">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">Risk {index + 1}</h4>
                    <button
                      type="button"
                      onClick={() => removeArrayItem('riskManagement', 'identifiedRisks', index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <input
                      type="text"
                      placeholder="Risk description"
                      value={risk.risk}
                      onChange={(e) => {
                        const newRisks = [...formData.riskManagement.identifiedRisks];
                        newRisks[index].risk = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          riskManagement: { ...prev.riskManagement, identifiedRisks: newRisks }
                        }));
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <select
                      value={risk.impact}
                      onChange={(e) => {
                        const newRisks = [...formData.riskManagement.identifiedRisks];
                        newRisks[index].impact = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          riskManagement: { ...prev.riskManagement, identifiedRisks: newRisks }
                        }));
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="low">Low Impact</option>
                      <option value="medium">Medium Impact</option>
                      <option value="high">High Impact</option>
                      <option value="critical">Critical Impact</option>
                    </select>
                  </div>
                  
                  <textarea
                    placeholder="Mitigation strategy"
                    value={risk.mitigationStrategy}
                    onChange={(e) => {
                      const newRisks = [...formData.riskManagement.identifiedRisks];
                      newRisks[index].mitigationStrategy = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        riskManagement: { ...prev.riskManagement, identifiedRisks: newRisks }
                      }));
                    }}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Communication Plan */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Communication Plan
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reporting Frequency *
                </label>
                <select
                  value={formData.communication.reportingFrequency}
                  onChange={(e) => handleNestedInputChange('communication', '', 'reportingFrequency', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="bi-weekly">Bi-weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reporting Format *
                </label>
                <input
                  type="text"
                  value={formData.communication.reportingFormat}
                  onChange={(e) => handleNestedInputChange('communication', '', 'reportingFormat', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.reportingFormat ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Email, PDF Report, Dashboard"
                />
                {errors.reportingFormat && (
                  <p className="text-red-500 text-xs mt-1">{errors.reportingFormat}</p>
                )}
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Submit Plan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectPlanForm;
