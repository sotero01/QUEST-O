import React, { useState, useEffect } from 'react';
import { Search, Filter, BookOpen, Award, TrendingUp, LogOut, CheckCircle, XCircle, AlertCircle, RotateCcw } from 'lucide-react';

const ConcursosPlatform = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(true);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '' });
  const [selectedCareer, setSelectedCareer] = useState('todas');
  const [selectedSubject, setSelectedSubject] = useState('todas');
  const [selectedDifficulty, setSelectedDifficulty] = useState('todas');
  const [selectedStatus, setSelectedStatus] = useState('todas');
  const [userAnswers, setUserAnswers] = useState({});
  const [revealedAnswers, setRevealedAnswers] = useState({});
  const [questoes, setQuestoes] = useState([]);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setIsLoggedIn(true);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isLoggedIn && token) {
      fetchQuestoes();
      fetchRespostas();
    }
  }, [isLoggedIn, token]);

  const fetchQuestoes = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/questoes', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setQuestoes(data);
      }
    } catch (err) {
      console.error('Erro ao buscar questões:', err);
    }
  };

  const fetchRespostas = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/respostas', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const answers = {};
        const revealed = {};
        
        data.forEach(resposta => {
          answers[resposta.questao_id] = resposta.resposta_usuario;
          revealed[resposta.questao_id] = true;
        });
        
        setUserAnswers(answers);
        setRevealedAnswers(revealed);
      }
    } catch (err) {
      console.error('Erro ao buscar respostas:', err);
    }
  };

  const handleLogin = async () => {
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        setIsLoggedIn(true);
      } else {
        setError(data.error || 'Erro ao fazer login');
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor');
      console.error(err);
    }
  };

  const handleRegister = async () => {
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(registerData)
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        setIsLoggedIn(true);
      } else {
        setError(data.error || 'Erro ao criar conta');
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor');
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setIsLoggedIn(false);
    setQuestoes([]);
    setUserAnswers({});
    setRevealedAnswers({});
  };

  const handleResetProgress = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/respostas/reset', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setUserAnswers({});
        setRevealedAnswers({});
        setShowResetConfirm(false);
      }
    } catch (err) {
      console.error('Erro ao resetar progresso:', err);
    }
  };

  const handleAnswer = (questionId, answerIndex) => {
    if (!revealedAnswers[questionId]) {
      setUserAnswers({ ...userAnswers, [questionId]: answerIndex });
    }
  };

  const revealAnswer = async (questionId) => {
    const question = questoes.find(q => q.id === questionId);
    const userAnswer = userAnswers[questionId];
    const isCorrect = userAnswer === question.correta;

    setRevealedAnswers({ ...revealedAnswers, [questionId]: true });

    try {
      await fetch('http://localhost:5000/api/respostas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          questao_id: questionId,
          resposta_usuario: userAnswer,
          acertou: isCorrect
        })
      });
    } catch (err) {
      console.error('Erro ao salvar resposta:', err);
    }
  };

  const filteredQuestions = questoes.filter(q => {
    const careerMatch = selectedCareer === 'todas' || q.carreira === selectedCareer;
    const subjectMatch = selectedSubject === 'todas' || q.materia === selectedSubject;
    const difficultyMatch = selectedDifficulty === 'todas' || q.dificuldade === selectedDifficulty;
    
    let statusMatch = true;
    if (selectedStatus === 'respondidas') {
      statusMatch = revealedAnswers[q.id] === true;
    } else if (selectedStatus === 'nao-respondidas') {
      statusMatch = !revealedAnswers[q.id];
    }
    
    return careerMatch && subjectMatch && difficultyMatch && statusMatch;
  });

  const calculateStats = () => {
    let correct = 0;
    let wrong = 0;
    let total = Object.keys(revealedAnswers).length;
    
    Object.keys(revealedAnswers).forEach(qId => {
      const question = questoes.find(q => q.id === parseInt(qId));
      if (question && userAnswers[qId] === question.correta) {
        correct++;
      } else {
        wrong++;
      }
    });
    
    return { correct, wrong, total };
  };

  const stats = calculateStats();
  const correctPercentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  const wrongPercentage = stats.total > 0 ? Math.round((stats.wrong / stats.total) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-black flex items-center justify-center">
        <div className="text-white text-xl">Carregando...</div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-black flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
              <Award className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">QuestõesPro</h1>
            <p className="text-blue-200">Prepare-se para seu concurso dos sonhos</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-slate-700">
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => { setShowLogin(true); setError(''); }}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  showLogin ? 'bg-blue-600 text-white' : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Entrar
              </button>
              <button
                onClick={() => { setShowLogin(false); setError(''); }}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  !showLogin ? 'bg-blue-600 text-white' : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Cadastrar
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-300 text-sm">
                {error}
              </div>
            )}

            {showLogin ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                  <input
                    type="email"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="seu@email.com"
                    onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Senha</label>
                  <input
                    type="password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="••••••••"
                    onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                  />
                </div>
                <button
                  onClick={handleLogin}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors"
                >
                  Entrar
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Nome</label>
                  <input
                    type="text"
                    value={registerData.name}
                    onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Seu nome"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                  <input
                    type="email"
                    value={registerData.email}
                    onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="seu@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Senha</label>
                  <input
                    type="password"
                    value={registerData.password}
                    onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="••••••••"
                    onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
                  />
                </div>
                <button
                  onClick={handleRegister}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors"
                >
                  Criar Conta
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-black">
      <header className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">QuestõesPro</h1>
                {user && <p className="text-xs text-slate-400">Olá, {user.nome}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowResetConfirm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                title="Zerar Progresso"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Zerar Progresso</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl p-6 max-w-md w-full border border-slate-700">
            <h3 className="text-xl font-bold text-white mb-4">Confirmar Reset</h3>
            <p className="text-slate-300 mb-6">
              Tem certeza que deseja zerar todo o seu progresso? Todas as questões respondidas serão apagadas e não poderão ser recuperadas.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleResetProgress}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600/20 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-slate-400 text-sm">Questões Respondidas</p>
                <p className="text-2xl font-bold text-white">{stats.total}</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-600/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-slate-400 text-sm">Acertos</p>
                <p className="text-2xl font-bold text-green-400">{stats.correct} ({correctPercentage}%)</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-600/20 rounded-lg flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <p className="text-slate-400 text-sm">Erros</p>
                <p className="text-2xl font-bold text-red-400">{stats.wrong} ({wrongPercentage}%)</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-600/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-slate-400 text-sm">Disponíveis</p>
                <p className="text-2xl font-bold text-white">{questoes.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 mb-8 border border-slate-700">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Filtros</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Carreira</label>
              <select
                value={selectedCareer}
                onChange={(e) => setSelectedCareer(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="todas">Todas</option>
                <option value="policial">Policial</option>
                <option value="administrativo">Administrativo</option>
                <option value="juridico">Jurídico</option>
                <option value="fiscal">Fiscal</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Matéria</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="todas">Todas</option>
                <option value="Direito Constitucional">Direito Constitucional</option>
                <option value="Direito Penal">Direito Penal</option>
                <option value="Direito Administrativo">Direito Administrativo</option>
                <option value="Direito Civil">Direito Civil</option>
                <option value="Direito Tributário">Direito Tributário</option>
                <option value="Informática">Informática</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Dificuldade</label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="todas">Todas</option>
                <option value="fácil">Fácil</option>
                <option value="média">Média</option>
                <option value="difícil">Difícil</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="todas">Todas</option>
                <option value="respondidas">Respondidas</option>
                <option value="nao-respondidas">Não Respondidas</option>
              </select>
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-400">
            {filteredQuestions.length} questões encontradas
          </div>
        </div>

        {filteredQuestions.length > 0 ? (
          <div className="space-y-6">
            {filteredQuestions.map((question, index) => {
              const isRevealed = revealedAnswers[question.id];
              const userAnswer = userAnswers[question.id];
              const hasAnswered = userAnswer !== undefined;
              
              return (
                <div key={question.id} className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-sm">
                      {question.concurso}
                    </span>
                    <span className="px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full text-sm">
                      {question.materia}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      question.dificuldade === 'fácil' ? 'bg-green-600/20 text-green-300' :
                      question.dificuldade === 'média' ? 'bg-yellow-600/20 text-yellow-300' :
                      'bg-red-600/20 text-red-300'
                    }`}>
                      {question.dificuldade}
                    </span>
                    <span className="px-3 py-1 bg-slate-600/20 text-slate-300 rounded-full text-sm">
                      {question.ano}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-medium text-white mb-4">
                    Questão {index + 1}: {question.enunciado}
                  </h3>
                  
                  <div className="space-y-3 mb-4">
                    {question.alternativas && question.alternativas.map((alt, altIndex) => {
                      const isSelected = userAnswer === altIndex;
                      const isCorrect = question.correta === altIndex;
                      
                      return (
                        <button
                          key={altIndex}
                          onClick={() => handleAnswer(question.id, altIndex)}
                          disabled={isRevealed}
                          className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                            isRevealed
                              ? isCorrect
                                ? 'border-green-500 bg-green-500/10'
                                : isSelected
                                ? 'border-red-500 bg-red-500/10'
                                : 'border-slate-600 bg-slate-700/30'
                              : isSelected
                              ? 'border-blue-500 bg-blue-500/10'
                              : 'border-slate-600 bg-slate-700/30 hover:border-slate-500'
                          } ${isRevealed ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white font-medium">
                              {String.fromCharCode(65 + altIndex)}
                            </span>
                            <span className="text-slate-200 flex-1">{alt}</span>
                            {isRevealed && isCorrect && (
                              <span className="text-green-400 font-medium flex items-center gap-1">
                                <CheckCircle className="w-5 h-5" /> Correta
                              </span>
                            )}
                            {isRevealed && isSelected && !isCorrect && (
                              <span className="text-red-400 font-medium flex items-center gap-1">
                                <XCircle className="w-5 h-5" /> Errada
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {!isRevealed && hasAnswered && (
                    <button
                      onClick={() => revealAnswer(question.id)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <AlertCircle className="w-5 h-5" />
                      Responder e Ver Explicação
                    </button>
                  )}

                  {!hasAnswered && !isRevealed && (
                    <div className="text-center text-slate-400 text-sm py-3">
                      Selecione uma alternativa para responder
                    </div>
                  )}

                  {isRevealed && (
                    <div className="mt-4 p-4 bg-blue-900/20 border border-blue-700/50 rounded-lg">
                      <div className="flex items-start gap-3">
                        <BookOpen className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-blue-300 mb-2">Explicação:</h4>
                          <p className="text-slate-300 text-sm leading-relaxed">{question.explicacao}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-12 border border-slate-700 text-center">
            <Search className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-white mb-2">Nenhuma questão encontrada</h3>
            <p className="text-slate-400">Ajuste os filtros para ver mais questões</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConcursosPlatform;