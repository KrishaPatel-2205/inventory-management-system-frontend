export default function Spinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="relative">
        <div className="h-12 w-12 rounded-full border-t-2 border-b-2 border-brand-500 animate-spin"></div>
        <div className="absolute inset-0 m-auto h-6 w-6 rounded-full border-t-2 border-b-2 border-blue-500 animate-spin animate-reverse"></div>
      </div>
    </div>
  );
}
