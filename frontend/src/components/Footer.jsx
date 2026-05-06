import { assets } from "../assets/assets_frontend/assets";
const Footer = () => {
  return (
    <div className="md:mx-10">
      <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm">
        {/* ---------- Section 01 ---------- */}
        <div>
          <img className="mb-5 w-40" src={assets.logo} alt="" />
          <p className="w-full md:w-2/3 text-gray-600 leading-6">
            NMU_QuickClinic is a university project developed by a team of students at New Mansoura University for the Advanced Web Programming course.
          </p>
        </div>

        {/* ---------- Section 02 ---------- */}
        <div>
          <p className="text-xl font-medium mb-5">COMPANY</p>
          <ul className="flex flex-col gap-2 text-gray-600">
            <li>Home</li>
            <li>About Us</li>
            <li>Contact Us</li>
            <li>Privacy Policy</li>
          </ul>
        </div>

        {/* ---------- Section 03 ---------- */}
        <div>
          <p className="text-xl font-medium mb-5">GET IN TOUCH</p>
          <ul className="flex flex-col gap-2 text-gray-600">
            <li>01063052352</li>
            <li>ahmed@gmail.com</li>
          </ul>
        </div>
      </div>
      {/* ---------- Copyright Section ---------- */}
      <div>
        <hr />
        <p className="py-5 text-sm text-center ">
          NMU Advanced web project.
        </p>
      </div>
    </div>
  );
};

export default Footer;
