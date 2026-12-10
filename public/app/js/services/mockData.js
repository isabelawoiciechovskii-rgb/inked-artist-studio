// Dados de demonstração usados quando a API não está rodando.
// As chaves seguem exatamente os models do back end (Tatuador, Usuario, Portfolio).
export const tatuadoresMock = [
    { _id: "t1", UsuarioId: { _id: "u1", nome: "Rafa Ink", amail: "rafa@ink.com", tipo: "tatuador" },
      bio: "Blackwork e fineline. Cada traço conta uma história. Agenda aberta para dezembro.",
      especialidafdes: ["Blackwork", "Fineline", "Lettering"],
      estudio: { endereco: 413, Rua: "Rua Augusta", latitude: -23.55, longitude: -46.65 } },
    { _id: "t2", UsuarioId: { _id: "u2", nome: "Duda Spray", amail: "duda@spray.com", tipo: "tatuador" },
      bio: "Old school e neotrad com muito vermelho. Do flash ao fechamento de braço.",
      especialidafdes: ["Old School", "Neotrad"],
      estudio: { endereco: 88, Rua: "Rua XV de Novembro", latitude: -25.43, longitude: -49.27 } },
    { _id: "t3", UsuarioId: { _id: "u3", nome: "Caio Graffiti", amail: "caio@graff.com", tipo: "tatuador" },
      bio: "Graffiti na pele: letras, tags e arte urbana em realismo sujo.",
      especialidafdes: ["Graffiti", "Realismo", "Lettering"],
      estudio: { endereco: 1200, Rua: "Av. Paulista", latitude: -23.56, longitude: -46.66 } },
];

export const portfoliosMock = [
    { _id: "p1", tatuadorId: "t1", titulo: "Serpente", descricao: "Serpente em blackwork no antebraço, 6h de sessão.", imagemUrl: "", estilo: "Blackwork" },
    { _id: "p2", tatuadorId: "t1", titulo: "Rosa fina", descricao: "Rosa em fineline na costela.", imagemUrl: "", estilo: "Fineline" },
    { _id: "p3", tatuadorId: "t1", titulo: "Caveira", descricao: "Caveira com pontilhismo pesado.", imagemUrl: "", estilo: "Blackwork" },
    { _id: "p4", tatuadorId: "t1", titulo: "Fé", descricao: "Lettering script no pescoço.", imagemUrl: "", estilo: "Lettering" },
    { _id: "p5", tatuadorId: "t1", titulo: "Adaga", descricao: "Adaga com gotas, traço fino.", imagemUrl: "", estilo: "Fineline" },
    { _id: "p6", tatuadorId: "t1", titulo: "Mandala", descricao: "Mandala geométrica nas costas.", imagemUrl: "", estilo: "Blackwork" },
    { _id: "p7", tatuadorId: "t2", titulo: "Andorinha", descricao: "Clássica andorinha old school.", imagemUrl: "", estilo: "Old School" },
    { _id: "p8", tatuadorId: "t2", titulo: "Pantera", descricao: "Pantera neotrad em vermelho e preto.", imagemUrl: "", estilo: "Neotrad" },
    { _id: "p9", tatuadorId: "t3", titulo: "Tag city", descricao: "Letreiro graffiti no braço inteiro.", imagemUrl: "", estilo: "Graffiti" },
];
