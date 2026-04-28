import AuthenticationImg from "../assets/images/signin.png";

const SignInLayout = ({ children }) => {
  return (
    <div className="w-screen h-screen min-h-[600px] min-w-[900px] bg-white flex">
      {/* Half left: contains form */}
      <div className="w-2/3 h-1/2 bg-[#fee2e3] flex items-center justify-center translate-y-2/3">
        <img className="w-full" src={AuthenticationImg} alt="Sign In" />
      </div>

      {/* Half right: empty or decorative */}
      <div className="w-1/3 h-full flex items-center justify-center">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
};

export default SignInLayout;
