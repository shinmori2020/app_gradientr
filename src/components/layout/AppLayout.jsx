const AppLayout = ({ title, children }) => {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <header>
          <h1 className="text-lg font-semibold text-gray-800">{title}</h1>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
};

export default AppLayout;
