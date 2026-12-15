export function RingBinderTop() {
  const ringCount = 12;

  return (
    <div
      className="relative w-full pt-4 pb-2 px-6 sm:px-10 select-none"
      aria-hidden="true"
    >
      {/* Top spiral rings + punched holes */}
      <div className="flex items-center justify-between max-w-[980px] mx-auto">
        {Array.from({ length: ringCount }).map((_, idx) => (
          <div
            key={idx}
            className={`flex flex-col items-center ${
              idx % 2 === 1 ? 'hidden sm:flex' : 'flex'
            }`}
          >
            {/* Metallic binder ring loop protruding above the sheet */}
            <div className="relative -mt-8 mb-1 w-3.5 h-9 rounded-full border-[3px] border-[#9C8B7A] bg-gradient-to-b from-[#ECE4D5] via-[#B4A391] to-[#7D6C5C] shadow-[0_2px_4px_rgba(61,50,41,0.22)]">
              <div className="absolute inset-x-[2px] top-1 h-2 rounded-full bg-white/50" />
            </div>
            {/* Punched binder hole on cream paper */}
            <div className="w-4 h-4 rounded-full bg-[#EFE7D6] border border-[#D4C6B0] shadow-[inset_0_2px_3px_rgba(61,50,41,0.18)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
