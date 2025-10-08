import { useState, useEffect } from "react";
import {
  MapPin,
  Mail,
  Phone,
  Calendar,
  Building,
  CreditCard as Edit3,
  Briefcase,
  Star,
  FileText,
  Shield,
  CheckCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { ModalEditProfile } from "./ModalEditProfile";
import { vendorProfileAPI } from "../../../services/vendorProfile.service";

const ProfileSection = () => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [forceRender, setForceRender] = useState(0);

  // Track modal state changes
  useEffect(() => {
    console.log('ProfileSection: isEditModalOpen state changed to:', isEditModalOpen);
  }, [isEditModalOpen]);

  // Fetch profile data on component mount
  useEffect(() => {
    let isMounted = true;
    
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await vendorProfileAPI.getOwnProfile();
        
        // Only update state if component is still mounted
        if (!isMounted) return;
        
        // Check if the response indicates an error (even with 200 status)
        if (response.data && response.data.status === 'error') {
          setProfile(null);
          setError(null);
        } else {
          setProfile(response.data);
        }
      } catch (err) {
        console.error('ProfileSection: Error fetching profile:', err);
        console.log('ProfileSection: Error details:', {
          status: err.response?.status,
          data: err.response?.data,
          message: err.message
        });
        
        // Only update state if component is still mounted
        if (!isMounted) return;
        
        // Handle 404 as "no profile found" instead of error
        if (err.response?.status === 404) {
          setProfile(null); // This will trigger the "no profile found" UI
          setError(null);
        } else {
          setError(err.response?.data?.message || 'Failed to load profile');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();
    
    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, []);

  const handleUpdateProfile = async (updatedData) => {
    try {
      setLoading(true);
      console.log('ProfileSection: handleUpdateProfile called with:', updatedData);
      console.log('ProfileSection: Current profile exists:', !!profile);
      
      // If profile exists, update it; otherwise create new one
      const response = profile 
        ? await vendorProfileAPI.updateProfile(updatedData)
        : await vendorProfileAPI.createProfile(updatedData);
      
      console.log('ProfileSection: API response:', response);
      setProfile(response.data);
      setError(null);
    } catch (err) {
      console.error('ProfileSection: Error updating profile:', err);
      console.log('ProfileSection: Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      });
      setError(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Debug logging (commented out for production)
  // console.log('ProfileSection render state:', { loading, error, profile, isEditModalOpen, forceRender });

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    console.log('ProfileSection: Rendering error state:', error);
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-8 h-8 mx-auto mb-4 text-red-600" />
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // No profile found
  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="bg-white rounded-xl shadow-xl shadow-blue-100 border border-blue-500/20 p-8">
            <Building className="w-16 h-16 mx-auto mb-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Create Your Vendor Profile</h2>
            <p className="text-gray-600 mb-6">
              You haven't created a vendor profile yet. Set up your profile to start showcasing your services and connecting with clients.
            </p>
            <button
              onClick={() => {
                console.log('ProfileSection: Create Profile button clicked');
                console.log('ProfileSection: Current isEditModalOpen state:', isEditModalOpen);
                console.log('ProfileSection: Setting isEditModalOpen to true');
                setIsEditModalOpen(true);
                setForceRender(prev => prev + 1);
                console.log('ProfileSection: Modal should now be open');
                
                // Force a re-render to test
                setTimeout(() => {
                  console.log('ProfileSection: After timeout, isEditModalOpen should be true');
                }, 100);
              }}
              className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Create Profile
            </button>
          </div>
        </div>

        {/* Edit Profile Modal - MOVED INSIDE THE NO PROFILE SECTION */}
        {isEditModalOpen && (
          <ModalEditProfile
            onClose={() => {
              console.log('ProfileSection: Modal close button clicked');
              setIsEditModalOpen(false);
            }}
            profile={profile || {
              companyName: '',
              location: { city: '', state: '' },
              experience: { yearsInBusiness: 0, totalProjects: 0 },
              services: [''],
              specializations: [],
              companyPhotos: [],
              projectRange: {
                minBudget: 0,
                maxBudget: 0,
                preferredProjectTypes: ['']
              },
              certifications: []
            }}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">
            Manage your company information and settings
          </p>
          <button
            onClick={() => {
            //   setEditForm(profile);
              setIsEditModalOpen(true);
            }}
            className="flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            <Edit3 className="w-5 h-5 mr-2" />
            Edit Profile
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6">
        {/* Company Header */}
        <div className="bg-white rounded-xl shadow-xl shadow-blue-100 border border-blue-500/20 mb-8">
          <div className="p-8">
            <div className="flex items-start space-x-6">
              <div className="flex-shrink-0">
                {profile.companyLogo ? (
                  <img
                    src={profile.companyLogo}
                    alt={profile.companyName}
                    className="w-24 h-24 rounded-xl object-cover shadow-xl shadow-blue-100 border-4 border-blue-500/20"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-gray-200 flex items-center justify-center shadow-xl shadow-blue-100 border-4 border-blue-500/20">
                    <Building className="w-8 h-8 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h2 className="text-3xl font-bold text-gray-900">
                    {profile.companyName}
                  </h2>
                  <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${
                    profile.isVerified 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    <CheckCircle className="w-4 h-4" />
                    <span>{profile.isVerified ? 'Verified' : 'Pending Verification'}</span>
                  </div>
                </div>
                <div className="flex items-center text-gray-600 mb-4">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    <span>
                      {profile.location?.city || 'N/A'}, {profile.location?.state || 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.specializations?.length > 0 ? (
                    profile.specializations.map((spec, index) => (
                      <span
                        key={index}
                        className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        {spec}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 text-sm">No specializations added</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Information */}
          <div className="lg:col-span-2 space-y-8">
            {/* Location Information */}
            <div className="bg-white rounded-xl shadow-xl shadow-blue-100 border border-blue-500/20">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">
                  Location Information
                </h3>
              </div>
              <div className="p-6">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-blue-600 mt-1" />
                  <div>
                    <p className="font-medium text-gray-900">Location</p>
                    <p className="text-gray-600 mt-1">
                      {profile.location?.city || 'N/A'}, {profile.location?.state || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Services */}
            <div className="bg-white rounded-xl shadow-xl shadow-blue-100 border border-blue-500/20">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">
                  Services Offered
                </h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profile.services?.length > 0 ? (
                    profile.services.map((service, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg"
                      >
                        <Briefcase className="w-5 h-5 text-blue-600" />
                        <span className="font-medium text-gray-900">
                          {service}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-8">
                      <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">No services added yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Company Photos */}
            <div className="bg-white rounded-xl shadow-xl shadow-blue-100 border border-blue-500/20">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">
                  Company Gallery
                </h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {profile.companyPhotos?.length > 0 ? (
                    profile.companyPhotos.map((photo, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={photo}
                          alt={`Company photo ${index + 1}`}
                          className="w-full h-48 object-cover rounded-lg shadow-md group-hover:shadow-lg transition-shadow duration-200"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-lg transition-all duration-200"></div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-3 text-center py-12">
                      <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No company photos uploaded yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Business Statistics */}
            <div className="bg-white rounded-xl shadow-xl shadow-blue-100 border border-blue-500/20">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">
                  Business Statistics
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-6 h-6 text-blue-600" />
                    <span className="font-medium text-gray-900">
                      Years in Business
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-blue-600">
                    {profile.experience.yearsInBusiness}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Building className="w-6 h-6 text-green-600" />
                    <span className="font-medium text-gray-900">
                      Total Projects
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-green-600">
                    {profile.experience.totalProjects}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Star className="w-6 h-6 text-yellow-600" />
                    <span className="font-medium text-gray-900">Rating</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-yellow-600">
                      {profile.ratings?.average?.toFixed(1) || '0.0'}
                    </span>
                    {profile.ratings?.count > 0 && (
                      <p className="text-xs text-gray-500">
                        ({profile.ratings.count} reviews)
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Project Range & Certifications */}
            <div className="bg-white rounded-xl shadow-xl shadow-blue-100 border border-blue-500/20">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">
                  Project Range & Certifications
                </h3>
              </div>
              <div className="p-6 space-y-4">
                {profile.projectRange && (
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <Building className="w-5 h-5 text-blue-600 mt-1" />
                      <div>
                        <p className="font-medium text-gray-900">Budget Range</p>
                        <p className="text-gray-600">
                          ₹{profile.projectRange.minBudget?.toLocaleString() || 'N/A'} - ₹{profile.projectRange.maxBudget?.toLocaleString() || 'N/A'}
                        </p>
                      </div>
                    </div>
                    {profile.projectRange.preferredProjectTypes?.length > 0 && (
                      <div className="flex items-start space-x-3">
                        <Briefcase className="w-5 h-5 text-blue-600 mt-1" />
                        <div>
                          <p className="font-medium text-gray-900">Preferred Project Types</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {profile.projectRange.preferredProjectTypes.map((type, index) => (
                              <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                {type}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {profile.certifications?.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <Shield className="w-5 h-5 text-blue-600 mt-1" />
                      <div>
                        <p className="font-medium text-gray-900">Certifications</p>
                        <div className="space-y-2 mt-2">
                          {profile.certifications.map((cert, index) => (
                            <div key={index} className="bg-gray-50 p-3 rounded-lg">
                              <p className="font-medium text-sm">{cert.name}</p>
                              <p className="text-xs text-gray-600">{cert.issuedBy} - {cert.year}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {(!profile.projectRange && !profile.certifications?.length) && (
                  <div className="text-center py-4">
                    <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">No additional information added</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal - For existing profiles */}
      {isEditModalOpen && (
        <ModalEditProfile
          onClose={() => {
            console.log('ProfileSection: Modal close button clicked');
            setIsEditModalOpen(false);
          }}
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
        />
      )}
    </div>
  );
};

export default ProfileSection;
