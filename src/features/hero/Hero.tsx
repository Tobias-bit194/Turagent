export default function Hero() {
  return (
    <section className="relative -mx-[50px] h-[300px] overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1800')",
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--background)] to-transparent" />

      <div className="relative z-10 mx-auto w-[calc(100%-100px)] pt-5">
        <p className="mb-2 text-[10px] tracking-[6px] text-[#f5c65b]">
          — LUXURY TRAVEL
        </p>

        <h2 className="font-serif text-[49px] leading-[0.95] text-white">
          <span className="text-[#f5c65b]">Dunyo</span> sizni
          <br />
          <span className="ml-16">kutmoqda</span>
        </h2>

        <p className="mt-3 text-[15px] leading-6 text-[#d4d6df]">
          Eng yaxshi yo‘nalishlar, eng qulay narxlar
          <br />
          va unutilmas sayohatlar!
        </p>
      </div>
    </section>
  );
}
