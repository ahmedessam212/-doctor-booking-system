import { useState, useRef, useContext } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { AdminContext } from "../../context/AdminContext";

const SPECIALITIES = [
  "General physician",
  "Gynecologist",
  "Dermatologist",
  "Pediatricians",
  "Neurologist",
  "Gastroenterologist",
];

const DoctorRegister = ({ onBack }) => {
  const { backendUrl } = useContext(AdminContext);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const imgRef = useRef(null);
  const [imgPreview, setImgPreview] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    speciality: SPECIALITIES[0],
    degree: "",
    experience: "",
    about: "",
    fees: "",
    addressLine1: "",
    addressLine2: "",
  });

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setImgPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const imageFile = imgRef.current?.files[0];
    if (!imageFile) {
      toast.error("Please upload a profile photo");
      return;
    }

    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("email", form.email);
    fd.append("password", form.password);
    fd.append("speciality", form.speciality);
    fd.append("degree", form.degree);
    fd.append("experience", form.experience);
    fd.append("about", form.about);
    fd.append("fees", form.fees);
    fd.append(
      "address",
      JSON.stringify({ line1: form.addressLine1, line2: form.addressLine2 })
    );
    fd.append("image", imageFile);

    setLoading(true);
    try {
      const { data } = await axios.post(backendUrl + "/api/doctor/register", fd);
      if (data.success) {
        setSubmitted(true);
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-xl font-semibold text-gray-800">Registration Submitted!</p>
        <p className="text-sm text-gray-500 max-w-xs">
          Your application is under review by the admin. You will be able to log in once approved.
        </p>
        <button
          onClick={onBack}
          className="mt-2 text-sm text-primary underline cursor-pointer"
        >
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
      <p className="text-2xl font-semibold text-center">
        <span className="text-primary">Doctor</span> Sign Up
      </p>
      <p className="text-xs text-gray-500 text-center -mt-2">
        Your account will be reviewed by admin before activation.
      </p>

      {/* Profile photo */}
      <div
        className="flex flex-col items-center gap-2 cursor-pointer"
        onClick={() => imgRef.current?.click()}
      >
        <div className="w-20 h-20 rounded-full border-2 border-dashed border-primary overflow-hidden flex items-center justify-center bg-blue-50">
          {imgPreview ? (
            <img src={imgPreview} alt="preview" className="w-full h-full object-cover" />
          ) : (
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 4v16m8-8H4" />
            </svg>
          )}
        </div>
        <span className="text-xs text-primary">Upload photo</span>
        <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
      </div>

      {/* Name + Email */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs mb-1">Full Name</p>
          <input name="name" value={form.name} onChange={handleChange} required
            className="border border-[#DADADA] rounded w-full p-2 text-sm" placeholder="Dr. Name" />
        </div>
        <div>
          <p className="text-xs mb-1">Email</p>
          <input name="email" type="email" value={form.email} onChange={handleChange} required
            className="border border-[#DADADA] rounded w-full p-2 text-sm" placeholder="email@example.com" />
        </div>
      </div>

      {/* Password */}
      <div>
        <p className="text-xs mb-1">Password (min 8 chars)</p>
        <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={8}
          className="border border-[#DADADA] rounded w-full p-2 text-sm" />
      </div>

      {/* Speciality + Degree */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs mb-1">Speciality</p>
          <select name="speciality" value={form.speciality} onChange={handleChange}
            className="border border-[#DADADA] rounded w-full p-2 text-sm">
            {SPECIALITIES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <p className="text-xs mb-1">Degree</p>
          <input name="degree" value={form.degree} onChange={handleChange} required
            className="border border-[#DADADA] rounded w-full p-2 text-sm" placeholder="MBBS" />
        </div>
      </div>

      {/* Experience + Fees */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs mb-1">Experience</p>
          <input name="experience" value={form.experience} onChange={handleChange} required
            className="border border-[#DADADA] rounded w-full p-2 text-sm" placeholder="e.g. 4 Years" />
        </div>
        <div>
          <p className="text-xs mb-1">Consultation Fees ($)</p>
          <input name="fees" type="number" min={0} value={form.fees} onChange={handleChange} required
            className="border border-[#DADADA] rounded w-full p-2 text-sm" placeholder="50" />
        </div>
      </div>

      {/* Address */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs mb-1">Address Line 1</p>
          <input name="addressLine1" value={form.addressLine1} onChange={handleChange} required
            className="border border-[#DADADA] rounded w-full p-2 text-sm" />
        </div>
        <div>
          <p className="text-xs mb-1">Address Line 2</p>
          <input name="addressLine2" value={form.addressLine2} onChange={handleChange}
            className="border border-[#DADADA] rounded w-full p-2 text-sm" />
        </div>
      </div>

      {/* About */}
      <div>
        <p className="text-xs mb-1">About / Bio</p>
        <textarea name="about" value={form.about} onChange={handleChange} required rows={3}
          className="border border-[#DADADA] rounded w-full p-2 text-sm resize-none" />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-primary text-white w-full py-2 rounded-md text-sm font-medium disabled:opacity-60 cursor-pointer"
      >
        {loading ? "Submitting..." : "Submit for Review"}
      </button>

      <p className="text-xs text-center text-gray-500">
        Already have an account?{" "}
        <span onClick={onBack} className="text-primary underline cursor-pointer">
          Login here
        </span>
      </p>
    </form>
  );
};

export default DoctorRegister;
