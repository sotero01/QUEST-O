🎓 QuestõesPro - Plataforma de Questões para Concursos

Plataforma web moderna para preparação de concursos públicos com banco de questões filtráveis, sistema de resposta com feedback imediato e acompanhamento de desempenho.

![QuestõesPro](https://img.shields.io/badge/Status-Em%20Desenvolvimento-yellow)
![React](https://img.shields.io/badge/React-18.2.0-blue)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.1-06B6D4)

## 📋 Sobre o Projeto

O **QuestõesPro** é uma plataforma completa para estudantes que se preparam para concursos públicos. O sistema permite resolver questões de provas anteriores organizadas por:

- **Carreira**: Policial, Administrativo, Jurídico e Fiscal
- **Matéria**: Direito Constitucional, Penal, Civil, Administrativo, Tributário, Informática, Matemática Financeira, etc.
- **Dificuldade**: Fácil, Média e Difícil

## ✨ Funcionalidades

### ✅ Implementadas
- 🔐 **Sistema de Login e Cadastro** - Interface moderna e responsiva
- 📊 **Dashboard com Estatísticas** - Acompanhe seu desempenho em tempo real
  - Total de questões respondidas
  - Percentual de acertos
  - Percentual de erros
  - Questões disponíveis
- 🔍 **Filtros Avançados** - Busque questões por carreira, matéria e dificuldade
- ❓ **Banco de Questões** - Questões reais de concursos anteriores
- ✔️ **Sistema de Resposta** - Selecione alternativa e veja o gabarito
- 📖 **Explicações Detalhadas** - Cada questão possui explicação completa
- 🎨 **Design Moderno** - Interface com gradiente azul escuro para preto

### 🚀 Em Desenvolvimento
- [ ] Plano de estudos personalizado
- [ ] Simulados cronometrados
- [ ] Sistema de favoritos/revisão
- [ ] Histórico completo de desempenho
- [ ] Gráficos de evolução
- [ ] Sistema de badges/conquistas
- [ ] Modo escuro/claro
- [ ] Integração com backend real
- [ ] Autenticação com JWT
- [ ] Banco de dados PostgreSQL

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React** 18.2.0 - Biblioteca JavaScript para construção de interfaces
- **Tailwind CSS** 3.4.1 - Framework CSS utility-first
- **Lucide React** - Ícones modernos
- **Create React App** - Setup inicial do projeto

### Backend (Planejado)
- **Node.js** com Express
- **PostgreSQL** - Banco de dados relacional
- **JWT** - Autenticação segura

## 📁 Estrutura do Projeto
```
site-questoes-concursos/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.js          # Componente principal
│   │   ├── index.js        # Ponto de entrada
│   │   └── index.css       # Estilos globais
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
├── backend/                # Em desenvolvimento
├── docs/                   # Documentação
└── README.md
```

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js (versão 14 ou superior)
- npm ou yarn

### Instalação

1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/site-questoes-concursos.git
cd site-questoes-concursos
```

2. Entre na pasta do frontend
```bash
cd frontend/frontend
```

3. Instale as dependências
```bash
npm install
```

4. Execute o projeto
```bash
npm start
```

5. Acesse no navegador
```
http://localhost:3000
```

## 💻 Como Usar

1. **Login/Cadastro**: Na tela inicial, faça login ou crie uma conta
2. **Filtros**: Use os filtros para encontrar questões específicas
3. **Responder**: Selecione uma alternativa e clique em "Responder e Ver Explicação"
4. **Acompanhar**: Veja suas estatísticas no topo da página

## 📊 Banco de Questões

Atualmente o sistema possui 6+ questões de exemplo de diversos concursos:
- Polícia Federal
- Polícia Civil
- TRF (Tribunal Regional Federal)
- IBGE
- OAB
- Receita Federal
- SEFAZ
- PRF
- Banco do Brasil

## 🎨 Preview

### Tela de Login
- Design moderno com gradiente azul escuro
- Sistema de abas (Login/Cadastro)
- Campos validados

### Dashboard
- Cards com estatísticas em tempo real
- Filtros intuitivos
- Lista de questões com tags coloridas
- Feedback visual de acertos/erros

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Faça um Fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/NovaFuncionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/NovaFuncionalidade`)
5. Abra um Pull Request


