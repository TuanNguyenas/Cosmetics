const SignUpLayout = ({ children }) => {
  return (
    <div className="w-screen h-screen min-h-[600px] min-w-[900px] bg-white flex items-center justify-center">
      {/* Full width container for children (SignUpForm) */}
      <div className="w-full h-full flex items-center justify-center bg-sky-100">
        {children}
      </div>
    </div>
  );
};

export default SignUpLayout;