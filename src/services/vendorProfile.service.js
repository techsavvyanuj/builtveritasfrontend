import api from './api.service';

export const vendorProfileAPI = {
  // Get current vendor's own profile
  getOwnProfile: async () => {
    try {
      console.log('vendorProfileAPI.getOwnProfile called');
      
      const response = await api.get('/vendor/profile');
      console.log('getOwnProfile API response:', response);
      
      return response.data;
    } catch (error) {
      console.error('vendorProfileAPI.getOwnProfile Error:', error);
      console.log('vendorProfileAPI.getOwnProfile Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      throw error;
    }
  },

  // Get specific vendor profile by ID
  getProfileById: async (profileId) => {
    try {
      console.log('vendorProfileAPI.getProfileById called for profileId:', profileId);
      
      const response = await api.get(`/vendor/profile/${profileId}`);
      console.log('getProfileById API response:', response);
      
      return response.data;
    } catch (error) {
      console.error('Get Profile By ID Error:', error);
      throw error;
    }
  },

  // Create new vendor profile
  createProfile: async (profileData) => {
    try {
      console.log('vendorProfileAPI.createProfile called with data:', profileData);
      
      const response = await api.post('/vendor/create', profileData);
      console.log('createProfile API response:', response);
      
      return response.data;
    } catch (error) {
      console.error('Create Profile Error:', error);
      throw error;
    }
  },

  // Update existing vendor profile
  updateProfile: async (profileData) => {
    try {
      console.log('vendorProfileAPI.updateProfile called with data:', profileData);
      
      const response = await api.put('/vendor/update', profileData);
      console.log('updateProfile API response:', response);
      
      return response.data;
    } catch (error) {
      console.error('Update Profile Error:', error);
      throw error;
    }
  },

  // Get all vendors (for marketplace/search)
  getAllVendors: async (filters = {}) => {
    try {
      console.log('vendorProfileAPI.getAllVendors called with filters:', filters);
      
      const params = new URLSearchParams();
      
      // Add filters to query params
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.order) params.append('order', filters.order);
      
      const queryString = params.toString();
      const url = `/vendor/all${queryString ? `?${queryString}` : ''}`;
      
      console.log('Making request to:', url);
      
      const response = await api.get(url);
      console.log('getAllVendors API response:', response);
      
      return response.data;
    } catch (error) {
      console.error('Get All Vendors Error:', error);
      throw error;
    }
  },

  // Search vendors with criteria
  searchVendors: async (searchCriteria = {}) => {
    try {
      console.log('vendorProfileAPI.searchVendors called with criteria:', searchCriteria);
      
      const params = new URLSearchParams();
      
      // Add search criteria to query params
      if (searchCriteria.city) params.append('city', searchCriteria.city);
      if (searchCriteria.state) params.append('state', searchCriteria.state);
      if (searchCriteria.services) params.append('services', searchCriteria.services.join(','));
      if (searchCriteria.minExperience) params.append('minExperience', searchCriteria.minExperience);
      if (searchCriteria.minRating) params.append('minRating', searchCriteria.minRating);
      if (searchCriteria.page) params.append('page', searchCriteria.page);
      if (searchCriteria.limit) params.append('limit', searchCriteria.limit);
      
      const queryString = params.toString();
      const url = `/vendor/search${queryString ? `?${queryString}` : ''}`;
      
      console.log('Making request to:', url);
      
      const response = await api.get(url);
      console.log('searchVendors API response:', response);
      
      return response.data;
    } catch (error) {
      console.error('Search Vendors Error:', error);
      throw error;
    }
  },

  // Deactivate profile (soft delete)
  deactivateProfile: async () => {
    try {
      console.log('vendorProfileAPI.deactivateProfile called');
      
      const response = await api.put('/vendor/deactivate');
      console.log('deactivateProfile API response:', response);
      
      return response.data;
    } catch (error) {
      console.error('Deactivate Profile Error:', error);
      throw error;
    }
  },

  // Delete profile (hard delete)
  deleteProfile: async () => {
    try {
      console.log('vendorProfileAPI.deleteProfile called');
      
      const response = await api.delete('/vendor/delete');
      console.log('deleteProfile API response:', response);
      
      return response.data;
    } catch (error) {
      console.error('Delete Profile Error:', error);
      throw error;
    }
  }
};
