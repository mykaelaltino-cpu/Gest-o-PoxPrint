export type Task = { title: string; project: string; owner: string; initials: string; priority: 'Alta' | 'Média' | 'Baixa'; due: string; status: 'Em andamento' | 'A fazer' | 'Concluída' }

export const tasks: Task[] = [
  { title: 'Finalizar catálogo de produtos', project: 'Catálogo 2025', owner: 'Mariana Costa', initials: 'MC', priority: 'Alta', due: 'Hoje, 14:00', status: 'Em andamento' },
  { title: 'Aprovar prova de cores — embalagem', project: 'Linha Aurora', owner: 'Rafael Lima', initials: 'RL', priority: 'Alta', due: 'Hoje, 16:30', status: 'A fazer' },
  { title: 'Separar papéis para impressão', project: 'Produção interna', owner: 'Lucas Mendes', initials: 'LM', priority: 'Média', due: 'Amanhã, 09:00', status: 'Em andamento' },
  { title: 'Revisar arquivo de cartão de visita', project: 'Studio Fio', owner: 'Ana Paula', initials: 'AP', priority: 'Baixa', due: 'Amanhã, 11:00', status: 'A fazer' },
  { title: 'Conferir acabamento dos folders', project: 'Feira Criativa', owner: 'Mariana Costa', initials: 'MC', priority: 'Média', due: '20 jun, 15:00', status: 'Concluída' },
]

export const team = [
  { name: 'Mariana Costa', role: 'Designer gráfica', sector: 'Criação', initials: 'MC', tone: 'sage', tasks: 8, status: 'Em atividade' },
  { name: 'Rafael Lima', role: 'Impressor', sector: 'Produção', initials: 'RL', tone: 'sand', tasks: 6, status: 'Em atividade' },
  { name: 'Lucas Mendes', role: 'Acabamentista', sector: 'Acabamento', initials: 'LM', tone: 'blue', tasks: 4, status: 'Em atividade' },
  { name: 'Ana Paula', role: 'Atendimento', sector: 'Comercial', initials: 'AP', tone: 'rose', tasks: 5, status: 'Em intervalo' },
]

export const projects = [
  { name: 'Catálogo 2025', detail: 'Materiais de lançamento da coleção de inverno', color: 'sage', progress: 72, due: '24 jun', owner: 'Mariana Costa', tasks: '8 de 11 tarefas' },
  { name: 'Linha Aurora', detail: 'Embalagens e etiquetas para nova linha', color: 'blue', progress: 48, due: '28 jun', owner: 'Rafael Lima', tasks: '5 de 10 tarefas' },
  { name: 'Feira Criativa', detail: 'Materiais gráficos para evento de junho', color: 'sand', progress: 91, due: '21 jun', owner: 'Lucas Mendes', tasks: '10 de 11 tarefas' },
]

export const week = [
  { day: 'Seg', concluidas: 12, pendentes: 5 }, { day: 'Ter', concluidas: 18, pendentes: 7 },
  { day: 'Qua', concluidas: 15, pendentes: 4 }, { day: 'Qui', concluidas: 22, pendentes: 6 },
  { day: 'Sex', concluidas: 17, pendentes: 3 }, { day: 'Sáb', concluidas: 8, pendentes: 2 },
]
