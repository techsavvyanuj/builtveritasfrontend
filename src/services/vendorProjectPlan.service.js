import api from './api.service';

export const vendorProjectPlanAPI = {
  // Get all vendor project plans for a project
  getProjectPlans: async (projectId, params = {}) => {
    try {
      const response = await api.get(`/vendor-project-plans/project/${projectId}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching project plans:', error);
      throw error;
    }
  },

  // Get vendor project plan by ID
  getPlanById: async (planId) => {
    try {
      const response = await api.get(`/vendor-project-plans/${planId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching vendor project plan:', error);
      throw error;
    }
  },

  // Submit vendor project plan
  submitPlan: async (planData) => {
    try {
      const response = await api.post('/vendor-project-plans/submit', planData);
      return response.data;
    } catch (error) {
      console.error('Error submitting vendor project plan:', error);
      throw error;
    }
  },

  // Request project plan from vendor
  requestPlan: async (projectId) => {
    try {
      const response = await api.post(`/vendor-project-plans/request/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Error requesting project plan:', error);
      throw error;
    }
  },

  // Request progress update
  requestProgressUpdate: async (projectId) => {
    try {
      const response = await api.post(`/vendor-project-plans/progress-request/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Error requesting progress update:', error);
      throw error;
    }
  },

  // Update project plan status (approve/reject)
  updatePlanStatus: async (planId, status, feedback = '', approvalNotes = '') => {
    try {
      const response = await api.patch(`/vendor-project-plans/${planId}/status`, {
        status,
        feedback,
        approvalNotes
      });
      return response.data;
    } catch (error) {
      console.error('Error updating project plan status:', error);
      throw error;
    }
  }
};
