import api from './api.service';

export const vendorAnalyticsService = {
  // Get vendor's accepted bids/projects
  getVendorProjects: async () => {
    try {
      const response = await api.get('/projects/vendor/projects');
      return response.data;
    } catch (error) {
      console.error('Error fetching vendor projects:', error);
      throw error;
    }
  },

  // Get project plans for a specific project
  getProjectPlans: async (projectId) => {
    try {
      const response = await api.get(`/vendor-project-plans/project/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching project plans:', error);
      throw error;
    }
  },

  // Get vendor's bids
  getVendorBids: async () => {
    try {
      const response = await api.get('/vendor/bids');
      return response.data;
    } catch (error) {
      console.error('Error fetching vendor bids:', error);
      throw error;
    }
  },

  // Get vendor analytics summary
  getVendorAnalytics: async () => {
    try {
      const response = await api.get('/vendor/analytics');
      return response.data;
    } catch (error) {
      console.error('Error fetching vendor analytics:', error);
      throw error;
    }
  },

  // Submit project plan
  submitProjectPlan: async (planData) => {
    try {
      const response = await api.post('/vendor-project-plans/submit', planData);
      return response.data;
    } catch (error) {
      console.error('Error submitting project plan:', error);
      throw error;
    }
  },

  // Get project plan by project ID
  getProjectPlan: async (projectId) => {
    try {
      const response = await api.get(`/vendor-project-plans/project/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching project plan:', error);
      throw error;
    }
  }
};
