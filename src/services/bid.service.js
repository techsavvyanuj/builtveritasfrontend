import api from './api.service';

export const bidAPI = {
  // Get project bids
  getProjectBids: async (projectId) => {
    try {
      const response = await api.get(`/bids/project/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Get Project Bids Error:', error);
      throw error;
    }
  },

  // Get multiple project bids (batch)
  getMultipleProjectBids: async (projectIds, status) => {
    try {
      const response = await api.post('/bids/projects/batch', {
        projectIds,
        status
      });
      return response.data;
    } catch (error) {
      console.error('Get Multiple Project Bids Error:', error);
      throw error;
    }
  },

  // Get bid details
  getBidDetails: async (bidId) => {
    try {
      const response = await api.get(`/bids/${bidId}/details`);
      return response.data;
    } catch (error) {
      console.error('Get Bid Details Error:', error);
      console.error('Get Bid Details Error Response:', error.response);
      throw error;
    }
  },

  // Accept/Select a bid
  selectBid: async (bidId, projectId) => {
    try {
      const response = await api.post(`/bids/${bidId}/select/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Select Bid Error:', error);
      console.error('Select Bid Error Response:', error.response);
      throw error;
    }
  },

  // Reject a bid
  rejectBid: async (bidId, projectId, reason = 'Bid rejected by client') => {
    try {
      const response = await api.post(`/bids/${bidId}/reject/${projectId}`, {
        reason
      });
      return response.data;
    } catch (error) {
      console.error('Reject Bid Error:', error);
      console.error('Reject Bid Error Response:', error.response);
      throw error;
    }
  },

  // Get vendor bids
  getVendorBids: async (filters = {}) => {
    try {
      const response = await api.get('/bids/vendor/bids', { params: filters });
      return response.data;
    } catch (error) {
      console.error('Get Vendor Bids Error:', error);
      throw error;
    }
  },

  // Submit a bid (authenticated - for logged-in vendors)
  submitBid: async (projectId, bidData) => {
    try {
      // Remove vendor contact info for authenticated bids (not needed)
      const { vendorEmail, vendorName, vendorPhone, ...authenticatedBidData } = bidData;
      
      const response = await api.post(`/bids/project/${projectId}`, authenticatedBidData);
      return response.data;
    } catch (error) {
      console.error('Submit Bid Error:', error);
      throw error;
    }
  },


  // Update a bid (for vendors)
  updateBid: async (bidId, bidData) => {
    try {
      const response = await api.put(`/bids/${bidId}`, bidData);
      return response.data;
    } catch (error) {
      console.error('Update Bid Error:', error);
      throw error;
    }
  },

  // Delete a bid (for vendors)
  deleteBid: async (bidId) => {
    try {
      const response = await api.delete(`/bids/${bidId}`);
      return response.data;
    } catch (error) {
      console.error('Delete Bid Error:', error);
      console.error('Delete Bid Error Response:', error.response);
      throw error;
    }
  }
};
