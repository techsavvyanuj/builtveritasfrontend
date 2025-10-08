import { useState, useEffect } from "react";
import {
  MapPin,
  DollarSign,
  Eye,
  Search,
  Building,
  Clock,
  Users,
  BarChart3,
  Loader2,
  Trash2,
} from "lucide-react";
import ModalProject from "./ModalProject";
import BidSubmissionForm from "./BidSubmissionForm";
import { SearchBar } from "../SearchBar";
import { vendorProjectAPI } from "../../../services/vendorProject.service";
import { bidAPI } from "../../../services/bid.service";
import { toast } from "react-hot-toast";
import { useAuth } from "../../../context/AuthContext";

const Dashboard = () => {
  const { user, loading } = useAuth();
  
  
  const [selectedProject, setSelectedProject] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [projects, setProjects] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showBidForm, setShowBidForm] = useState(false);
  const [bidFormProject, setBidFormProject] = useState(null);
  const [userBids, setUserBids] = useState({});
  const [activeTab, setActiveTab] = useState('available'); // 'available' or 'myBids'
  
  // Debug activeTab changes
  useEffect(() => {
    console.log('activeTab changed to:', activeTab);
  }, [activeTab]);

  // Fetch projects from backend
  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const userId = user?.id || user?._id;
      if (!user || !userId) {
        setError('User not authenticated');
        return;
      }
      
      const filters = {
        status: filterStatus === 'all' ? undefined : filterStatus.toUpperCase(),
        page: 1,
        limit: 50
      };
      
      const response = await vendorProjectAPI.getPublishedProjects(filters);
      const projectsData = response.data?.projects || response.data || [];
      setProjects(projectsData);
      
      // Also fetch vendor's bids to populate userBids state
      try {
        const bidsResponse = await bidAPI.getVendorBids();
        const bidsData = bidsResponse.data?.bids || bidsResponse.data || [];
        console.log('Found vendor bids:', bidsData.length);
        
        // Create a map of project IDs that the vendor has bid on
        const bidMap = {};
        bidsData.forEach(bid => {
          if (bid.project && bid.project._id) {
            bidMap[bid.project._id] = true;
          }
        });
        setUserBids(bidMap);
      } catch (bidError) {
        console.log('Could not fetch vendor bids:', bidError);
        // Don't show error for this, just continue without bid tracking
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      setError('Failed to fetch projects');
      toast.error('Failed to fetch projects');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch vendor's bids
  const fetchMyBids = async () => {
    console.log('fetchMyBids called');
    try {
      setIsLoading(true);
      setError(null);
      
      const userId = user?.id || user?._id;
      console.log('fetchMyBids - user:', user, 'userId:', userId);
      if (!user || !userId) {
        setError('User not authenticated');
        return;
      }
      
      console.log('Fetching vendor bids for user:', userId);
      const response = await bidAPI.getVendorBids();
      console.log('Vendor bids response:', response);
      console.log('Response structure:', {
        hasData: !!response.data,
        hasDataData: !!response.data?.data,
        hasBids: !!response.data?.data?.bids,
        dataKeys: response.data ? Object.keys(response.data) : 'no data',
        dataDataKeys: response.data?.data ? Object.keys(response.data.data) : 'no data.data'
      });
      
      const bidsData = response.data?.data?.bids || response.data?.bids || response.data || [];
      console.log('Processed bids data:', bidsData);
      console.log('Bids data length:', bidsData.length);
      setMyBids(bidsData);
      
      // Update userBids state with the fetched bids
      const bidMap = {};
      bidsData.forEach(bid => {
        if (bid.project && bid.project._id) {
          bidMap[bid.project._id] = true;
        }
      });
      setUserBids(bidMap);
    } catch (error) {
      console.error('Error fetching bids:', error);
      setError('Failed to fetch bids');
      toast.error('Failed to fetch bids');
    } finally {
      setIsLoading(false);
    }
  };

  // Search projects
  const searchProjects = async (searchTerm) => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('Searching projects with term:', searchTerm);
      
      const filters = {
        status: filterStatus === 'all' ? undefined : filterStatus.toUpperCase(),
        page: 1,
        limit: 50
      };
      
      const response = await vendorProjectAPI.searchProjects(searchTerm, filters);
      console.log('Search projects response:', response);
      
      const projectsData = response.data?.projects || response.data || [];
      console.log('Found projects:', projectsData.length);
      
      setProjects(projectsData);
    } catch (error) {
      console.error('Error searching projects:', error);
      setError('Failed to search projects');
      toast.error('Failed to search projects');
    } finally {
      setIsLoading(false);
    }
  };

  // Load data based on active tab
  useEffect(() => {
    console.log('useEffect triggered - activeTab:', activeTab, 'loading:', loading, 'user:', user);
    const userId = user?.id || user?._id;
    if (loading) {
      console.log('useEffect - loading is true, returning');
      return;
    }
    
    if (!user || !userId) {
      console.log('useEffect - no user or userId, returning');
      return;
    }
    
    if (activeTab === 'available') {
      console.log('useEffect - calling fetchProjects');
      fetchProjects();
    } else if (activeTab === 'myBids') {
      console.log('useEffect - calling fetchMyBids');
      fetchMyBids();
    }
  }, [filterStatus, activeTab, user, loading]);

  // Handle search
  const handleSearch = (term) => {
    setSearchTerm(term);
    if (term.trim()) {
      searchProjects(term);
    } else {
      fetchProjects();
    }
  };

  // Handle bid submission
  const handleSubmitBid = (project) => {
    console.log('handleSubmitBid called with project:', project);
    console.log('Project ID in handleSubmitBid:', project?.id, project?._id);
    setBidFormProject(project);
    setShowBidForm(true);
  };

  // Handle bid form close
  const handleBidFormClose = () => {
    setShowBidForm(false);
    setBidFormProject(null);
  };

  // Handle successful bid submission
  const handleBidSubmitted = (bidData) => {
    console.log('Bid submitted successfully:', bidData);
    toast.success('Bid submitted successfully!');
    
    // Update userBids state immediately to show "Bid Submitted" status
    if (bidData.projectId) {
      setUserBids(prev => ({
        ...prev,
        [bidData.projectId]: true
      }));
    }
    
    // Refresh both projects and bids lists
    fetchProjects();
    fetchMyBids();
    // Switch to My Bids tab to show the submitted bid
    setActiveTab('myBids');
  };

  // Check if user has already bid on a project
  const hasUserBid = (projectId) => {
    return userBids[projectId] || false;
  };

  // Handle bid deletion
  const handleDeleteBid = async (bidId) => {
    if (window.confirm('Are you sure you want to delete this bid? This action cannot be undone.')) {
      try {
        console.log('Deleting bid with ID:', bidId);
        await bidAPI.deleteBid(bidId);
        toast.success('Bid deleted successfully');
        fetchMyBids(); // Refresh the bids list
      } catch (error) {
        console.error('Error deleting bid:', error);
        toast.error(error.response?.data?.message || 'Failed to delete bid');
      }
    }
  };

  // Get current data based on active tab
  const getCurrentData = () => {
    const data = activeTab === 'myBids' ? myBids : projects;
    console.log('getCurrentData - activeTab:', activeTab, 'myBids length:', myBids.length, 'projects length:', projects.length, 'returning:', data.length);
    return data;
  };

  const getStatusColor = (status) => {
    const statusStr = typeof status === 'string' ? status : status?.current || status || '';
    switch (statusStr.toLowerCase()) {
      case "completed":
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "in_progress":
      case "in-progress":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "on_hold":
      case "hold":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "open":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status) => {
    const statusStr = typeof status === 'string' ? status : status?.current || status || '';
    switch (statusStr.toLowerCase()) {
      case "completed":
      case "completed":
        return "✅";
      case "in_progress":
      case "in-progress":
        return "🔄";
      case "on_hold":
      case "hold":
        return "⏸️";
      case "open":
        return "🔓";
      case "cancelled":
        return "❌";
      default:
        return "📋";
    }
  };

  // Format project data for display
  const formatProject = (project) => {
    return {
      id: project._id,
      name: project.title,
      status: project.status?.current || project.status || 'open',
      type: project.projectType || 'Construction',
      city: project.location?.city || 'Unknown',
      state: project.location?.state || '',
      timeline: project.timeline?.estimatedDuration?.value 
        ? `${project.timeline.estimatedDuration.value} ${project.timeline.estimatedDuration.unit}`
        : 'TBD',
      budget: project.budget?.range?.min || project.budget || 0,
      progress: project.progress || 0,
      client: project.client?.name || 'Unknown Client',
      description: project.description || 'No description available',
      startDate: project.timeline?.expectedStartDate || project.startDate,
      endDate: project.timeline?.expectedEndDate || project.endDate,
      materials: project.specifications?.requirements?.map(req => req.name) || ['Materials TBD']
    };
  };

  // Filter data based on active tab
  const filteredData = getCurrentData().filter(item => {
    if (activeTab === 'myBids') {
      // Filter bids
      const matchesSearch = item.project?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.project?.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.project?.location?.address?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterStatus === 'all' || 
                           (typeof item.status === 'object' ? item.status?.current : item.status) === filterStatus.toUpperCase();
      
      return matchesSearch && matchesFilter;
    } else {
      // Filter projects
      const matchesSearch = item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.location?.address?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterStatus === 'all' || item.status?.current === filterStatus.toUpperCase();
      
      return matchesSearch && matchesFilter;
    }
  });

  const filteredProjects = activeTab === 'available' ? filteredData.map(formatProject) : filteredData;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Show loading if AuthContext is still loading or user is not authenticated
  // Use id as primary since AuthContext ensures it exists
  const userId = user?.id || user?._id;
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading authentication...</p>
        </div>
      </div>
    );
  }
  
  if (!user || !userId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading user data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm} // called debounced
          onSearch={handleSearch} // immediate on Enter / Search click
          placeholder="Search projects..."
        />
        <div className="space-y-8">
          {/* Main Content */}
            {/* Projects/Bids Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 animate-fade-in-up delay-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {activeTab === 'available' ? 'Available Projects' : 'My Bids'}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {activeTab === 'available' 
                        ? 'Browse and view published construction projects'
                        : 'Manage your submitted bids and ongoing projects'
                      }
                    </p>
                  </div>
                  
                  {/* Tabs */}
                  <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                    <button
                      onClick={() => setActiveTab('available')}
                      className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                        activeTab === 'available'
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-gray-600 hover:text-blue-600'
                      }`}
                    >
                      Available Projects ({projects.length})
                    </button>
                    <button
            onClick={() => {
              console.log('Switching to My Bids tab, current activeTab:', activeTab, 'current myBids:', myBids);
              setActiveTab('myBids');
              console.log('setActiveTab called with myBids');
            }}
                      className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                        activeTab === 'myBids'
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-gray-600 hover:text-blue-600'
                      }`}
                    >
                      My Bids ({myBids.length})
                    </button>
                  </div>
                  <div className="flex items-center space-x-1 bg-gray-100 p-1 rounded-lg">
                    <button
                      onClick={() => setFilterStatus("all")}
                      className={`px-3 py-1 text-sm rounded-md transition-colors ${
                        filterStatus === "all"
                          ? "bg-white text-blue-600 shadow-sm"
                          : "text-gray-600 hover:text-blue-600"
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFilterStatus("open")}
                      className={`px-3 py-1 text-sm rounded-md transition-colors ${
                        filterStatus === "open"
                          ? "bg-white text-blue-600 shadow-sm"
                          : "text-gray-600 hover:text-blue-600"
                      }`}
                    >
                      Open
                    </button>
                    <button
                      onClick={() => setFilterStatus("in_progress")}
                      className={`px-3 py-1 text-sm rounded-md transition-colors ${
                        filterStatus === "in_progress"
                          ? "bg-white text-blue-600 shadow-sm"
                          : "text-gray-600 hover:text-blue-600"
                      }`}
                    >
                      In Progress
                    </button>
                    <button
                      onClick={() => setFilterStatus("completed")}
                      className={`px-3 py-1 text-sm rounded-md transition-colors ${
                        filterStatus === "completed"
                          ? "bg-white text-blue-600 shadow-sm"
                          : "text-gray-600 hover:text-blue-600"
                      }`}
                    >
                      Completed
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <>
                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                      <span className="ml-2 text-gray-600">Loading projects...</span>
                    </div>
                  ) : error ? (
                    <div className="text-center py-12">
                      <Building className="w-12 h-12 text-red-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Error Loading Projects
                      </h3>
                      <p className="text-gray-500 mb-4">{error}</p>
                      <button
                        onClick={fetchProjects}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-6">
                      {filteredData.map((item, index) => {
                        if (activeTab === 'myBids') {
                          // Render bid cards
                          const bid = item;
                          const project = bid.project;
                          const bidStatus = typeof bid.status === 'object' ? bid.status?.current : bid.status;
                          
                          return (
                            <div
                              key={bid._id || index}
                              className="bg-gray-50 rounded-lg p-4 hover:shadow-md transition-shadow duration-200 border border-gray-100"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-3 mb-3">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                      {project?.title || 'Project Title'}
                                    </h3>
                                    <span
                                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${
                                        bidStatus === 'ACCEPTED' ? 'bg-green-100 text-green-800 border-green-200' :
                                        bidStatus === 'REJECTED' ? 'bg-red-100 text-red-800 border-red-200' :
                                        bidStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                        'bg-gray-100 text-gray-800 border-gray-200'
                                      }`}
                                    >
                                      {bidStatus}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 lg:grid-cols-2 gap-4 mb-4">
                                    <div className="flex items-center text-xs text-gray-600">
                                      <Building className="w-4 h-4 mr-2 text-blue-500" />
                                      <span>{project?.projectType || 'Construction'}</span>
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600">
                                      <MapPin className="w-4 h-4 mr-2 text-blue-500" />
                                      <span>{project?.location?.address || 'Location'}</span>
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600">
                                      <Clock className="w-4 h-4 mr-2 text-blue-500" />
                                      <span>{bid.timeline?.estimatedDuration?.value || 'N/A'} months</span>
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600">
                                      <DollarSign className="w-4 h-4 mr-2 text-blue-500" />
                                      <span>{formatCurrency(bid.proposedCost?.total || 0)}</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center space-x-3 mb-3">
                                    <Users className="w-4 h-4 text-gray-500" />
                                    <span className="text-sm text-gray-600">
                                      Client: {project?.client?.name || 'Unknown'}
                                    </span>
                                  </div>

                                  {bid.proposal && (
                                    <div className="mb-3">
                                      <p className="text-sm text-gray-600 line-clamp-2">
                                        {typeof bid.proposal === 'object' ? bid.proposal.summary : bid.proposal}
                                      </p>
                                    </div>
                                  )}
                                </div>

                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => setSelectedProject(project)}
                                    className="flex items-center px-3 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors duration-200"
                                  >
                                    <Eye className="w-4 h-4 mr-1" />
                                    View
                                  </button>
                                  {bidStatus === 'PENDING' && (
                                    <button
                                      onClick={() => handleDeleteBid(bid._id)}
                                      className="flex items-center px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors duration-200"
                                    >
                                      <Trash2 className="w-4 h-4 mr-1" />
                                      Delete
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        } else {
                          // Render project cards (existing code)
                          const project = item;
                          return (
                            <div
                              key={project._id || project.id || index}
                              className="bg-gray-50 rounded-lg p-4 hover:shadow-md transition-shadow duration-200 border border-gray-100"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-3 mb-3">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                      {project.title || project.name || 'Project Title'}
                                    </h3>
                                    <span
                                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                        project.status
                                      )}`}
                                    >
                                      {getStatusIcon(project.status)}{" "}
                                      {typeof project.status === 'string' ? project.status.replace("-", " ") : project.status?.current?.replace("-", " ") || project.status || 'Unknown'}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 lg:grid-cols-2 gap-4 mb-4">
                                    <div className="flex items-center text-xs text-gray-600">
                                      <Building className="w-4 h-4 mr-2 text-blue-500" />
                                      <span>{project.projectType || project.type || 'Construction'}</span>
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600">
                                      <MapPin className="w-4 h-4 mr-2 text-blue-500" />
                                      <span>
                                        {project.location?.city || project.city || 'Unknown'}, {project.location?.state || project.state || ''}
                                      </span>
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600">
                                      <Clock className="w-4 h-4 mr-2 text-blue-500" />
                                      <span>{project.timeline?.estimatedDuration?.value ? `${project.timeline.estimatedDuration.value} ${project.timeline.estimatedDuration.unit}` : 'TBD'}</span>
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600">
                                      <DollarSign className="w-4 h-4 mr-2 text-blue-500" />
                                      <span>{formatCurrency(project.budget?.range?.min || project.budget || 0)}</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center space-x-3 mb-3">
                                    <Users className="w-4 h-4 text-gray-500" />
                                    <span className="text-sm text-gray-600">
                                      {typeof project.client === 'object' ? project.client?.name || 'Unknown Client' : project.client || 'Unknown Client'}
                                    </span>
                                  </div>

                                  {(project.status === "in_progress" || project.status === "in-progress") && project.progress > 0 && (
                                    <div className="mb-3">
                                      <div className="flex items-center justify-between text-sm mb-1">
                                        <span className="text-gray-600">Progress</span>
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
                                  )}
                                </div>

                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => setSelectedProject(project)}
                                    className="flex items-center px-3 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors duration-200"
                                  >
                                    <Eye className="w-4 h-4 mr-1" />
                                    View
                                  </button>
                                  {project.status === 'open' && !hasUserBid(project.id) && (
                                    <button
                                      onClick={() => handleSubmitBid(project)}
                                      className="flex items-center px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
                                    >
                                      <DollarSign className="w-4 h-4 mr-1" />
                                      Bid
                                    </button>
                                  )}
                                  {hasUserBid(project.id) && (
                                    <span className="flex items-center px-3 py-2 bg-green-100 text-green-800 text-sm font-medium rounded-lg">
                                      ✓ Bid Submitted
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        }
                      })}
                    </div>
                  )}

                  {!loading && !error && filteredProjects.length === 0 && (
                    <div className="text-center py-12">
                      <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {activeTab === 'myBids' ? 'No bids found' : 'No projects found'}
                      </h3>
                      <p className="text-gray-500">
                        {searchTerm 
                          ? 'No items match your search criteria.' 
                          : activeTab === 'myBids'
                            ? 'You haven\'t submitted any bids yet.'
                            : 'No published projects available at the moment.'
                        }
                      </p>
                      {searchTerm && (
                        <button
                          onClick={() => {
                            setSearchTerm('');
                            if (activeTab === 'available') {
                              fetchProjects();
                            } else {
                              fetchMyBids();
                            }
                          }}
                          className="mt-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                        >
                          Clear Search
                        </button>
                      )}
                    </div>
                  )}
                </>
              </div>
            </div>
        </div>
      </div>

      {/* Modals */}
      {selectedProject && (
        <ModalProject
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onBidClick={handleSubmitBid}
          hasUserBid={hasUserBid(selectedProject.id)}
        />
      )}

      {showBidForm && bidFormProject && (
        <BidSubmissionForm
          project={bidFormProject}
          onClose={handleBidFormClose}
          onBidSubmitted={handleBidSubmitted}
        />
      )}
    </div>
  );
};

export default Dashboard;
