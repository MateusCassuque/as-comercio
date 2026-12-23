import {
  Building2,
  ClipboardList,
  Eye,
  Gem,
  HeartHandshake,
  Scale,
  Sparkles,
  Store,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const missao =
  "Fornecer produtos e serviços com qualidade, orçamento claro e atendimento próximo, para que clientes e empresas do Lobito resolvam o que precisam num só lugar.";

export const visao =
  "Ser a empresa de comércio e serviços em que os clientes do Lobito e da região confiam, pela clareza, pelo cumprimento de prazos e pelo acompanhamento.";

export const valores = [
  {
    icon: HeartHandshake,
    nome: "Confiança",
    txt: "Cumprimos o que combinamos, do primeiro contacto à entrega.",
  },
  {
    icon: Scale,
    nome: "Transparência",
    txt: "Preços e prazos claros, sem letras pequenas.",
  },
  {
    icon: Sparkles,
    nome: "Cuidado",
    txt: "Tratamos cada pedido com a atenção que merece.",
  },
  {
    icon: Gem,
    nome: "Qualidade",
    txt: "Procuramos a melhor solução, não a mais fácil.",
  },
  {
    icon: Eye,
    nome: "Proximidade",
    txt: "Falamos consigo, em português, do início ao fim.",
  },
];

export type Servico = {
  slug: string;
  icon: LucideIcon;
  nome: string;
  txt: string;
  tagline: string;
  itens: string[];
  beneficios: { t: string; d: string }[];
};

// Ajuste esta lista à atividade real da empresa: retire ou acrescente serviços.
export const servicosDet: Servico[] = [
  {
    slug: "comercio-geral",
    icon: Store,
    nome: "Comércio Geral",
    txt: "Fornecimento de produtos para particulares e empresas.",
    tagline: "O que precisa, com preço claro e atendimento direto.",
    itens: [
      "Venda de produtos diversos",
      "Aconselhamento na escolha",
      "Preço indicado antes de confirmar",
      "Fatura de cada fornecimento",
    ],
    beneficios: [
      {
        t: "Tudo num só lugar",
        d: "Um único contacto para pedir, acompanhar e receber.",
      },
      {
        t: "Preço claro",
        d: "Sabe o valor antes de avançar, sem custos escondidos.",
      },
      {
        t: "Atendimento próximo",
        d: "Estamos na Restinga e respondemos também por WhatsApp.",
      },
    ],
  },
  {
    slug: "prestacao-de-servicos",
    icon: Wrench,
    nome: "Prestação de Serviços",
    txt: "Serviços para empresas e particulares, com execução acompanhada.",
    tagline: "Serviços bem feitos, com prazo e valor combinados.",
    itens: [
      "Levantamento das necessidades",
      "Proposta com prazo e valor",
      "Execução acompanhada",
      "Fatura e encerramento do pedido",
    ],
    beneficios: [
      {
        t: "Proposta antes de começar",
        d: "Combinamos o âmbito, o prazo e o valor por escrito.",
      },
      {
        t: "Responsável atribuído",
        d: "Cada pedido tem alguém da equipa a acompanhá-lo.",
      },
      {
        t: "Sem surpresas",
        d: "Informamos sempre que algo muda durante a execução.",
      },
    ],
  },
  {
    slug: "fornecimento-a-empresas",
    icon: Building2,
    nome: "Fornecimento a Empresas",
    txt: "Um fornecedor de confiança para empresas e instituições.",
    tagline: "Um fornecedor fiável para o dia a dia da sua empresa.",
    itens: [
      "Fornecimentos regulares ou pontuais",
      "Condições combinadas por escrito",
      "Documentação e fatura organizadas",
      "Contacto direto com a equipa",
    ],
    beneficios: [
      {
        t: "Relação contínua",
        d: "Conhecemos o seu negócio e as suas necessidades.",
      },
      {
        t: "Documentação em ordem",
        d: "Propostas, faturas e histórico sempre disponíveis.",
      },
      {
        t: "Resposta rápida",
        d: "Pedidos tratados sem demoras desnecessárias.",
      },
    ],
  },
  {
    slug: "orcamentos-e-encomendas",
    icon: ClipboardList,
    nome: "Orçamentos e Encomendas",
    txt: "Peça um orçamento e acompanhamos a sua encomenda.",
    tagline: "Diga-nos o que precisa. Nós tratamos do resto.",
    itens: [
      "Pedido de orçamento sem compromisso",
      "Encomendas sob pedido",
      "Acompanhamento até à entrega",
      "Contacto por WhatsApp ou e-mail",
    ],
    beneficios: [
      {
        t: "Sem compromisso",
        d: "Recebe o orçamento e decide com calma.",
      },
      {
        t: "Acompanhamento",
        d: "Sabe em que ponto está o seu pedido.",
      },
      {
        t: "Canais diretos",
        d: "WhatsApp, e-mail ou visita ao nosso endereço na Restinga.",
      },
    ],
  },
];

export const passos = [
  {
    t: "Fale connosco",
    d: "Diga-nos o que precisa, por WhatsApp, e-mail ou visita.",
  },
  {
    t: "Receba o orçamento",
    d: "Apresentamos a proposta com valor e prazo claros.",
  },
  {
    t: "Confirmamos e executamos",
    d: "Tratamos do fornecimento ou do serviço combinado.",
  },
  {
    t: "Acompanhamento e fatura",
    d: "Acompanhamos até ao fim e emitimos a fatura.",
  },
];

// Cole aqui o link do vídeo (YouTube, Vimeo ou .mp4) com depoimentos de clientes.
// Vazio = a secção de vídeo não aparece.
export const videoDepoimentos = "";

// Depoimentos REAIS de clientes. Enquanto estiver vazio, a página mostra um
// convite para ver as avaliações no Google. Formato: { nome, local, txt }.
export type Depoimento = { nome: string; local: string; txt: string };
export const depoimentos: Depoimento[] = [];

export const compromissos = [
  "Informação clara e sem letras pequenas",
  "Resposta rápida aos seus pedidos",
  "Orçamento antes de qualquer compromisso",
  "Respeito pelo seu orçamento e pelo seu tempo",
  "Atendimento em português, com linguagem simples",
];

export type Faq = { cat: string; q: string; a: string };

export const faqCategorias = [
  "Todas",
  "Pedidos",
  "Serviços",
  "Pagamentos",
  "Empresa",
] as const;

export const faqs: Faq[] = [
  {
    cat: "Pedidos",
    q: "Como posso pedir um orçamento?",
    a: "Use o formulário de contacto, escreva-nos por WhatsApp ou e-mail, ou visite-nos na Restinga. Diga-nos o que precisa e respondemos com uma proposta.",
  },
  {
    cat: "Pedidos",
    q: "O orçamento tem custos?",
    a: "Não. O pedido de orçamento é feito sem compromisso. Só avançamos depois de confirmar consigo.",
  },
  {
    cat: "Pedidos",
    q: "Quanto tempo demora a resposta?",
    a: "Procuramos responder o mais depressa possível. Para urgências, o WhatsApp é o canal mais rápido.",
  },
  {
    cat: "Pedidos",
    q: "Posso acompanhar o meu pedido?",
    a: "Sim. Cada pedido tem um responsável na equipa que o mantém informado sobre o ponto de situação.",
  },
  {
    cat: "Serviços",
    q: "Que tipo de produtos e serviços oferecem?",
    a: "Somos uma empresa de comércio geral e prestação de serviços. Veja a página de serviços e, se não encontrar o que procura, fale connosco.",
  },
  {
    cat: "Serviços",
    q: "Fornecem a empresas e instituições?",
    a: "Sim. Tratamos fornecimentos regulares ou pontuais, com condições combinadas por escrito.",
  },
  {
    cat: "Serviços",
    q: "Os prazos e a entrega são combinados com antecedência?",
    a: "Sim. Os prazos e a forma de entrega dependem do pedido e são combinados consigo antes de confirmar.",
  },
  {
    cat: "Pagamentos",
    q: "Como funcionam os preços e os pagamentos?",
    a: "Apresentamos o valor antes de confirmar qualquer fornecimento ou serviço. As condições de pagamento são combinadas consigo no atendimento.",
  },
  {
    cat: "Pagamentos",
    q: "Emitem fatura?",
    a: "Sim. Emitimos fatura dos produtos e serviços fornecidos.",
  },
  {
    cat: "Empresa",
    q: "Onde fica a empresa?",
    a: "Na Rua Vieira Machado, n.º 52, Restinga, Lobito. Pode ver o mapa na página de contactos.",
  },
  {
    cat: "Empresa",
    q: "Como posso contactar a AS?",
    a: "Por WhatsApp (925 762 318), pelo e-mail ascomerciogeral96@gmail.com ou pelo formulário de contacto do site.",
  },
  {
    cat: "Empresa",
    q: "Posso pedir atendimento sem me deslocar?",
    a: "Sim. Preencha o formulário de contacto com o seu nome e telefone e entramos em contacto consigo.",
  },
];
