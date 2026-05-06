import { useContext, useEffect, useState } from "react";
import { DoctorContext } from "../../context/DoctorContext";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import axios from "axios";
import { toast } from "react-toastify";

const DoctorProfile = () => {
  const { dToken, profileData, setProfileData, getProfileData } =
    useContext(DoctorContext);
  const { currencySymbol, backendUrl } = useContext(AppContext);

  const [isEdit, setIsEdit] = useState(false);
  const [imageFile, setImageFile] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");

  const allTimeSlots = [];
  let t = new Date();
  t.setHours(10, 0, 0, 0);
  let endT = new Date();
  endT.setHours(20, 30, 0, 0);
  while (t <= endT) {
    allTimeSlots.push(
      t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
    t.setMinutes(t.getMinutes() + 30);
  }

  const getNormalizedSlots = (slotsData) => {
    if (!slotsData) return [];
    if (Array.isArray(slotsData)) {
      // Filter out invalid items like {} that cause crashes
      return slotsData.filter(d => d && d.date && Array.isArray(d.slots));
    }
    // Migrate legacy object: { "29_4_2026": ["10:00"] }
    return Object.entries(slotsData).map(([key, val]) => {
       const parts = key.split('_');
       if (parts.length === 3) {
         return { date: `${parts[2]}-${String(parts[1]).padStart(2, '0')}-${String(parts[0]).padStart(2, '0')}`, slots: Array.isArray(val) ? val : [] };
       }
       return { date: key, slots: Array.isArray(val) ? val : [] };
    });
  };

  const handleSlotToggle = (dateStr, time) => {
    setProfileData((prev) => {
      let slotsArray = [...getNormalizedSlots(prev.available_slots)];
      let dayIndex = slotsArray.findIndex(d => d.date === dateStr);
      
      if (dayIndex === -1) {
        slotsArray.push({ date: dateStr, slots: [time] });
      } else {
        const dayObj = { ...slotsArray[dayIndex] };
        if (dayObj.slots.includes(time)) {
          dayObj.slots = dayObj.slots.filter(t => t !== time);
        } else {
          dayObj.slots = [...dayObj.slots, time];
        }
        slotsArray[dayIndex] = dayObj;
      }
      return { ...prev, available_slots: slotsArray };
    });
  };

  const removeDate = (dateStr) => {
     setProfileData(prev => ({
       ...prev,
       available_slots: getNormalizedSlots(prev.available_slots).filter(d => d.date !== dateStr)
     }));
  };

  const updateDoctorProfile = async () => {
    try {
      const formData = new FormData();
      formData.append("name", profileData.name);
      formData.append("speciality", profileData.speciality);
      formData.append("degree", profileData.degree);
      formData.append("experience", profileData.experience);
      formData.append("about", profileData.about);
      formData.append("fees", profileData.fees);
      formData.append("address", JSON.stringify(profileData.address));
      formData.append("available", profileData.available);
      formData.append(
        "available_slots",
        JSON.stringify(profileData.available_slots || {})
      );

      if (imageFile) {
        formData.append("image", imageFile);
      }

      const { data } = await axios.post(
        backendUrl + "/api/doctor/update-profile",
        formData,
        { headers: { dToken } }
      );

      if (data.success) {
        toast.success(data.message);
        setIsEdit(false);
        setImageFile(false);
        getProfileData();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update profile"
      );
    }
  };

  useEffect(() => {
    if (dToken) {
      getProfileData();
    }
  }, [dToken]);


  return (
    profileData && (
      <div>
        <div className="flex flex-col gap-4 m-5">
          <div>
            <label htmlFor="doc-img" className="cursor-pointer">
              <img
                className="bg-primary/80 w-full sm:max-w-64 rounded-lg"
                src={imageFile ? URL.createObjectURL(imageFile) : profileData.image}
                alt=""
              />
            </label>
            {isEdit && (
              <input
                onChange={(e) => setImageFile(e.target.files[0])}
                type="file"
                id="doc-img"
                hidden
              />
            )}
          </div>

          <div className="flex-1 border border-stone-100 rounded-lg p-8 py-7 bg-white">
            <div className="flex flex-col gap-2">
              {isEdit ? (
                <input
                  className="text-3xl font-medium text-gray-700 border rounded px-2 w-full max-w-sm"
                  type="text"
                  value={profileData.name}
                  onChange={(e) =>
                    setProfileData((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              ) : (
                <p className="flex items-center gap-2 text-3xl font-medium text-gray-700">
                  {profileData.name}
                </p>
              )}

              <div className="flex items-center gap-2 mt-1 text-gray-600">
                {isEdit ? (
                  <>
                    <input
                      className="border rounded px-2 w-32"
                      type="text"
                      value={profileData.degree}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          degree: e.target.value,
                        }))
                      }
                    />
                    <span>-</span>
                    <select
                      className="border rounded px-2"
                      value={profileData.speciality}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          speciality: e.target.value,
                        }))
                      }
                    >
                      <option value="General physician">General physician</option>
                      <option value="Gynecologist">Gynecologist</option>
                      <option value="Dermatologist">Dermatologist</option>
                      <option value="Pediatricians">Pediatricians</option>
                      <option value="Neurologist">Neurologist</option>
                      <option value="Gastroenterologist">Gastroenterologist</option>
                    </select>
                  </>
                ) : (
                  <p>
                    {profileData.degree} - {profileData.speciality}
                  </p>
                )}

                {isEdit ? (
                  <input
                    className="border rounded px-2 w-20 text-xs"
                    type="text"
                    value={profileData.experience}
                    onChange={(e) =>
                      setProfileData((prev) => ({
                        ...prev,
                        experience: e.target.value,
                      }))
                    }
                  />
                ) : (
                  <button className="py-0.5 px-2 border text-xs rounded-full border-primary text-primary">
                    {profileData.experience}
                  </button>
                )}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1 text-sm font-medium text-neutral-800 mt-3">
                About:
              </p>
              {isEdit ? (
                <textarea
                  className="w-full border rounded p-2 mt-1"
                  rows={4}
                  value={profileData.about}
                  onChange={(e) =>
                    setProfileData((prev) => ({ ...prev, about: e.target.value }))
                  }
                />
              ) : (
                <p className="text-sm text-gray-600 max-w-[700px] mt-1 text-justify">
                  {profileData.about}
                </p>
              )}
            </div>

            <p className="text-gray-600 font-medium mt-4">
              Appointment fee:{" "}
              <span className="text-gray-800">
                {currencySymbol}{" "}
                {isEdit ? (
                  <input
                    className="border rounded pl-2 w-24"
                    type="number"
                    onChange={(e) =>
                      setProfileData((prev) => ({
                        ...prev,
                        fees: e.target.value,
                      }))
                    }
                    value={profileData.fees}
                  />
                ) : (
                  profileData.fees
                )}
              </span>
            </p>

            <div className="flex gap-2 py-2 mt-2">
              <p className="font-medium">Address:</p>
              <div className="text-sm">
                {isEdit ? (
                  <>
                    <input
                      className="border rounded pl-2 mb-1 w-full"
                      type="text"
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          address: { ...prev.address, line1: e.target.value },
                        }))
                      }
                      value={profileData.address.line1}
                    />
                    <br />
                    <input
                      className="border rounded pl-2 w-full"
                      type="text"
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          address: { ...prev.address, line2: e.target.value },
                        }))
                      }
                      value={profileData.address.line2}
                    />
                  </>
                ) : (
                  <>
                    {profileData.address.line1}
                    <br />
                    {profileData.address.line2}
                  </>
                )}
              </div>
            </div>

            <div className="flex gap-1 pt-2 items-center font-medium">
              <input
                onChange={(e) =>
                  isEdit &&
                  setProfileData((prev) => ({
                    ...prev,
                    available: !prev.available,
                  }))
                }
                checked={profileData.available}
                className="cursor-pointer w-4 h-4"
                type="checkbox"
                id="available"
              />
              <label htmlFor="available" className="cursor-pointer">Currently Available</label>
            </div>

            {/* Time Slot Management Section */}
            {isEdit && (
              <div className="mt-8 border-t pt-6">
                <p className="text-lg font-medium text-gray-700 mb-4">Manage Available Time Slots</p>
                <div className="flex flex-col gap-6">

                  {/* List of existing dates */}
                  {getNormalizedSlots(profileData.available_slots).map((dayObj, i) => (
                    <div key={i} className="p-4 border rounded bg-gray-50">
                      <div className="flex justify-between items-center mb-3">
                        <p className="font-semibold text-gray-700">{dayObj.date ? new Date(dayObj.date).toDateString() : "Unknown Date"}</p>
                        <button onClick={() => removeDate(dayObj.date)} className="text-sm text-red-500 hover:underline">Remove Day</button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {allTimeSlots.map((time, idx) => {
                          const isSelected = (dayObj.slots || []).includes(time);
                          return (
                            <div 
                              key={idx}
                              onClick={() => handleSlotToggle(dayObj.date, time)}
                              className={`px-3 py-1.5 rounded-full cursor-pointer text-xs font-medium transition-all ${
                                isSelected 
                                  ? "bg-primary text-white border border-primary" 
                                  : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-100"
                              }`}
                            >
                              {time}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {/* Add a new date */}
                  <div className="mt-2 p-4 border border-dashed border-gray-300 rounded flex flex-col sm:flex-row gap-4 items-center">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Add Another Date:</label>
                      <input 
                        type="date" 
                        className="border rounded px-3 py-2 text-gray-600 focus:outline-primary"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                      />
                    </div>
                    {selectedDate && !getNormalizedSlots(profileData.available_slots).find(d => d.date === selectedDate) && (
                      <button 
                        onClick={() => {
                          setProfileData(prev => ({
                            ...prev, 
                            available_slots: [...getNormalizedSlots(prev.available_slots), { date: selectedDate, slots: [] }]
                          }));
                          setSelectedDate("");
                        }}
                        className="mt-5 sm:mt-0 px-4 py-2 bg-primary text-white text-sm rounded hover:bg-opacity-90 transition-all duration-300"
                      >
                        Add Date
                      </button>
                    )}
                  </div>

                </div>
              </div>
            )}

            <div className="mt-8">
              {isEdit ? (
                <button
                  onClick={updateDoctorProfile}
                  className="px-8 py-2 border border-primary text-sm rounded-full text-white bg-primary cursor-pointer hover:bg-opacity-90 transition-all duration-300"
                >
                  Save Profile
                </button>
              ) : (
                <button
                  onClick={() => setIsEdit(true)}
                  className="px-8 py-2 border border-primary text-sm rounded-full text-primary cursor-pointer hover:bg-primary hover:text-white transition-all duration-300"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  );
};

export default DoctorProfile;
