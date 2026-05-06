import { assets } from "../assets/assets_frontend/assets";

const Contact = () => {
  return (
    <div>
      <div className="text-center text-2xl pt-10 text-gray-500 uppercase">
        <p>
          Contact <span className="text-gray-700 font-medium">Us</span>
        </p>
      </div>

      <div className="my-10 flex flex-col md:flex-row gap-10 justify-center mb-28 text-sm">
        <img className="w-full md:max-w-[360px]" src={assets.contact_image} alt="" />
        <div className="flex flex-col justify-center gap-6 items-start">
          <p className="font-semibold text-lg text-gray-600 uppercase">Our Office</p>
          <p className="text-gray-500">New Mansoura, Dakahlia<br />Egypt</p>
          <p className="text-gray-500">Project: NMU_QuickClinic</p>
          <p className="text-gray-500">Email: ahmed@gmail.com</p>
          <p className="text-gray-500">Phone: 01063052352</p>
          <p className="font-semibold text-lg text-gray-600 uppercase">Careers at NMU_QuickClinic</p>
          <p className="text-gray-500">This project is developed by a student team at New Mansoura University as part of the Advanced Web Programming course.</p>
          <p className="text-gray-500">Feel free to contact us for any inquiries or collaboration opportunities.</p>
        </div>
      </div>
    </div>
  );
};

export default Contact;
