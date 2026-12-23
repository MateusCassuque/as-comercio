export const site = {
  name: "AS",
  nomeLegal: "AS Comércio Geral e Prestação de Serviços",
  slogan: "Comércio Geral e Prestação de Serviços",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  desc: "AS Comércio Geral e Prestação de Serviços, na Restinga, Lobito: comércio geral, fornecimento a empresas, orçamentos, encomendas e prestação de serviços com atendimento próximo.",
  morada: "Rua Vieira Machado, n.º 52, Restinga, Lobito, Angola",
  moradaCurta: "Rua Vieira Machado, n.º 52, Restinga, Lobito",
  cidade: "Lobito",
  geo: { lat: -12.3337944, lng: 13.5597799 },
  maps: "https://www.google.com/maps/place/AS+COM%C3%89RCIO+GERAL+E+PRESTA%C3%87%C3%83O+DE+SERVI%C3%87OS/@-12.3337944,13.5597799,17z/data=!3m1!4b1!4m6!3m5!1s0x1bb1d7421b5e6af1:0x67a701372d3c8ec!8m2!3d-12.3337944!4d13.5597799!16s%2Fg%2F11xzjvx94r",
  mapsEmbed:
    "https://www.google.com/maps?q=-12.3337944,13.5597799&z=17&hl=pt&output=embed",
  // Contactos que constam do logótipo da empresa. Vazio = não aparece no site.
  telefone: "",
  email: "ascomerciogeral96@gmail.com",
  whatsapp: "925762318",
  redes: { facebook: "", instagram: "", linkedin: "" } as Record<
    string,
    string
  >,
};
