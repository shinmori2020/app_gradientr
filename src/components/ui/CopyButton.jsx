const CopyButton = ({ text, isCopied, onCopy, isDarkMode = false }) => {
  return (
    <button
      onClick={() => onCopy(text)}
      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
        isDarkMode
          ? 'border-gray-600 bg-gray-700 text-gray-200 hover:bg-gray-600'
          : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
      }`}
    >
      {isCopied ? 'Copied!' : 'Copy'}
    </button>
  );
};

export default CopyButton;
