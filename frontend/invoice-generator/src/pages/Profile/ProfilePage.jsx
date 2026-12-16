import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Loader2,
  User,
  Mail,
  Building,
  FileText,
  Phone,
  MapPin,
} from "lucide-react";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPath";
import toast from "react-hot-toast";
import InputField from "../../components/ui/InputField";
import TextAreaField from "../../components/ui/TextAreaField";

const ProfilePage = () => {
  const { user, loading, updateUser } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    businessName: "",
    businessDescription: "",
    address: "",
    phone: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        businessName: user.businessName || "",
        businessDescription: user.businessDescription || "",
        address: user.address || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      const response = await axiosInstance.put(
        API_PATHS.AUTH.UPDATE_PROFILE,
        formData,
      );
      updateUser(response.data);
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error("Profile updated failed");
      console.log(error);
    } finally {
      setIsUpdating(false);
    }
  };
  if (loading)
    return (
      <div className="flex justify-center  items-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden max-w-4xl mx-auto">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
        <h3 className="text-lg font-semibold text-slate-900">My Profile</h3>
      </div>

      <form onSubmit={handleUpdateProfile}>
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="email"
                readOnly
                value={user?.email || ""}
                className="w-full h-10 pl-10 py-2 pr-3 border border-slate-200 rounded-lg disabled:cursor-not-allowed disabled:bg-slate-50"
                disabled
              />
            </div>
          </div>
          <InputField
            label="Full Name"
            name="name"
            icon={User}
            type="text"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter your full name"
          />

          <div className="pt-6 border-t border-slate-200">
            <h4 className="text-lg font-medium text-slate-900">
              Business Information
            </h4>
            <p className="text-slate-600 text-sm mt-1 mb-6">
              This will be used to pre-fill the "Bill From" section of your
              invoice.
            </p>
            <div className="space-y-4">
              <InputField
                label="Business Name"
                name="businessName"
                icon={Building}
                type="text"
                value={formData.businessName}
                onChange={handleInputChange}
                placeholder="Enter your business name"
              />
              <InputField
                label="Business Description"
                name="businessDescription"
                icon={FileText}
                type="text"
                value={formData.businessDescription}
                onChange={handleInputChange}
                placeholder="e.g., Official Tax Invoice & Receipt or IT Solutions"
              />
              <TextAreaField
                label="Address"
                name="address"
                icon={MapPin}
                value={formData.address}
                onChange={handleInputChange}
                placeholder="123 Main st, Any Town BD"
              />
              <InputField
                label="Phone"
                name="phone"
                icon={Phone}
                type="tel"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="018..."
              />
            </div>
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex items-center justify-center px-4 py-2 h-10 bg-blue-900 hover:bg-blue-800 text-white text-sm font-medium rounded-lg transition-colors duration-200 focus-outline-none focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed  "
          >
            {isUpdating ? (
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            ) : null}
            {isUpdating ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
