import CopyButton from './CopyButton';
import { useClipboard } from '../../hooks/useClipboard';

const CodeBlock = ({ code, language }) => {
  const { copy, isCopied } = useClipboard();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-medium text-gray-800">CSSコード</h2>
        <CopyButton text={code} isCopied={isCopied(code)} onCopy={copy} />
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-3 md:p-4">
        <pre className="overflow-x-auto">
          <code className="block font-mono text-xs leading-relaxed text-gray-700">
            {code}
          </code>
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
