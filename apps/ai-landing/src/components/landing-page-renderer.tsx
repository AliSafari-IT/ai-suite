"use client";

interface LandingPageData {
  heroTitle: string;
  heroSubtitle: string;
  features: { title: string; description: string; icon?: string }[];
  colorPalette: string[];
  ctaText: string;
  bodyText: string;
  seoTitle?: string;
  seoDescription?: string;
  pricing?: { name: string; price: string; features: string[] }[];
}

export function LandingPageRenderer({ data }: { data: LandingPageData }) {
  const primary = data.colorPalette?.[0] || "#1a1a2e";
  const secondary = data.colorPalette?.[1] || "#16213e";
  const accent = data.colorPalette?.[2] || "#0f3460";
  const highlight = data.colorPalette?.[3] || "#e94560";
  const light = data.colorPalette?.[4] || "#f5f5f5";

  return (
    <div className="w-full overflow-hidden rounded-lg border shadow-sm bg-white">
      <section
        className="px-8 py-20 text-center text-white"
        style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
      >
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{data.heroTitle}</h1>
        <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">{data.heroSubtitle}</p>
        <button
          className="px-8 py-3 rounded-lg text-lg font-semibold transition-transform hover:scale-105"
          style={{ backgroundColor: highlight, color: "#fff" }}
        >
          {data.ctaText || "Get Started"}
        </button>
      </section>

      <section className="px-8 py-16" style={{ backgroundColor: light }}>
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12" style={{ color: primary }}>
            Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {data.features?.map((feature, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl mb-4"
                  style={{ backgroundColor: accent }}
                >
                  {feature.icon || String.fromCodePoint(0x2728 + i)}
                </div>
                <h3 className="text-xl font-semibold mb-2" style={{ color: primary }}>
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {data.pricing && data.pricing.length > 0 && (
        <section className="px-8 py-16">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12" style={{ color: primary }}>
              Pricing
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {data.pricing.map((plan, i) => (
                <div
                  key={i}
                  className="rounded-xl p-6 border-2 text-center"
                  style={{ borderColor: i === 1 ? highlight : "#e5e7eb" }}
                >
                  <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                  <p className="text-3xl font-bold mb-4" style={{ color: primary }}>
                    {plan.price}
                  </p>
                  <ul className="text-sm text-gray-600 space-y-2 mb-6">
                    {plan.features?.map((f, j) => (
                      <li key={j}>{f}</li>
                    ))}
                  </ul>
                  <button
                    className="w-full py-2 rounded-lg font-medium text-white"
                    style={{ backgroundColor: i === 1 ? highlight : accent }}
                  >
                    Choose Plan
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="px-8 py-12" style={{ backgroundColor: light }}>
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-gray-700">{data.bodyText}</p>
        </div>
      </section>

      <footer
        className="px-8 py-6 text-center text-white text-sm opacity-80"
        style={{ backgroundColor: primary }}
      >
        {data.seoTitle || data.heroTitle}
      </footer>
    </div>
  );
}
