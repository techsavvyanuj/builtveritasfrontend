import api from './api.service';

export const vendorProjectAPI = {
  // Get all published projects for vendors to view
  getPublishedProjects: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      
      // Add filters to query params
      if (filters.status) params.append('status', filters.status);
      if (filters.projectType) params.append('projectType', filters.projectType);
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      if (filters.search) params.append('search', filters.search);
      
      const queryString = params.toString();
      const url = `/projects/public/search${queryString ? `?${queryString}` : ''}`;
      
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Get Published Projects Error:', error);
      throw error;
    }
  },

  // Get project details by ID
  getProjectDetails: async (projectId) => {
    try {
      const response = await api.get(`/projects/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Get Project Details Error:', error);
      throw error;
    }
  },

  // Search projects with text search
  searchProjects: async (searchTerm, filters = {}) => {
    try {
      const searchFilters = {
        ...filters,
        search: searchTerm
      };
      
      return await vendorProjectAPI.getPublishedProjects(searchFilters);
    } catch (error) {
      console.error('Search Projects Error:', error);
      throw error;
    }
  }
};
