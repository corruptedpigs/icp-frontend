// The A to Z of the footer. To add a word, add a line: [Portuguese, English]
// and, once it has somewhere to lead, a target:
//   { id, view }  a section of a landing view
//   { page }      another page of the site
//   { url }       another site
// Without a target the word shows as coming soon. Order does not matter.
const jogos = { id: "jogos-titulo", view: "/" };
const cartas = { id: "jogos", view: "/" };
const boaAcao = { id: "manual", view: "/" };
const burn = { id: "burn", view: "/" };
const entrar = { id: "entrar", view: "/pioneiros" };
const cleitoes = { id: "cleitoes", view: "/pioneiros" };
const comunidade = { id: "media", view: "/pioneiros" };
const zealy = { url: process.env.NEXT_PUBLIC_ZEALY_URL || "https://zealy.io/cw/cpigssatiresquad/questboard" };

const GLOSSARY = [
  ["Adquirir Cartas", "Get Cards", entrar],
  ["AirDrops", "AirDrops", cleitoes],
  ["Associações", "Charities", { page: "/charities" }],
  ["Avareza", "Avarice"],
  ["Boa Ação do Dia", "Good Deed of the Day", boaAcao],
  ["Burn", "Burn", burn],
  ["Cartas Colecionáveis", "Collectible Cards", cartas],
  ["CLeitões", "CPiglets", cleitoes],
  ["Coinks", "Coinks", burn],
  ["Comunidade", "Community", comunidade],
  ["Conspurcação", "Defilement"],
  ["Corrupção", "Corruption"],
  ["Corrupted Pigs", "Corrupted Pigs", { page: "/games" }],
  ["Culpa Não é dos Porcos, A", "Blame Is Not on the Pigs, The", { page: "/a-culpa-nao-e-dos-porcos" }],
  ["Desafio Queima o Papel", "Burn the Paper Challenge", comunidade],
  ["Discord", "Discord"],
  ["Entrevistas", "Interviews", comunidade],
  ["Ética", "Ethics"],
  ["Frugalidade", "Frugality"],
  ["Ganância", "Greed"],
  ["Gula", "Gluttony"],
  ["Honestidade", "Honesty"],
  ["Integridade", "Integrity"],
  ["Inveja", "Envy"],
  ["Ira", "Wrath"],
  ["Jogos", "Games", jogos],
  ["Missões", "Quests", zealy],
  ["NFTs", "NFTs", entrar],
  ["Paciência", "Patience"],
  ["Pecado", "Sin"],
  ["Sátira", "Satire"],
  ["Soberba", "Pride"],
  ["Strength", "Strength", { page: "/games" }],
  ["Tecnologias Descentralizadas", "Decentralised Technologies"],
  ["Telegram", "Telegram", { url: "https://t.me/cpigsgame" }],
  ["TikTok", "TikTok"],
  ["Transparência", "Transparency"],
  ["Vício", "Vice"],
  ["Virtude", "Virtue"],
  ["WhatsApp", "WhatsApp"],
  ["X", "X", { url: "https://x.com/CorruptedPigs" }],
  ["X Spaces", "X Spaces", comunidade],
];

export default GLOSSARY;
