import { Plus, Save, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const ModalEditProfile = ({ onClose, profile, onUpdateProfile }) => {
  console.log('ModalEditProfile: Component initialized with profile:', profile);
  const [editForm, setEditForm] = useState(profile);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const modalRef = useRef(null);

  useEffect(() => {
    if (modalRef.current) {
      // Scroll modal into view when opened
      modalRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  useEffect(() => {
    setEditForm(profile);
    setErrors({}); // Clear errors when profile changes
  }, [profile]);

  // Validation functions
  const validateForm = () => {
    const newErrors = {};

    // Company Name validation
    if (!editForm.companyName || editForm.companyName.trim() === '') {
      newErrors.companyName = 'Company name is required';
    }

    // Location validation
    if (!editForm.location?.city || editForm.location.city.trim() === '') {
      newErrors.city = 'City is required';
    }
    if (!editForm.location?.state || editForm.location.state.trim() === '') {
      newErrors.state = 'State is required';
    }

    // Experience validation
    if (!editForm.experience?.yearsInBusiness || editForm.experience.yearsInBusiness < 0) {
      newErrors.yearsInBusiness = 'Years in business must be 0 or greater';
    }
    if (!editForm.experience?.totalProjects || editForm.experience.totalProjects < 0) {
      newErrors.totalProjects = 'Total projects must be 0 or greater';
    }

    // Services validation
    const validServices = editForm.services?.filter(service => service.trim() !== '') || [];
    if (validServices.length === 0) {
      newErrors.services = 'At least one service is required';
    }

    // Project Range validation
    if (editForm.projectRange) {
      if (editForm.projectRange.minBudget < 0) {
        newErrors.minBudget = 'Minimum budget cannot be negative';
      }
      if (editForm.projectRange.maxBudget < 0) {
        newErrors.maxBudget = 'Maximum budget cannot be negative';
      }
      if (editForm.projectRange.minBudget > editForm.projectRange.maxBudget) {
        newErrors.budgetRange = 'Minimum budget cannot be greater than maximum budget';
      }
      
      const validProjectTypes = editForm.projectRange.preferredProjectTypes?.filter(type => type.trim() !== '' && type !== '') || [];
      if (validProjectTypes.length === 0) {
        newErrors.preferredProjectTypes = 'At least one project type is required';
      }
    }

    // Certifications validation
    if (editForm.certifications && editForm.certifications.length > 0) {
      editForm.certifications.forEach((cert, index) => {
        if (!cert.name || cert.name.trim() === '') {
          newErrors[`certification_${index}_name`] = 'Certification name is required';
        }
        if (!cert.issuedBy || cert.issuedBy.trim() === '') {
          newErrors[`certification_${index}_issuedBy`] = 'Issuing organization is required';
        }
        if (!cert.year || cert.year < 1900 || cert.year > new Date().getFullYear()) {
          newErrors[`certification_${index}_year`] = 'Valid year is required';
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    console.log('ModalEditProfile: Form submitted with data:', editForm);
    
    // Validate form before submission
    if (!validateForm()) {
      console.log('ModalEditProfile: Form validation failed:', errors);
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Clean the form data to match backend schema
      const cleanedData = {
        companyName: editForm.companyName,
        location: {
          city: editForm.location?.city || '',
          state: editForm.location?.state || ''
        },
        experience: {
          yearsInBusiness: editForm.experience?.yearsInBusiness || 0,
          totalProjects: editForm.experience?.totalProjects || 0
        },
        services: editForm.services?.filter(service => service.trim() !== '') || [],
        specializations: editForm.specializations?.filter(spec => spec.trim() !== '') || [],
        companyPhotos: editForm.companyPhotos?.filter(photo => photo.trim() !== '') || [],
        companyLogo: editForm.companyLogo || '',
        projectRange: editForm.projectRange ? {
          minBudget: editForm.projectRange.minBudget || 0,
          maxBudget: editForm.projectRange.maxBudget || 0,
          preferredProjectTypes: editForm.projectRange.preferredProjectTypes?.filter(type => type.trim() !== '' && type !== '') || []
        } : undefined,
        certifications: editForm.certifications?.filter(cert => 
          cert.name && cert.issuedBy && cert.year
        ) || []
      };
      
      console.log('ModalEditProfile: Cleaned data for submission:', cleanedData);
      await onUpdateProfile(cleanedData);
      onClose();
    } catch (error) {
      console.error('ModalEditProfile: Error during submission:', error);
      // Handle API errors
      if (error.response?.data?.message) {
        setErrors({ general: error.response.data.message });
      } else if (error.response?.data?.errors) {
        const apiErrors = {};
        error.response.data.errors.forEach(err => {
          apiErrors[err.field || 'general'] = err.message;
        });
        setErrors(apiErrors);
      } else {
        setErrors({ general: 'An unexpected error occurred. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field, value) => {
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    if (field.includes(".")) {
      const [parent, child] = field.split(".");
      setEditForm((prev) => ({
        ...prev,
        [parent]: {
          ...(prev[parent] || {}),
          [child]: value,
        },
      }));
    } else {
      setEditForm((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const addService = () => {
    setEditForm((prev) => ({
      ...prev,
      services: [...prev.services, ""],
    }));
  };

  const removeService = (index) => {
    setEditForm((prev) => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index),
    }));
  };

  const updateService = (index, value) => {
    setEditForm((prev) => ({
      ...prev,
      services: prev.services.map((service, i) =>
        i === index ? value : service
      ),
    }));
  };

  const addSpecialization = () => {
    setEditForm((prev) => ({
      ...prev,
      specializations: [...prev.specializations, ""],
    }));
  };

  const removeSpecialization = (index) => {
    setEditForm((prev) => ({
      ...prev,
      specializations: prev.specializations.filter((_, i) => i !== index),
    }));
  };

  const updateSpecialization = (index, value) => {
    setEditForm((prev) => ({
      ...prev,
      specializations: prev.specializations.map((spec, i) =>
        i === index ? value : spec
      ),
    }));
  };

  const addPreferredProjectType = () => {
    setEditForm((prev) => ({
      ...prev,
      projectRange: {
        ...prev.projectRange,
        preferredProjectTypes: [...(prev.projectRange?.preferredProjectTypes || []), ""],
      },
    }));
  };

  const removePreferredProjectType = (index) => {
    setEditForm((prev) => ({
      ...prev,
      projectRange: {
        ...prev.projectRange,
        preferredProjectTypes: prev.projectRange?.preferredProjectTypes?.filter((_, i) => i !== index) || [],
      },
    }));
  };

  const updatePreferredProjectType = (index, value) => {
    setEditForm((prev) => ({
      ...prev,
      projectRange: {
        ...prev.projectRange,
        preferredProjectTypes: prev.projectRange?.preferredProjectTypes?.map((type, i) =>
          i === index ? value : type
        ) || [],
      },
    }));
  };

  console.log('ModalEditProfile: Rendering modal with editForm:', editForm);
  
  return (
    <div
      className="fixed inset-0 bg-black/60 bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={onClose}
      style={{ zIndex: 9999 }}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 rounded-t-2xl border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
          <h2 className="text-2xl font-bold text-gray-900">
            Edit Company Profile
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <form
          onSubmit={handleEditSubmit}
          className="overflow-y-auto"
          style={{ maxHeight: "calc(90vh - 145px)" }}
        >
          <div className="p-6 space-y-8">
            {/* General Error Display */}
            {errors.general && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <X className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">
                      Error
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      {errors.general}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Company Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Company Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.companyName}
                    onChange={(e) =>
                      handleInputChange("companyName", e.target.value)
                    }
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.companyName ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {errors.companyName && (
                    <p className="mt-1 text-sm text-red-600">{errors.companyName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Logo URL
                  </label>
                  <input
                    type="url"
                    value={editForm.companyLogo}
                    onChange={(e) =>
                      handleInputChange("companyLogo", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Location
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={editForm.location.address}
                    onChange={(e) =>
                      handleInputChange("location.address", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.location.city}
                    onChange={(e) =>
                      handleInputChange("location.city", e.target.value)
                    }
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.city ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {errors.city && (
                    <p className="mt-1 text-sm text-red-600">{errors.city}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.location.state}
                    onChange={(e) =>
                      handleInputChange("location.state", e.target.value)
                    }
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.state ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {errors.state && (
                    <p className="mt-1 text-sm text-red-600">{errors.state}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={editForm.location.pincode}
                    onChange={(e) =>
                      handleInputChange("location.pincode", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>


            {/* Experience */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Experience
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Years in Business <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.experience.yearsInBusiness}
                    onChange={(e) =>
                      handleInputChange(
                        "experience.yearsInBusiness",
                        parseInt(e.target.value) || 0
                      )
                    }
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.yearsInBusiness ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {errors.yearsInBusiness && (
                    <p className="mt-1 text-sm text-red-600">{errors.yearsInBusiness}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Projects <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.experience.totalProjects}
                    onChange={(e) =>
                      handleInputChange(
                        "experience.totalProjects",
                        parseInt(e.target.value) || 0
                      )
                    }
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.totalProjects ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {errors.totalProjects && (
                    <p className="mt-1 text-sm text-red-600">{errors.totalProjects}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Services */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Services
                </h3>
                <button
                  type="button"
                  onClick={addService}
                  className="flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Service
                </button>
              </div>
              <div className="space-y-2">
                {editForm.services.map((service, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={service}
                      onChange={(e) => updateService(index, e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter service"
                    />
                    <button
                      type="button"
                      onClick={() => removeService(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {errors.services && (
                  <p className="text-sm text-red-600">{errors.services}</p>
                )}
              </div>
            </div>

            {/* Specializations */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Specializations
                </h3>
                <button
                  type="button"
                  onClick={addSpecialization}
                  className="flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Specialization
                </button>
              </div>
              <div className="space-y-2">
                {editForm.specializations.map((spec, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={spec}
                      onChange={(e) =>
                        updateSpecialization(index, e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter specialization"
                    />
                    <button
                      type="button"
                      onClick={() => removeSpecialization(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Budget Range */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Project Budget Range
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Budget (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.projectRange?.minBudget || ''}
                    onChange={(e) =>
                      handleInputChange("projectRange.minBudget", parseInt(e.target.value) || 0)
                    }
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.minBudget ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="e.g., 1000000"
                  />
                  {errors.minBudget && (
                    <p className="mt-1 text-sm text-red-600">{errors.minBudget}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Budget (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.projectRange?.maxBudget || ''}
                    onChange={(e) =>
                      handleInputChange("projectRange.maxBudget", parseInt(e.target.value) || 0)
                    }
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.maxBudget ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="e.g., 10000000"
                  />
                  {errors.maxBudget && (
                    <p className="mt-1 text-sm text-red-600">{errors.maxBudget}</p>
                  )}
                </div>
              </div>
              {errors.budgetRange && (
                <p className="mt-2 text-sm text-red-600">{errors.budgetRange}</p>
              )}
            </div>

            {/* Preferred Project Types */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Preferred Project Types
                </h3>
                <button
                  type="button"
                  onClick={addPreferredProjectType}
                  className="flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Project Type
                </button>
              </div>
              <div className="space-y-2">
                {editForm.projectRange?.preferredProjectTypes?.map((type, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <select
                      value={type}
                      onChange={(e) => updatePreferredProjectType(index, e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select project type</option>
                      <option value="residential">Residential</option>
                      <option value="commercial">Commercial</option>
                      <option value="industrial">Industrial</option>
                      <option value="infrastructure">Infrastructure</option>
                      <option value="interior">Interior</option>
                      <option value="renovation">Renovation</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removePreferredProjectType(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {errors.preferredProjectTypes && (
                  <p className="text-sm text-red-600">{errors.preferredProjectTypes}</p>
                )}
              </div>
            </div>

            {/* Legal Information (Read-only) */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Legal Information (Read-only)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    GST Number
                  </label>
                  <input
                    type="text"
                    value={editForm.gstNumber}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    GST Registration Date
                  </label>
                  <input
                    type="date"
                    value={editForm.gstRegistrationDate}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end space-x-4 p-6 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`flex items-center px-6 py-2 rounded-lg transition-colors duration-200 ${
                isSubmitting 
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <Save className="w-4 h-4 mr-2" />
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
